import type { Problem } from './types';

const TOLERANCE = 1e-9;

/** Substitutes `value` for `variable` in the original problem and checks the relation holds. */
export function verifyAnswer(original: Problem, variable: string, value: number): boolean {
  if (original.kind === 'expression' || original.relation === undefined) return true;
  const scope = { [variable]: value };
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
