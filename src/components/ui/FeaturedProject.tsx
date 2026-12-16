'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n';
import { cn } from '@/lib/cn';
import styles from './FeaturedProject.module.css';

type Props = {
  dict: Dictionary['projects']['featured'];
  video: { src: string; poster: string };
};

/**
 * Reference project with its vertical reel. The video only loads and plays
 * while it is on screen, starts muted (browsers block autoplay with sound),
 * and can be unmuted or paused by the visitor.
 */
export function FeaturedProject({ dict, video }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduced && !userPaused.current) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (!el.muted && el.paused) el.play().catch(() => {});
  };

  return (
    <article className={styles.featured} data-reveal>
      <div className={styles.media}>
        <span className={styles.corner} data-pos="tl" />
        <span className={styles.corner} data-pos="br" />
        <video
          ref={ref}
          className={styles.video}
          src={video.src}
          poster={video.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
          aria-label={dict.client}
        />
        <div className={styles.controls}>
          <button type="button" className={styles.ctrl} onClick={togglePlay} aria-pressed={!playing}>
            {playing ? dict.pause : dict.play}
          </button>
          <button
            type="button"
            className={cn(styles.ctrl, !muted && styles.ctrlOn)}
            onClick={toggleSound}
            aria-pressed={!muted}
          >
            <span className={styles.eq} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {muted ? dict.soundOn : dict.soundOff}
          </button>
        </div>
      </div>

      <div className={styles.info}>
        <p className={styles.label}>
          <span className={styles.dot} />
          {dict.label}
        </p>
        <h3 className={styles.client}>{dict.client}</h3>
        <p className={styles.sector}>{dict.sector}</p>
        <p className={styles.summary}>{dict.summary}</p>

        <div className={styles.servicesWrap}>
          <p className="micro">{dict.servicesLabel}</p>
          <ul className={styles.services}>
            {dict.services.map((s, i) => (
              <li key={s}>
                <span className={styles.idx}>{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
