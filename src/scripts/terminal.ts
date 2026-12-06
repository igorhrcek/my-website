/** The terminal in the browser: boot animation, the prompt, history, tab completion and the secret.txt password. */
import { answer, boot, commands, isClear, isSecretCommand, PROMPT, tryPassword, type Line, type ShellData } from '../lib/shell';
import { lineHtml } from '../lib/render';

const MAX_LINES = 200;
const BOOT_STEP_MS = 140;

export function start(root: HTMLElement) {
  const cfgEl = root.querySelector<HTMLScriptElement>('[data-shell]');
  const out = root.querySelector<HTMLElement>('[data-out]');
  const box = root.querySelector<HTMLElement>('[data-lines]');
  const form = root.querySelector<HTMLFormElement>('[data-prompt]');
  const input = root.querySelector<HTMLInputElement>('#cli');
  const label = root.querySelector<HTMLElement>('[data-label]');
  if (!cfgEl || !out || !box || !form || !input || !label) return;

  const { data, boot: animate } = JSON.parse(cfgEl.textContent || '{}') as { data: ShellData; boot: boolean };
  const isScreen = out.classList.contains('screen');
  const completions = commands(data);
  const hist: string[] = [];
  let histAt = 0;
  let pw = false;
  let tries = 0;
  let timer: number | undefined;

  const render = (lines: Line[]) => lines.map(lineHtml).join('');

  function stopBoot() {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
    box!.querySelectorAll('.pending').forEach((el) => el.classList.remove('pending'));
  }

  function follow() {
    if (isScreen) out!.scrollTop = out!.scrollHeight;
    else box!.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }

  function push(lines: Line[]) {
    box!.insertAdjacentHTML('beforeend', render(lines));
    while (box!.children.length > MAX_LINES) box!.firstElementChild!.remove();
    follow();
  }

  function setPassword(on: boolean) {
    pw = on;
    label!.textContent = on ? 'password:' : PROMPT;
    input!.type = on ? 'password' : 'text';
    input!.placeholder = on ? '' : 'try: help';
  }

  function exec(raw: string, fromButton = false) {
    stopBoot();
    if (pw && !fromButton) {
      const r = tryPassword(data, raw, tries);
      push(r.lines);
      if (r.done) { setPassword(false); tries = 0; } else tries = r.tries;
      return;
    }
    const c = raw.trim();
    if (!c) return;
    hist.push(c);
    histAt = hist.length;
    setPassword(false);
    tries = 0;
    if (isClear(c)) { box!.innerHTML = ''; return; }
    const asked: Line = { k: 'in', t: PROMPT + ' ' + c };
    if (isSecretCommand(c)) {
      push([asked, { k: 'dim', t: 'secret.txt is locked. Empty password cancels.' }]);
      setPassword(true);
      return;
    }
    push([asked, ...answer(data, c, hist, new Date()), { k: 'out', t: '' }]);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    exec(v);
  });

  input.addEventListener('keydown', (e) => {
    if (pw) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!hist.length) return;
      e.preventDefault();
      histAt = Math.max(0, Math.min(hist.length, histAt + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = hist[histAt] ?? '';
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      const typed = input.value.toLowerCase();
      if (!typed) return;
      const hit = completions.find((c) => c.startsWith(typed) && c !== typed);
      if (!hit) return;
      e.preventDefault();
      input.value = hit;
    }
  });

  root.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach((b) =>
    b.addEventListener('click', () => exec(b.dataset.cmd || '', true)),
  );

  // Home: redraw the banner with the visitor's own "Last login" time, then type it out line by line.
  if (isScreen) {
    box.innerHTML = render(boot(data, new Date()));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate && !still) {
      const rows = Array.from(box.children);
      rows.forEach((el) => el.classList.add('pending'));
      let i = 0;
      timer = window.setInterval(() => {
        if (i >= rows.length) { stopBoot(); return; }
        rows[i++].classList.remove('pending');
      }, BOOT_STEP_MS);
    }
    delete out.dataset.boot;
  }
}
