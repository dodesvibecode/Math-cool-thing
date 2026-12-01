import { describe, test, expect } from 'vitest';
import { topics, solveAny, lessonById, prerequisites, topicForLesson } from './index';
import { expressionRules } from './expressions/rules';
import { equationRules } from './linear-equations/rules';
import { inequalityRules } from './inequalities/rules';

const SAMPLES = [
  '2x + 3x',
  '2(x+1) + 3x',
  '2x+3=11',
  '3x+2=x+10',
  '3(x-2)=9',
  'x/2=3',
  '-2x>6',
  '3x+2>x+10',
  '2x+3y=6',
  'y=2x+1; y=-x+4',
  'x+y=5; x-y=1',
];

describe('registry', () => {
  test('every rule points at a lesson that exists', () => {
    for (const rule of [...expressionRules, ...equationRules, ...inequalityRules]) {
      expect(lessonById(rule.lessonId), `${rule.id} -> ${rule.lessonId}`).toBeDefined();
    }
  });

  test('every step of every sample solution links to a lesson that exists', () => {
    for (const text of SAMPLES) {
      const s = solveAny(text);
      if ('error' in s) throw new Error(`${text}: ${s.error}`);
      expect(s.steps.length, text).toBeGreaterThan(0);
      for (const step of s.steps) {
        expect(lessonById(step.lessonId), `${text}: ${step.ruleId} -> ${step.lessonId}`).toBeDefined();
      }
    }
  });

  test('builds-on links point at real topics and never loop', () => {
    const ids = new Set(topics.map((t) => t.id));
    for (const t of topics) {
      for (const b of t.buildsOn) expect(ids.has(b), `${t.id} builds on ${b}`).toBe(true);
      expect(prerequisites(t.id).map((x) => x.id)).not.toContain(t.id);
    }
  });

  test('prerequisites are transitive', () => {
    const ids = prerequisites('systems').map((t) => t.id);
    expect(ids).toContain('linear-equations');
    expect(ids).toContain('lines');
    expect(ids).toContain('expressions');
  });

  test('every topic has a lesson and lesson ids are unique', () => {
    const all = topics.flatMap((t) => t.lessons.map((l) => l.id));
    expect(new Set(all).size).toBe(all.length);
    for (const t of topics) expect(t.lessons.length).toBeGreaterThan(0);
  });
});

describe('solveAny', () => {
  test('equation', () => expect(solveAny('2x+3=11')).toMatchObject({ answer: 'x = 4', verified: true }));
  test('inequality', () => expect(solveAny('-2x>6')).toMatchObject({ answer: 'x < -3', verified: true }));
  test('expression', () => expect(solveAny('2x + 3x')).toMatchObject({ answer: '5x' }));
  test('system', () => expect(solveAny('y=2x+1; y=-x+4')).toMatchObject({ answer: 'x = 1, y = 3' }));
  test('one-letter equation in y', () => expect(solveAny('y+7=10')).toMatchObject({ answer: 'y = 3' }));
  test('two-letter equation is treated as a line', () => {
    const s = solveAny('2x+3y=6');
    expect(s).toMatchObject({ answer: 'y = -2x/3 + 2', verified: true });
    expect('message' in s && s.message).toContain('Slope');
  });
  test('unsupported input is an error, not an answer', () => {
    expect(solveAny('x^2=4')).toHaveProperty('error');
    expect(solveAny('')).toHaveProperty('error');
  });
  test('no solution still comes back as a message', () => {
    const s = solveAny('x+1=x+2');
    expect('answer' in s && s.answer).toBeNull();
    expect('message' in s && s.message).toContain('no solution');
  });

  test('new line and system lessons exist', () => {
    for (const id of ['line-forms', 'parallel-perpendicular', 'elimination']) {
      expect(lessonById(id), id).toBeDefined();
    }
    const all = topics.flatMap((t) => t.lessons.map((l) => l.id));
    expect(new Set(all).size).toBe(all.length);
    expect(topicForLesson('elimination')!.id).toBe('systems');
    expect(prerequisites('systems').map((t) => t.id)).toContain('lines');
  });
});
