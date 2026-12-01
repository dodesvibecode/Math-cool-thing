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
  for (const id of ['expressions-tiles', 'balance-scale', 'number-line', 'slope-slider', 'two-lines']) {
    await page.goto(`/#/lesson/${id}`);
    await expect(page.getByTestId('widget')).not.toBeEmpty();
  }
  await expect(page.locator('#jxg-two svg').first()).toBeVisible();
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
