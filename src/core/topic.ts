import type { Problem, Solution } from './types';

export interface Lesson {
  id: string;
  title: string;
  explanation: string;
  widget: 'balance' | 'number-line' | 'slope-slider' | 'two-lines' | 'expression-tiles' | 'line-forms' | 'parallel-perpendicular' | 'area-model' | 'factor-practice' | 'try-it' | 'triangle';
  /** Example problems for the 'try-it' widget; the first one is shown when the lesson opens. */
  examples?: string[];
}

export type Grade = 'basics' | 10 | 11 | 12;

export interface Topic {
  id: string;
  title: string;
  /** BC grade this topic is taught in ('basics' = Mathematics 9 and earlier). */
  grade: Grade;
  /** BC course name. */
  course: string;
  /** Short phrases from the BC curriculum content this topic covers. */
  bcContent: string[];
  /** Ids of the topics this one needs first. */
  buildsOn: string[];
  lessons: Lesson[];
  /** One problem to type, shown as an example chip for the topic's grade and in the help list. */
  example: string;
  solve(p: Problem): Solution;
}
