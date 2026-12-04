import type { Lesson } from '../../core/topic';

export const exponentLessons: Lesson[] = [
  {
    id: 'exponent-laws',
    title: 'Exponent laws',
    explanation:
      'An exponent says how many times to multiply a number by itself: x³ = x × x × x. When you multiply powers with the same base, add the exponents: x³ × x⁴ = x⁷, because you are multiplying seven x\'s. When you divide, subtract: x⁵ ÷ x² = x³. A power of a power multiplies the exponents: (x²)³ = x⁶. A power of a product applies to every factor: (2x)³ = 2³x³ = 8x³. Try your own below; every step names the law it uses.',
    widget: 'try-it',
    examples: ['x^3 * x^4', 'x^5 / x^2', '(x^2)^3', '(2x)^3', '12x^5 / (4x^2)', '(x^2 y^3)^2 / (x y)'],
  },
  {
    id: 'zero-negative-exponents',
    title: 'Zero and negative exponents',
    explanation:
      'Any number except 0 to the power 0 is 1: x⁰ = 1. You can see why from the division law: x³ ÷ x³ = x⁰, and anything divided by itself is 1. A negative exponent means "one over": x⁻² = 1/x², and 2⁻³ = 1/2³ = 1/8. A negative exponent does not make the answer negative. It moves the power to the other side of the fraction bar.',
    widget: 'try-it',
    examples: ['x^0', '2^-3', 'x^-2', 'x^3 / x^5', 'x^2 / y^-3'],
  },
];
