import type { Lesson } from '../../core/topic';

export const primeLessons: Lesson[] = [
  {
    id: 'prime-factorization',
    title: 'Prime factors, GCF and LCM',
    explanation:
      'A prime number has exactly two factors: 1 and itself (2, 3, 5, 7, 11...). Every whole number bigger than 1 breaks down into primes in only one way: 360 = 2 × 2 × 2 × 3 × 3 × 5 = 2³ × 3² × 5. To do it, keep dividing by the smallest prime that fits. Prime factors make two other jobs easy. The greatest common factor (GCF) of two numbers uses the primes they share, each at its smaller power. The least common multiple (LCM) uses every prime that appears, each at its larger power. Try some numbers below.',
    widget: 'try-it',
    examples: ['prime factorization of 360', 'gcf of 12 and 18', 'lcm of 12 and 18', 'factor 97'],
  },
];
