import { h } from '../dom';
import { t as tr } from '../i18n';

const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag: string, attrs: Record<string, string>, text?: string): SVGElement => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text) el.textContent = text;
  return el;
};

/** Side lengths and ratios of a right triangle with acute angle A (degrees) and hypotenuse c. */
export function triangleValues(angle: number, hyp: number) {
  const r = (angle * Math.PI) / 180;
  const opp = hyp * Math.sin(r);
  const adj = hyp * Math.cos(r);
  return { opp, adj, hyp, sin: opp / hyp, cos: adj / hyp, tan: opp / adj };
}

const f = (x: number, dp = 2) => String(Number(x.toFixed(dp)));

export function mount(el: HTMLElement): void {
  const angle = h('input', { type: 'range', min: '5', max: '85', step: '1', value: '30', id: 'tri-angle' }) as HTMLInputElement;
  const hyp = h('input', { type: 'range', min: '4', max: '12', step: '1', value: '10', id: 'tri-hyp' }) as HTMLInputElement;
  const angleLabel = h('label', { for: 'tri-angle' }, '');
  const hypLabel = h('label', { for: 'tri-hyp' }, '');
  const out = h('div', { 'aria-live': 'polite' });
  const picture = svg('svg', { viewBox: '0 0 360 240', role: 'img', class: 'triangle-svg', width: '100%' });
  const wrap = h('div', { class: 'triangle-box' });
  wrap.append(picture as unknown as Node);

  const update = () => {
    const a = Number(angle.value);
    const c = Number(hyp.value);
    const t = triangleValues(a, c);
    angleLabel.textContent = `${tr('Angle A:')} ${a}°`;
    hypLabel.textContent = `${tr('Hypotenuse:')} ${c}`;
    const scale = 20;
    const x0 = 40;
    const y0 = 215;
    const x1 = x0 + t.adj * scale;
    const y1 = y0 - t.opp * scale;
    // Fit the picture to the triangle so there is no empty band above it, and keep the hypotenuse label off the line.
    picture.setAttribute('viewBox', `0 ${y1 - 20} 360 ${y0 - y1 + 50}`);
    const r = (a * Math.PI) / 180;
    const lx = (x0 + x1) / 2 - 10 * Math.sin(r);
    const ly = (y0 + y1) / 2 - 10 * Math.cos(r);
    picture.replaceChildren(
      svg('title', {}, tr(`Right triangle with angle A of ${a} degrees, hypotenuse ${c}, opposite ${f(t.opp)} and adjacent ${f(t.adj)}`)),
      svg('polygon', { points: `${x0},${y0} ${x1},${y0} ${x1},${y1}`, fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }),
      svg('rect', { x: String(x1 - 12), y: String(y0 - 12), width: '12', height: '12', fill: 'none', stroke: 'currentColor' }),
      svg('text', { x: String(x0 + 28), y: String(y0 - 6), fill: 'currentColor', 'font-size': '14' }, 'A'),
      svg('text', { x: String((x0 + x1) / 2 - 20), y: String(y0 + 20), fill: 'currentColor', 'font-size': '14' }, `${tr('adjacent')} ${f(t.adj)}`),
      svg('text', { x: String(x1 + 6), y: String((y0 + y1) / 2), fill: 'currentColor', 'font-size': '14' }, `${tr('opposite')} ${f(t.opp)}`),
      svg('text', { x: String(lx), y: String(ly), fill: 'currentColor', 'font-size': '14', 'text-anchor': 'end' }, `${tr('hypotenuse')} ${c}`),
    );
    out.replaceChildren(
      h('p', { class: 'step-math' }, `sin ${a}° = `, 'opposite / hypotenuse', ` = ${f(t.opp)} / ${c} ≈ ${f(t.sin, 4)}`),
      h('p', { class: 'step-math' }, `cos ${a}° = `, 'adjacent / hypotenuse', ` = ${f(t.adj)} / ${c} ≈ ${f(t.cos, 4)}`),
      h('p', { class: 'step-math' }, `tan ${a}° = `, 'opposite / adjacent', ` = ${f(t.opp)} / ${f(t.adj)} ≈ ${f(t.tan, 4)}`),
      h('p', { class: 'message' }, 'Change the hypotenuse: the sides change, but the three ratios stay the same.'),
    );
  };
  angle.addEventListener('input', update);
  hyp.addEventListener('input', update);
  el.append(h('div', { class: 'field' }, angleLabel, angle), h('div', { class: 'field' }, hypLabel, hyp), wrap, out);
  update();
}
