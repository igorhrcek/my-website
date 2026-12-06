/**
 * Wraps fenced code blocks the way the design shows them: a bordered box with the language as a label,
 * and the `$ ` prompt of shell lines in the accent colour.
 */
const SHELL = new Set(['shell', 'sh', 'bash', 'zsh', 'console', 'terminal']);

function lang(code) {
  const cls = code.properties?.className ?? [];
  const hit = cls.find((c) => String(c).startsWith('language-'));
  return hit ? String(hit).slice('language-'.length) : '';
}

function accentPrompts(code) {
  const text = code.children.map((c) => (c.type === 'text' ? c.value : '')).join('');
  const children = [];
  text.split('\n').forEach((row, i, rows) => {
    const m = /^(\s*)\$ /.exec(row);
    if (m) {
      if (m[1]) children.push({ type: 'text', value: m[1] });
      children.push({ type: 'element', tagName: 'span', properties: { className: ['dollar'] }, children: [{ type: 'text', value: '$' }] });
      children.push({ type: 'text', value: ' ' + row.slice(m[0].length) });
    } else {
      children.push({ type: 'text', value: row });
    }
    if (i < rows.length - 1) children.push({ type: 'text', value: '\n' });
  });
  code.children = children;
}

export default function rehypeCodeblocks() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        const code = child.type === 'element' && child.tagName === 'pre' ? child.children?.find((c) => c.tagName === 'code') : null;
        if (!code) {
          walk(child);
          return child;
        }
        const name = lang(code);
        if (SHELL.has(name)) accentPrompts(code);
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['codeblock'] },
          children: [
            ...(name ? [{ type: 'element', tagName: 'div', properties: { className: ['label'] }, children: [{ type: 'text', value: name }] }] : []),
            child,
          ],
        };
      });
    };
    walk(tree);
  };
}
