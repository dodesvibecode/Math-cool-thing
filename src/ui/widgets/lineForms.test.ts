// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { formsFromPointSlope } from './lineForms';

test('forms from slope and a point', () => {
  expect(formsFromPointSlope('2', '1', '3')).toEqual({
    slopeIntercept: 'y = 2x + 1',
    pointSlope: 'y - 3 = 2(x - 1)',
    general: '2x - y + 1 = 0',
  });
});
test('fraction slopes', () => {
  expect((formsFromPointSlope('-2/3', '0', '2') as { pointSlope: string }).pointSlope).toBe('y - 2 = (-2/3)x');
  expect((formsFromPointSlope('2/3', '1', '3') as { pointSlope: string }).pointSlope).toBe('y - 3 = (2/3)(x - 1)');
});
test('bad input is an error', () => {
  expect('error' in formsFromPointSlope('abc', '1', '1')).toBe(true);
});
