import { fraction } from 'mathjs';
import { parseProblem } from '../../core/parse';
import type { Problem } from '../../core/types';
import { lineFromProblem, type Pt } from './exact';

export type LineRequest =
  | { kind: 'through'; p1: Pt; p2: Pt }
  | { kind: 'parallel' | 'perpendicular'; to: Problem; through: Pt };

const NUMBER = /^-?(\d+\.?\d*|\.\d+)(\/\d+)?$/;

function normalize(text: string): string {
  return text.replace(/[−–—]/g, '-').toLowerCase().replace(/\s+/g, ' ').trim();
}

function parsePoint(text: string): Pt | { error: string } {
  const inner = text.trim().replace(/^\(|\)$/g, '');
  const coords = inner.split(',').map((c) => c.replace(/\s+/g, ''));
  const bad = { error: `I couldn't read the point ${text.trim()}. Write it like (2, 5).` };
  if (coords.length !== 2 || !coords.every((c) => NUMBER.test(c))) return bad;
  try {
    return { x: fraction(coords[0]), y: fraction(coords[1]) };
  } catch {
    return bad;
  }
}

/** Reads phrases like "line through (1,2) and (3,8)". Returns null when the text is not such a phrase. */
export function parseLinePhrase(text: string): LineRequest | { error: string } | null {
  const t = normalize(text);

  const rel = t.match(/^(?:line\s+)?(parallel|perpendicular)\s+to\b(.*)$/);
  if (rel) {
    const m = rel[2].match(/^(.*?)\s+through\s+(\(.*)$/);
    if (!m) return { error: 'Say which point the line goes through, like: parallel to y = 2x + 1 through (4, 3).' };
    const to = parseProblem(m[1]);
    if ('error' in to) return to;
    const l = lineFromProblem(to);
    if ('error' in l) return l;
    const through = parsePoint(m[2]);
    if ('error' in through) return through;
    return { kind: rel[1] as 'parallel' | 'perpendicular', to, through };
  }

  const thr = t.match(/^(?:line\s+)?through\b(.*)$/);
  if (thr) {
    const pieces = thr[1].match(/\([^()]*\)/g) ?? [];
    if (pieces.length !== 2 || !/^\s*\([^()]*\)\s+and\s+\([^()]*\)\s*$/.test(thr[1])) {
      return { error: 'I need two points, like: line through (1, 2) and (3, 8).' };
    }
    const [p1, p2] = pieces.map(parsePoint);
    if ('error' in p1) return p1;
    if ('error' in p2) return p2;
    return { kind: 'through', p1, p2 };
  }
  return null;
}
