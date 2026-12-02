import { isZero, subtract, multiply, type Fraction } from 'mathjs';
import type { Problem, Solution } from '../../core/types';
import { describeLine } from '../lines/line';
import { standardForm, type ExactLine } from '../lines/exact';

export const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });

/**
 * Checks that a problem is two lines that cross at exactly one point.
 * Returns their exact forms, or a ready-made Solution explaining why not.
 */
export function checkSystem(p: Problem): [ExactLine, ExactLine] | Solution {
  if (p.kind !== 'system' || !p.equations || p.equations.length !== 2) {
    return fail('A system needs two equations, like y = 2x + 1; y = -x + 4.');
  }
  const bad = p.equations.map((e) => describeLine(e)).find((l) => 'error' in l) as { error: string } | undefined;
  if (bad) return fail(`Each equation needs to be a line in x and y. ${bad.error}`);
  const [e1, e2] = p.equations.map((e) => standardForm(e)!);
  const det = subtract(multiply(e1.a, e2.b), multiply(e2.a, e1.b)) as Fraction;
  if (isZero(det)) {
    const sameLine =
      isZero(subtract(multiply(e1.a, e2.c), multiply(e2.a, e1.c)) as Fraction) &&
      isZero(subtract(multiply(e1.b, e2.c), multiply(e2.b, e1.c)) as Fraction);
    return fail(
      sameLine
        ? 'These two equations describe the same line, so there are infinitely many solutions.'
        : 'These two lines are parallel, so they never cross: there is no solution.',
    );
  }
  return [e1, e2];
}
