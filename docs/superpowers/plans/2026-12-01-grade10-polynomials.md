# Grade 10 Polynomials Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the BC Grade 10 topics "Multiplying polynomials" and "Factoring polynomials" (one variable): explained steps for expanding products, powers and sums of products, and for factoring (common factor, difference of squares, trinomials by the ac method), each linked to lessons, with two interactive widgets.

**Architecture:** A new exact polynomial module (`src/topics/polynomials/poly.ts`, fractions from math.js, no floating point) reads a math.js node into a canonical polynomial. `expand.ts` and `factor.ts` build `Step[]` from it. Polynomials never go through the linear-only `parseProblem`; `solveAny` tries a polynomial request first (`polyRequest.ts`), and only when `parseProblem` would reject the text (degree above 1) or the text starts with `factor`. Existing linear behaviour is untouched. Verification is independent of the polynomial module: the answer is parsed by math.js and compared with the original at many points via `sameValue`.

**Tech Stack:** TypeScript, math.js 15 (`fraction`, `parse`), Vitest (jsdom for widgets), Playwright e2e, existing topic registry and lesson/widget system.

**Spec:** No separate design doc: the human partner chose "dive in" after the scope was agreed in chat (multiply and factor together; typed `(x+2)(x+3)` expands, `factor x^2+5x+6` factors; area-model picture; every answer checked by multiplying back). Rulings are recorded in the ledger. BC course: Foundations of Mathematics and Pre-calculus 10; content phrases "multiplying polynomials" and "factoring polynomials" from the BC Grade 10 page.

## Global Constraints

- One variable per problem (any single letter, default `x`). Two letters fall through to the existing unsupported message.
- Exact arithmetic only (math.js `Fraction`); display with `fractionToString` rules: `x^2/2`, `3x/2`, negative as ` - `.
- Display text: `x^2 + 5x + 6` (no spaces around `^`, coefficient 1 omitted, `-x` not `-1x`), sorted by descending power.
- Maximum degree of any polynomial handled: 12; at most 6 as an exponent on a bracket.
- Quadratics factor over the integers only. Anything else is reported honestly (`prime`, or "I can factor common factors and quadratics so far"), never a wrong answer.
- Every `Step.lessonId` must resolve via `lessonById`. New lesson ids: `multiplying-polynomials`, `factor-common`, `factor-trinomials`, `difference-of-squares`. Combine-like-terms steps reuse `expressions-tiles`.
- Grade tags: both new topics `grade: 10`, `course: 'Foundations of Mathematics and Pre-calculus 10'`; remove "multiplying polynomials" and "factoring polynomials" from `comingSoon(10)`.
- Commit messages end with the attribution lines in the session reminder.

## Review Focus

- Leading negative coefficient: `factor -x^2+4` gives `-(x - 2)(x + 2)`; `factor -2x^2-4x` gives `-2x(x + 2)` (task 3).
- Common factor containing a power of x: `factor 6x^3+9x^2` gives `3x^2(2x + 3)` (task 3).
- Prime quadratic and non-quadratic: `factor x^2+x+1` says it cannot be factored with whole numbers; `factor x^3+1` says it only handles common factors and quadratics, answer still the common-factor form (task 3).
- Results that cancel to zero or a constant: `(x+1)(x-1)-x^2+1` expands to `0`; `factor 0` and `factor 5` do not crash (tasks 2, 3).
- Fraction and decimal coefficients and large powers: `(x/2+1)(x/2-1)`, `(x+1)^6`, `(100000x+1)^2` expand exactly with no exponent notation (task 2).
- Bad or mixed input: `(x+y)(x-y)` and `x^2+` and `factor x^2=4` give a readable message, not an exception (task 4).

---

### Task 1: Exact polynomial arithmetic

**Files:**
- Create: `src/topics/polynomials/poly.ts`
- Test: `src/topics/polynomials/poly.test.ts`

