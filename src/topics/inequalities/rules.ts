import { fraction, isZero, divide, type Fraction } from 'mathjs';
import { buildProblem, flipRelation } from '../../core/build';
import { runRules, type Rule } from '../../core/engine';
import { formatProblem } from '../../core/format';
import { fractionToString, parts, scaleLinear } from '../../core/linear';
import type { Problem, Relation, Solution } from '../../core/types';
import { verifyAnswer } from '../../core/verify';
import { combineLikeTermsRule, distributeRule } from '../expressions/rules';
import {
  clearFractionsRule,
  coefOf,
  divideBothSidesRule,
  isSolved,
  moveConstantsRule,
  moveVariableTermsRule,
  sidesOf,
  swapSidesRule,
} from '../linear-equations/rules';

export const NUMBER_LINE_LESSON = 'number-line';

export const flipInequalityRule: Rule = {
  id: 'flip-inequality',
  name: 'Divide by a negative and flip the sign',
  topicId: 'inequalities',
  lessonId: NUMBER_LINE_LESSON,
  apply(p) {
    if (p.relation === undefined || p.relation === '=') return null;
    const s = sidesOf(p);
    if (!s) return null;
    const [l, r] = s;
    const lc = coefOf(l, p.variable);
    if (isZero(lc) || parts(lc).n > 0n || !isZero(l.const) || !isZero(coefOf(r, p.variable))) return null;
    const k = divide(fraction(1), lc) as Fraction;
    const { n, d } = parts(lc);
    return {
      problem: buildProblem(p, scaleLinear(l, k), scaleLinear(r, k), flipRelation(p.relation)),
      reason: `Divide both sides by ${fractionToString(n, d)}. Dividing by a negative number flips the inequality sign`,
    };
  },
};

export const inequalityRules: Rule[] = [
  distributeRule,
  combineLikeTermsRule,
  swapSidesRule,
  clearFractionsRule,
  moveVariableTermsRule,
  moveConstantsRule,
  flipInequalityRule,
  divideBothSidesRule,
];

const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });

function holds(relation: Relation, a: { n: bigint; d: bigint }, b: { n: bigint; d: bigint }): boolean {
  const diff = a.n * b.d - b.n * a.d; // sign of a - b (denominators are positive)
  switch (relation) {
    case '=': return diff === 0n;
    case '<': return diff < 0n;
    case '<=': return diff <= 0n;
    case '>': return diff > 0n;
    case '>=': return diff >= 0n;
  }
}

export function solveInequality(p: Problem): Solution {
  if (p.variables.length > 1) {
    return fail(
      `This inequality has two letters (${p.variables.join(' and ')}), so it has many solutions. I can only solve one letter at a time here.`,
    );
  }
  if (!sidesOf(p)) return fail("I can't work with that: dividing by zero isn't allowed.");

  const { steps, final } = runRules(p, inequalityRules);
  const [l, r] = sidesOf(final)!;
  const relation = final.relation as Relation;

  if (isZero(coefOf(l, p.variable))) {
    const a = parts(l.const);
    const b = parts(r.const);
    const text = `${fractionToString(a.n, a.d)} ${relation} ${fractionToString(b.n, b.d)}`;
    const message = holds(relation, a, b)
      ? `The ${p.variable} terms cancel out and what is left is always true (${text}), so every number works as a solution.`
      : `The ${p.variable} terms cancel out and what is left is false (${text}), so there is no solution.`;
    return { steps, answer: null, verified: false, message };
  }

  if (!isSolved(final, l, r)) {
    return { steps, answer: null, verified: false, message: "I couldn't finish solving this one." };
  }

  // Check the boundary and a point on each side of it against the ORIGINAL problem.
  const b = Number(parts(r.const).n) / Number(parts(r.const).d);
  const closed = relation === '<=' || relation === '>=';
  const below = relation === '<' || relation === '<=';
  const verified =
    verifyAnswer(p, p.variable, b) === closed &&
    verifyAnswer(p, p.variable, below ? b - 1 : b + 1) === true &&
    verifyAnswer(p, p.variable, below ? b + 1 : b - 1) === false;
  return { steps, answer: formatProblem(final), verified };
}

export interface NumberLineRange {
  from: number | null;
  to: number | null;
  closedFrom: boolean;
  closedTo: boolean;
}

/** Reads an answer like `x < 4` or `x >= -1` or `x <= 5/2` into the part of the number line it covers. */
export function numberLineRange(answer: string): NumberLineRange {
  const m = answer.match(/^\s*[a-z]\s*(<=|>=|<|>)\s*(-?\d+)(?:\/(\d+))?\s*$/);
  if (!m) return { from: null, to: null, closedFrom: false, closedTo: false };
  const value = Number(m[2]) / Number(m[3] ?? 1);
  const closed = m[1].includes('=');
  return m[1].startsWith('<')
    ? { from: null, to: value, closedFrom: false, closedTo: closed }
    : { from: value, to: null, closedFrom: closed, closedTo: false };
}
