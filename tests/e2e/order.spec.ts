import { expect, test, type Page } from '@playwright/test';
import { api, backend, earliest } from './helpers';

test.use({ reducedMotion: 'reduce' });
test.beforeEach(() => backend({ reset: true }));

async function fillCake(page: Page, cake = 'Carrot Cake', size = '8 inch') {
  await page.goto('/#order');
  await page.locator('label.choice--cake', { hasText: cake }).click();
  await page.locator('label.choice--size', { hasText: size }).click();
  await page.fill('input[name=date]', await earliest());
  await expect(page.locator('.order-form__slot').first()).toBeVisible();
}

test('a customer orders a cake and both emails go out', async ({ page }) => {
  await fillCake(page);
  await page.locator('.order-form__slot:not([disabled])', { hasText: '10:30' }).click();
  await page.fill('input[name=message]', 'Happy 30th, Sam');
  await page.fill('input[name=name]', 'Emma Clarke');
  await page.fill('input[name=phone]', '07700 900123');
  await page.fill('input[name=email]', 'emma@example.com');
  await expect(page.locator('.order-form__summary')).toContainText('£42');
  await page.getByRole('button', { name: 'Send my order' }).click();

  await expect(page.locator('.order-form--done')).toContainText('Thank you, your order is with us');
  await expect(page.locator('.order-form__receipt')).toContainText('8 inch Carrot Cake');
  const { orders, mails } = await backend();
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({ cake: 'Carrot Cake', size: '8 inch', price: '£42', status: 'pending' });
  expect(mails.map((m) => m.to)).toEqual(['vikstarweb@gmail.com', 'emma@example.com']);
});

test('missing details are pointed out one at a time, in order', async ({ page }) => {
  await page.goto('/#order');
  await page.getByRole('button', { name: 'Send my order' }).click();
  await expect(page.locator('.order-form__error:not(:empty)')).toHaveText('Please choose your cake.');
  await page.locator('label.choice--cake', { hasText: 'Lemon Drizzle' }).click();
  await page.getByRole('button', { name: 'Send my order' }).click();
  await expect(page.locator('.order-form__error:not(:empty)')).toHaveText('Please choose a size.');
});

test('a collection time that is full cannot be chosen', async ({ page }) => {
  const date = await earliest();
  for (const email of ['a@example.com', 'b@example.com'])
    await api({
      action: 'order',
      date,
      time: '11:30',
      cake: 'Lemon Drizzle',
      size: '6',
      name: 'Someone',
      email,
      phone: '07700 900123',
    });
  await fillCake(page);
  await expect(page.locator('.order-form__slot', { hasText: '11:30' })).toBeDisabled();
  await expect(page.locator('.order-form__slot', { hasText: '12:30' })).toBeEnabled();
});

test('after an order, the next order sees the times it just took', async ({ page }) => {
  const date = await earliest();
  await api({
    action: 'order',
    date,
    time: '10:30',
    cake: 'Lemon Drizzle',
    size: '6',
    name: 'Someone',
    email: 'a@example.com',
    phone: '07700 900123',
  });
  await fillCake(page);
  await page.locator('.order-form__slot:not([disabled])', { hasText: '10:30' }).click();
  await page.fill('input[name=name]', 'Emma Clarke');
  await page.fill('input[name=phone]', '07700 900123');
  await page.fill('input[name=email]', 'emma@example.com');
  await page.getByRole('button', { name: 'Send my order' }).click();
  await expect(page.locator('.order-form--done')).toBeVisible();
  await page.getByRole('button', { name: 'Order another cake' }).click();
  await expect(page.locator('.order-form__slot', { hasText: '10:30' })).toBeDisabled();
});

test('a day that is too soon says so', async ({ page }) => {
  const cfg = await api<{ today: string }>({ action: 'config' });
  const [y, m, d] = cfg.today.split('-').map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  await page.goto('/#order');
  await page.fill('input[name=date]', tomorrow);
  await expect(page.locator('#date-hint')).toContainText('is a little too soon: we need 48 hours');
});

test('the sheet refuses orders without 48 hours’ notice', async () => {
  const cfg = await api<{ today: string }>({ action: 'config' });
  const [y, m, d] = cfg.today.split('-').map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  await expect(
    api({
      action: 'order',
      date: tomorrow,
      time: '10:30',
      cake: 'Lemon Drizzle',
      size: '6',
      name: 'Too Soon',
      email: 'soon@example.com',
      phone: '07700 900123',
    }),
  ).rejects.toThrow(/too_soon/);
});

test('a day stops taking cakes when it is full', async () => {
  await backend({ setting: ['cakesPerDay', '2'] });
  const date = await earliest();
  const order = (time: string, email: string) =>
    api({
      action: 'order',
      date,
      time,
      cake: 'Victoria Sponge',
      size: '8',
      name: 'Guest',
      email,
      phone: '07700 900123',
    });
  await order('09:30', 'one@example.com');
  await order('10:30', 'two@example.com');
  await expect(order('12:30', 'three@example.com')).rejects.toThrow(/slot_full/);
});
