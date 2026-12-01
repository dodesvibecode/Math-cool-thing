import { describe, test, expect } from 'vitest';
import { parseProblem } from './parse';
import type { Problem } from './types';

const ok = (t: string): Problem => {
  const r = parseProblem(t);
  if ('error' in r) throw new Error(`unexpected error for "${t}": ${r.error}`);
  return r;
};
const err = (t: string): string => {
  const r = parseProblem(t);
  if (!('error' in r)) throw new Error(`expected error for "${t}"`);
  return r.error;
};

describe('parseProblem', () => {
  test('equation', () => {
    const p = ok('2x+3=11');
    expect(p.kind).toBe('equation');
    expect(p.relation).toBe('=');
    expect(p.variable).toBe('x');
    expect(p.sides).toHaveLength(2);
  });
  test('inequality with brackets', () => {
    const p = ok('3(x-2) <= 9');
    expect(p.kind).toBe('inequality');
    expect(p.relation).toBe('<=');
  });
  test('unicode minus and >=', () => {
    const p = ok('x − 1 ≥ 2');
    expect(p.kind).toBe('inequality');
    expect(p.relation).toBe('>=');
  });
  test('expression', () => {
    const p = ok('2x + 3x');
    expect(p.kind).toBe('expression');
    expect(p.sides).toHaveLength(1);
  });
  test('system split on semicolon', () => {
    const p = ok('y=2x+1; y=-x+4');
    expect(p.kind).toBe('system');
    expect(p.equations).toHaveLength(2);
  });
  test('system split on newline', () => {
    expect(ok('y=2x+1\ny=-x+4').kind).toBe('system');
  });
  test('other variable letter', () => {
    expect(ok('2y=8').variable).toBe('y');
  });
  test('uppercase variable is accepted', () => {
    expect(ok('2X+3=11').variable).toBe('x');
  });
  test('empty and incomplete input give an error', () => {
    expect(err('').length).toBeGreaterThan(0);
    expect(err('2+').length).toBeGreaterThan(0);
    expect(err('2x+3=').length).toBeGreaterThan(0);
  });
  test('non-linear input says not supported yet', () => {
    expect(err('x^2=4')).toContain('not supported yet');
    expect(err('sin(x)=1')).toContain('not supported yet');
    expect(err('x*x=4')).toContain('not supported yet');
    expect(err('1/x=4')).toContain('not supported yet');
  });
});

describe('parseProblem: a zero in front of a letter', () => {
  test('0x is zero times x, not a hex number', () => {
    const p = ok('0x=0');
    expect(p.kind).toBe('equation');
    expect(p.variable).toBe('x');
  });
  test('10x and 0.5x are unaffected', () => {
    expect(ok('10x=5').variable).toBe('x');
    expect(ok('0.5x=2').variable).toBe('x');
  });
});
