import { fraction, isZero, add, subtract, multiply, divide, type Fraction } from 'mathjs';
import { combineLinear, fractionToString, linearToString, parts, toLinear } from '../../core/linear';
import type { Problem } from '../../core/types';
import { coefOf } from '../linear-equations/rules';

export interface Pt {
  x: Fraction;
  y: Fraction;
}

/** The line a*x + b*y + c = 0, with exact fractions. a and b are never both zero. */
export interface ExactLine {
  a: Fraction;
  b: Fraction;
  c: Fraction;
}

export interface Forms {
  slopeIntercept: string | null;
  pointSlope: string | null;
  general: string;
}

const ZERO = () => fraction(0);
const mul = (p: Fraction, q: Fraction) => multiply(p, q) as Fraction;
const neg = (p: Fraction) => mul(p, fraction(-1));

/** a*x + b*y + c = 0 for an equation in x and y, or null if it isn't one. */
export function standardForm(e: Problem): ExactLine | null {
  if (e.kind !== 'equation') return null;
  const l = toLinear(e.sides[0]);
  const r = toLinear(e.sides[1]);
  if (!l || !r) return null;
  const t = combineLinear(l, r, subtract);
  return { a: coefOf(t, 'x'), b: coefOf(t, 'y'), c: t.const };
}

export function lineFromProblem(p: Problem | { error: string }): ExactLine | { error: string } {
  if ('error' in p) return p;
  if (p.kind !== 'equation') return { error: 'A line needs an equation, like y = 2x + 1.' };
  if (p.variables.some((v) => v !== 'x' && v !== 'y')) return { error: 'Lines use the letters x and y.' };
  const s = standardForm(p);
  if (!s) return { error: "I can't work with that: dividing by zero isn't allowed." };
  if (isZero(s.a) && isZero(s.b)) return { error: 'That does not describe a line. It needs an x or a y in it.' };
  return s;
}

/** Slope, or null for a vertical line. */
export function slopeOf(l: ExactLine): Fraction | null {
  return isZero(l.b) ? null : (divide(neg(l.a), l.b) as Fraction);
}

export function lineThrough(p1: Pt, p2: Pt): ExactLine | { error: string } {
  if (isZero(subtract(p1.x, p2.x) as Fraction) && isZero(subtract(p1.y, p2.y) as Fraction)) {
    return { error: 'I need two different points to draw a line.' };
  }
  const a = subtract(p2.y, p1.y) as Fraction;
  const b = subtract(p1.x, p2.x) as Fraction;
  return { a, b, c: neg(add(mul(a, p1.x), mul(b, p1.y)) as Fraction) };
}

const through = (a: Fraction, b: Fraction, p: Pt): ExactLine => ({
  a,
  b,
  c: neg(add(mul(a, p.x), mul(b, p.y)) as Fraction),
});

export const parallelThrough = (l: ExactLine, p: Pt): ExactLine => through(l.a, l.b, p);
/** The normal of the new line is (b, -a), so it is at right angles to the old one. */
export const perpendicularThrough = (l: ExactLine, p: Pt): ExactLine => through(l.b, neg(l.a), p);

export const onLine = (l: ExactLine, p: Pt): boolean =>
  isZero(add(add(mul(l.a, p.x), mul(l.b, p.y)), l.c) as Fraction);

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));

function general(l: ExactLine): string {
  const ps = [l.a, l.b, l.c].map(parts);
  const lcm = ps.reduce((acc, p) => (acc / gcd(acc, p.d)) * p.d, 1n);
  let ints = ps.map((p) => (p.n * lcm) / p.d);
  const g = ints.reduce((acc, n) => gcd(acc, n), 0n);
  ints = ints.map((n) => n / g);
  const lead = ints[0] !== 0n ? ints[0] : ints[1];
  if (lead < 0n) ints = ints.map((n) => -n);
  const f = (n: bigint) => fraction(n.toString());
  return `${linearToString({ coef: { x: f(ints[0]), y: f(ints[1]) }, const: f(ints[2]) }, ['x', 'y'])} = 0`;
}

const absText = (f: Fraction): string => {
  const { n, d } = parts(f);
  return fractionToString(n < 0n ? -n : n, d);
};
const isNeg = (f: Fraction) => parts(f).n < 0n;
/** `x - 3`, `y + 2`, or just `x` when the shift is zero. */
const shifted = (v: string, k: Fraction): string => (isZero(k) ? v : `${v} ${isNeg(k) ? '+' : '-'} ${absText(k)}`);

function pointSlope(m: Fraction, p: Pt): string {
  const left = shifted('y', p.y);
  if (isZero(m)) return `${left} = 0`;
  const { n, d } = parts(m);
  const bare = isZero(p.x);
  const xs = shifted('x', p.x);
  let right: string;
  if (n === 1n && d === 1n) right = xs;
  else if (n === -1n && d === 1n) right = bare ? '-x' : `-(${xs})`;
  else {
    const coef = d === 1n ? `${n}` : `(${n}/${d})`;
    right = bare ? `${coef}x` : `${coef}(${xs})`;
  }
  return `${left} = ${right}`;
}

/** The three common ways to write a line. Point-slope goes through `through`, or (0, b) if none is given. */
export function formsOf(l: ExactLine, via?: Pt): Forms {
  const m = slopeOf(l);
  if (m === null) return { slopeIntercept: null, pointSlope: null, general: general(l) };
  const b = divide(neg(l.c), l.b) as Fraction;
  const si = `y = ${linearToString({ coef: { x: m }, const: b }, ['x'])}`;
  return { slopeIntercept: si, pointSlope: pointSlope(m, via ?? { x: ZERO(), y: b }), general: general(l) };
}
