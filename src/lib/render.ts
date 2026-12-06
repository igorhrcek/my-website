/** One HTML renderer for terminal lines, shared by the build (first screen) and the browser (command output). */
import type { Line } from './shell';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PALETTE = ['var(--acc)', '#3df0ff', '#ff3d7f', '#f4f6fb', '#9aa3b8', '#262b3b'];

export function lineHtml(l: Line): string {
  const art = l.art !== undefined ? `<span class="ln-art" aria-hidden="true">${esc(l.art)}</span>` : '';
  const key = `<span class="ln-key">${esc(l.key ?? '')}</span>`;
  const external = l.href && /^https?:/.test(l.href) ? ' rel="noopener"' : '';
  const link = l.href ? `<a href="${esc(l.href)}"${external}>${esc(l.link ?? l.href)}</a>` : '';
  const pal = l.pal
    ? `<span class="ln-pal" aria-hidden="true">${PALETTE.map((c) => `<span style="background:${c}"></span>`).join('')}</span>`
    : '';
  return `<div class="ln k-${l.k}">${art}${key}<span class="ln-t">${esc(l.t)}${link}${pal}</span></div>`;
}

export const linesHtml = (lines: Line[]) => lines.map(lineHtml).join('');
