'use client';

import { useEffect, useRef } from 'react';

const DEG = Math.PI / 180;
const SIZE = 34; // css px

/**
 * Miniature of the site's globe for the loading bar: a dark chrome disc with the same
 * Cyber Lime land dot-matrix (public/data/land.bin), spinning. Plain 2D canvas, so it
 * shows instantly while three.js is still loading.
 */
export function MiniGlobe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    let points: Float32Array | null = null; // unit-sphere xyz
    let raf = 0;
    let alive = true;

    fetch('/data/land.bin')
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((buf) => {
        if (!alive) return;
        const ll = new Int16Array(buf);
        const step = 5; // a sparse subset is plenty at this size
        const n = Math.floor(ll.length / 2 / step);
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          const lat = ll[i * step * 2] / 100;
          const lon = ll[i * step * 2 + 1] / 100;
          const phi = (90 - lat) * DEG;
          const theta = (lon + 180) * DEG;
          out[i * 3] = -Math.sin(phi) * Math.cos(theta);
          out[i * 3 + 1] = Math.cos(phi);
          out[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
        }
        points = out;
      })
      .catch(() => {});

    const r = SIZE / 2 - 2;
    const c = SIZE / 2;
    const tilt = 0.3;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();

    const draw = (now: number) => {
      const rot = -1.6 + ((now - start) / 1000) * (reduced ? 0.15 : 0.9);
      ctx.clearRect(0, 0, SIZE, SIZE);

      // liquid chrome core
      const g = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
      g.addColorStop(0, '#3a4141');
      g.addColorStop(0.45, '#121817');
      g.addColorStop(1, '#050707');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      // land dots, front hemisphere only
      if (points) {
        const cr = Math.cos(rot);
        const sr = Math.sin(rot);
        ctx.fillStyle = '#C6FF00';
        for (let i = 0; i < points.length; i += 3) {
          const x0 = points[i];
          const y0 = points[i + 1];
          const z0 = points[i + 2];
          // spin around Y, then tilt around X
          const x = x0 * cr + z0 * sr;
          const z1 = -x0 * sr + z0 * cr;
          const y = y0 * ct - z1 * st;
          const z = y0 * st + z1 * ct;
          if (z <= 0.05) continue;
          ctx.globalAlpha = 0.25 + 0.75 * z;
          ctx.fillRect(c + x * r - 0.5, c - y * r - 0.5, 1, 1);
        }
        ctx.globalAlpha = 1;
      }

      // thin chrome rim
      ctx.strokeStyle = 'rgba(207, 212, 213, 0.45)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} style={{ width: SIZE, height: SIZE, display: 'block' }} aria-hidden="true" />;
}
