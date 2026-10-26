import { expect, test } from '@playwright/test';
import { backend, customerOrder, signIn } from './helpers';

test.beforeEach(() => backend({ reset: true }));

test('a wrong password is refused', async ({ page }) => {
  await page.goto('/staff');
  await page.fill('#staff-user', 'staff');
  await page.fill('#staff-pass', 'wrong');
  await page.click('.staff-login__form [type=submit]');
  await expect(page.locator('.staff__error')).toContainText('not right');
});

test('staff confirm a new order, mark it ready and collected', async ({ page }) => {
  await customerOrder('Emma Clarke', 'emma@example.com');
  await signIn(page);
  const row = page.locator('section[aria-label="New orders"] .staff-row', { hasText: 'Emma Clarke' });
  await row.click();
  const card = page.locator('section[aria-label="Selected order"]');
  await expect(card).toContainText('8 inch Victoria Sponge');

  await card.getByRole('button', { name: 'Confirm' }).click();
  await expect(card.locator('.staff-pill')).toHaveText('Confirmed');
  await card.getByRole('button', { name: 'Cake is ready' }).click();
  await expect(card.locator('.staff-pill')).toHaveText('Ready');
  await card.getByRole('button', { name: 'Collected', exact: true }).click();
  await expect(card.locator('.staff-pill')).toHaveText('Collected');

  const { orders, mails } = await backend();
  expect(orders[0].status).toBe('collected');
  expect(mails.map((m) => m.subject)).toEqual([
    expect.stringMatching(/^New cake order/),
    expect.stringMatching(/^Thank you for your cake order/),
    expect.stringMatching(/^Your cake is confirmed/),
    'Your cake is ready and waiting',
  ]);
});

test('declining asks first and emails the customer', async ({ page }) => {
  await customerOrder('Tom Hart', 'tom@example.com');
  await signIn(page);
  await page.locator('section[aria-label="New orders"] .staff-row').first().click();
  const card = page.locator('section[aria-label="Selected order"]');
  await card.getByRole('button', { name: 'Decline' }).click();
  await card.getByRole('button', { name: 'Yes' }).click();
  await expect(card.locator('.staff-pill')).toHaveText('Declined');
  expect((await backend()).mails.at(-1)?.subject).toMatch(/^About your cake order/);
});

test('staff add an order taken over the phone', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'New order' }).click();
  const dialog = page.locator('dialog[open]');
  await dialog.getByRole('combobox', { name: /^Cake/ }).selectOption('Chocolate Fudge');
  await dialog.getByLabel('Name').fill('Phone Customer');
  await dialog.getByLabel('Phone').fill('07700 900456');
  await dialog.getByRole('button', { name: 'Add order' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('section[aria-label="Selected order"]')).toContainText('Phone Customer');
  const { orders } = await backend();
  expect(orders[0]).toMatchObject({
    cake: 'Chocolate Fudge',
    status: 'confirmed',
    source: 'phone',
    price: '£45',
  });
});
