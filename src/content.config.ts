import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: '*/index.md',
    // The folder name is the URL: projects/<slug>/index.md -> /projects/<slug>/
    generateId: ({ entry }) => entry.split('/')[0]!,
  }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().min(1),
      summary: z.string().min(1).max(200),
      tags: z.array(z.string()).min(1),
      cover: image(),
      coverAlt: z.string().min(1),
      /** GitHub repository as "owner/name" */
      repo: z
        .string()
        .regex(/^[\w.-]+\/[\w.-]+$/, 'Use "owner/name", not a full URL')
        .optional(),
      /** true: card on the home page. false: listed under "More projects" */
      featured: z.boolean().default(false),
      /** Lowest number comes first */
      order: z.number(),
      /** Drafts show up in `npm run dev` only */
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
