import { fraction, parse, divide, multiply, type Fraction } from 'mathjs';
import { formatNode } from '../../core/format';
import { parts } from '../../core/linear';
import type { MathNode, Solution, Step } from '../../core/types';
import { sameValue } from '../../core/verify';
import { canonical, monosToString, polyMul, polyToString, toPoly, type Mono, type Poly } from './poly';

const MULTIPLY_LESSON = 'multiplying-polynomials';
const COMBINE_LESSON = 'expressions-tiles';
const MAX_BRACKET_POWER = 6;

type Item = { chain: Poly[]; neg: boolean } | { raw: Mono[] };

interface N {
  type: string;
  fn?: string;
  value?: number | string;
  args?: MathNode[];
  content?: MathNode;
}
const n = (x: MathNode) => x as unknown as N;
const ONE = () => fraction(1);
const isNegative = (f: Fraction) => parts(f).n < 0n;
const neg = (f: Fraction) => multiply(f, fraction(-1)) as Fraction;

class Unsupported extends Error {}

/** Signed top-level terms of a sum. A bracketed sum is not split. */
function terms(node: MathNode, negate = false): { node: MathNode; neg: boolean }[] {
  const o = n(node);
  if (o.type === 'OperatorNode' && o.fn === 'add') return [...terms(o.args![0], negate), ...terms(o.args![1], negate)];
  if (o.type === 'OperatorNode' && o.fn === 'subtract') return [...terms(o.args![0], negate), ...terms(o.args![1], !negate)];
  if (o.type === 'OperatorNode' && o.fn === 'unaryMinus') return terms(o.args![0], !negate);
  if (o.type === 'OperatorNode' && o.fn === 'unaryPlus') return terms(o.args![0], negate);
  return [{ node, neg: negate }];
}

/** The factors of a product, with brackets raised to a power written out that many times. */
function factors(node: MathNode): { polys: Poly[]; negative: boolean } {
  const o = n(node);
  const whole = () => {
    const r = toPoly(node);
    if (!r) throw new Unsupported();
    return { polys: [r.poly], negative: false };
  };
  if (o.type === 'OperatorNode' && o.fn === 'multiply') {
    const a = factors(o.args![0]);
    const b = factors(o.args![1]);
    return { polys: [...a.polys, ...b.polys], negative: a.negative !== b.negative };
  }
  if (o.type === 'OperatorNode' && o.fn === 'unaryMinus') {
    const a = factors(o.args![0]);
    return { ...a, negative: !a.negative };
  }
  if (o.type === 'OperatorNode' && o.fn === 'divide') {
    const d = toPoly(o.args![1]);
    if (!d || d.poly.length !== 1 || d.poly[0].exp !== 0) throw new Unsupported();
    const a = factors(o.args![0]);
    return { ...a, polys: [...a.polys, [{ coef: divide(ONE(), d.poly[0].coef) as Fraction, exp: 0 }]] };
  }
  if (o.type === 'OperatorNode' && o.fn === 'pow') {
    const base = toPoly(o.args![0]);
    const e = n(o.args![1]);
    if (base && base.poly.length > 1 && e.type === 'ConstantNode' && typeof e.value === 'number' && Number.isInteger(e.value) && e.value >= 2) {
      if (e.value > MAX_BRACKET_POWER) throw new RangeError();
      return { polys: Array.from({ length: e.value }, () => base.poly), negative: false };
    }
    return whole();
  }
  return whole();
}

function buildItems(node: MathNode): Item[] {
  const items: Item[] = [];
  for (const t of terms(node)) {
    const f = factors(t.node);
    let negative = t.neg !== f.negative;
    let mono: Mono = { coef: ONE(), exp: 0 };
    const brackets: Poly[] = [];
    let zero = false;
    for (const p of f.polys) {
      if (p.length === 0) zero = true;
      else if (p.length === 1) mono = { coef: multiply(mono.coef, p[0].coef) as Fraction, exp: mono.exp + p[0].exp };
      else brackets.push(p);
    }
    if (zero) continue;
    if (isNegative(mono.coef)) {
      negative = !negative;
      mono = { ...mono, coef: neg(mono.coef) };
    }
    const hasMono = parts(mono.coef).n !== 1n || parts(mono.coef).d !== 1n || mono.exp > 0;
    const chain = hasMono ? [[mono], ...brackets] : brackets;
    if (chain.length === 0) chain.push([mono]);
    if (chain.length === 1) {
      items.push({ raw: chain[0].map((m) => ({ ...m, coef: negative ? neg(m.coef) : m.coef })) });
    } else items.push({ chain, neg: negative });
  }
  return items;
}

