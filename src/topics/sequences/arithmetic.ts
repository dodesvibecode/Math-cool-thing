import { create, all, fraction, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import { normalize } from '../../core/parse';
import type { PhraseResult } from '../../core/phrase';
import type { Solution, Step } from '../../core/types';

const LESSON = 'arithmetic-sequences';
const MAX_N = 100000;
const exact = create(all, { number: 'Fraction' });

const F = (s: string): Fraction | null => {
  try {
    return fraction(s as never);
  } catch {
    return null;
  }
};
const txt = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);
const isNeg = (f: Fraction) => parts(f).n < 0n;
const abs = (f: Fraction) => exact.abs(f) as Fraction;
const add = (a: Fraction, b: Fraction) => exact.add(a, b) as Fraction;
const sub = (a: Fraction, b: Fraction) => exact.subtract(a, b) as Fraction;
const mul = (a: Fraction, b: Fraction) => exact.multiply(a, b) as Fraction;
const eq = (a: Fraction, b: Fraction) => exact.equal(a, b) as boolean;
const N = (n: number) => fraction(n) as Fraction;
const ZERO = N(0);
const wrap = (f: Fraction) => (isNeg(f) ? `(${txt(f)})` : txt(f));

/** t_n written as d n + c with no leftover brackets, e.g. `4n - 1`. */
function simplified(a: Fraction, d: Fraction): string {
  const c = sub(a, d);
  let head = '';
  if (!eq(d, ZERO)) head = eq(d, N(1)) ? 'n' : eq(d, N(-1)) ? '-n' : `${txt(d)}n`;
  if (!head) return txt(c);
  if (eq(c, ZERO)) return head;
  return `${head} ${isNeg(c) ? '-' : '+'} ${txt(abs(c))}`;
}

const NUM = String.raw`-?(?:\d+\.?\d*|\.\d+)(?:/\d+)?`;
const QUERY = String.raw`(?:(?:the\s+)?(\d+)(?:st|nd|rd|th)\s+term|term\s+(\d+)|t\s*(\d+)|(?:sum|s)\s+(?:of\s+(?:the\s+)?first\s+)?(\d+)(?:\s+terms)?)`;

interface Query {
  term?: number;
  sum?: number;
}
function parseQuery(q: string | undefined): Query | { error: string } {
  if (!q) return {};
  const m = q.trim().match(new RegExp(`^${QUERY}$`));
  if (!m) return { error: 'Ask for a term or a sum like "term 20" or "sum 10".' };
  const n = Number(m[1] ?? m[2] ?? m[3] ?? m[4]);
  if (!(n >= 1) || n > MAX_N) return { error: `Pick a term number from 1 to ${MAX_N}.` };
  return m[4] !== undefined ? { sum: n } : { term: n };
}

