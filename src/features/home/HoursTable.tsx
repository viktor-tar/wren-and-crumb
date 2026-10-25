'use client';

import { HOURS } from '@/lib/site';
import { useToday } from './OpenNow';

/** Opening hours, with today's row marked once the page knows what day it is in York. */
export default function HoursTable() {
  const today = useToday();
  return (
    <dl className="hours-table">
      {HOURS.map((h) => {
        const on = (h.from as readonly number[]).includes(today);
        return (
          <div key={h.days} className={on ? 'is-today' : undefined}>
            <dt>
              {h.days}
              {on && <span className="visually-hidden"> (today)</span>}
            </dt>
            <dd>{h.time}</dd>
          </div>
        );
      })}
    </dl>
  );
}
