'use client';

import { useEffect, useRef, useState } from 'react';
import { CAFE } from '@/lib/site';
import { BtnArrow, Close, Menu } from './icons';

type Page = 'home' | 'menu' | 'about';

const LINKS: { page: Page | 'cakes' | 'visit'; href: string; label: string }[] = [
  { page: 'menu', href: '/menu', label: 'Menu' },
  { page: 'cakes', href: '/#order', label: 'Celebration cakes' },
  { page: 'about', href: '/about', label: 'Our story' },
  { page: 'visit', href: '/#visit', label: 'Visit us' },
];

/**
 * The top bar of every page. On the home page it sits over the film in cream and turns solid once the film has
 * scrolled past (the element marked data-header-over); elsewhere it is solid from the start. On narrow screens the
 * links open in a full-screen sheet.
 */
export default function Header({ current, overHero = false }: { current: Page; overHero?: boolean }) {
  const [solid, setSolid] = useState(!overHero);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!overHero) return;
    const hero = document.querySelector('[data-header-over]');
    if (!hero) return;
    const check = () => setSolid(hero.getBoundingClientRect().bottom <= 80);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [overHero]);

  useEffect(() => {
    if (!open) return;
    const back = toggle.current;
    closeBtn.current?.focus();
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', key);
      back?.focus();
    };
  }, [open]);

  return (
    <header className={'header' + (solid ? ' is-solid' : '')}>
      <a href="/" className="header__logo" aria-label="Wren & Crumb, home">
        <img className="header__logo-cream" src="/images/logo-cream.webp" alt="" width={885} height={342} />
        <img className="header__logo-colour" src="/images/logo-colour.webp" alt="" width={885} height={342} />
      </a>
      <nav className="header__nav" aria-label="Main">
        {LINKS.map((l) => (
          <a
            key={l.page}
            href={l.href}
            className="header__link"
            aria-current={l.page === current ? 'page' : undefined}
          >
            {l.label}
          </a>
        ))}
        <a href="/#order" className="header__cta">
          Order a cake
        </a>
      </nav>
      <button
        ref={toggle}
        type="button"
        className="header__toggle"
        aria-label="Open the menu"
        aria-expanded={open}
        aria-controls="site-sheet"
        onClick={() => setOpen(true)}
      >
        <Menu />
      </button>
      <div
        id="site-sheet"
        className="header__sheet"
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="header__sheet-top">
          <img src="/images/logo-cream.webp" alt="Wren & Crumb" width={170} height={66} />
          <button
            ref={closeBtn}
            type="button"
            className="header__toggle"
            aria-label="Close the menu"
            onClick={() => setOpen(false)}
          >
            <Close />
          </button>
        </div>
        <nav className="header__sheet-links" aria-label="Main">
          <a href="/" onClick={() => setOpen(false)}>
            Home
          </a>
          {LINKS.map((l) => (
            <a key={l.page} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="/#order" className="btn btn--cream" onClick={() => setOpen(false)}>
          Order a cake
          <BtnArrow />
        </a>
        <div className="header__sheet-foot">
          <span>
            {CAFE.street}, {CAFE.town} {CAFE.postcode}
          </span>
          <a href={CAFE.phoneHref}>{CAFE.phone}</a>
        </div>
      </div>
    </header>
  );
}
