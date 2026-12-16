'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Dictionary } from '@/i18n';
import { scrollToId } from '@/lib/scroll';
import styles from './Hero.module.css';

export function Hero({ dict }: { dict: Dictionary['hero'] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ delay: 0.9, defaults: { ease: 'expo.out' } });
        tl.from('[data-line]', { yPercent: 115, duration: 1.6, stagger: 0.09 })
          .from('[data-fade]', { autoAlpha: 0, y: 16, duration: 1.2, stagger: 0.08 }, '-=1.1')
          .from('[data-rule]', { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, '-=1.3');
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <p className={styles.eyebrow} data-fade>
          <span className={styles.dot} />
          {dict.eyebrow}
        </p>

        <h1 id="hero-title" className={styles.title}>
          <span className={styles.mask}>
            <span data-line className={styles.l1}>
              {dict.lines[0]}
            </span>
          </span>
          <span className={styles.mask}>
            <span data-line className={styles.l2}>
              {dict.lines[1]}
            </span>
          </span>
          <span className={styles.mask}>
            <span data-line className={`${styles.l3} chrome-text`}>
              {dict.lines[2]}
            </span>
          </span>
        </h1>

        <div className={styles.bottom}>
          <span className={styles.rule} data-rule />
          <p className={styles.sub} data-fade>
            {dict.sub}
          </p>
          <button type="button" className={styles.cta} data-fade onClick={() => scrollToId('services')}>
            <span className={styles.ctaLabel}>{dict.cta}</span>
            <span className={styles.ctaIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div className={styles.meta} data-fade aria-hidden="true">
        <span>{dict.coords}</span>
        <span className={styles.scroll}>
          {dict.scroll}
          <i />
        </span>
      </div>
    </section>
  );
}
