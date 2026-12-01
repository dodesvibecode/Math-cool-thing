import { fraction, add, subtract, multiply, divide, unaryMinus, isZero, type Fraction } from 'mathjs';
import type { MathNode } from './types';

/** A linear expression: sum of coef[v]*v plus a constant, with exact fractions. */
export interface Linear {
  coef: Record<string, Fraction>;
  const: Fraction;
}

const ZERO = (): Fraction => fraction(0);

interface N {
  type: string;
  fn?: string;
  value?: number | string;
  name?: string;
  args?: MathNode[];
  content?: MathNode;
}

export function scaleLinear(l: Linear, k: Fraction): Linear {
  const coef: Record<string, Fraction> = {};
  for (const [v, c] of Object.entries(l.coef)) coef[v] = multiply(c, k) as Fraction;
  return { coef, const: multiply(l.const, k) as Fraction };
}

export function combineLinear(a: Linear, b: Linear, op: typeof add | typeof subtract): Linear {
  const coef: Record<string, Fraction> = {};
  for (const v of new Set([...Object.keys(a.coef), ...Object.keys(b.coef)])) {
    coef[v] = op(a.coef[v] ?? ZERO(), b.coef[v] ?? ZERO()) as Fraction;
  }
  return { coef, const: op(a.const, b.const) as Fraction };
}

const isConstant = (l: Linear) => Object.values(l.coef).every((c) => isZero(c));

/** Reads a node as a linear expression, or null if it isn't one (x*x, x/0, functions...). */
export function toLinear(node: MathNode): Linear | null {
  const n = node as unknown as N;
  try {
    switch (n.type) {
      case 'ConstantNode':
        return typeof n.value === 'number' ? { coef: {}, const: fraction(n.value) } : null;
      case 'SymbolNode':
        return { coef: { [n.name as string]: fraction(1) }, const: ZERO() };
      case 'ParenthesisNode':
        return toLinear(n.content as MathNode);
      case 'OperatorNode': {
        const args = (n.args ?? []).map(toLinear);
        if (args.some((a) => a === null)) return null;
        const [a, b] = args as Linear[];
        switch (n.fn) {
          case 'unaryPlus':
            return a;
          case 'unaryMinus':
            return scaleLinear(a, fraction(-1));
          case 'add':
            return combineLinear(a, b, add);
          case 'subtract':
            return combineLinear(a, b, subtract);
          case 'multiply':
            if (isConstant(a)) return scaleLinear(b, a.const);
            if (isConstant(b)) return scaleLinear(a, b.const);
            return null;
          case 'divide':
            if (!isConstant(b) || isZero(b.const)) return null;
            return scaleLinear(a, divide(fraction(1), b.const) as Fraction);
          default:
            return null;
        }
      }
      default:
        return null;
    }
  } catch {
    return null;
  }
}

/** Signed numerator and positive denominator of a fraction. */
export function parts(f: Fraction): { n: bigint; d: bigint } {
  const x = f as unknown as { s: bigint; n: bigint; d: bigint };
  return { n: x.s * x.n, d: x.d };
}

export function fractionToString(n: bigint, d: bigint): string {
  return d === 1n ? `${n}` : `${n}/${d}`;
}

function termString(f: Fraction, v: string): string {
  const { n, d } = parts(f);
  const abs = n < 0n ? -n : n;
  const num = abs === 1n ? '' : `${abs}`;
  return d === 1n ? `${num}${v}` : `${num}${v}/${d}`;
}

/** Canonical text like `5x + 2`, `-x + 3`, `x/2 + 1`, `2x + 3y - 6`. */
export function linearToString(l: Linear, order?: string[]): string {
  const vars = (order ?? Object.keys(l.coef).sort()).filter((v) => l.coef[v] && !isZero(l.coef[v]));
  const items: { neg: boolean; text: string }[] = [];
  for (const v of vars) {
    const { n } = parts(l.coef[v]);
    items.push({ neg: n < 0n, text: termString(l.coef[v], v) });
  }
  const c = parts(l.const);
  if (c.n !== 0n || items.length === 0) {
    items.push({ neg: c.n < 0n, text: fractionToString(c.n < 0n ? -c.n : c.n, c.d) });
  }
  return items
    .map((it, i) => (i === 0 ? (it.neg ? '-' : '') + it.text : (it.neg ? ' - ' : ' + ') + it.text))
    .join('');
}
