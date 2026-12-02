import { describe, expect, test } from 'vitest';
import { parsePolyText } from './poly';
import { solveExpansion } from './expand';

const S = (t: string) => solveExpansion(parsePolyText(t)!, t);
const ids = (t: string) => S(t).steps.map((s) => s.ruleId);

describe('solveExpansion', () => {
  test('binomial times binomial', () => {
    const s = S('(x+2)(x+3)');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['multiply-polynomials', 'combine-like-terms']);
    expect(s.steps[0].before).toBe('(x+2)(x+3)');
    expect(s.steps[0].after).toBe('x^2 + 3x + 2x + 6');
    expect(s.answer).toBe('x^2 + 5x + 6');
    expect(s.verified).toBe(true);
  });
  test.each([
    ['(x-4)(x+4)', 'x^2 - 16'],
    ['(x+3)^2', 'x^2 + 6x + 9'],
    ['(2x-1)(3x+5)', '6x^2 + 7x - 5'],
    ['3x(x-2)', '3x^2 - 6x'],
    ['-(x+1)(x-2)', '-x^2 + x + 2'],
    ['(x+1)(x+2)(x+3)', 'x^3 + 6x^2 + 11x + 6'],
    ['(x+1)(x+2) + 3x', 'x^2 + 6x + 2'],
    ['x^2 + 3x^2', '4x^2'],
    ['(x/2+1)(x/2-1)', 'x^2/4 - 1'],
    ['(x+1)^6', 'x^6 + 6x^5 + 15x^4 + 20x^3 + 15x^2 + 6x + 1'],
    ['(100000x+1)^2', '10000000000x^2 + 200000x + 1'],
    ['(x+1)(x-1)-x^2+1', '0'],
  ])('%s = %s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });
  test('step ids', () => {
    expect(ids('3x(x-2)')).toEqual(['multiply-polynomials']);
    expect(S('3x(x-2)').steps[0].reason).toContain('monomial');
    expect(ids('x^2 + 3x^2')).toEqual(['combine-like-terms']);
    expect(S('(x+1)(x+2)(x+3)').steps.length).toBeGreaterThanOrEqual(3);
    for (const t of ['(x+2)(x+3)', '(x+1)^3', '3x+x^2']) {
      for (const st of S(t).steps) expect(['multiplying-polynomials', 'expressions-tiles']).toContain(st.lessonId);
    }
  });
  test('simplifying what was typed is a step, not "already simple"', () => {
    for (const [t, out] of [['3x^2*2x', '6x^3'], ['(2x)^3', '8x^3'], ['x^2 x', 'x^3']]) {
      const s = S(t);
      expect(s.answer).toBe(out);
      expect(s.steps.length).toBe(1);
      expect(s.message).toBeUndefined();
    }
  });
  test('already simple', () => {
    const s = S('x^2');
    expect(s.steps).toEqual([]);
    expect(s.message).toContain('already');
  });
  test('limits and non-polynomials', () => {
    const big = S('(x+1)^7');
    expect(big.answer).toBeNull();
    expect(big.message).toContain('6th power');
    expect(S('x^2 + y').answer).toBeNull();
  });
});
