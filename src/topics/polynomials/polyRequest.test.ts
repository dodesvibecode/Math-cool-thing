import { describe, expect, test } from 'vitest';
import { parsePolyRequest } from './polyRequest';
import { solveAny, lessonById, topicForLesson, prerequisites } from '../index';

const kind = (t: string) => {
  const r = parsePolyRequest(t);
  return r === null ? null : 'error' in r ? 'error' : r.kind;
};

describe('parsePolyRequest', () => {
  test.each([
    ['(x+2)(x+3)', 'expand'],
    ['x^2 + 3x^2', 'expand'],
    ['3x(x-2)', 'expand'],
    ['Factor X^2+5X+6', 'factor'],
    ['factorise x^2-9', 'factor'],
    ['factor: x^2-9', 'factor'],
    ['2x+3', null],
    ['2x+3=11', null],
    ['y=2x+1; y=3', null],
    ['x^2=4', null],
    ['factor x^2=4', 'error'],
    ['(x+y)(x-y)', null],
    ['factor (x+y)(x-y)', 'error'],
    ['factor', 'error'],
    ['', null],
  ])('%s', (t, k) => expect(kind(t)).toBe(k));
});

describe('solveAny with polynomials', () => {
  const ok = (t: string) => {
    const r = solveAny(t);
    if ('error' in r) throw new Error(r.error);
    return r;
  };
  test('expand and factor', () => {
    expect(ok('(x+2)(x+3)').answer).toBe('x^2 + 5x + 6');
    expect(ok('factor x^2+5x+6').answer).toBe('(x + 2)(x + 3)');
  });
  test('errors stay readable', () => {
    expect('error' in solveAny('x^2+')).toBe(true);
    expect('error' in solveAny('x^2=4')).toBe(true);
    expect('error' in solveAny('(x+y)(x-y)')).toBe(true);
  });
  test('every step links to a lesson', () => {
    for (const t of ['(x+2)(x+3)', '(x+1)(x+2)(x+3)', '3x(x-2)', 'factor x^2+5x+6', 'factor 2x^2+7x+3', 'factor x^2-9', 'factor 6x^3+9x^2']) {
      for (const s of ok(t).steps) expect(lessonById(s.lessonId), `${t}: ${s.ruleId} -> ${s.lessonId}`).toBeDefined();
    }
  });
  test('topics and lessons', () => {
    expect(topicForLesson('factor-trinomials')!.id).toBe('factoring-polynomials');
    expect(topicForLesson('multiplying-polynomials')!.id).toBe('multiplying-polynomials');
    const pre = prerequisites('factoring-polynomials').map((t) => t.id);
    expect(pre).toContain('multiplying-polynomials');
    expect(pre).toContain('expressions');
  });
});
