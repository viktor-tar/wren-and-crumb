'use client';

import { useEffect, useRef } from 'react';

/** The 120 frames of the hero film: public/film/wc-film-001.webp … 120 (and smaller copies in film/small for phones). */
const FRAMES = 120;
const frameUrl = (i: number, small: boolean) =>
  `/film/${small ? 'small/' : ''}wc-film-${String(i + 1).padStart(3, '0')}.webp`;

declare global {
  interface Window {
    wcFilm?: boolean;
  }
}

/**
 * Plays the walk up to the shop as the visitor scrolls: the frames are drawn to a canvas, one per scroll position,
 * while the hero stays pinned. The words over it fade out near the end so the shopfront fills the screen.
 * With reduced motion it does nothing (the still photo stays, see FilmMode).
 */
export default function HeroFilm() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('wc-static')) return;
    window.wcFilm = true;
    const hero = document.querySelector<HTMLElement>('.hero');
    const body = document.querySelector<HTMLElement>('.hero__body');
    const scrim = document.querySelector<HTMLElement>('.hero__scrim');
    const bar = document.querySelector<HTMLElement>('.hero__progress');
    const holder = box.current;
    if (!hero || !holder) return;

    const canvas = document.createElement('canvas');
    holder.appendChild(canvas);
    const ctx = canvas.getContext('2d')!;
    // the same size of frames as the still the browser chose, so nothing changes when the film takes over
    const poster = document.querySelector<HTMLImageElement>('.hero__poster');
    const small = poster?.currentSrc
      ? poster.currentSrc.includes('/film/small/')
      : Math.min(window.innerWidth, window.innerHeight * 1.78) * Math.min(2, devicePixelRatio) <= 1100;
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let current = -1,
      want = 0,
      raf = 0,
      dead = false;

    // where the still sits in its frame (object-position, in %), read once so the film matches it at every size
    let fx = 0.5,
      fy = 0.6;
    function place() {
      const pos = poster ? getComputedStyle(poster).objectPosition.split(' ') : [];
      if (pos.length === 2 && pos.every((v) => v.endsWith('%'))) {
        fx = parseFloat(pos[0]) / 100;
        fy = parseFloat(pos[1]) / 100;
      }
    }
    place();

    function size() {
      place();
      const r = holder!.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      current = -1;
      draw();
    }
    /** The nearest frame that has loaded, so fast scrolling never shows a blank. */
    function nearest(i: number) {
      for (let d = 0; d < FRAMES; d++) {
        const a = imgs[i - d],
          b = imgs[i + d];
        if (a && a.complete && a.naturalWidth) return i - d;
        if (b && b.complete && b.naturalWidth) return i + d;
      }
      return -1;
    }
    function draw() {
      const i = nearest(want);
      if (i < 0 || i === current) return;
      current = i;
      const img = imgs[i]!,
        cw = canvas.width,
        ch = canvas.height;
      // cover, placed exactly like the still (its CSS object-position), so the two line up
      const k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * k,
        h = img.naturalHeight * k;
      ctx.drawImage(img, (cw - w) * fx, (ch - h) * fy, w, h);
      holder!.classList.add('is-on');
    }
    function progress() {
      const r = hero!.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
    }
    function update() {
      raf = 0;
      const p = progress();
      want = Math.round(p * (FRAMES - 1));
      draw();
      // the words stay until two thirds of the way, then make room for the shopfront
      const fade = Math.min(1, Math.max(0, (p - 0.62) / 0.26));
      if (body) {
        body.style.opacity = String(1 - fade);
        body.style.transform = `translateY(${-fade * 40}px)`;
        body.style.visibility = fade >= 1 ? 'hidden' : '';
      }
      if (scrim) scrim.style.opacity = String(1 - fade * 0.75);
      if (bar) bar.style.transform = `scaleX(${p})`;
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    /* load the first frame at once, then the rest in order of distance from where the visitor is */
    function load(i: number) {
      if (imgs[i] || dead) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (Math.abs(i - want) < 3 || current < 0) draw();
      };
      img.src = frameUrl(i, small);
      imgs[i] = img;
    }
    load(0);
    let next = 1;
    function queue() {
      if (dead) return;
      for (let n = 0; n < 6 && next < FRAMES; n++, next++) load(next);
      if (next < FRAMES) setTimeout(queue, 60);
    }
    /* the other frames (several MB) wait until the visitor scrolls, or two seconds after the page has loaded,
       so they never compete with the page's own photos and fonts on a slow phone connection */
    let started = false;
    let idle = 0;
    function start() {
      if (started || dead) return;
      started = true;
      window.removeEventListener('scroll', start);
      clearTimeout(idle);
      queue();
    }
    const afterLoad = () => {
      idle = window.setTimeout(start, 2000);
    };
    window.addEventListener('scroll', start, { passive: true });
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });

    size();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', size);
    return () => {
      dead = true;
      clearTimeout(idle);
      window.removeEventListener('scroll', start);
      window.removeEventListener('load', afterLoad);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', size);
      canvas.remove();
    };
  }, []);

  return <div ref={box} className="hero__film" aria-hidden="true" />;
}
