# Algebra Basics (Version 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-only, open-source math learning tool that solves basic algebra problems with explained steps and links each step to an interactive lesson.

**Architecture:** A shared core (parser, rule-based step engine, verification) that topics plug into. Each topic is a folder exporting a `Topic` (rules, lessons, "builds on" links). The UI is a static site that calls the core and renders steps and lesson widgets. Widget logic is kept as pure functions so it is unit-testable; rendering is checked by one browser smoke test.

**Tech Stack:** TypeScript, Vite, Vitest, math.js (parsing/evaluation), JSXGraph (graphs and sliders), vite-plugin-pwa (offline).

**Spec:** `docs/superpowers/specs/2026-12-01-algebra-basics-design.md`

## Global Constraints

- Runs entirely in the browser; deployable as a free static site; no backend, no accounts.
- Works on phones, laptops and school Chromebooks; usable offline after first load (PWA).
- TypeScript only; contributors need no other language.
- English only; MIT licence.
- Input is typed plain text (e.g. `2x+3=11`, `3(x-2) <= 9`) with a live rendered preview.
- Same input always gives the same steps (no randomness, no network, no AI).
- Every solution is verified by substituting the answer back into the original problem.
- Each step shows: rule name, plain-language reason, expression before and after.
- If no rule applies, say so; never guess.
- Version 1 topics only: expressions, linear equations, linear inequalities, graphing lines, systems of two linear equations. Each has at least one hands-on widget and a short explanation; no quizzes or progress tracking.

## Review Focus

1. Equations with no solution or infinitely many (`x+1=x+2`, `2x=2x`): must say "no solution" / "every number works", not crash or print `x = NaN`.
2. Unsupported input (`x^2=4`, `sin(x)=1`, empty string, `2+`): must say what isn't supported yet, never return a wrong answer.
3. Typing variants: `−` (unicode minus), `≤`/`≥`, `2x` vs `2*x`, `3(x-2)`, `x/2=3`, `-x=5`, decimals, spaces, uppercase `X`, a variable other than `x`.
4. Inequalities with a negative coefficient (`-2x > 6`): sign must flip, and the flip must be called out in the step.
5. Systems with parallel lines (no solution) or identical lines (infinitely many).

---

### Task 1: Project scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `src/smoke.test.ts`, `LICENSE` (MIT), `.gitignore`
- Modify: `README.md`

**Interfaces:**
- Produces: `npm test` (runs Vitest), `npm run dev`, `npm run build`.

- [ ] **Step 1: Write the failing test** `src/smoke.test.ts`: `test('test runner works', () => expect(1 + 1).toBe(2))`.
- [ ] **Step 2:** Run `npm test` before scaffolding. Expected: fails (no package.json).
- [ ] **Step 3:** Create the Vite + TypeScript project with Vitest, math.js and JSXGraph as dependencies, MIT `LICENSE`, and a README stating what the project is and how to run it.
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: both pass.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "chore: scaffold Vite + TypeScript + Vitest project"`

### Task 2: Core types and parser

**Files:**
- Create: `src/core/types.ts`, `src/core/parse.ts`
- Test: `src/core/parse.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  - `type Relation = '=' | '<' | '<=' | '>' | '>='`
  - `type ProblemKind = 'expression' | 'equation' | 'inequality' | 'system'`
  - `interface Problem { kind: ProblemKind; raw: string; variable: string; relation?: Relation; sides: MathNode[]; equations?: Problem[] }` — `sides` has one node for an expression, two (left, right) for an equation or inequality; `equations` holds the two parts of a system. `MathNode` is math.js's node type.
  - `interface Step { ruleId: string; ruleName: string; reason: string; before: string; after: string; lessonId: string }`
  - `interface Solution { steps: Step[]; answer: string | null; verified: boolean; message?: string }` — `message` explains "no solution", "every number works" or "not supported".
- Produces (`parse.ts`): `parseProblem(text: string): Problem | { error: string }`. Normalizes `−`→`-`, `≤`→`<=`, `≥`→`>=`, accepts implicit multiplication, detects the variable (single letter, case-insensitive), accepts a system as two problems separated by `;` or a newline.

- [ ] **Step 1: Write failing tests** in `parse.test.ts`: `'2x+3=11'` → kind `equation`, variable `x`; `'3(x-2) <= 9'` → kind `inequality`, relation `<=`; `'x − 1 ≥ 2'` → kind `inequality` (unicode); `'2x + 3x'` → kind `expression`; `'y=2x+1; y=-x+4'` → kind `system` with 2 equations; `'2y=8'` → variable `y`; `''` and `'2+'` → `{ error }` (non-empty string); `'x^2=4'` and `'sin(x)=1'` → `{ error }` mentioning "not supported yet".
- [ ] **Step 2:** Run `npx vitest run src/core/parse.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `parseProblem` and the types using math.js `parse`; reject non-linear terms (any power other than 1 on the variable, any function call) with the "not supported yet" error.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(core): problem types and parser`

