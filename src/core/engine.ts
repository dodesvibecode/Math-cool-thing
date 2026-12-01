import { formatProblem } from './format';
import type { Problem, Step } from './types';

export interface Rule {
  id: string;
  name: string;
  topicId: string;
  lessonId: string;
  /** Returns the rewritten problem and a plain-language reason, or null when the rule doesn't apply. */
  apply(p: Problem): { problem: Problem; reason: string } | null;
}

/** Applies the first applicable rule (in array order) repeatedly until none applies or maxSteps is hit. */
export function runRules(
  problem: Problem,
  rules: Rule[],
  maxSteps = 50,
): { steps: Step[]; final: Problem } {
  const steps: Step[] = [];
  let current = problem;
  while (steps.length < maxSteps) {
    let applied = false;
    for (const rule of rules) {
      const result = rule.apply(current);
      if (!result) continue;
      steps.push({
        ruleId: rule.id,
        ruleName: rule.name,
        reason: result.reason,
        before: formatProblem(current),
        after: formatProblem(result.problem),
        lessonId: rule.lessonId,
      });
      current = result.problem;
      applied = true;
      break;
    }
    if (!applied) break;
  }
  return { steps, final: current };
}
