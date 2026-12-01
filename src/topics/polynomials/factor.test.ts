import { describe, expect, test } from 'vitest';
import { fraction } from 'mathjs';
import { solveFactoring } from './factor';
import { solveExpansion } from './expand';
import { canonical, parsePolyText, polyMul, polyToString } from './poly';

const S = (t: string) => solveFactoring(parsePolyText(t)!, t);
const ids = (t: string) => S(t).steps.map((s) => s.ruleId);

describe('solveFactoring', () => {
  test.each([
    ['x^2+5x+6', '(x + 2)(x + 3)'],
    ['x^2-5x+6', '(x - 3)(x - 2)'],
    ['x^2+x-6', '(x - 2)(x + 3)'],
    ['x^2-9', '(x - 3)(x + 3)'],
    ['x^2+6x+9', '(x + 3)^2'],
    ['2x^2+7x+3', '(x + 3)(2x + 1)'],
    ['6x^2-5x-4', '(2x + 1)(3x - 4)'],
    ['4x^2-25', '(2x - 5)(2x + 5)'],
    ['3x+6', '3(x + 2)'],
    ['6x^3+9x^2', '3x^2(2x + 3)'],
    ['2x^2+10x+12', '2(x + 2)(x + 3)'],
    ['-x^2+4', '-(x - 2)(x + 2)'],
    ['-2x^2-4x', '-2x(x + 2)'],
    ['x^2/2 - 2', '(1/2)(x - 2)(x + 2)'],
  ])('%s = %s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });

  test('step ids', () => {
    expect(ids('x^2+5x+6')).toEqual(['find-two-numbers']);
    expect(S('x^2+5x+6').steps[0].reason).toBe('Find two numbers that multiply to 6 and add to 5: 2 and 3');
    expect(ids('x^2-9')).toEqual(['difference-of-squares']);
    expect(ids('2x^2+7x+3')).toEqual(['find-two-numbers', 'split-middle-term', 'group-and-factor', 'common-bracket']);
    const s = S('2x^2+7x+3');
    expect(s.steps[1].after).toBe('2x^2 + x + 6x + 3');
    expect(s.steps[2].after).toBe('x(2x + 1) + 3(2x + 1)');
    expect(ids('3x+6')).toEqual(['factor-common']);
    expect(ids('2x^2+10x+12')[0]).toBe('factor-common');
    for (const t of ['x^2+5x+6', 'x^2-9', '2x^2+7x+3', '3x+6']) {
      for (const st of S(t).steps) {
        expect(['factor-common', 'difference-of-squares', 'factor-trinomials']).toContain(st.lessonId);
      }
    }
  });

  test('things that cannot be factored are reported', () => {
    expect(S('x^2+x+1').message).toContain('prime');
    expect(S('x^3+1').message).toContain('common factors and quadratics');
    const q = S('x^4-1');
    expect(q.message).toContain('common factors and quadratics');
    expect(q.answer).toBe('x^4 - 1');
    for (const t of ['5', '0', 'x', '6x^2']) {
      const s = S(t);
      expect(s.message!.length).toBeGreaterThan(0);
    }
  });
});

describe('round trip', () => {
  test('random (px+q)(rx+s) factors back and expands back', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const int = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
    for (let i = 0; i < 300; i++) {
      const [p, q, r, s] = [int(-6, 6), int(-6, 6), int(-6, 6), int(-6, 6)];
      if (p === 0 || r === 0) continue;
      const a = canonical([{ coef: fraction(p), exp: 1 }, { coef: fraction(q), exp: 0 }]);
      const b = canonical([{ coef: fraction(r), exp: 1 }, { coef: fraction(s), exp: 0 }]);
      const text = polyToString(polyMul(a, b), 'x');
      const f = S(text);
      expect(f.verified, text).toBe(true);
      expect(f.answer, text).not.toBeNull();
      expect(f.message ?? '', text).not.toContain('prime');
      const back = solveExpansion(parsePolyText(f.answer!)!, f.answer!);
      expect(back.answer, `${text} -> ${f.answer}`).toBe(text);
    }
  });
});