### Task 3: Step engine and verification

**Files:**
- Create: `src/core/engine.ts`, `src/core/verify.ts`
- Test: `src/core/engine.test.ts`, `src/core/verify.test.ts`

**Interfaces:**
- Consumes: `Problem`, `Step`, `Solution` from Task 2.
- Produces (`engine.ts`):
  - `interface Rule { id: string; name: string; topicId: string; lessonId: string; apply(p: Problem): { problem: Problem; reason: string } | null }` — returns `null` when the rule doesn't apply.
  - `runRules(problem: Problem, rules: Rule[], maxSteps?: number): { steps: Step[]; final: Problem }` — applies the first applicable rule repeatedly (rules tried in array order) until none applies or `maxSteps` (default 50) is hit; records a `Step` for each.
- Produces (`verify.ts`): `verifyAnswer(original: Problem, variable: string, value: number): boolean` — substitutes `value` into every side and checks the relation (tolerance 1e-9).

- [ ] **Step 1: Write failing tests:** with two stub rules (`a` turns `x+0=5` into `x=5`; `b` never applies), `runRules` returns one step with `ruleId: 'a'`, `before: 'x + 0 = 5'`, `after: 'x = 5'`; a rule that always applies stops at `maxSteps`; `verifyAnswer(2x+3=11, 'x', 4)` is true and `…, 5` is false; `verifyAnswer(-2x>6, 'x', -4)` is true and `…, 0` is false.
- [ ] **Step 2:** Run `npx vitest run src/core`. Expected: FAIL.
- [ ] **Step 3:** Implement. Rendering `before`/`after` uses math.js `toString` with spaces around operators.
- [ ] **Step 4:** Run `npx vitest run src/core`. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(core): rule-based step engine and answer verification`

### Task 4: Expressions topic

**Files:**
- Create: `src/topics/expressions/rules.ts`, `src/topics/expressions/index.ts`
- Test: `src/topics/expressions/rules.test.ts`

**Interfaces:**
- Consumes: `Rule`, `runRules`, `Problem`.
- Produces: `expressionRules: Rule[]` (ids: `distribute`, `combine-like-terms`); `solveExpression(p: Problem): Solution`; `expressionsTopic: Topic` (type defined in Task 9; this task exports the object after Task 9 exists, so export `expressionRules` and `solveExpression` here and register the topic in Task 9).

- [ ] **Step 1: Write failing tests:** `solveExpression(parse('2x + 3x'))` → answer `5x`, steps include `combine-like-terms`; `'3(x-2)'` → answer `3x - 6`, steps include `distribute`; `'2(x+1) + 3x'` → answer `5x + 2`, in order distribute then combine; `'x + x - x'` → answer `x`; already-simple `'5x'` → zero steps, answer `5x`.
- [ ] **Step 2:** Run `npx vitest run src/topics/expressions`. Expected: FAIL.
- [ ] **Step 3:** Implement the two rules; `reason` strings are plain language ("Multiply 3 by each term inside the brackets").
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(topics): expressions rules`

### Task 5: Linear equations topic (with balance-scale model)

**Files:**
- Create: `src/topics/linear-equations/rules.ts`, `src/topics/linear-equations/balance.ts`
- Test: `src/topics/linear-equations/rules.test.ts`, `src/topics/linear-equations/balance.test.ts`

**Interfaces:**
- Consumes: `Rule`, `runRules`, `verifyAnswer`, `expressionRules`.
- Produces: `equationRules: Rule[]` (ids: `distribute`, `combine-like-terms`, `clear-fractions`, `move-variable-terms`, `move-constants`, `divide-both-sides`); `solveEquation(p: Problem): Solution`; `balanceState(p: Problem): { left: string; right: string }` and `applyToBothSides(p: Problem, op: '+' | '-' | '*' | '/', amount: number): Problem` for the balance-scale widget.

