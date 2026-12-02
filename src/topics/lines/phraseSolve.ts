import { fraction, isZero, add, multiply, divide, type Fraction } from 'mathjs';
import { fractionToString, parts } from '../../core/linear';
import { formatProblem } from '../../core/format';
import type { Solution, Step } from '../../core/types';
import { formsOf, lineFromProblem, lineThrough, onLine, parallelThrough, perpendicularThrough, slopeOf, type ExactLine, type Pt } from './exact';
import type { LineRequest } from './phrases';

const FORMS = 'line-forms';
const PARALLEL = 'parallel-perpendicular';

const txt = (f: Fraction) => fractionToString(parts(f).n, parts(f).d);
const pt = (p: Pt) => `(${txt(p.x)}, ${txt(p.y)})`;
const fail = (message: string): Solution => ({ steps: [], answer: null, verified: false, message });
const dot = (a: ExactLine, b: ExactLine) => add(multiply(a.a, b.a), multiply(a.b, b.b)) as Fraction;
const cross = (a: ExactLine, b: ExactLine) => add(multiply(a.a, b.b), multiply(multiply(b.a, a.b), fraction(-1))) as Fraction;

export function solveLinePhrase(req: LineRequest): Solution {
  let result: ExactLine;
  let via: Pt;
  let first: Step;
  let verified: boolean;
  let prefix = '';

  if (req.kind === 'through') {
    const l = lineThrough(req.p1, req.p2);
    if ('error' in l) return fail(l.error);
    result = l;
    via = req.p1;
    verified = onLine(l, req.p1) && onLine(l, req.p2);
    const m = slopeOf(l);
    first = {
      ruleId: 'slope-from-points',
      ruleName: 'Find the slope',
      reason:
        m === null
          ? 'Both points have the same x, so the line goes straight up and down (vertical) and has no slope'
          : 'The slope is rise over run: the change in y divided by the change in x',
      before: `${pt(req.p1)} and ${pt(req.p2)}`,
      after: m === null ? 'vertical line' : `m = ${txt(m)}`,
      lessonId: FORMS,
    };
  } else {
    const given = lineFromProblem(req.to);
    if ('error' in given) return fail(given.error);
    const gm = slopeOf(given);
    via = req.through;
    const parallel = req.kind === 'parallel';
    result = parallel ? parallelThrough(given, via) : perpendicularThrough(given, via);
    verified = onLine(result, via) && isZero(parallel ? cross(given, result) : dot(given, result));
    if (parallel && onLine(given, via)) prefix = 'That point is already on the given line, so the parallel line is the line itself. ';
    const rm = slopeOf(result);
    const slopeText = (m: Fraction | null) => (m === null ? 'vertical line' : `m = ${txt(m)}`);
    first = parallel
      ? {
          ruleId: 'parallel-slope',
          ruleName: 'Use the same slope',
          reason: 'Parallel lines have the same slope',
          before: formatProblem(req.to),
          after: slopeText(rm),
          lessonId: PARALLEL,
        }
      : {
          ruleId: 'perpendicular-slope',
          ruleName: 'Flip and negate the slope',
          reason:
            gm === null
              ? 'A vertical line is perpendicular to a horizontal one, so the slope is 0'
              : isZero(gm)
                ? 'A horizontal line is perpendicular to a vertical one, which has no slope'
                : 'Perpendicular lines have slopes that are negative reciprocals',
          before: formatProblem(req.to),
          after: slopeText(rm),
          lessonId: PARALLEL,
        };
  }

  const m = slopeOf(result);
  const f = formsOf(result, via);
  if (m === null) {
    const x = divide(multiply(result.c, fraction(-1)), result.a) as Fraction;
    return {
      steps: [first],
      answer: `x = ${txt(x)}`,
      verified,
      message: `${prefix}This is a vertical line: its slope is undefined, so it has no slope-intercept form. General form: ${f.general}.`,
    };
  }
  const steps: Step[] = [
    first,
    {
      ruleId: 'use-point-slope',
      ruleName: 'Use point-slope form',
      reason: `Write y - y1 = m(x - x1) with the slope and the point ${pt(via)}`,
      before: `m = ${txt(m)}, point ${pt(via)}`,
      after: f.pointSlope!,
      lessonId: FORMS,
    },
    {
      ruleId: 'to-slope-intercept',
      ruleName: 'Solve for y',
      reason: 'Expand and get y by itself to see the slope and the y-intercept',
      before: f.pointSlope!,
      after: f.slopeIntercept!,
      lessonId: FORMS,
    },
    {
      ruleId: 'to-general-form',
      ruleName: 'Write it in general form',
      reason: 'Move everything to one side and clear any fractions',
      before: f.slopeIntercept!,
      after: f.general,
      lessonId: FORMS,
    },
  ];
  return {
    steps,
    answer: f.slopeIntercept!,
    verified,
    message: `${prefix}Point-slope form: ${f.pointSlope}. General form: ${f.general}.`,
  };
}
