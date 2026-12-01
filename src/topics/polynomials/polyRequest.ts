import { parseProblem, normalize } from '../../core/parse';
import type { MathNode } from '../../core/types';
import { parsePolyText, toPoly } from './poly';

export type PolyRequest = { kind: 'expand' | 'factor'; node: MathNode; text: string } | { error: string };

/**
 * Reads `factor x^2+5x+6` and polynomials the linear parser would reject, like `(x+2)(x+3)`.
 * Returns null when the text is not for polynomials, so the normal parser handles it.
 */
export function parsePolyRequest(text: string): PolyRequest | null {
  const t = normalize(text);
  if (t === '') return null;

  const f = t.match(/^(?:factor|factorise|factorize)\b:?\s*(.*)$/);
  if (f) {
    const rest = f[1].trim();
    if (rest === '') return { error: 'Type something to factor, like: factor x^2 + 5x + 6.' };
    if (/[=<>;]/.test(rest)) return { error: 'Factoring works on an expression, not an equation.' };
    const node = parsePolyText(rest);
    if (!node) return { error: "I couldn't read that. Check for a missing number or bracket." };
    if (!toPoly(node)) return { error: 'I can only factor a polynomial in one variable, like x^2 + 5x + 6.' };
    return { kind: 'factor', node, text: rest };
  }

  if (/[;=<>]/.test(t)) return null;
  if (!('error' in parseProblem(text))) return null;
  const node = parsePolyText(text);
  if (!node || !toPoly(node)) return null;
  return { kind: 'expand', node, text: text.trim() };
}
