import { normalize } from '../../core/parse';
import type { PhraseResult } from '../../core/phrase';
import type { Solution, Step } from '../../core/types';

const RATIOS = 'right-triangle-ratios';
const SOLVE = 'solve-right-triangles';
const DEG = Math.PI / 180;

const trim = (x: number, dp: number) => String(Number(x.toFixed(dp)));
const len = (x: number) => trim(x, 2);
const ang = (x: number) => `${trim(x, 2)}°`;
const NUM = String.raw`(?:\d+\.?\d*|\.\d+)`;

/** Exact values for the special angles, with the number they stand for. */
const SPECIAL: Record<string, Record<number, { text: string; value: number } | null>> = {
  sin: { 0: { text: '0', value: 0 }, 30: { text: '1/2', value: 0.5 }, 45: { text: '√2/2', value: Math.SQRT1_2 }, 60: { text: '√3/2', value: Math.sqrt(3) / 2 }, 90: { text: '1', value: 1 } },
  cos: { 0: { text: '1', value: 1 }, 30: { text: '√3/2', value: Math.sqrt(3) / 2 }, 45: { text: '√2/2', value: Math.SQRT1_2 }, 60: { text: '1/2', value: 0.5 }, 90: { text: '0', value: 0 } },
  tan: { 0: { text: '0', value: 0 }, 30: { text: '√3/3', value: Math.sqrt(3) / 3 }, 45: { text: '1', value: 1 }, 60: { text: '√3', value: Math.sqrt(3) }, 90: null },
};
const FN: Record<string, (r: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };

function singleRatio(fn: string, a: number): PhraseResult {
  if (a < 0 || a > 90) return { error: 'These ratios are for acute angles in a right triangle: use 0° to 90°.' };
  const exact = SPECIAL[fn][a];
  if (exact === null) {
    return { steps: [], answer: null, verified: true, message: 'tan 90° is undefined: the adjacent side shrinks to zero, so you would divide by zero.' };
  }
  const value = FN[fn](a * DEG);
  const steps: Step[] = [];
  let answer: string;
  let ok: boolean;
  if (exact) {
    steps.push({
      ruleId: 'special-angle',
      ruleName: 'Use the special triangle',
      reason: `${a}° comes from a special triangle (${a === 45 ? '45-45-90' : '30-60-90'}), so ${fn} ${a}° has an exact value`,
      before: `${fn} ${a}°`,
      after: `${exact.text} ≈ ${trim(value, 4)}`,
      lessonId: RATIOS,
    });
    answer = `${fn} ${a}° = ${exact.text}`;
    ok = Math.abs(exact.value - value) < 1e-9;
  } else {
    steps.push({
      ruleId: 'calculator-ratio',
      ruleName: 'Use a calculator in degree mode',
      reason: `Make sure the calculator is in degrees, then enter ${fn} ${a}`,
      before: `${fn} ${a}°`,
      after: `≈ ${trim(value, 4)}`,
      lessonId: RATIOS,
    });
    answer = `${fn} ${a}° ≈ ${trim(value, 4)}`;
    ok = Number.isFinite(value);
  }
  return { steps, answer, verified: ok };
}

interface Known {
  opp?: number;
  adj?: number;
  hyp?: number;
  angle?: number;
}

