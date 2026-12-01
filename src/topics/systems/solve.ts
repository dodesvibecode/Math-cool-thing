import { fraction, isZero, add, subtract, multiply, divide, ParenthesisNode, parse, type Fraction } from 'mathjs';
import { formatProblem } from '../../core/format';
import { combineLinear, fractionToString, linearToString, parts, toLinear, type Linear } from '../../core/linear';
import type { MathNode, Problem, Solution, Step } from '../../core/types';
import { verifyScope } from '../../core/verify';
import { coefOf, solveEquation } from '../linear-equations/rules';
import { describeLine, lineSteps, type Line } from '../lines/line';

export const TWO_LINES_LESSON = 'two-lines';

const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });
const num = (f: Fraction) => Number(parts(f).n) / Number(parts(f).d);
const text = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);

/** a*x + b*y + c = 0 for an equation in x and y. */
function standard(e: Problem): { a: Fraction; b: Fraction; c: Fraction } | null {
  const l = toLinear(e.sides[0]);
  const r = toLinear(e.sides[1]);
  if (!l || !r) return null;
  const t = combineLinear(l, r, subtract);
  return { a: coefOf(t, 'x'), b: coefOf(t, 'y'), c: t.const };
}

/** Replaces every y in a problem's sides with `expr`. */
function substituteY(e: Problem, expr: MathNode, exprText: string): Problem {
  const simple = /^([a-z]|\d+(\/\d+)?)$/.test(exprText);
  const sides = e.sides.map((side) =>
    side.transform((node: MathNode, _path: string, parent: MathNode | null) => {
      if ((node as unknown as { name?: string }).name !== 'y' || (node as unknown as { type: string }).type !== 'SymbolNode') return node;
      const p = parent as unknown as { type?: string; fn?: string } | null;
      const inProduct = p?.type === 'OperatorNode' && ['multiply', 'divide', 'unaryMinus'].includes(p.fn as string);
      return inProduct || !simple ? new ParenthesisNode(expr) : expr;
    }),
  );
  const names = new Set<string>();
  for (const s of sides) {
    s.traverse((n: MathNode) => {
      if ((n as unknown as { type: string }).type === 'SymbolNode') names.add((n as unknown as { name: string }).name);
    });
  }
  const variables = [...names].sort();
  return { ...e, variable: variables.includes('x') ? 'x' : (variables[0] ?? 'x'), variables, sides };
}

export function solveSystem(p: Problem): Solution {
  if (p.kind !== 'system' || !p.equations || p.equations.length !== 2) {
    return fail('A system needs two equations, like y = 2x + 1; y = -x + 4.');
  }
  const lineInfo = p.equations.map((e) => describeLine(e));
  const bad = lineInfo.find((l) => 'error' in l) as { error: string } | undefined;
  if (bad) return fail(`Each equation needs to be a line in x and y. ${bad.error}`);
  const eqs = p.equations.map((e) => standard(e)!);
  const [e1, e2] = eqs;

  // Same direction? Then the lines never cross, or they are the same line.
  const det = subtract(multiply(e1.a, e2.b), multiply(e2.a, e1.b)) as Fraction;
  if (isZero(det)) {
    const sameLine =
      isZero(subtract(multiply(e1.a, e2.c), multiply(e2.a, e1.c)) as Fraction) &&
      isZero(subtract(multiply(e1.b, e2.c), multiply(e2.b, e1.c)) as Fraction);
    return fail(
      sameLine
        ? 'These two equations describe the same line, so there are infinitely many solutions.'
        : 'These two lines are parallel, so they never cross: there is no solution.',
    );
  }

  // Isolate y in whichever equation has a y term (det != 0 guarantees one does).
  const i = isZero(e1.b) ? 1 : 0;
  const E = p.equations[i];
  const F = p.equations[1 - i];
  const eqE = eqs[i];
  const which = i === 0 ? 'first' : 'second';
  const other = i === 0 ? 'second' : 'first';

  const steps: Step[] = [];
  steps.push(...lineSteps(E));

  const yExpr: Linear = {
    coef: { x: divide(multiply(eqE.a, fraction(-1)), eqE.b) as Fraction },
    const: divide(multiply(eqE.c, fraction(-1)), eqE.b) as Fraction,
  };
  const yText = linearToString(yExpr, ['x']);
  const substituted = substituteY(F, parse(yText), yText);
  steps.push({
    ruleId: 'substitute',
    ruleName: 'Substitute',
    reason: `The ${which} equation says y = ${yText}, so replace y with that in the ${other} equation`,
    before: formatProblem(F),
    after: formatProblem(substituted),
    lessonId: TWO_LINES_LESSON,
  });

  const inner = solveEquation(substituted);
  steps.push(...inner.steps);
  const m = inner.answer?.match(/^x = (-?\d+)(?:\/(\d+))?$/);
  if (!m) return { steps, answer: null, verified: false, message: "I couldn't finish solving this system." };
  const x = fraction(BigInt(m[1]), BigInt(m[2] ?? 1)) as Fraction;
  const y = add(multiply(yExpr.coef.x, x), yExpr.const) as Fraction;

  steps.push({
    ruleId: 'back-substitute',
    ruleName: 'Find y',
    reason: `Put x = ${text(x)} back into y = ${yText} to find y`,
    before: `y = ${yText}`,
    after: `y = ${text(y)}`,
    lessonId: TWO_LINES_LESSON,
  });

  const scope = { x: num(x), y: num(y) };
  return {
    steps,
    answer: `x = ${text(x)}, y = ${text(y)}`,
    verified: p.equations.every((e) => verifyScope(e, scope)),
  };
}

/** Where two lines meet: a point, 'parallel' (never) or 'same' (everywhere). */
export function intersection(a: Line, b: Line): { x: number; y: number } | 'parallel' | 'same' {
  const eps = 1e-9;
  if (a.vertical && b.vertical) return Math.abs(a.xIntercept! - b.xIntercept!) < eps ? 'same' : 'parallel';
  if (a.vertical || b.vertical) {
    const v = a.vertical ? a : b;
    const o = a.vertical ? b : a;
    return { x: v.xIntercept!, y: o.slope! * v.xIntercept! + o.yIntercept! };
  }
  if (Math.abs(a.slope! - b.slope!) < eps) {
    return Math.abs(a.yIntercept! - b.yIntercept!) < eps ? 'same' : 'parallel';
  }
  const x = (b.yIntercept! - a.yIntercept!) / (a.slope! - b.slope!);
  return { x, y: a.slope! * x + a.yIntercept! };
}
