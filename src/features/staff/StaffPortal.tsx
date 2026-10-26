'use client';

/*
 * Wren & Crumb: staff page.
 * Signs staff in against the order sheet, then shows either the cake orders (OrdersView) or the menu editor
 * (MenuEditor). The password is checked by the sheet, which answers with a signed token that runs out after 12 hours;
 * the token is kept for this browser tab only (sessionStorage).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { ORDER_API, callApi, loginSchema } from '@/lib/api';
import MenuEditor from './MenuEditor';
import OrdersView from './OrdersView';
import { OFFLINE, type Session, type View } from './shared';

const sessionSchema = z.object({ token: z.string(), name: z.string(), expires: z.number() });
const KEY = 'wc_staff';
const VIEW_KEY = 'wc_staff_view';

function stored(): Session | null {
  try {
    const s = sessionSchema.safeParse(JSON.parse(sessionStorage.getItem(KEY) || 'null'));
    return s.success && s.data.expires > Date.now() ? s.data : null;
  } catch {
    return null;
  }
}
function store(v: Session | null) {
  try {
    if (v) sessionStorage.setItem(KEY, JSON.stringify(v));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode: stay signed in for this page only */
  }
}

export default function StaffPortal() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [loginMessage, setLoginMessage] = useState('');
  const [view, setViewState] = useState<View>('orders');
  const setView = useCallback((v: View) => {
    setViewState(v);
    try {
      sessionStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the session lives in sessionStorage, read after hydration
    setSession(stored());
    try {
      if (sessionStorage.getItem(VIEW_KEY) === 'menu') setViewState('menu');
    } catch {
      /* no storage: start on the orders */
    }
    setReady(true);
  }, []);

  const signOut = useCallback((message: string) => {
    store(null);
    setSession(null);
    setLoginMessage(message || '');
  }, []);

  if (!ready) return <p className="staff-panel__empty">This page needs JavaScript to open the orders.</p>;
  if (!session)
    return (
      <Login
        message={loginMessage}
        onSignedIn={(s) => {
          store(s);
          setSession(s);
        }}
      />
    );
  if (view === 'menu')
    return (
      <MenuEditor key={session.token} session={session} signOut={signOut} view={view} setView={setView} />
    );
  return <OrdersView key={session.token} session={session} signOut={signOut} view={view} setView={setView} />;
}

function Login({ message, onSignedIn }: { message: string; onSignedIn: (s: Session) => void }) {
  const user = useRef<HTMLInputElement>(null);
  const pass = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState(message);
  const [busy, setBusy] = useState(false);
  useEffect(() => user.current?.focus(), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ORDER_API) {
      setErr('The order sheet is not connected to this page yet.');
      return;
    }
    const u = user.current!.value.trim(),
      p = pass.current!.value;
    if (!u || !p) {
      setErr('Enter your username and password.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const r = await callApi({ action: 'login', username: u, password: p }, loginSchema, {
        offline: OFFLINE,
        timeoutMs: 20000,
      });
      onSignedIn({ token: r.token, name: r.name, expires: r.expires });
    } catch (e2) {
      setBusy(false);
      setErr((e2 as Error).message);
      pass.current!.value = '';
      pass.current!.focus();
    }
  }

  return (
    <div className="staff-login">
      <div className="staff-login__card">
        <img src="/images/logo-colour.webp" alt="Wren & Crumb" width={180} height={70} />
        <h1 className="staff__serif staff-login__title">Staff sign in</h1>
        <form className="staff-login__form" noValidate onSubmit={submit}>
          <label className="staff-field" htmlFor="staff-user">
            Username
            <input
              ref={user}
              className="staff-field__input"
              id="staff-user"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              required
            />
          </label>
          <label className="staff-field" htmlFor="staff-pass">
            Password
            <input
              ref={pass}
              className="staff-field__input"
              id="staff-pass"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <p className="staff__error" role="alert">
            {err}
          </p>
          <button type="submit" className="staff-btn staff-btn--primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <a className="staff-login__back" href="/">
          Back to the website
        </a>
      </div>
    </div>
  );
}
