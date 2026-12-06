import type { Lesson } from '../../core/topic';

export const sequenceLessons: Lesson[] = [
  {
    id: 'arithmetic-sequences',
    title: 'Arithmetic sequences',
    explanation:
      'An arithmetic sequence goes up (or down) by the same amount every step, like 3, 7, 11, 15. That amount is the common difference d, found by subtracting any term from the one after it. With first term a, the general term is t_n = a + (n - 1)d, so for 3, 7, 11 it is t_n = 3 + (n - 1)(4) = 4n - 1. To add up the first n terms use S_n = n/2 (2a + (n - 1)d). If the differences are not all the same, the sequence is not arithmetic.',
    widget: 'try-it',
    examples: ['arithmetic sequence 3, 7, 11, 15', 'arithmetic sequence 3, 7, 11, 15; term 20', 'a = 5, d = -2; sum 10', 'arithmetic sequence 2, 4, 8, 16'],
  },
];
