import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { describeLine } from '../lines/line';
import { solveSystem, intersection } from './solve';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const solve = (t: string) => solveSystem(p(t));
const lines = (t: string) => {
  const sys = p(t);
  return sys.equations!.map((e) => {
    const l = describeLine(e);
    if ('error' in l) throw new Error(l.error);
    return l;
  }) as [ReturnType<typeof describeLine> & object, ReturnType<typeof describeLine> & object];
};

describe('solveSystem', () => {
  test('two slope-intercept lines', () => {
    const s = solve('y=2x+1; y=-x+4');
    expect(s.answer).toBe('x = 1, y = 3');
    expect(s.verified).toBe(true);
    expect(s.steps.length).toBeGreaterThan(0);
  });
  test('standard form', () => {
    const s = solve('x+y=5; x-y=1');
    expect(s.answer).toBe('x = 3, y = 2');
    expect(s.verified).toBe(true);
  });
  test('fraction answer', () => {
    expect(solve('2x+y=3; x-y=1').answer).toBe('x = 4/3, y = 1/3');
  });
  test('vertical line and a slanted line', () => {
    expect(solve('x=4; y=2x+1').answer).toBe('x = 4, y = 9');
  });
  test('horizontal line', () => {
    expect(solve('y=3; x+y=5').answer).toBe('x = 2, y = 3');
  });
  test('steps explain the substitution', () => {
    const ids = solve('y=2x+1; y=-x+4').steps.map((x) => x.ruleId);
    expect(ids).toContain('substitute');
    expect(ids[ids.length - 1]).toBe('back-substitute');
  });
  test('parallel lines have no solution', () => {
    const s = solve('y=2x+1; y=2x+5');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('no solution');
  });
  test('parallel vertical lines have no solution', () => {
    expect(solve('x=2; x=5').message).toContain('no solution');
  });
  test('the same line twice has infinitely many solutions', () => {
    const s = solve('y=2x+1; 2y=4x+2');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('infinitely many');
  });
  test('something that is not a line is refused', () => {
    const s = solve('y=2x+1; 2=3');
    expect(s.answer).toBeNull();
    expect(s.message).toBeTruthy();
  });
  test('a single problem is not a system', () => {
    expect(solveSystem(p('2x+3=11')).message).toContain('two equations');
  });
});

describe('intersection', () => {
  test('crossing lines', () => {
    const [a, b] = lines('y=2x+1; y=-x+4');
    expect(intersection(a as never, b as never)).toEqual({ x: 1, y: 3 });
  });
  test('vertical and slanted', () => {
    const [a, b] = lines('x=4; y=2x+1');
    expect(intersection(a as never, b as never)).toEqual({ x: 4, y: 9 });
  });
  test('parallel', () => {
    const [a, b] = lines('y=2x+1; y=2x+5');
    expect(intersection(a as never, b as never)).toBe('parallel');
  });
  test('same', () => {
    const [a, b] = lines('y=2x+1; 2y=4x+2');
    expect(intersection(a as never, b as never)).toBe('same');
  });
  test('parallel verticals', () => {
    const [a, b] = lines('x=2; x=5');
    expect(intersection(a as never, b as never)).toBe('parallel');
  });
});
