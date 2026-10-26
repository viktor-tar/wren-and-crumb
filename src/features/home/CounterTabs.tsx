'use client';

import { useRef, useState } from 'react';
import type { Dish } from '@/data/menu';

export type CounterTab = { id: string; label: string; note?: string; dishes: Dish[] };

/** "On the counter today": Favourites first, then one tab per menu section. Arrow keys move between the tabs. */
export default function CounterTabs({ tabs }: { tabs: CounterTab[] }) {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[on];

  function key(e: React.KeyboardEvent, i: number) {
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setOn(n);
    refs.current[n]?.focus();
  }

  return (
    <>
      <div className="counter__tabs" role="tablist" aria-label="Menu sections">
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
            onClick={() => setOn(i)}
            onKeyDown={(e) => key(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="counter-panel" role="tabpanel" aria-labelledby={'tab-' + tab.id}>
        {tab.note && <p className="counter__note">{tab.note}</p>}
        <ul className="counter__grid">
          {tab.dishes.slice(0, 8).map((d) => (
            <li key={d.name} className="dish">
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
