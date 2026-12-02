import type { Lesson } from '../../core/topic';

export const systemLessons: Lesson[] = [
  {
    id: 'two-lines',
    title: 'Where two lines cross',
    explanation:
      'A system of two equations asks for the one point that sits on both lines. Draw both lines and look for where they cross: that point (x, y) is the answer. If the lines are parallel they never cross, so there is no solution, and if they are the same line there are infinitely many. Drag the lines and watch the crossing point move.',
    widget: 'two-lines',
  },
  {
    id: 'elimination',
    title: 'Solving by elimination',
    explanation:
      'Elimination gets rid of one variable by adding or subtracting the two equations. First multiply one or both equations so that x (or y) has matching coefficients, then add or subtract so that variable cancels. You are left with one equation in one unknown: solve it, then put the answer back into either original equation to find the other variable. It gives the same crossing point you see on the graph.',
    widget: 'two-lines',
  },
];
