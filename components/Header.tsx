'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { SITE_NAME, whatsappUrl } from '@/lib/site';

type NavLink = { href: string; key: 'navPreorder' | 'navReadyStock' | 'navStory' | 'navContact'; external: boolean };

const LINKS: NavLink[] = [
  { href: '/pre-order', key: 'navPreorder', external: false },
  { href: '/ready-stock', key: 'navReadyStock', external: false },
  { href: '/about', key: 'navStory', external: false },
  { href: whatsappUrl(), key: 'navContact', external: true },
];

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Header() {
  const { toggle, t, lang } = useLanguage();
  const { totalCount, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // While the drawer is open: lock page scroll, close on Escape, keep Tab inside the drawer,
  // and hand focus back to the menu button afterwards.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const menuButton = menuButtonRef.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const items = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // The drawer is mobile-only: if the window grows to desktop width, close it.
    const media = window.matchMedia('(min-width: 1024px)');
    const onResize = () => {
      if (media.matches) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    media.addEventListener?.('change', onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener?.('change', onResize);
      menuButton?.focus();
    };
  }, [menuOpen]);

  const renderLink = (link: NavLink, className: string, children?: React.ReactNode) =>
    link.external ? (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} onClick={closeMenu}>
        {children ?? t(link.key)}
      </a>
    ) : (
      <Link href={link.href} className={className} onClick={closeMenu}>
        {children ?? t(link.key)}
      </Link>
    );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-silver bg-mist/90 backdrop-blur-md">
        <nav className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:h-[84px] sm:gap-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="min-w-0 truncate font-serif text-[19px] font-medium tracking-[0.3px] sm:text-[26px] sm:tracking-[0.5px]"
          >
            {SITE_NAME}
          </Link>

          <ul className="hidden gap-10 text-sm font-medium lg:flex">
            {LINKS.map((link) => (
              <li key={link.key}>
                {renderLink(
                  link,
                  'group relative inline-flex min-h-[44px] items-center py-1',
                  <>
                    {t(link.key)}
                    <span className="absolute bottom-[8px] left-0 h-[1px] w-0 bg-deep transition-all duration-300 group-hover:w-full" />
                  </>
                )}
              </li>
            ))}
          </ul>

          <div className="flex flex-none items-center gap-1 sm:gap-3 lg:gap-5">
            {/* Cart button with live count */}
            <button
              onClick={openCart}
              className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 px-1.5 text-sm font-medium transition-colors hover:text-dusk"
              aria-label="Open cart"
            >
              <svg className="h-[20px] w-[20px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
              </svg>
              <span className="hidden sm:inline">{totalCount > 0 ? `(${totalCount})` : '(0)'}</span>
              {totalCount > 0 && (
                <span className="absolute right-0 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-deep px-1 text-[10px] font-bold leading-none text-mist sm:hidden">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              className="inline-flex h-10 items-center border border-steel px-2.5 text-[11px] font-semibold tracking-wide text-midnight transition-colors hover:border-deep hover:text-dusk sm:px-3 sm:text-xs"
              onClick={toggle}
            >
              EN / BM
            </button>

            <button
              ref={menuButtonRef}
              className="inline-flex h-11 w-11 items-center justify-center lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span className="flex flex-col gap-[5px]" aria-hidden="true">
                <span className="block h-[1.5px] w-6 bg-midnight" />
                <span className="block h-[1.5px] w-6 bg-midnight" />
                <span className="block h-[1.5px] w-6 bg-midnight" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile navigation drawer. A sibling of <header> (not a child) because the header's
          backdrop blur would otherwise become the containing block of this fixed panel. */}
      <div className="lg:hidden" data-testid="mobile-nav">
        <div
          onClick={closeMenu}
          aria-hidden="true"
          data-testid="mobile-nav-backdrop"
          className={`fixed inset-0 z-[60] bg-midnight/50 transition-opacity duration-300 ${
            menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />
        <div
          id="mobile-menu"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Menu' : 'Menu navigasi'}
          // Visibility flips instantly on open (so focus can move in straight away) and only after
          // the slide-out finishes on close (so it still animates).
          className={`fixed right-0 top-0 z-[61] flex h-dvh w-[min(320px,85vw)] flex-col bg-mist shadow-2xl ${
            menuOpen
              ? 'visible translate-x-0 [transition:transform_300ms_ease-in-out,visibility_0s]'
              : 'invisible translate-x-full [transition:transform_300ms_ease-in-out,visibility_0s_linear_300ms]'
          }`}
        >
          <div className="flex h-[64px] flex-none items-center justify-between border-b border-silver px-5">
            <span className="font-serif text-lg font-medium">{SITE_NAME}</span>
            <button
              ref={closeButtonRef}
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center text-steel transition-colors hover:text-midnight"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <ul className="flex-1 overflow-y-auto px-5 py-3">
            {LINKS.map((link) => (
              <li key={link.key} className="border-b border-silver last:border-b-0">
                {renderLink(
                  link,
                  'flex min-h-[56px] items-center justify-between text-[17px] font-medium text-midnight transition-colors hover:text-dusk'
                )}
              </li>
            ))}
          </ul>

          <div className="flex-none border-t border-silver px-5 py-4 text-xs text-steel">{t('footerDelivery')}</div>
        </div>
      </div>
    </>
  );
}
