import { lessonById, prerequisites, topicForLesson } from '../topics';
import { h } from './dom';
import { mountWidget } from './widgets';

export async function renderLesson(root: HTMLElement, lessonId: string): Promise<void> {
  const lesson = lessonById(lessonId);
  if (!lesson) {
    document.title = 'Lesson not found · Math Problem Solver';
    root.replaceChildren(
      h('main', { class: 'page' }, h('h1', { tabindex: '-1' }, 'Lesson not found'), h('a', { href: '#/' }, 'Back to the solver')),
    );
    return;
  }
  const topic = topicForLesson(lessonId)!;
  document.title = `${lesson.title} · Math Problem Solver`;
  const needs = prerequisites(topic.id);
  const widget = h('div', { class: 'widget', 'data-testid': 'widget' });

  root.replaceChildren(
    h(
      'main',
      { class: 'page' },
      h('a', { class: 'back', href: '#/' }, '← Back to the solver'),
      h('p', { class: 'topic' }, topic.title),
      h('h1', { tabindex: '-1' }, lesson.title),
      h('p', { class: 'explanation' }, lesson.explanation),
      widget,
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