- [ ] **Step 1: Write failing tests:** `2x+3=11` → answer `x = 4`, verified, steps `move-constants` then `divide-both-sides`; `3x+2=x+10` → `x = 4`; `3(x-2)=9` → `x = 5`; `x/2=3` → `x = 6` (`clear-fractions` step); `-x=5` → `x = -5`; `0.5x=2` → `x = 4`; `y+7=10` → `y = 3`; **no solution** `x+1=x+2` → `answer: null`, `message` contains "no solution"; **every number** `2x=2x` → `message` contains "every number"; `balanceState` of `2x+3=11` → `{left:'2x + 3', right:'11'}`; `applyToBothSides(p,'-',3)` → equation `2x = 8`.
- [ ] **Step 2:** Run `npx vitest run src/topics/linear-equations`. Expected: FAIL.
- [ ] **Step 3:** Implement rules; `solveEquation` runs `equationRules`, then reads the answer or detects the no-solution / every-number cases, then calls `verifyAnswer` and sets `verified`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(topics): linear equations rules and balance-scale model`

### Task 6: Linear inequalities topic

**Files:**
- Create: `src/topics/inequalities/rules.ts`
- Test: `src/topics/inequalities/rules.test.ts`

**Interfaces:**
- Consumes: `equationRules`, `Rule`, `verifyAnswer`.
- Produces: `inequalityRules: Rule[]` (same ids as `equationRules`, plus `flip-inequality`, which fires inside the divide/multiply step when the amount is negative); `solveInequality(p: Problem): Solution`; `numberLineRange(answer: string): { from: number | null; to: number | null; closedFrom: boolean; closedTo: boolean }` for the number-line widget.

- [ ] **Step 1: Write failing tests:** `2x+3<11` → `x < 4`; `-2x>6` → `x < -3` and one step has `ruleId: 'flip-inequality'` with reason mentioning "negative"; `x/-2>=3` → `x <= -6`; `3x<=9` → `x <= 3`; `x+1<x+2` → message "every number works"; `x+1>x+2` → message "no solution"; `numberLineRange('x < 4')` → `{from:null,to:4,closedFrom:false,closedTo:false}`; `numberLineRange('x >= -1')` → `{from:-1,to:null,closedFrom:true,closedTo:false}`; verified true for a sample point inside the answer and false outside it.
- [ ] **Step 2:** Run `npx vitest run src/topics/inequalities`. Expected: FAIL.
- [ ] **Step 3:** Implement by reusing the equation rules with the relation carried along and flipped on negative multiply/divide.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(topics): inequalities with sign-flip rule`

### Task 7: Graphing lines topic

**Files:**
- Create: `src/topics/lines/line.ts`
- Test: `src/topics/lines/line.test.ts`

**Interfaces:**
- Consumes: `Problem`, `parseProblem`.
- Produces: `interface Line { slope: number | null; yIntercept: number | null; xIntercept: number | null; vertical: boolean }`; `describeLine(p: Problem): Line | { error: string }` (accepts equations in x and y such as `y=2x+1`, `2x+3y=6`, `x=4`); `lineFromSlopeIntercept(m: number, b: number): string` returns text like `y = 2x + 1`; `lineSteps(p: Problem): Step[]` rewriting to `y = mx + b` form with explained steps.

