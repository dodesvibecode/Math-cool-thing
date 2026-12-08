// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { solveAny, topics } from '../topics';
import { GRADES } from '../topics/grades';
import { hasWords, missing, setLang, t } from './i18n';
import { renderSolver, forgetLastProblem } from './solver';
import { renderLesson } from './lesson';

/** Every kind of answer, step, message and error the solvers produce. */
const CORPUS = [
  ...topics.map((x) => x.example),
  ...topics.flatMap((x) => x.lessons.flatMap((l) => l.examples ?? [])),
  // equations, inequalities, expressions
  '2x+3=11', '3x-2=x+6', 'x/2 + 1/3 = 5', '5 = x + 2', '2(x+1) = 2x + 2', '2(x+1) = 2x + 5', '-2x > 6', '3(x - 2) <= 9',
  '2x + 3x', '3', '2(x + 3)', '-(x - 4)', 'x + 2 + 3', '4 + x', 'x^2 = 4', 'x = = 2', '= 3', '', '2x + 3 = 11; x = 1; y = 2', 'x + y', 'x > 1; y < 2',
  '2/0 x = 1', 'abc + 1 = 2', 'x + ) = 2', 'x / 0 = 1',
  // lines and systems
  'y = 2x + 1', 'x = 3', 'y = 4', '2x + 3y = 6', 'y = 1/2x - 3', '0x + 0y = 2', 'line through (1,2) and (3,8)', 'line through (1,2) and (1,5)',
  'line through (1,2) and (1,2)', 'line through (1,2)', 'line through (a,2) and (1,3)', 'parallel to y = 2x + 1 through (4,3)',
  'parallel to y = 2x + 1 through (0,1)', 'perpendicular to 3x+2y=6 through (4,3)', 'perpendicular to y = 3 through (1,1)', 'perpendicular to x = 2 through (1,1)',
  'parallel to x = 2 through (5,1)', 'parallel to y = 2x + 1', 'parallel to y = x^2 through (1,1)',
  'y = 2x + 1; y = -x + 4', 'x + y = 5; x - y = 1', '2x + 3y = 12; 4x - y = 10', 'y = 2x + 1; y = 2x + 3', 'y = 2x + 1; 2y = 4x + 2', 'x^2 + y = 1; x = 2',
  // polynomials
  '(x+2)(x+3)', '3x(x - 2)', '(2x - 1)^2', '(x+1)(x+2)(x+3)', '(x+1)(y+2)', 'factor x^2+5x+6', 'factor 2x^2+7x+3', 'factor x^2 - 9', 'factor 6x^2 + 3x',
  'factor x^2 + x + 1', 'factor 2x^2 + 4x + 2', 'factor', 'factor x^2 + y', 'factor 4x^2 - 1', 'factor x^3 - x', 'factor x + )',
  // numbers
  'prime factors of 360', 'prime factorization of 17', 'factor 1', 'factor 360', 'gcf of 12 and 18', 'lcm of 4 and 6', 'gcf of 7 and 9', 'gcf of 0 and 3', 'lcm of 99999999999999 and 3', 'prime factors of 9999999999999',
  // exponents
  'x^3 * x^4', '(2x^2)^3', 'x^5 / x^2', '2^-3', 'x^0', '(x/y)^2', '(x/y)^-2', '2^3', '6x^5 / 3x^2', 'x^-2 * y', 'x^-3 / y^-2', '0^0', '2^10000', 'x^5*y^3',
  // functions
  'f(x) = 2x + 3; f(4)', 'f(x) = x^2 - 3x; f(-2)', 'f(x) = 2x + 3', 'f(x) = 2x; g(3)', 'f(x) = 1/x; f(0)', 'f(x) = 2x; f(a)', 'f(x) = 2x; h(2)', 'f(x) = x/(x-1); f(1)',
  '{(1,2),(2,3),(3,5)}', 'is {(1,2),(1,4),(2,3)} a function', '{(1,2),(a,3)}',
  // sequences
  'arithmetic sequence 3, 7, 11, 15', 'arithmetic sequence 3, 7, 11; term 20', 'arithmetic sequence 3, 7, 11; sum 10', 'a = 5, d = -2; sum 10', 'a = 5, d = -2',
  'arithmetic sequence 2, 4, 8, 16', 'arithmetic sequence 1, 2', 'arithmetic sequence 1, 2, 3; term 0', 'arithmetic sequence 1, 2, 3; banana', 'arithmetic stuff', 'arithmetic sequence 1, x, 3',
  // trig
  'sin 30', 'cos 45', 'tan 60', 'tan 90', 'sin 37', 'sin 120', 'right triangle opposite 3 adjacent 4', 'right triangle adjacent 5 hypotenuse 13',
  'right triangle opposite 5 hypotenuse 13', 'right triangle hypotenuse 10 angle 30', 'right triangle opposite 7 angle 40', 'right triangle adjacent 7 angle 40',
  'right triangle opposite 3', 'right triangle hypotenuse 3 opposite 5', 'right triangle opposite 3 angle 95', 'right triangle banana',
  'right triangle opposite 3 opposite 4', 'right triangle opposite 0 adjacent 4', 'right triangle opposite 3 adjacent 4 angle 30', 'right triangle',
];

