'use client';

import { useEffect, useState } from 'react';
import { useExperience } from '@/store/useExperience';
import { cn } from '@/lib/cn';
import { MiniGlobe } from './MiniGlobe';
import styles from './Intro.module.css';

/**
 * Opening curtain. Lifts when the 3D scene is ready (or after a short timeout),
 * and also hides itself via CSS if JavaScript never runs.
 */
export function Intro({ status }: { status: string }) {
  const ready = useExperience((s) => s.sceneReady);
  const webgl = useExperience((s) => s.webgl);
  const [timedOut, setTimedOut] = useState(false);
  const [gone, setGone] = useState(false);
  const done = ready || !webgl || timedOut;

  useEffect(() => {
    const t = window.setTimeout(() => setTimedOut(true), 3200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setGone(true), 1600);
    return () => window.clearTimeout(t);
  }, [done]);

  if (gone) return null;

  return (
    <div className={cn(styles.intro, done && styles.done)} aria-hidden="true">
      <div className={styles.mark}>
        <span className={styles.enysi}>ENYSI</span>
        <span className={styles.digital}>DIGITAL</span>
      </div>
      <div className={styles.bar}>
        <span className={styles.line}>
          <span className={styles.fill} />
        </span>
        {/* miniature of the globe riding the tip of the progress line */}
        <span className={styles.tip}>
          <MiniGlobe />
        </span>
      </div>
      <p className={styles.status}>{status}</p>
    </div>
  );
}
