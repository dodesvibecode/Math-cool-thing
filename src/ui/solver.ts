import { formatProblem } from '../core/format';
import { parseProblem } from '../core/parse';
import type { Solution, Step } from '../core/types';
import { solveAny } from '../topics';
import type { Method } from '../topics/systems/solve';
import type { Grade } from '../core/topic';
import { h, pretty } from './dom';
import { renderGradePicker } from './grades';
import { gradeLabel } from '../topics/grades';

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

const EXAMPLES = ['2x + 3 = 11', '3(x - 2) <= 9', '-2x > 6', 'y = 2x + 1; y = -x + 4', '2x + 3y = 6', '(x+2)(x+3)', 'factor x^2+5x+6', 'gcf of 12 and 18', 'x^3 * x^4', 'f(x) = 2x + 3; f(4)', 'arithmetic sequence 3, 7, 11, 15', 'right triangle opposite 3 adjacent 4'];

function stepCard(step: Step, index: number): HTMLElement {
  return h(
    'li',
    { class: 'step', 'data-testid': 'step' },
    h('div', { class: 'step-name' }, `${index + 1}. ${step.ruleName}`),
    h('p', { class: 'step-reason' }, `${step.reason}.`),
    h('code', { class: 'step-math' }, `${pretty(step.before)}  →  ${pretty(step.after)}`),
    h('a', { class: 'learn', href: `#/lesson/${step.lessonId}` }, 'Learn this', h('span', { class: 'sr-only' }, `: ${step.ruleName}`)),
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
    enterkeyhint: 'go',
    'aria-describedby': 'problem-hint',
  }) as HTMLInputElement;
  const hint = h(
    'p',
    { id: 'problem-hint', class: 'hint' },
    'Use ^ for powers (x^2) and / for fractions (x/2). Press Enter or the Solve button.',
  );
  const preview = h('div', { id: 'preview', class: 'preview', 'aria-hidden': 'true' });
  const result = h('section', { id: 'result', tabindex: '-1', role: 'region', 'aria-label': 'Solution' });
  const form = h(
    'form',
    { id: 'solver-form' },
    h('label', { for: 'problem' }, 'Your problem'),
    h('div', { class: 'row' }, input, h('button', { type: 'submit', id: 'solve' }, 'Solve')),
    hint,
  ) as HTMLFormElement;

  const run = (focus: 'result' | Method | null = 'result') => {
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
              run(m.id);
            });
            return b;
          }),
        ),
      );
    }
    if (focus === 'result') result.focus();
    else if (focus) result.querySelector<HTMLElement>(`[data-testid="method-${focus}"]`)?.focus();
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
    'div',
    { class: 'examples', role: 'group', 'aria-label': 'Examples' },
    h('span', { class: 'examples-label', 'aria-hidden': 'true' }, 'Try: '),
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
  const help = h(
    'details',
    { class: 'help' },
    h('summary', {}, 'What can I type?'),
    h(
      'ul',
      {},
      h('li', {}, 'Equations and inequalities: 2x + 3 = 11, 3(x - 2) <= 9'),
      h('li', {}, 'Simplify or expand: 2x + 3x, (x+2)(x+3)'),
      h('li', {}, 'Factor: factor x^2 + 5x + 6'),
      h('li', {}, 'Two equations (a system), separated by a semicolon: y = 2x + 1; y = -x + 4'),
      h('li', {}, 'Numbers: prime factors of 360, gcf of 12 and 18, lcm of 4 and 6'),
      h('li', {}, 'Powers: x^3 * x^4, (2x^2)^3, x^5 / x^2, 2^-3'),
      h('li', {}, 'Functions: f(x) = 2x + 3; f(4), or a relation like {(1,2),(2,3)}'),
      h('li', {}, 'Sequences: arithmetic sequence 3, 7, 11, 15; term 20'),
      h('li', {}, 'Right triangles: right triangle opposite 3 adjacent 4, or sin 30'),
      h('li', {}, 'A line: y = 2x + 1, line through (1,2) and (3,8), parallel to y = 2x + 1 through (4,3)'),
    ),
  );

  document.title = `${gradeLabel(grade)} · Math Problem Solver`;
  root.replaceChildren(
    h(
      'main',
      { class: 'page' },
      h('h1', { tabindex: '-1' }, 'Math Problem Solver'),
      h('p', { class: 'lead' }, 'Type a math problem. You get every step explained, and a short lesson for any step you want to understand.'),
      form,
      preview,
      examples,
      help,
      result,
      renderGradePicker(grade),
      h(
        'footer',
        { class: 'site-footer' },
        'Free and open source. Works offline once loaded. Follows the ',
        h('a', { href: 'https://curriculum.gov.bc.ca/curriculum/mathematics' }, 'BC mathematics curriculum'),
        '. ',
        h('a', { href: 'https://github.com/dodesvibecode/Math-cool-thing' }, 'Source code'),
        '.',
      ),
    ),
  );

  if (lastProblem) {
    input.value = lastProblem;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    run();
  }
}
