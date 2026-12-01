import type { Problem, Solution } from './types';

export interface Lesson {
  id: string;
  title: string;
  explanation: string;
  widget: 'balance' | 'number-line' | 'slope-slider' | 'two-lines' | 'expression-tiles';
}

export interface Topic {
  id: string;
  title: string;
  /** Ids of the topics this one needs first. */
  buildsOn: string[];
  lessons: Lesson[];
  solve(p: Problem): Solution;
}
