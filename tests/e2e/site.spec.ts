import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('the home page shows the café, the counter and the order form', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Homemade cakes, fresh bakes and good coffee.');
  await expect(page.locator('.counter__grid .dish')).toHaveCount(8);
  await expect(page.locator('.counter__grid')).toContainText('Raspberry & Pistachio Layer Cake');

  // the tabs show each part of the menu
  await page.getByRole('tab', { name: 'Drinks' }).click();
  await expect(page.locator('.counter__grid')).toContainText('Flat White');
  await expect(page.getByRole('tab', { name: 'Drinks' })).toHaveAttribute('aria-selected', 'true');

  await expect(page.locator('#order label.choice--cake')).toHaveCount(6);
  await expect(page.locator('#visit')).toContainText('Fossgate, York YO1 9TA');
});

test('the full menu lists every section with prices', async ({ page }) => {
  await page.goto('/menu');
  await expect(page.locator('.menu-section')).toHaveCount(7);
  await expect(page.locator('.menu-section__item')).toHaveCount(46);
  await expect(page.locator('#breakfast-and-brunch')).toContainText('Buttermilk Pancakes');
  await expect(page.locator('#breakfast-and-brunch')).toContainText('£8.95');
});

test('our story and the page-not-found page', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('h1')).toHaveText('From a market stall to Fossgate');
  await expect(page.locator('.team__grid li')).toHaveCount(5);

  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This slice has already gone.');
});

test('the menu opens as a sheet on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open the menu' }).click();
  const sheet = page.getByRole('dialog', { name: 'Menu' });
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
});
