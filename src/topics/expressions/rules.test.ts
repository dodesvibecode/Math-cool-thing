import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { solveExpression } from './rules';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const ids = (t: string) => solveExpression(p(t)).steps.map((s) => s.ruleId);

describe('solveExpression', () => {
  test('combines like terms', () => {
    const s = solveExpression(p('2x + 3x'));
    expect(s.answer).toBe('5x');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['combine-like-terms']);
    expect(s.verified).toBe(true);
  });
  test('distributes a number over brackets', () => {
    const s = solveExpression(p('3(x-2)'));
    expect(s.answer).toBe('3x - 6');
    expect(ids('3(x-2)')).toContain('distribute');
    expect(s.steps[0].before).toBe('3(x - 2)');
  });
  test('distribute comes before combine', () => {
    const s = solveExpression(p('2(x+1) + 3x'));
    expect(s.answer).toBe('5x + 2');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['distribute', 'combine-like-terms']);
  });
  test('negative sign in front of brackets', () => {
    expect(solveExpression(p('5 - (x + 1)')).answer).toBe('-x + 4');
  });
  test('x + x - x simplifies to x', () => {
    expect(solveExpression(p('x + x - x')).answer).toBe('x');
  });
  test('already simple gives zero steps', () => {
    const s = solveExpression(p('5x'));
    expect(s.steps).toHaveLength(0);
    expect(s.answer).toBe('5x');
  });
});
