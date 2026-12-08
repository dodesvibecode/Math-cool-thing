import type { Lesson, Topic } from '../core/topic';
import { parseProblem } from '../core/parse';
import type { Problem, Solution } from '../core/types';
import { solveExpression } from './expressions/rules';
import { expressionLessons } from './expressions/lesson';
import { solveEquation } from './linear-equations/rules';
import { equationLessons } from './linear-equations/lesson';
import { solveInequality } from './inequalities/rules';
import { inequalityLessons } from './inequalities/lesson';
import { solveLine } from './lines/line';
import { parseLinePhrase } from './lines/phrases';
import { solveLinePhrase } from './lines/phraseSolve';
import { lineLessons } from './lines/lesson';
import { solveSystem, type Method } from './systems/solve';
import { formatNode } from '../core/format';
import { solveExpansion } from './polynomials/expand';
import { solveFactoring } from './polynomials/factor';
import { factoringLessons, multiplyingLessons } from './polynomials/lesson';
import { parsePolyRequest } from './polynomials/polyRequest';
import type { PhraseHandler } from '../core/phrase';
import { trySolveNumbers } from './numbers/primes';
import { trySolveExponents } from './exponents/laws';
import { exponentLessons } from './exponents/lesson';
import { trySolveFunctions } from './functions/functions';
import { functionLessons } from './functions/lesson';
import { trySolveSequences } from './sequences/arithmetic';
import { sequenceLessons } from './sequences/lesson';
import { trySolveTrig } from './trig/trig';
import { trigLessons } from './trig/lesson';
import { primeLessons } from './numbers/lesson';
import { systemLessons } from './systems/lesson';

const M9 = 'Mathematics 9';
const FMP10 = 'Foundations of Mathematics and Pre-calculus 10';
const PC11 = 'Pre-calculus 11';

/** For topics that are solved by typed phrases: the plain solver explains how to ask. */
const typedOnly = (hint: string) => (): Solution => ({ steps: [], answer: null, verified: false, message: hint });

export const topics: Topic[] = [
  {
    id: 'expressions', title: 'Expressions', grade: 'basics', course: M9,
    example: '2x + 3x - 4',
    bcContent: ['operations with polynomials (up to degree 2)', 'distributing and combining like terms'],
    buildsOn: [], lessons: expressionLessons, solve: solveExpression,
  },
  {
    id: 'linear-equations', title: 'Linear equations', grade: 'basics', course: M9,
    example: '2x + 3 = 11',
    bcContent: ['linear equations and their solutions', 'solving by keeping both sides balanced'],
    buildsOn: ['expressions'], lessons: equationLessons, solve: solveEquation,
  },
  {
    id: 'inequalities', title: 'Inequalities', grade: 11, course: PC11,
    example: '3(x - 2) <= 9',
    bcContent: ['solving linear inequalities in one variable', 'graphing solutions on a number line'],
    buildsOn: ['linear-equations'], lessons: inequalityLessons, solve: solveInequality,
  },
  {
    id: 'lines', title: 'Linear functions', grade: 10, course: FMP10,
    example: 'line through (1,2) and (3,8)',
    bcContent: ['slope and rate of change', 'graphing and equations of linear relations', 'parallel and perpendicular lines'],
    buildsOn: ['linear-equations'], lessons: lineLessons, solve: solveLine,
  },
  {
    id: 'systems', title: 'Systems of equations', grade: 10, course: FMP10,
    example: 'y = 2x + 1; y = -x + 4',
    bcContent: ['solving systems of linear equations in two variables', 'graphing, substitution and elimination'],
    buildsOn: ['lines', 'linear-equations'], lessons: systemLessons, solve: solveSystem,
  },
  {
    id: 'multiplying-polynomials', title: 'Multiplying polynomials', grade: 10, course: FMP10,
    example: '(x+2)(x+3)',
    bcContent: ['multiplying polynomials', 'expanding products of binomials'],
    buildsOn: ['expressions'], lessons: multiplyingLessons,
    solve: (p) => solveExpansion(p.sides[0], formatNode(p.sides[0])),
  },
  {
    id: 'factoring-polynomials', title: 'Factoring polynomials', grade: 10, course: FMP10,
    example: 'factor x^2+5x+6',
    bcContent: ['factoring polynomials', 'common factors, trinomials and differences of squares'],
    buildsOn: ['multiplying-polynomials'], lessons: factoringLessons,
    solve: (p) => solveFactoring(p.sides[0], formatNode(p.sides[0])),
  },
  {
    id: 'prime-factorization', title: 'Prime factors, GCF and LCM', grade: 10, course: FMP10,
    example: 'gcf of 12 and 18',
    bcContent: ['prime factorization', 'greatest common factor and least common multiple'],
    buildsOn: [], lessons: primeLessons,
    solve: typedOnly('Try: prime factorization of 360, gcf of 12 and 18, or lcm of 12 and 18.'),
  },
  {
    id: 'powers', title: 'Powers and exponent laws', grade: 10, course: FMP10,
    example: '(2x^2)^3',
    bcContent: ['powers with integral exponents', 'exponent laws, zero and negative exponents'],
    buildsOn: ['expressions'], lessons: exponentLessons,
    solve: typedOnly('Try: x^3 * x^4, (2x)^3, x^5 / x^2 or 2^-3.'),
  },
  {
    id: 'functions', title: 'Functions and relations', grade: 10, course: FMP10,
    example: 'f(x) = 2x + 3; f(4)',
    bcContent: ['function notation and evaluating functions', 'domain, range and the function test'],
    buildsOn: ['linear-equations'], lessons: functionLessons,
    solve: typedOnly('Try: f(x) = 2x + 3; f(4), or {(1,2),(2,3),(3,5)} to test a relation.'),
  },
  {
    id: 'arithmetic-sequences', title: 'Arithmetic sequences', grade: 10, course: FMP10,
    example: 'arithmetic sequence 3, 7, 11, 15; term 20',
    bcContent: ['arithmetic sequences: common difference and general term', 'sums of arithmetic series'],
    buildsOn: ['linear-equations'], lessons: sequenceLessons,
    solve: typedOnly('Try: arithmetic sequence 3, 7, 11, 15; term 20.'),
  },
  {
    id: 'trig-ratios', title: 'Primary trigonometric ratios', grade: 10, course: FMP10,
    example: 'right triangle opposite 3 adjacent 4',
    bcContent: ['sine, cosine and tangent in right triangles', 'solving right triangles'],
    buildsOn: ['linear-equations'], lessons: trigLessons,
    solve: typedOnly('Try: right triangle opposite 3 adjacent 4, or sin 30.'),
  },
];

