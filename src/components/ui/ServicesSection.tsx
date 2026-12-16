'use client';

import type { Dictionary } from '@/i18n';
import { servicesGeo } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { rig } from '@/lib/rig';
import { scrollToId } from '@/lib/scroll';
import { cn } from '@/lib/cn';
import styles from './ServicesSection.module.css';

/**
 * The globe is the main content of this section; the DOM only adds the heading
 * and an accessible, touch-friendly index of the five connections.
 */
export function ServicesSection({ dict }: { dict: Dictionary['services'] }) {
  const hovered = useExperience((s) => s.hovered);
  const active = useExperience((s) => s.active);

  const openService = (id: (typeof servicesGeo)[number]['id']) => {
    const s = useExperience.getState();
    if (rig.scroll < 0.9) {
      scrollToId('services');
      window.setTimeout(() => s.open(id), 900);
    } else {
      s.open(id);
    }
  };

  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <header className={styles.head}>
        <p className="micro">{dict.eyebrow}</p>
        <h2 id="services-title" className={styles.title}>
          {dict.title}
        </h2>
        <p className={styles.hint}>
          <span className="only-pointer">{dict.hintPointer}</span>
          <span className="only-touch">{dict.hintTouch}</span>
        </p>
      </header>

      <ol className={styles.index}>
        {servicesGeo.map((g) => {
          const item = dict.items[g.id];
          const on = hovered === g.id || active === g.id;
          return (
            <li key={g.id}>
              <button
                type="button"
                className={cn(styles.chip, on && styles.chipOn)}
                aria-pressed={active === g.id}
                aria-controls="service-panel"
                data-service-chip
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') useExperience.getState().setHovered(g.id);
                }}
                onPointerLeave={(e) => {
                  const s = useExperience.getState();
                  if (e.pointerType !== 'touch' && s.hovered === g.id && !s.active) s.setHovered(null);
                }}
                onFocus={() => useExperience.getState().setHovered(g.id)}
                onBlur={() => {
                  const s = useExperience.getState();
                  if (s.hovered === g.id && !s.active) s.setHovered(null);
                }}
                onClick={() => openService(g.id)}
              >
                <span className={styles.num}>{g.num}</span>
                <span className={styles.chipText}>
                  <span className={styles.code}>{item.code}</span>
                  <span className={styles.sub}>{item.title}</span>
                </span>
                <span className={styles.city}>{g.anchor.city}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