function solve(a: Fraction, d: Fraction, given: Fraction[] | null, query: Query): Solution {
  const steps: Step[] = [];
  if (given) {
    const diffs = given.slice(1).map((x, i) => sub(x, given[i]));
    steps.push({
      ruleId: 'common-difference',
      ruleName: 'Find the common difference',
      reason: 'Subtract each term from the next one; an arithmetic sequence gives the same answer every time',
      before: given.map(txt).join(', '),
      after: diffs.map((x, i) => `${txt(given[i + 1])} - ${wrap(given[i])} = ${txt(x)}`).join(',  '),
      lessonId: LESSON,
    });
  }
  const general = simplified(a, d);
  steps.push({
    ruleId: 'general-term',
    ruleName: 'Write the general term',
    reason: 'Every term is the first term plus (n - 1) copies of the common difference: t_n = a + (n - 1)d',
    before: `t_n = ${txt(a)} + (n - 1)(${wrap(d)})`,
    after: `t_n = ${general}`,
    lessonId: LESSON,
  });
  const answers: string[] = [];
  let verified = true;
  if (query.term) {
    const n = query.term;
    const value = add(a, mul(N(n - 1), d));
    steps.push({
      ruleId: 'term-n',
      ruleName: `Find term ${n}`,
      reason: `Put n = ${n} into the general term`,
      before: `t_${n} = ${txt(a)} + (${n} - 1)(${wrap(d)})`,
      after: `t_${n} = ${txt(value)}`,
      lessonId: LESSON,
    });
    let walk = a;
    for (let i = 1; i < n; i++) walk = add(walk, d);
    verified = eq(walk, value);
    answers.push(`t_${n} = ${txt(value)}`);
  } else if (query.sum) {
    const n = query.sum;
    const last = add(a, mul(N(n - 1), d));
    const total = mul(mul(N(n), N(1)), mul(add(a, last), fraction('1/2') as Fraction));
    steps.push({
      ruleId: 'sum-n',
      ruleName: `Add the first ${n} terms`,
      reason: 'Average the first and last term, then multiply by how many terms there are: S_n = n/2 (2a + (n - 1)d)',
      before: `S_${n} = ${n}/2 (2(${txt(a)}) + (${n} - 1)(${wrap(d)}))`,
      after: `S_${n} = ${txt(total)}`,
      lessonId: LESSON,
    });
    let walk = a;
    let running = ZERO;
    for (let i = 0; i < n; i++) {
      running = add(running, walk);
      walk = add(walk, d);
    }
    verified = eq(running, total);
    answers.push(`S_${n} = ${txt(total)}`);
  } else {
    const next: Fraction[] = [];
    let last = given ? given[given.length - 1] : a;
    const start = given ? given.length : 1;
    for (let i = 0; i < 3; i++) {
      last = add(last, d);
      next.push(last);
    }
    steps.push({
      ruleId: 'next-terms',
      ruleName: 'Find the next terms',
      reason: `Keep adding the common difference ${wrap(d)}`,
      before: given ? given.map(txt).join(', ') : `t_1 = ${txt(a)}`,
      after: next.map((x, i) => `t_${start + i + 1} = ${txt(x)}`).join(',  '),
      lessonId: LESSON,
    });
    verified = next.every((x, i) => eq(x, add(a, mul(N(start + i), d))));
    answers.push(`t_n = ${general}`);
  }
  return { steps, answer: answers.join(', '), verified };
}

export function trySolveSequences(text: string): PhraseResult {
  const t = normalize(text).replace(/\s*(?:,\s*)?(?:\.\.\.|…)\s*(?=;|$)/, '');
  const prefix = String.raw`^(?:an?\s+)?arithmetic\s+(?:sequence|series|progression)\s*:?\s*`;

  const params = t.match(new RegExp(`(?:${prefix}|^)a\\s*=\\s*(${NUM})\\s*[,;]\\s*d\\s*=\\s*(${NUM})(?:\\s*[;,]\\s*(.+))?$`));
  if (params) {
    const a = F(params[1]);
    const d = F(params[2]);
    const q = parseQuery(params[3]);
    if (!a || !d) return { error: 'Use plain numbers for a and d.' };
    if ('error' in q) return q;
    return solve(a, d, null, q);
  }

  const list = t.match(new RegExp(`${prefix}(${NUM}(?:\\s*,\\s*${NUM})*)(?:\\s*;\\s*(.+))?$`));
  if (list) {
    const given = list[1].split(',').map((s) => F(s.trim()));
    if (given.some((x) => x === null)) return { error: 'Use plain numbers separated by commas.' };
    const terms = given as Fraction[];
    if (terms.length < 3) return { error: 'Give at least three terms so I can check for a common difference.' };
    const q = parseQuery(list[2]);
    if ('error' in q) return q;
    const diffs = terms.slice(1).map((x, i) => sub(x, terms[i]));
    if (!diffs.every((x) => eq(x, diffs[0]))) {
      const shown = diffs.map((x, i) => `${txt(terms[i + 1])} - ${wrap(terms[i])} = ${txt(x)}`).join(', ');
      return {
        steps: [
          {
            ruleId: 'common-difference',
            ruleName: 'Find the common difference',
            reason: 'Subtract each term from the next one; an arithmetic sequence gives the same answer every time',
            before: terms.map(txt).join(', '),
            after: shown,
            lessonId: LESSON,
          },
        ],
        answer: null,
        verified: true,
        message: 'The differences are not all equal, so this is not an arithmetic sequence.',
      };
    }
    return solve(terms[0], diffs[0], terms, q);
  }
  if (/^(?:an?\s+)?arithmetic\s/.test(t)) {
    return { error: 'Type the terms, like arithmetic sequence 3, 7, 11, 15, or the rule, like a = 3, d = 4; term 20.' };
  }
  return null;
}
