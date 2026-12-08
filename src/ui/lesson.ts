import { lessonById, prerequisites, topicForLesson } from '../topics';
import { gradeLabel, topicsForGrade } from '../topics/grades';
import { gradeHref } from './route';
import { h } from './dom';
import { t } from './i18n';
import { mountWidget } from './widgets';

export async function renderLesson(root: HTMLElement, lessonId: string): Promise<void> {
  const lesson = lessonById(lessonId);
  if (!lesson) {
    document.title = `${t('Lesson not found')} · ${t('Math Problem Solver')}`;
    root.replaceChildren(
      h('main', { class: 'page' }, h('h1', { tabindex: '-1' }, 'Lesson not found'), h('a', { href: '#/' }, 'Back to the solver')),
    );
    return;
  }
  const topic = topicForLesson(lessonId)!;
  document.title = `${t(lesson.title)} · ${t('Math Problem Solver')}`;
  const needs = prerequisites(topic.id);
  const widget = h('div', { class: 'widget', 'data-testid': 'widget' });
  // Previous / next walk through every lesson of the grade, in the order the grade page lists them.
  const all = topicsForGrade(topic.grade).flatMap((t) => t.lessons);
  const i = all.findIndex((l) => l.id === lessonId);
  const step = (l: (typeof all)[number] | undefined, rel: string, label: string) =>
    l ? h('a', { class: `pager-${rel}`, href: `#/lesson/${l.id}`, rel }, h('span', { class: 'pager-label' }, label), l.title) : h('span', {});

  root.replaceChildren(
    h(
      'main',
      { class: 'page narrow' },
      h('a', { class: 'back', href: gradeHref(topic.grade) }, `← Back to the solver`),
      h('p', { class: 'topic' }, gradeLabel(topic.grade), ' · ', topic.title),
      h('h1', { tabindex: '-1' }, lesson.title),
      h('p', { class: 'explanation' }, lesson.explanation),
      widget,
      h('nav', { class: 'pager', 'aria-label': 'More lessons' }, step(all[i - 1], 'prev', 'Previous'), step(all[i + 1], 'next', 'Next')),
      needs.length > 0 &&
        h(
          'section',
          { class: 'builds-on' },
          h('h2', {}, 'Builds on'),
          h(
            'ul',
            {},
            ...needs.map((t) => h('li', {}, h('a', { href: `#/lesson/${t.lessons[0].id}` }, t.title))),
          ),
        ),
    ),
  );
  await mountWidget(lesson.widget, widget, lesson);
}
