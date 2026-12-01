import { fraction, multiply, type Fraction } from 'mathjs';
import { formsOf, parallelThrough, type Forms } from '../../topics/lines/exact';
import { h } from '../dom';

/** The three forms of the line with slope m through (x1, y1). Inputs are fraction or decimal text. */
export function formsFromPointSlope(m: string, x1: string, y1: string): Forms | { error: string } {
  let fm: Fraction, fx: Fraction, fy: Fraction;
  try {
    [fm, fx, fy] = [m, x1, y1].map((t) => {
      if (!/^\s*-?(\d+\.?\d*|\.\d+)(\/\d+)?\s*$/.test(t)) throw new Error('bad');
      return fraction(t.trim());
    });
  } catch {
    return { error: 'Type numbers like 2, -1/2 or 0.5.' };
  }
  const a = multiply(fm, fraction(-1)) as Fraction;
  const line = parallelThrough({ a, b: fraction(1), c: fraction(0) }, { x: fx, y: fy });
  return formsOf(line, { x: fx, y: fy });
}

export function mount(el: HTMLElement): void {
  const field = (label: string, value: string) => {
    const input = h('input', { type: 'text', value, inputmode: 'text', autocomplete: 'off', 'aria-label': label, size: '6' }) as HTMLInputElement;
    return { input, wrap: h('label', { class: 'field' }, `${label} `, input) };
  };
  const m = field('slope m', '2');
  const x = field('x₁', '1');
  const y = field('y₁', '3');
  const out = h('div', { class: 'forms', 'aria-live': 'polite' });
  const update = () => {
    const f = formsFromPointSlope(m.input.value, x.input.value, y.input.value);
    out.replaceChildren(
      'error' in f
        ? h('p', { class: 'message error' }, f.error)
        : h(
            'ul',
            {},
            h('li', {}, `Slope-intercept: ${f.slopeIntercept}`),
            h('li', {}, `Point-slope: ${f.pointSlope}`),
            h('li', {}, `General: ${f.general}`),
          ),
    );
  };
  for (const f of [m, x, y]) f.input.addEventListener('input', update);
  el.append(h('div', { class: 'row' }, m.wrap, x.wrap, y.wrap), out);
  update();
}
