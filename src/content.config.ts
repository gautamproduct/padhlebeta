import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Padhle Beta'),
    tags: z.array(z.string()).default([]),
    category: z.enum(['NEET', 'JEE', 'Boards', 'Productivity', 'Print Tips', 'Tools', 'Exams']).default('Productivity'),
    draft: z.boolean().default(false),
    lang: z.enum(['en', 'hi', 'mr', 'bn', 'ta', 'te', 'kn', 'or', 'as', 'gu', 'ml', 'pa']).default('en'),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  }),
});

export const collections = { blog };
