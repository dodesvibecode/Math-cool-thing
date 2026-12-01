import { fraction, isZero, subtract, multiply, divide, type Fraction } from 'mathjs';
import { buildProblem, flipRelation } from '../../core/build';
import { runRules, type Rule } from '../../core/engine';
import { formatProblem } from '../../core/format';
import {
  combineLinear,
  fractionToString,
  linearToString,
  parts,
  scaleLinear,
  toLinear,
  type Linear,
} from '../../core/linear';
import type { Problem, Solution } from '../../core/types';
import { verifyAnswer } from '../../core/verify';
import { combineLikeTermsRule, distributeRule } from '../expressions/rules';

export const BALANCE_LESSON = 'balance-scale';

export const coefOf = (l: Linear, v: string): Fraction => l.coef[v] ?? fraction(0);
export const sidesOf = (p: Problem): [Linear, Linear] | null => {
  const l = toLinear(p.sides[0]);
  const r = toLinear(p.sides[1]);
  return l && r ? [l, r] : null;
};
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const lcm = (a: bigint, b: bigint): bigint => (a / gcd(a, b)) * b;
const isOne = (f: Fraction) => parts(f).n === 1n && parts(f).d === 1n;
const constantOnly = (c: Fraction): Linear => ({ coef: {}, const: c });
export const isSolved = (p: Problem, l: Linear, r: Linear) =>
  isOne(coefOf(l, p.variable)) && isZero(l.const) && isZero(coefOf(r, p.variable));

function varTerm(p: Problem, f: Fraction): string {
  return linearToString({ coef: { [p.variable]: f }, const: fraction(0) }, [p.variable]);
}

const rule = (id: string, name: string, apply: Rule['apply']): Rule => ({
  id,
  name,
  topicId: 'linear-equations',
  lessonId: BALANCE_LESSON,
  apply,
});

export const swapSidesRule = rule('swap-sides', 'Swap the sides', (p) => {
  const s = sidesOf(p);
  if (!s) return null;
  const [l, r] = s;
  if (!isZero(coefOf(l, p.variable)) || isZero(coefOf(r, p.variable))) return null;
  return {
    problem: buildProblem(p, r, l, p.relation && flipRelation(p.relation)),
    reason: `Swap the sides so the ${p.variable} is on the left`,
  };
});

export const clearFractionsRule = rule('clear-fractions', 'Clear the fractions', (p) => {
  const s = sidesOf(p);
  if (!s || isSolved(p, ...s)) return null;
  let lcd = 1n;
  for (const side of s) {
    for (const f of [...Object.values(side.coef), side.const]) lcd = lcm(lcd, parts(f).d);
  }
  if (lcd === 1n) return null;
  const k = fraction(Number(lcd));
  return {
    problem: buildProblem(p, scaleLinear(s[0], k), scaleLinear(s[1], k)),
    reason: `Multiply both sides by ${lcd} to clear the fractions`,
  };
});

export const moveVariableTermsRule = rule('move-variable-terms', 'Collect the variable terms', (p) => {
  const s = sidesOf(p);
  if (!s) return null;
  const [l, r] = s;
  const rc = coefOf(r, p.variable);
  if (isZero(coefOf(l, p.variable)) || isZero(rc)) return null;
  const term = { coef: { [p.variable]: rc }, const: fraction(0) };
  const negative = parts(rc).n < 0n;
  const text = varTerm(p, negative ? (multiply(rc, fraction(-1)) as Fraction) : rc);
  return {
    problem: buildProblem(p, combineLinear(l, term, subtract), combineLinear(r, term, subtract)),
    reason: negative ? `Add ${text} to both sides` : `Subtract ${text} from both sides`,
  };
});

export const moveConstantsRule = rule('move-constants', 'Move the plain numbers', (p) => {
  const s = sidesOf(p);
  if (!s) return null;
  const [l, r] = s;
  if (isZero(coefOf(l, p.variable)) || !isZero(coefOf(r, p.variable)) || isZero(l.const)) return null;
  const c = constantOnly(l.const);
  const { n, d } = parts(l.const);
  return {
    problem: buildProblem(p, combineLinear(l, c, subtract), combineLinear(r, c, subtract)),
    reason:
      n > 0n
        ? `Subtract ${fractionToString(n, d)} from both sides`
        : `Add ${fractionToString(-n, d)} to both sides`,
  };
});

export const divideBothSidesRule = rule('divide-both-sides', 'Divide both sides', (p) => {
  const s = sidesOf(p);
  if (!s) return null;
  const [l, r] = s;
  const lc = coefOf(l, p.variable);
  if (isZero(lc) || isOne(lc) || !isZero(l.const) || !isZero(coefOf(r, p.variable))) return null;
  // Dividing an inequality by a negative number is handled by the flip-inequality rule.
  if (p.relation !== '=' && parts(lc).n < 0n) return null;
  const k = divide(fraction(1), lc) as Fraction;
  const { n, d } = parts(lc);
  return {
    problem: buildProblem(p, scaleLinear(l, k), scaleLinear(r, k)),
    reason: `Divide both sides by ${fractionToString(n, d)}`,
  };
});

export const equationRules: Rule[] = [
  distributeRule,
  combineLikeTermsRule,
  swapSidesRule,
  clearFractionsRule,
  moveVariableTermsRule,
  moveConstantsRule,
  divideBothSidesRule,
];

const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });

/** What is left once the letter has cancelled out: always true, or never true. */
export function degenerateMessage(p: Problem, l: Linear, r: Linear): string {
  const a = parts(l.const);
  const b = parts(r.const);
  const same = a.n * b.d === b.n * a.d;
  const text = `${fractionToString(a.n, a.d)} = ${fractionToString(b.n, b.d)}`;
  return same
    ? `The ${p.variable} terms cancel out and what is left is always true (${text}), so every number works as a solution.`
    : `The ${p.variable} terms cancel out and what is left is false (${text}), so there is no solution.`;
}

export function solveEquation(p: Problem): Solution {
  if (p.variables.length > 1) {
    return fail(
      `This equation has two letters (${p.variables.join(' and ')}), so it has many solutions. Try graphing it as a line, or add a second equation to solve a system.`,
    );
  }
  if (!sidesOf(p)) return fail("I can't work with that: dividing by zero isn't allowed.");

  const { steps, final } = runRules(p, equationRules);
  const [l, r] = sidesOf(final)!;
  const lc = coefOf(l, p.variable);
  if (isZero(lc)) return { steps, answer: null, verified: false, message: degenerateMessage(p, l, r) };
  if (isSolved(final, l, r)) {
    const v = parts(r.const);
    return {
      steps,
      answer: formatProblem(final),
      verified: verifyAnswer(p, p.variable, Number(v.n) / Number(v.d)),
    };
  }
  return { steps, answer: null, verified: false, message: "I couldn't finish solving this one." };
}
