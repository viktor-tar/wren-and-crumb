'use client';

/*
 * Wren & Crumb: the cake order form.
 * The cakes, sizes and prices come with the page (src/data/menu.ts) and are refreshed from the order sheet when the
 * page opens. Choosing a day asks the sheet which collection times are still free; the sheet checks everything again
 * when the order is sent (notice, capacity, price), so the page never decides on its own.
 * Without a connected sheet (NEXT_PUBLIC_ORDER_API_URL empty) the form still works as a preview and says so on send.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { cakes as builtCakes, sizes as builtSizes, pounds } from '@/data/menu';
import {
  ApiError,
  ORDER_API,
  callApi,
  configSchema,
  orderResultSchema,
  slotsSchema,
  type OrderResult,
  type Slot,
} from '@/lib/api';
import { addDays, fromMin, longDate, londonToday, toMin, weekday } from '@/lib/dates';
import { CAFE, HOURS } from '@/lib/site';
import { BtnArrow, Check } from '@/components/site/icons';

const OFFLINE =
  'Our order book is taking a little longer than usual. Please try again in a moment, or give us a ring and we’ll gladly take your order by phone.';
const NOTICE_DAYS = 2;

type Field = 'cake' | 'size' | 'date' | 'time' | 'message' | 'name' | 'phone' | 'email';

/** Collection times when the sheet is not connected: every hour on the half hour while the café is open. */
function localSlots(date: string, earliest: string): Slot[] {
  const h = HOURS.find((x) => (x.from as readonly number[]).includes(weekday(date)))!;
  const out: Slot[] = [];
  for (let t = toMin(h.open) + 30; t <= toMin(h.close) - 30; t += 60)
    out.push({ time: fromMin(t), state: date < earliest ? 'late' : 'free' });
  return out;
}