const factorText = (p: Poly, v: string) => (p.length === 1 ? polyToString(p, v) : `(${polyToString(p, v)})`);

function render(items: Item[], v: string): string {
  const pieces: { neg: boolean; text: string }[] = [];
  for (const it of items) {
    if ('raw' in it) {
      for (const m of it.raw) pieces.push({ neg: isNegative(m.coef), text: monosToString([{ ...m, coef: isNegative(m.coef) ? neg(m.coef) : m.coef }], v) });
    } else pieces.push({ neg: it.neg, text: it.chain.map((p) => factorText(p, v)).join('') });
  }
  if (pieces.length === 0) return '0';
  return pieces.map((p, i) => (i === 0 ? (p.neg ? '-' : '') : p.neg ? ' - ' : ' + ') + p.text).join('');
}

export function solveExpansion(node: MathNode, text: string): Solution {
  const whole = toPoly(node);
  const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });
  if (!whole) return fail('That is not a polynomial in one variable that I can expand.');
  const v = whole.variable;
  let items: Item[];
  try {
    items = buildItems(node);
  } catch (e) {
    if (e instanceof RangeError) return fail(`I can expand a bracket up to the ${MAX_BRACKET_POWER}th power.`);
    return fail('That is not a polynomial in one variable that I can expand.');
  }

  const steps: Step[] = [];
  let now = render(items, v);
  let shown = text;
  const push = (id: string, name: string, reason: string, lessonId: string) => {
    steps.push({ ruleId: id, ruleName: name, reason, before: shown, after: now, lessonId });
    shown = now;
  };

  for (;;) {
    const at = items.findIndex((it) => 'chain' in it);
    if (at < 0) break;
    const it = items[at] as { chain: Poly[]; neg: boolean };
    const [a, b, ...rest] = it.chain;
    const sign = it.neg ? fraction(-1) : ONE();
    let reason: string;
    if (rest.length > 0) {
      const merged = polyMul(a, b);
      items[at] = { chain: [merged, ...rest], neg: it.neg };
      reason = 'Multiply the first two factors and combine like terms';
    } else {
      const raw: Mono[] = [];
      for (const x of a) for (const y of b) raw.push({ coef: multiply(multiply(x.coef, y.coef), sign) as Fraction, exp: x.exp + y.exp });
      items[at] = { raw };
      reason = a.length === 1 || b.length === 1 ? 'Multiply the monomial by each term in the bracket' : 'Multiply each term in one bracket by each term in the other';
    }
    now = render(items, v);
    push('multiply-polynomials', 'Expand the brackets', reason, MULTIPLY_LESSON);
  }

  const total = canonical(items.flatMap((it) => ('raw' in it ? it.raw : [])));
  const answer = polyToString(total, v);
  const typedAsIs = steps.length === 0 && text.replace(/\s/g, '') === answer.replace(/\s/g, '');
  if (now !== answer || (steps.length === 0 && !typedAsIs)) {
    const count = items.reduce((k, it) => k + ('raw' in it ? it.raw.length : 1), 0);
    const onlyWording = now === answer;
    now = answer;
    push(
      'combine-like-terms',
      'Combine like terms',
      onlyWording
        ? 'Multiply out the powers and numbers to simplify'
        : count === total.length
          ? 'Write the terms in order, highest power first'
          : 'Add the like terms together',
      COMBINE_LESSON,
    );
  }
  return {
    steps,
    answer,
    verified: sameValue(node, parse(answer), [v]),
    message: steps.length === 0 ? 'Nothing to do: that is already as simple as it gets.' : undefined,
  };
}
