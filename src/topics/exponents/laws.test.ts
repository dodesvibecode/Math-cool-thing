import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(`${t}: ${r.error}`);
  return r;
};
const ids = (t: string) => S(t).steps.map((s) => s.ruleId);

describe('exponent laws', () => {
  test.each([
    ['x^3*x^4', 'x^7'],
    ['2^3*2^4', '128'],
    ['(x^2)^3', 'x^6'],
    ['x^5/x^2', 'x^3'],
    ['(2x)^3', '8x^3'],
    ['(3x^2)^2', '9x^4'],
    ['x^0', '1'],
    ['5^0', '1'],
    ['2^-3', '1/8'],
    ['x^-2', '1/x^2'],
    ['x^2*y^3*x^4', 'x^6y^3'],
    ['12x^5/(4x^2)', '3x^3'],
    ['(x^2*y^3)^2/(x*y)', 'x^3y^5'],
    ['x^-3*x^5', 'x^2'],
    ['4x^2*3x^-1', '12x'],
    ['x^3/x^5', '1/x^2'],
    ['(a^2b)^3', 'a^6b^3'],
    ['(-2)^3', '-8'],
    ['-2^2', '-4'],
    ['(2/3)^2', '4/9'],
    ['x^2/y^-3', 'x^2y^3'],
    ['3x^2*2x', '6x^3'],
  ])('%s = %s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });

  test('step ids and reasons', () => {
    expect(ids('x^3*x^4')).toEqual(['product-law']);
    expect(S('x^3*x^4').steps[0].reason).toContain('add the exponents');
    expect(S('x^3*x^4').steps[0].before).toBe('x^3*x^4');
    expect(S('x^3*x^4').steps[0].after).toBe('x^7');
    expect(ids('(x^2)^3')).toEqual(['power-of-power']);
    expect(ids('x^5/x^2')).toEqual(['quotient-law']);
    expect(ids('x^0')).toEqual(['zero-exponent']);
    expect(ids('x^-2')).toEqual(['negative-exponent']);
    expect(ids('(2x)^3')[0]).toBe('power-of-product');
  });

  test('not claimed, so other topics still answer', () => {
    expect(S('2x+3').steps.length).toBeGreaterThanOrEqual(0);
    expect(S('(x+1)^2').answer).toBe('x^2 + 2x + 1');
    expect(S('x^2').answer).toBe('x^2');
    expect(ids('(x+2)(x+3)')).toContain('multiply-polynomials');
  });

  test('undefined and huge cases are explained, not crashed', () => {
    const z = S('0^0');
    expect(z.answer).toBeNull();
    expect(z.message).toContain('undefined');
    expect(S('2^200').message).toContain('too big');
  });

  test('every step links to a lesson', () => {
    for (const t of ['x^3*x^4', '(2x)^3', '12x^5/(4x^2)', 'x^-2', '2^-3', 'x^3/x^5']) {
      for (const st of S(t).steps) expect(lessonById(st.lessonId), `${t}: ${st.ruleId}`).toBeDefined();
    }
  });

  test('random monomial problems: always finishes and checks out', () => {
    let seed = 5;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const int = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
    const factor = () => {
      const v = ['x', 'y'][int(0, 1)];
      const e = int(-3, 5);
      return `${rnd() < 0.4 ? int(2, 6) : ''}${v}^${e < 0 ? `(${e})` : e}`;
    };
    const term = () => Array.from({ length: int(1, 3) }, factor).join('*');
    for (let i = 0; i < 200; i++) {
      const t = rnd() < 0.5 ? `(${term()})^${int(-2, 3)}` : rnd() < 0.5 ? `(${term()})/(${term()})` : term();
      const r = solveAny(t);
      if ('error' in r) throw new Error(`${t}: ${r.error}`);
      expect(r.answer, t).not.toBeNull();
      expect(r.verified, t).toBe(true);
    }
  });
});