export default function OrderForm() {
  // today is only known in the visitor's browser: the page itself was built on another day
  const [today, setToday] = useState('');
  useEffect(() => setToday(londonToday()), []); // eslint-disable-line react-hooks/set-state-in-effect -- the date is only known in the browser
  const cfg = useQuery({
    queryKey: ['order-config'],
    queryFn: () => callApi({ action: 'config' }, configSchema, { offline: OFFLINE, timeoutMs: 20000 }),
    enabled: !!ORDER_API,
    staleTime: 5 * 60_000,
  });
  const live = cfg.data;
  const cakeList = useMemo(
    () =>
      live
        ? live.cakes.map((c) => ({
            name: c.name,
            description: c.description,
            image: builtCakes.find((b) => b.name === c.name)?.image || '/images/cakes/' + c.photo,
            prices: c.prices,
          }))
        : builtCakes,
    [live],
  );
  const sizeList = live?.sizes ?? builtSizes;
  const maxMessage = live?.messageLength ?? 30;
  const earliest = live?.earliest || (today ? addDays(today, NOTICE_DAYS) : '');
  const latest = today ? addDays(today, live?.maxDaysAhead ?? 60) : '';

  const [f, setF] = useState({
    cake: '',
    size: '',
    date: '',
    time: '',
    message: '',
    name: '',
    phone: '',
    email: '',
    notes: '',
    website: '',
  });
  const [bad, setBad] = useState<{ field: Field | 'form'; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<OrderResult | null>(null);
  const [preview, setPreview] = useState(false);
  const refs = useRef<Partial<Record<Field, HTMLElement | null>>>({});
  const doneRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();
  const slotsQ = useQuery({
    queryKey: ['order-slots', f.date],
    queryFn: () =>
      callApi({ action: 'slots', date: f.date }, slotsSchema, { offline: OFFLINE, timeoutMs: 20000 }),
    enabled: !!ORDER_API && !!f.date,
    staleTime: 30_000,
  });
  const slots: Slot[] = !f.date ? [] : ORDER_API ? (slotsQ.data?.slots ?? []) : localSlots(f.date, earliest);
  const closed = !!f.date && (ORDER_API ? !!slotsQ.data?.closed : false);
  const dayFull = !!slotsQ.data?.dayFull;

  // a chosen time that is no longer free (another order took it) is cleared
  useEffect(() => {
    if (f.time && slotsQ.data && !slotsQ.data.slots.some((s) => s.time === f.time && s.state === 'free'))
      setF((x) => ({ ...x, time: '' })); // eslint-disable-line react-hooks/set-state-in-effect -- follows the sheet
  }, [slotsQ.data, f.time]);

  const cake = cakeList.find((c) => c.name === f.cake);
  const price = cake && f.size ? cake.prices[f.size] : undefined;
  const sizeLabel = sizeList.find((s) => s.id === f.size)?.label;

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v, ...(k === 'date' ? { time: '' } : {}) }));
    if (bad && bad.field === k) setBad(null);
  };
  const pickCake = (name: string) => {
    setF((x) => ({ ...x, cake: name, size: x.size || '' }));
    if (bad?.field === 'cake') setBad(null);
  };

  const schema = z.object({
    cake: z.string().min(1, 'Please choose your cake.'),
    size: z.string().min(1, 'Please choose a size.'),
    date: z
      .string()
      .min(1, 'Please choose a day to collect your cake.')
      .refine(
        (d) => d >= earliest,
        'We need 48 hours to bake your cake to perfection, so please choose a later day.',
      )
      .refine((d) => !latest || d <= latest, 'We take cake orders up to two months in advance.'),
    time: z.string().min(1, 'Please choose a collection time.'),
    message: z.string().max(maxMessage, `The message can be up to ${maxMessage} characters.`),
    name: z.string().trim().min(2, 'Please add your name.'),
    phone: z
      .string()
      .trim()
      .refine(
        (p) => p.replace(/\D/g, '').length >= 7 && !/[^+()\d\s.\-]/.test(p),
        'Please add a phone number, just in case we need to reach you.',
      ),
    email: z
      .string()
      .trim()
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please add your email, so we can send your confirmation.'),
  });
  const ORDER: Field[] = ['cake', 'size', 'date', 'time', 'message', 'name', 'phone', 'email'];

  function show(field: Field | 'form', message: string) {
    setBad({ field, message });
    if (field !== 'form') {
      const el = refs.current[field];
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el?.focus({ preventScroll: true });
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) {
      const first = [...r.error.issues].sort(
        (a, b) => ORDER.indexOf(a.path[0] as Field) - ORDER.indexOf(b.path[0] as Field),
      )[0];
      show(first.path[0] as Field, first.message);
      return;
    }
    if (!ORDER_API) {
      setPreview(true);
      setBad({
        field: 'form',
        message: `Online ordering isn’t switched on yet. Please call us on ${CAFE.mobile} to order this cake.`,
      });
      return;
    }
    setSending(true);
    setBad(null);
    try {
      const res = await callApi(
        {
          action: 'order',
          cake: f.cake,
          size: f.size,
          date: f.date,
          time: f.time,
          message: f.message.trim(),
          name: f.name.trim(),
          phone: f.phone.trim(),
          email: f.email.trim(),
          notes: f.notes.trim(),
          website: f.website,
        },
        orderResultSchema,
        { offline: OFFLINE, timeoutMs: 45000 },
      );
      setDone(res);
      // the times just taken are no longer free: ask the sheet again for the next order
      void queryClient.invalidateQueries({ queryKey: ['order-slots'] });
      setTimeout(() => {
        doneRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
        doneRef.current?.focus({ preventScroll: true });
      }, 50);
    } catch (e2) {
      const er = e2 as ApiError;
      const field: Field | 'form' =
        er.code === 'slot_full' || er.code === 'too_soon' || er.code === 'bad_time'
          ? 'time'
          : er.code === 'closed' || er.code === 'bad_date'
            ? 'date'
            : er.code === 'bad_email'
              ? 'email'
              : er.code === 'bad_phone'
                ? 'phone'
                : er.code === 'bad_name'
                  ? 'name'
                  : er.code === 'bad_message'
                    ? 'message'
                    : er.code === 'bad_cake' || er.code === 'bad_size'
                      ? 'cake'
                      : 'form';
      if (field === 'time' || field === 'date') void slotsQ.refetch();
      show(field, er.message);
    } finally {
      setSending(false);
    }
  }

  const err = (k: Field) => (bad?.field === k ? bad.message : '');
  const errId = (k: Field) => (bad?.field === k ? 'err-' + k : undefined);

  if (done)
    return (
      <div className="order-form order-form--done" ref={doneRef} tabIndex={-1} role="status">
        <div className="order-form__done-mark">
          <Check />
        </div>
        <h3 className="display">Thank you, your order is with us</h3>
        <p>
          {done.emailed
            ? `We’ve sent the details to ${f.email}. Our bakers will look over the cake diary and send your confirmation shortly, usually within a few hours.`
            : `Our bakers will look over the cake diary and be in touch shortly, usually within a few hours. Any questions in the meantime, just give us a ring on ${CAFE.phone}.`}
        </p>
        <dl className="order-form__receipt">
          <dt>Reference</dt>
          <dd>{done.ref}</dd>
          <dt>Cake</dt>
          <dd>
            {done.size} {done.cake}
          </dd>
          <dt>Collect</dt>
          <dd>
            {longDate(done.date)} at {done.time}
          </dd>
          <dt>Price</dt>
          <dd>{done.price}, paid when you collect</dd>
        </dl>
        <button
          type="button"
          className="btn btn--green"
          onClick={() => {
            setDone(null);
            setF((x) => ({ ...x, cake: '', size: '', time: '', message: '', notes: '' }));
          }}
        >
          Order another cake
          <BtnArrow />
        </button>
      </div>
    );

  return (
    <form className="order-form" noValidate onSubmit={submit} aria-describedby="order-intro">
      <fieldset className="order-form__step">
        <legend className="order-form__step-title">
          <span className="order-form__step-number" aria-hidden="true">
            1
          </span>
          Choose a cake
        </legend>
        <div className="order-form__step-body">
          <div
            className="order-form__cakes"
            role="radiogroup"
            aria-label="Cake"
            aria-describedby={errId('cake')}
            ref={(el) => {
              refs.current.cake = el?.querySelector('input') ?? null;
            }}
          >
            {cakeList.map((c) => (
              <label key={c.name} className="choice choice--cake">
                <input
                  className="choice__input"
                  type="radio"
                  name="cake"
                  value={c.name}
                  checked={f.cake === c.name}
                  onChange={() => pickCake(c.name)}
                />
                <img
                  className="choice__img"
                  src={c.image.replace(/\.webp$/, '-400.webp')}
                  alt=""
                  loading="lazy"
                  width={400}
                  height={300}
                />
                <b className="choice__name">{c.name}</b>
                <small className="choice__note">from {pounds(Math.min(...Object.values(c.prices)))}</small>
              </label>
            ))}
          </div>
          <p className="order-form__error" id="err-cake" role="alert">
            {err('cake')}
          </p>
          {cake && <p className="order-form__hint">{cake.description}</p>}
        </div>
      </fieldset>

      <fieldset className="order-form__step">
        <legend className="order-form__step-title">
          <span className="order-form__step-number" aria-hidden="true">
            2
          </span>
          Pick a size
        </legend>
        <div className="order-form__step-body">
          <div
            className="order-form__sizes"
            role="radiogroup"
            aria-label="Size"
            ref={(el) => {
              refs.current.size = el?.querySelector('input') ?? null;
            }}
          >
            {sizeList.map((s) => {
              const p = cake?.prices[s.id];
              return (
                <label key={s.id} className="choice choice--size">
                  <input
                    className="choice__input"
                    type="radio"
                    name="size"
                    value={s.id}
                    checked={f.size === s.id}
                    disabled={!!cake && !p}
                    onChange={() => {
                      setF((x) => ({ ...x, size: s.id }));
                      if (bad?.field === 'size') setBad(null);
                    }}
                  />
                  <span>
                    <b className="choice__name">{s.label}</b>
                    <small className="choice__note">{s.serves}</small>
                  </span>
                  <em className="choice__price">{p ? pounds(p) : cake ? 'Not in this size' : ''}</em>
                </label>
              );
            })}
          </div>
          <p className="order-form__error" role="alert">
            {err('size')}
          </p>
        </div>
      </fieldset>

      <fieldset className="order-form__step">
        <legend className="order-form__step-title">
          <span className="order-form__step-number" aria-hidden="true">
            3
          </span>
          Choose a collection time
        </legend>
        <div className="order-form__step-body">
          <label className="field">
            <span className="field__label">Collection day</span>
            <input
              ref={(el) => {
                refs.current.date = el;
              }}
              className="field__input"
              type="date"
              name="date"
              min={earliest || undefined}
              max={latest || undefined}
              value={f.date}
              onChange={set('date')}
              aria-invalid={bad?.field === 'date' || undefined}
              aria-describedby="date-hint"
            />
          </label>
          <p className="order-form__error" role="alert">
            {err('date')}
          </p>
          {f.date && (
            <div
              className="order-form__slots"
              role="group"
              aria-label={'Collection times on ' + longDate(f.date)}
              ref={(el) => {
                refs.current.time = el?.querySelector('button:not([disabled])') ?? null;
              }}
            >
              {ORDER_API && slotsQ.isFetching && !slotsQ.data && (
                <p className="order-form__hint">Checking the kitchen diary…</p>
              )}
              {slots.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  className="order-form__slot"
                  disabled={s.state !== 'free'}
                  aria-pressed={f.time === s.time}
                  aria-label={
                    s.time + (s.state === 'full' ? ', full' : s.state === 'late' ? ', too soon' : '')
                  }
                  onClick={() => {
                    setF((x) => ({ ...x, time: s.time }));
                    if (bad?.field === 'time') setBad(null);
                  }}
                >
                  {s.time}
                </button>
              ))}
            </div>
          )}
          <p className="order-form__error" role="alert">
            {err('time')}
          </p>
          <p className="order-form__hint" id="date-hint">
            {closed
              ? 'Our doors are closed that day. Please choose another, and we’ll be glad to bake for you.'
              : dayFull
                ? 'Our cake diary is full for that day. Please choose another date.'
                : f.date && earliest && f.date < earliest
                  ? longDate(f.date) +
                    ' is a little too soon: we need 48 hours to bake your cake to perfection. The earliest day is ' +
                    longDate(earliest) +
                    '.'
                  : f.date
                    ? longDate(f.date) +
                      (slots.some((s) => s.state === 'late')
                        ? '. Crossed-out times are already spoken for or a little too soon.'
                        : '. Crossed-out times are already spoken for.')
                    : earliest
                      ? 'We need 48 hours to bake your cake to perfection. The earliest day is ' +
                        longDate(earliest) +
                        '.'
                      : 'We need 48 hours to bake your cake to perfection.'}
          </p>
        </div>
      </fieldset>

      <fieldset className="order-form__step">
        <legend className="order-form__step-title">
          <span className="order-form__step-number" aria-hidden="true">
            4
          </span>
          Add a message
        </legend>
        <div className="order-form__step-body">
          <label className="field">
            <span className="field__label">Piped on top (optional)</span>
            <span className="field__control">
              <input
                ref={(el) => {
                  refs.current.message = el;
                }}
                className="field__input"
                name="message"
                value={f.message}
                onChange={set('message')}
                maxLength={maxMessage}
                placeholder="For example: Happy 30th, Sam"
                aria-invalid={bad?.field === 'message' || undefined}
              />
              <span className="field__count" aria-live="polite">
                {f.message.length} of {maxMessage}
              </span>
            </span>
          </label>
          <p className="order-form__error" role="alert">
            {err('message')}
          </p>
        </div>
      </fieldset>

      <fieldset className="order-form__step">
        <legend className="order-form__step-title">
          <span className="order-form__step-number" aria-hidden="true">
            5
          </span>
          Your details
        </legend>
        <div className="order-form__step-body order-form__stack">
          <div className="order-form__pair">
            <label className="field">
              <span className="field__label">Name</span>
              <input
                ref={(el) => {
                  refs.current.name = el;
                }}
                className="field__input"
                name="name"
                autoComplete="name"
                value={f.name}
                onChange={set('name')}
                aria-invalid={bad?.field === 'name' || undefined}
                aria-describedby={errId('name')}
              />
            </label>
            <label className="field">
              <span className="field__label">Phone</span>
              <input
                ref={(el) => {
                  refs.current.phone = el;
                }}
                className="field__input"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={f.phone}
                onChange={set('phone')}
                aria-invalid={bad?.field === 'phone' || undefined}
                aria-describedby={errId('phone')}
              />
            </label>
          </div>
          <label className="field">
            <span className="field__label">Email</span>
            <input
              ref={(el) => {
                refs.current.email = el;
              }}
              className="field__input"
              name="email"
              type="email"
              autoComplete="email"
              value={f.email}
              onChange={set('email')}
              aria-invalid={bad?.field === 'email' || undefined}
              aria-describedby={errId('email')}
            />
          </label>
          <p className="order-form__error" role="alert" id={'err-' + (bad?.field ?? 'none')}>
            {bad && ['name', 'phone', 'email'].includes(bad.field) ? bad.message : ''}
          </p>
          <label className="field">
            <span className="field__label">Allergies or notes (optional)</span>
            <textarea
              className="field__input"
              name="notes"
              rows={2}
              maxLength={500}
              value={f.notes}
              onChange={set('notes')}
              placeholder="For example: no nuts on top, please"
            />
          </label>
          <label className="order-form__trap" aria-hidden="true">
            Leave this empty
            <input
              tabIndex={-1}
              autoComplete="off"
              name="website"
              value={f.website}
              onChange={set('website')}
            />
          </label>
        </div>
      </fieldset>

      {cake && f.size && price !== undefined && (
        <div className="order-form__summary" aria-live="polite">
          <p>
            {sizeLabel} {cake.name}
            {f.message.trim() ? ` with “${f.message.trim()}”` : ''}.
            <br />
            {f.date && f.time ? `Collect on ${longDate(f.date)} at ${f.time}.` : 'Choose a collection time.'}
          </p>
          <strong>{pounds(price)}</strong>
        </div>
      )}
      <div className="order-form__submit">
        <button type="submit" className="btn btn--raspberry" disabled={sending}>
          {sending ? 'Sending…' : 'Send my order'}
          <BtnArrow />
        </button>
        <p>We’ll email your confirmation, usually within a few hours. There’s nothing to pay online.</p>
      </div>
      <p className="order-form__error" role="alert" data-preview={preview || undefined}>
        {bad?.field === 'form' ? bad.message : ''}
      </p>
    </form>
  );
}