function solveTriangle(k: Known): PhraseResult {
  const steps: Step[] = [];
  let { opp, adj, hyp } = k;
  let A = k.angle;
  const given = [opp, adj, hyp].filter((x) => x !== undefined).length;

  if (A !== undefined) {
    if (!(A > 0 && A < 90)) return { error: 'The angle must be between 0° and 90° in a right triangle.' };
    if (given !== 1) return { error: 'With an angle, give exactly one side: opposite, adjacent or hypotenuse.' };
    const rad = A * DEG;
    const B = 90 - A;
    steps.push({
      ruleId: 'other-angle',
      ruleName: 'Find the other acute angle',
      reason: 'The angles of a triangle add to 180° and one is 90°, so the two acute angles add to 90°',
      before: `B = 90° - ${ang(A)}`,
      after: `B = ${ang(B)}`,
      lessonId: SOLVE,
    });
    const a = ang(A);
    const side = (name: string, ratio: 'sin' | 'cos' | 'tan', num: string, den: string, expr: string, value: number, word: string) =>
      steps.push({
        ruleId: 'solve-side',
        ruleName: `Use ${ratio === 'sin' ? 'sine' : ratio === 'cos' ? 'cosine' : 'tangent'} to find a side`,
        reason: `${ratio === 'sin' ? 'SOH' : ratio === 'cos' ? 'CAH' : 'TOA'}: ${ratio} A = ${word}`,
        before: `${ratio} ${a} = ${num}/${den}`,
        after: `${name} = ${expr} ≈ ${len(value)}`,
        lessonId: SOLVE,
      });
    if (hyp !== undefined) {
      opp = hyp * Math.sin(rad);
      adj = hyp * Math.cos(rad);
      side('opposite', 'sin', 'opposite', len(hyp), `${len(hyp)} sin ${a}`, opp, 'opposite / hypotenuse');
      side('adjacent', 'cos', 'adjacent', len(hyp), `${len(hyp)} cos ${a}`, adj, 'adjacent / hypotenuse');
    } else if (opp !== undefined) {
      hyp = opp / Math.sin(rad);
      adj = opp / Math.tan(rad);
      side('hypotenuse', 'sin', len(opp), 'hypotenuse', `${len(opp)} / sin ${a}`, hyp, 'opposite / hypotenuse');
      side('adjacent', 'tan', len(opp), 'adjacent', `${len(opp)} / tan ${a}`, adj, 'opposite / adjacent');
    } else {
      hyp = adj! / Math.cos(rad);
      opp = adj! * Math.tan(rad);
      side('hypotenuse', 'cos', len(adj!), 'hypotenuse', `${len(adj!)} / cos ${a}`, hyp, 'adjacent / hypotenuse');
      side('opposite', 'tan', 'opposite', len(adj!), `${len(adj!)} tan ${a}`, opp, 'opposite / adjacent');
    }
  } else {
    if (given !== 2) return { error: 'Give two sides, or one side and an angle, like right triangle opposite 3 adjacent 4.' };
    if (opp !== undefined && adj !== undefined) {
      hyp = Math.hypot(opp, adj);
      const sq = opp * opp + adj * adj;
      steps.push({
        ruleId: 'pythagorean',
        ruleName: 'Use the Pythagorean theorem',
        reason: 'In a right triangle, leg² + leg² = hypotenuse²',
        before: `c² = ${len(opp)}² + ${len(adj)}²`,
        after: `c = √${len(sq)} ≈ ${len(hyp)}`,
        lessonId: SOLVE,
      });
    } else {
      const leg = (opp ?? adj)!;
      if (hyp! <= leg) return { error: 'The hypotenuse is the longest side, so it must be bigger than the other side.' };
      const other = Math.sqrt(hyp! * hyp! - leg * leg);
      steps.push({
        ruleId: 'pythagorean',
        ruleName: 'Use the Pythagorean theorem',
        reason: 'In a right triangle, leg² + leg² = hypotenuse², so the missing leg² = hypotenuse² - leg²',
        before: `b² = ${len(hyp!)}² - ${len(leg)}²`,
        after: `b = √${len(hyp! * hyp! - leg * leg)} ≈ ${len(other)}`,
        lessonId: SOLVE,
      });
      if (opp === undefined) opp = other;
      else adj = other;
    }
    const [fn, num, den, expr] =
      opp !== undefined && adj !== undefined && k.hyp === undefined
        ? (['tan', opp, adj, `tan⁻¹(${len(opp)}/${len(adj)})`] as const)
        : k.opp !== undefined
          ? (['sin', opp, hyp!, `sin⁻¹(${len(opp)}/${len(hyp!)})`] as const)
          : (['cos', adj!, hyp!, `cos⁻¹(${len(adj!)}/${len(hyp!)})`] as const);
    A = Math.atan2(opp!, adj!) / DEG;
    steps.push({
      ruleId: 'inverse-trig',
      ruleName: 'Find the angle with an inverse ratio',
      reason: `${fn} A = ${fn === 'tan' ? 'opposite / adjacent' : fn === 'sin' ? 'opposite / hypotenuse' : 'adjacent / hypotenuse'}, so undo it with ${fn}⁻¹ (calculator in degree mode)`,
      before: `${fn} A = ${len(num)}/${len(den)}`,
      after: `A = ${expr} ≈ ${ang(A)}`,
      lessonId: SOLVE,
    });
    steps.push({
      ruleId: 'other-angle',
      ruleName: 'Find the other acute angle',
      reason: 'The two acute angles add to 90°',
      before: `B = 90° - ${ang(A)}`,
      after: `B = ${ang(90 - A)}`,
      lessonId: SOLVE,
    });
  }
  const o = opp!;
  const ad = adj!;
  const h = hyp!;
  const angleA = A!;
  steps.push({
    ruleId: 'write-ratios',
    ruleName: 'Write the three ratios',
    reason: 'SOH-CAH-TOA: sine is opposite/hypotenuse, cosine is adjacent/hypotenuse, tangent is opposite/adjacent',
    before: `sin A = opp/hyp,  cos A = adj/hyp,  tan A = opp/adj`,
    after: `sin A = ${len(o)}/${len(h)} ≈ ${trim(o / h, 4)},  cos A = ${len(ad)}/${len(h)} ≈ ${trim(ad / h, 4)},  tan A = ${len(o)}/${len(ad)} ≈ ${trim(o / ad, 4)}`,
    lessonId: RATIOS,
  });
  const answer = `opposite ${len(o)}, adjacent ${len(ad)}, hypotenuse ${len(h)}, A = ${ang(angleA)}, B = ${ang(90 - angleA)}`;
  const close = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  const verified =
    close(o * o + ad * ad, h * h) &&
    close(Math.sin(angleA * DEG), o / h) &&
    close(Math.cos(angleA * DEG), ad / h) &&
    close(Math.tan(angleA * DEG), o / ad) &&
    o > 0 && ad > 0;
  const sol: Solution = { steps, answer, verified, message: 'A is the angle opposite the "opposite" side; B is the other acute angle. Lengths are rounded to 2 decimals.' };
  return sol;
}

