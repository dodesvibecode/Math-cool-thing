import { parse, ParenthesisNode } from 'mathjs';
import type { Rule } from '../../core/engine';
import { runRules } from '../../core/engine';
import { formatNode, formatProblem } from '../../core/format';
import { linearToString, toLinear } from '../../core/linear';
import { sameValue } from '../../core/verify';
import type { MathNode, Problem, Solution } from '../../core/types';

export const EXPRESSIONS_LESSON = 'expressions-tiles';

interface N {
  type: string;
  fn?: string;
  args?: MathNode[];
  content?: MathNode;
}
const n = (x: MathNode) => x as unknown as N;

/** Variables with the main variable first. */
export function variableOrder(p: Problem): string[] {
  return [p.variable, ...p.variables.filter((v) => v !== p.variable)];
}

const isSumBracket = (x: MathNode): boolean =>
  n(x).type === 'ParenthesisNode' &&
  n(n(x).content as MathNode).type === 'OperatorNode' &&
  ['add', 'subtract'].includes(n(n(x).content as MathNode).fn as string);

/** Splits a sum into signed terms: a - b + c -> [+a, -b, +c]. */
function flatten(x: MathNode, sign = 1): { sign: number; node: MathNode }[] {
  const o = n(x);
  if (o.type === 'OperatorNode' && o.fn === 'add') {
    return [...flatten(o.args![0], sign), ...flatten(o.args![1], sign)];
  }
  if (o.type === 'OperatorNode' && o.fn === 'subtract') {
    return [...flatten(o.args![0], sign), ...flatten(o.args![1], -sign)];
  }
  return [{ sign, node: x }];
}

interface Target {
  node: MathNode;
  parent: MathNode | null;
  factor: MathNode | null; // null means "-1"
  bracket: MathNode;
}

function findTarget(root: MathNode): Target | null {
  let found: Target | null = null;
  root.traverse((node: MathNode, _path: string, parent: MathNode | null) => {
    if (found) return;
    const o = n(node);
    if (o.type !== 'OperatorNode') return;
    if (o.fn === 'multiply') {
      const [a, b] = o.args as MathNode[];
      if (isSumBracket(b)) found = { node, parent, factor: a, bracket: b };
      else if (isSumBracket(a)) found = { node, parent, factor: b, bracket: a };
    } else if (o.fn === 'unaryMinus' && isSumBracket(o.args![0])) {
      found = { node, parent, factor: null, bracket: o.args![0] };
    }
  });
  return found;
}

function expand(t: Target): MathNode {
  const inner = n(t.bracket).content as MathNode;
  const factorText = t.factor ? formatNode(t.factor) : '-1';
  let out = '';
  flatten(inner).forEach((term, i) => {
    const prod = toLinear(parse(`(${factorText})*(${formatNode(term.node)})`));
    const text = prod ? linearToString(prod) : `${factorText}*${formatNode(term.node)}`;
    const neg = text.startsWith('-') !== (term.sign < 0);
    const body = text.startsWith('-') ? text.slice(1) : text;
    const wrapped = / [+-] /.test(body) ? `(${body})` : body;
    out += i === 0 ? (neg ? '-' : '') + wrapped : (neg ? ' - ' : ' + ') + wrapped;
  });
  return parse(out);
}

function needsBrackets(t: Target): boolean {
  const p = t.parent && n(t.parent);
  if (!p || p.type !== 'OperatorNode') return false;
  if (p.fn === 'multiply' || p.fn === 'divide' || p.fn === 'unaryMinus') return true;
  return p.fn === 'subtract' && p.args![1] === t.node;
}

function distributeSide(side: MathNode): { node: MathNode; reason: string } | null {
  const t = findTarget(side);
  if (!t) return null;
  const replacement = expand(t);
  const withParens = needsBrackets(t) ? new ParenthesisNode(replacement) : replacement;
  const node = side.transform((x: MathNode) => (x === t.node ? withParens : x));
  const reason = t.factor
    ? `Multiply ${formatNode(t.factor)} by each term inside the brackets`
    : 'The minus sign in front of the brackets flips the sign of every term inside';
  return { node, reason };
}

function replaceSide(p: Problem, i: number, node: MathNode): Problem {
  const sides = p.sides.map((s, j) => (j === i ? node : s));
  return { ...p, sides };
}

export const distributeRule: Rule = {
  id: 'distribute',
  name: 'Expand the brackets',
  topicId: 'expressions',
  lessonId: EXPRESSIONS_LESSON,
  apply(p) {
    for (let i = 0; i < p.sides.length; i++) {
      const r = distributeSide(p.sides[i]);
      if (r) return { problem: replaceSide(p, i, r.node), reason: r.reason };
    }
    return null;
  },
};

function likeTermsReason(side: MathNode, variable: string): string {
  const terms = flatten(side);
  const withVar = terms.filter((t) => {
    let has = false;
    t.node.traverse((x: MathNode) => {
      if ((x as unknown as { name?: string }).name === variable) has = true;
    });
    return has;
  }).length;
  const plain = terms.length - withVar;
  if (withVar > 1 && plain > 1) return `Add the ${variable} terms together and add the plain numbers together`;
  if (withVar > 1) return `Add the ${variable} terms together`;
  if (plain > 1) return 'Add the plain numbers together';
  if (terms.length === 1 && withVar === 0) return 'Work out the arithmetic';
  if (terms.length === 2) return `Write the ${variable} term first, then the number`;
  return 'Simplify this side';
}

export const combineLikeTermsRule: Rule = {
  id: 'combine-like-terms',
  name: 'Combine like terms',
  topicId: 'expressions',
  lessonId: EXPRESSIONS_LESSON,
  apply(p) {
    for (let i = 0; i < p.sides.length; i++) {
      const lin = toLinear(p.sides[i]);
      if (!lin) continue;
      const canonical = parse(linearToString(lin, variableOrder(p)));
      if (formatNode(canonical) === formatNode(p.sides[i])) continue;
      return {
        problem: replaceSide(p, i, canonical),
        reason: likeTermsReason(p.sides[i], p.variable),
      };
    }
    return null;
  },
};

export const expressionRules: Rule[] = [distributeRule, combineLikeTermsRule];

export function solveExpression(p: Problem): Solution {
  const { steps, final } = runRules(p, expressionRules);
  return {
    steps,
    answer: formatProblem(final),
    verified: sameValue(p.sides[0], final.sides[0], p.variables),
  };
}
