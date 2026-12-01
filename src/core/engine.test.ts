import { describe, test, expect } from 'vitest';
import { parseProblem } from './parse';
import { runRules, type Rule } from './engine';
import type { Problem } from './types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};

const ruleA: Rule = {
  id: 'a',
  name: 'Remove zero',
  topicId: 't',
  lessonId: 'l',
  apply: (prob) =>
    prob.raw.replace(/\s/g, '') === 'x+0=5'
      ? { problem: p('x = 5'), reason: 'Adding 0 changes nothing' }
      : null,
};
const ruleB: Rule = { id: 'b', name: 'Never', topicId: 't', lessonId: 'l', apply: () => null };
const forever: Rule = {
  id: 'forever',
  name: 'Forever',
  topicId: 't',
  lessonId: 'l',
  apply: (prob) => ({ problem: prob, reason: 'again' }),
};

describe('runRules', () => {
  test('applies the first applicable rule and records a step', () => {
    const { steps, final } = runRules(p('x+0=5'), [ruleB, ruleA]);
    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({
      ruleId: 'a',
      ruleName: 'Remove zero',
      reason: 'Adding 0 changes nothing',
      before: 'x + 0 = 5',
      after: 'x = 5',
      lessonId: 'l',
    });
    expect(final.raw).toBe('x = 5');
  });

  test('stops at maxSteps when a rule always applies', () => {
    const { steps } = runRules(p('x=5'), [forever], 3);
    expect(steps).toHaveLength(3);
  });

  test('no applicable rule gives zero steps', () => {
    expect(runRules(p('x=5'), [ruleB]).steps).toHaveLength(0);
  });
});
