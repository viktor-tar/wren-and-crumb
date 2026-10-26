import { expect, type Page } from '@playwright/test';

export const API = 'http://localhost:8792';
export const STAFF = { username: 'staff', password: 'local-test-pass' };

type Mail = { to: string; subject: string };
type Row = Record<string, string>;

/** Test hooks of the mock backend: reset the sheets, change a setting, read sent emails and saved orders. */
export async function backend(body: Record<string, unknown> = {}) {
  const res = await fetch(API + '/__test', { method: 'POST', body: JSON.stringify(body) });
  return (await res.json()) as { mails: Mail[]; orders: Row[]; staff: Row[]; hooks: number };
}

/** A request to the backend, exactly as the site sends it. */
export async function api<T = Record<string, unknown>>(body: Record<string, unknown>): Promise<T> {
  const res = await fetch(API, { method: 'POST', body: JSON.stringify(body) });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error?.code + ': ' + json.error?.message);
  return json as T;
}

/**
 * A day the sheet takes cake orders for, as YYYY-MM-DD: the day after the first one, so every collection time on it is
 * past the 48 hours' notice whatever time of day the tests run (on the first day, the morning times can be too soon).
 */
export async function earliest(): Promise<string> {
  const first = (await api<{ earliest: string }>({ action: 'config' })).earliest;
  const [y, m, d] = first.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/** A customer order made straight through the API, for staff tests to work with. */
export async function customerOrder(name: string, email: string, time = '10:30', cake = 'Victoria Sponge') {
  return api<{ ref: string }>({
    action: 'order',
    date: await earliest(),
    time,
    cake,
    size: '8',
    message: 'Happy birthday',
    name,
    email,
    phone: '07700 900123',
    notes: '',
    website: '',
  });
}

export async function signIn(page: Page) {
  await page.goto('/staff');
  await page.fill('#staff-user', STAFF.username);
  await page.fill('#staff-pass', STAFF.password);
  await page.click('.staff-login__form [type=submit]');
  await expect(page.locator('.staff__views')).toBeVisible();
  await expect(page.locator('.staff__dayname')).toBeVisible(); // the day has loaded
}
