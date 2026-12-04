import { describe, expect, it } from 'vitest';
import { topics } from './index';
import { GRADES, comingSoon, courseFor, gradeLabel, topicsForGrade } from './grades';

const ids = (g: Parameters<typeof topicsForGrade>[0]) => topicsForGrade(g).map((t) => t.id);

describe('grades', () => {
  it('tags topics by grade', () => {
    expect(ids('basics')).toEqual(['expressions', 'linear-equations']);
    expect(ids(10)).toEqual(['lines', 'systems', 'multiplying-polynomials', 'factoring-polynomials', 'prime-factorization', 'powers', 'functions', 'arithmetic-sequences', 'trig-ratios']);
    expect(ids(11)).toEqual(['inequalities']);
    expect(ids(12)).toEqual([]);
  });

  it('lists grades and labels', () => {
    expect(GRADES).toEqual(['basics', 10, 11, 12]);
    expect(gradeLabel(10)).toBe('Grade 10');
    expect(gradeLabel('basics')).toBe('Basics');
  });

  it('every topic carries a course and BC content phrases', () => {
    for (const t of topics) {
      expect(t.course.length).toBeGreaterThan(0);
      expect(t.bcContent.length).toBeGreaterThanOrEqual(1);
      for (const c of t.bcContent) {
        expect(c.length).toBeGreaterThanOrEqual(1);
        expect(c.length).toBeLessThanOrEqual(90);
      }
    }
    for (const t of topicsForGrade(10)) {
      expect(t.course).toBe('Foundations of Mathematics and Pre-calculus 10');
    }
    expect(courseFor(10)).toBe('Foundations of Mathematics and Pre-calculus 10');
  });

  it('lists planned topics without financial literacy', () => {
    expect(comingSoon(11).length).toBeGreaterThan(0);
    expect(comingSoon(10)).toEqual([]);
    expect(comingSoon(10).some((s) => /financial/i.test(s))).toBe(false);
    expect(comingSoon(10).some((s) => /polynomials/i.test(s))).toBe(false);
    expect(comingSoon(12).length).toBeGreaterThanOrEqual(1);
  });

  it('names the lines topic Linear functions', () => {
    expect(topics.find((t) => t.id === 'lines')!.title).toBe('Linear functions');
  });
});
