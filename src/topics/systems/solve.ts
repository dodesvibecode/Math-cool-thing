import { fraction, isZero, add, subtract, multiply, divide, ParenthesisNode, parse, type Fraction } from 'mathjs';
import { formatProblem } from '../../core/format';
import { combineLinear, fractionToString, linearToString, parts, toLinear, type Linear } from '../../core/linear';
import type { MathNode, Problem, Solution, Step } from '../../core/types';
import { verifyScope } from '../../core/verify';
import { coefOf, solveEquation } from '../linear-equations/rules';
import { describeLine, lineSteps, type Line } from '../lines/line';
import { checkSystem, fail } from './validate';
import { solveSystemByElimination } from './elimination';

export const TWO_LINES_LESSON = 'two-lines';

const num = (f: Fraction) => Number(parts(f).n) / Number(parts(f).d);
const text = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);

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

export type Method = 'substitution' | 'elimination';

export function solveSystem(p: Problem, method: Method = 'substitution'): Solution {
  if (method === 'elimination') return solveSystemByElimination(p);
  const checked = checkSystem(p);
  if (!Array.isArray(checked)) return checked;
  const eqs = checked;
  const [e1] = eqs;
  if (!p.equations) return fail('A system needs two equations.');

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
