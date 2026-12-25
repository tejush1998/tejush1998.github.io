const ALLOWED_ORIGINS = new Set([
  'https://tejush1998.github.io',
  'http://localhost:4321',
]);

const VALID_SLUG = /^[a-z0-9-]{1,80}$/;

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.has(origin)
    ? origin
    : 'https://tejush1998.github.io';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function jsonResponse(body, status, request) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...corsHeaders(request),
    },
  });
}

async function hashIp(ip) {
  const bytes = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest).slice(0, 8))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const match = url.pathname.match(/^\/likes\/([^/]+)$/);
    if (!match) {
      return jsonResponse({ error: 'Not found' }, 404, request);
    }

    const slug = match[1];
    if (!VALID_SLUG.test(slug)) {
      return jsonResponse({ error: 'Invalid slug' }, 400, request);
    }

    const countKey = `count:${slug}`;

    if (request.method === 'GET') {
      const current = Number((await env.LIKES.get(countKey)) || '0');
      return jsonResponse({ likes: current }, 200, request);
    }

    if (request.method === 'POST') {
      const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
      const ipHash = await hashIp(clientIp);
      const dedupeKey = `voted:${slug}:${ipHash}`;

      const current = Number((await env.LIKES.get(countKey)) || '0');
      const alreadyVoted = await env.LIKES.get(dedupeKey);
      if (alreadyVoted) {
        return jsonResponse({ likes: current, alreadyLiked: true }, 200, request);
      }

      const next = current + 1;
      await Promise.all([
        env.LIKES.put(countKey, String(next)),
        env.LIKES.put(dedupeKey, '1', { expirationTtl: 60 * 60 * 24 * 30 }),
      ]);
      return jsonResponse({ likes: next, alreadyLiked: false }, 200, request);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405, request);
  },
};
