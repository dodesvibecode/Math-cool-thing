import { describe, test, expect } from 'vitest';
import { parse } from 'mathjs';
import { toLinear, linearToString, fractionToString } from './linear';

const lin = (t: string) => {
  const l = toLinear(parse(t));
  if (!l) throw new Error('not linear: ' + t);
  return l;
};
const show = (t: string, vars?: string[]) => linearToString(lin(t), vars);

describe('toLinear / linearToString', () => {
  test('combines like terms', () => expect(show('2x + 3x')).toBe('5x'));
  test('expands brackets', () => expect(show('3(x-2)')).toBe('3x - 6'));
  test('constants after variable', () => expect(show('3 + 2x')).toBe('2x + 3'));
  test('negative leading coefficient', () => expect(show('3 - x')).toBe('-x + 3'));
  test('unit coefficient is bare', () => expect(show('x + x - x')).toBe('x'));
  test('fractions', () => {
    expect(show('x/2 + 1')).toBe('x/2 + 1');
    expect(show('3x/2')).toBe('3x/2');
    expect(show('0.5x')).toBe('x/2');
  });
  test('pure constant and zero', () => {
    expect(show('-3')).toBe('-3');
    expect(show('x - x')).toBe('0');
  });
  test('two variables keep the requested order', () => {
    expect(show('3y + 2x - 6', ['x', 'y'])).toBe('2x + 3y - 6');
  });
  test('product of variables is not linear', () => {
    expect(toLinear(parse('x*x'))).toBeNull();
  });
  test('division by zero is not linear', () => {
    expect(toLinear(parse('x/0'))).toBeNull();
  });
  test('fractionToString', () => {
    expect(fractionToString(-3n, 2n)).toBe('-3/2');
    expect(fractionToString(4n, 1n)).toBe('4');
  });
});