**Interfaces:**
- Produces: `interface Mono { coef: Fraction; exp: number }`; `type Poly = Mono[]` (canonical: like terms combined, no zero coefficients, sorted by `exp` descending; `[]` is zero); `const MAX_DEGREE = 12`;
  `toPoly(node: MathNode): { poly: Poly; variable: string } | null` (null if the node is not a polynomial in one letter within `MAX_DEGREE`; variable defaults to `'x'` for constants; supports + - * unary, brackets, implicit multiplication, division by a nonzero constant, integer powers 0..12 of any polynomial);
  `polyAdd(a: Poly, b: Poly): Poly`; `polyMul(a: Poly, b: Poly): Poly`; `polyNeg(a: Poly): Poly`; `scalePoly(a: Poly, k: Fraction): Poly`; `degreeOf(a: Poly): number` (-1 for zero); `polyEquals(a: Poly, b: Poly): boolean`; `canonical(ms: Mono[]): Poly`;
  `monosToString(ms: Mono[], v: string): string` (given order, not combined: `x^2 + 3x + 2x + 6`; zero list gives `0`); `polyToString(p: Poly, v: string): string` (= `monosToString` of the canonical poly).

- [ ] **Step 1: Write the failing tests** (`parse` from mathjs to build nodes):
  - `toPoly(parse('(x+2)(x+3)'))` renders `x^2 + 5x + 6`; `2x^2 - x^2 + 3` renders `x^2 + 3`; `x*x*x` renders `x^3`; `(x+1)^3` renders `x^3 + 3x^2 + 3x + 1`; `-x^2` renders `-x^2`; `x^2/2 + x/3` renders `x^2/2 + x/3`; `0.5x^2` renders `x^2/2`; `(x - x)` renders `0` and `degreeOf` is -1; `5` has variable `x` and renders `5`; `t^2 + 1` has variable `t`.
  - `null` for `x^2 + y`, `1/x`, `x^-1`, `x^0.5`, `x^13`, `sin(x)`, `x^x`. `toPoly(parse('(x+1)^7'))` is not null (the 6th-power limit is enforced by the caller in task 2).
  - `monosToString([{coef:1,exp:2},{coef:3,exp:1},{coef:2,exp:1},{coef:6,exp:0}], 'x')` is `x^2 + 3x + 2x + 6`; negative coefficients render ` - `; `polyMul` of `(x - 1)` and `(x + 1)` equals `x^2 - 1`; `polyEquals` is true for equal polys and false otherwise.
- [ ] **Step 2:** Run `npx vitest run src/topics/polynomials/poly.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement with `fraction`, `add`, `multiply`, `isZero` from math.js; walk the node like `toLinear` in `src/core/linear.ts`; a power node accepts a constant integer exponent only; string rules in Global Constraints (reuse `fractionToString` and `parts` from `src/core/linear.ts`).
- [ ] **Step 4:** Run the file again. Expected: PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat(polynomials): exact one-variable polynomial arithmetic`

### Task 2: Expanding products, with steps

**Files:**
- Create: `src/topics/polynomials/expand.ts`
- Test: `src/topics/polynomials/expand.test.ts`

**Interfaces:**
- Consumes: Task 1 exports; `formatNode` from `src/core/format.ts`; `sameValue(a: MathNode, b: MathNode, variables: string[]): boolean` from `src/core/verify.ts`; `Solution`, `Step`.
- Produces: `solveExpansion(node: MathNode, text: string): Solution` (`text` is what the user typed, used as the first `before`). Step ids: `multiply-polynomials` (lesson `multiplying-polynomials`) and `combine-like-terms` (lesson `expressions-tiles`, name `Combine like terms`). `answer` is the canonical polynomial text; `verified` comes from `sameValue(node, parse(answer), [variable])`. When the node is not a polynomial: `answer: null` and a message (`That is not a polynomial in one variable that I can expand.`). When the expression is already canonical: no steps, `message` `Nothing to do: that is already as simple as it gets.`.

