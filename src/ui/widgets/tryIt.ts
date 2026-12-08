import type { Lesson } from '../../core/topic';
import { solveAny } from '../../topics';
import { h, pretty, raw } from '../dom';

/** A small solver box for a lesson: type a problem like the examples and see the steps. */
export function mount(el: HTMLElement, lesson?: Lesson): void {
  const examples = lesson?.examples ?? ['2x + 3 = 11'];
  const input = h('input', { type: 'text', value: examples[0], autocomplete: 'off', 'aria-label': 'Try a problem', size: '28' }) as HTMLInputElement;
  const out = h('div', { 'aria-live': 'polite' });
  const update = () => {
    const r = solveAny(input.value);
    if ('error' in r) return out.replaceChildren(h('p', { class: 'message error' }, r.error));
    const nodes: HTMLElement[] = r.steps.map((s) =>
      h('p', { class: 'step-math' }, pretty(s.before), '  →  ', pretty(s.after), '  (', s.reason, ')'),
    );
    if (r.answer) nodes.push(h('p', { class: 'answer' }, 'Answer: ', pretty(r.answer), r.verified ? '  ✓ ' : '', r.verified ? 'checked' : ''));
    if (r.message) nodes.push(h('p', { class: 'message' }, r.message));
    out.replaceChildren(...nodes);
  };
  input.addEventListener('input', update);
  const chips = examples.map((ex) => {
    const b = h('button', { type: 'button', class: 'chip' }, raw(pretty(ex)));
    b.addEventListener('click', () => {
      input.value = ex;
      update();
    });
    return b;
  });
  el.append(
    h('label', { class: 'field' }, 'Try a problem: ', input),
    h('div', { class: 'examples', role: 'group', 'aria-label': 'Examples' }, ...chips),
    out,
  );
  update();
}