const WORD: Record<string, keyof Known> = { opposite: 'opp', opp: 'opp', adjacent: 'adj', adj: 'adj', hypotenuse: 'hyp', hyp: 'hyp', angle: 'angle' };

export function trySolveTrig(text: string): PhraseResult {
  const t = normalize(text).replace(/°/g, ' ').replace(/\bdegrees?\b/g, ' ').replace(/\s+/g, ' ').trim();
  const single = t.match(new RegExp(`^(sin|cos|tan)(?:e|ine|gent)?\\s*\\(?\\s*(${NUM})\\s*\\)?$`));
  if (single) return singleRatio(single[1], Number(single[2]));

  const body = t.replace(/^(?:a\s+)?(?:right[- ]?(?:angled\s+)?)?triangle\s*:?\s*/, '');
  const hasTriangle = body !== t;
  const pair = new RegExp(`(opposite|opp|adjacent|adj|hypotenuse|hyp|angle)\\s*=?\\s*(${NUM})`, 'g');
  const found = [...body.matchAll(pair)];
  if (found.length === 0) return hasTriangle ? { error: 'Give two sides, or one side and an angle, like right triangle opposite 3 adjacent 4.' } : null;
  const leftover = body.replace(pair, '').replace(/[\s,;]|\band\b|\bwith\b/g, '');
  if (leftover) return hasTriangle ? { error: 'I only understand opposite, adjacent, hypotenuse and angle, each followed by a number.' } : null;
  const known: Known = {};
  for (const m of found) {
    const key = WORD[m[1]];
    if (known[key] !== undefined) return { error: `You gave ${m[1]} twice.` };
    const v = Number(m[2]);
    if (!(v > 0)) return { error: 'Sides and angles must be bigger than zero.' };
    known[key] = v;
  }
  if (!hasTriangle && found.length < 2) return null;
  return solveTriangle(known);
}
