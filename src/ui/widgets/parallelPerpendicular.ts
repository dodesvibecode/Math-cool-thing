import '../jsxgraph.css';
import { formsOf, parallelThrough, perpendicularThrough } from '../../topics/lines/exact';
import { fraction } from 'mathjs';
import { h } from '../dom';
import { t } from '../i18n';

export async function mount(el: HTMLElement): Promise<void> {
  const JXG = (await import('jsxgraph')).default;
  const label = h('div', { class: 'answer', 'aria-live': 'polite' });
  const box = h('div', { id: 'jxg-pp', class: 'jxgbox' });
  el.append(box, label);

  const board = JXG.JSXGraph.initBoard('jxg-pp', {
    boundingbox: [-10, 10, 10, -13],
    axis: true,
    showCopyright: false,
    showNavigation: false,
  });
  const m = board.create('slider', [[-9.5, -10.5], [-5.5, -10.5], [-4, 2, 4]], { name: t('slope m'), snapWidth: 0.5 });
  const b = board.create('slider', [[-9.5, -12], [-5.5, -12], [-8, 0, 8]], { name: t('intercept b'), snapWidth: 1 });
  const p = board.create('point', [3, 3], { name: 'P', size: 5, snapToGrid: true, snapSizeX: 1, snapSizeY: 1 });
  const mv = () => m.Value();
  board.create('functiongraph', [(x: number) => mv() * x + b.Value()], { strokeWidth: 3, strokeColor: '#2563eb' });
  board.create('functiongraph', [(x: number) => mv() * (x - p.X()) + p.Y()], { strokeWidth: 3, strokeColor: '#16a34a' });
  board.create('functiongraph', [(x: number) => (mv() === 0 ? NaN : (-1 / mv()) * (x - p.X()) + p.Y())], {
    strokeWidth: 3,
    strokeColor: '#dc2626',
  });
  // a perpendicular to a horizontal line is vertical, which a function graph can't draw
  board.create('line', [[() => p.X(), () => p.Y()], [() => p.X(), () => p.Y() + 1]], {
    visible: () => mv() === 0,
    strokeWidth: 3,
    strokeColor: '#dc2626',
  });

  const update = () => {
    const pt = { x: fraction(Math.round(p.X())), y: fraction(Math.round(p.Y())) };
    const given = { a: fraction(-mv()), b: fraction(1), c: fraction(-b.Value()) };
    const par = formsOf(parallelThrough(given, pt), pt);
    const perp = formsOf(perpendicularThrough(given, pt), pt);
    const given_ = formsOf(given);
    label.replaceChildren(
      h('p', {}, 'Given: ', given_.slopeIntercept ?? given_.general),
      h('p', {}, 'Parallel through P: ', par.slopeIntercept ?? par.general),
      h('p', {}, 'Perpendicular through P: ', perp.slopeIntercept ?? perp.general),
    );
  };
  board.on('update', update);
  update();
}
