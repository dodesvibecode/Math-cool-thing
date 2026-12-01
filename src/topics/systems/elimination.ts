import { fraction, add, subtract, multiply, divide, isZero, type Fraction } from 'mathjs';
import { fractionToString, linearToString, parts } from '../../core/linear';
import { parseProblem } from '../../core/parse';
import type { Problem, Solution, Step } from '../../core/types';
import { verifyScope } from '../../core/verify';
import type { ExactLine } from '../lines/exact';
import { solveEquation } from '../linear-equations/rules';
import { checkSystem, fail } from './validate';

const LESSON = 'elimination';
const txt = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);
const mul = (p: Fraction, q: Fraction) => multiply(p, q) as Fraction;
const num = (f: Fraction) => Number(parts(f).n) / Number(parts(f).d);
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const abs = (n: bigint) => (n < 0n ? -n : n);

/** `2x + 3y = 12` for the line ax + by + c = 0. */
function eqText(l: ExactLine): string {
  const left = linearToString({ coef: { x: l.a, y: l.b }, const: fraction(0) }, ['x', 'y']);
  return `${left === '0' ? '0' : left} = ${txt(mul(l.c, fraction(-1)))}`;
}
const scaled = (l: ExactLine, k: Fraction): ExactLine => ({ a: mul(l.a, k), b: mul(l.b, k), c: mul(l.c, k) });

/** Whole-number multipliers (k1, k2) that make |k1*p1| equal |k2*p2|, as small as possible. */
function multipliers(p1: Fraction, p2: Fraction): [bigint, bigint] {
  const a = parts(p1);
  const b = parts(p2);
  const d = (a.d / gcd(a.d, b.d)) * b.d;
  const q1 = abs((a.n * d) / a.d);
  const q2 = abs((b.n * d) / b.d);
  const g = gcd(q1, q2);
  return [q2 / g, q1 / g];
}

const read = (answer: string | null, v: string): Fraction | null => {
  const m = answer?.match(new RegExp(`^${v} = (-?\\d+)(?:/(\\d+))?$`));
  return m ? (fraction(BigInt(m[1]), BigInt(m[2] ?? 1)) as Fraction) : null;
};

export function solveSystemByElimination(p: Problem): Solution {
  const checked = checkSystem(p);
  if (!Array.isArray(checked)) return checked;
  const [e1, e2] = checked;
  const stuck: Solution = { steps: [], answer: null, verified: false, message: "I couldn't finish solving this system." };
  const finish = (steps: Step[], x: Fraction, y: Fraction): Solution => {
    const scope = { x: num(x), y: num(y) };
    return {
      steps,
      answer: `x = ${txt(x)}, y = ${txt(y)}`,
      verified: p.equations!.every((e) => verifyScope(e, scope)),
    };
  };
  const solveOne = (text: string) => {
    const q = parseProblem(text);
    return 'error' in q ? null : solveEquation(q);
  };

  // Which letter can be cancelled? Prefer y; otherwise x.
  const v: 'x' | 'y' | null = !isZero(e1.b) && !isZero(e2.b) ? 'y' : !isZero(e1.a) && !isZero(e2.a) ? 'x' : null;
  if (v === null) {
    // One equation holds only x and the other only y: each is already one equation in one unknown.
    const [ex, ey] = isZero(e1.b) ? [e1, e2] : [e2, e1];
    const sx = solveOne(`${txt(ex.a)}x = ${txt(mul(ex.c, fraction(-1)))}`);
    const sy = solveOne(`${txt(ey.b)}y = ${txt(mul(ey.c, fraction(-1)))}`);
    const x = read(sx?.answer ?? null, 'x');
    const y = read(sy?.answer ?? null, 'y');
    return sx && sy && x && y ? finish([...sx.steps, ...sy.steps], x, y) : stuck;
  }

  const w = v === 'y' ? 'x' : 'y';
  const co = (l: ExactLine, k: 'x' | 'y') => (k === 'x' ? l.a : l.b);
  const [k1, k2] = multipliers(co(e1, v), co(e2, v));
  const steps: Step[] = [];
  let s1 = e1;
  let s2 = e2;
  const scale = (orig: ExactLine, k: bigint, which: string): ExactLine => {
    const out = scaled(orig, fraction(k.toString()));
    steps.push({
      ruleId: 'scale-equation',
      ruleName: 'Multiply the equation',
      reason: `Multiply both sides of the ${which} equation by ${k} so the ${v} terms are the same size`,
      before: eqText(orig),
      after: eqText(out),
      lessonId: LESSON,
    });
    return out;
  };
  if (k1 !== 1n) s1 = scale(e1, k1, 'first');
  if (k2 !== 1n) s2 = scale(e2, k2, 'second');

  const opposite = parts(co(s1, v)).n * parts(co(s2, v)).n < 0n;
  const combined: ExactLine = opposite
    ? { a: add(s1.a, s2.a) as Fraction, b: add(s1.b, s2.b) as Fraction, c: add(s1.c, s2.c) as Fraction }
    : { a: subtract(s1.a, s2.a) as Fraction, b: subtract(s1.b, s2.b) as Fraction, c: subtract(s1.c, s2.c) as Fraction };
  steps.push({
    ruleId: opposite ? 'add-equations' : 'subtract-equations',
    ruleName: opposite ? 'Add the equations' : 'Subtract the equations',
    reason: opposite
      ? `The ${v} terms are opposites, so adding the equations cancels ${v}`
      : `The ${v} terms are the same, so subtracting the second equation from the first cancels ${v}`,
    before: `${eqText(s1)}  and  ${eqText(s2)}`,
    after: eqText(combined),
    lessonId: LESSON,
  });

  const inner = solveOne(eqText(combined));
  const wVal = read(inner?.answer ?? null, w);
  if (!inner || !wVal) return { ...stuck, steps };
  steps.push(...inner.steps);

  // Put the value back into the first original equation to find the other letter.
  const rest = add(mul(co(e1, w), wVal), e1.c) as Fraction;
  const vVal = divide(mul(rest, fraction(-1)), co(e1, v)) as Fraction;
  steps.push({
    ruleId: 'back-substitute',
    ruleName: `Find ${v}`,
    reason: `Put ${w} = ${txt(wVal)} back into ${eqText(e1)} to find ${v}`,
    before: eqText(e1).replace(new RegExp(w, 'g'), `(${txt(wVal)})`),
    after: `${v} = ${txt(vVal)}`,
    lessonId: LESSON,
  });
  return v === 'y' ? finish(steps, wVal, vVal) : finish(steps, vVal, wVal);
}
