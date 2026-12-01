import type { Lesson } from '../../core/topic';

export const inequalityLessons: Lesson[] = [
  {
    id: 'number-line',
    title: 'Inequalities on the number line',
    explanation:
      'An inequality like x < 4 has many answers: every number to the left of 4. An open circle means 4 itself is not included, and a filled circle (for ≤ or ≥) means it is. You solve it just like an equation, with one trap: when you multiply or divide both sides by a negative number, the sign flips. -2x > 6 becomes x < -3. Slide a point along the line to see which numbers work.',
    widget: 'number-line',
  },
];
