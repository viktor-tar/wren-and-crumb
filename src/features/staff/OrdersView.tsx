'use client';

/*
 * Wren & Crumb: cake orders on the staff page.
 * One collection day at a time: new orders waiting for an answer (any day), the day's orders by collection time,
 * the selected order, and the kitchen list of what to bake. Staff confirm or decline new orders, mark cakes ready
 * and collected, edit orders, and add orders taken over the phone or at the counter. The sheet emails the customer
 * when an order is confirmed, ready, declined or cancelled.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { ApiError, callApi, daySchema, orderResultStaffSchema, type Day, type Order } from '@/lib/api';
import { addDays, longDate, shortDate } from '@/lib/dates';
import { Brand, Btn, OFFLINE, ViewSwitch, Who, type Call, type Session, type View } from './shared';

const STATUS: Record<string, string> = {
  pending: 'Waiting',
  confirmed: 'Confirmed',
  ready: 'Ready',
  collected: 'Collected',
  noshow: 'Not collected',
  declined: 'Declined',
  cancelled: 'Cancelled',
};
/* what staff can do from each status: [new status, button text, style, question to ask first] */
const MOVES: Record<string, [string, string, string, string?][]> = {
  pending: [
    ['confirmed', 'Confirm', 'primary'],
    ['declined', 'Decline', 'danger', 'Decline this order? The customer is emailed.'],
  ],
  confirmed: [
    ['ready', 'Cake is ready', 'primary'],
    ['pending', 'Back to waiting', ''],
    ['cancelled', 'Cancel order', 'danger', 'Cancel this order? The customer is emailed.'],
  ],
  ready: [
    ['collected', 'Collected', 'primary'],
    ['noshow', 'Not collected', '', 'Mark as not collected?'],
    ['confirmed', 'Not ready yet', ''],
  ],
  collected: [['ready', 'Undo collected', '']],
  noshow: [['ready', 'They came after all', '']],
  declined: [['pending', 'Reopen', '']],
  cancelled: [['pending', 'Reopen', '']],
};
const COUNTS: Record<string, boolean> = { pending: true, confirmed: true, ready: true, collected: true };
const FILTERS: [string, string][] = [
  ['all', 'All'],
  ['pending', 'Waiting'],
  ['confirmed', 'Confirmed'],
  ['ready', 'Ready'],
  ['collected', 'Collected'],
  ['other', 'Other'],
];
function stamp(t: string) {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(t || '');
  return m ? shortDate(m[1]) + ', ' + m[2] : t || '';
}

type FormOpen = { order: Order | null };

