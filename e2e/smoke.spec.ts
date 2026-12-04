import { test, expect } from '@playwright/test';

test('solves a problem and opens a lesson from a step', async ({ page }) => {
  await page.goto('/');
  await page.fill('#problem', '3x-2=x+6');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('x = 4');
  await page.getByRole('link', { name: 'Learn this' }).first().click();
  await expect(page.getByTestId('widget')).toBeVisible();
  await expect(page.locator('h1')).not.toHaveText('Lesson not found');
});

test('every lesson page loads its widget', async ({ page }) => {
  for (const id of ['expressions-tiles', 'balance-scale', 'number-line', 'slope-slider', 'two-lines', 'line-forms', 'parallel-perpendicular', 'elimination', 'multiplying-polynomials', 'factor-common', 'factor-trinomials', 'difference-of-squares', 'prime-factorization', 'exponent-laws', 'zero-negative-exponents', 'functions-relations', 'function-notation', 'arithmetic-sequences', 'right-triangle-ratios', 'solve-right-triangles']) {
    await page.goto(`/#/lesson/${id}`);
    await expect(page.getByTestId('widget')).not.toBeEmpty();
    if (id === 'two-lines') await expect(page.locator('#jxg-two svg').first()).toBeVisible();
  }
});

test('no horizontal scrolling on a phone-width screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.fill('#problem', '3(x-2) <= 9');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('still works offline after the first load', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload(); // now controlled by the service worker
  await context.setOffline(true);
  await page.reload();
  await page.fill('#problem', '2x+3=11');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('x = 4');
});

test('grade tabs switch the topic cards and work with Back', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByTestId('grade-tabs');
  await expect(tabs.locator('[aria-current="page"]')).toHaveText('Grade 10');
  await expect(page.getByTestId('topic-card')).toHaveCount(9);
  await tabs.getByRole('link', { name: 'Grade 11' }).click();
  await expect(page).toHaveURL(/#\/grade\/11$/);
  await expect(page.getByTestId('grade-tabs').locator('[aria-current="page"]')).toHaveText('Grade 11');
  await expect(page.getByTestId('topic-card')).toHaveCount(1);
  await expect(page.getByTestId('topic-card')).toContainText('Inequalities');
  await page.goBack();
  await expect(tabs.locator('[aria-current="page"]')).toHaveText('Grade 10');
});

test('a perpendicular line phrase gives every form', async ({ page }) => {
  await page.goto('/');
  await page.fill('#problem', 'perpendicular to 3x+2y=6 through (4,3)');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('y = 2x/3 + 1/3');
  await expect(page.getByTestId('message')).toContainText('2x - 3y + 1 = 0');
});

test('elimination can be chosen for a system', async ({ page }) => {
  await page.goto('/');
  await page.fill('#problem', 'x+y=5; x-y=1');
  await page.click('#solve');
  await page.getByTestId('method-elimination').click();
  await expect(page.getByText('Add the equations').first()).toBeVisible();
  await expect(page.getByTestId('answer')).toContainText('x = 3, y = 2');
});

test('no horizontal scrolling with the grade tabs and a result', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.fill('#problem', 'x+y=5; x-y=1');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toBeVisible();
  await expect(page.getByTestId('grade-tabs')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('multiplying and factoring polynomials', async ({ page }) => {
  await page.goto('/');
  await page.fill('#problem', '(x+2)(x+3)');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('x^2 + 5x + 6');
  await expect(page.getByText('Combine like terms').first()).toBeVisible();
  await page.fill('#problem', 'factor 2x^2+7x+3');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toContainText('(x + 3)(2x + 1)');
  const names = await page.getByTestId('grade-tabs').locator('xpath=..').getByTestId('topic-card').locator('h3').allTextContents();
  expect(names).toEqual(['Linear functions', 'Systems of equations', 'Multiplying polynomials', 'Factoring polynomials', 'Prime factors, GCF and LCM', 'Powers and exponent laws', 'Functions and relations', 'Arithmetic sequences', 'Primary trigonometric ratios']);
  for (const [problem, answer] of [
    ['gcf of 12 and 18', '6'],
    ['(2x^2)^3', '8x^6'],
    ['f(x) = 2x + 3; f(4)', 'f(4) = 11'],
    ['arithmetic sequence 3, 7, 11, 15; term 20', 't_20 = 79'],
    ['right triangle opposite 3 adjacent 4', 'hypotenuse 5'],
  ]) {
    await page.fill('#problem', problem);
    await page.click('#solve');
    await expect(page.getByTestId('answer')).toContainText(answer);
  }
});

test('no horizontal scrolling with a factoring result at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.fill('#problem', 'factor 2x^2+7x+3');
  await page.click('#solve');
  await expect(page.getByTestId('answer')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('the area model lesson shows a table', async ({ page }) => {
  await page.goto('/#/lesson/multiplying-polynomials');
  await expect(page.locator('table.area-model td.cell')).toHaveCount(4);
});

test('the triangle lesson updates its ratios', async ({ page }) => {
  await page.goto('/#/lesson/right-triangle-ratios');
  await expect(page.getByTestId('widget')).toContainText('sin 30°');
  await page.locator('#tri-angle').fill('45');
  await expect(page.getByTestId('widget')).toContainText('sin 45°');
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
