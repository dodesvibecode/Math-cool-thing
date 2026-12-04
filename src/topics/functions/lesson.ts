import type { Lesson } from '../../core/topic';

export const functionLessons: Lesson[] = [
  {
    id: 'functions-relations',
    title: 'Relations, domain and range',
    explanation:
      'A relation is a set of pairs (x, y), like {(1, 2), (2, 3), (3, 5)}. The domain is the set of all the inputs (the x-values) and the range is the set of all the outputs (the y-values). A relation is a function when every input has exactly one output. {(1, 2), (2, 2)} is a function (two inputs may share an output), but {(1, 2), (1, 4)} is not, because the input 1 goes to two different outputs. On a graph this is the vertical line test: a vertical line should never touch the graph twice.',
    widget: 'try-it',
    examples: ['{(1,2),(2,3),(3,5)}', 'is {(1,2),(1,4),(2,3)} a function', '{(1,2),(2,2),(3,2)}'],
  },
  {
    id: 'function-notation',
    title: 'Function notation',
    explanation:
      'f(x) = 2x + 3 is a rule, and f(4) means "use the rule on the input 4". Replace every x with 4: f(4) = 2(4) + 3 = 11. The notation f(x) is read "f of x"; it does not mean f times x. Any letter works: g(t) or h(n). Put negative inputs in brackets so the signs stay right: f(-2) = 2(-2) + 3 = -1.',
    widget: 'try-it',
    examples: ['f(x) = 2x + 3; f(4)', 'f(x) = x^2 - 3x; f(-2)', 'g(t) = 1/2 t + 1; g(3)', 'f(x) = 2x + 3; f(1), f(2), f(3)'],
  },
];
