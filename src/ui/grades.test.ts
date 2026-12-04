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
