import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const go = (page: import('@playwright/test').Page, hash: string) => page.evaluate((h) => (location.hash = h), hash);

test('English loads first and the button switches to French and back', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Math Problem Solver');
  const toggle = page.locator('#lang-toggle');
  await expect(toggle).toHaveText('Français');

  await page.fill('#problem', '3x-2=x+6');
  await page.click('#solve');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toHaveText('Résolveur de problèmes de maths');
  await expect(toggle).toHaveText('English');
  await expect(toggle).toBeFocused();
  // The problem typed in English is still solved, now explained in French.
  await expect(page.getByTestId('step').first()).toContainText('Regrouper les termes avec la variable');
  await expect(page.getByTestId('answer')).toContainText('vérifié');

  await toggle.click();
  await expect(page.locator('h1')).toHaveText('Math Problem Solver');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  // Reloading always starts in English.
  await toggle.click();
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Math Problem Solver');
});

test('French stays on while moving between pages, including the graph lessons', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-toggle').click();
  await go(page, '#/lesson/slope-slider');
  await expect(page.locator('h1')).toHaveText('Pente et ordonnée à l’origine');
  await expect(page.getByTestId('widget')).toContainText('pente m');
  await go(page, '#/lesson/parallel-perpendicular');
  await expect(page.getByTestId('widget')).toContainText('Perpendiculaire passant par P');
  await go(page, '#/lesson/two-lines');
  await expect(page.getByTestId('widget')).toContainText('elles se coupent en');
  await go(page, '#/grade/12');
  await expect(page.getByTestId('empty-grade')).toContainText('12e année');
});

test('the French page has no accessibility violations', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-toggle').click();
  await page.fill('#problem', 'right triangle opposite 3 adjacent 4');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('hypoténuse 5');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