const shown = (r: ReturnType<typeof solveAny>): string[] =>
  'error' in r ? [r.error] : [...r.steps.flatMap((s) => [s.ruleName, s.reason, s.before, s.after]), r.answer ?? '', r.message ?? ''];

describe('French', () => {
  beforeAll(() => setLang('fr'));
  afterAll(() => setLang('en'));

  test('every solver string has a French version', () => {
    for (const p of CORPUS) {
      for (const method of ['substitution', 'elimination'] as const) for (const s of shown(solveAny(p, { method }))) t(s);
    }
    expect([...missing]).toEqual([]);
  });

  test('every page and lesson is fully French', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const root = document.getElementById('app')!;
    for (const g of GRADES) {
      forgetLastProblem();
      renderSolver(root, g);
    }
    for (const l of topics.flatMap((x) => x.lessons)) {
      if (['slope-slider', 'two-lines', 'parallel-perpendicular'].includes(l.widget)) continue; // graphing library needs a real browser; e2e covers them
      await renderLesson(root, l.id);
    }
    await renderLesson(root, 'no-such-lesson');
    expect([...missing]).toEqual([]);
  });

  test('translations are real French, not copies', () => {
    expect(t('Solve')).toBe('Résoudre');
    expect(t('Grade 10')).toBe('10e année');
    expect(document.documentElement.lang).toBe('fr');
    expect(hasWords('2x + 3 = 11')).toBe(false);
    expect(t('Add 2 to both sides')).toBe('Ajouter 2 aux deux membres');
    expect(t('opposite 3, adjacent 4, hypotenuse 5, A = 36.87°, B = 53.13°')).toBe('opposé 3, adjacent 4, hypoténuse 5, A = 36.87°, B = 53.13°');
    expect(t('Slope: 2, y-intercept: 1 (it never crosses the x-axis) General form: 2x - y + 1 = 0.')).toBe(
      "Pente : 2, ordonnée à l'origine : 1 (elle ne coupe jamais l'axe des x) Forme générale : 2x - y + 1 = 0.",
    );
    expect(t('2x + 3 = 11')).toBe('2x + 3 = 11');
  });

  test('an untranslated sentence is reported, so the checks above can fail', () => {
    expect(t('A brand new English sentence')).toBe('A brand new English sentence');
    expect(missing.has('A brand new English sentence')).toBe(true);
    missing.delete('A brand new English sentence');
  });

  test('English mode leaves everything alone', () => {
    setLang('en');
    expect(t('Solve')).toBe('Solve');
    expect(document.documentElement.lang).toBe('en');
    setLang('fr');
  });
});
