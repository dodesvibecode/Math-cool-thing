# Grade Levels (BC) and Grade 10 Linear Functions and Systems Design

Date: 2026-12-01
Status: Draft, awaiting approval
Builds on: `2026-12-01-algebra-basics-design.md` (version 1, shipped)

## Intent and the why

The owner wants the tool organized by grade level, following the **British Columbia (BC) curriculum**, grades 10 to 12, **starting at Grade 10**. The long-term vision is still all of high-school math and beyond, in one connected tool.

This round does two things:

1. **Structure:** every topic is tagged with the BC grade and course it belongs to, and the website lets you browse by grade, opening on Grade 10.
2. **Content:** finish the Grade 10 topics that version 1 left half-built: linear functions and systems of linear equations.

## What BC says (verified against the official curriculum, pages dated 2016-2019, not re-checked for later revisions)

- Grade 9 Mathematics: multi-step linear equations (variables on both sides, rational coefficients), polynomial operations up to degree 2, whole-number exponents. No linear inequalities.
- **Grade 10 Foundations of Mathematics and Pre-calculus 10:** powers with integer exponents; prime factorization (GCF, LCM); functions and relations (domain, range, function notation); **linear functions** (slope, point-slope, slope-intercept and general forms, parallel and perpendicular lines); arithmetic sequences; **systems of linear equations** (graphically, by substitution, by elimination); multiplying polynomials; factoring polynomials (GCF, simple trinomials, difference of squares); primary trigonometric ratios; financial literacy.
- Grade 11 Pre-calculus 11: quadratic functions and equations; linear and quadratic inequalities; rational expressions.
- Grade 12 Pre-calculus 12: transformations, exponentials, logarithms, rational and polynomial functions, trigonometry, geometric sequences and series.
- Quadratics are **not** Grade 10 in BC.

Sources: https://curriculum.gov.bc.ca/curriculum/mathematics/9/core, .../mathematics/10/foundations-of-mathematics-and-pre-calculus, .../mathematics/11/pre-calculus, .../mathematics/12/pre-calculus

## Goals

1. **Grade metadata.** Each topic carries a grade (`basics`, 10, 11 or 12), the BC course name, and a short list of the BC content points it covers (wording taken from the official curriculum, not invented).
2. **Grade picker on the home page.** Tabs: Basics | 10 | 11 | 12, opening on 10. Each tab shows that grade's topic cards (title, BC content points covered, link to the topic's first lesson) and a "coming soon" list of planned topics from the official BC list. The chosen grade is part of the URL so the browser Back button works. The solver stays one box that detects what you typed.
3. **Tags for existing topics (by BC placement):** expressions and linear equations -> Basics (BC Grade 9); inequalities -> Grade 11 (BC Pre-calculus 11); lines and systems -> Grade 10.
4. **Lines topic extended (Grade 10 linear functions):**
   - Convert between slope-intercept (`y = mx + b`), point-slope (`y - y1 = m(x - x1)`) and general (`Ax + By + C = 0`) forms, with explained steps.
   - Slope from two points, and the line through two points (answer given in all three forms).
   - A line parallel or perpendicular to a given line, through a given point.
5. **Systems extended (Grade 10):** solve by elimination as well as substitution. After solving, the learner can switch method; both give the same answer. Graphical solving stays in the existing two-lines lesson.
6. **Lessons:** new lessons for line forms, parallel and perpendicular lines, and elimination. Each has an explanation and a hands-on widget (the elimination lesson may reuse the two-lines graph). Every new step links to a lesson that exists.
7. **Typed input** for the new problem types (examples; builder decides the exact grammar):
   - `y - 3 = 2(x - 1)` or `3x + 2y - 6 = 0`: an equation in x and y (shows all three forms).
   - `line through (1,2) and (3,8)`
   - `parallel to y = 2x + 1 through (4,3)`
   - `perpendicular to 3x + 2y = 6 through (4,3)`
   - Systems keep the existing syntax (`y=2x+1; y=-x+4`).
   - Phrases are case-insensitive and accept the unicode minus.

## Non-goals (this round)

- Other Grade 10 topics: powers and exponent laws, prime factorization, functions and relations, arithmetic sequences, polynomials (multiplying, factoring), trigonometric ratios, financial literacy. They appear in "coming soon" and are built in later rounds.
- Grade 11 and 12 content beyond showing the existing inequalities topic.
- Accounts, progress tracking, "items completed" counters, word problems, French, restricting the solver by grade.

## Anti-goals

- Claiming BC alignment that has not been checked: curriculum wording shown on the site must come from the official pages.
- Wrong math, or a guess presented as an answer. Same input must give the same steps; every answer is checked by plugging it back in.
- A grade picker that hides the solver or makes it slower to use.

## Constraints

All version 1 constraints still hold: browser-only static site, works offline and on phones and Chromebooks, TypeScript, English, MIT, tests first, same input gives the same steps, every answer verified by substitution, say "not supported yet" instead of guessing.

## Approaches considered

- **1. Tag topics by grade, extend lines and systems, add a grade picker (chosen).** Light, keeps the solver as one box. Does not track progress.
- **2. Model the BC curriculum as data** (each content item a record with rules and lessons, completion counts). More faithful but only pays off with accounts and progress, which are out of scope.
- **3. A grade-restricted solver.** Adds complexity for little learner benefit. Rejected.

Chosen: **1**, by the owner, who then chose to build **linear functions and systems first** (before polynomials).

## Decisions made

- Approach 1 and the content scope above (owner).
- Tab labels: Basics (Grade 9 and below) | 10 | 11 | 12; opens on 10 (owner asked to start at 10; Basics tab is the assistant's call so version 1 topics have a home).
- **Inequalities go under Grade 11**, because BC places linear inequalities in Pre-calculus 11 and not before. This differs from what the assistant first said ("Basics"); it was changed after checking the Grade 9 curriculum. The owner can overrule.

## Left to the builder

- Route format for the grade tabs, card visuals, and the exact grammar and parser for the typed phrases (suggest a small separate parser module with its own tests).
- How elimination chooses multipliers (suggest the smallest whole numbers that make a variable cancel) and how the method switch looks.
- Widget details for the new lessons and the lesson explanation text.
- Which short BC phrases appear on topic cards (verbatim from the curriculum pages, kept short).

## Calls made while writing this up (builder check, flagged for review)

- **Vertical lines** (`x = 4`) have no slope-intercept or point-slope form; show general form `x - 4 = 0` and say why the others don't apply. **Horizontal lines** (`y = 3`) have slope 0 and all forms work.
- Perpendicular to a horizontal line is vertical, and perpendicular to a vertical line is horizontal; the zero/undefined slope cases are handled explicitly, not by dividing by zero.
- Two identical points give an error ("a line needs two different points").
- A line "parallel through a point that is already on the line" returns the same line, and the steps say so.
- Slopes and constants stay exact fractions (`y - 3 = (2/3)(x - 1)`), never rounded decimals.
- Parallel lines and the same line in systems keep the existing "no solution" / "infinitely many" messages, for both methods.
- The grade tab is remembered only through the URL, not stored anywhere.
- Learner-facing curriculum text is limited to short phrases from the official pages; no invented standards.
