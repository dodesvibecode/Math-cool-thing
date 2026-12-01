import type { Lesson } from '../../core/topic';

export const systemLessons: Lesson[] = [
  {
    id: 'two-lines',
    title: 'Where two lines cross',
    explanation:
      'A system of two equations asks for the one point that sits on both lines. Draw both lines and look for where they cross: that point (x, y) is the answer. If the lines are parallel they never cross, so there is no solution, and if they are the same line there are infinitely many. Drag the lines and watch the crossing point move.',
    widget: 'two-lines',
  },
];
