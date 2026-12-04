import { describe, expect, test } from 'vitest';
import { solveAny, lessonById } from '../index';
import type { Solution } from '../../core/types';
import { triangleValues } from '../../ui/widgets/triangle';

const S = (t: string): Solution => {
  const r = solveAny(t);
  if ('error' in r) throw new Error(`${t}: ${r.error}`);
  return r;
};

describe('primary trig ratios', () => {
  test.each([
    ['sin 30', 'sin 30° = 1/2'],
    ['cos(45)', 'cos 45° = √2/2'],
    ['tan 60°', 'tan 60° = √3'],
    ['sin 90 degrees', 'sin 90° = 1'],
    ['sin 37', 'sin 37° ≈ 0.6018'],
    ['cos 0', 'cos 0° = 1'],
  ])('%s', (t, out) => {
    const s = S(t);
    expect(s.answer).toBe(out);
    expect(s.verified).toBe(true);
  });
  test('tan 90 undefined, obtuse refused', () => {
    expect(S('tan 90').answer).toBeNull();
    expect(S('tan 90').message).toContain('undefined');
    expect('error' in solveAny('sin 120')).toBe(true);
  });
  test('3-4-5 from legs', () => {
    const s = S('right triangle opposite 3 adjacent 4');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['pythagorean', 'inverse-trig', 'other-angle', 'write-ratios']);
    expect(s.steps[0].after).toBe('c = √25 ≈ 5');
    expect(s.answer).toBe('opposite 3, adjacent 4, hypotenuse 5, A = 36.87°, B = 53.13°');
    expect(s.verified).toBe(true);
  });
  test('leg and hypotenuse', () => {
    const s = S('triangle adjacent 5 hypotenuse 13');
    expect(s.answer).toContain('opposite 12');
    expect(s.steps[1].ruleId).toBe('inverse-trig');
    expect(s.verified).toBe(true);
  });
  test('angle and hypotenuse', () => {
    const s = S('right triangle hypotenuse 10 angle 30');
    expect(s.steps.map((x) => x.ruleId)).toEqual(['other-angle', 'solve-side', 'solve-side', 'write-ratios']);
    expect(s.answer).toBe('opposite 5, adjacent 8.66, hypotenuse 10, A = 30°, B = 60°');
    expect(s.verified).toBe(true);
  });
  test.each(['right triangle opposite 7 angle 40', 'right triangle adjacent 7 angle 40°'])('angle and one leg: %s', (t) => {
    expect(S(t).verified).toBe(true);
  });
  test('random triangles verify', () => {
    for (let i = 0; i < 100; i++) {
      const a = 1 + Math.floor(Math.random() * 88);
      const side = (1 + Math.random() * 50).toFixed(1);
      for (const w of ['opposite', 'adjacent', 'hypotenuse']) expect(S(`right triangle ${w} ${side} angle ${a}`).verified).toBe(true);
    }
  });
  test('errors', () => {
    for (const t of ['right triangle opposite 3', 'right triangle hypotenuse 3 opposite 5', 'right triangle opposite 3 adjacent 4 hypotenuse 5', 'right triangle opposite 3 angle 95', 'right triangle banana', 'right triangle opposite 3 opposite 4']) {
      expect('error' in solveAny(t), t).toBe(true);
    }
  });
  test('ignores other problems', () => {
    expect(S('2x + 3 = 11').answer).toBe('x = 4');
  });
  test('widget math and lessons', () => {
    const t = triangleValues(30, 10);
    expect(t.opp).toBeCloseTo(5);
    expect(t.sin).toBeCloseTo(0.5);
    expect(lessonById('right-triangle-ratios')?.widget).toBe('triangle');
    expect(lessonById('solve-right-triangles')).toBeDefined();
  });
});
