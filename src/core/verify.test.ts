import { describe, test, expect } from 'vitest';
import { parseProblem } from './parse';
import { verifyAnswer } from './verify';
import type { Problem } from './types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('verifyAnswer', () => {
  test('equation true and false', () => {
    expect(verifyAnswer(p('2x+3=11'), 'x', 4)).toBe(true);
    expect(verifyAnswer(p('2x+3=11'), 'x', 5)).toBe(false);
  });
  test('inequality with negative coefficient', () => {
    expect(verifyAnswer(p('-2x>6'), 'x', -4)).toBe(true);
    expect(verifyAnswer(p('-2x>6'), 'x', 0)).toBe(false);
  });
  test('strict inequality excludes the boundary, non-strict includes it', () => {
    expect(verifyAnswer(p('2x+3<11'), 'x', 4)).toBe(false);
    expect(verifyAnswer(p('2x+3<=11'), 'x', 4)).toBe(true);
  });
  test('tolerates floating point error', () => {
    expect(verifyAnswer(p('0.1x+0.2=0.3'), 'x', 1)).toBe(true);
  });
});

import { verifyScope } from './verify';
describe('verifyScope', () => {
  test('checks several variables at once', () => {
    expect(verifyScope(p('x+y=5'), { x: 2, y: 3 })).toBe(true);
    expect(verifyScope(p('x+y=5'), { x: 2, y: 4 })).toBe(false);
  });
});
