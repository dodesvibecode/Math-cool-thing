import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(`${t}: ${r.error}`);
  return r;
};

describe('arithmetic sequences', () => {
  test('list gives difference, general term, next terms', () => {
    const s = S('arithmetic sequence 3, 7, 11, 15');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['common-difference', 'general-term', 'next-terms']);
    expect(s.steps[1].after).toBe('t_n = 4n - 1');
    expect(s.steps[2].after).toBe('t_5 = 19,  t_6 = 23,  t_7 = 27');
    expect(s.answer).toBe('t_n = 4n - 1');
    expect(s.verified).toBe(true);
  });
  test.each([
    ['arithmetic sequence 3, 7, 11, 15; term 20', 't_20 = 79'],
    ['arithmetic sequence 3, 7, 11, 15; 20th term', 't_20 = 79'],
    ['a = 5, d = -2; sum 10', 'S_10 = -40'],
    ['arithmetic sequence 1, 2, 3, ...; sum 100', 'S_100 = 5050'],
    ['arithmetic sequence 1/2, 1, 3/2; term 5', 't_5 = 5/2'],
    ['arithmetic sequence 2.5, 5, 7.5; sum of first 4', 'S_4 = 25'],
    ['a = 4, d = 0; term 9', 't_9 = 4'],
  ])('%s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });
  test('general term shapes', () => {
    expect(S('a = 2, d = 2').steps[0].after).toBe('t_n = 2n');
    expect(S('a = 5, d = -2').steps[0].after).toBe('t_n = -2n + 7');
    expect(S('a = 1, d = 1').steps[0].after).toBe('t_n = n');
    expect(S('a = 7, d = 0').steps[0].after).toBe('t_n = 7');
  });
  test('not arithmetic', () => {
    const s = S('arithmetic sequence 2, 4, 8, 16');
    expect(s.answer).toBeNull();
    expect(s.message).toContain('not an arithmetic sequence');
  });
  test('errors and non-matches', () => {
    expect('error' in solveAny('arithmetic sequence 1, 2')).toBe(true);
    expect('error' in solveAny('arithmetic sequence 1, 2, 3; term 0')).toBe(true);
    expect('error' in solveAny('arithmetic stuff')).toBe(true);
    expect(S('2x + 3 = 11').answer).toBe('x = 4');
  });
  test('lesson registered', () => {
    expect(lessonById('arithmetic-sequences')).toBeDefined();
  });
});
