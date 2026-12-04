import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const scan = async (page: import('@playwright/test').Page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
};

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    test('home page has no accessibility violations', async ({ page }) => {
      await page.goto('/');
      expect(await scan(page)).toEqual([]);
    });
    test('a solved problem has no accessibility violations', async ({ page }) => {
      await page.goto('/');
      await page.fill('#problem', 'x+y=5; x-y=1');
      await page.click('#solve');
      await expect(page.getByTestId('answer')).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });
    test('a lesson page has no accessibility violations', async ({ page }) => {
      await page.goto('/#/lesson/multiplying-polynomials');
      await expect(page.getByTestId('widget')).not.toBeEmpty();
      expect(await scan(page)).toEqual([]);
    });
    test('the triangle and try-it lessons have no accessibility violations', async ({ page }) => {
      for (const id of ['right-triangle-ratios', 'solve-right-triangles', 'arithmetic-sequences']) {
        await page.goto(`/#/lesson/${id}`);
        await expect(page.getByTestId('widget')).not.toBeEmpty();
        expect(await scan(page), id).toEqual([]);
      }
    });
    test('an error message has no accessibility violations', async ({ page }) => {
      await page.goto('/#/grade/12');
      await page.fill('#problem', 'x^2=');
      await page.click('#solve');
      await expect(page.getByTestId('message')).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });
  });
}
