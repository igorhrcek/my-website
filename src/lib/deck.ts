/** Build-time glue: reads the YAML data and Markdown collections and shapes them for pages and the shell. */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { site, years } from '../site.config';
import type { ShellData, ShellPost, ShellProject } from './shell';

type FileLine = string | { text: string; when?: 'projects' | 'blog'; unless?: 'projects' | 'blog' };

async function must<C extends 'profile' | 'career' | 'files'>(name: C) {
  const entry = await getEntry(name, name);
  if (!entry) throw new Error(`src/data/${name}.yaml is missing`);
  return entry.data as CollectionEntry<C>['data'];
}

/** Replace {years} with the years since site.config's `since`. */
export const fill = (s: string) => s.replace(/\{years\}/g, String(years));

export async function getProfile() {
  const p = await must('profile');
  return {
    ...p,
    intro: fill(p.intro),
    card: p.card.map(([k, v]) => [k, fill(v)] as [string, string]),
    fetch: p.fetch.map((r) => r.map(fill) as typeof r),
  };
}

export const ymd = (d: Date) => d.toISOString().slice(0, 10);

export const readMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export const postHref = (id: string) => `/blog/${id}/`;

/** Live posts, newest first. Empty while the Blog section is off. */
export async function getPosts() {
  if (!site.features.blog) return [];
  const posts = await getCollection('blog', (p) => site.features.drafts || !p.data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Projects in display order. Empty while the Projects section is off. */
export async function getProjects() {
  if (!site.features.projects) return [];
  const list = await getCollection('projects');
  return list.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

function visible(lines: FileLine[]): string[] {
  const on = { projects: site.features.projects, blog: site.features.blog };
  return lines.flatMap((l) => {
    if (typeof l === 'string') return [fill(l)];
    if (l.when && !on[l.when]) return [];
    if (l.unless && on[l.unless]) return [];
    return [fill(l.text)];
  });
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function artLines(art: string): string[] {
  const rows = art.split('\n');
  const width = Math.max(...rows.map((r) => r.length)) + 2;
  return rows.map((r) => r.padEnd(width, ' '));
}

function projectAbout(p: CollectionEntry<'projects'>['data']): string[] {
  const rows = [p.name, p.description, ''];
  if (p.install) rows.push('  $ ' + p.install, '');
  const pad = Math.max(0, ...p.commands.map((c) => c.cmd.length)) + 4;
  return rows.concat(p.commands.map((c) => '  ' + c.cmd.padEnd(pad, ' ') + c.desc));
}

/** Everything the shell needs, for one page. */
export async function shellData(home: boolean): Promise<ShellData> {
  const [profile, career, files, posts, projects] = await Promise.all([
    getProfile(),
    must('career'),
    must('files'),
    getPosts(),
    getProjects(),
  ]);

  const careerLines = career.jobs.flatMap((j, i) => [
    ...(i ? [''] : []),
    j.years,
    `  ${j.role} · ${j.company}`,
    `  ${fill(j.what)}`,
  ]);
  const { email, github, linkedin } = profile.links;

  return {
    files: {
      'about.txt': visible(files.about),
      'career.txt': careerLines,
      'status.txt': visible(files.status),
      'stack.txt': visible(files.stack),
      'contact.txt': [
        'email     ' + (email || '[not set yet]'),
        'github    ' + (github ? bare(github) : '[not set yet]'),
        'linkedin  ' + (linkedin ? bare(linkedin) : '[not set yet]'),
      ],
    },
    art: artLines(profile.art),
    info: profile.fetch.map((r) => [r[0], r[1], r[2] === 'palette'] as [string, string, boolean]),
    secret: files.secret,
    projects: projects.map(
      (p): ShellProject => ({ name: p.data.name, summary: p.data.summary, about: projectAbout(p.data), url: p.data.url }),
    ),
    posts: posts.map((p): ShellPost => ({ date: ymd(p.data.date), title: p.data.title, href: postHref(p.id) })),
    features: { blog: site.features.blog, projects: site.features.projects },
    home,
  };
}