- [ ] **Step 1: Write failing tests:** `y=2x+1` → slope 2, yIntercept 1, xIntercept -0.5; `2x+3y=6` → slope -2/3, yIntercept 2, xIntercept 3; `x=4` → vertical true, slope null; `y=3` → slope 0, xIntercept null; `lineFromSlopeIntercept(-1,0)` → `y = -x`; `lineFromSlopeIntercept(0,5)` → `y = 5`; `describeLine` on `x^2+y=1` → `{error}`.
- [ ] **Step 2:** Run `npx vitest run src/topics/lines`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(topics): line description and slope-intercept form`

### Task 8: Systems of two equations topic

**Files:**
- Create: `src/topics/systems/solve.ts`
- Test: `src/topics/systems/solve.test.ts`

**Interfaces:**
- Consumes: `describeLine`, `Problem`, `Solution`.
- Produces: `solveSystem(p: Problem): Solution` (substitution method with explained steps; answer like `x = 1, y = 3`); `intersection(a: Line, b: Line): { x: number; y: number } | 'parallel' | 'same'` for the two-lines graph widget.

- [ ] **Step 1: Write failing tests:** `y=2x+1; y=-x+4` → `x = 1, y = 3`, verified in both equations; `x+y=5; x-y=1` → `x = 3, y = 2`; **parallel** `y=2x+1; y=2x+5` → `answer: null`, message contains "no solution"; **same line** `y=2x+1; 2y=4x+2` → message contains "infinitely many"; `intersection` agrees with these four cases.
- [ ] **Step 2:** Run `npx vitest run src/topics/systems`. Expected: FAIL.
- [ ] **Step 3:** Implement substitution: solve one equation for a variable, substitute, solve the resulting linear equation with `solveEquation`, back-substitute; verify in both original equations.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** — `feat(topics): systems of two linear equations`

### Task 9: Topic registry and lesson links

**Files:**
- Create: `src/core/topic.ts`, `src/topics/index.ts`, `src/topics/*/lesson.ts` (one per topic)
- Test: `src/topics/registry.test.ts`

**Interfaces:**
- Consumes: all topic exports from Tasks 4-8.
- Produces: `interface Lesson { id: string; title: string; explanation: string; widget: 'balance' | 'number-line' | 'slope-slider' | 'two-lines' | 'expression-tiles' }`; `interface Topic { id: string; title: string; buildsOn: string[]; lessons: Lesson[]; solve(p: Problem): Solution }`; `topics: Topic[]`; `solveAny(text: string): Solution | { error: string }` (parses, picks the topic by problem kind, solves); `lessonById(id: string): Lesson | undefined`; `prerequisites(topicId: string): Topic[]` (transitive "builds on").

- [ ] **Step 1: Write failing tests:** every `Step.lessonId` produced by every rule resolves via `lessonById`; no topic's `buildsOn` references a missing topic and there are no cycles; `prerequisites('systems')` includes `linear-equations` and `lines`; `solveAny('2x+3=11').answer` is `x = 4`; `solveAny('x^2=4')` returns `{ error }`.
- [ ] **Step 2:** Run `npx vitest run src/topics/registry.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement the types, one lesson file per topic (short explanation text plus widget id), and the registry.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** — `feat(core): topic registry with builds-on links and lesson ids`

### Task 10: Solver page and lesson widgets (UI)

**Files:**
- Create: `src/ui/solver.ts`, `src/ui/lesson.ts`, `src/ui/widgets/balance.ts`, `src/ui/widgets/numberLine.ts`, `src/ui/widgets/slopeSlider.ts`, `src/ui/widgets/twoLines.ts`, `src/ui/widgets/expressionTiles.ts`, `src/ui/styles.css`
- Modify: `index.html`, `src/main.ts`
- Test: `src/ui/solver.test.ts` (jsdom)

**Interfaces:**
- Consumes: `solveAny`, `lessonById`, `prerequisites`, `balanceState`/`applyToBothSides`, `numberLineRange`, `describeLine`/`lineFromSlopeIntercept`, `intersection`.
- Produces: `renderSolver(root: HTMLElement): void` — input box with live preview, "Solve" button, step list (rule name, reason, before → after, "Learn this" link per step), final answer with a "checked ✓" badge, a clear message for errors/no solution; hash routes `#/lesson/<lessonId>` render the lesson page with its widget and a "Builds on" list from `prerequisites`.

- [ ] **Step 1: Write failing tests** in `solver.test.ts` (jsdom): typing `2x+3=11` and clicking Solve shows 2 step elements and text `x = 4`; each step has an anchor whose `href` is `#/lesson/<id>` for an existing lesson; typing `x^2=4` shows text containing "not supported yet" and no steps; typing `x+1=x+2` shows "no solution".
- [ ] **Step 2:** Run `npx vitest run src/ui`. Expected: FAIL.
- [ ] **Step 3:** Implement the solver page and lesson page. Each widget is a function `mount(el: HTMLElement): void` that keeps its logic in the pure functions above; JSXGraph is used only inside `slopeSlider.ts` and `twoLines.ts`. Layout is single-column and usable at 360px width.
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: both PASS.
- [ ] **Step 5: Commit** — `feat(ui): solver page, lesson pages and widgets`

### Task 11: Offline support, browser check, contributor docs

**Files:**
- Create: `CONTRIBUTING.md`, `e2e/smoke.spec.ts`, `.github/workflows/ci.yml`
- Modify: `vite.config.ts`, `package.json`

**Interfaces:**
- Consumes: the built site from `npm run build`.

- [ ] **Step 1: Write failing test** `e2e/smoke.spec.ts` (Playwright): load the built site, type `3x-2=x+6`, click Solve, expect `x = 4` visible; open a "Learn this" link and expect the lesson page; at 360px viewport expect no horizontal scrollbar; after load, go offline and reload, expect the page still works.
- [ ] **Step 2:** Run `npx playwright test`. Expected: FAIL (no offline support yet).
- [ ] **Step 3:** Add `vite-plugin-pwa` (installable, precaches all assets); write `CONTRIBUTING.md` explaining how to add a step rule and a topic (the `Rule` and `Topic` shapes, where tests go); add a CI workflow running `npm test`, `npm run build`, and the Playwright smoke test.
- [ ] **Step 4:** Run `npm test && npm run build && npx playwright test`. Expected: all PASS.
- [ ] **Step 5: Commit** — `feat: offline support, smoke test, contributor docs`
