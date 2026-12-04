import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('prime factorization', () => {
  test('360', () => {
    const s = S('prime factorization of 360');
    expect(s.answer).toBe('2^3 × 3^2 × 5');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['divide-by-prime', 'divide-by-prime', 'divide-by-prime', 'divide-by-prime', 'divide-by-prime', 'write-powers']);
    expect(s.steps[0].before).toBe('360');
    expect(s.steps[0].after).toBe('2 × 180');
    expect(s.steps[1].after).toBe('2 × 2 × 90');
    expect(s.verified).toBe(true);
  });
  test('typing factor and a whole number works too', () => {
    expect(S('factor 12').answer).toBe('2^2 × 3');
    expect(S('Factor 7').message).toContain('prime');
    expect(S('factor 7').answer).toBe('7');
  });
  test('no powers step when nothing repeats', () => {
    expect(S('prime factors of 30').steps.map((x) => x.ruleId)).not.toContain('write-powers');
    expect(S('prime factors of 30').answer).toBe('2 × 3 × 5');
  });
  test('big and out-of-range numbers', () => {
    expect(S('factor 999999999989').answer).toBe('999999999989');
    expect('error' in solveAny('prime factorization of 99999999999999999')).toBe(true);
    expect(S('factor 1').message!.length).toBeGreaterThan(0);
  });
});

describe('gcf and lcm', () => {
  test.each([
    ['gcf of 12 and 18', '6'],
    ['GCD of 17 and 5', '1'],
    ['greatest common factor of 48 and 36', '12'],
    ['lcm of 12 and 18', '36'],
    ['least common multiple of 4 and 6', '12'],
    ['lcm of 7, 5', '35'],
  ])('%s = %s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
    expect(s.steps.length).toBeGreaterThanOrEqual(3);
  });
  test('steps link to lessons', () => {
    for (const t of ['prime factorization of 360', 'gcf of 12 and 18', 'lcm of 12 and 18']) {
      for (const st of S(t).steps) expect(lessonById(st.lessonId), `${t}: ${st.ruleId}`).toBeDefined();
    }
  });
});
