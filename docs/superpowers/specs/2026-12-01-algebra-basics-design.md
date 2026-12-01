# Open-Source Math Learning Tool: Algebra Basics (Version 1) Design

Date: 2026-12-01
Status: Draft, awaiting approval

## Intent and the why

An open-source tool that does two jobs that feed each other:

- **Learn:** interactive lessons where you change something (drag a slider, move a point) and see the result.
- **Solve:** you enter a problem and get the solution with every step explained. When you're stuck on a step, it links to the interactive lesson behind that step.

The long-term vision is all of math (grades 9-12 and beyond) in one connected place, instead of separate apps for graphing, solving and lessons. "All of math" is too big for one build, so version 1 is a first slice: **basic algebra**, built on a core that later topics reuse.

## Goals

- Version 1 covers basic algebra:
  1. Expressions: simplify, expand, combine like terms.
  2. Linear equations (including variables on both sides and fractions).
  3. Linear inequalities, including flipping the sign when multiplying or dividing by a negative.
  4. Graphing lines: slope, intercepts, y = mx + b.
  5. Systems of two linear equations.
- For each topic: type a problem, get a step-by-step solution, and have each step link to an interactive lesson. Each topic has at least one interactive lesson (e.g. a slope slider, a balance scale for equations).
- A shared core (parser, step engine, graphing and interactive building blocks) that every topic uses.
- Topics are separate modules that plug into the core. Each declares what it builds on, so a later topic can point learners back to the algebra underneath.
- Easy for outsiders to contribute: adding a topic or a step rule should not require touching other modules.

## Non-goals (version 1)

- Quadratics, polynomials, exponents, logarithms, trig, calculus (future modules).
- User accounts, saved progress, backend of any kind.
- A native phone app.
- Photo input / handwriting recognition.

## Anti-goals

- An answer machine that gives results without teaching.
- Wrong or non-reproducible math. Same input must always give the same steps.
- Anything requiring a server, a paid service, or installation to use.

## Constraints

- Runs entirely in the browser; deployable as a free static site.
- Works on phones, laptops and school Chromebooks; usable offline once loaded.
- Open-source licence (builder's call: MIT unless the owner says otherwise).
- Contributors should only need JavaScript/TypeScript.

## Approaches considered

- **A. In-browser, own step rules (chosen).** An existing library (math.js) parses input and checks answers. We write a small set (roughly 20-30 for v1) of named rules such as "subtract from both sides", "distribute", "flip the inequality". The solver applies them one at a time, and each rule links to its lesson. A graphing library (e.g. JSXGraph) drives graphs and sliders. Trade-off: we author the rules ourselves; harder topics later need more rules.
- **B. Python/SymPy behind a server.** More mathematical power, but needs a server (cost and effort for an open-source project), still returns answers rather than teaching steps so we would write step rules anyway, and is overkill for basics. Rejected for v1.
- **C. AI-written explanations.** Fast to build, but can be mathematically wrong, costs per use, and is not reproducible. Rejected.

Chosen: **A**, by the owner. SymPy-level power can later plug in as one module for harder topics without a rewrite.

## Decisions made

- Approach A, as above.
- Platform: website in the browser (assistant's call, owner did not object).
- Language: TypeScript (assistant's call).
- Static site, no accounts (assistant's call).
- Scope of version 1: the five topics listed under Goals (owner confirmed).

## Left to the builder

- Choice of web framework and build tooling.
- Exact parser/CAS library (math.js is the suggestion, not a requirement) and graphing library.
- The exact list of step rules and their wording, and the format for declaring "builds on" links between topics.
- Visual design and layout of the solver and lesson screens.
- Test strategy (suggestion: every step rule tested on worked examples, and every full solution checked by substituting the answer back).
- Project structure, licence file, contribution guide.

## Calls made while writing this up (builder check, flagged for review)

- **Input:** typed plain text (e.g. `2x+3=11`, `3(x-2) <= 9`) with a live rendered preview; a fancy math keyboard is out of scope for v1.
- **Language:** English only for v1.
- **Offline:** installable as a web app (PWA) so it works offline after first load.
- **Step engine:** applies rules one at a time, each step showing the rule name, the plain-language reason, and the expression before and after. If no rule applies, it says so rather than guessing.
- **Lessons:** "interactive lesson" for v1 means one hands-on widget per topic plus a short explanation; no quizzes or progress tracking.
- **Correctness check:** every solution is verified by substituting it back into the original problem.
- **Licence:** MIT.
