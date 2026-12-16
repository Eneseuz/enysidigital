'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Dictionary } from '@/i18n';
import { useExperience } from '@/store/useExperience';
import { lockScroll } from '@/lib/scroll';
import { cn } from '@/lib/cn';
import card from './FeaturedProject.module.css';
import styles from './TwinProject.module.css';

type Props = {
  dict: Dictionary['projects']['twin'];
  image: string;
  logo: string;
  url: string;
  instagramUrl: string;
};

/** In-app browsers (Instagram, Facebook, TikTok…) can't run the 3D restaurant full screen. */
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|musical_ly|BytedanceWebview|TikTok|Snapchat|LinkedInApp|\bLine\//i;

/**
 * Link that leaves the in-app browser for the phone's real browser:
 * Android → Chrome via an intent URL (falls back to the normal link), iPhone → Safari via x-safari-.
 * Same technique the Turan Chef site uses itself, but done from the top window, where it works.
 */
function externalBrowserUrl(u: string) {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) {
    return `intent://${u.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u)};end`;
  }
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios ? `x-safari-${u}` : u;
}

/**
 * Reference project card for the Turan Chef digital twin. "Explore" opens the
 * client's own 3D restaurant full screen on top of the ENYSI site, exactly as it
 * runs on its own website. The iframe is only created when opened, and the globe
 * stops rendering meanwhile so two 3D scenes never compete for the GPU.
 */
export function TwinProject({ dict, image, logo, url, instagramUrl }: Props) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const s = useExperience.getState();
    s.close();
    s.setPaused(true);
    lockScroll(true);
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      useExperience.getState().setPaused(false);
      lockScroll(false);
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const openViewer = () => {
    setLoaded(false);
    setOpen(true);
  };

  const start = () => {
    if (IN_APP.test(navigator.userAgent)) {
      // inside Instagram & co.: go straight to Safari / Chrome
      window.location.href = externalBrowserUrl(url);
      // if the app refused to hand over (page still on screen), fall back to the in-page viewer
      window.setTimeout(() => {
        if (document.visibilityState === 'visible') openViewer();
      }, 1600);
      return;
    }
    openViewer();
  };

  const viewer =
    open &&
    createPortal(
      <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={dict.viewerTitle} data-lenis-prevent>
        <header className={styles.bar}>
          <span className={styles.title}>
            <span className={styles.dot} />
            {dict.viewerTitle}
          </span>
          <a
            className={styles.barBtn}
            href={IN_APP.test(navigator.userAgent) ? externalBrowserUrl(url) : url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {dict.newTab} ↗
          </a>
          <button ref={closeRef} type="button" className={cn(styles.barBtn, styles.close)} onClick={() => setOpen(false)}>
            {dict.close}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>
        </header>
        <div className={styles.stage}>
          {!loaded && (
            <div className={styles.loading} aria-live="polite">
              <span className={styles.spinner} aria-hidden="true" />
              {dict.loading}
            </div>
          )}
          <iframe
            className={cn(styles.frame, loaded && styles.frameOn)}
            src={url}
            title={dict.viewerTitle}
            allow="fullscreen; autoplay; accelerometer; gyroscope; xr-spatial-tracking; clipboard-write"
            allowFullScreen
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>,
      document.body,
    );

  return (
    <article className={card.featured} data-reveal>
      <div className={card.media}>
        <span className={card.corner} data-pos="tl" />
        <span className={card.corner} data-pos="br" />
        <button type="button" className={styles.cover} onClick={start} aria-label={dict.explore}>
          <img className={styles.coverImg} src={image} alt="" loading="lazy" decoding="async" />
          <img className={styles.logo} src={logo} alt="Turan Chef" loading="lazy" decoding="async" />
          <span className={styles.badge}>3D</span>
          <span className={styles.play} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5.5v13l10-6.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      </div>

      <div className={card.info}>
        <p className={card.label}>
          <span className={card.dot} />
          {dict.label}
        </p>
        <h3 className={card.client}>{dict.client}</h3>
        <p className={card.sector}>{dict.sector}</p>
        <p className={card.summary}>{dict.summary}</p>

        <button ref={openerRef} type="button" className={styles.explore} onClick={start}>
          {dict.explore}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>

        <div className={card.servicesWrap}>
          <p className="micro">{dict.servicesLabel}</p>
          <ul className={card.services}>
            {dict.services.map((s, i) => (
              <li key={s}>
                <span className={card.idx}>{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ul>
          <a className={styles.insta} href={instagramUrl} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
            </svg>
            {dict.instagram}
          </a>
        </div>
      </div>

      {mounted && viewer}
    </article>
  );
}
