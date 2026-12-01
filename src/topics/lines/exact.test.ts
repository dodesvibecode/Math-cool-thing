import { describe, expect, test } from 'vitest';
import { fraction } from 'mathjs';
import { parseProblem } from '../../core/parse';
import {
  formsOf, lineFromProblem, lineThrough, onLine, parallelThrough, perpendicularThrough, slopeOf,
  type ExactLine, type Pt,
} from './exact';

const P = (x: number | string, y: number | string): Pt => ({ x: fraction(x as never), y: fraction(y as never) });
const L = (t: string): ExactLine => {
  const l = lineFromProblem(parseProblem(t));
  if ('error' in l) throw new Error(l.error);
  return l;
};
const T = (l: ExactLine | { error: string }): ExactLine => {
  if ('error' in l) throw new Error(l.error);
  return l;
};

describe('formsOf', () => {
  const table: [string, ExactLine, Pt | undefined, string | null, string | null, string][] = [
    ['y=2x+1', L('y=2x+1'), undefined, 'y = 2x + 1', 'y - 1 = 2x', '2x - y + 1 = 0'],
    ['2x+3y=6', L('2x+3y=6'), undefined, 'y = -2x/3 + 2', 'y - 2 = (-2/3)x', '2x + 3y - 6 = 0'],
    ['(1,2)(3,8)', T(lineThrough(P(1, 2), P(3, 8))), P(1, 2), 'y = 3x - 1', 'y - 2 = 3(x - 1)', '3x - y - 1 = 0'],
    ['x=4', L('x=4'), undefined, null, null, 'x - 4 = 0'],
    ['y=3', L('y=3'), undefined, 'y = 3', 'y - 3 = 0', 'y - 3 = 0'],
    ['(-1,-3)(0,-1)', T(lineThrough(P(-1, -3), P(0, -1))), P(-1, -3), 'y = 2x - 1', 'y + 3 = 2(x + 1)', '2x - y - 1 = 0'],
    ['halves', T(lineThrough(P('1/2', 3), P('3/2', 4))), P('1/2', 3), 'y = x + 5/2', 'y - 3 = x - 1/2', '2x - 2y + 5 = 0'],
    ['y=x', L('y=x'), undefined, 'y = x', 'y = x', 'x - y = 0'],
  ];
  test.each(table)('%s', (_n, line, via, si, ps, g) => {
    expect(formsOf(line, via)).toEqual({ slopeIntercept: si, pointSlope: ps, general: g });
  });
});

describe('geometry', () => {
  const gen = (l: ExactLine) => formsOf(l).general;
  test('parallel and perpendicular', () => {
    expect(gen(parallelThrough(L('y=2x+1'), P(4, 3)))).toBe('2x - y - 5 = 0');
    expect(gen(perpendicularThrough(L('3x+2y=6'), P(4, 3)))).toBe('2x - 3y + 1 = 0');
    expect(gen(perpendicularThrough(L('y=3'), P(4, 3)))).toBe('x - 4 = 0');
    expect(gen(perpendicularThrough(L('x=2'), P(4, 5)))).toBe('y - 5 = 0');
    expect(gen(parallelThrough(L('x=2'), P(4, 5)))).toBe('x - 4 = 0');
  });
  test('vertical through two points, identical points', () => {
    expect(gen(T(lineThrough(P(2, 1), P(2, 5))))).toBe('x - 2 = 0');
    const e = lineThrough(P(1, 2), P(1, 2));
    expect('error' in e && e.error).toContain('two different points');
  });
  test('slope and membership', () => {
    expect(slopeOf(L('x=4'))).toBeNull();
    expect(slopeOf(L('y=2x+1'))).toEqual(fraction(2));
    expect(onLine(L('y=2x+1'), P(1, 3))).toBe(true);
    expect(onLine(L('y=2x+1'), P(1, 4))).toBe(false);
  });
  test('non-lines are errors', () => {
    expect('error' in lineFromProblem(parseProblem('y>2x'))).toBe(true);
    expect('error' in lineFromProblem(parseProblem('2=3'))).toBe(true);
  });
});
