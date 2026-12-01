import { fraction, parse, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import type { MathNode, Solution, Step } from '../../core/types';
import { sameValue } from '../../core/verify';
import { canonical, degreeOf, monosToString, polyEquals, polyToString, toPoly, type Poly } from './poly';

const L_COMMON = 'factor-common';
const L_TRI = 'factor-trinomials';
const L_SQUARES = 'difference-of-squares';
const MAX_AC = 10_000_000_000n;

const abs = (n: bigint) => (n < 0n ? -n : n);
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? abs(a) : gcd(b, a % b));
const lcm = (a: bigint, b: bigint) => (a / gcd(a, b)) * b;
const F = (n: bigint) => fraction(n.toString());

function isqrt(n: bigint): bigint | null {
  if (n < 0n || n > 1_000_000_000_000_000n) return null;
  const r = BigInt(Math.round(Math.sqrt(Number(n))));
  return r * r === n ? r : null;
}

/** a*x + b as a polynomial. */
const linear = (a: bigint, b: bigint): Poly => canonical([{ coef: F(a), exp: 1 }, { coef: F(b), exp: 0 }]);

interface Factored {
  /** Signed constant part and power of the variable taken out front. */
  coef: Fraction;
  k: number;
  brackets: Poly[];
}

function prefixText(coef: Fraction, k: number, v: string): string {
  const { n, d } = parts(coef);
  if (k === 0) {
    if (n === 1n && d === 1n) return '';
    if (n === -1n && d === 1n) return '-';
    return d === 1n ? `${n}` : `(${fractionToString(n, d)})`;
  }
  if (d === 1n) return monosToString([{ coef, exp: k }], v);
  return `(${fractionToString(n, d)})${monosToString([{ coef: fraction(1), exp: k }], v)}`;
}

/** Brackets sorted by leading coefficient then constant, equal brackets written as a power. */
function bracketsText(bs: Poly[], v: string): string {
  const key = (p: Poly) => [parts(p[0].coef).n, parts(p[p.length - 1].coef).n] as const;
  const sorted = [...bs].sort((x, y) => {
    const [a1, a2] = [key(x), key(y)];
    return a1[0] !== a2[0] ? (a1[0] < a2[0] ? -1 : 1) : a1[1] !== a2[1] ? (a1[1] < a2[1] ? -1 : 1) : 0;
  });
  const out: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j < sorted.length && polyEquals(sorted[j], sorted[i])) j++;
    out.push(`(${polyToString(sorted[i], v)})${j - i > 1 ? `^${j - i}` : ''}`);
    i = j;
  }
  return out.join('');
}

const whole = (f: Factored, v: string) => prefixText(f.coef, f.k, v) + bracketsText(f.brackets, v);

