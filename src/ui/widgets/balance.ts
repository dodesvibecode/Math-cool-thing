import { parseProblem } from '../../core/parse';
import type { Problem } from '../../core/types';
import { applyToBothSides, balanceState } from '../../topics/linear-equations/balance';
import { solveEquation } from '../../topics/linear-equations/rules';
import { h, pretty } from '../dom';
import { t } from '../i18n';

const OPS = { '+': 'Add', '-': 'Subtract', '*': 'Multiply by', '/': 'Divide by' } as const;

export function mount(el: HTMLElement): void {
  const start = parseProblem('2x+3=11') as Problem;
  let problem = start;
  let target = solveEquation(start).answer;

  const left = h('div', { class: 'pan' });
  const right = h('div', { class: 'pan' });
  const status = h('p', { class: 'message', 'aria-live': 'polite' });
  const log = h('ol', { class: 'log' });
  const eq = h('input', { type: 'text', value: '2x + 3 = 11', 'aria-label': 'Equation' }) as HTMLInputElement;
  const op = h(
    'select',
    { 'aria-label': 'Operation' },
    ...Object.entries(OPS).map(([k, v]) => h('option', { value: k }, v)),
  ) as HTMLSelectElement;
  const amount = h('input', { type: 'number', value: '3', step: 'any', 'aria-label': 'Number' }) as HTMLInputElement;

  const draw = () => {
    const s = balanceState(problem);
    left.textContent = pretty(s.left);
    right.textContent = pretty(s.right);
    const done = target !== null && `${s.left} = ${s.right}` === target;
    status.textContent = done ? `${t('Solved:')} ${target}` : t('Do the same thing to both sides to get x alone.');
  };

  el.append(
    h('div', { class: 'row' }, eq, h('button', { type: 'button', id: 'balance-set' }, 'Set equation')),
    h('div', { class: 'scale', role: 'img', 'aria-label': 'A balance scale, level' }, left, h('div', { class: 'fulcrum' }, '='), right),
    h('div', { class: 'row' }, op, amount, h('button', { type: 'button', id: 'balance-do' }, 'Do it to both sides')),
    status,
    log,
  );

  el.querySelector('#balance-set')!.addEventListener('click', () => {
    const p = parseProblem(eq.value);
    if ('error' in p || p.kind !== 'equation' || p.variables.length > 1) {
      status.textContent = t('Type a one-letter equation, like 2x + 3 = 11.');
      return;
    }
    problem = p;
    target = solveEquation(p).answer;
    log.replaceChildren();
    draw();
  });
  el.querySelector('#balance-do')!.addEventListener('click', () => {
    const n = Number(amount.value);
    const kind = op.value as keyof typeof OPS;
    if (amount.value === '' || !Number.isFinite(n)) return void (status.textContent = t('Type a number first.'));
    if ((kind === '/' || kind === '*') && n === 0) {
      return void (status.textContent = t(kind === '/' ? "You can't divide by zero." : 'Multiplying by 0 would wipe out the equation. Try another number.'));
    }
    problem = applyToBothSides(problem, kind, n);
    log.append(h('li', {}, OPS[kind], ` ${n} `, 'on both sides'));
    draw();
  });
  draw();
}
