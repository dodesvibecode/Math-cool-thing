import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(`${t}: ${r.error}`);
  return r;
};

describe('function notation', () => {
  test('substitute and evaluate', () => {
    const s = S('f(x) = 2x + 3; f(4)');
    expect(s.answer).toBe('f(4) = 11');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['substitute-value', 'evaluate-function']);
    expect(s.steps[0].before).toBe('f(x) = 2x + 3');
    expect(s.steps[0].after).toBe('f(4) = 2(4) + 3');
    expect(s.verified).toBe(true);
  });
  test.each([
    ['f(x)=x^2-3x, f(-2)', 'f(-2) = 10'],
    ['g(t) = 1/2 t + 1; g(3)', 'g(3) = 5/2'],
    ['f(x) = 2x+3; f(1), f(2), f(3)', 'f(1) = 5, f(2) = 7, f(3) = 9'],
    ['h(x) = (x+1)(x-1); h(0.5)', 'h(0.5) = -3/4'],
    ['f(x) = 3; f(10)', 'f(10) = 3'],
  ])('%s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });
  test('negative inputs are bracketed', () => {
    expect(S('f(x)=x^2-3x, f(-2)').steps[0].after).toBe('f(-2) = (-2)^2 - 3(-2)');
  });
  test('problems are explained', () => {
    const z = S('f(x) = 1/x; f(0)');
    expect(z.answer).toBeNull();
    expect(z.message).toContain('undefined');
    const a = solveAny('f(x) = 2x + 3');
    expect('error' in a && a.error).toContain('f(4)');
    const b = solveAny('f(x) = 2x + 3; g(4)');
    expect('error' in b && b.error).toContain('f');
  });
});

describe('relations', () => {
  test('a function', () => {
    const s = S('{(1,2),(2,3),(3,5)}');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['list-domain', 'list-range', 'check-function']);
    expect(s.steps[0].after).toBe('{1, 2, 3}');
    expect(s.steps[1].after).toBe('{2, 3, 5}');
    expect(s.answer).toBe('Yes, this is a function.');
    expect(s.message).toContain('Domain {1, 2, 3}');
  });
  test('not a function', () => {
    const s = S('is {(1,2),(1,4),(2,3)} a function');
    expect(s.answer).toBe('No, this is not a function.');
    expect(s.steps[2].after).toContain('x = 1');
    expect(s.verified).toBe(true);
  });
  test('many inputs to one output is still a function; repeats are ignored', () => {
    expect(S('{(1,2),(2,2),(3,2)}').answer).toContain('Yes');
    expect(S('{(1,2),(1,2),(2,5)}').answer).toContain('Yes');
    expect(S('{(1,2),(1,2),(2,5)}').steps[0].after).toBe('{1, 2}');
  });
  test('fractions and negatives sort numerically', () => {
    expect(S('{(-1,1/2),(10,2),(2,3)}').steps[0].after).toBe('{-1, 2, 10}');
  });
  test('lines and other problems are untouched', () => {
    expect(S('y = 2x + 1').message).toContain('Slope');
    expect(S('2x+3=11').answer).toBe('x = 4');
  });
  test('every step links to a lesson', () => {
    for (const t of ['f(x) = 2x + 3; f(4)', '{(1,2),(2,3)}']) {
      for (const st of S(t).steps) expect(lessonById(st.lessonId), `${t}: ${st.ruleId}`).toBeDefined();
    }
  });
});
