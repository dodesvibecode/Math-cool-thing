import type { Lesson } from '../../core/topic';

export const multiplyingLessons: Lesson[] = [
  {
    id: 'multiplying-polynomials',
    title: 'Multiplying polynomials',
    explanation:
      'To multiply two brackets, multiply every term in the first bracket by every term in the second, then add up the like terms. For (x + 2)(x + 3) that gives x·x + x·3 + 2·x + 2·3 = x² + 5x + 6. An area model shows why: draw a rectangle with sides x + 2 and x + 3, split it into four smaller rectangles, and the total area is the answer. Change the numbers and watch the four pieces change.',
    widget: 'area-model',
  },
];

export const factoringLessons: Lesson[] = [
  {
    id: 'factor-common',
    title: 'Taking out a common factor',
    explanation:
      'Factoring is multiplying backwards. First look for something every term shares: in 6x² + 9x both terms have a 3 and an x, so 6x² + 9x = 3x(2x + 3). Always do this first, it makes the rest easier. If the leading term is negative, take out a minus sign too. Type a polynomial and see each step.',
    widget: 'factor-practice',
  },
  {
    id: 'factor-trinomials',
    title: 'Factoring trinomials',
    explanation:
      'For x² + bx + c, look for two numbers that multiply to c and add to b. For x² + 5x + 6 the numbers are 2 and 3, so it factors as (x + 2)(x + 3). When the first term has a number in front, like 2x² + 7x + 3, multiply a·c = 6 first, find the pair that adds to 7 (1 and 6), split the middle term, and factor by grouping. Always check by multiplying back out.',
    widget: 'factor-practice',
  },
  {
    id: 'difference-of-squares',
    title: 'Difference of squares',
    explanation:
      'When you subtract one perfect square from another, it factors straight away: a² - b² = (a - b)(a + b). So x² - 9 = (x - 3)(x + 3) and 4x² - 25 = (2x - 5)(2x + 5). It works because the middle terms cancel when you multiply back out. A sum of squares like x² + 9 does not factor this way.',
    widget: 'factor-practice',
  },
];
