import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { githubLoader } from './lib/github-loader';

const projects = defineCollection({
  loader: githubLoader(),
  schema: z.strictObject({
    title: z.string().min(1),
    summary: z.string(),
    tags: z.array(z.string()),
    /** File name in src/generated/readme-images */
    cover: z.strictObject({ file: z.string(), alt: z.string() }).nullable(),
    repo: z.string(),
    url: z.url(),
    language: z.string().nullable(),
    stars: z.number(),
    pushedAt: z.coerce.date(),
  }),
});

export const collections = { projects };
