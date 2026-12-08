# Contributing

Thanks for helping! Everything is TypeScript and runs in the browser. You do not need to know any other language.

```bash
npm install
npm test        # unit tests (Vitest)
npm run dev     # local site
npm run e2e     # real-browser tests (Playwright); first run: npx playwright install chromium
```

## How it fits together

- `src/core/` is shared by every topic: the parser (`parse.ts`), the step engine (`engine.ts`), exact fraction arithmetic (`linear.ts`) and answer checking (`verify.ts`).
- `src/topics/<topic>/` holds one topic's rules, its lesson text and any pure logic its widget needs.
- `src/topics/index.ts` is the registry. It lists the topics, what each one **builds on**, and routes typed input to the right topic.
- `src/ui/` is the website: the solver page, lesson pages and widgets.

## Add a step rule

A rule is one small, named move that explains itself. It lives in a topic's `rules.ts`:

```ts
import type { Rule } from '../../core/engine';

export const myRule: Rule = {
  id: 'my-rule',                 // unique, kebab-case
  name: 'Short name shown to learners',
  topicId: 'linear-equations',
  lessonId: 'balance-scale',     // must be a real lesson id
  apply(p) {
    // return null when the rule does not apply
    // otherwise return the rewritten problem and a plain-language reason
    return { problem: rewritten, reason: 'Subtract 3 from both sides' };
  },
};
```

Then add it to the topic's rule list **in the position it should be tried**. The engine applies the first rule that fits, over and over, until none do. Write a test with the exact `reason`, `before` and `after` text you expect, and watch it fail before you write the rule.

## Add a topic

1. Create `src/topics/<id>/` with `rules.ts` (or a solver), `lesson.ts` (one `Lesson` with a short explanation) and tests.
2. Register it in `src/topics/index.ts` with `buildsOn: [...]` listing the topic ids it needs first, plus `grade` (`'basics'`, 10, 11 or 12), `course` (the BC course name) and `bcContent` (2-4 short phrases copied from the official [BC curriculum](https://curriculum.gov.bc.ca/curriculum/mathematics) content page for that course) and `example` (one problem to type: it becomes the example chip for that grade and a line in "What can I type?", and a test checks it solves). If the topic was listed in `comingSoon` in `src/topics/grades.ts`, remove that entry.
3. If the lesson needs a new widget, add it in `src/ui/widgets/` and to `mountWidget`. Keep its logic in a pure function with a unit test.
4. Add French for every new English string a user can see (step names, reasons, messages, lesson text) to `src/ui/fr.ts`: exact strings in `exact`, strings with numbers in `patterns`, topic and lesson text under its id. `src/ui/french.test.ts` runs every example in French and fails on anything left in English. Wrap example problems the user types in `raw()` so they are never translated.
5. `src/topics/registry.test.ts` checks that every step links to a lesson that exists and that "builds on" links never loop.

## Ground rules

- Same input, same steps: no randomness, no network, no AI-written explanations.
- Every answer is checked by plugging it back into the original problem.
- If something isn't supported, say so. Never return a guess.
- Tests first. Every new rule needs worked examples.
