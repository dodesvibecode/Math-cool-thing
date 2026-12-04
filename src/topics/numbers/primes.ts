import { normalize } from '../../core/parse';
import type { PhraseResult } from '../../core/phrase';
import type { Solution, Step } from '../../core/types';

const LESSON = 'prime-factorization';
const MAX = 1_000_000_000_000;

/** Prime factors in order, smallest first. */
function primeFactors(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p += p === 2 ? 1 : 2) {
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  }
  if (m > 1) out.push(m);
  return out;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const powers = (fs: number[]): [number, number][] => {
  const out: [number, number][] = [];
  for (const f of fs) {
    const last = out[out.length - 1];
    if (last && last[0] === f) last[1]++;
    else out.push([f, 1]);
  }
  return out;
};
const powText = (ps: [number, number][]) => ps.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ');

function factorSteps(n: number): { steps: Step[]; fs: number[] } {
  const fs = primeFactors(n);
  const steps: Step[] = [];
  let shown = `${n}`;
  for (let i = 0; i < fs.length - 1; i++) {
    const rest = fs.slice(i).reduce((a, b) => a * b, 1);
    const after = `${fs.slice(0, i + 1).join(' × ')} × ${rest / fs[i]}`;
    steps.push({
      ruleId: 'divide-by-prime',
      ruleName: 'Divide by a prime',
      reason: `The smallest prime that divides ${rest} is ${fs[i]}`,
      before: shown,
      after,
      lessonId: LESSON,
    });
    shown = after;
  }
  return { steps, fs };
}

function solveFactorization(n: number): Solution {
  const { steps, fs } = factorSteps(n);
  if (fs.length === 1) {
    return { steps: [], answer: `${n}`, verified: true, message: `${n} is prime: nothing divides it except 1 and itself.` };
  }
  const ps = powers(fs);
  const answer = powText(ps);
  if (ps.some(([, e]) => e > 1)) {
    steps.push({
      ruleId: 'write-powers',
      ruleName: 'Write repeated primes as powers',
      reason: 'Count how many times each prime appears and write it as a power',
      before: fs.join(' × '),
      after: answer,
      lessonId: LESSON,
    });
  }
  return { steps, answer, verified: fs.reduce((a, b) => a * b, 1) === n && fs.every((p) => primeFactors(p).length === 1) };
}

function solvePair(kind: 'gcf' | 'lcm', a: number, b: number): Solution {
  const fa = primeFactors(a);
  const fb = primeFactors(b);
  const pa = powers(fa);
  const pb = powers(fb);
  const steps: Step[] = [a, b].map((n, i) => ({
    ruleId: 'prime-factors',
    ruleName: 'Find the prime factors',
    reason: `Write ${n} as a product of primes`,
    before: `${n}`,
    after: n === 1 ? '1' : powText(i === 0 ? pa : pb),
    lessonId: LESSON,
  }));
  const primes = [...new Set([...pa.map((x) => x[0]), ...pb.map((x) => x[0])])].sort((x, y) => x - y);
  const exp = (ps: [number, number][], p: number) => ps.find((x) => x[0] === p)?.[1] ?? 0;
  const chosen: [number, number][] = [];
  for (const p of primes) {
    const e = kind === 'gcf' ? Math.min(exp(pa, p), exp(pb, p)) : Math.max(exp(pa, p), exp(pb, p));
    if (e > 0) chosen.push([p, e]);
  }
  const value = chosen.reduce((acc, [p, e]) => acc * p ** e, 1);
  steps.push({
    ruleId: kind === 'gcf' ? 'take-common-primes' : 'take-all-primes',
    ruleName: kind === 'gcf' ? 'Take the primes they share' : 'Take every prime at its highest power',
    reason: kind === 'gcf' ? 'For each prime in both numbers, keep the smaller power' : 'For each prime in either number, keep the larger power',
    before: `${powText(pa) || '1'}  and  ${powText(pb) || '1'}`,
    after: chosen.length ? `${powText(chosen)} = ${value}` : '1',
    lessonId: LESSON,
  });
  const g = gcd(a, b);
  const ok = kind === 'gcf' ? value === g : value === (a / g) * b;
  return { steps, answer: `${value}`, verified: ok };
}

export function trySolveNumbers(text: string): PhraseResult {
  const t = normalize(text);
  const f = t.match(/^(?:prime factori[sz]ation of|prime factors of|prime factori[sz]e|factor)\s+(\d+)$/);
  if (f) {
    const n = Number(f[1]);
    if (n < 2) return n === 1 ? { steps: [], answer: '1', verified: true, message: '1 has no prime factors.' } : null;
    if (n > MAX) return { error: 'That number is too big for me. Try one below a trillion.' };
    return solveFactorization(n);
  }
  const g = t.match(/^(gcf|gcd|hcf|greatest common (?:factor|divisor)|lcm|least common multiple) of (\d+)(?:\s*,\s*|\s+and\s+)(\d+)$/);
  if (g) {
    const [a, b] = [Number(g[2]), Number(g[3])];
    if (a < 1 || b < 1) return { error: 'Use whole numbers bigger than zero.' };
    if (a > MAX || b > MAX) return { error: 'Those numbers are too big for me. Try ones below a trillion.' };
    return solvePair(/^(gcf|gcd|hcf|greatest)/.test(g[1]) ? 'gcf' : 'lcm', a, b);
  }
  return null;
}
