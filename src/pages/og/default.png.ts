import type { APIRoute } from 'astro';
import { renderOgPng } from '../../lib/og';

export const GET: APIRoute = async () => {
  const pngBytes = await renderOgPng({
    title: 'Tejush',
    description:
      'Full-stack developer leaning backend, building digital wellbeing tools, and contributing to open source.',
    footerLeft: 'writing · projects · open source',
    isHome: true,
  });

  return new Response(pngBytes, {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
