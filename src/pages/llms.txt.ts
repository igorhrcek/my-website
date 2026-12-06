import type { APIRoute } from 'astro';
import { site } from '../site.config';
import { getPosts, getProjects, postHref, shellData, ymd } from '../lib/deck';

/** llms.txt (https://llmstxt.org): the site in plain Markdown, for language models and agents. */
export const GET: APIRoute = async () => {
  const [d, posts, projects] = await Promise.all([shellData(true), getPosts(), getProjects()]);
  const abs = (path: string) => (site.url ? site.url.replace(/\/$/, '') + path : path);
  const text = (lines: string[]) => lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

  const parts = [
    '# Igor Hrček',
    '',
    `> ${site.description}`,
    '',
    "This is Igor's personal site, styled as a read-only terminal (\"the deck\"). Everything a visitor can read in the terminal is below as plain text.",
    '',
    '## About',
    '',
    text(d.files['about.txt']),
    '',
    '## Career',
    '',
    text(d.files['career.txt']),
    '',
    '## Stack',
    '',
    text(d.files['stack.txt']),
    '',
    '## Contact',
    '',
    text(d.files['contact.txt']),
  ];

  if (projects.length) {
    parts.push('', '## Projects', '', ...projects.map((p) => `- [${p.data.name}](${p.data.url}): ${p.data.summary}`));
  }
  if (posts.length) {
    parts.push('', '## Blog', '', ...posts.map((p) => `- [${p.data.title}](${abs(postHref(p.id))}) (${ymd(p.data.date)}): ${p.data.summary}`));
  }

  return new Response(parts.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
