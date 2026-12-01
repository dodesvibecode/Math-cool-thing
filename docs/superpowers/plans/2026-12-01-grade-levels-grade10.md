# Grade Levels (BC) and Grade 10 Linear Functions and Systems Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tag every topic with its BC grade, add a grade picker (opening on Grade 10), and finish Grade 10 linear functions (forms, two-point lines, parallel and perpendicular) and systems (elimination).

**Architecture:** `Topic` gains `grade`, `course` and `bcContent`; a pure `topicsForGrade` feeds a grade picker rendered under the solver and driven by a hash route. Line geometry lives in one exact-fraction module (`lines/exact.ts`) used by a typed-phrase parser, a phrase solver and the lesson widgets. Elimination is a second solver for systems selected by a `method` option.

**Tech Stack:** unchanged (TypeScript, Vite, Vitest + jsdom, math.js fractions, JSXGraph, Playwright).

**Spec:** `docs/superpowers/specs/2026-12-01-grade-levels-grade10-design.md` (builds on the shipped version 1 code in `src/`).

## Global Constraints

- Browser-only static site, works offline and on phones and Chromebooks; TypeScript; English; MIT.
- Tests first; same input gives the same steps (no randomness, network or AI); every answer is verified by substitution; say "not supported yet" instead of guessing.
- Slopes and constants stay exact fractions, never rounded decimals.
- Curriculum wording shown on the site is short phrases copied from the official BC pages (https://curriculum.gov.bc.ca/curriculum/mathematics/9/core, `.../10/foundations-of-mathematics-and-pre-calculus`, `.../11/pre-calculus`, `.../12/pre-calculus`), never invented.
- The solver stays one box that detects what was typed; the grade picker must not hide it.
- Every step's `lessonId` resolves via `lessonById`.

## Review Focus

1. Vertical line (`x = 4`): no slope-intercept or point-slope form, general form `x - 4 = 0`, no NaN or crash. (Task 3, 6)
2. Perpendicular to a horizontal line is vertical, to a vertical line is horizontal, parallel to a vertical line works. (Task 3, 6)
3. Two identical points: a clear "needs two different points" message, not a line. (Task 3, 6)
4. Exact formatting with fractions and negatives: `y + 3 = 2(x + 1)`, `y - 3 = (2/3)(x - 1)`, never decimals. (Task 3)
5. Elimination edge cases: multipliers needed, negative coefficients, a zero coefficient (`x=1; y=2`), parallel and same lines giving the same messages as substitution. (Task 7)
Also: an unknown grade in the URL (`#/grade/99`) falls back to Grade 10 (Task 2); the tabs fit a 360px screen without sideways scrolling (Task 9).

---

### Task 1: Grade metadata on topics

**Files:**
- Modify: `src/core/topic.ts`, `src/topics/index.ts` (add fields, rename `lines` title to "Linear functions")
- Create: `src/topics/grades.ts`
- Test: `src/topics/grades.test.ts`

**Interfaces:**
- Produces (`topic.ts`): `type Grade = 'basics' | 10 | 11 | 12`; `Topic` gains `grade: Grade; course: string; bcContent: string[]`.
- Produces (`grades.ts`): `GRADES: Grade[]` (order `['basics', 10, 11, 12]`); `gradeLabel(g: Grade): string` (`'Basics'`, `'Grade 10'`...); `courseFor(g: Grade): string`; `topicsForGrade(g: Grade): Topic[]`; `comingSoon(g: Grade): string[]` (planned BC topics not built yet; Grade 10: powers and exponent laws, prime factorization, functions and relations, arithmetic sequences, multiplying polynomials, factoring polynomials, primary trigonometric ratios; Grade 11: quadratic functions and equations, rational expressions; Grade 12: transformations of functions, exponential functions and logarithms, polynomial and rational functions, trigonometry, geometric sequences and series; Basics: polynomials (up to degree 2), exponents. Financial literacy is deliberately left out).

- [ ] **Step 1: Write the failing test** `grades.test.ts`:
  - `topicsForGrade('basics').map(t => t.id)` equals `['expressions', 'linear-equations']`; `topicsForGrade(10)` equals `['lines', 'systems']`; `topicsForGrade(11)` equals `['inequalities']`; `topicsForGrade(12)` equals `[]`.
  - `GRADES` equals `['basics', 10, 11, 12]`; `gradeLabel(10)` is `'Grade 10'`; `gradeLabel('basics')` is `'Basics'`.
  - Every topic: `course` non-empty, `bcContent.length >= 1`, each phrase 1-90 characters; `topicsForGrade(10)` topics have course `'Foundations of Mathematics and Pre-calculus 10'`.
  - `comingSoon(10)` is non-empty and contains no entry matching `/financial/i`; `comingSoon(12).length >= 1`.
  - `topics.find(t => t.id === 'lines')!.title` is `'Linear functions'`.
- [ ] **Step 2:** Run `npx vitest run src/topics/grades.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement the types and `grades.ts`; fill each topic's `grade`, `course` and `bcContent` (copy 2-4 short phrases per topic from the official content pages listed in Global Constraints; expressions and linear-equations use "Mathematics 9", inequalities "Pre-calculus 11", lines and systems "Foundations of Mathematics and Pre-calculus 10").
- [ ] **Step 4:** Run `npm test`. Expected: all PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat(topics): BC grade, course and curriculum tags on every topic`

### Task 2: Grade route and grade picker

**Files:**
- Create: `src/ui/route.ts`, `src/ui/grades.ts`
- Modify: `src/ui/solver.ts` (signature, append picker), `src/main.ts` (use `parseRoute`), `src/ui/styles.css`
- Test: `src/ui/route.test.ts`, `src/ui/grades.test.ts` (jsdom)

**Interfaces:**
- Consumes: `GRADES`, `gradeLabel`, `courseFor`, `topicsForGrade`, `comingSoon`, `Grade`.
- Produces (`route.ts`): `type Route = { name: 'solver'; grade: Grade } | { name: 'lesson'; id: string }`; `parseRoute(hash: string): Route`; `gradeHref(g: Grade): string` (`'#/grade/10'`, `'#/grade/basics'`).
- Produces (`grades.ts`): `renderGradePicker(grade: Grade): HTMLElement` containing `[data-testid="grade-tabs"]` (one `<a>` per grade, `aria-current="page"` on the selected one, `href` from `gradeHref`), `[data-testid="topic-card"]` per topic (title, its `bcContent` as a list, a link to its first lesson `#/lesson/<id>`), and `[data-testid="coming-soon"]` listing `comingSoon(grade)` (omitted when empty).
- Produces: `renderSolver(root: HTMLElement, grade: Grade = 10): void`.

- [ ] **Step 1: Write the failing tests.** `route.test.ts`: `parseRoute('')` and `'#/'` give `{name:'solver', grade:10}`; `'#/grade/11'` gives grade 11; `'#/grade/basics'` gives `'basics'`; `'#/grade/99'` and `'#/grade/abc'` fall back to grade 10; `'#/lesson/two-lines'` gives `{name:'lesson', id:'two-lines'}`; `gradeHref(10)` is `'#/grade/10'`. `grades.test.ts` (jsdom): picker for 10 has 4 tabs labelled `Basics, Grade 10, Grade 11, Grade 12` with exactly one `aria-current` (Grade 10); 2 topic cards titled `Linear functions` and `Systems of equations`; every card link resolves with `lessonById`; picker for 12 has no cards and shows a coming-soon list; picker for 'basics' has cards for expressions and linear equations; `renderSolver(root)` output contains the Grade 10 tab selected and the `#problem` input before the tabs in document order.
- [ ] **Step 2:** Run `npx vitest run src/ui/route.test.ts src/ui/grades.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `renderSolver` appends the picker after the result section (solver first, grades below). `main.ts` calls `renderLesson` or `renderSolver(root, route.grade)` from `parseRoute(location.hash)`. Tabs wrap on narrow screens (flex-wrap).
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: PASS; existing `solver.test.ts` unchanged and green.
- [ ] **Step 5: Commit** `feat(ui): grade route and grade picker under the solver`

### Task 3: Exact line geometry and the three forms

**Files:**
- Create: `src/topics/lines/exact.ts`
- Modify: `src/topics/systems/solve.ts` (import `lineFromProblem`'s underlying standard-form helper from `exact.ts` instead of its private `standard`)
- Test: `src/topics/lines/exact.test.ts`

**Interfaces:**
- Produces: `interface Pt { x: Fraction; y: Fraction }`; `interface ExactLine { a: Fraction; b: Fraction; c: Fraction }` (meaning `a·x + b·y + c = 0`, `a` and `b` not both zero); `interface Forms { slopeIntercept: string | null; pointSlope: string | null; general: string }`;
  `lineFromProblem(p: Problem | { error: string }): ExactLine | { error: string }`;
  `slopeOf(l: ExactLine): Fraction | null` (null when vertical);
  `lineThrough(p1: Pt, p2: Pt): ExactLine | { error: string }` (error text contains `two different points` when equal);
  `parallelThrough(l: ExactLine, p: Pt): ExactLine`; `perpendicularThrough(l: ExactLine, p: Pt): ExactLine` (normal of the new line is `(b, -a)`);
  `onLine(l: ExactLine, p: Pt): boolean`; `formsOf(l: ExactLine, through?: Pt): Forms`.
- Format rules for `formsOf`: general form has integer coefficients with gcd 1 and a positive leading coefficient, zero terms omitted, `1` bare (`2x - y + 1 = 0`, `x - 4 = 0`). Slope-intercept uses the existing exact text (`y = -2x/3 + 2`). Point-slope is `y - y1 = m(x - x1)` through `through`, or through `(0, b)` when none is given; `y1 = 0` writes `y`, negative `y1` writes `y + |y1|`, `x1 = 0` writes `mx` with no brackets, negative `x1` writes `x + |x1|`, `m = 1` drops the coefficient, `m = -1` writes `-(x - x1)` (or `-x`), a fraction slope writes `(2/3)(x - 1)`, `m = 0` writes `y - y1 = 0`. Vertical lines give `slopeIntercept: null, pointSlope: null`.

- [ ] **Step 1: Write the failing tests.** Helper `P = (x: number | string, y: number | string): Pt => ({ x: fraction(x), y: fraction(y) })`. Table for `formsOf` (given the line, and the optional point):
  | line | through | slopeIntercept | pointSlope | general |
  |---|---|---|---|---|
  | `lineFromProblem(parse('y=2x+1'))` | none | `y = 2x + 1` | `y - 1 = 2x` | `2x - y + 1 = 0` |
  | `2x+3y=6` | none | `y = -2x/3 + 2` | `y - 2 = (-2/3)x` | `2x + 3y - 6 = 0` |
  | `lineThrough(P(1,2),P(3,8))` | `P(1,2)` | `y = 3x - 1` | `y - 2 = 3(x - 1)` | `3x - y - 1 = 0` |
  | `x=4` | none | `null` | `null` | `x - 4 = 0` |
  | `y=3` | none | `y = 3` | `y - 3 = 0` | `y - 3 = 0` |
  | `lineThrough(P(-1,-3),P(0,-1))` | `P(-1,-3)` | `y = 2x - 1` | `y + 3 = 2(x + 1)` | `2x - y - 1 = 0` |
  | `lineThrough(P('1/2',3),P('3/2',4))` | `P('1/2',3)` | `y = x + 5/2` | `y - 3 = x - 1/2` | `2x - 2y + 5 = 0` |
  | `y=x` | none | `y = x` | `y = x` | `x - y = 0` |
  Plus: `parallelThrough(y=2x+1, P(4,3))` has general `2x - y - 5 = 0`; `perpendicularThrough(3x+2y=6, P(4,3))` has general `2x - 3y + 1 = 0`; perpendicular to `y=3` through `P(4,3)` is `x - 4 = 0` (vertical); perpendicular to `x=2` through `P(4,5)` is `y - 5 = 0`; parallel to `x=2` through `P(4,5)` is `x - 4 = 0`; `lineThrough(P(2,1),P(2,5))` is `x - 2 = 0`; `lineThrough(P(1,2),P(1,2))` returns `{ error }` containing `two different points`; `slopeOf` of `x=4` is `null`; `lineFromProblem` of a non-equation (`y>2x`) or `2=3` returns `{ error }`.
- [ ] **Step 2:** Run `npx vitest run src/topics/lines/exact.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement with `toLinear`, `linearToString` and fraction helpers from `src/core/linear.ts`; no floating point.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS (systems tests still green after the import change).
- [ ] **Step 5: Commit** `feat(lines): exact line geometry and slope-intercept, point-slope and general forms`

### Task 4: Lessons and widgets for the new topics

**Files:**
- Create: `src/ui/widgets/lineForms.ts`, `src/ui/widgets/parallelPerpendicular.ts`
- Modify: `src/core/topic.ts` (`Lesson['widget']` adds `'line-forms' | 'parallel-perpendicular'`), `src/topics/lines/lesson.ts`, `src/topics/systems/lesson.ts`, `src/ui/widgets/index.ts`
- Test: `src/topics/registry.test.ts`, `src/ui/widgets/lineForms.test.ts` (jsdom)

**Interfaces:**
- Consumes: `formsOf`, `parallelThrough`, `perpendicularThrough`, `lineThrough` from `exact.ts`.
- Produces: new lessons `line-forms` (widget `'line-forms'`) and `parallel-perpendicular` (widget `'parallel-perpendicular'`) on the `lines` topic; lesson `elimination` (widget `'two-lines'`, its own explanation text) on `systems`; `formsFromPointSlope(m: string, x1: string, y1: string): Forms | { error: string }` exported from `lineForms.ts` (inputs are fraction or decimal strings).

- [ ] **Step 1: Write the failing tests.** `lineForms.test.ts`: `formsFromPointSlope('2','1','3')` equals `{ slopeIntercept: 'y = 2x + 1', pointSlope: 'y - 3 = 2(x - 1)', general: '2x - y + 1 = 0' }`; `formsFromPointSlope('-2/3','0','2').pointSlope` is `'y - 2 = (-2/3)x'` and `formsFromPointSlope('2/3','1','3').pointSlope` is `'y - 3 = (2/3)(x - 1)'`; `formsFromPointSlope('abc','1','1')` has `error`. Registry test additions: lesson ids `line-forms`, `parallel-perpendicular`, `elimination` resolve via `lessonById`, all lesson ids stay unique, `topicForLesson('elimination')!.id` is `'systems'`; `prerequisites('systems')` still includes `lines`.
- [ ] **Step 2:** Run `npx vitest run src/ui/widgets/lineForms.test.ts src/topics/registry.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `lineForms` widget: three number inputs (slope, x1, y1) and the three forms updating live (plain DOM). `parallelPerpendicular` widget: JSXGraph board (lazy import, same layout rules as `slopeSlider.ts`: sliders in a reserved band under the axes, vertical aspect ratio set in CSS) with a given line (sliders m, b), a draggable point P, and the parallel and perpendicular lines through P with their equations printed below. Write short lesson explanations in the style of the existing ones.
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lessons): line forms, parallel and perpendicular lines, elimination`

### Task 5: Typed line phrases

**Files:**
- Create: `src/topics/lines/phrases.ts`
- Test: `src/topics/lines/phrases.test.ts`

**Interfaces:**
- Consumes: `parseProblem`, `Pt`.
- Produces: `type LineRequest = { kind: 'through'; p1: Pt; p2: Pt } | { kind: 'parallel' | 'perpendicular'; to: Problem; through: Pt }`; `parseLinePhrase(text: string): LineRequest | { error: string } | null` (`null` means "not a line phrase", so the normal parser handles it).

- [ ] **Step 1: Write the failing tests** (Pt compared by `.toString()` of each fraction):
  - `'line through (1,2) and (3,8)'` and `'through (1, 2) and (3, 8)'` give `through` with points (1,2),(3,8).
  - `'Line Through (−1,2) AND (3,−8)'` (capitals, unicode minus) gives (-1,2),(3,-8).
  - `'through (1/2, 3) and (0.5, 4)'` gives x of `1/2` for both points.
  - `'parallel to y = 2x + 1 through (4,3)'` gives kind `parallel`, `to.kind === 'equation'`, through (4,3); `'line perpendicular to 3x+2y=6 through (4, 3)'` gives `perpendicular`.
  - `null` for `'2x+3=11'`, `'y=2x+1; y=3'`, `'x+y=5'`, `''`.
  - `{ error }` for: `'parallel to y=2x+1'` (message contains `through`), `'through (1,2)'` (contains `two points`), `'perpendicular to x^2=y through (1,1)'` (contains `not supported yet`), `'parallel to 2=3 through (1,1)'` (any non-empty error), `'through (1,2) and (3'` (non-empty error).
- [ ] **Step 2:** Run `npx vitest run src/topics/lines/phrases.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `parseLinePhrase`: normalize like the main parser (unicode minus, lowercase), recognise the three phrase shapes, parse each point's coordinates as integers, decimals or fractions, and reuse `parseProblem` for the `to` equation.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lines): parse typed line phrases`

### Task 6: Solving line phrases, and forms for typed equations

**Files:**
- Create: `src/topics/lines/phraseSolve.ts`
- Modify: `src/topics/lines/line.ts` (`solveLine` message lists all three forms), `src/topics/index.ts` (`solveAny` tries `parseLinePhrase` first and routes to `solveLinePhrase`)
- Test: `src/topics/lines/phraseSolve.test.ts`, additions to `src/topics/registry.test.ts`

**Interfaces:**
- Consumes: `LineRequest`, `exact.ts`, `Solution`, `Step`.
- Produces: `solveLinePhrase(req: LineRequest): Solution`. Step ids used: `slope-from-points`, `parallel-slope`, `perpendicular-slope`, `use-point-slope`, `to-slope-intercept`, `to-general-form`; lesson ids `line-forms` (forms steps) and `parallel-perpendicular` (parallel and perpendicular slope steps). `answer` is the slope-intercept text (`y = 3x - 1`), or `x = 4` / `y = 5` for vertical / horizontal lines; `message` lists the point-slope and general forms (`Point-slope form: ... General form: ...`) and, for vertical lines, says the line is vertical. `verified` is true only if the given point(s) lie on the result and, for parallel `a1·b2 − a2·b1 = 0`, for perpendicular `a1·a2 + b1·b2 = 0`.

- [ ] **Step 1: Write the failing tests** (via `solveAny` so routing is covered):
  - `'line through (1,2) and (3,8)'`: answer `y = 3x - 1`; message contains `y - 2 = 3(x - 1)` and `3x - y - 1 = 0`; step ids `['slope-from-points','use-point-slope','to-slope-intercept','to-general-form']`; verified true.
  - `'parallel to y = 2x + 1 through (4,3)'`: answer `y = 2x - 5`; step ids start with `parallel-slope`; message contains `y - 3 = 2(x - 4)`.
  - `'perpendicular to 3x+2y=6 through (4,3)'`: answer `y = 2x/3 + 1/3`; message contains `y - 3 = (2/3)(x - 4)` and `2x - 3y + 1 = 0`; first step id `perpendicular-slope`.
  - Perpendicular to `y=3` through `(4,3)`: answer `x = 4`, message contains `vertical`; perpendicular to `x=2` through `(4,5)`: answer `y = 5`; parallel to `x=2` through `(4,5)`: answer `x = 4`.
  - Parallel to `y=2x+1` through `(0,1)`: answer `y = 2x + 1` and message contains `already on`.
  - `'through (1,2) and (1,2)'`: `answer` null, message contains `two different points`.
  - `'through (2,1) and (2,5)'`: answer `x = 2`.
  - Typing the equation `y - 3 = 2(x - 1)` via `solveAny` gives answer `y = 2x + 1` and message containing `Point-slope form:` and `General form: 2x - y + 1 = 0`; typing `x = 4` message contains `General form: x - 4 = 0`.
  - Registry: every step of the three phrase examples links to an existing lesson.
- [ ] **Step 2:** Run `npx vitest run src/topics/lines/phraseSolve.test.ts src/topics/registry.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Explanations are plain language ("Perpendicular lines have slopes that are negative reciprocals"); handle zero and undefined slopes with explicit branches, never by dividing by zero; use `formsOf` for the forms text.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lines): solve through-points, parallel and perpendicular phrases; show all forms`

### Task 7: Elimination for systems

**Files:**
- Create: `src/topics/systems/elimination.ts`
- Modify: `src/topics/systems/solve.ts` (`solveSystem(p, method?)`), `src/topics/index.ts` (`solveAny` options)
- Test: `src/topics/systems/elimination.test.ts`, addition to `src/topics/properties.test.ts`

**Interfaces:**
- Produces: `type Method = 'substitution' | 'elimination'` (exported from `solve.ts`); `solveSystem(p: Problem, method: Method = 'substitution'): Solution`; `solveSystemByElimination(p: Problem): Solution`; `solveAny(text: string, options?: { method?: Method }): Solution | { error: string }`.
- Step ids and names: `scale-equation` / `Multiply the equation`, `add-equations` / `Add the equations`, `subtract-equations` / `Subtract the equations`, then the single-variable steps from `solveEquation`, then `back-substitute` / `Find y`; lesson ids `elimination` (scale/add/subtract) and the existing ones for the rest. The method eliminates `y` using the smallest whole-number multipliers; if `y` is missing from an equation it works with `x` instead; same message strings as substitution for parallel and same lines.

- [ ] **Step 1: Write the failing tests:**
  - `x+y=5; x-y=1`: step ids `['add-equations', ...]`, last id `back-substitute`, answer `x = 3, y = 2`, verified.
  - `2x+3y=12; 3x-2y=5`: first ids `['scale-equation','scale-equation','add-equations']`, answer `x = 3, y = 2`.
  - `2x+y=3; x-y=1`: answer `x = 4/3, y = 1/3`.
  - `x=1; y=2`: answer `x = 1, y = 2`.
  - Negative coefficients: `-2x+3y=7; 4x-y=1` gives the same answer as substitution.
  - `y=2x+1; y=2x+5` and `y=2x+1; 2y=4x+2` give messages containing `no solution` and `infinitely many` for both methods; `solveSystem(p, 'elimination').answer` equals `solveSystem(p).answer` for the example systems.
  - Property test (extend `properties.test.ts`, seeded like the existing ones, 300 random systems): elimination's answer string equals substitution's answer string, and `verified` is true whenever an answer exists.
  - `solveAny('x+y=5; x-y=1', { method: 'elimination' })` has a step with ruleId `add-equations`; without options it has `substitute`.
- [ ] **Step 2:** Run `npx vitest run src/topics/systems/elimination.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement with exact fractions from `exact.ts`/`linear.ts`; build each displayed equation as text and reuse `solveEquation` for the one-variable step.
- [ ] **Step 4:** Run `npm test`. Expected: PASS (including the property test).
- [ ] **Step 5: Commit** `feat(systems): elimination method`

### Task 8: Method switch in the solver page

**Files:**
- Modify: `src/ui/solver.ts`, `src/ui/styles.css`
- Test: `src/ui/solver.test.ts` additions

**Interfaces:**
- Consumes: `solveAny(text, { method })`, `parseProblem`.
- Produces: for system problems the result shows two buttons `[data-testid="method-substitution"]` and `[data-testid="method-elimination"]` (the active one has `aria-pressed="true"`); clicking one re-solves with that method. The chosen method is kept while the page is open and cleared by `forgetLastProblem()`.

- [ ] **Step 1: Write the failing tests** (jsdom): solving `x+y=5; x-y=1` shows both method buttons with substitution pressed; clicking elimination shows a step whose text contains `Add the equations` and still shows `x = 3, y = 2`; a non-system problem (`2x+3=11`) shows no method buttons; after clicking elimination and re-rendering the solver, elimination is still pressed; `forgetLastProblem()` resets it; `y = 2x + 1` (a line) shows no method buttons.
- [ ] **Step 2:** Run `npx vitest run src/ui/solver.test.ts`. Expected: FAIL on the new tests.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(ui): choose substitution or elimination for systems`

### Task 9: Browser tests and docs

**Files:**
- Modify: `e2e/smoke.spec.ts`, `CONTRIBUTING.md`, `README.md`

- [ ] **Step 1: Write the failing e2e tests** (add to `smoke.spec.ts`; the lesson-loop test also covers `line-forms`, `parallel-perpendicular`, `elimination`):
  - Home opens with the Grade 10 tab selected (`aria-current`) and two topic cards; clicking the Grade 11 tab shows the inequalities card and the URL ends `#/grade/11`; browser Back returns to Grade 10.
  - Typing `perpendicular to 3x+2y=6 through (4,3)` and solving shows `y = 2x/3 + 1/3` and the text `2x - 3y + 1 = 0`.
  - Typing `x+y=5; x-y=1`, then clicking the Elimination button shows `Add the equations` and `x = 3, y = 2`.
  - At 360px width, with the tabs and a result visible, `scrollWidth - innerWidth <= 0`.
- [ ] **Step 2:** Run `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e` (omit the variable in CI). Expected: the new tests FAIL until Tasks 1-8 are merged on this branch, then PASS; at this point all earlier e2e tests must still pass.
- [ ] **Step 3:** Update `CONTRIBUTING.md` ("Add a topic" now requires `grade`, `course` and `bcContent` copied from the official BC page, and a `comingSoon` entry removed when built) and `README.md` (grade picker, new typed phrases with one example each, a link to the BC curriculum).
- [ ] **Step 4:** Run `npm test && npm run build && npm run e2e`. Expected: all PASS.
- [ ] **Step 5: Commit** `test: browser tests for grades, line phrases and elimination; update docs`
