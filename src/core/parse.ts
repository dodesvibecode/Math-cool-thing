import { parse } from 'mathjs';
import type { MathNode, Problem, Relation } from './types';

const NOT_SUPPORTED =
  'That kind of problem is not supported yet. I can handle linear algebra, simple polynomials, powers, functions, sequences and right triangles. Open "What can I type?" for examples.';

export function normalize(text: string): string {
  return text
    .replace(/[−–—]/g, '-')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .toLowerCase()
    // math.js reads 0x... as a hex number; here a zero before a letter means zero times that letter.
    .replace(/(?<![\w.])0(?=[a-z])/g, '0*')
    .trim();
}

function symbols(node: MathNode): string[] {
  const out: string[] = [];
  node.traverse((n: MathNode) => {
    if (n.type === 'SymbolNode') out.push((n as unknown as { name: string }).name);
  });
  return out;
}

/** Total degree of a node, or null if it is not a polynomial of degree <= 1 in its variables. */
function degree(node: MathNode): number | null {
  const n = node as unknown as { type: string; op?: string; fn?: string; args?: MathNode[]; content?: MathNode };
  switch (n.type) {
    case 'ConstantNode':
      return 0;
    case 'SymbolNode':
      return 1;
    case 'ParenthesisNode':
      return degree(n.content as MathNode);
    case 'OperatorNode': {
      const args = (n.args ?? []).map(degree);
      if (args.some((d) => d === null)) return null;
      const ds = args as number[];
      if (n.fn === 'unaryMinus' || n.fn === 'unaryPlus') return ds[0];
      if (n.fn === 'add' || n.fn === 'subtract') return Math.max(...ds);
      if (n.fn === 'multiply') return ds.reduce((a, b) => a + b, 0) > 1 ? null : ds.reduce((a, b) => a + b, 0);
      if (n.fn === 'divide') return ds[1] === 0 ? ds[0] : null;
      return null;
    }
    default:
      return null;
  }
}

const RELATION = /(<=|>=|<|>|=)/;

function parseSingle(raw: string, text: string): Problem | { error: string } {
  const pieces = text.split(RELATION);
  const relations = pieces.filter((_, i) => i % 2 === 1);
  if (relations.length > 1) return { error: 'I can only read one =, <, >, <= or >= in a problem.' };

  const sideTexts = relations.length === 0 ? [pieces[0]] : [pieces[0], pieces[2]];
  if (sideTexts.some((s) => s.trim() === '')) {
    return { error: 'Something is missing on one side of the problem. Check it and try again.' };
  }

  let sides: MathNode[];
  try {
    sides = sideTexts.map((s) => parse(s));
  } catch {
    return { error: "I couldn't read that. Check for a missing number or bracket." };
  }

  if (sides.some((s) => degree(s) === null)) return { error: NOT_SUPPORTED };

  const variables = [...new Set(sides.flatMap(symbols))].sort();
  if (variables.some((v) => v.length > 1) || variables.length > 2) {
    return { error: NOT_SUPPORTED };
  }
  const variable = variables.includes('x') ? 'x' : (variables[0] ?? 'x');

  const relation = (relations[0] as Relation | undefined) ?? undefined;
  const kind = relation === undefined ? 'expression' : relation === '=' ? 'equation' : 'inequality';
  return { kind, raw, variable, variables, relation, sides };
}

export function parseProblem(text: string): Problem | { error: string } {
  const normalized = normalize(text);
  if (normalized === '') return { error: 'Type a problem first, like 2x + 3 = 11.' };

  const parts = normalized.split(/[;\n]/).map((s) => s.trim()).filter((s) => s !== '');
  if (parts.length === 1) return parseSingle(text, parts[0]);
  if (parts.length > 2) return { error: 'I can only solve a system of two equations.' };

  const parsed = parts.map((p) => parseSingle(p, p));
  for (const p of parsed) if ('error' in p) return p;
  const equations = parsed as Problem[];
  if (equations.some((e) => e.kind !== 'equation')) {
    return { error: 'A system needs two equations, like y = 2x + 1; y = -x + 4.' };
  }
  const variables = [...new Set(equations.flatMap((e) => e.variables))].sort();
  return {
    kind: 'system',
    raw: text,
    variable: variables.includes('x') ? 'x' : (variables[0] ?? 'x'),
    variables,
    sides: [],
    equations,
  };
}
