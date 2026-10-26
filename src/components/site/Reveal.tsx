'use client';

import { useEffect } from 'react';

/**
 * Scroll reveals for every public page. Elements opt in with a data attribute:
 *   data-reveal            fades up when it scrolls into view
 *   data-reveal="stagger"  its children fade up one after another
 *   data-reveal="photo"    a photo frame: fades in while the photo settles from a slight zoom
 *
 * Progressive enhancement: the server HTML shows everything. This script only hides what is still below the fold, so
 * there is no flash, nothing above the fold waits for JavaScript, and the page reads fine without it. With reduced
 * motion, or without IntersectionObserver, nothing is hidden at all. Renders nothing.
 */
export default function Reveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealState = 'in';
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    );

    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    for (const el of els) {
      if (el.dataset.reveal === 'stagger')
        Array.from(el.children).forEach((c, i) =>
          (c as HTMLElement).style.setProperty('--i', String(Math.min(i, 9))),
        );
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) continue; // already on screen: leave it as it is
      el.dataset.revealState = 'out';
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return null;
}
