import { parseProblem } from '../../core/parse';
import { verifyAnswer } from '../../core/verify';
import { numberLineRange, solveInequality } from '../../topics/inequalities/rules';
import { h, pretty } from '../dom';
import { t } from '../i18n';

const NS = 'http://www.w3.org/2000/svg';
const MIN = -10;
const MAX = 10;
const W = 420;
const px = (v: number) => 20 + ((v - MIN) / (MAX - MIN)) * (W - 40);
const svg = (tag: string, attrs: Record<string, string>) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

export function mount(el: HTMLElement): void {
  const input = h('input', { type: 'text', value: '2x + 3 < 11', 'aria-label': 'Inequality' }) as HTMLInputElement;
  const board = svg('svg', { viewBox: `0 0 ${W} 80`, class: 'numberline', role: 'img', 'aria-label': 'Number line' });
  const status = h('p', { class: 'message', 'aria-live': 'polite' });
  const probe = h('input', { type: 'range', min: String(MIN), max: String(MAX), step: '0.5', value: '0', 'aria-label': 'Test a number' }) as HTMLInputElement;
  const probeText = h('p', { class: 'message', 'aria-live': 'polite' });
  let problem = parseProblem(input.value);

  const draw = () => {
    board.replaceChildren();
    board.append(svg('line', { x1: String(px(MIN)), y1: '40', x2: String(px(MAX)), y2: '40', class: 'axis' }));
    for (let v = MIN; v <= MAX; v += 2) {
      board.append(svg('line', { x1: String(px(v)), y1: '34', x2: String(px(v)), y2: '46', class: 'axis' }));
      const t = svg('text', { x: String(px(v)), y: '64', 'text-anchor': 'middle', class: 'tick' });
      t.textContent = String(v);
      board.append(t);
    }
    if ('error' in problem || problem.kind !== 'inequality' || problem.variables.length !== 1) return;
    const s = solveInequality(problem);
    if (!s.answer) return;
    const r = numberLineRange(s.answer);
    const from = r.from ?? MIN;
    const to = r.to ?? MAX;
    board.append(svg('line', { x1: String(px(from)), y1: '40', x2: String(px(to)), y2: '40', class: 'ray' }));
    for (const [value, closed] of [[r.from, r.closedFrom], [r.to, r.closedTo]] as const) {
      if (value === null) continue;
      board.append(svg('circle', { cx: String(px(value)), cy: '40', r: '7', class: closed ? 'dot closed' : 'dot open' }));
    }
  };
  const refresh = () => {
    problem = parseProblem(input.value);
    if ('error' in problem || problem.kind !== 'inequality' || problem.variables.length !== 1) {
      status.textContent = t('Type a one-letter inequality, like 2x + 3 < 11.');
    } else {
      const s = solveInequality(problem);
      status.textContent = s.answer ? `${t('Solution:')} ${pretty(s.answer)}` : t(s.message ?? '');
    }
    draw();
    test();
  };
  const test = () => {
    const v = Number(probe.value);
    if ('error' in problem || problem.kind !== 'inequality') return void (probeText.textContent = '');
    const ok = verifyAnswer(problem, problem.variable, v);
    probeText.textContent = `${problem.variable} = ${v}: ${t(ok ? 'works ✓' : "doesn't work ✗")}`;
  };

  el.append(
    h('div', { class: 'row' }, input, h('button', { type: 'button', id: 'line-show' }, 'Show')),
    board,
    status,
    h('label', {}, 'Test a number'),
    probe,
    probeText,
  );
  el.querySelector('#line-show')!.addEventListener('click', refresh);
  probe.addEventListener('input', test);
  refresh();
}
