// @vitest-environment jsdom
import { describe, test, expect, beforeEach } from 'vitest';
import { renderSolver, forgetLastProblem } from './solver';
import { lessonById } from '../topics';

let root: HTMLElement;

function solve(text: string) {
  const input = root.querySelector<HTMLInputElement>('#problem')!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  root.querySelector<HTMLButtonElement>('#solve')!.click();
}
const steps = () => root.querySelectorAll('[data-testid="step"]');
const text = () => root.textContent ?? '';

beforeEach(() => {
  forgetLastProblem();
  document.body.innerHTML = '<div id="app"></div>';
  root = document.getElementById('app')!;
  renderSolver(root);
});

describe('solver page', () => {
  test('solves 2x+3=11 with two steps and the answer', () => {
    solve('2x+3=11');
    expect(steps()).toHaveLength(2);
    expect(root.querySelector('[data-testid="answer"]')!.textContent).toContain('x = 4');
    expect(root.querySelector('[data-testid="answer"]')!.textContent).toContain('checked');
  });

  test('each step links to a lesson that exists', () => {
    solve('3x+2=x+10');
    expect(steps().length).toBeGreaterThan(0);
    for (const step of steps()) {
      const href = step.querySelector('a')!.getAttribute('href')!;
      expect(href).toMatch(/^#\/lesson\//);
      expect(lessonById(href.replace('#/lesson/', ''))).toBeDefined();
    }
  });

  test('unsupported input says so and shows no steps', () => {
    solve('x^2=4');
    expect(text()).toContain('not supported yet');
    expect(steps()).toHaveLength(0);
  });

  test('no-solution equations say so', () => {
    solve('x+1=x+2');
    expect(text()).toContain('no solution');
  });

  test('an inequality with a negative coefficient explains the flip', () => {
    solve('-2x>6');
    expect(text()).toContain('x < -3');
    expect(text()).toContain('flips the inequality sign');
  });

  test('empty input asks for a problem instead of crashing', () => {
    solve('');
    expect(text()).toContain('Type a problem');
    expect(steps()).toHaveLength(0);
  });

  test('user text is shown as text, never as markup', () => {
    solve('<img src=x onerror=alert(1)>');
    expect(root.querySelector('img')).toBeNull();
  });

  test('live preview shows the problem as it is typed', () => {
    const input = root.querySelector<HTMLInputElement>('#problem')!;
    input.value = 'x <= 3';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('#preview')!.textContent).toContain('x ≤ 3');
  });
});

describe('coming back from a lesson', () => {
  test('the problem and its steps are still there when the solver is shown again', () => {
    solve('2x+3=11');
    renderSolver(root); // what happens when you press "Back to the solver"
    expect(root.querySelector<HTMLInputElement>('#problem')!.value).toBe('2x+3=11');
    expect(steps()).toHaveLength(2);
    expect(root.querySelector('[data-testid="answer"]')!.textContent).toContain('x = 4');
  });
});

describe('method switch', () => {
  const btn = (m: string) => root.querySelector<HTMLButtonElement>(`[data-testid="method-${m}"]`);
  test('systems offer both methods, substitution first', () => {
    solve('x+y=5; x-y=1');
    expect(btn('substitution')!.getAttribute('aria-pressed')).toBe('true');
    expect(btn('elimination')!.getAttribute('aria-pressed')).toBe('false');
  });
  test('choosing elimination re-solves', () => {
    solve('x+y=5; x-y=1');
    btn('elimination')!.click();
    expect(text()).toContain('Add the equations');
    expect(root.querySelector('[data-testid="answer"]')!.textContent).toContain('x = 3, y = 2');
    expect(btn('elimination')!.getAttribute('aria-pressed')).toBe('true');
  });
  test('no buttons for equations or lines', () => {
    solve('2x+3=11');
    expect(btn('elimination')).toBeNull();
    solve('y = 2x + 1');
    expect(btn('elimination')).toBeNull();
  });
  test('method survives re-render and is forgotten on request', () => {
    solve('x+y=5; x-y=1');
    btn('elimination')!.click();
    renderSolver(root);
    expect(btn('elimination')!.getAttribute('aria-pressed')).toBe('true');
    forgetLastProblem();
    renderSolver(root);
    solve('x+y=5; x-y=1');
    expect(btn('substitution')!.getAttribute('aria-pressed')).toBe('true');
  });
});
