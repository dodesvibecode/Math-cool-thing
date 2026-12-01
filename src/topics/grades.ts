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

const PLANNED: Record<string, string[]> = {
  basics: ['polynomials (up to degree 2)', 'exponents'],
  '10': [
    'powers and exponent laws',
    'prime factorization',
    'functions and relations',
    'arithmetic sequences',
    'multiplying polynomials',
    'factoring polynomials',
    'primary trigonometric ratios',
  ],
  '11': ['quadratic functions and equations', 'rational expressions'],
  '12': [
    'transformations of functions',
    'exponential functions and logarithms',
    'polynomial and rational functions',
    'trigonometry',
    'geometric sequences and series',
  ],
};

/** BC topics planned but not built yet. */
export const comingSoon = (g: Grade): string[] => PLANNED[String(g)] ?? [];
