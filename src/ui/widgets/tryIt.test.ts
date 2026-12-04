// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { mount } from './tryIt';
import type { Lesson } from '../../core/topic';

const lesson: Lesson = { id: 'x', title: 'x', explanation: '', widget: 'try-it', examples: ['x^3 * x^4', 'factor 360'] };

test('starts with the first example solved', () => {
  const el = document.createElement('div');
  mount(el, lesson);
  expect(el.querySelector('input')!.value).toBe('x^3 * x^4');
  expect(el.querySelector('.answer')!.textContent).toContain('x^7');
});
test('chips load other examples', () => {
  const el = document.createElement('div');
  mount(el, lesson);
  el.querySelectorAll<HTMLButtonElement>('button.chip')[1].click();
  expect(el.querySelector('input')!.value).toBe('factor 360');
  expect(el.querySelector('.answer')!.textContent).toContain('2^3');
});
test('bad input shows a message, not an exception', () => {
  const el = document.createElement('div');
  mount(el, lesson);
  const input = el.querySelector('input')!;
  input.value = '((';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.querySelector('.message')!.textContent!.length).toBeGreaterThan(0);
});
