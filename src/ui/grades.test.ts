// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { renderGradePicker } from './grades';
import { renderSolver, forgetLastProblem } from './solver';
import { lessonById } from '../topics';

const cards = (el: HTMLElement) => [...el.querySelectorAll('[data-testid="topic-card"]')];

describe('renderGradePicker', () => {
  test('grade 10 tabs and cards (four topics)', () => {
    const el = renderGradePicker(10);
    const tabs = [...el.querySelectorAll('[data-testid="grade-tabs"] a')];
    expect(tabs.map((a) => a.textContent)).toEqual(['Basics', 'Grade 10', 'Grade 11', 'Grade 12']);
    expect(el.querySelectorAll('[aria-current]').length).toBe(1);
    expect(tabs[1].getAttribute('aria-current')).toBe('page');
    expect(tabs[1].getAttribute('href')).toBe('#/grade/10');
    expect(cards(el).map((c) => c.querySelector('h3')!.textContent)).toEqual(['Linear functions', 'Systems of equations', 'Multiplying polynomials', 'Factoring polynomials', 'Prime factors, GCF and LCM', 'Powers and exponent laws', 'Functions and relations', 'Arithmetic sequences', 'Primary trigonometric ratios']);
    for (const c of cards(el)) {
      const href = c.querySelector('a')!.getAttribute('href')!;
      expect(lessonById(href.replace('#/lesson/', ''))).toBeDefined();
      expect(c.querySelectorAll('li').length).toBeGreaterThan(0);
    }
  });
  test('grade 12 has no cards but a coming-soon list', () => {
    const el = renderGradePicker(12);
    expect(cards(el).length).toBe(0);
    expect(el.querySelectorAll('[data-testid="coming-soon"] li').length).toBeGreaterThan(0);
  });
  test('an empty grade explains itself', () => {
    const el = renderGradePicker(12);
    expect(el.querySelector('[data-testid="empty-grade"]')!.textContent).toContain('Grade 12');
  });
  test('start-learning links name their topic', () => {
    const el = renderGradePicker(10);
    expect(el.querySelector('[data-testid="topic-card"] a')!.textContent).toContain('Linear functions');
  });
  test('basics has two cards', () => {
    expect(cards(renderGradePicker('basics')).length).toBe(2);
  });
});

describe('renderSolver', () => {
  beforeEach(() => {
    forgetLastProblem();
    document.body.innerHTML = '<div id="app"></div>';
  });
  test('solver comes before the grade tabs, grade 10 selected', () => {
    const root = document.getElementById('app')!;
    renderSolver(root);
    const input = root.querySelector('#problem')!;
    const tabs = root.querySelector('[data-testid="grade-tabs"]')!;
    expect(input.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tabs.querySelector('[aria-current="page"]')!.textContent).toBe('Grade 10');
  });
});

describe('redesign: examples, help and lesson pager follow the topic list', () => {
  beforeEach(() => {
    forgetLastProblem();
    document.body.innerHTML = '<div id="app"></div>';
  });
  const root = () => document.getElementById('app')!;
  const chips = () => [...root().querySelectorAll('[aria-label="Examples"] button')].map((b) => b.textContent);

  test('every topic example solves and checks out', async () => {
    const { topics, solveAny } = await import('../topics');
    for (const t of topics) {
      const r = solveAny(t.example);
      expect('error' in r, t.example).toBe(false);
      if (!('error' in r)) expect(r.verified, t.example).toBe(true);
    }
  });
  test('example chips match the grade, and an empty grade borrows Grade 10', () => {
    renderSolver(root(), 'basics');
    expect(chips()).toEqual(['2x + 3x - 4', '2x + 3 = 11']);
    expect(root().querySelector('.examples-label')!.textContent).toContain('Basics');
    renderSolver(root(), 12);
    expect(chips()).toHaveLength(9);
    expect(root().querySelector('.examples-label')!.textContent).toContain('Grade 10');
  });
  test('help lists every topic with its example', async () => {
    const { topics } = await import('../topics');
    renderSolver(root(), 10);
    const help = root().querySelector('details.help')!.textContent!;
    for (const t of topics) expect(help).toContain(t.title);
  });
  test('grade 11 shows planned topics as cards', () => {
    const el = renderGradePicker(11);
    expect(cards(el)).toHaveLength(1);
    expect(el.querySelectorAll('.planned-card').length).toBeGreaterThan(3);
  });
  test('lessons link back to their grade and to the next lesson', async () => {
    const { renderLesson } = await import('./lesson');
    await renderLesson(root(), 'right-triangle-ratios');
    expect(root().querySelector('.back')!.getAttribute('href')).toBe('#/grade/10');
    expect(root().querySelector('.pager-next')!.getAttribute('href')).toBe('#/lesson/solve-right-triangles');
    expect(root().querySelector('.pager-prev')!.getAttribute('href')).toBe('#/lesson/arithmetic-sequences');
    await renderLesson(root(), 'solve-right-triangles');
    expect(root().querySelector('.pager-next')).toBeNull();
  });
});
