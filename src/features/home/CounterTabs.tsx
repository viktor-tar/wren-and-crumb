'use client';

import { useRef, useState } from 'react';
import type { Dish } from '@/data/menu';

export type CounterTab = { id: string; label: string; note?: string; dishes: Dish[] };

/** "On the counter today": Favourites first, then one tab per menu section. Arrow keys move between the tabs. */
export default function CounterTabs({ tabs }: { tabs: CounterTab[] }) {
  const [on, setOn] = useState(0);
  const [switched, setSwitched] = useState(false); // after the first change of tab, the new dishes animate in
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[on];

  function choose(i: number) {
    if (i === on) return;
    setOn(i);
    setSwitched(true);
  }

  function key(e: React.KeyboardEvent, i: number) {
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    choose(n);
    refs.current[n]?.focus();
  }

  return (
    <>
      <div className="counter__tabs" role="tablist" aria-label="Menu sections" data-reveal>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={'tab-' + t.id}
            aria-selected={i === on}
            aria-controls="counter-panel"
            tabIndex={i === on ? 0 : -1}
            className="counter__tab"
            onClick={() => choose(i)}
            onKeyDown={(e) => key(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="counter-panel" role="tabpanel" aria-labelledby={'tab-' + tab.id}>
        {tab.note && (
          <p key={'note-' + tab.id} className="counter__note" data-switched={switched || undefined}>
            {tab.note}
          </p>
        )}
        <ul
          key={tab.id}
          className="counter__grid"
          data-reveal={switched ? undefined : 'stagger'}
          data-switched={switched || undefined}
        >
          {tab.dishes.slice(0, 8).map((d, i) => (
            <li key={d.name} className="dish" style={{ '--i': i } as React.CSSProperties}>
              <img className="dish__img" src={d.image} alt="" loading="lazy" width={400} height={400} />
              <div className="dish__top">
                <h3 className="dish__name">{d.name}</h3>
                <span className="dish__price">{d.price}</span>
              </div>
              <p className="dish__text">{d.description}</p>
              {d.tag && (
                <span className={'tag' + (d.tag === 'Our signature' ? ' tag--signature' : '')}>{d.tag}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
