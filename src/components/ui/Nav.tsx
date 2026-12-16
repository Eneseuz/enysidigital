'use client';

import Link from 'next/link';
import { useEffect, useState, type MouseEvent } from 'react';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n';
import { scrollToId } from '@/lib/scroll';
import { useExperience } from '@/store/useExperience';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import styles from './Nav.module.css';

type Props = { dict: Dictionary['nav']; locale: Locale };

export function Nav({ dict, locale }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [inServices, setInServices] = useState(false);
  const [peek, setPeek] = useState(false);
  const other: Locale = locale === 'tr' ? 'en' : 'tr';

  const links = [
    { id: 'services', label: dict.services },
    { id: 'projects', label: dict.projects },
    { id: 'about', label: dict.about },
    { id: 'contact', label: dict.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  // slide the bar away while the services globe fills the screen
  useEffect(() => {
    const section = document.getElementById('services');
    if (!section) return;
    const io = new IntersectionObserver(([entry]) => setInServices(entry.isIntersecting), {
      // a thin line just below the top edge: true while the section covers it
      rootMargin: '0px 0px -98% 0px',
    });
    io.observe(section);
    // bring it back when the pointer goes to the top edge
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (e.clientY < 70) setPeek(true);
      else if (e.clientY > 150) setPeek(false);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const hidden = inServices && !peek && !open;

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setOpen(false);
    useExperience.getState().close();
    scrollToId(id);
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <header className={cn(styles.nav, scrolled && styles.scrolled, open && styles.isOpen, hidden && styles.hidden)}>
      <a href="#top" className={styles.brand} onClick={(e) => go(e, 'top')} aria-label="ENYSI DIGITAL">
        <Logo compact />
      </a>

      <nav className={styles.links} aria-label="Primary">
        {links.map((l, i) => (
          <a key={l.id} href={`#${l.id}`} onClick={(e) => go(e, l.id)} className={styles.link}>
            <span className={styles.idx}>0{i + 1}</span>
            {l.label}
          </a>
        ))}
      </nav>

      <div className={styles.right}>
        <Link href={`/${other}`} className={styles.lang} hrefLang={other} lang={other}>
          <span className={styles.langCurrent}>{locale.toUpperCase()}</span>
          <span className={styles.langSep}>/</span>
          <span>{dict.switchTo}</span>
        </Link>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={styles.menuLabel}>{open ? dict.close : dict.menu}</span>
          <span className={styles.burger} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <div id="mobile-menu" className={styles.sheet} hidden={!open}>
        <ul>
          {links.map((l, i) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={(e) => go(e, l.id)}>
                <span className={styles.idx}>0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
