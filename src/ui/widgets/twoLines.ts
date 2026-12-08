import '../jsxgraph.css';
import { intersection } from '../../topics/systems/solve';
import { lineFromSlopeIntercept } from '../../topics/lines/line';
import { h } from '../dom';
import { t } from '../i18n';

const line = (m: number, b: number) => ({ slope: m, yIntercept: b, xIntercept: m === 0 ? null : -b / m, vertical: false });

export async function mount(el: HTMLElement): Promise<void> {
  const JXG = (await import('jsxgraph')).default;
  const label = h('p', { class: 'answer', 'aria-live': 'polite' });
  const box = h('div', { id: 'jxg-two', class: 'jxgbox' });
  el.append(box, label);

  const board = JXG.JSXGraph.initBoard('jxg-two', {
    boundingbox: [-10, 10, 10, -17],
    axis: true,
    showCopyright: false,
    showNavigation: false,
  });
  const m1 = board.create('slider', [[-9.5, -11], [-5.5, -11], [-4, 2, 4]], { name: 'm₁', snapWidth: 0.5 });
  const b1 = board.create('slider', [[-9.5, -12.5], [-5.5, -12.5], [-8, 1, 8]], { name: 'b₁', snapWidth: 1 });
  const m2 = board.create('slider', [[-9.5, -14], [-5.5, -14], [-4, -1, 4]], { name: 'm₂', snapWidth: 0.5 });
  const b2 = board.create('slider', [[-9.5, -15.5], [-5.5, -15.5], [-8, 4, 8]], { name: 'b₂', snapWidth: 1 });
  board.create('functiongraph', [(x: number) => m1.Value() * x + b1.Value()], { strokeColor: '#2563eb', strokeWidth: 3 });
  board.create('functiongraph', [(x: number) => m2.Value() * x + b2.Value()], { strokeColor: '#dc2626', strokeWidth: 3 });
  const hit = () =>
    intersection(line(m1.Value(), b1.Value()), line(m2.Value(), b2.Value()));
  const at = (pick: 'x' | 'y') => () => {
    const r = hit();
    return typeof r === 'string' ? NaN : r[pick];
  };
  board.create('point', [at('x'), at('y')], { name: '', size: 6, fixed: true, withLabel: false, fillColor: '#111', strokeColor: '#111' });

  const update = () => {
    const r = hit();
    const eqs = `${lineFromSlopeIntercept(m1.Value(), b1.Value())}   ${t('and')}   ${lineFromSlopeIntercept(m2.Value(), b2.Value())}`;
    label.textContent =
      typeof r === 'string'
        ? `${eqs}: ${t(r === 'parallel' ? 'parallel, so no solution' : 'the same line, so infinitely many solutions')}`
        : `${eqs}: ${t('they cross at')} (${Number(r.x.toFixed(2))}, ${Number(r.y.toFixed(2))})`;
  };
  board.on('update', update);
  update();
}
