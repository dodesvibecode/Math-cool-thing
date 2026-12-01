// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { areaCells, mount } from './areaModel';

test('cells and sum', () => {
  expect(areaCells('x+2', 'x+3')).toEqual({ cells: [['x^2', '3x'], ['2x', '6']], sum: 'x^2 + 5x + 6' });
  const r = areaCells('2x-1', 'x+4') as { cells: string[][] };
  expect(r.cells[0]).toEqual(['2x^2', '8x']);
  expect(r.cells[1]).toEqual(['-x', '-4']);
});
test('bad input', () => {
  expect('error' in areaCells('x+', 'x')).toBe(true);
  expect('error' in areaCells('x+y', 'x')).toBe(true);
});
test('widget shows four cells and updates', () => {
  const el = document.createElement('div');
  mount(el);
  expect(el.querySelectorAll('td.cell').length).toBe(4);
  expect(el.textContent).toContain('x^2 + 5x + 6');
  const input = el.querySelector<HTMLInputElement>('input')!;
  input.value = 'x - 1';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.textContent).toContain('x^2 + 2x - 3');
});
