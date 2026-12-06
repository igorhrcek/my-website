import { describe, expect, test } from 'bun:test';
import { answer, boot, chips, commands, isSecretCommand, tryPassword, type ShellData } from '../src/lib/shell';

const now = new Date('2026-12-06T12:00:00Z');

function data(over: Partial<ShellData> = {}): ShellData {
  return {
    files: { 'about.txt': ['hi'], 'contact.txt': ['email     x@y.z'] },
    art: ['ab', 'cd'],
    info: [['k ', 'v'], ['', '', true]],
    secret: { password: 'meow', lines: ['the egg'] },
    projects: [{ name: 'tool', summary: 'does things', about: ['tool', 'about it'], url: 'https://example.com/tool' }],
    posts: [{ date: '2026-12-01', title: 'First', href: '/blog/first/' }],
    features: { blog: true, projects: true },
    home: true,
    ...over,
  };
}

const hidden = () => data({ features: { blog: false, projects: false }, projects: [], posts: [] });
const text = (lines: { t: string; link?: string }[]) => lines.map((l) => l.t + (l.link ?? '')).join('\n');

describe('hidden sections', () => {
  test('ls, help, chips and completion say nothing about blog or projects', () => {
    const d = hidden();
    for (const out of [answer(d, 'ls', [], now), answer(d, 'help', [], now)]) {
      expect(text(out)).not.toMatch(/projects|blog/);
    }
    expect(chips(d).flat().join(' ')).not.toMatch(/projects|blog/);
    expect(commands(d).join(' ')).not.toMatch(/projects|blog/);
  });

  test('the boot banner has no project or post rows', () => {
    expect(text(boot(hidden(), now))).not.toMatch(/-- projects --|-- latest posts --/);
  });

  test('ls blog and ls projects are not found', () => {
    expect(answer(hidden(), 'ls blog', [], now)[0].k).toBe('err');
    expect(answer(hidden(), 'cat projects/tool', [], now)[0].k).toBe('err');
  });
});

describe('live sections', () => {
  test('banner lists projects and posts with links', () => {
    const out = boot(data(), now);
    expect(text(out)).toContain('-- projects --');
    expect(out.some((l) => l.href === '/blog/first/' && l.link === 'First')).toBe(true);
  });

  test('cat projects/<name> prints about and the repo link', () => {
    const out = answer(data(), 'cat projects/tool', [], now);
    expect(out[1].t).toBe('about it');
    expect(out.at(-1)?.href).toBe('https://example.com/tool');
  });
});

describe('commands', () => {
  test('cat reads files, with or without .txt', () => {
    expect(answer(data(), 'cat about.txt', [], now)[0].t).toBe('hi');
    expect(answer(data(), 'cat about', [], now)[0].t).toBe('hi');
    expect(answer(data(), 'cat nope', [], now)[0].t).toBe('cat: nope: no such file');
  });

  test('cd ~ is a link away from home, a note at home', () => {
    expect(answer(data(), 'cd ~', [], now)[0].t).toBe('already home.');
    expect(answer(data({ home: false }), 'cd ~', [], now)[0].href).toBe('/');
  });

  test('unknown commands say so', () => {
    expect(answer(data(), 'frobnicate', [], now)[0].t).toBe('deck: command not found: frobnicate');
  });

  test('history numbers what was typed', () => {
    expect(text(answer(data(), 'history', ['ls', 'history'], now))).toBe('  1  ls\n  2  history');
  });
});

describe('secret.txt', () => {
  test('is recognised in its usual spellings', () => {
    for (const c of ['cat secret.txt', 'secret', 'less ./secret.txt', 'cat ~/secret']) expect(isSecretCommand(c)).toBe(true);
    expect(isSecretCommand('cat about.txt')).toBe(false);
  });

  test('right password unlocks, three wrong ones lock out, empty cancels', () => {
    const d = data();
    expect(text(tryPassword(d, 'meow', 0).lines)).toContain('the egg');
    expect(tryPassword(d, 'nope', 0)).toMatchObject({ done: false, tries: 1 });
    expect(text(tryPassword(d, 'nope', 2).lines)).toContain('3 failed attempts');
    expect(text(tryPassword(d, '', 1).lines)).toContain('cancelled.');
  });
});
