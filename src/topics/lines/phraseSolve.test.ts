import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const ids = (s: Solution) => s.steps.map((x) => x.ruleId);

describe('line phrases', () => {
  test('through two points', () => {
    const s = S('line through (1,2) and (3,8)');
    expect(s.answer).toBe('y = 3x - 1');
    expect(s.message).toContain('y - 2 = 3(x - 1)');
    expect(s.message).toContain('3x - y - 1 = 0');
    expect(ids(s)).toEqual(['slope-from-points', 'use-point-slope', 'to-slope-intercept', 'to-general-form']);
    expect(s.verified).toBe(true);
  });
  test('parallel', () => {
    const s = S('parallel to y = 2x + 1 through (4,3)');
    expect(s.answer).toBe('y = 2x - 5');
    expect(ids(s)[0]).toBe('parallel-slope');
    expect(s.message).toContain('y - 3 = 2(x - 4)');
    expect(s.verified).toBe(true);
  });
  test('perpendicular', () => {
    const s = S('perpendicular to 3x+2y=6 through (4,3)');
    expect(s.answer).toBe('y = 2x/3 + 1/3');
    expect(s.message).toContain('y - 3 = (2/3)(x - 4)');
    expect(s.message).toContain('2x - 3y + 1 = 0');
    expect(ids(s)[0]).toBe('perpendicular-slope');
    expect(s.verified).toBe(true);
  });
  test('vertical and horizontal results', () => {
    const a = S('perpendicular to y=3 through (4,3)');
    expect(a.answer).toBe('x = 4');
    expect(a.message).toContain('vertical');
    expect(S('perpendicular to x=2 through (4,5)').answer).toBe('y = 5');
    expect(S('parallel to x=2 through (4,5)').answer).toBe('x = 4');
    expect(S('through (2,1) and (2,5)').answer).toBe('x = 2');
  });
  test('point already on the line', () => {
    const s = S('parallel to y=2x+1 through (0,1)');
    expect(s.answer).toBe('y = 2x + 1');
    expect(s.message).toContain('already on');
  });
  test('identical points', () => {
    const s = S('through (1,2) and (1,2)');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('two different points');
  });
  test('typed equations show all forms', () => {
    const s = S('y - 3 = 2(x - 1)');
    expect(s.answer).toBe('y = 2x + 1');
    expect(s.message).toContain('Point-slope form:');
    expect(s.message).toContain('General form: 2x - y + 1 = 0');
    expect(S('x + 0y = 4').message).toContain('General form: x - 4 = 0');
  });
  test('every step links to a lesson', () => {
    for (const t of ['line through (1,2) and (3,8)', 'parallel to y = 2x + 1 through (4,3)', 'perpendicular to 3x+2y=6 through (4,3)']) {
      for (const st of S(t).steps) expect(lessonById(st.lessonId), `${t}: ${st.ruleId}`).toBeDefined();
    }
  });
});
