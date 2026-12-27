import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { renderOgPng } from '../../lib/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection('posts', ({ data }) => !data.draft);

  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: CollectionEntry<'posts'> };

  const wordCount = (post.body ?? '').trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.round(wordCount / 220));
  const formattedDate = post.data.date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const pngBytes = await renderOgPng({
    title: post.data.title,
    description: post.data.description,
    footerLeft: `${formattedDate} · ${readMinutes} min read`,
  });

  return new Response(pngBytes, {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
