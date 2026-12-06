/**
 * The deck's shell: turns a typed command into lines of output. Pure functions, no DOM,
 * so the same code renders the first screen at build time and answers commands in the browser.
 */

export type Kind = 'in' | 'out' | 'dim' | 'ok' | 'err' | 'head';

export interface Line {
  k: Kind;
  t: string;
  /** Bold accent label before the text (fetch card rows). */
  key?: string;
  /** ASCII art column (fetch card). */
  art?: string;
  /** Show the colour palette swatches after the text. */
  pal?: boolean;
  /** Turn `link` into a link to `href`, after the text. */
  href?: string;
  link?: string;
}

export interface ShellProject {
  name: string;
  summary: string;
  about: string[];
  url: string;
}

export interface ShellPost {
  date: string;
  title: string;
  href: string;
}

export interface ShellData {
  files: Record<string, string[]>;
  art: string[];
  info: [string, string, boolean?][];
  secret: { password: string; lines: string[] };
  /** Empty while the Projects section is off. */
  projects: ShellProject[];
  /** Empty while the Blog section is off. */
  posts: ShellPost[];
  features: { blog: boolean; projects: boolean };
  /** True on the home page, where `cd ~` has nowhere to go. */
  home: boolean;
}

export const PROMPT = 'guest@deck:~$';
export const HOME_HREF = '/';
export const PROJECTS_HREF = '/projects/';
export const BLOG_HREF = '/blog/';
const POSTS_IN_LIST = 4;

const line = (k: Kind, t: string): Line => ({ k, t });
const out = (arr: string[]): Line[] => arr.map((t) => line('out', t));

export function fetchLines(d: ShellData): Line[] {
  const blank = d.art[0].replace(/./g, ' ');
  return d.info.map((r, i) => ({ k: 'out', art: d.art[i] ?? blank, key: r[0], t: r[1], pal: !!r[2] }));
}

/** The login banner: operator card, then the projects and latest posts when those sections are live. */
export function motd(d: ShellData, now: Date): Line[] {
  const card = fetchLines(d);
  let lines: Line[] = card.slice(0, -2).concat(card.slice(-1));
  if (d.features.projects && d.projects.length) {
    lines = lines.concat([line('out', ''), line('head', '-- projects --')], listProjects(d));
  }
  if (d.features.blog && d.posts.length) {
    lines = lines.concat([line('out', ''), line('head', '-- latest posts --')], listPosts(d));
  }
  return lines.concat([line('out', ''), line('dim', 'Last login: ' + now.toUTCString() + ' on tty0')]);
}

/** What the home terminal prints when it boots. */
export function boot(d: ShellData, now: Date): Line[] {
  return [
    line('ok', '[ ok ] link established · igor.deck'),
    line('ok', '[ ok ] guest access granted · /home/guest mounted read-only'),
    line('out', ''),
    ...motd(d, now),
    line('out', ''),
    line('dim', 'Type "help", or tap a command below.'),
  ];
}

function listProjects(d: ShellData): Line[] {
  return d.projects
    .map((p) => line('out', p.name + '   ' + p.summary))
    .concat([{ k: 'out', t: '', href: PROJECTS_HREF, link: 'all projects ->' }]);
}

function listPosts(d: ShellData): Line[] {
  return d.posts
    .slice(0, POSTS_IN_LIST)
    .map((p): Line => ({ k: 'out', t: p.date + '   ', href: p.href, link: p.title }))
    .concat([{ k: 'out', t: '', href: BLOG_HREF, link: 'all posts ->' }]);
}

/** Commands for tab completion, in the order they are offered. */
export function commands(d: ShellData): string[] {
  const list = ['help', 'cd ~', 'motd', 'ls'];
  if (d.features.projects) list.push('ls projects', ...d.projects.map((p) => 'cat projects/' + p.name));
  if (d.features.blog) list.push('ls blog');
  list.push(
    'fetch',
    ...Object.keys(d.files).map((f) => 'cat ' + f),
    'cat secret.txt',
    'whoami',
    'uname -a',
    'date',
    'ping',
    'history',
    'contact',
    'clear',
  );
  return list;
}

/** The quick-command buttons under the terminal: [label, command]. */
export function chips(d: ShellData): [string, string][] {
  const list: [string, string][] = [
    ['help', 'help'],
    ['ls', 'ls'],
    ['motd', 'motd'],
    ['about', 'cat about.txt'],
    ['career', 'cat career.txt'],
  ];
  if (d.features.projects) list.push(['projects', 'ls projects']);
  if (d.features.blog) list.push(['blog', 'ls blog']);
  list.push(['contact', 'contact'], ['clear', 'clear']);
  return list;
}

export function isSecretCommand(c: string): boolean {
  return /^(cat |less |more )?(~\/|\.\/)?secret(\.txt)?$/.test(c.trim().toLowerCase().replace(/\s+/g, ' '));
}

export function isClear(c: string): boolean {
  return c.trim().toLowerCase() === 'clear';
}

