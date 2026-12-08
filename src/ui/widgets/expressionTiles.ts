import type { Fraction } from 'mathjs';
import { parts, toLinear } from '../../core/linear';
import { parseProblem } from '../../core/parse';
import { solveExpression } from '../../topics/expressions/rules';
import { h, pretty } from '../dom';

function tiles(variable: string, count: number): HTMLElement[] {
  const neg = count < 0;
  return Array.from({ length: Math.min(Math.abs(count), 20) }, () =>
    h('span', { class: `tile var${neg ? ' neg' : ''}` }, neg ? `−${variable}` : variable),
  );
}

export function mount(el: HTMLElement): void {
  const input = h('input', { type: 'text', value: '2x + 3x + 4', 'aria-label': 'Expression' }) as HTMLInputElement;
  const out = h('div', { 'aria-live': 'polite' });

  const run = () => {
    out.replaceChildren();
    const p = parseProblem(input.value);
    if ('error' in p || p.kind !== 'expression') {
      out.append(h('p', { class: 'message error' }, 'Type an expression, like 2x + 3x + 4.'));
      return;
    }
    const s = solveExpression(p);
    out.append(
      ...s.steps.map((st) => h('p', { class: 'step-math' }, pretty(st.before), '  →  ', pretty(st.after), '  (', st.reason, ')')),
    );
    const ans = s.answer ? parseProblem(s.answer) : null;
    const lin = ans && !('error' in ans) ? toLinear(ans.sides[0]) : null;
    if (lin) {
      const row = h('div', { class: 'tilerow', 'aria-label': `Result: ${s.answer}` });
      const value = (f: Fraction) => Number(parts(f).n) / Number(parts(f).d);
      for (const [v, c] of Object.entries(lin.coef)) {
        if (Number.isInteger(value(c))) row.append(...tiles(v, value(c)));
      }
      const k = value(lin.const);
      if (Number.isInteger(k)) {
        for (let i = 0; i < Math.min(Math.abs(k), 20); i++) {
          row.append(h('span', { class: `tile one${k < 0 ? ' neg' : ''}` }, k < 0 ? '−1' : '1'));
        }
      }
      out.append(row);
    }
    out.append(h('p', { class: 'answer' }, 'Simplified: ', s.answer ?? ''));
  };

  el.append(h('div', { class: 'row' }, input, h('button', { type: 'button', id: 'tiles-go' }, 'Combine')), out);
  el.querySelector('#tiles-go')!.addEventListener('click', run);
  run();
}
