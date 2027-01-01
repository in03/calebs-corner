import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { tidy } from './tags';

// a list, or just words
const tags = z.preprocess((v) => (typeof v === 'string' ? v.split(/[\s,]+/) : v ?? []), z.array(z.string())).transform(tidy);
const posts = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/posts', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) => z.object({ title: z.string(), description: z.string(), date: z.coerce.date(), updated: z.coerce.date().optional(), kind: z.enum(['essay', 'snippet']), tags, cover: image().optional() }),
});
const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  // plain text is fine too: see noteInfo in lib.ts. Obsidian leaves empty properties behind, so those count as missing
  schema: z.object({ date: z.preprocess((v) => v || undefined, z.coerce.date().optional()), tags, description: z.string().nullish().transform((v) => v || undefined) }),
});
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(), tagline: z.string(), status: z.string(), order: z.number(),
    stack: z.array(z.string()), links: z.array(z.object({ label: z.string(), href: z.string() })),
  }),
});
export const collections = { posts, notes, projects };
