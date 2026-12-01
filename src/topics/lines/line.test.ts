import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { describeLine, lineFromSlopeIntercept, lineSteps } from './line';

const line = (t: string) => {
  const r = describeLine(parseProblem(t));
  if ('error' in r) throw new Error(r.error);
  return r;
};
const problem = (t: string) => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('describeLine', () => {
  test('slope-intercept form', () => {
    expect(line('y=2x+1')).toEqual({ slope: 2, yIntercept: 1, xIntercept: -0.5, vertical: false });
  });
  test('standard form', () => {
    const l = line('2x+3y=6');
    expect(l.slope).toBeCloseTo(-2 / 3);
    expect(l.yIntercept).toBe(2);
    expect(l.xIntercept).toBe(3);
  });
  test('vertical line', () => {
    expect(line('x=4')).toEqual({ slope: null, yIntercept: null, xIntercept: 4, vertical: true });
  });
  test('horizontal line has no x-intercept', () => {
    expect(line('y=3')).toEqual({ slope: 0, yIntercept: 3, xIntercept: null, vertical: false });
  });
  test('y on the right', () => {
    expect(line('3x+1=y').slope).toBe(3);
  });
  test('passes through a parse error', () => {
    const r = describeLine(parseProblem('x^2+y=1'));
    expect('error' in r && r.error).toContain('not supported yet');
  });
  test('not a line', () => {
    expect('error' in describeLine(problem('y>2x'))).toBe(true);
    expect('error' in describeLine(problem('2=3'))).toBe(true);
    expect('error' in describeLine(problem('z=2x'))).toBe(true);
  });
});

describe('lineFromSlopeIntercept', () => {
  test('forms', () => {
    expect(lineFromSlopeIntercept(2, 1)).toBe('y = 2x + 1');
    expect(lineFromSlopeIntercept(-1, 0)).toBe('y = -x');
    expect(lineFromSlopeIntercept(0, 5)).toBe('y = 5');
    expect(lineFromSlopeIntercept(0.5, -2)).toBe('y = x/2 - 2');
  });
});

describe('lineSteps', () => {
  test('standard form to y = mx + b', () => {
    const steps = lineSteps(problem('2x+3y=6'));
    expect(steps.map((s) => s.reason)).toEqual(['Subtract 2x from both sides', 'Divide both sides by 3']);
    expect(steps[0].before).toBe('2x + 3y = 6');
    expect(steps[0].after).toBe('3y = -2x + 6');
    expect(steps[1].after).toBe('y = -2x/3 + 2');
    expect(steps.every((s) => s.lessonId === 'slope-slider')).toBe(true);
  });
  test('already slope-intercept needs no steps', () => {
    expect(lineSteps(problem('y=2x+1'))).toHaveLength(0);
  });
  test('vertical line needs no steps', () => {
    expect(lineSteps(problem('x=4'))).toHaveLength(0);
  });
  test('y on the right is swapped', () => {
    const steps = lineSteps(problem('3x+1=y'));
    expect(steps).toHaveLength(1);
    expect(steps[0].after).toBe('y = 3x + 1');
  });
});
