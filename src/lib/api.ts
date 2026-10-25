/**
 * Talking to the order backend: the Google Apps Script web app bound to the café's Google Sheet
 * (google-apps-script/Code.gs). Every call is one POST with a JSON body sent as plain text, so the browser
 * makes a single simple request (no CORS preflight, which Apps Script does not answer).
 * Answers are checked with Zod before the page uses them.
 */
import { z } from 'zod';

/** Address of the web app. Empty: online cake orders are off and the form stays in preview. */
export const ORDER_API = process.env.NEXT_PUBLIC_ORDER_API_URL || '';

export class ApiError extends Error {
  code: string;
  constructor(message: string, code = '') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/* ---------------- what the sheet answers ---------------- */

const text = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v) => (v == null ? '' : String(v)));

export const cakeSchema = z.object({
  name: z.string(),
  description: text,
  photo: text,
  prices: z.record(z.string(), z.number()),
});
export type Cake = z.infer<typeof cakeSchema>;

export const sizeSchema = z.object({ id: z.string(), label: z.string(), serves: text });
export type Size = z.infer<typeof sizeSchema>;

const hoursSchema = z.object({
  closed: z.boolean(),
  opens: z.string().optional(),
  closes: z.string().optional(),
});

export const configSchema = z.object({
  today: z.string(),
  earliest: text,
  noticeHours: z.number(),
  maxDaysAhead: z.number(),
  messageLength: z.number(),
  hours: z.array(hoursSchema),
  sizes: z.array(sizeSchema),
  cakes: z.array(cakeSchema),
});
export type Config = z.infer<typeof configSchema>;

export const slotSchema = z.object({ time: z.string(), state: z.enum(['free', 'full', 'late']) });
export type Slot = z.infer<typeof slotSchema>;
export const slotsSchema = z.object({
  date: z.string(),
  closed: z.boolean(),
  dayFull: z.boolean(),
  slots: z.array(slotSchema),
});
export type Slots = z.infer<typeof slotsSchema>;

export const orderResultSchema = z.object({
  ref: text,
  status: text,
  date: text,
  time: text,
  cake: text,
  size: text,
  price: text,
  emailed: z.boolean().optional(),
});
export type OrderResult = z.infer<typeof orderResultSchema>;

export const loginSchema = z.object({ token: z.string(), name: text, expires: z.number() });

export const STATUSES = [
  'pending',
  'confirmed',
  'ready',
  'collected',
  'noshow',
  'declined',
  'cancelled',
] as const;
export type Status = (typeof STATUSES)[number];

export const orderSchema = z.object({
  id: text,
  ref: text,
  created: text,
  date: z.string(),
  time: z.string(),
  cake: text,
  size: text,
  price: text,
  message: text,
  name: text,
  email: text,
  phone: text,
  notes: text,
  status: text,
  source: text,
  updated: text,
  updatedBy: text,
});
export type Order = z.infer<typeof orderSchema>;

export const daySchema = z.object({
  date: z.string(),
  today: z.string(),
  nowMin: z.number(),
  staff: text,
  orders: z.array(orderSchema),
  requests: z.array(orderSchema),
  summary: z.object({
    cakes: z.number(),
    pending: z.number(),
    confirmed: z.number(),
    ready: z.number(),
    collected: z.number(),
    noshow: z.number(),
    cancelled: z.number(),
    declined: z.number(),
    value: z.number(),
  }),
  hours: hoursSchema,
  slots: z.array(z.string()),
  cakes: z.array(cakeSchema),
  sizes: z.array(sizeSchema),
  settings: z.object({
    cakesPerDay: z.number(),
    cakesPerSlot: z.number(),
    messageLength: z.number(),
    name: text,
  }),
});
export type Day = z.infer<typeof daySchema>;

export const orderResultStaffSchema = z.object({ order: orderSchema });

/* ---------------- the menu, as staff edit it ---------------- */

export const menuPhotoSchema = z.object({
  id: z.string(),
  name: text,
  type: text,
  size: z.number(),
  updated: z.number(),
});
export type MenuPhoto = z.infer<typeof menuPhotoSchema>;

const int = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === 'number' ? v : parseInt(v, 10) || 0));

export const menuItemSchema = z.object({
  row: z.number(),
  name: text,
  description: text,
  price: text,
  category: text,
  menuOrder: int,
  favourite: int,
  tag: text,
  active: z.boolean(),
  photoName: text,
  photo: menuPhotoSchema.nullable(),
});
export type MenuItem = z.infer<typeof menuItemSchema>;

export const menuAdminSchema = z.object({
  categories: z.array(z.string()),
  tags: z.array(z.string()),
  items: z.array(menuItemSchema),
  edited: z.number(),
  published: z.number(),
  canPublish: z.boolean(),
});
export type MenuAdmin = z.infer<typeof menuAdminSchema>;

export const menuItemResultSchema = z.object({ item: menuItemSchema });
export const menuPublishSchema = z.object({
  published: z.number(),
  queued: z.boolean().default(false),
  retryIn: z.number().default(0),
});
export const menuPhotoDataSchema = z.object({ id: z.string(), type: text, data: z.string() });

/* ---------------- the call ---------------- */

const envelopeSchema = z.object({
  ok: z.boolean(),
  error: z.object({ code: text, message: text }).partial().optional(),
});

interface CallOptions {
  /** Shown when the sheet cannot be reached at all. */
  offline: string;
  timeoutMs: number;
}

/** Requests that only read, so asking twice is harmless. */
const SAFE_TO_REPEAT = new Set(['config', 'slots', 'login', 'day', 'menuAdmin', 'menuPhoto']);

/**
 * Sends one request to the web app and returns the checked answer. Throws ApiError.
 * Google now and then loses an answer on its way back (the request hangs or a wrong page arrives); a request that
 * only reads is then sent once more. Requests that change something are never repeated, so nothing is saved twice.
 */
export async function callApi<T>(
  body: Record<string, unknown>,
  schema: z.ZodType<T>,
  opts: CallOptions,
): Promise<T> {
  if (!ORDER_API) throw new ApiError('Online ordering is not connected to this page yet.', 'off');
  const again = SAFE_TO_REPEAT.has(String(body.action));
  try {
    return await callOnce(body, schema, opts);
  } catch (e) {
    const code = (e as ApiError).code;
    if (!again || (code !== 'network' && code !== 'shape')) throw e;
    await new Promise((ok) => setTimeout(ok, 1200));
    return callOnce(body, schema, opts);
  }
}

async function callOnce<T>(
  body: Record<string, unknown>,
  schema: z.ZodType<T>,
  opts: CallOptions,
): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs);
  let raw: unknown;
  try {
    const res = await fetch(ORDER_API, {
      method: 'POST',
      body: JSON.stringify(body),
      signal: ctl.signal,
      redirect: 'follow',
    });
    raw = await res.json();
  } catch {
    throw new ApiError(opts.offline, 'network');
  } finally {
    clearTimeout(timer);
  }
  const env = envelopeSchema.safeParse(raw);
  if (!env.success || !env.data.ok) {
    const err = env.success ? env.data.error : undefined;
    throw new ApiError(err?.message || 'Something went wrong. Please try again.', err?.code || '');
  }
  const data = schema.safeParse(raw);
  if (!data.success)
    throw new ApiError('The order sheet sent an answer this page does not understand.', 'shape');
  return data.data;
}