export default function OrdersView(props: {
  session: Session;
  signOut: (m: string) => void;
  view: View;
  setView: (v: View) => void;
}) {
  const { session, signOut } = props;
  const qc = useQueryClient();
  const [date, setDate] = useState('');
  const [sel, setSel] = useState('');
  const [filter, setFilter] = useState('all');
  const [asking, setAsking] = useState<[string, string, string] | null>(null); // [id, status, question]
  const [form, setForm] = useState<FormOpen | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  const call: Call = useCallback(
    (action, body, schema) =>
      callApi({ ...body, action, token: session.token }, schema, { offline: OFFLINE, timeoutMs: 30000 }),
    [session.token],
  );

  const q = useQuery({
    queryKey: ['staff-day', session.token, date],
    queryFn: () => call('day', date ? { date } : {}, daySchema),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const D: Day | undefined = q.data;
  // while another day loads, the previous day's answer stays on screen: show it as loading, not as that day
  const loadingDay = q.isPlaceholderData;
  useEffect(() => {
    if (!q.isError) return;
    const e = q.error as ApiError;
    if (e.code === 'auth') signOut(e.message);
    else setError(e.message); // eslint-disable-line react-hooks/set-state-in-effect -- follows the sheet's answer
  }, [q.errorUpdatedAt, q.isError, q.error, signOut]);
  useEffect(() => {
    if (D && !date) setDate(D.date); // eslint-disable-line react-hooks/set-state-in-effect -- the sheet knows today
  }, [D, date]);

  const refresh = () => qc.invalidateQueries({ queryKey: ['staff-day', session.token] });

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await fn();
      await refresh();
    } catch (e) {
      const er = e as ApiError;
      if (er.code === 'auth') signOut(er.message);
      else setError(er.message);
    } finally {
      setBusy(false);
      setAsking(null);
    }
  }
  const move = (id: string, status: string) =>
    act(() => call('setStatus', { id, status }, orderResultStaffSchema));

  const all = D ? [...D.orders, ...D.requests.filter((r) => !D.orders.some((o) => o.id === r.id))] : [];
  const current = all.find((o) => o.id === sel) || null;
  const shown = (D?.orders ?? []).filter((o) =>
    filter === 'all'
      ? true
      : filter === 'other'
        ? ['noshow', 'declined', 'cancelled'].includes(o.status)
        : o.status === filter,
  );
  const live = (D?.orders ?? []).filter((o) => COUNTS[o.status]);
  const bake = Object.entries(
    live
      .filter((o) => o.status === 'pending' || o.status === 'confirmed')
      .reduce<Record<string, number>>((m, o) => {
        const k = o.size + ' ' + o.cake;
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {}),
  ).sort((a, b) => a[0].localeCompare(b[0]));

  function pick(id: string, d?: string) {
    setSel(id);
    setAsking(null);
    if (d && D && d !== D.date) setDate(d);
    setTimeout(() => {
      if (window.innerWidth < 1000) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  return (
    <>
      <header className="staff__top">
        <Brand view="Cake orders" />
        <ViewSwitch view={props.view} setView={props.setView} />
        <div className="staff__dates">
          <Btn
            text="‹"
            cls="staff-btn--icon"
            label="Previous day"
            onClick={() => D && setDate(addDays(D.date, -1))}
          />
          <input
            className="staff__date"
            type="date"
            aria-label="Day"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <Btn
            text="›"
            cls="staff-btn--icon"
            label="Next day"
            onClick={() => D && setDate(addDays(D.date, 1))}
          />
          <Btn text="Today" onClick={() => D && setDate(D.today)} disabled={!D || D.date === D.today} />
        </div>
        <Btn
          text="New order"
          cls="staff-btn--primary"
          onClick={() => D && setForm({ order: null })}
          disabled={!D}
        />
        <Who session={session} signOut={signOut} />
      </header>
      <div className="staff__body">
        {error && (
          <div className="staff__alert" role="alert">
            {error}
          </div>
        )}
        {!D ? (
          <p className="staff-panel__empty">{q.isFetching ? 'Opening the orders…' : 'Nothing loaded yet.'}</p>
        ) : (
          <>
            <div className="staff__dayline">
              <h1 className="staff__serif staff__dayname">
                {longDate(loadingDay && date ? date : D.date)}
                {!loadingDay && D.date === D.today ? ' (today)' : ''}
              </h1>
              <span className="staff__fresh" role="status">
                {loadingDay
                  ? 'Opening this day…'
                  : q.isFetching
                    ? 'Updating…'
                    : D.hours.closed
                      ? 'Closed this day.'
                      : `Open ${D.hours.opens}–${D.hours.closes}.`}
              </span>
            </div>
            <div
              className="staff__summary"
              style={loadingDay ? { opacity: 0.45 } : undefined}
              aria-busy={loadingDay}
            >
              <Tile
                n={live.length + ' / ' + D.settings.cakesPerDay}
                l="Cakes for this day"
                alert={live.length >= D.settings.cakesPerDay}
              />
              <Tile n={D.requests.length} l="New orders, all days" alert={D.requests.length > 0} />
              <Tile n={D.summary.confirmed} l="Confirmed" />
              <Tile n={D.summary.ready} l="Ready to collect" />
              <Tile n={'£' + D.summary.value.toFixed(2).replace(/\.00$/, '')} l="Taken on collection" />
            </div>
            <div
              className="staff__cols"
              style={loadingDay ? { opacity: 0.45 } : undefined}
              aria-busy={loadingDay}
            >
              <div style={{ display: 'grid', gap: 20 }}>
                <section className="staff-panel" aria-label="New orders">
                  <div className="staff-panel__head">
                    <h2 className="staff__serif staff-panel__title">New orders</h2>
                    <span className="staff-panel__cap">Waiting for you to confirm or decline</span>
                  </div>
                  {D.requests.length ? (
                    D.requests.map((o) => (
                      <Row key={o.id} o={o} on={o.id === sel} withDay onPick={() => pick(o.id, o.date)} />
                    ))
                  ) : (
                    <p className="staff-panel__empty">No new orders.</p>
                  )}
                </section>
                <section className="staff-panel" aria-label="Orders for this day">
                  <div className="staff-panel__head">
                    <h2 className="staff__serif staff-panel__title">Collections</h2>
                    <div className="staff__filters" role="group" aria-label="Show">
                      {FILTERS.map(([k, label]) => (
                        <button
                          key={k}
                          type="button"
                          className="staff-chip"
                          aria-pressed={filter === k}
                          onClick={() => setFilter(k)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {shown.length ? (
                    shown.map((o) => <Row key={o.id} o={o} on={o.id === sel} onPick={() => pick(o.id)} />)
                  ) : (
                    <p className="staff-panel__empty">
                      {loadingDay
                        ? 'Opening this day…'
                        : D.orders.length
                          ? 'No orders match.'
                          : 'No cakes to collect on this day.'}
                    </p>
                  )}
                </section>
              </div>
              <div style={{ display: 'grid', gap: 20 }}>
                <section className="staff-panel" aria-label="Selected order" ref={cardRef}>
                  <div className="staff-panel__head">
                    <h2 className="staff__serif staff-panel__title">Order</h2>
                  </div>
                  {current ? (
                    <Card
                      o={current}
                      busy={busy}
                      asking={asking && asking[0] === current.id ? asking : null}
                      onMove={(status, question) =>
                        question ? setAsking([current.id, status, question]) : move(current.id, status)
                      }
                      onConfirm={() => asking && move(asking[0], asking[1])}
                      onCancelAsk={() => setAsking(null)}
                      onEdit={() => setForm({ order: current })}
                    />
                  ) : (
                    <p className="staff-panel__empty">Choose an order to see it here.</p>
                  )}
                </section>
                <section className="staff-panel" aria-label="To bake">
                  <div className="staff-panel__head">
                    <h2 className="staff__serif staff-panel__title">To bake for this day</h2>
                    <span className="staff-panel__cap">Waiting and confirmed orders</span>
                  </div>
                  {bake.length ? (
                    <div className="staff-bake">
                      {bake.map(([k, n]) => (
                        <div key={k} className="staff-bake__row">
                          <span>{k}</span>
                          <b>× {n}</b>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="staff-panel__empty">
                      {loadingDay ? 'Opening this day…' : 'Nothing to bake for this day.'}
                    </p>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
      {form && D && (
        <OrderDialog
          D={D}
          order={form.order}
          call={call}
          close={() => setForm(null)}
          signOut={signOut}
          saved={async (o) => {
            setForm(null);
            setSel(o.id);
            if (o.date !== D.date) setDate(o.date);
            await refresh();
          }}
        />
      )}
    </>
  );
}

function Tile({ n, l, alert }: { n: number | string; l: string; alert?: boolean }) {
  return (
    <div className={'staff-tile' + (alert ? ' staff-tile--alert' : '')}>
      <div className="staff-tile__number staff__serif">{n}</div>
      <div className="staff-tile__label">{l}</div>
    </div>
  );
}

function Row({ o, on, onPick, withDay }: { o: Order; on: boolean; onPick: () => void; withDay?: boolean }) {
  return (
    <button
      type="button"
      className={'staff-row' + (withDay ? ' staff-row--day' : '') + (on ? ' is-on' : '')}
      onClick={onPick}
      aria-pressed={on}
    >
      <span className="staff-row__time">
        {withDay && <span className="staff-row__day">{shortDate(o.date)}</span>}
        {o.time}
      </span>
      <span>
        <span className="staff-row__name">{o.name}</span>
        <span className="staff-row__meta">
          {o.size} {o.cake}
          {o.message ? ' · “' + o.message + '”' : ''}
        </span>
      </span>
      <span className={'staff-pill staff-pill--' + o.status}>{STATUS[o.status] || o.status}</span>
    </button>
  );
}

function Card(props: {
  o: Order;
  busy: boolean;
  asking: [string, string, string] | null;
  onMove: (status: string, question?: string) => void;
  onConfirm: () => void;
  onCancelAsk: () => void;
  onEdit: () => void;
}) {
  const { o } = props;
  const facts: [string, React.ReactNode][] = [
    ['Cake', o.size + ' ' + o.cake],
    ['Price', o.price],
    ['Message', o.message ? <span className="staff__msg">{o.message}</span> : 'None'],
    ['Collect', longDate(o.date) + ' at ' + o.time],
    ['Phone', o.phone ? <a href={'tel:' + o.phone.replace(/[^\d+]/g, '')}>{o.phone}</a> : '—'],
    ['Email', o.email ? <a href={'mailto:' + o.email}>{o.email}</a> : '—'],
    ['Notes', o.notes || 'None'],
    ['Reference', o.ref],
    ['From', o.source === 'web' ? 'Website' : o.source === 'phone' ? 'Phone' : 'Counter'],
    ['Updated', stamp(o.updated) + (o.updatedBy ? ' by ' + o.updatedBy : '')],
  ];
  return (
    <div className="staff-card">
      <div className="staff-card__top">
        <h3 className="staff__serif staff-card__name">{o.name}</h3>
        <span className={'staff-pill staff-pill--' + o.status}>{STATUS[o.status] || o.status}</span>
      </div>
      <dl className="staff-card__facts">
        {facts.map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {props.asking ? (
        <div className="staff-card__confirm" role="alertdialog" aria-label="Are you sure?">
          <span>{props.asking[2]}</span>
          <Btn
            text="Yes"
            cls="staff-btn--primary staff-btn--small"
            onClick={props.onConfirm}
            disabled={props.busy}
          />
          <Btn text="No" cls="staff-btn--small" onClick={props.onCancelAsk} />
        </div>
      ) : (
        <div className="staff-card__actions">
          {(MOVES[o.status] || []).map(([to, text, style, question]) => (
            <Btn
              key={to}
              text={text}
              cls={style ? 'staff-btn--' + style : ''}
              disabled={props.busy}
              onClick={() => props.onMove(to, question)}
            />
          ))}
          <Btn text="Edit" onClick={props.onEdit} disabled={props.busy} />
        </div>
      )}
    </div>
  );
}

/* ---------------- new order / edit ---------------- */
const staffFormSchema = z.object({
  date: z.string().min(1, 'Choose a collection day.'),
  time: z.string().min(1, 'Choose a collection time.'),
  cake: z.string().min(1, 'Choose a cake.'),
  size: z.string().min(1, 'Choose a size.'),
  message: z.string(),
  name: z.string().trim().min(2, 'Add a name.'),
  phone: z.string().trim(),
  email: z.string().trim(),
  notes: z.string().trim(),
  notify: z.boolean(),
});

function OrderDialog(props: {
  D: Day;
  order: Order | null;
  call: Call;
  close: () => void;
  signOut: (m: string) => void;
  saved: (o: Order) => void;
}) {
  const { D, order } = props;
  const isNew = !order;
  const [f, setF] = useState(() =>
    order
      ? {
          date: order.date,
          time: order.time,
          cake: order.cake,
          size: order.size.replace(/\D/g, ''),
          message: order.message,
          name: order.name,
          phone: order.phone,
          email: order.email,
          notes: order.notes,
          notify: false,
        }
      : {
          date: D.date,
          time: D.slots[2] || D.slots[0] || '12:30',
          cake: D.cakes[0]?.name || '',
          size: '8',
          message: '',
          name: '',
          phone: '',
          email: '',
          notes: '',
          notify: true,
        },
  );
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const d = dlg.current!;
    if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
    nameRef.current?.focus();
    return () => {
      try {
        d.close();
      } catch {
        /* already closed */
      }
    };
  }, []);

  const cake = D.cakes.find((c) => c.name === f.cake);
  const price = cake?.prices[f.size];
  const set =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = staffFormSchema.safeParse(f);
    if (!r.success) {
      setErr(r.error.issues[0].message);
      return;
    }
    if (r.data.message.length > D.settings.messageLength) {
      setErr(`The message can be up to ${D.settings.messageLength} characters.`);
      return;
    }
    const v = r.data;
    const body: Record<string, unknown> = {
      date: v.date,
      time: v.time,
      cake: v.cake,
      size: v.size,
      message: v.message.trim(),
      name: v.name,
      phone: v.phone,
      email: v.email,
      notes: v.notes,
    };
    if (isNew) {
      body.source = 'phone';
      body.notify = v.notify;
    } else body.id = order!.id;
    setSaving(true);
    setErr('');
    try {
      const res = await props.call(isNew ? 'create' : 'update', body, orderResultStaffSchema);
      props.saved(res.order);
    } catch (e2) {
      setSaving(false);
      const er = e2 as ApiError;
      if (er.code === 'auth') {
        props.close();
        props.signOut(er.message);
      } else setErr(er.message);
    }
  }

  const field = (label: string, input: React.ReactNode) => (
    <label className="staff-field">
      {label}
      {input}
    </label>
  );
  return (
    <dialog
      ref={dlg}
      className="staff-dialog"
      aria-label={isNew ? 'New order' : 'Edit order'}
      onCancel={props.close}
    >
      <form className="staff-dialog__form" noValidate onSubmit={submit}>
        <h2 className="staff__serif staff-dialog__title">{isNew ? 'New order' : 'Edit order'}</h2>
        <div className="staff__grid2">
          {field(
            'Cake',
            <select className="staff-field__input" value={f.cake} onChange={set('cake')}>
              {D.cakes.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>,
          )}
          {field(
            'Size',
            <select className="staff-field__input" value={f.size} onChange={set('size')}>
              {D.sizes.map((s) => (
                <option key={s.id} value={s.id} disabled={!cake?.prices[s.id]}>
                  {s.label}
                  {cake?.prices[s.id] ? ' · £' + cake.prices[s.id] : ''}
                </option>
              ))}
            </select>,
          )}
        </div>
        <div className="staff__grid2">
          {field(
            'Collection day',
            <input className="staff-field__input" type="date" value={f.date} onChange={set('date')} />,
          )}
          {field(
            'Time',
            <input
              className="staff-field__input"
              type="time"
              step={900}
              value={f.time}
              onChange={set('time')}
            />,
          )}
        </div>
        {field(
          'Message on the cake',
          <input
            className="staff-field__input"
            value={f.message}
            onChange={set('message')}
            maxLength={D.settings.messageLength}
          />,
        )}
        <div className="staff__grid2">
          {field(
            'Name',
            <input
              ref={nameRef}
              className="staff-field__input"
              value={f.name}
              onChange={set('name')}
              autoComplete="off"
            />,
          )}
          {field(
            'Phone',
            <input
              className="staff-field__input"
              type="tel"
              value={f.phone}
              onChange={set('phone')}
              autoComplete="off"
            />,
          )}
        </div>
        {field(
          'Email',
          <input
            className="staff-field__input"
            type="email"
            value={f.email}
            onChange={set('email')}
            autoComplete="off"
          />,
        )}
        {field(
          'Notes',
          <textarea className="staff-field__input" rows={2} value={f.notes} onChange={set('notes')} />,
        )}
        {isNew && (
          <label className="staff-field__check">
            <input
              type="checkbox"
              checked={f.notify}
              onChange={(e) => setF((x) => ({ ...x, notify: e.target.checked }))}
            />
            Email the customer a confirmation (needs their email)
          </label>
        )}
        <p className="staff__error" role="alert">
          {err}
        </p>
        <div className="staff-dialog__foot">
          <span className="staff__saving">{price ? 'Price: £' + price : ''}</span>
          <Btn text="Close" onClick={props.close} />
          <button type="submit" className="staff-btn staff-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : isNew ? 'Add order' : 'Save changes'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
