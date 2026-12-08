import { solveAny } from '../../topics';
import { h, pretty } from '../dom';

export function mount(el: HTMLElement): void {
  const input = h('input', { type: 'text', value: 'x^2 + 5x + 6', autocomplete: 'off', 'aria-label': 'Polynomial to factor', size: '20' }) as HTMLInputElement;
  const out = h('div', { 'aria-live': 'polite' });
  const update = () => {
    const r = solveAny(`factor ${input.value}`);
    if ('error' in r) return out.replaceChildren(h('p', { class: 'message error' }, r.error));
    const nodes: HTMLElement[] = r.steps.map((s) => h('p', { class: 'step-math' }, pretty(s.before), '  →  ', pretty(s.after), '  (', s.reason, ')'));
    if (r.answer) nodes.push(h('p', { class: 'answer' }, 'Factored: ', r.answer, r.verified ? '  ✓ ' : '', r.verified ? 'checked by multiplying back' : ''));
    if (r.message) nodes.push(h('p', { class: 'message' }, r.message));
    out.replaceChildren(...nodes);
  };
  input.addEventListener('input', update);
  el.append(h('label', { class: 'field' }, 'Factor: ', input), out);
  update();
}
