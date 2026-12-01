import type { MathNode, Problem } from './types';

/** Plain-text form of a node: `2x + 3`, `3(x - 2)`. */
export function formatNode(node: MathNode): string {
  return node
    .toString()
    .replace(/(\d) ([a-z])/g, '$1$2')
    .replace(/(\d) \(/g, '$1(')
    .replace(/ \/ /g, '/');
}

export function formatProblem(p: Problem): string {
  if (p.kind === 'system') return (p.equations ?? []).map(formatProblem).join('; ');
  const sides = p.sides.map(formatNode);
  return p.relation ? `${sides[0]} ${p.relation} ${sides[1]}` : sides[0];
}
