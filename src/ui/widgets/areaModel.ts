import { polyMul, polyToString, parsePolyText, toPoly, type Poly } from '../../topics/polynomials/poly';
import { h } from '../dom';

function read(text: string): { poly: Poly; variable: string } | null {
  const node = parsePolyText(text);
  const r = node && toPoly(node);
  return r && r.poly.length > 0 ? r : null;
}

/** The rectangle pieces of (a)(b): one cell per pair of terms, and the combined total. */
export function areaCells(a: string, b: string): { cells: string[][]; sum: string } | { error: string } {
  const A = read(a);
  const B = read(b);
  if (!A || !B) return { error: 'Type each side as a polynomial in x, like x + 2.' };
  const v = A.poly.every((m) => m.exp === 0) ? B.variable : A.variable;
  if (!A.poly.every((m) => m.exp === 0) && !B.poly.every((m) => m.exp === 0) && A.variable !== B.variable) {
    return { error: 'Use the same letter in both brackets.' };
  }
  const cells = A.poly.map((x) => B.poly.map((y) => polyToString(polyMul([x], [y]), v)));
  return { cells, sum: polyToString(polyMul(A.poly, B.poly), v) };
}

export function mount(el: HTMLElement): void {
  const field = (label: string, value: string) => {
    const input = h('input', { type: 'text', value, autocomplete: 'off', 'aria-label': label, size: '10' }) as HTMLInputElement;
    return { input, wrap: h('label', { class: 'field' }, `${label} `, input) };
  };
  const a = field('First bracket', 'x + 2');
  const b = field('Second bracket', 'x + 3');
  const out = h('div', { 'aria-live': 'polite' });
  const update = () => {
    const r = areaCells(a.input.value, b.input.value);
    if ('error' in r) return out.replaceChildren(h('p', { class: 'message error' }, r.error));
    const A = read(a.input.value)!;
    const B = read(b.input.value)!;
    const v = A.variable;
    const head = h('tr', {}, h('td', {}, h('span', { class: 'sr-only' }, 'times')), ...B.poly.map((m) => h('th', {}, polyToString([m], v))));
    const rows = r.cells.map((row, i) =>
      h('tr', {}, h('th', {}, polyToString([A.poly[i]], v)), ...row.map((c) => h('td', { class: `cell row${i % 4}` }, c))),
    );
    out.replaceChildren(
      h('div', { class: 'scroll-x' }, h('table', { class: 'area-model' }, head, ...rows)),
      h('p', { class: 'answer' }, `Add the pieces: ${r.sum}`),
    );
  };
  for (const f of [a, b]) f.input.addEventListener('input', update);
  el.append(h('div', { class: 'row' }, a.wrap, b.wrap), out);
  update();
}
