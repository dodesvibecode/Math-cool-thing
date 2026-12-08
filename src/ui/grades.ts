import type { Grade } from '../core/topic';
import { GRADES, comingSoon, courseFor, gradeLabel, topicsForGrade } from '../topics/grades';
import { h } from './dom';
import { gradeHref } from './route';

export function renderGradePicker(grade: Grade): HTMLElement {
  const tabs = h(
    'nav',
    { class: 'grade-tabs', 'data-testid': 'grade-tabs', 'aria-label': 'Grade levels' },
    ...GRADES.map((g) =>
      h('a', { href: gradeHref(g), class: 'grade-tab', ...(g === grade ? { 'aria-current': 'page' } : {}) }, gradeLabel(g)),
    ),
  );
  const cards = topicsForGrade(grade).map((t) =>
    h(
      'article',
      { class: 'topic-card', 'data-testid': 'topic-card' },
      // The title link stretches over the whole card (see styles.css), so the card is one big target.
      h('h3', {}, h('a', { class: 'card-link', href: `#/lesson/${t.lessons[0].id}` }, t.title)),
      h('ul', { class: 'bc-content' }, ...t.bcContent.map((c) => h('li', {}, c))),
      h('p', { class: 'card-meta' }, `${t.lessons.length} ${t.lessons.length === 1 ? 'lesson' : 'lessons'} →`),
    ),
  );
  const soon = comingSoon(grade);
  return h(
    'section',
    { class: 'grades', 'aria-labelledby': 'grades-title' },
    h('h2', { id: 'grades-title' }, 'Learn by grade'),
    tabs,
    h('p', { class: 'course' }, `BC course: ${courseFor(grade)}`),
    cards.length > 0
      ? h('div', { class: 'topic-cards' }, ...cards)
      : h('p', { class: 'empty-grade', 'data-testid': 'empty-grade' }, `Nothing is built for ${gradeLabel(grade)} yet. Here is what is planned:`),
    soon.length
      ? h(
          'div',
          { class: 'coming-soon', 'data-testid': 'coming-soon' },
          h('h3', {}, 'Coming next'),
          h('ul', { class: 'planned' }, ...soon.map((s) => h('li', { class: 'planned-card' }, s))),
        )
      : null,
  );
}
