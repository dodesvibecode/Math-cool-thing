// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { mount } from './factorPractice';

const type = (el: HTMLElement, v: string) => {
  const input = el.querySelector<HTMLInputElement>('input')!;
  input.value = v;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

test('factors the starting example', () => {
  const el = document.createElement('div');
  mount(el);
  expect(el.textContent).toContain('(x + 2)(x + 3)');
});
test('says when it is prime', () => {
  const el = document.createElement('div');
  mount(el);
  type(el, 'x^2+x+1');
  expect(el.textContent).toContain('prime');
});
test('garbage gives a message', () => {
  const el = document.createElement('div');
  mount(el);
  type(el, 'x^^+');
  expect(el.querySelector('.message')!.textContent!.length).toBeGreaterThan(0);
});