export function solveFactoring(node: MathNode, text: string): Solution {
  const info = toPoly(node);
  const note = (message: string, answer: string | null = null): Solution => ({ steps: [], answer, verified: answer !== null, message });
  if (!info) return note('That is not a polynomial in one variable that I can factor.');
  const { poly: P, variable: v } = info;
  if (P.length === 0) return note('Zero has nothing to factor.');
  const original = polyToString(P, v);
  if (P.length === 1) return note('That is a single term, so there is nothing to factor.', original);

  // Whole-number version of the polynomial, and the common factor.
  const D = P.reduce((acc, m) => lcm(acc, parts(m.coef).d), 1n);
  const ints = P.map((m) => ({ exp: m.exp, c: (parts(m.coef).n * D) / parts(m.coef).d }));
  const g = ints.reduce((acc, m) => gcd(acc, m.c), 0n);
  const k = Math.min(...ints.map((m) => m.exp));
  const negLead = ints[0].c < 0n;
  const coef = fraction(((negLead ? -g : g)).toString()).div(fraction(D.toString())) as Fraction;
  const Q = new Map<number, bigint>();
  for (const m of ints) Q.set(m.exp - k, (negLead ? -m.c : m.c) / g);
  const qPoly = canonical([...Q.entries()].map(([exp, c]) => ({ coef: F(c), exp })));
  const qText = polyToString(qPoly, v);

  const steps: Step[] = [];
  let shown = text;
  const push = (id: string, name: string, reason: string, after: string, lessonId: string) => {
    steps.push({ ruleId: id, ruleName: name, reason, before: shown, after, lessonId });
    shown = after;
  };

  const trivial = parts(coef).n === 1n && parts(coef).d === 1n && k === 0;
  const front = prefixText(coef, k, v);
  const state: Factored = { coef, k, brackets: [] };
  const withQ = () => (trivial ? qText : `${front}(${qText})`);
  if (!trivial) {
    const bits = [
      parts(coef).n !== 1n && parts(coef).n !== -1n || parts(coef).d !== 1n ? 'the number' : null,
      k > 0 ? `${v}${k > 1 ? `^${k}` : ''}` : null,
      negLead ? 'a minus sign' : null,
    ].filter(Boolean);
    push('factor-common', 'Take out the common factor', `Every term has ${bits.join(' and ')} in common, so take it out front`, withQ(), L_COMMON);
  }

  const done = (brackets: Poly[], message?: string): Solution => {
    state.brackets = brackets;
    const answer = whole(state, v);
    let verified = false;
    try {
      verified = sameValue(node, parse(answer.replace(/\)\(/g, ')*(').replace(/([a-z0-9])\(/g, '$1*(').replace(/\)([a-z0-9])/g, ')*$1')), [v]);
    } catch {
      verified = false;
    }
    return { steps, answer, verified, message };
  };
  const stuck = (message: string): Solution => {
    const answer = trivial ? original : `${front}(${qText})`;
    let verified = trivial;
    if (!trivial) {
      try {
        verified = sameValue(node, parse(answer.replace(/\)\(/g, ')*(').replace(/([a-z0-9])\(/g, '$1*(')), [v]);
      } catch {
        verified = false;
      }
    }
    return { steps, answer, verified, message };
  };

  const deg = degreeOf(qPoly);
  if (deg === 1) return done([qPoly]);
  if (deg !== 2) return stuck('I can factor common factors and quadratics so far.');

  const a = Q.get(2)!;
  const b = Q.get(1) ?? 0n;
  const c = Q.get(0)!;
  const prime = () => stuck("This can't be factored using whole numbers (it is prime).");

  if (b === 0n) {
    const p = isqrt(a);
    const q = c < 0n ? isqrt(-c) : null;
    if (p === null || q === null) return prime();
    const bs = [linear(p, -q), linear(p, q)];
    push('difference-of-squares', 'Difference of squares', `${polyToString(canonical([{ coef: F(a), exp: 2 }]), v)} and ${-c} are both perfect squares, so a² - b² = (a - b)(a + b)`, trivial ? bracketsText(bs, v) : front + bracketsText(bs, v), L_SQUARES);
    return done(bs);
  }

  // ac method: find r and s with r*s = a*c and r + s = b.
  const ac = a * c;
  if (abs(ac) > MAX_AC) return stuck('Those numbers are too big for me to factor.');
  let pair: [bigint, bigint] | null = null;
  for (let d = 1n; d * d <= abs(ac) && !pair; d++) {
    if (abs(ac) % d !== 0n) continue;
    const e = abs(ac) / d;
    const cands: [bigint, bigint][] = ac > 0n ? [[d, e], [e, d], [-d, -e], [-e, -d]] : [[d, -e], [-d, e], [e, -d], [-e, d]];
    pair = cands.find(([r, s]) => r + s === b) ?? null;
  }
  if (!pair) return prime();
  const [r, s] = pair;
  const reason = `Find two numbers that multiply to ${a === 1n ? '' : 'a·c = '}${ac} and add to ${a === 1n ? '' : 'b = '}${b}: ${r} and ${s}`;

  const g1 = gcd(a, r);
  const B1 = linear(a / g1, r / g1);
  const g2 = (s * g1) / a;
  const bs = [linear(g1, g2), B1];
  const result = trivial ? bracketsText(bs, v) : front + bracketsText(bs, v);
  const before = withQ();
  if (a === 1n) {
    push('find-two-numbers', 'Find two numbers', reason, result, L_TRI);
    return done(bs);
  }
  push('find-two-numbers', 'Find two numbers', reason, before, L_TRI);
  const pre = trivial ? '' : `${front}(`;
  const post = trivial ? '' : ')';
  const split = monosToString([{ coef: F(a), exp: 2 }, { coef: F(r), exp: 1 }, { coef: F(s), exp: 1 }, { coef: F(c), exp: 0 }], v);
  push('split-middle-term', 'Split the middle term', `Write ${b}${v} as ${r}${v} + ${s}${v}`, `${pre}${split}${post}`, L_TRI);
  const bt = `(${polyToString(B1, v)})`;
  const num = (n: bigint) => (abs(n) === 1n ? '' : `${abs(n)}`);
  const grouped = `${num(g1)}${v}${bt} ${g2 < 0n ? '-' : '+'} ${num(g2)}${bt}`;
  push('group-and-factor', 'Factor each pair', `Take the common factor out of the first two terms and out of the last two terms: both leave ${bt}`, `${pre}${grouped}${post}`, L_TRI);
  push('common-bracket', 'Take out the common bracket', `Both parts contain ${bt}, so take it out front`, result, L_TRI);
  return done(bs);
}
