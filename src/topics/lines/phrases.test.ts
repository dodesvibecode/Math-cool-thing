import { describe, expect, test } from 'vitest';
import { parseLinePhrase } from './phrases';

const pts = (r: unknown) => {
  const q = r as { p1: { x: unknown; y: unknown }; p2: { x: unknown; y: unknown } };
  return [q.p1.x, q.p1.y, q.p2.x, q.p2.y].map(String);
};
const err = (t: string) => {
  const r = parseLinePhrase(t);
  if (!r || !('error' in r)) throw new Error(`expected error for ${t}`);
  return r.error;
};

describe('parseLinePhrase', () => {
  test('through two points', () => {
    for (const t of ['line through (1,2) and (3,8)', 'through (1, 2) and (3, 8)']) {
      const r = parseLinePhrase(t)!;
      expect((r as { kind: string }).kind).toBe('through');
      expect(pts(r)).toEqual(['1', '2', '3', '8']);
    }
  });
  test('capitals and unicode minus', () => {
    expect(pts(parseLinePhrase('Line Through (−1,2) AND (3,−8)'))).toEqual(['-1', '2', '3', '-8']);
  });
  test('fractions and decimals', () => {
    const r = parseLinePhrase('through (1/2, 3) and (0.5, 4)');
    const p = r as { p1: { x: { toString(): string } }; p2: { x: { toString(): string } } };
    expect(p.p1.x.toString()).toBe(p.p2.x.toString());
  });
  test('parallel and perpendicular', () => {
    const a = parseLinePhrase('parallel to y = 2x + 1 through (4,3)') as { kind: string; to: { kind: string }; through: { x: unknown; y: unknown } };
    expect(a.kind).toBe('parallel');
    expect(a.to.kind).toBe('equation');
    expect([a.through.x, a.through.y].map(String)).toEqual(['4', '3']);
    expect((parseLinePhrase('line perpendicular to 3x+2y=6 through (4, 3)') as { kind: string }).kind).toBe('perpendicular');
  });
  test('not a phrase', () => {
    for (const t of ['2x+3=11', 'y=2x+1; y=3', 'x+y=5', '']) expect(parseLinePhrase(t)).toBeNull();
  });
  test('errors', () => {
    expect(err('parallel to y=2x+1')).toContain('through');
    expect(err('through (1,2)')).toContain('two points');
    expect(err('perpendicular to x^2=y through (1,1)')).toContain('not supported yet');
    expect(err('parallel to 2=3 through (1,1)').length).toBeGreaterThan(0);
    expect(err('through (1,2) and (3').length).toBeGreaterThan(0);
  });
});
