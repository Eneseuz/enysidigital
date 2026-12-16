'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, MathUtils, ShaderMaterial, Vector3 } from 'three';
import { landDotsFragment, landDotsVertex } from '@/shaders/landDots';
import { latLonToVec3 } from '@/lib/geo';
import { sceneDim } from '@/lib/rig';
import { CHROME, LIME } from './palette';

const DOT_RADIUS = 1.006;

/** Deterministic pseudo-random in [0,1) so dot variation is stable between loads. */
function hash(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function LandDots() {
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: landDotsVertex,
        fragmentShader: landDotsFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uColor: { value: LIME.clone() },
          uChrome: { value: CHROME.clone() },
          uTime: { value: 0 },
          uSize: { value: 0.0076 },
          uScale: { value: 1000 },
          uReveal: { value: 0 },
          uDim: { value: 0 },
        },
      }),
    [],
  );

  useEffect(() => {
    let alive = true;
    fetch('/data/land.bin')
      .then((res) => {
        if (!res.ok) throw new Error(`land.bin ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => {
        if (!alive) return;
        const latLon = new Int16Array(buffer);
        const count = latLon.length / 2;
        const positions = new Float32Array(count * 3);
        const rand = new Float32Array(count);
        const v = new Vector3();
        for (let i = 0; i < count; i++) {
          latLonToVec3(latLon[i * 2] / 100, latLon[i * 2 + 1] / 100, DOT_RADIUS, v);
          positions[i * 3] = v.x;
          positions[i * 3 + 1] = v.y;
          positions[i * 3 + 2] = v.z;
          rand[i] = hash(i);
        }
        const geo = new BufferGeometry();
        geo.setAttribute('position', new BufferAttribute(positions, 3));
        geo.setAttribute('aRand', new BufferAttribute(rand, 1));
        geo.computeBoundingSphere();
        setGeometry(geo);
      })
      .catch((err) => console.warn('[globe] land dots unavailable —', err));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => () => geometry?.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    // pixels per world unit at distance 1 (perspective point-size attenuation)
    const cam = state.camera as { fov?: number };
    const fov = ((cam.fov ?? 35) * Math.PI) / 180;
    u.uScale.value = (state.size.height * state.viewport.dpr) / (2 * Math.tan(fov / 2));
    if (geometry) u.uReveal.value = MathUtils.damp(u.uReveal.value, 1, 0.9, delta);
    u.uDim.value = sceneDim();
  });

  if (!geometry) return null;
  return <points geometry={geometry} material={material} renderOrder={2} />;
}
