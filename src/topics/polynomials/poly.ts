import { fraction, add, multiply, isZero, divide, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import { parse as mathParse } from 'mathjs';
import { normalize } from '../../core/parse';
import type { MathNode } from '../../core/types';

export interface Mono {
  coef: Fraction;
  exp: number;
}
/** Canonical: like terms combined, no zero coefficients, highest power first. [] is zero. */
export type Poly = Mono[];

export const MAX_DEGREE = 12;

/** Combines like terms, drops zeros and sorts by descending power. */
export function canonical(ms: Mono[]): Poly {
  const byExp = new Map<number, Fraction>();
  for (const m of ms) byExp.set(m.exp, add(byExp.get(m.exp) ?? fraction(0), m.coef) as Fraction);
  return [...byExp.entries()]
    .filter(([, c]) => !isZero(c))
    .map(([exp, coef]) => ({ coef, exp }))
    .sort((a, b) => b.exp - a.exp);
}

export const degreeOf = (p: Poly): number => (p.length === 0 ? -1 : p[0].exp);
export const polyAdd = (a: Poly, b: Poly): Poly => canonical([...a, ...b]);
export const scalePoly = (a: Poly, k: Fraction): Poly => canonical(a.map((m) => ({ coef: multiply(m.coef, k) as Fraction, exp: m.exp })));
export const polyNeg = (a: Poly): Poly => scalePoly(a, fraction(-1));

export function polyMul(a: Poly, b: Poly): Poly {
  const out: Mono[] = [];
  for (const x of a) for (const y of b) out.push({ coef: multiply(x.coef, y.coef) as Fraction, exp: x.exp + y.exp });
  return canonical(out);
}

export function polyEquals(a: Poly, b: Poly): boolean {
  return a.length === b.length && a.every((m, i) => m.exp === b[i].exp && parts(m.coef).n === parts(b[i].coef).n && parts(m.coef).d === parts(b[i].coef).d);
}

function monoText(m: Mono, v: string): string {
  const { n, d } = parts(m.coef);
  const abs = n < 0n ? -n : n;
  if (m.exp === 0) return fractionToString(abs, d);
  const num = abs === 1n ? '' : `${abs}`;
  const pow = m.exp > 1 ? `^${m.exp}` : '';
  return `${num}${v}${pow}${d === 1n ? '' : `/${d}`}`;
}

/** Terms in the order given, not combined: `x^2 + 3x + 2x + 6`. */
export function monosToString(ms: Mono[], v: string): string {
  if (ms.length === 0) return '0';
  return ms
    .map((m, i) => {
      const neg = parts(m.coef).n < 0n;
      return (i === 0 ? (neg ? '-' : '') : neg ? ' - ' : ' + ') + monoText(m, v);
    })
    .join('');
}

export const polyToString = (p: Poly, v: string): string => monosToString(canonical(p), v);

interface N {
  type: string;
  fn?: string;
  value?: number | string;
  name?: string;
  args?: MathNode[];
  content?: MathNode;
}

class NotPoly extends Error {}

function go(node: MathNode, v: string): Poly {
  const n = node as unknown as N;
  const check = (p: Poly) => {
    if (degreeOf(p) > MAX_DEGREE) throw new NotPoly();
    return p;
  };
  switch (n.type) {
    case 'ConstantNode':
      if (typeof n.value !== 'number') throw new NotPoly();
      return canonical([{ coef: fraction(n.value), exp: 0 }]);
    case 'SymbolNode':
      return [{ coef: fraction(1), exp: 1 }];
    case 'ParenthesisNode':
      return go(n.content as MathNode, v);
    case 'OperatorNode': {
      const args = n.args ?? [];
      const a = go(args[0], v);
      if (n.fn === 'unaryMinus') return polyNeg(a);
      if (n.fn === 'unaryPlus') return a;
      const b = go(args[1], v);
      switch (n.fn) {
        case 'add':
          return polyAdd(a, b);
        case 'subtract':
          return polyAdd(a, polyNeg(b));
        case 'multiply':
          return check(polyMul(a, b));
        case 'divide':
          if (degreeOf(b) !== 0) throw new NotPoly();
          return scalePoly(a, divide(fraction(1), b[0].coef) as Fraction);
        case 'pow': {
          if (degreeOf(b) > 0 || b.length === 0) {
            if (b.length === 0) return canonical([{ coef: fraction(1), exp: 0 }]);
            throw new NotPoly();
          }
          const { n: en, d: ed } = parts(b[0].coef);
          if (ed !== 1n || en < 0n || en > BigInt(MAX_DEGREE)) throw new NotPoly();
          let out: Poly = [{ coef: fraction(1), exp: 0 }];
          for (let i = 0; i < Number(en); i++) out = check(polyMul(out, a));
          return out;
        }
      }
      throw new NotPoly();
    }
    default:
      throw new NotPoly();
  }
}

/** Reads a node as a polynomial in one letter, or null if it isn't one. */
export function toPoly(node: MathNode): { poly: Poly; variable: string } | null {
  const names = new Set<string>();
  node.traverse((x: MathNode) => {
    if ((x as unknown as N).type === 'SymbolNode') names.add((x as unknown as N).name as string);
  });
  if (names.size > 1) return null;
  const variable = [...names][0] ?? 'x';
  try {
    return { poly: go(node, variable), variable };
  } catch (e) {
    if (e instanceof NotPoly) return null;
    return null;
  }
}

/**
 * Reads typed text as a math.js node. A letter followed by a bracket means multiply here
 * (`3x(x-2)`), where math.js would see a function call.
 */
export function parsePolyText(text: string): MathNode | null {
  try {
    return mathParse(normalize(text).replace(/([a-z])\s*\(/g, '$1*(').replace(/\)\s*([a-z])/g, ')*$1'));
  } catch {
    return null;
  }
}
