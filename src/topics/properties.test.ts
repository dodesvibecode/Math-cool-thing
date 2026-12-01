import { describe, test, expect } from 'vitest';
import { parseProblem } from '../core/parse';
import { verifyAnswer } from '../core/verify';
import { solveAny } from './index';
import type { Problem, Solution } from '../core/types';

// Small deterministic random numbers so a failure can be reproduced.
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const pick = <T>(r: () => number, xs: T[]): T => xs[Math.floor(r() * xs.length)];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const parse = (t: string): Problem => {
  const p = parseProblem(t);
  if ('error' in p) throw new Error(`${t}: ${p.error}`);
  return p;
};
const solve = (t: string): Solution => {
  const s = solveAny(t);
  if ('error' in s) throw new Error(`${t}: ${s.error}`);
  return s;
};
const POINTS = Array.from({ length: 161 }, (_, i) => -40 + i * 0.5);

/** A random linear side such as `3*x+(-4)` or `2*(x+(-1))+x/2`. */
function side(r: () => number): string {
  const form = int(r, 0, 3);
  const a = int(r, -9, 9);
  const b = int(r, -9, 9);
  const c = int(r, 1, 4);
  if (form === 0) return `${a}*x+(${b})`;
  if (form === 1) return `${c}*(x+(${a}))+(${b})`;
  if (form === 2) return `x/${c}+(${b})`;
  return `(${a})-(${b})*x`;
}

describe('randomized: solver agrees with brute-force substitution', () => {
  test('equations: the answer is exactly the set of values that work', () => {
    const r = rng(1);
    for (let i = 0; i < 400; i++) {
      const text = `${side(r)}=${side(r)}`;
      const original = parse(text);
      const s = solve(text);
      const working = POINTS.filter((v) => verifyAnswer(original, 'x', v));
      if (s.answer) {
        expect(s.verified, text).toBe(true);
        const ans = parse(s.answer);
        for (const v of POINTS) expect(verifyAnswer(ans, 'x', v), `${text} -> ${s.answer} at ${v}`).toBe(verifyAnswer(original, 'x', v));
      } else if (s.message?.includes('every number')) {
        expect(working.length, text).toBe(POINTS.length);
      } else {
        expect(s.message, text).toContain('no solution');
        expect(working.length, text).toBe(0);
      }
    }
  });

  test('inequalities: the answer holds for exactly the same numbers as the original', () => {
    const r = rng(2);
    for (let i = 0; i < 400; i++) {
      const text = `${side(r)}${pick(r, ['<', '<=', '>', '>='])}${side(r)}`;
      const original = parse(text);
      const s = solve(text);
      if (s.answer) {
        expect(s.verified, text).toBe(true);
        const ans = parse(s.answer);
        for (const v of POINTS) expect(verifyAnswer(ans, 'x', v), `${text} -> ${s.answer} at ${v}`).toBe(verifyAnswer(original, 'x', v));
      } else if (s.message?.includes('every number')) {
        for (const v of POINTS) expect(verifyAnswer(original, 'x', v), `${text} at ${v}`).toBe(true);
      } else {
        expect(s.message, text).toContain('no solution');
        for (const v of POINTS) expect(verifyAnswer(original, 'x', v), `${text} at ${v}`).toBe(false);
      }
    }
  });

  test('systems: the answer satisfies both equations, and the verdicts match the determinant', () => {
    const r = rng(3);
    for (let i = 0; i < 300; i++) {
      const [a1, b1, a2, b2] = [0, 1, 2, 3].map(() => int(r, -6, 6));
      const [c1, c2] = [int(r, -9, 9), int(r, -9, 9)];
      const text = `${a1}*x+(${b1})*y=${c1}; ${a2}*x+(${b2})*y=${c2}`;
      const s = solve(text);
      const det = a1 * b2 - a2 * b1;
      const degenerate = (a1 === 0 && b1 === 0) || (a2 === 0 && b2 === 0);
      if (degenerate) {
        expect(s.answer, text).toBeNull();
      } else if (det !== 0) {
        expect(s.verified, text).toBe(true);
        const x = (c1 * b2 - c2 * b1) / det;
        const y = (a1 * c2 - a2 * c1) / det;
        const m = s.answer!.match(/^x = (-?\d+(?:\/\d+)?), y = (-?\d+(?:\/\d+)?)$/)!;
        const val = (t: string) => (t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : Number(t));
        expect(val(m[1]), text).toBeCloseTo(x, 9);
        expect(val(m[2]), text).toBeCloseTo(y, 9);
      } else {
        expect(s.answer, text).toBeNull();
        const same = a1 * c2 === a2 * c1 && b1 * c2 === b2 * c1;
        expect(s.message, text).toContain(same ? 'infinitely many' : 'no solution');
      }
    }
  });

  test('systems: elimination agrees with substitution', () => {
    const r = rng(11);
    let solved = 0;
    for (let i = 0; i < 300; i++) {
      const [a1, b1, a2, b2] = [0, 1, 2, 3].map(() => int(r, -6, 6));
      const [c1, c2] = [int(r, -9, 9), int(r, -9, 9)];
      const text = `${a1}*x+(${b1})*y=${c1}; ${a2}*x+(${b2})*y=${c2}`;
      const sub = solve(text);
      const el = solveAny(text, { method: 'elimination' });
      if ('error' in el) throw new Error(`${text}: ${el.error}`);
      expect(el.answer, text).toBe(sub.answer);
      if (el.answer) {
        solved++;
        expect(el.verified, text).toBe(true);
      } else {
        expect(el.message, text).toBe(sub.message);
      }
    }
    expect(solved).toBeGreaterThan(150);
  });
});
