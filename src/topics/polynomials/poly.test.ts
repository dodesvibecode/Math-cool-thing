import { describe, expect, test } from 'vitest';
import { fraction, parse } from 'mathjs';
import { canonical, degreeOf, monosToString, polyEquals, polyMul, polyToString, toPoly } from './poly';

const show = (t: string) => {
  const r = toPoly(parse(t));
  if (!r) throw new Error(`not a polynomial: ${t}`);
  return polyToString(r.poly, r.variable);
};
const F = (n: number) => fraction(n);

describe('toPoly', () => {
  test.each([
    ['(x+2)(x+3)', 'x^2 + 5x + 6'],
    ['2x^2 - x^2 + 3', 'x^2 + 3'],
    ['x*x*x', 'x^3'],
    ['(x+1)^3', 'x^3 + 3x^2 + 3x + 1'],
    ['-x^2', '-x^2'],
    ['x^2/2 + x/3', 'x^2/2 + x/3'],
    ['0.5x^2', 'x^2/2'],
    ['(x - x)', '0'],
    ['5', '5'],
    ['t^2 + 1', 't^2 + 1'],
  ])('%s', (input, out) => expect(show(input)).toBe(out));

  test('zero has degree -1, constants variable x, letters kept', () => {
    expect(degreeOf(toPoly(parse('x - x'))!.poly)).toBe(-1);
    expect(toPoly(parse('5'))!.variable).toBe('x');
    expect(toPoly(parse('t^2+1'))!.variable).toBe('t');
  });

  test.each(['x^2 + y', '1/x', 'x^-1', 'x^0.5', 'x^13', 'sin(x)', 'x^x'])('rejects %s', (t) => {
    expect(toPoly(parse(t))).toBeNull();
  });
  test('a bracket to the 7th power is still read', () => {
    expect(toPoly(parse('(x+1)^7'))).not.toBeNull();
  });
});

describe('strings and arithmetic', () => {
  test('monosToString keeps the given order and does not combine', () => {
    expect(
      monosToString([{ coef: F(1), exp: 2 }, { coef: F(3), exp: 1 }, { coef: F(2), exp: 1 }, { coef: F(6), exp: 0 }], 'x'),
    ).toBe('x^2 + 3x + 2x + 6');
    expect(monosToString([{ coef: F(-1), exp: 1 }, { coef: F(-4), exp: 0 }], 'x')).toBe('-x - 4');
    expect(monosToString([], 'x')).toBe('0');
  });
  test('polyMul and polyEquals', () => {
    const a = canonical([{ coef: F(1), exp: 1 }, { coef: F(-1), exp: 0 }]);
    const b = canonical([{ coef: F(1), exp: 1 }, { coef: F(1), exp: 0 }]);
    const sq = canonical([{ coef: F(1), exp: 2 }, { coef: F(-1), exp: 0 }]);
    expect(polyEquals(polyMul(a, b), sq)).toBe(true);
    expect(polyEquals(a, b)).toBe(false);
  });
});
