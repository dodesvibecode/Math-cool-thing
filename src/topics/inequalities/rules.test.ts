import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { solveInequality, numberLineRange } from './rules';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const solve = (t: string) => solveInequality(p(t));

describe('solveInequality', () => {
  test('simple', () => {
    const s = solve('2x+3<11');
    expect(s.answer).toBe('x < 4');
    expect(s.verified).toBe(true);
  });
  test('negative coefficient flips the sign and says so', () => {
    const s = solve('-2x>6');
    expect(s.answer).toBe('x < -3');
    expect(s.verified).toBe(true);
    const flip = s.steps.find((x) => x.ruleId === 'flip-inequality');
    expect(flip).toBeDefined();
    expect(flip!.reason).toContain('negative');
    expect(flip!.after).toBe('x < -3');
  });
  test('dividing by a negative fraction', () => {
    expect(solve('x/-2>=3').answer).toBe('x <= -6');
  });
  test('positive coefficient does not flip', () => {
    const s = solve('3x<=9');
    expect(s.answer).toBe('x <= 3');
    expect(s.steps.some((x) => x.ruleId === 'flip-inequality')).toBe(false);
  });
  test('variable only on the right swaps and flips the sign', () => {
    expect(solve('3<x').answer).toBe('x > 3');
  });
  test('variables on both sides', () => {
    expect(solve('3x+2>x+10').answer).toBe('x > 4');
  });
  test('moving a negative variable term does not flip the sign', () => {
    expect(solve('x+5<=-x+9').answer).toBe('x <= 2');
  });
  test('always true', () => {
    expect(solve('x+1<x+2').message).toContain('every number');
  });
  test('never true', () => {
    const s = solve('x+1>x+2');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('no solution');
  });
});

describe('numberLineRange', () => {
  test('less than', () => {
    expect(numberLineRange('x < 4')).toEqual({ from: null, to: 4, closedFrom: false, closedTo: false });
  });
  test('greater or equal, negative bound', () => {
    expect(numberLineRange('x >= -1')).toEqual({ from: -1, to: null, closedFrom: true, closedTo: false });
  });
  test('less or equal with a fraction', () => {
    expect(numberLineRange('x <= 5/2')).toEqual({ from: null, to: 2.5, closedFrom: false, closedTo: true });
  });
});
