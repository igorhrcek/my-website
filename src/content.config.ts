import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* ---------- The deck's data: src/data/*.yaml. Each file is one entry, checked against its schema at build time. ---------- */

const single = (file: string) => glob({ pattern: file, base: './src/data' });

const profile = defineCollection({
  loader: single('profile.yaml'),
  schema: z.object({
    name: z.string(),
    kicker: z.string(),
    role: z.string(),
    intro: z.string(),
    card: z.array(z.tuple([z.string(), z.string()])),
    links: z.object({
      email: z.string().default(''),
      github: z.string().default(''),
      linkedin: z.string().default(''),
    }),
    fetch: z.array(z.union([z.tuple([z.string(), z.string()]), z.tuple([z.string(), z.string(), z.literal('palette')])])),
    art: z.string(),
  }),
});

const career = defineCollection({
  loader: single('career.yaml'),
  schema: z.object({
    jobs: z.array(z.object({ years: z.string(), role: z.string(), company: z.string(), what: z.string() })),
  }),
});

const section = z.enum(['projects', 'blog']);
const fileLine = z.union([
  z.string(),
  z.object({ text: z.string(), when: section.optional(), unless: section.optional() }),
]);

const files = defineCollection({
  loader: single('files.yaml'),
  schema: z.object({
    about: z.array(fileLine),
    status: z.array(fileLine),
    stack: z.array(fileLine),
    secret: z.object({ password: z.string(), lines: z.array(z.string()) }),
  }),
});

/* ---------- Posts and projects: Markdown. ---------- */

/** Blog posts: src/content/blog/<slug>.md. The file name is the URL: /blog/<slug>/. */
const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    /** One sentence: shown in the blog list, and used as the page description for search engines. */
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    /** Drafts are only built with `bun run dev:preview`. */
    draft: z.boolean().default(false),
  }),
});

/** Projects: src/content/projects/<name>.md. The Markdown body is optional extra prose under the header. */
const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    /** Lower sorts first. */
    order: z.number().default(100),
    /** The small line above the name, e.g. "WP-CLI package · open source". */
    kind: z.string(),
    /** One line, shown by `ls projects`. */
    summary: z.string(),
    /** The paragraph under the name. */
    description: z.string(),
    tags: z.array(z.string()).default([]),
    url: z.url(),
    linkLabel: z.string().default('View on GitHub'),
    install: z.string().optional(),
    commands: z.array(z.object({ cmd: z.string(), desc: z.string() })).default([]),
  }),
});

export const collections = { profile, career, files, blog, projects };
