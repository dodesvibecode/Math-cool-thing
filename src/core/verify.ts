import type { Problem } from './types';

const TOLERANCE = 1e-9;

/** Substitutes `value` for `variable` in the original problem and checks the relation holds. */
export function verifyAnswer(original: Problem, variable: string, value: number): boolean {
  return verifyScope(original, { [variable]: value });
}

/** Same check with a value for every variable, for problems with more than one letter. */
export function verifyScope(original: Problem, scope: Record<string, number>): boolean {
  if (original.kind === 'expression' || original.relation === undefined) return true;
  const left = original.sides[0].evaluate(scope) as number;
  const right = original.sides[1].evaluate(scope) as number;
  const diff = left - right;
  switch (original.relation) {
    case '=':
      return Math.abs(diff) <= TOLERANCE;
    case '<':
      return diff < -TOLERANCE;
    case '<=':
      return diff <= TOLERANCE;
    case '>':
      return diff > TOLERANCE;
    case '>=':
      return diff >= -TOLERANCE;
  }
}

/** True when two expressions give the same value at several sample points. */
export function sameValue(a: import('./types').MathNode, b: import('./types').MathNode, vars: string[]): boolean {
  const samples = [-3, -1, 0, 1, 2, 5];
  return samples.every((s, i) => {
    const scope: Record<string, number> = {};
    vars.forEach((v, j) => (scope[v] = s + j * (i + 1)));
    const x = a.evaluate(scope) as number;
    const y = b.evaluate(scope) as number;
    return Math.abs(x - y) <= TOLERANCE * Math.max(1, Math.abs(x), Math.abs(y));
  });
}
