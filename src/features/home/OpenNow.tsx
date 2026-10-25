'use client';

import { useEffect, useState } from 'react';
import { HOURS } from '@/lib/site';

/** London weekday (0 = Sunday) and minutes past midnight, whatever the visitor's own clock says. */
function londonNow(): { day: number; min: number } {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .formatToParts(new Date())
    .forEach((x) => (p[x.type] = x.value));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { day, min: +p.hour * 60 + +p.minute };
}
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const hoursOn = (day: number) => HOURS.find((h) => (h.from as readonly number[]).includes(day))!;

/** "Open until 17:00", or when the café opens next. Before the page has run, it shows today's usual hours. */
export function openLine(): { open: boolean; text: string } {
  const { day, min } = londonNow();
  const h = hoursOn(day);
  if (min >= toMin(h.open) && min < toMin(h.close)) return { open: true, text: 'Open until ' + h.close };
  if (min < toMin(h.open)) return { open: false, text: 'Closed, opens at ' + h.open };
  return { open: false, text: 'Closed, opens ' + hoursOn((day + 1) % 7).open + ' tomorrow' };
}

export default function OpenNow({ fallback }: { fallback: string }) {
  const [line, setLine] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => setLine(openLine());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className={'open-dot' + (line && !line.open ? ' is-closed' : '')}>
      {line ? line.text : fallback}
    </span>
  );
}

/** Marks today's row in an opening hours table. */
export function useToday(): number {
  const [d, setD] = useState(-1);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the day is only known in the browser
  useEffect(() => setD(londonNow().day), []);
  return d;
}
