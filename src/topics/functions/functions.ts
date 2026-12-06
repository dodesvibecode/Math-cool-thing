import { create, all, fraction, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import { normalize } from '../../core/parse';
import type { PhraseResult } from '../../core/phrase';
import type { Solution, Step } from '../../core/types';

const NOTATION = 'function-notation';
const RELATIONS = 'functions-relations';

const exact = create(all, { number: 'Fraction' });
const approx = create(all);

const text = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);
const asFraction = (s: string): Fraction | null => {
  try {
    return fraction(s as never);
  } catch {
    return null;
  }
};
const NUMBER = /^-?(\d+\.?\d*|\.\d+)(\/\d+)?$/;

const fixBrackets = (s: string) => s.replace(/([a-z])\s*\(/g, '$1*(').replace(/\)\s*([a-z(])/g, ')*$1');

function evaluateCalls(t: string): PhraseResult {
  const m = t.match(/^([a-z])\(([a-z])\)\s*=\s*(.+?)\s*(?:[;,]\s*|\s+(?:find|evaluate)\s+)(\1\(.*)$/);
  if (!m) {
    if (/^[a-z]\([a-z]\)\s*=/.test(t)) return { error: 'Ask for a value too, like f(x) = 2x + 3; f(4).' };
    const other = t.match(/^([a-z])\(([a-z])\)\s*=\s*.+?\s*[;,]\s*([a-z])\(/);
    if (other) return { error: `Use the same letter as the function: ${other[1]}(...), not ${other[3]}(...).` };
    return null;
  }
  const [, fn, v, bodyRaw, tail] = m;
  const body = bodyRaw.trim();
  const calls = tail.split(/\s*(?:,|;|\band\b)\s*/).filter(Boolean);
  const steps: Step[] = [];
  const answers: string[] = [];
  let verified = true;
  for (const call of calls) {
    const c = call.match(/^([a-z])\((.+)\)$/);
    if (!c || c[1] !== fn) return { error: `Write each value like ${fn}(4), using the function's letter ${fn}.` };
    const argText = c[2].trim();
    if (!NUMBER.test(argText)) return { error: 'Use a number inside the brackets, like f(4), f(-2) or f(1/2).' };
    const arg = asFraction(argText);
    if (!arg) return { error: `I couldn't read ${argText} as a number.` };
    const shownArg = text(arg);
    const wrapped = parts(arg).n < 0n || parts(arg).d !== 1n ? `(${shownArg})` : `(${shownArg})`;
    const bare = parts(arg).n >= 0n && parts(arg).d === 1n;
    const spaced = body.replace(/(?<=[\w)])\s*([+-])\s*(?=[\w(.])/g, ' $1 ');
    const substituted = spaced.replace(new RegExp(`(?<![a-z])${v}(?![a-z])`, 'g'), bare ? `(${shownArg})` : wrapped);
    const label = `${fn}(${argText.startsWith('.') ? `0${argText}` : argText})`;
    steps.push({
      ruleId: 'substitute-value',
      ruleName: 'Substitute the input',
      reason: `Replace every ${v} with ${shownArg}`,
      before: `${fn}(${v}) = ${spaced}`,
      after: `${label} = ${substituted}`,
      lessonId: NOTATION,
    });
    let result: unknown;
    try {
      result = exact.evaluate(fixBrackets(body), { [v]: arg });
    } catch {
      return { steps, answer: null, verified: false, message: `${label} is undefined: the rule divides by zero or can't be worked out at ${shownArg}.` };
    }
    let out: string;
    if (result && typeof result === 'object' && 'n' in (result as object) && 'd' in (result as object)) {
      out = text(result as Fraction);
    } else if (typeof result === 'number' && Number.isFinite(result)) {
      out = `${Number(result.toFixed(4))}`;
    } else {
      return { steps, answer: null, verified: false, message: `${label} is undefined: the rule divides by zero or can't be worked out at ${shownArg}.` };
    }
    steps.push({ ruleId: 'evaluate-function', ruleName: 'Work out the arithmetic', reason: 'Follow the order of operations', before: `${label} = ${substituted}`, after: `${label} = ${out}`, lessonId: NOTATION });
    answers.push(`${label} = ${out}`);
    try {
      const check = approx.evaluate(fixBrackets(body), { [v]: Number(parts(arg).n) / Number(parts(arg).d) }) as number;
      const got = out.includes('/') ? Number(out.split('/')[0]) / Number(out.split('/')[1]) : Number(out);
      if (!(Math.abs(check - got) <= 1e-4 * Math.max(1, Math.abs(check)))) verified = false;
    } catch {
      verified = false;
    }
  }
  return { steps, answer: answers.join(', '), verified };
}

const POINT = /\(\s*(-?(?:\d+\.?\d*|\.\d+)(?:\/\d+)?)\s*,\s*(-?(?:\d+\.?\d*|\.\d+)(?:\/\d+)?)\s*\)/g;

const cmp = (a: Fraction, b: Fraction) => {
  const d = Number(parts(a).n) / Number(parts(a).d) - Number(parts(b).n) / Number(parts(b).d);
  return d < 0 ? -1 : d > 0 ? 1 : 0;
};

function relation(t: string): PhraseResult {
  const points = [...t.matchAll(POINT)];
  if (points.length < 2) return null;
  const rest = t.replace(POINT, '').replace(/[{}\s,?]/g, '').replace(/^(is|relation|function|set|domainandrangeof|determineif|checkif)+/, '').replace(/(isit)?afunction$/, '');
  if (rest !== '' && rest !== 'a') return null;
  const pairs: [Fraction, Fraction][] = [];
  for (const p of points) {
    const x = asFraction(p[1]);
    const y = asFraction(p[2]);
    if (!x || !y) return { error: `I couldn't read the point ${p[0]}.` };
    if (!pairs.some(([a, b]) => cmp(a, x) === 0 && cmp(b, y) === 0)) pairs.push([x, y]);
  }
  const uniq = (list: Fraction[]) => list.filter((f, i) => list.findIndex((g) => cmp(f, g) === 0) === i).sort(cmp);
  const dom = uniq(pairs.map((p) => p[0]));
  const ran = uniq(pairs.map((p) => p[1]));
  const set = (l: Fraction[]) => `{${l.map(text).join(', ')}}`;
  const clashes = dom
    .map((x) => ({ x, ys: uniq(pairs.filter((p) => cmp(p[0], x) === 0).map((p) => p[1])) }))
    .filter((c) => c.ys.length > 1);
  const isFn = clashes.length === 0;
  const detail = isFn
    ? 'yes: every input has exactly one output'
    : `no: ${clashes.map((c) => `x = ${text(c.x)} goes to ${c.ys.map(text).join(' and ')}`).join('; ')}`;
  const pairsText = `{${pairs.map(([x, y]) => `(${text(x)}, ${text(y)})`).join(', ')}}`;
  const steps: Step[] = [
    { ruleId: 'list-domain', ruleName: 'List the inputs (domain)', reason: 'The domain is the set of all first numbers (x-values)', before: pairsText, after: set(dom), lessonId: RELATIONS },
    { ruleId: 'list-range', ruleName: 'List the outputs (range)', reason: 'The range is the set of all second numbers (y-values)', before: pairsText, after: set(ran), lessonId: RELATIONS },
    { ruleId: 'check-function', ruleName: 'Check each input', reason: 'A relation is a function when every input goes to exactly one output', before: pairsText, after: detail, lessonId: RELATIONS },
  ];
  const sol: Solution = { steps, answer: isFn ? 'Yes, this is a function.' : 'No, this is not a function.', verified: true, message: `Domain ${set(dom)}, range ${set(ran)}.` };
  return sol;
}

export function trySolveFunctions(raw: string): PhraseResult {
  const t = normalize(raw);
  if (/^[a-z]\([a-z]\)\s*=/.test(t)) return evaluateCalls(t);
  if (t.includes('(') && /\d\s*,\s*-?[\d.]/.test(t)) return relation(t);
  return null;
}
