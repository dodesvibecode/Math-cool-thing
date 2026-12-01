import { describe, expect, test } from 'vitest';
import { parseProblem } from '../../core/parse';
import { solveAny, lessonById } from '../index';
import { solveSystem } from './solve';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const el = (t: string) => solveSystem(p(t), 'elimination');
const ids = (t: string) => el(t).steps.map((s) => s.ruleId);

describe('elimination', () => {
  test('add when opposite', () => {
    const s = el('x+y=5; x-y=1');
    expect(ids('x+y=5; x-y=1')[0]).toBe('add-equations');
    expect(ids('x+y=5; x-y=1').at(-1)).toBe('back-substitute');
    expect(s.answer).toBe('x = 3, y = 2');
    expect(s.verified).toBe(true);
  });
  test('scaling both equations', () => {
    expect(ids('2x+3y=12; 3x-2y=5').slice(0, 3)).toEqual(['scale-equation', 'scale-equation', 'add-equations']);
    expect(el('2x+3y=12; 3x-2y=5').answer).toBe('x = 3, y = 2');
  });
  test('subtract when same sign', () => {
    expect(ids('2x+y=3; x-y=1')[0]).toBe('add-equations');
    expect(el('2x+y=3; x-y=1').answer).toBe('x = 4/3, y = 1/3');
    expect(ids('x+y=5; x+2y=8')).toContain('subtract-equations');
  });
  test('already solved variables', () => {
    expect(el('x=1; y=2').answer).toBe('x = 1, y = 2');
  });
  test('negative coefficients agree with substitution', () => {
    expect(el('-2x+3y=7; 4x-y=1').answer).toBe(solveSystem(p('-2x+3y=7; 4x-y=1')).answer);
  });
  test('parallel and same line, both methods', () => {
    for (const m of ['substitution', 'elimination'] as const) {
      expect(solveSystem(p('y=2x+1; y=2x+5'), m).message).toContain('no solution');
      expect(solveSystem(p('y=2x+1; 2y=4x+2'), m).message).toContain('infinitely many');
    }
  });
  test('answers match substitution on examples', () => {
    for (const t of ['y=2x+1; y=-x+4', 'x+y=5; x-y=1', '2x+3y=6; x-y=2', 'x/2+y=3; x-y/3=1']) {
      expect(el(t).answer, t).toBe(solveSystem(p(t)).answer);
    }
  });
  test('solveAny options', () => {
    const e = solveAny('x+y=5; x-y=1', { method: 'elimination' });
    const d = solveAny('x+y=5; x-y=1');
    if ('error' in e || 'error' in d) throw new Error('unexpected');
    expect(e.steps.some((s) => s.ruleId === 'add-equations')).toBe(true);
    expect(d.steps.some((s) => s.ruleId === 'substitute')).toBe(true);
  });
  test('every step links to a lesson', () => {
    for (const t of ['x+y=5; x-y=1', '2x+3y=12; 3x-2y=5', 'x=1; y=2', 'x+y=5; x+2y=8']) {
      for (const s of el(t).steps) expect(lessonById(s.lessonId), `${t}: ${s.ruleId}`).toBeDefined();
    }
  });
});