Method: split the top level into signed terms (add, subtract, unary minus; a bracketed sum is NOT split). Each term becomes a chain of factors: product nodes are flattened, `base^n` (n integer 2..6, n above 6 gives the message `I can expand a bracket up to the 6th power.`) becomes n copies of the base, numbers and single monomials are merged into one monomial factor, a bracket becomes one Poly factor. Then, looping:
1. While some term has two or more factors and at least one factor has more than one term: take the first such term. If it has exactly two factors, replace it with their raw (uncombined) product terms, in order of the first factor's terms then the second's: step `multiply-polynomials`, reason `Multiply each term in one bracket by each term in the other` (or `Multiply the monomial by each term in the bracket` when one factor is a single term). If it has more than two, multiply the first two factors and combine them into one factor: step `multiply-polynomials`, reason `Multiply the first two brackets and combine like terms`.
2. Finally, if the expression text differs from the canonical polynomial, one `combine-like-terms` step (reason like the existing `likeTermsReason`: `Add the x^2 terms together` is not needed, use `Add the like terms together`).
`before`/`after` are the whole expression text at that moment.

- [ ] **Step 1: Write the failing tests:**
  - `(x+2)(x+3)`: ids `['multiply-polynomials','combine-like-terms']`, first `after` `x^2 + 3x + 2x + 6`, answer `x^2 + 5x + 6`, verified true.
  - `(x-4)(x+4)`: answer `x^2 - 16`; `(x+3)^2`: answer `x^2 + 6x + 9`; `(2x-1)(3x+5)`: answer `6x^2 + 7x - 5`; `3x(x-2)`: ids `['multiply-polynomials']` only (3x^2 - 6x is already canonical, and the step's reason mentions `monomial`), answer `3x^2 - 6x`; `-(x+1)(x-2)`: answer `-x^2 + x + 2`; `(x+1)(x+2)(x+3)`: answer `x^3 + 6x^2 + 11x + 6` with at least three steps; `(x+1)(x+2) + 3x`: answer `x^2 + 6x + 2`; `x^2 + 3x^2`: ids `['combine-like-terms']`, answer `4x^2`; `x^2`: no steps, message contains `already`.
  - Exactness: `(x/2+1)(x/2-1)` answer `x^2/4 - 1`; `(x+1)^6` coefficients `x^6 + 6x^5 + 15x^4 + 20x^3 + 15x^2 + 6x + 1`; `(100000x+1)^2` answer `10000000000x^2 + 200000x + 1` (no `e+`).
  - `(x+1)(x-1)-x^2+1`: answer `0`, verified true; `(x+1)^7` has `answer` null and the 6th-power message; `x^2 + y` has `answer` null (not a polynomial in one variable).
  - Every step of every example above links to a lesson in `lessonById` is asserted in task 4 (registry); here assert `lessonId` is one of the two ids.
- [ ] **Step 2:** Run `npx vitest run src/topics/polynomials/expand.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `solveExpansion` as described above.
- [ ] **Step 4:** Run the file and `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(polynomials): expand products and powers with steps`

### Task 3: Factoring, with steps

**Files:**
- Create: `src/topics/polynomials/factor.ts`
- Test: `src/topics/polynomials/factor.test.ts`

**Interfaces:**
- Consumes: Task 1 exports, `sameValue`, `formatNode`.
- Produces: `solveFactoring(node: MathNode, text: string): Solution`. Step ids and lessons: `factor-common` (name `Take out the common factor`, lesson `factor-common`); `difference-of-squares` (name `Difference of squares`, lesson `difference-of-squares`); `find-two-numbers` (name `Find two numbers`, lesson `factor-trinomials`, used when the leading coefficient is 1: `x^2 + 5x + 6` to `(x + 2)(x + 3)`, reason names the pair: `Find two numbers that multiply to 6 and add to 5: 2 and 3`); for a leading coefficient other than 1 the ac method: `find-two-numbers` (reason `Find two numbers that multiply to a·c = 6 and add to b = 7: 1 and 6`, `after` is the same polynomial), `split-middle-term` (`2x^2 + 7x + 3` to `2x^2 + x + 6x + 3`), `group-and-factor` (to `x(2x + 1) + 3(2x + 1)`, signs shown as ` - 3(2x + 1)`), `common-bracket` (to `(x + 3)(2x + 1)`); all lesson `factor-trinomials`.
- Behaviour: pull out the greatest common factor including the lowest power of the variable and, when the leading coefficient is negative, a `-1`. Fractions: scale to integers first for the search (a polynomial with fraction coefficients gets its common denominator pulled out as `1/d` factor in the first step). Then the remaining polynomial: degree 2 with `b = 0` and `a`, `-c` perfect squares gives the difference of squares; degree 2 otherwise by the ac method; degree 0 or 1 is done. A degree-2 polynomial with no integer pair gets `message` `This can't be factored using whole numbers (it is prime).` and `answer` is the current form. Degree 3 or more after the common factor: `answer` is the common-factor form and `message` `I can factor common factors and quadratics so far.`. Constants, zero and degree-1 input give no steps and a message (`Nothing to factor` style, any non-empty text). Final answer text: factors in order common factor, then brackets sorted by their constant term ascending when they differ, repeated brackets written as `(x + 3)^2`; `-(x - 2)(x + 2)` when the common factor is exactly -1, `-2x(x + 2)` otherwise. `verified` is `sameValue(node, parse(answer), [variable])`.

- [ ] **Step 1: Write the failing tests** (answer text, then step ids):
  - `x^2+5x+6` gives `(x + 2)(x + 3)`, ids `['find-two-numbers']`; `x^2-5x+6` gives `(x - 3)(x - 2)`; `x^2+x-6` gives `(x - 2)(x + 3)`; `x^2-9` gives `(x - 3)(x + 3)`, ids `['difference-of-squares']`; `x^2+6x+9` gives `(x + 3)^2`; `2x^2+7x+3` gives `(x + 3)(2x + 1)` with ids `['find-two-numbers','split-middle-term','group-and-factor','common-bracket']`; `6x^2-5x-4` gives `(2x + 1)(3x - 4)`; `4x^2-25` gives `(2x - 5)(2x + 5)`; `3x+6` gives `3(x + 2)`, ids `['factor-common']`; `6x^3+9x^2` gives `3x^2(2x + 3)`; `2x^2+10x+12` gives `2(x + 2)(x + 3)` with ids starting `factor-common`; `-x^2+4` gives `-(x - 2)(x + 2)`; `-2x^2-4x` gives `-2x(x + 2)`; `x^2/2 - 2` gives `(1/2)(x - 2)(x + 2)`.
  - Non-answers: `x^2+x+1` has message containing `prime`; `x^3+1` has message containing `common factors and quadratics`; `x^4-1` has the same message and answer `x^4 - 1`; `5`, `0` and `x` return without throwing and with a non-empty message.
  - `verified` is true for every factorable example above.
  - Property test (seeded LCG like `src/topics/properties.test.ts`, 300 cases): pick integers `p,q,r,s` in -6..6 with `p,r != 0` and `q,s` any, expand `(px+q)(rx+s)` with `polyMul`, render it, `solveFactoring` of that text must have `verified` true and an answer that expands (via `solveExpansion`) back to the same polynomial text.
- [ ] **Step 2:** Run `npx vitest run src/topics/polynomials/factor.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement with `bigint`-safe integer helpers (gcd on `Fraction` numerators and denominators from `parts`); search the integer pair for the ac method over the divisors of `|a·c|`; build the grouped form from the first group's gcd as in the plan note: with `g1 = gcd(a, r)`, first bracket `(a/g1)x + r/g1`, `g2 = s·g1/a`, result `(g1·x + g2)((a/g1)x + r/g1)`; make `a > 0` first by taking out `-1`.
- [ ] **Step 4:** Run the file and `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(polynomials): factor common factors, differences of squares and trinomials`

### Task 4: Routing, topics, lessons and grade tags

**Files:**
- Create: `src/topics/polynomials/polyRequest.ts`, `src/topics/polynomials/lesson.ts`
- Modify: `src/core/parse.ts` (export `normalize`), `src/core/topic.ts` (`Lesson['widget']` adds `'area-model' | 'factor-practice'`), `src/topics/index.ts` (two topics, `solveAny` routing), `src/topics/grades.ts` (`comingSoon(10)` drops the two), `src/ui/solver.ts` (two example chips: `(x+2)(x+3)` and `factor x^2+5x+6`), `src/ui/widgets/index.ts` (cases for the two new widgets; they are created in task 5, so add the cases there and keep this task's tests free of them)
- Test: `src/topics/polynomials/polyRequest.test.ts`, edits to `src/topics/grades.test.ts` and `src/topics/registry.test.ts`

**Interfaces:**
- Consumes: Tasks 1-3; `normalize` from `parse.ts`; `parseProblem`.
- Produces: `parsePolyRequest(text: string): { kind: 'expand' | 'factor'; node: MathNode; text: string } | { error: string } | null` (null = not a polynomial request, so the existing parser handles it). Rules after `normalize`: text containing `;`, `=`, `<` or `>` gives null unless it starts with `factor`, in which case a relation gives `{ error: 'Factoring works on an expression, not an equation.' }`; `factor <expr>` (also `factorise`, `factorize`, `factor:`) gives kind `factor` when `<expr>` parses as a polynomial, else `{ error }` explaining; otherwise, when `parseProblem(text)` is an error and `parse(text)` succeeds and `toPoly` succeeds, kind `expand`; a text that parses but has two letters or is not a polynomial gives null (the existing message shows). Lessons: `multiplying-polynomials` (widget `area-model`), `factor-common` and `difference-of-squares` and `factor-trinomials` (widget `factor-practice`), with plain-language explanations. Topics: `{ id: 'multiplying-polynomials', title: 'Multiplying polynomials', grade: 10, course: FMP10, bcContent: ['multiplying polynomials', 'expanding products of binomials'], buildsOn: ['expressions'] }` and `{ id: 'factoring-polynomials', title: 'Factoring polynomials', grade: 10, ..., bcContent: ['factoring polynomials', 'common factors, trinomials and differences of squares'], buildsOn: ['multiplying-polynomials'] }`, each with a `solve(p)` that calls the matching solver on the problem's text (the typed route never uses it). `solveAny` tries `parsePolyRequest` before the line phrases.

- [ ] **Step 1: Write the failing tests:**
  - `parsePolyRequest`: `(x+2)(x+3)` is kind `expand`; `x^2 + 3x^2` expand; `Factor X^2+5X+6` is kind `factor`; `factorise x^2-9` is factor; `2x+3` null; `2x+3=11` null; `y=2x+1; y=3` null; `x^2=4` null; `factor x^2=4` has `error`; `(x+y)(x-y)` null; `factor (x+y)(x-y)` has `error`; `factor` alone has `error`; `` is null.
  - Via `solveAny`: `(x+2)(x+3)` answer `x^2 + 5x + 6`; `factor x^2+5x+6` answer `(x + 2)(x + 3)`; `x^2+` returns `{ error }` (the existing parse error); `x^2=4` still returns the existing not-supported error; all earlier line, system and equation examples unchanged (existing tests stay green).
  - Registry: every step of `(x+2)(x+3)`, `(x+1)(x+2)(x+3)`, `3x(x-2)`, `factor x^2+5x+6`, `factor 2x^2+7x+3`, `factor x^2-9`, `factor 6x^3+9x^2` links via `lessonById`; lesson ids stay unique; `topicForLesson('factor-trinomials')!.id` is `'factoring-polynomials'`; `prerequisites('factoring-polynomials')` includes `multiplying-polynomials` and `expressions`.
  - `grades.test.ts`: `topicsForGrade(10)` ids are `['lines','systems','multiplying-polynomials','factoring-polynomials']`; `comingSoon(10)` has no entry matching `/polynomials/i`.
- [ ] **Step 2:** Run `npx vitest run src/topics`. Expected: FAIL on the new tests.
- [ ] **Step 3:** Implement. Keep `widget` cases for the two new widgets out of `mountWidget` until task 5, but include the new union members in `Lesson['widget']` now (a lesson whose widget is not yet mounted must not break the lesson-loop e2e; task 5 finishes before e2e runs).
- [ ] **Step 4:** Run `npm test`. Expected: PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat(topics): multiplying and factoring polynomials in Grade 10, with routing`

### Task 5: Widgets

**Files:**
- Create: `src/ui/widgets/areaModel.ts`, `src/ui/widgets/factorPractice.ts`
- Modify: `src/ui/widgets/index.ts`, `src/ui/styles.css`
- Test: `src/ui/widgets/areaModel.test.ts` (jsdom), `src/ui/widgets/factorPractice.test.ts` (jsdom)

**Interfaces:**
- Consumes: `solveAny`, `polyToString`, `polyMul`, `toPoly`.
- Produces: `areaModel.ts` exports `areaCells(a: string, b: string): { cells: string[][]; sum: string } | { error: string }` (inputs are polynomial text, e.g. `x+2` and `x+3`: `cells[i][j]` is the product of term `i` of the first and term `j` of the second, `sum` the combined result) and `mount(el)`: two text inputs (defaults `x + 2`, `x + 3`) and a table of cells coloured per row, with the sum printed below, updating on input. `factorPractice.ts` exports `mount(el)`: one text input (default `x^2 + 5x + 6`), and below it the steps of `solveAny('factor ' + input)` as a list (rule name, before, after) plus the answer; errors shown as a message.

- [ ] **Step 1: Write the failing tests:** `areaCells('x+2','x+3')` gives cells `[['x^2','3x'],['2x','6']]` and sum `x^2 + 5x + 6`; `areaCells('2x-1','x+4')` has first row `['2x^2','8x']` and second row `['-x','-4']`; `areaCells('x+','x')` has `error`; mounting `areaModel` shows a table with 4 cells and the sum; changing an input to `x - 1` updates the table; mounting `factorPractice` shows `(x + 2)(x + 3)`; typing `x^2+x+1` shows `prime`; typing garbage shows a message and no exception.
- [ ] **Step 2:** Run `npx vitest run src/ui/widgets`. Expected: FAIL.
- [ ] **Step 3:** Implement with plain DOM helper `h` from `src/ui/dom.ts`, no graphing library. Add the two `mountWidget` cases (dynamic import). Table styling: `border-collapse`, cell padding, first row and column bold; works at 360px width without horizontal page scroll (wrap the table in `overflow-x: auto`).
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(lessons): area model and factoring practice widgets`

### Task 6: Browser tests and docs

**Files:**
- Modify: `e2e/smoke.spec.ts`, `README.md`, `CONTRIBUTING.md` (only if the "Add a topic" text needs a mention of phrase-style topics; otherwise leave)

- [ ] **Step 1: Write the e2e tests** (add to `smoke.spec.ts`): the lesson-loop test also visits `multiplying-polynomials`, `factor-common`, `factor-trinomials`, `difference-of-squares`; typing `(x+2)(x+3)` and solving shows `x^2 + 5x + 6` and the step names `Combine like terms`; typing `factor 2x^2+7x+3` shows `(x + 3)(2x + 1)` and the Grade 10 tab lists four topic cards (`Linear functions`, `Systems of equations`, `Multiplying polynomials`, `Factoring polynomials`); at 360px width with the `factor 2x^2+7x+3` result visible `scrollWidth - innerWidth <= 0`; the area-model lesson shows a table.
- [ ] **Step 2:** Run `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e`. Expected: all PASS (tasks 1-5 are already on the branch).
- [ ] **Step 3:** README: add `(x+2)(x+3)` and `factor x^2+5x+6` to "What you can type" and name polynomials in the Grade 10 summary.
- [ ] **Step 4:** Run `npm test && npm run build && npm run e2e`. Expected: all PASS.
- [ ] **Step 5: Commit** `test: browser tests for polynomials; update docs`
