import { describe, expect, test } from 'vitest';
import { gradeHref, parseRoute } from './route';

describe('parseRoute', () => {
  test('defaults to the solver on grade 10', () => {
    expect(parseRoute('')).toEqual({ name: 'solver', grade: 10 });
    expect(parseRoute('#/')).toEqual({ name: 'solver', grade: 10 });
  });
  test('reads grades', () => {
    expect(parseRoute('#/grade/11')).toEqual({ name: 'solver', grade: 11 });
    expect(parseRoute('#/grade/basics')).toEqual({ name: 'solver', grade: 'basics' });
  });
  test('falls back to grade 10 for unknown grades', () => {
    expect(parseRoute('#/grade/99')).toEqual({ name: 'solver', grade: 10 });
    expect(parseRoute('#/grade/abc')).toEqual({ name: 'solver', grade: 10 });
  });
  test('reads lessons', () => {
    expect(parseRoute('#/lesson/two-lines')).toEqual({ name: 'lesson', id: 'two-lines' });
  });
  test('builds grade links', () => {
    expect(gradeHref(10)).toBe('#/grade/10');
    expect(gradeHref('basics')).toBe('#/grade/basics');
  });
});