/** Answer one command. `history` is everything typed so far, this command included. */
export function answer(d: ShellData, c: string, history: string[], now: Date): Line[] {
  const q = c.trim().toLowerCase().replace(/\s+/g, ' ');

  if (q === 'help') {
    const rows = ['ls                list the files on this deck'];
    if (d.features.projects) rows.push('ls projects       things I have built');
    if (d.features.blog) rows.push('ls blog           things I have written');
    rows.push(
      'cd ~              back to the start',
      'motd              the login banner again',
      'fetch             the operator card',
      'cat <file>        read one (about, career, status, stack, contact)',
      'whoami            who you are here',
      'history           what you have typed',
      'contact           how to reach me',
      'clear             wipe the screen',
      '',
      'A few more are hidden. Guess.',
    );
    return out(rows);
  }

  if (q === 'ls' || q === 'ls -la' || q === 'ls -l' || q === 'ls -a' || q === 'ls ~') {
    const dirs = [d.features.projects ? 'projects/' : '', d.features.blog ? 'blog/' : ''].filter(Boolean);
    const rows = [Object.keys(d.files).concat(['secret.txt']).join('   ')];
    return out(dirs.length ? [dirs.join('   '), ...rows] : rows);
  }

  const path = q
    .replace(/ ?\|.*$/, '')
    .replace(/^ls (-\w+ )+/, 'ls ')
    .replace(/^(ls|cat|cd|open) /, '')
    .replace(/^~\//, '')
    .replace(/^\.\//, '')
    .replace(/\/$/, '');

  if (q === 'cd' || q === 'cd ~' || q === 'cd ..' || q === 'cd /' || q === 'home') {
    return d.home ? [line('dim', 'already home.')] : [{ k: 'out', t: '', href: HOME_HREF, link: 'home ->' }];
  }
  if (q === 'motd' || path === '/etc/motd' || path === 'motd') return motd(d, now);

  if (d.features.projects && path === 'projects' && !q.startsWith('cat')) return listProjects(d);
  if (d.features.blog && path === 'blog' && !q.startsWith('cat')) return listPosts(d);

  if (d.features.projects) {
    const proj = d.projects.find((p) => path === p.name || path === 'projects/' + p.name);
    if (proj) return out(proj.about).concat([{ k: 'out', t: '', href: proj.url, link: proj.url }]);
  }

  if (q.startsWith('cd')) {
    const where = [d.features.projects ? '"ls projects"' : '', d.features.blog ? '"ls blog"' : ''].filter(Boolean);
    return [line('dim', 'cd: guests stay in ~.' + (where.length ? ' Try ' + where.join(' or ') + '.' : ''))];
  }

  if (q.startsWith('cat') || d.files[q] || d.files[q + '.txt']) {
    const name = q.replace(/^cat ?/, '').replace(/^~\//, '').replace(/^\.\//, '');
    if (!name) return [line('err', 'cat: which file? try "ls"')];
    const file = d.files[name] || d.files[name + '.txt'];
    if (!file) return [line('err', 'cat: ' + name + ': no such file')];
    return out(file);
  }

  if (q === 'jack in' || q === 'contact') return out(d.files['contact.txt']);
  if (q === 'fetch' || q === 'neofetch' || q === 'fastfetch') return fetchLines(d);
  if (q === 'whoami') return out(['guest']);
  if (q === 'id') return out(['uid=1000(guest) gid=1000(guest) groups=1000(guest)']);
  if (q === 'pwd') return out(['/home/guest']);
  if (q === 'uname' || q === 'uname -a') return out(['DeckOS igor.deck #1 SMP PREEMPT_DYNAMIC x86_64']);
  if (q === 'date') return out([now.toUTCString()]);
  if (q === 'ping' || q.startsWith('ping ')) return out(['64 bytes from igor.deck: icmp_seq=1 ttl=64. Still here.']);
  if (q === 'history') return out(history.map((h, i) => '  ' + (i + 1) + '  ' + h));
  if (q.startsWith('echo ')) return out([c.trim().slice(5)]);
  if (q.startsWith('sudo')) return [line('err', 'guest is not in the sudoers file. ICE has been notified.')];
  if (q === 'meow' || q === 'pspsps') return out(['purr.']);
  if (q === 'engage' || q === 'make it so') return out(['No warp core on this deck. Impulse only.']);
  if (q.startsWith('rm ')) return [line('err', 'rm: read-only file system. Nice try.')];
  if (q === 'exit' || q === 'logout') return out(['There is no exit. Only clear.']);
  return [line('err', 'deck: command not found: ' + c.trim()), line('dim', 'try "help"')];
}

export type PasswordResult =
  | { done: true; lines: Line[] }
  | { done: false; lines: Line[]; tries: number };

/** While secret.txt waits for a password, typed input goes here instead of to `answer`. */
export function tryPassword(d: ShellData, typed: string, tries: number): PasswordResult {
  if (!typed.trim()) return { done: true, lines: [line('in', 'password:'), line('dim', 'cancelled.'), line('out', '')] };
  const echo = line('in', 'password: ' + typed.replace(/./g, '*'));
  if (typed === d.secret.password) {
    return { done: true, lines: [echo, line('ok', '[ ok ] secret.txt unlocked'), ...out(d.secret.lines), line('out', '')] };
  }
  const n = tries + 1;
  if (n >= 3) {
    return { done: true, lines: [echo, line('err', 'access denied. 3 failed attempts, ICE has been notified.'), line('out', '')] };
  }
  const left = 3 - n;
  return { done: false, tries: n, lines: [echo, line('err', 'access denied. ' + left + ' attempt' + (left === 1 ? '' : 's') + ' left.')] };
}
