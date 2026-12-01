import { parse } from 'mathjs';
import { linearToString, type Linear } from './linear';
import type { Problem, Relation } from './types';

export function flipRelation(r: Relation): Relation {
  return ({ '=': '=', '<': '>', '<=': '>=', '>': '<', '>=': '<=' } as const)[r];
}

/** Rebuilds an equation or inequality from two linear sides, written in canonical form. */
export function buildProblem(p: Problem, left: Linear, right: Linear, relation: Relation | undefined = p.relation): Problem {
  const order = [p.variable, ...p.variables.filter((v) => v !== p.variable)];
  return {
    ...p,
    relation,
    sides: [parse(linearToString(left, order)), parse(linearToString(right, order))],
  };
}
