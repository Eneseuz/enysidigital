'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useExperience } from '@/store/useExperience';
import { canDrag, rig } from '@/lib/rig';

/**
 * Drag (mouse) or swipe (touch) to spin the globe, with inertia on release.
 * Only active in the services section; before that the globe moves on its own.
 * Mouse also tilts vertically. On touch only horizontal swipes rotate, so the
 * page still scrolls vertically (the canvas has `touch-action: pan-y`).
 */
export function GlobeDrag() {
  const el = useThree((s) => s.gl.domElement);

  useEffect(() => {
    const st = { down: false, id: -1, x: 0, y: 0, sx: 0, sy: 0, t: 0, touch: false };

    const radPerPx = () => (Math.PI * 1.1) / Math.max(el.clientWidth, 1);

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      // every new press starts as a click; a stale value would swallow clicks
      rig.dragDistance = 0;
      if (useExperience.getState().active || !canDrag()) return;
      st.down = true;
      st.id = e.pointerId;
      st.x = st.sx = e.clientX;
      st.y = st.sy = e.clientY;
      st.t = performance.now();
      st.touch = e.pointerType !== 'mouse';
      rig.dragging = true;
      rig.dragDistance = 0;
      rig.spinVelocity = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (!st.down || e.pointerId !== st.id) return;
      const now = performance.now();
      const dt = Math.max((now - st.t) / 1000, 1 / 240);
      const dx = e.clientX - st.x;
      const dy = e.clientY - st.y;
      st.x = e.clientX;
      st.y = e.clientY;
      st.t = now;
      rig.dragDistance = Math.max(rig.dragDistance, Math.hypot(e.clientX - st.sx, e.clientY - st.sy));
      if (rig.dragDistance > 4) el.style.cursor = 'grabbing';

      const k = radPerPx();
      rig.rotY += dx * k;
      // smoothed angular velocity (rad/s) for the release fling
      rig.spinVelocity = rig.spinVelocity * 0.6 + ((dx * k) / dt) * 0.4;
      if (!st.touch) {
        rig.tilt = Math.max(-0.6, Math.min(0.9, rig.tilt + dy * k * 0.6));
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!st.down || e.pointerId !== st.id) return;
      st.down = false;
      rig.dragging = false;
      el.style.cursor = '';
      // browser took over for a vertical scroll, or the pointer stopped before release: no fling
      if (e.type === 'pointercancel' || performance.now() - st.t > 90) rig.spinVelocity = 0;
      rig.spinVelocity = Math.max(-6, Math.min(6, rig.spinVelocity));
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [el]);

  return null;
}
