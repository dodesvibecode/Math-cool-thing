import { fraction, isZero, subtract, multiply, type Fraction } from 'mathjs';
import { buildProblem } from '../../core/build';
import { formatProblem } from '../../core/format';
import { combineLinear, linearToString, parts, toLinear, type Linear } from '../../core/linear';
import type { Problem, Solution, Step } from '../../core/types';
import { verifyScope } from '../../core/verify';
import { formsOf, lineFromProblem } from './exact';
import {
  divideBothSidesRule,
  moveConstantsRule,
  moveVariableTermsRule,
  swapSidesRule,
  coefOf,
  sidesOf,
} from '../linear-equations/rules';

export const SLOPE_LESSON = 'slope-slider';

export interface Line {
  slope: number | null;
  yIntercept: number | null;
  xIntercept: number | null;
  vertical: boolean;
}

const num = (f: Fraction): number => Number(parts(f).n) / Number(parts(f).d);
const neg = (f: Fraction) => multiply(f, fraction(-1)) as Fraction;
const over = (a: Fraction, b: Fraction) => fraction(num(a) / num(b));

/** Slope, intercepts and whether a line is vertical, from an equation in x and y. */
export function describeLine(p: Problem | { error: string }): Line | { error: string } {
  if ('error' in p) return p;
  if (p.kind !== 'equation') return { error: 'A line needs an equation, like y = 2x + 1.' };
  if (p.variables.some((v) => v !== 'x' && v !== 'y')) return { error: 'Lines use the letters x and y.' };
  const l = toLinear(p.sides[0]);
  const r = toLinear(p.sides[1]);
  if (!l || !r) return { error: "I can't work with that: dividing by zero isn't allowed." };
  const t = combineLinear(l, r, subtract);
  const a = coefOf(t, 'x');
  const b = coefOf(t, 'y');
  const c = t.const;
  if (isZero(a) && isZero(b)) return { error: 'That does not describe a line. It needs an x or a y in it.' };
  if (isZero(b)) {
    return { slope: null, yIntercept: null, xIntercept: num(over(neg(c), a)), vertical: true };
  }
  return {
    slope: num(over(neg(a), b)),
    yIntercept: num(over(neg(c), b)),
    xIntercept: isZero(a) ? null : num(over(neg(c), a)),
    vertical: false,
  };
}

/** Text for the line with this slope and y-intercept, like `y = 2x + 1`. */
export function lineFromSlopeIntercept(m: number, b: number): string {
  const clean = (v: number) => fraction(Number(v.toFixed(6)));
  const side: Linear = { coef: { x: clean(m) }, const: clean(b) };
  return `y = ${linearToString(side, ['x'])}`;
}

/** Steps that rewrite a line's equation as y = mx + b. Empty if it already is, or the line is vertical. */
export function lineSteps(p: Problem): Step[] {
  const d = describeLine(p);
  if ('error' in d || d.vertical) return [];

  let cur: Problem = { ...p, variable: 'y', variables: ['x', 'y'] };
  const steps: Step[] = [];
  const push = (id: string, name: string, reason: string, next: Problem) => {
    steps.push({
      ruleId: id,
      ruleName: name,
      reason,
      before: formatProblem(cur),
      after: formatProblem(next),
      lessonId: SLOPE_LESSON,
    });
    cur = next;
  };
  const viaRule = (rule: typeof swapSidesRule) => {
    const r = rule.apply(cur);
    if (r) push(rule.id, rule.name, r.reason, r.problem);
  };

  viaRule(swapSidesRule);
  viaRule(moveVariableTermsRule);

  const [l, r] = sidesOf(cur)!;
  const xc = coefOf(l, 'x');
  if (!isZero(xc)) {
    const term: Linear = { coef: { x: xc }, const: fraction(0) };
    const negative = parts(xc).n < 0n;
    const text = linearToString(negative ? { ...term, coef: { x: neg(xc) } } : term, ['x']);
    push(
      'move-x-term',
      'Move the x term',
      negative ? `Add ${text} to both sides` : `Subtract ${text} from both sides`,
      buildProblem(cur, combineLinear(l, term, subtract), combineLinear(r, term, subtract)),
    );
  }

  viaRule(moveConstantsRule);
  viaRule(divideBothSidesRule);
  return steps;
}

const fmt = (n: number) => `${Number(n.toFixed(4))}`;

/** Solves a two-letter equation by treating it as a line: y = mx + b form plus slope and intercepts. */
export function solveLine(p: Problem): Solution {
  const d = describeLine(p);
  if ('error' in d) return { steps: [], answer: null, verified: false, message: d.error };
  const steps = lineSteps(p);
  const answer = steps.length > 0 ? steps[steps.length - 1].after : formatProblem(p);
  const points = [-2, 0, 3].map((x) => ({ x, y: d.vertical ? x + 5 : d.slope! * x + d.yIntercept! }));
  const verified = d.vertical
    ? verifyScope(p, { x: d.xIntercept!, y: 5 })
    : points.every((pt) => verifyScope(p, pt));
  const message = d.vertical
    ? `A vertical line. Its slope is undefined and it crosses the x-axis at ${fmt(d.xIntercept!)}.`
    : `Slope: ${fmt(d.slope!)}, y-intercept: ${fmt(d.yIntercept!)}` +
      (d.xIntercept === null ? ' (it never crosses the x-axis)' : `, x-intercept: ${fmt(d.xIntercept)}`);
  const exact = lineFromProblem(p);
  const forms = 'error' in exact ? null : formsOf(exact);
  const extra = forms
    ? `${forms.pointSlope ? ` Point-slope form: ${forms.pointSlope}.` : ''} General form: ${forms.general}.`
    : '';
  return { steps, answer, verified, message: message + extra };
}
