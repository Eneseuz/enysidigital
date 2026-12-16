'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import type { Dictionary } from '@/i18n';
import { servicesGeo, type ServiceId } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { lockScroll, scrollToId } from '@/lib/scroll';
import { cn } from '@/lib/cn';
import styles from './ServicePanel.module.css';

/**
 * Digital info panel. Desktop: slides in from the right, independent of the globe.
 * Mobile: bottom sheet that can be dragged down to close.
 */
export function ServicePanel({ dict }: { dict: Dictionary['services'] }) {
  const active = useExperience((s) => s.active);
  const [shown, setShown] = useState<ServiceId | null>(null);
  const [openItem, setOpenItem] = useState<number | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ startY: number; dy: number } | null>(null);

  // keep the last service's content while the panel animates out
  useEffect(() => {
    if (active) setShown(active);
    // a new service (or closing the panel) starts with every item collapsed
    setOpenItem(null);
  }, [active]);

  useEffect(() => {
    lockScroll(active !== null);
    if (!active) return;
    const panel = panelRef.current;
    if (panel) {
      panel.style.removeProperty('--drag');
      gsap.fromTo(
        panel.querySelectorAll('[data-stagger]'),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.045, delay: 0.35 },
      );
    }
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 400);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') useExperience.getState().close();
    };
    // click/tap anywhere outside the panel closes it. The 3D canvas handles its own
    // clicks (empty space closes, another cable switches) and chips switch services.
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || panelRef.current?.contains(target)) return;
      if (target.closest('canvas, [data-service-chip]')) return;
      useExperience.getState().close();
    };
    // scrolling the page (outside the panel) also closes it
    const onWheel = (e: WheelEvent) => {
      const target = e.target as Element | null;
      if (target && panelRef.current?.contains(target)) return;
      if (Math.abs(e.deltaY) < 4) return;
      useExperience.getState().close();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, [active]);

  useEffect(() => () => lockScroll(false), []);

  const close = () => useExperience.getState().close();

  const startProject = () => {
    if (!shown) return;
    const s = useExperience.getState();
    s.setFormService(shown);
    s.close();
    window.setTimeout(() => scrollToId('contact'), 450);
  };

  // --- mobile drag-to-close --------------------------------------------------
  const onDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = { startY: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current || !panelRef.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.startY);
    panelRef.current.style.setProperty('--drag', `${drag.current.dy}px`);
  };
  const onDragEnd = () => {
    if (!drag.current || !panelRef.current) return;
    const { dy } = drag.current;
    drag.current = null;
    panelRef.current.style.removeProperty('--drag');
    if (dy > 90) close();
  };

  const geo = servicesGeo.find((g) => g.id === shown);
  const item = shown ? dict.items[shown] : null;

  return (
    <aside
      id="service-panel"
      ref={panelRef}
      className={cn(styles.panel, active && styles.open)}
      role="dialog"
      aria-modal="false"
      aria-label={dict.panelLabel}
      aria-hidden={!active}
      inert={!active || undefined}
    >
      <div
        className={styles.handle}
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
      >
        <span />
      </div>

      <span className={styles.corner} data-pos="tl" />
      <span className={styles.corner} data-pos="tr" />
      <span className={styles.corner} data-pos="bl" />
      <span className={styles.corner} data-pos="br" />
      <span className={styles.scan} aria-hidden="true" />

      {item && geo && (
        // data-lenis-prevent: the page scroll is locked while the panel is open,
        // but the panel's own list must still scroll (wheel and touch)
        <div className={styles.body} data-lenis-prevent>
          <div className={styles.top} data-stagger>
            <span className={styles.num}>{geo.num}</span>
            <span className="micro">
              NODE / {geo.anchor.city.toUpperCase()}
            </span>
            <button ref={closeRef} type="button" className={styles.close} onClick={close}>
              {dict.close}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>

          <p className={styles.code} data-stagger>
            {item.code}
          </p>
          <h3 className={styles.title} data-stagger>
            {item.title}
          </h3>
          <p className={styles.desc} data-stagger>
            {item.description}
          </p>

          <div className={styles.listWrap}>
            <p className="micro" data-stagger>
              {item.listLabel}
            </p>
            <ul className={styles.list}>
              {item.list.map((entry, i) => {
                const isOpen = openItem === i;
                const id = `svc-${shown}-${i}`;
                return (
                  <li key={entry} data-stagger className={cn(styles.item, isOpen && styles.itemOpen)}>
                    <button
                      type="button"
                      className={styles.itemHead}
                      aria-expanded={isOpen}
                      aria-controls={id}
                      onClick={() => setOpenItem(isOpen ? null : i)}
                    >
                      <span className={styles.listIdx}>{String(i + 1).padStart(2, '0')}</span>
                      <span className={styles.itemName}>{entry}</span>
                      <svg className={styles.plus} viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </button>
                    <div id={id} className={styles.itemBody} aria-hidden={!isOpen}>
                      <div>
                        <p>{item.details[i]}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <button type="button" className={styles.cta} onClick={startProject} data-stagger>
            {dict.start}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
}
