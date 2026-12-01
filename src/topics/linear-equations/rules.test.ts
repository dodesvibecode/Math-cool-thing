import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { solveEquation } from './rules';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};
const solve = (t: string) => solveEquation(p(t));

describe('solveEquation', () => {
  test('2x+3=11', () => {
    const s = solve('2x+3=11');
    expect(s.answer).toBe('x = 4');
    expect(s.verified).toBe(true);
    expect(s.steps.map((x) => x.ruleId)).toEqual(['move-constants', 'divide-both-sides']);
    expect(s.steps[0].reason).toBe('Subtract 3 from both sides');
    expect(s.steps[1].reason).toBe('Divide both sides by 2');
  });
  test('variables on both sides', () => {
    const s = solve('3x+2=x+10');
    expect(s.answer).toBe('x = 4');
    expect(s.steps[0].ruleId).toBe('move-variable-terms');
    expect(s.steps[0].reason).toBe('Subtract x from both sides');
  });
  test('brackets', () => {
    const s = solve('3(x-2)=9');
    expect(s.answer).toBe('x = 5');
    expect(s.steps[0].ruleId).toBe('distribute');
  });
  test('fractions', () => {
    const s = solve('x/2=3');
    expect(s.answer).toBe('x = 6');
    expect(s.steps[0].ruleId).toBe('clear-fractions');
  });
  test('negative x', () => expect(solve('-x=5').answer).toBe('x = -5'));
  test('decimals', () => expect(solve('0.5x=2').answer).toBe('x = 4'));
  test('other variable letter', () => expect(solve('y+7=10').answer).toBe('y = 3'));
  test('uppercase and spaces', () => expect(solve('3 X + 1 = 10').answer).toBe('x = 3'));
  test('variable on the right only', () => {
    const s = solve('11=2x+3');
    expect(s.answer).toBe('x = 4');
    expect(s.steps[0].ruleId).toBe('swap-sides');
  });
  test('answer that is a fraction', () => expect(solve('2x=5').answer).toBe('x = 5/2'));
  test('no solution', () => {
    const s = solve('x+1=x+2');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('no solution');
  });
  test('every number works', () => {
    const s = solve('2x=2x');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('every number');
  });
  test('statement with no variable', () => {
    expect(solve('2=3').message).toContain('no solution');
  });
  test('division by zero is refused, not computed', () => {
    const s = solve('x/0=3');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('zero');
  });
  test('two letters is not a single-answer equation', () => {
    const s = solve('y=2x+1');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('two letters');
  });
});
