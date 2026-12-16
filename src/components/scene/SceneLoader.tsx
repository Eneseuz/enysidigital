'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { ServiceId } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { detectTier, hasWebGL, prefersReducedMotion } from '@/lib/quality';
import { rig } from '@/lib/rig';
import { cn } from '@/lib/cn';
import styles from './SceneLoader.module.css';

// three.js only ever loads in the browser, after the HTML content is on screen
const Experience = dynamic(() => import('./Experience'), { ssr: false });

type Props = { labels: Record<ServiceId, string>; fallback: string };

export function SceneLoader({ labels, fallback }: Props) {
  const [mounted, setMounted] = useState(false);
  const webgl = useExperience((s) => s.webgl);
  const ready = useExperience((s) => s.sceneReady);

  useEffect(() => {
    const s = useExperience.getState();
    s.setTier(detectTier());
    s.setWebgl(hasWebGL());
    rig.reducedMotion = prefersReducedMotion();
    setMounted(true);
  }, []);

  return (
    <div className={cn(styles.scene, (ready || (mounted && !webgl)) && styles.ready)} aria-hidden="true">
      {mounted && webgl && <Experience labels={labels} />}
      {mounted && !webgl && (
        <div className={styles.fallback}>
          <div className={styles.fallbackOrb} />
          <p className={styles.fallbackText}>{fallback}</p>
        </div>
      )}
    </div>
  );
}
