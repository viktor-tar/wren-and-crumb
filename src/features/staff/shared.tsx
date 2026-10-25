'use client';

import type { z } from 'zod';

export type View = 'orders' | 'menu';
export type Session = { token: string; name: string; expires: number };
export type Call = <T>(action: string, body: Record<string, unknown>, schema: z.ZodType<T>) => Promise<T>;

export const OFFLINE = 'Could not reach the order sheet. Check the connection and try again.';

export function Btn(props: {
  text: string;
  cls?: string;
  onClick?: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={'staff__btn' + (props.cls ? ' ' + props.cls : '')}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.label}
    >
      {props.text}
    </button>
  );
}

/** Orders / Menu, in the dark bar at the top of the staff page. */
export function ViewSwitch({ view, setView }: { view: View; setView: (v: View) => void }) {
  return (
    <nav className="staff__views" aria-label="Staff page">
      {(
        [
          ['orders', 'Orders'],
          ['menu', 'Menu'],
        ] as const
      ).map(([v, label]) => (
        <button
          key={v}
          type="button"
          className={'staff__view' + (view === v ? ' is-on' : '')}
          aria-current={view === v ? 'page' : undefined}
          onClick={() => setView(v)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

/** The top bar's left side: the café's name and which view this is. */
export function Brand({ view }: { view: string }) {
  return (
    <div className="staff__serif staff__brand">
      Wren &amp; Crumb<small>{view}</small>
    </div>
  );
}

export function Who({ session, signOut }: { session: Session; signOut: (m: string) => void }) {
  return (
    <div className="staff__who">
      <span>{session.name}</span>
      <button type="button" className="staff__btn staff__btn--small" onClick={() => signOut('')}>
        Sign out
      </button>
    </div>
  );
}
