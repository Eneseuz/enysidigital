'use client';

import { useRef, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { useExperience } from '@/store/useExperience';
import { rig, sceneDim } from '@/lib/rig';

const { damp, lerp } = MathUtils;
const worldCenter = new Vector3();

/**
 * Cinematic composition: positions the globe and dollies the camera according to
 * scroll position (hero → services), the focused service and the viewport shape.
 */
export function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const intro = useRef(0);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const { width, height } = state.size;
    const aspect = width / height;
    const mobile = width < 768;
    const active = useExperience.getState().active !== null;
    const s = MathUtils.smoothstep(rig.scroll, 0, 1);
    const dim = sceneDim();

    // --- globe position -------------------------------------------------------
    let x = lerp(mobile ? 0 : 1.6, 0, s);
    let y = lerp(mobile ? -0.95 : -0.08, mobile ? 0.12 : 0, s);
    let z = 0;
    if (active) {
      x = mobile ? 0 : -0.95;
      y = mobile ? 0.62 : 0;
    }
    x = lerp(x, mobile ? 0 : 1.6, dim);
    y -= 0.5 * dim;
    z -= 2.4 * dim;

    // --- camera distance: fit a radius into the narrower field of view ---------
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const fov = Math.min(vFov, hFov);
    const fitHero = mobile ? 1.12 : 1.65;
    const fitServices = mobile ? 1.5 : 2.2;
    let fit = lerp(fitHero, fitServices, s);
    if (active) fit = mobile ? 1.3 : 1.55;
    const dist = fit / Math.tan(fov / 2);

    // intro dolly: start further away and glide in
    intro.current = damp(intro.current, 1, 1.1, dt);
    const introOffset = (1 - intro.current) * 3.5;

    const k = active ? 3.2 : 2.6;
    g.position.x = damp(g.position.x, x, k, dt);
    g.position.y = damp(g.position.y, y, k, dt);
    g.position.z = damp(g.position.z, z, k, dt);
    camera.position.z = damp(camera.position.z, dist + introOffset, k, dt);

    // --- subtle pointer parallax (desktop, idle only) -----------------------------
    const allowParallax = !mobile && !active && !rig.reducedMotion;
    const px = allowParallax ? state.pointer.x : 0;
    const py = allowParallax ? state.pointer.y : 0;
    g.rotation.y = damp(g.rotation.y, px * 0.08, 2, dt);
    g.rotation.x = damp(g.rotation.x, -py * 0.05, 2, dt);
    camera.position.x = damp(camera.position.x, px * 0.15, 2, dt);
    camera.position.y = damp(camera.position.y, py * 0.1, 2, dt);
    camera.lookAt(camera.position.x * 0.6, camera.position.y * 0.6, 0);

    g.getWorldPosition(worldCenter);
    rig.center.x = worldCenter.x;
    rig.center.y = worldCenter.y;
    rig.center.z = worldCenter.z;
  });

  return <group ref={ref}>{children}</group>;
}
