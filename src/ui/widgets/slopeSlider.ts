import '../jsxgraph.css';
import { lineFromSlopeIntercept } from '../../topics/lines/line';
import { h } from '../dom';
import { t } from '../i18n';

export async function mount(el: HTMLElement): Promise<void> {
  const JXG = (await import('jsxgraph')).default;
  const label = h('p', { class: 'answer', 'aria-live': 'polite' });
  const box = h('div', { id: 'jxg-slope', class: 'jxgbox' });
  el.append(box, label);

  const board = JXG.JSXGraph.initBoard('jxg-slope', {
    boundingbox: [-10, 10, 10, -13],
    axis: true,
    showCopyright: false,
    showNavigation: false,
  });
  const m = board.create('slider', [[-9.5, -10.5], [-5.5, -10.5], [-5, 1, 5]], { name: t('slope m'), snapWidth: 0.5 });
  const b = board.create('slider', [[-9.5, -12], [-5.5, -12], [-8, 0, 8]], { name: t('intercept b'), snapWidth: 1 });
  board.create('functiongraph', [(x: number) => m.Value() * x + b.Value()], { strokeWidth: 3 });
  const update = () => (label.textContent = lineFromSlopeIntercept(m.Value(), b.Value()));
  board.on('update', update);
  update();
}
