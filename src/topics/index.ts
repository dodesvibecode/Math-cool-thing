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
import { lineLessons } from './lines/lesson';
import { solveSystem } from './systems/solve';
import { systemLessons } from './systems/lesson';

export const topics: Topic[] = [
  { id: 'expressions', title: 'Expressions', buildsOn: [], lessons: expressionLessons, solve: solveExpression },
  { id: 'linear-equations', title: 'Linear equations', buildsOn: ['expressions'], lessons: equationLessons, solve: solveEquation },
  { id: 'inequalities', title: 'Inequalities', buildsOn: ['linear-equations'], lessons: inequalityLessons, solve: solveInequality },
  { id: 'lines', title: 'Graphing lines', buildsOn: ['linear-equations'], lessons: lineLessons, solve: solveLine },
  { id: 'systems', title: 'Systems of equations', buildsOn: ['lines', 'linear-equations'], lessons: systemLessons, solve: solveSystem },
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

/** Reads what was typed and solves it with the right topic. */
export function solveAny(text: string): Solution | { error: string } {
  const p = parseProblem(text);
  if ('error' in p) return p;
  return topicFor(p).solve(p);
}
