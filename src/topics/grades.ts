import type { Grade, Topic } from '../core/topic';
import { topics } from './index';

export const GRADES: Grade[] = ['basics', 10, 11, 12];

export const gradeLabel = (g: Grade): string => (g === 'basics' ? 'Basics' : `Grade ${g}`);

const COURSES: Record<string, string> = {
  basics: 'Mathematics 9',
  '10': 'Foundations of Mathematics and Pre-calculus 10',
  '11': 'Pre-calculus 11',
  '12': 'Pre-calculus 12',
};

export const courseFor = (g: Grade): string => COURSES[String(g)];

export const topicsForGrade = (g: Grade): Topic[] => topics.filter((t) => t.grade === g);

// BC topics not built yet, so each grade shows the road ahead.
const PLANNED: Record<string, string[]> = {
  basics: ['operations with fractions and decimals'],
  '10': [],
  '11': [
    'radicals and rational exponents',
    'quadratic functions and their graphs',
    'solving quadratic equations',
    'rational expressions and equations',
    'absolute value and reciprocal functions',
    'sine law and cosine law',
  ],
  '12': [
    'transformations of functions',
    'exponential functions',
    'logarithms',
    'geometric sequences and series',
    'polynomial functions',
    'rational functions',
    'radians and the unit circle',
    'trigonometric graphs, identities and equations',
  ],
};

/** BC topics planned but not built yet. */
export const comingSoon = (g: Grade): string[] => PLANNED[String(g)] ?? [];
