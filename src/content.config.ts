import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { categoryIds } from './lib/site';

const artigos = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/artigos',
    generateId: ({ entry }) => entry.replace(/\.(md|mdx)$/i, ''),
  }),
  schema: z.object({
    title: z.string().min(10),
    description: z.string().min(40).max(180),
    teaser: z.string().min(24).max(80),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    categories: z.array(z.enum(categoryIds)).min(1),
    coverAlt: z.string().min(10),
    faq: z
      .array(
        z.object({
          q: z.string().min(8),
          a: z.string().min(40),
        }),
      )
      .min(3),
    related: z.array(z.string()).min(2),
    draft: z.boolean().default(false),
  }),
});

export const collections = { artigos };