export const lessonById = (id: string): Lesson | undefined =>
  topics.flatMap((t) => t.lessons).find((l) => l.id === id);

export const topicForLesson = (lessonId: string): Topic | undefined =>
  topics.find((t) => t.lessons.some((l) => l.id === lessonId));

/** Everything a topic builds on, directly or through other topics. */
export function prerequisites(topicId: string): Topic[] {
  const seen = new Set<string>();
  const walk = (id: string) => {
    for (const b of topics.find((t) => t.id === id)?.buildsOn ?? []) {
      if (!seen.has(b)) {
        seen.add(b);
        walk(b);
      }
    }
  };
  walk(topicId);
  return topics.filter((t) => seen.has(t.id));
}

function topicFor(p: Problem): Topic {
  const id =
    p.kind === 'expression' ? 'expressions'
    : p.kind === 'inequality' ? 'inequalities'
    : p.kind === 'system' ? 'systems'
    : p.variables.length > 1 ? 'lines'
    : 'linear-equations';
  return topics.find((t) => t.id === id)!;
}

/** Phrase handlers, tried in order. The first one that recognises the text answers. */
const handlers: PhraseHandler[] = [trySolveNumbers, trySolveFunctions, trySolveExponents, trySolveSequences, trySolveTrig];

/** Reads what was typed and solves it with the right topic. */
export function solveAny(text: string, options: { method?: Method } = {}): Solution | { error: string } {
  for (const handle of handlers) {
    const r = handle(text);
    if (r) return r;
  }
  const poly = parsePolyRequest(text);
  if (poly) {
    if ('error' in poly) return poly;
    return poly.kind === 'factor' ? solveFactoring(poly.node, poly.text) : solveExpansion(poly.node, poly.text);
  }
  const phrase = parseLinePhrase(text);
  if (phrase) return 'error' in phrase ? phrase : solveLinePhrase(phrase);
  const p = parseProblem(text);
  if ('error' in p) return p;
  if (p.kind === 'system') return solveSystem(p, options.method);
  return topicFor(p).solve(p);
}
