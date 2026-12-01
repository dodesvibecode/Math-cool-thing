import type { Grade } from '../core/topic';
import { GRADES } from '../topics/grades';

export type Route = { name: 'solver'; grade: Grade } | { name: 'lesson'; id: string };

export const gradeHref = (g: Grade): string => `#/grade/${g}`;

export function parseRoute(hash: string): Route {
  const lesson = hash.match(/^#\/lesson\/([\w-]+)$/);
  if (lesson) return { name: 'lesson', id: lesson[1] };
  const g = hash.match(/^#\/grade\/([\w-]+)$/)?.[1];
  const grade = GRADES.find((x) => String(x) === g);
  return { name: 'solver', grade: grade ?? 10 };
}
