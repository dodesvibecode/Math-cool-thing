import type { MathNode } from 'mathjs';

export type { MathNode };

export type Relation = '=' | '<' | '<=' | '>' | '>=';
export type ProblemKind = 'expression' | 'equation' | 'inequality' | 'system';

export interface Problem {
  kind: ProblemKind;
  raw: string;
  /** Main variable (prefers x when two letters appear). */
  variable: string;
  /** All distinct variable letters found, sorted. */
  variables: string[];
  relation?: Relation;
  /** One node for an expression; [left, right] for an equation or inequality. */
  sides: MathNode[];
  /** The two equations of a system. */
  equations?: Problem[];
}

export interface Step {
  ruleId: string;
  ruleName: string;
  reason: string;
  before: string;
  after: string;
  lessonId: string;
}

export interface Solution {
  steps: Step[];
  answer: string | null;
  verified: boolean;
  /** Explains "no solution", "every number works" or "not supported". */
  message?: string;
}
