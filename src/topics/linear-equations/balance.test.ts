import { describe, test, expect } from 'vitest';
import { parseProblem } from '../../core/parse';
import { balanceState, applyToBothSides } from './balance';
import type { Problem } from '../../core/types';

const p = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('balance scale model', () => {
  test('balanceState', () => {
    expect(balanceState(p('2x+3=11'))).toEqual({ left: '2x + 3', right: '11' });
  });
  test('subtract from both sides', () => {
    expect(balanceState(applyToBothSides(p('2x+3=11'), '-', 3))).toEqual({ left: '2x', right: '8' });
  });
  test('divide both sides', () => {
    expect(balanceState(applyToBothSides(p('2x=8'), '/', 2))).toEqual({ left: 'x', right: '4' });
  });
  test('multiply and add', () => {
    expect(balanceState(applyToBothSides(p('x/2=3'), '*', 2))).toEqual({ left: 'x', right: '6' });
    expect(balanceState(applyToBothSides(p('x-1=3'), '+', 1))).toEqual({ left: 'x', right: '4' });
  });
  test('dividing by zero leaves the problem unchanged', () => {
    expect(balanceState(applyToBothSides(p('2x=8'), '/', 0))).toEqual({ left: '2x', right: '8' });
  });
});
