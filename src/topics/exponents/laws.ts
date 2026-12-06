import { fraction, multiply, divide, isZero, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import type { PhraseResult } from '../../core/phrase';
import type { MathNode, Step } from '../../core/types';
import { parsePolyText } from '../polynomials/poly';

const LAWS = 'exponent-laws';
const NEGATIVE = 'zero-negative-exponents';
const MAX_EXP = 1000;
const MAX_DIGITS = 40;

type E =
  | { t: 'num'; v: Fraction }
  | { t: 'var'; n: string }
  | { t: 'pow'; b: E; e: number }
  | { t: 'mul'; a: E[] }
  | { t: 'div'; a: E; b: E };

const num = (v: Fraction | number | string): E => ({ t: 'num', v: typeof v === 'object' ? v : fraction(v as never) });
const mulOf = (a: E[]): E => (a.length === 1 ? a[0] : { t: 'mul', a });
const factorsOf = (e: E): E[] => (e.t === 'mul' ? e.a : [e]);
const isNum = (e: E): e is { t: 'num'; v: Fraction } => e.t === 'num';
const nv = (f: Fraction) => parts(f);

class TooBig extends Error {}

// ---------- reading ----------
interface N {
  type: string;
  fn?: string;
  value?: number | string;
  name?: string;
  args?: MathNode[];
  content?: MathNode;
}

function intOf(e: E | null): number | null {
  if (!e || !isNum(e)) return null;
  const { n, d } = nv(e.v);
  if (d !== 1n || n > BigInt(MAX_EXP) || n < BigInt(-MAX_EXP)) return null;
  return Number(n);
}

function fromNode(node: MathNode): E | null {
  const o = node as unknown as N;
  switch (o.type) {
    case 'ConstantNode':
      return typeof o.value === 'number' ? num(o.value) : null;
    case 'SymbolNode':
      return o.name!.length === 1 ? { t: 'var', n: o.name! } : null;
    case 'ParenthesisNode':
      return fromNode(o.content!);
    case 'OperatorNode': {
      const args = (o.args ?? []).map(fromNode);
      if (args.some((a) => a === null)) return null;
      const [a, b] = args as E[];
      switch (o.fn) {
        case 'unaryPlus':
          return a;
        case 'unaryMinus':
          return isNum(a) ? num(multiply(a.v, fraction(-1)) as Fraction) : mulOf([num(-1), ...factorsOf(a)]);
        case 'multiply':
          return mulOf([...factorsOf(a), ...factorsOf(b)]);
        case 'divide':
          return { t: 'div', a, b };
        case 'pow': {
          const e = intOf(b);
          return e === null ? null : { t: 'pow', b: a, e };
        }
      }
      return null;
    }
  }
  return null;
}

// ---------- showing ----------
const wholeNum = (e: E) => isNum(e) && nv(e.v).d === 1n && nv(e.v).n >= 0n;
const numText = (f: Fraction) => fractionToString(nv(f).n, nv(f).d);
const isVarish = (e: E) => e.t === 'var' || (e.t === 'pow' && e.b.t === 'var');

function show(e: E): string {
  switch (e.t) {
    case 'num':
      return numText(e.v);
    case 'var':
      return e.n;
    case 'pow': {
      const base = e.b.t === 'var' || wholeNum(e.b) ? show(e.b) : `(${show(e.b)})`;
      return `${base}^${e.e}`;
    }
    case 'mul': {
      let out = '';
      e.a.forEach((f, i) => {
        if (i === 0 && isNum(f) && nv(f.v).n === -1n && nv(f.v).d === 1n && e.a.length > 1) {
          out += '-';
          return;
        }
        const prev = e.a[i - 1];
        const needBrackets = f.t === 'div' || (isNum(f) && i > 0 && !wholeNum(f)) || (f.t === 'num' && i > 0 && nv(f.v).n < 0n);
        const text = needBrackets ? `(${show(f)})` : show(f);
        const glue = i === 0 || (prev && isNum(prev) && wholeNum(prev) && isVarish(f)) || out.endsWith('-') ? '' : ' × ';
        out += glue + text;
      });
      return out;
    }
    case 'div': {
      const wrap = (x: E) => (x.t === 'mul' && x.a.length > 1) || x.t === 'div' ? `(${show(x)})` : show(x);
      return `${wrap(e.a)}/${wrap(e.b)}`;
    }
  }
}

// ---------- the value, worked out independently of the steps ----------
interface Mono {
  coef: Fraction;
  vars: Map<string, number>;
}

function powFrac(b: Fraction, n: number): Fraction | null {
  if (isZero(b) && n <= 0) return null;
  let out = fraction(1);
  const base = n < 0 ? (divide(fraction(1), b) as Fraction) : b;
  for (let i = 0; i < Math.abs(n); i++) {
    out = multiply(out, base) as Fraction;
    if (String(nv(out).n).length > MAX_DIGITS || String(nv(out).d).length > MAX_DIGITS) throw new TooBig();
  }
  return out;
}

function value(e: E): Mono | null {
  switch (e.t) {
    case 'num':
      return { coef: e.v, vars: new Map() };
    case 'var':
      return { coef: fraction(1), vars: new Map([[e.n, 1]]) };
    case 'pow': {
      const b = value(e.b);
      if (!b) return null;
      const coef = powFrac(b.coef, e.e);
      if (!coef) return null;
      const vars = new Map<string, number>();
      for (const [k, v] of b.vars) vars.set(k, v * e.e);
      return { coef, vars };
    }
    case 'mul': {
      let coef = fraction(1);
      const vars = new Map<string, number>();
      for (const f of e.a) {
        const m = value(f);
        if (!m) return null;
        coef = multiply(coef, m.coef) as Fraction;
        for (const [k, v] of m.vars) vars.set(k, (vars.get(k) ?? 0) + v);
      }
      return { coef, vars };
    }
    case 'div': {
      const a = value(e.a);
      const b = value(e.b);
      if (!a || !b || isZero(b.coef)) return null;
      const vars = new Map(a.vars);
      for (const [k, v] of b.vars) vars.set(k, (vars.get(k) ?? 0) - v);
      return { coef: divide(a.coef, b.coef) as Fraction, vars };
    }
  }
}

function monoText(m: Mono): string {
  if (isZero(m.coef)) return '0';
  const { n, d } = nv(m.coef);
  const neg = n < 0n;
  const abs = neg ? -n : n;
  const names = [...m.vars.keys()].sort();
  const side = (sign: 1 | -1) =>
    names
      .filter((k) => Math.sign(m.vars.get(k)!) === sign)
      .map((k) => {
        const e = Math.abs(m.vars.get(k)!);
        return e === 1 ? k : `${k}^${e}`;
      });
  const top = side(1);
  const bottom = side(-1);
  const numerator = (abs === 1n && top.length > 0 ? '' : `${abs}`) + top.join('');
  const denomParts = (d === 1n ? '' : `${d}`) + bottom.join('');
  let text: string;
  if (!denomParts) text = numerator;
  else {
    const needs = (d !== 1n && bottom.length > 0) || bottom.length > 1;
    text = `${numerator || '1'}/${needs ? `(${denomParts})` : denomParts}`;
  }
  return (neg ? '-' : '') + text;
}

// ---------- the rules ----------
interface Move {
  rule: string;
  name: string;
  reason: string;
  lesson: string;
  next: E;
}

const sameBase = (a: E, b: E): boolean =>
  (a.t === 'var' && b.t === 'var' && a.n === b.n) || (isNum(a) && isNum(b) && String(nv(a.v).n) === String(nv(b.v).n) && nv(a.v).d === nv(b.v).d);
const baseOf = (e: E): E | null => (e.t === 'pow' ? (e.b.t === 'var' || isNum(e.b) ? e.b : null) : e.t === 'var' || isNum(e) ? e : null);
const expOf = (e: E): number => (e.t === 'pow' ? e.e : 1);
const mk = (b: E, e: number): E => ({ t: 'pow', b, e });

function setAt(list: E[], i: number, replacement: E | null): E[] {
  const out = [...list];
  if (replacement) out[i] = replacement;
  else out.splice(i, 1);
  return out;
}

function ruleAt(e: E, negativePass: boolean): Move | null {
  if (!negativePass) {
    if (e.t === 'pow' && e.b.t === 'pow') {
      return { rule: 'power-of-power', name: 'Power of a power', reason: `Multiply the exponents: (a^m)^n = a^(m×n), so ${e.b.e} × ${e.e} = ${e.b.e * e.e}`, lesson: LAWS, next: mk(e.b.b, e.b.e * e.e) };
    }
    if (e.t === 'pow' && e.b.t === 'mul') {
      return { rule: 'power-of-product', name: 'Power of a product', reason: 'Raise every factor to the power: (ab)^n = a^n × b^n', lesson: LAWS, next: mulOf(e.b.a.map((f) => mk(f, e.e))) };
    }
    if (e.t === 'pow' && e.b.t === 'div') {
      const { a, b } = e.b;
      return {
        rule: 'power-of-quotient',
        name: 'Power of a quotient',
        reason: e.e >= 0 ? 'Raise the top and the bottom to the power: (a/b)^n = a^n/b^n' : 'A negative power flips the fraction: (a/b)^-n = (b/a)^n',
        lesson: LAWS,
        next: e.e >= 0 ? { t: 'div', a: mk(a, e.e), b: mk(b, e.e) } : { t: 'div', a: mk(b, -e.e), b: mk(a, -e.e) },
      };
    }
    if (e.t === 'mul') {
      for (let i = 0; i < e.a.length; i++) {
        for (let j = i + 1; j < e.a.length; j++) {
          const [x, y] = [e.a[i], e.a[j]];
          const bx = baseOf(x);
          const by = baseOf(y);
          if (!bx || !by || !sameBase(bx, by)) continue;
          if (!(x.t === 'pow' || y.t === 'pow' || x.t === 'var')) continue;
          const sum = expOf(x) + expOf(y);
          return {
            rule: 'product-law',
            name: 'Product law',
            reason: `Same base, so add the exponents: a^m × a^n = a^(m+n), so ${expOf(x)} + ${expOf(y)} = ${sum}`,
            lesson: LAWS,
            next: mulOf(setAt(setAt(e.a, i, mk(bx, sum)), j, null)),
          };
        }
      }
    }
    if (e.t === 'div') {
      const top = factorsOf(e.a);
      const bottom = factorsOf(e.b);
      for (let i = 0; i < top.length; i++) {
        for (let j = 0; j < bottom.length; j++) {
          const [x, y] = [top[i], bottom[j]];
          const bx = baseOf(x);
          const by = baseOf(y);
          if (!bx || !by || !sameBase(bx, by) || !(x.t === 'pow' || y.t === 'pow' || x.t === 'var')) continue;
          const diff = expOf(x) - expOf(y);
          const newTop = setAt(top, i, mk(bx, diff));
          const newBottom = setAt(bottom, j, null);
          return {
            rule: 'quotient-law',
            name: 'Quotient law',
            reason: `Same base, so subtract the exponents: a^m / a^n = a^(m-n), so ${expOf(x)} - ${expOf(y)} = ${diff}`,
            lesson: LAWS,
            next: newBottom.length === 0 ? mulOf(newTop) : { t: 'div', a: mulOf(newTop), b: mulOf(newBottom) },
          };
        }
      }
    }
    if (e.t === 'pow' && e.e === 0) {
      return { rule: 'zero-exponent', name: 'Zero exponent', reason: 'Anything (except 0) to the power 0 is 1', lesson: NEGATIVE, next: num(1) };
    }
    if (e.t === 'pow' && isNum(e.b) && e.e > 0) {
      const v = powFrac(e.b.v, e.e)!;
      return { rule: 'evaluate-power', name: 'Work out the power', reason: `${numText(e.b.v)}^${e.e} means ${numText(e.b.v)} multiplied by itself ${e.e} times`, lesson: LAWS, next: num(v) };
    }
    if (e.t === 'mul') {
      const idx = e.a.map((f, i) => (isNum(f) ? i : -1)).filter((i) => i >= 0);
      if (idx.length >= 2) {
        const [i, j] = idx;
        const p = multiply((e.a[i] as { v: Fraction }).v, (e.a[j] as { v: Fraction }).v) as Fraction;
        return { rule: 'multiply-numbers', name: 'Multiply the numbers', reason: `${numText((e.a[i] as { v: Fraction }).v)} × ${numText((e.a[j] as { v: Fraction }).v)} = ${numText(p)}`, lesson: LAWS, next: mulOf(setAt(setAt(e.a, i, num(p)), j, null)) };
      }
    }
    if (e.t === 'div') {
      const top = factorsOf(e.a);
      const bottom = factorsOf(e.b);
      const ti = top.findIndex(isNum);
      const bi = bottom.findIndex(isNum);
      if (ti >= 0 && bi >= 0) {
        const q = divide((top[ti] as { v: Fraction }).v, (bottom[bi] as { v: Fraction }).v) as Fraction;
        const newTop = nv(q).n === 1n && top.length > 1 ? top.filter((_, k) => k !== ti) : setAt(top, ti, num(nv(q).n.toString()));
        const newBottom = nv(q).d === 1n ? bottom.filter((_, k) => k !== bi) : setAt(bottom, bi, num(nv(q).d.toString()));
        const next = newBottom.length === 0 ? mulOf(newTop) : { t: 'div' as const, a: mulOf(newTop), b: mulOf(newBottom) };
        return { rule: 'divide-numbers', name: 'Divide the numbers', reason: `${numText((top[ti] as { v: Fraction }).v)} ÷ ${numText((bottom[bi] as { v: Fraction }).v)} = ${numText(q)}`, lesson: LAWS, next };
      }
    }
    return null;
  }
  // negative exponents last
  if (e.t === 'pow' && e.e < 0) {
    return { rule: 'negative-exponent', name: 'Negative exponent', reason: 'A negative exponent means "one over": a^-n = 1/a^n', lesson: NEGATIVE, next: { t: 'div', a: num(1), b: mk(e.b, -e.e) } };
  }
  if (e.t === 'div') {
    const top = factorsOf(e.a);
    const bottom = factorsOf(e.b);
    const ti = top.findIndex((f) => f.t === 'pow' && f.e < 0);
    const bi = bottom.findIndex((f) => f.t === 'pow' && f.e < 0);
    if (ti >= 0 || bi >= 0) {
      const flip = (f: E) => mk((f as { b: E }).b, -(f as { e: number }).e);
      const newTop = [...top];
      const newBottom = [...bottom];
      if (ti >= 0) {
        newBottom.push(flip(top[ti]));
        newTop.splice(ti, 1);
      } else {
        newTop.push(flip(bottom[bi]));
        newBottom.splice(bi, 1);
      }
      return {
        rule: 'negative-exponent',
        name: 'Negative exponent',
        reason: 'A negative exponent moves to the other side of the fraction bar and becomes positive: a^-n = 1/a^n',
        lesson: NEGATIVE,
        next: newBottom.length === 0 ? mulOf(newTop.length ? newTop : [num(1)]) : { t: 'div', a: mulOf(newTop.length ? newTop : [num(1)]), b: mulOf(newBottom) },
      };
    }
  }
  if (e.t === 'mul') {
    const k = e.a.findIndex((f) => f.t === 'pow' && f.e < 0);
    if (k >= 0) {
      const f = e.a[k] as { b: E; e: number };
      const rest = e.a.filter((_, i) => i !== k);
      return {
        rule: 'negative-exponent',
        name: 'Negative exponent',
        reason: 'A negative exponent means "one over": a^-n = 1/a^n',
        lesson: NEGATIVE,
        next: { t: 'div', a: mulOf(rest.length ? rest : [num(1)]), b: mk(f.b, -f.e) },
      };
    }
  }
  return null;
}

function replaceFirst(e: E, negativePass: boolean): { next: E; move: Move } | null {
  const here = ruleAt(e, negativePass);
  if (here) return { next: here.next, move: here };
  const kids: E[] = e.t === 'pow' ? [e.b] : e.t === 'mul' ? e.a : e.t === 'div' ? [e.a, e.b] : [];
  for (let i = 0; i < kids.length; i++) {
    const r = replaceFirst(kids[i], negativePass);
    if (!r) continue;
    if (e.t === 'pow') return { next: { ...e, b: r.next }, move: r.move };
    if (e.t === 'mul') return { next: mulOf(setAt(e.a, i, r.next)), move: r.move };
    if (e.t === 'div') return { next: i === 0 ? { ...e, a: r.next } : { ...e, b: r.next }, move: r.move };
  }
  return null;
}

const hasPow = (e: E): boolean => e.t === 'pow' || (e.t === 'mul' && e.a.some(hasPow)) || (e.t === 'div' && (hasPow(e.a) || hasPow(e.b)));
const hasVar = (e: E): boolean => e.t === 'var' || (e.t === 'pow' && hasVar(e.b)) || (e.t === 'mul' && e.a.some(hasVar)) || (e.t === 'div' && (hasVar(e.a) || hasVar(e.b)));
const hasVarDivisor = (e: E): boolean => (e.t === 'div' && hasVar(e.b)) || (e.t === 'mul' && e.a.some(hasVarDivisor)) || (e.t === 'pow' && hasVarDivisor(e.b)) || (e.t === 'div' && (hasVarDivisor(e.a) || hasVarDivisor(e.b)));

/** Numeric agreement of two expressions at a few points, skipping points where either is undefined. */
function agree(a: MathNode, b: MathNode, vars: string[]): boolean {
  let checked = 0;
  for (const s of [2, 3, -2, 5, 0.5, 7]) {
    const scope: Record<string, number> = {};
    vars.forEach((v, j) => (scope[v] = s + j * 1.5));
    let x: number;
    let y: number;
    try {
      x = a.evaluate(scope) as number;
      y = b.evaluate(scope) as number;
    } catch {
      continue;
    }
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    checked++;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
  }
  return checked > 0;
}

export function trySolveExponents(text: string): PhraseResult {
  if (/[=<>;,+]/.test(text)) return null;
  const node = parsePolyText(text);
  if (!node) return null;
  const tree = fromNode(node);
  if (!tree) return null;
  if (!hasPow(tree) && !hasVarDivisor(tree)) return null;

  let target: Mono | null;
  try {
    target = value(tree);
  } catch (err) {
    if (err instanceof TooBig) return { steps: [], answer: null, verified: false, message: 'That number is too big for me to write out.' };
    throw err;
  }
  if (!target) {
    return { steps: [], answer: null, verified: false, message: 'That is undefined (it divides by zero or is 0 to the power 0).' };
  }
  const answer = monoText(target);

  const steps: Step[] = [];
  let cur = tree;
  let shown = text.trim();
  try {
    for (let i = 0; i < 40; i++) {
      const r = replaceFirst(cur, false) ?? replaceFirst(cur, true);
      if (!r) break;
      cur = r.next;
      const after = show(cur);
      steps.push({ ruleId: r.move.rule, ruleName: r.move.name, reason: r.move.reason, before: shown, after, lessonId: r.move.lesson });
      shown = after;
    }
  } catch (err) {
    if (err instanceof TooBig) return { steps: [], answer: null, verified: false, message: 'That number is too big for me to write out.' };
    throw err;
  }
  if (shown.replace(/\s/g, '') !== answer.replace(/\s/g, '') && steps.length > 0) {
    steps.push({ ruleId: 'simplify', ruleName: 'Tidy up', reason: 'Write the result in its simplest form', before: shown, after: answer, lessonId: LAWS });
  }
  if (steps.length === 0) return { steps, answer, verified: true, message: 'Nothing to do: that is already as simple as it gets.' };

  let verified = false;
  try {
    const vars = [...new Set((text.match(/[a-z]/gi) ?? []).map((c) => c.toLowerCase()))];
    verified = agree(node, parsePolyText(answer.replace(/([a-z])(?=[a-z])/g, '$1*'))!, vars);
  } catch {
    verified = false;
  }
  return { steps, answer, verified };
}
