import { fraction, divide, add, subtract, isZero, type Fraction } from 'mathjs';
import { buildProblem, flipRelation } from '../../core/build';
import { formatNode } from '../../core/format';
import { combineLinear, scaleLinear, toLinear, parts } from '../../core/linear';
import type { Problem } from '../../core/types';

export function balanceState(p: Problem): { left: string; right: string } {
  return { left: formatNode(p.sides[0]), right: formatNode(p.sides[1]) };
}

/** What happens when you do the same thing to both pans of the scale. */
export function applyToBothSides(p: Problem, op: '+' | '-' | '*' | '/', amount: number): Problem {
  const l = toLinear(p.sides[0]);
  const r = toLinear(p.sides[1]);
  if (!l || !r || (op === '/' && amount === 0)) return p;
  const amt = fraction(amount);
  const constant = (c: Fraction) => ({ coef: {}, const: c });
  let left = l;
  let right = r;
  if (op === '+' || op === '-') {
    const fn = op === '+' ? add : subtract;
    left = combineLinear(l, constant(amt), fn);
    right = combineLinear(r, constant(amt), fn);
  } else {
    const k = op === '*' ? amt : (divide(fraction(1), amt) as Fraction);
    left = scaleLinear(l, k);
    right = scaleLinear(r, k);
  }
  const flips = (op === '*' || op === '/') && parts(amt).n < 0n && !isZero(amt);
  const relation = flips && p.relation ? flipRelation(p.relation) : p.relation;
  return buildProblem(p, left, right, relation);
}
