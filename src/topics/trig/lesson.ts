import type { Lesson } from '../../core/topic';

export const trigLessons: Lesson[] = [
  {
    id: 'right-triangle-ratios',
    title: 'Sine, cosine and tangent',
    explanation:
      'In a right triangle, pick one acute angle A. The side across from it is the opposite, the side touching it (not the longest one) is the adjacent, and the longest side is the hypotenuse. The three primary ratios compare sides: sin A = opposite / hypotenuse, cos A = adjacent / hypotenuse, tan A = opposite / adjacent. Remember it as SOH-CAH-TOA. The ratio depends only on the angle, not on how big the triangle is, so sin 30° is always 1/2. Drag the angle and watch the ratios.',
    widget: 'triangle',
  },
  {
    id: 'solve-right-triangles',
    title: 'Solving right triangles',
    explanation:
      'To solve a triangle means to find every missing side and angle. With two sides, use the Pythagorean theorem (leg² + leg² = hypotenuse²) for a third side, then an inverse ratio such as tan⁻¹(opposite/adjacent) for an angle. With one side and an angle, choose the ratio that links the side you know to the side you want, like sin A = opposite / hypotenuse, and rearrange. The other acute angle is always 90° minus the first. Keep the calculator in degree mode.',
    widget: 'try-it',
    examples: ['right triangle opposite 3 adjacent 4', 'right triangle hypotenuse 10 angle 30', 'right triangle adjacent 5 hypotenuse 13', 'sin 30', 'tan 60', 'cos 37'],
  },
];
