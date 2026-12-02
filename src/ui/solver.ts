import { formatProblem } from '../core/format';
import { parseProblem } from '../core/parse';
import type { Solution, Step } from '../core/types';
import { solveAny } from '../topics';
import type { Method } from '../topics/systems/solve';
import type { Grade } from '../core/topic';
import { h, pretty } from './dom';
import { renderGradePicker } from './grades';

/** The last problem typed, so going to a lesson and back doesn't lose your work. */
let lastProblem = '';
let method: Method = 'substitution';
export const forgetLastProblem = (): void => {
  lastProblem = '';
  method = 'substitution';
};

const METHODS: { id: Method; label: string }[] = [
  { id: 'substitution', label: 'Substitution' },
  { id: 'elimination', label: 'Elimination' },
];

const EXAMPLES = ['2x + 3 = 11', '3(x - 2) <= 9', '-2x > 6', 'y = 2x + 1; y = -x + 4', '2x + 3y = 6', '(x+2)(x+3)', 'factor x^2+5x+6'];

function stepCard(step: Step, index: number): HTMLElement {
  return h(
    'li',
    { class: 'step', 'data-testid': 'step' },
    h('div', { class: 'step-name' }, `${index + 1}. ${step.ruleName}`),
    h('p', { class: 'step-reason' }, `${step.reason}.`),
    h('code', { class: 'step-math' }, `${pretty(step.before)}  →  ${pretty(step.after)}`),
    h('a', { class: 'learn', href: `#/lesson/${step.lessonId}` }, 'Learn this'),
  );
}

function showResult(into: HTMLElement, result: Solution | { error: string }): void {
  into.replaceChildren();
  if ('error' in result) {
    into.append(h('p', { class: 'message error', 'data-testid': 'message' }, result.error));
    return;
  }
  if (result.steps.length > 0) {
    into.append(h('ol', { class: 'steps' }, ...result.steps.map(stepCard)));
  }
  if (result.answer) {
    into.append(
      h(
        'div',
        { class: 'answer', 'data-testid': 'answer' },
        h('span', { class: 'answer-text' }, pretty(result.answer)),
        result.verified
          ? h('span', { class: 'badge ok' }, 'checked ✓')
          : h('span', { class: 'badge warn' }, "I couldn't double-check this answer"),
      ),
    );
  }
  if (result.message) into.append(h('p', { class: 'message', 'data-testid': 'message' }, result.message));
  if (!result.answer && !result.message) {
    into.append(h('p', { class: 'message', 'data-testid': 'message' }, 'Nothing to do: that is already as simple as it gets.'));
  }
}

export function renderSolver(root: HTMLElement, grade: Grade = 10): void {
  const input = h('input', {
    id: 'problem',
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    placeholder: '2x + 3 = 11',
  }) as HTMLInputElement;
  const preview = h('div', { id: 'preview', class: 'preview', 'aria-live': 'polite' });
  const result = h('section', { id: 'result', 'aria-live': 'polite' });
  const form = h(
    'form',
    { id: 'solver-form' },
    h('label', { for: 'problem' }, 'Your problem'),
    h('div', { class: 'row' }, input, h('button', { type: 'submit', id: 'solve' }, 'Solve')),
  ) as HTMLFormElement;

  const run = () => {
    lastProblem = input.value;
    showResult(result, solveAny(input.value, { method }));
    const parsed = parseProblem(input.value.trim());
    if (!('error' in parsed) && parsed.kind === 'system') {
      result.prepend(
        h(
          'div',
          { class: 'methods', role: 'group', 'aria-label': 'Method' },
          'Method: ',
          ...METHODS.map((m) => {
            const b = h('button', { type: 'button', class: 'chip', 'data-testid': `method-${m.id}`, 'aria-pressed': String(m.id === method) }, m.label);
            b.addEventListener('click', () => {
              method = m.id;
              run();
            });
            return b;
          }),
        ),
      );
    }
  };

  input.addEventListener('input', () => {
    const text = input.value.trim();
    if (!text) return preview.replaceChildren();
    const parsed = parseProblem(text);
    preview.textContent = pretty('error' in parsed ? text : formatProblem(parsed));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run();
  });

  const examples = h(
    'p',
    { class: 'examples' },
    'Try: ',
    ...EXAMPLES.map((ex) => {
      const b = h('button', { type: 'button', class: 'chip' }, pretty(ex));
      b.addEventListener('click', () => {
        input.value = ex;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        run();
      });
      return b;
    }),
  );

  root.replaceChildren(
    h(
      'main',
      { class: 'page' },
      h('h1', {}, 'Math Cool Thing'),
      h('p', { class: 'lead' }, "Type an algebra problem and I'll show every step."),
      form,
      preview,
      examples,
      result,
      renderGradePicker(grade),
    ),
  );

  if (lastProblem) {
    input.value = lastProblem;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    run();
  }
}
