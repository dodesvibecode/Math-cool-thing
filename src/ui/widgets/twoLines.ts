import '../jsxgraph.css';
import { intersection } from '../../topics/systems/solve';
import { lineFromSlopeIntercept } from '../../topics/lines/line';
import { h } from '../dom';

const line = (m: number, b: number) => ({ slope: m, yIntercept: b, xIntercept: m === 0 ? null : -b / m, vertical: false });

export async function mount(el: HTMLElement): Promise<void> {
  const JXG = (await import('jsxgraph')).default;
  const label = h('p', { class: 'answer', 'aria-live': 'polite' });
  const box = h('div', { id: 'jxg-two', class: 'jxgbox' });
  el.append(box, label);

  const board = JXG.JSXGraph.initBoard('jxg-two', {
    boundingbox: [-10, 10, 10, -10],
    axis: true,
    showCopyright: false,
    showNavigation: false,
  });
  const m1 = board.create('slider', [[-9, -6], [-2, -6], [-4, 2, 4]], { name: 'm₁', snapWidth: 0.5 });
  const b1 = board.create('slider', [[-9, -7], [-2, -7], [-8, 1, 8]], { name: 'b₁', snapWidth: 1 });
  const m2 = board.create('slider', [[-9, -8], [-2, -8], [-4, -1, 4]], { name: 'm₂', snapWidth: 0.5 });
  const b2 = board.create('slider', [[-9, -9], [-2, -9], [-8, 4, 8]], { name: 'b₂', snapWidth: 1 });
  board.create('functiongraph', [(x: number) => m1.Value() * x + b1.Value()], { strokeColor: '#2563eb', strokeWidth: 3 });
  board.create('functiongraph', [(x: number) => m2.Value() * x + b2.Value()], { strokeColor: '#dc2626', strokeWidth: 3 });
  const point = board.create('point', [() => NaN, () => NaN], { name: '', size: 4, fixed: true, withLabel: false });

  const update = () => {
    const hit = intersection(line(m1.Value(), b1.Value()), line(m2.Value(), b2.Value()));
    const eqs = `${lineFromSlopeIntercept(m1.Value(), b1.Value())}   and   ${lineFromSlopeIntercept(m2.Value(), b2.Value())}`;
    if (typeof hit === 'string') {
      point.moveTo([NaN, NaN]);
      label.textContent = `${eqs}: ${hit === 'parallel' ? 'parallel, so no solution' : 'the same line, so infinitely many solutions'}`;
    } else {
      point.moveTo([hit.x, hit.y]);
      label.textContent = `${eqs}: they cross at (${Number(hit.x.toFixed(2))}, ${Number(hit.y.toFixed(2))})`;
    }
  };
  board.on('update', update);
  update();
}
