'use client';

import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from 'three';
import { particlesFragment, particlesVertex } from '@/shaders/particles';
import { CHROME, LIME } from './palette';
import { rig } from '@/lib/rig';

export function Particles({ count = 600 }: { count?: number }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // shell between r = 2.4 and 7, flattened slightly toward the equator
      const r = 2.4 + Math.pow(Math.random(), 0.7) * 4.6;
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      positions[i * 3] = r * s * Math.cos(theta);
      positions[i * 3 + 1] = r * u * 0.6;
      positions[i * 3 + 2] = r * s * Math.sin(theta) - 1.5;
      rand[i] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('aRand', new BufferAttribute(rand, 1));
    return geo;
  }, [count]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: particlesVertex,
        fragmentShader: particlesFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uScale: { value: 1000 },
          uFlow: { value: 0 },
          uChrome: { value: CHROME.clone() },
          uLime: { value: LIME.clone() },
        },
      }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uFlow.value = rig.page * 14;
    const fov = (((state.camera as { fov?: number }).fov ?? 35) * Math.PI) / 180;
    material.uniforms.uScale.value = (state.size.height * state.viewport.dpr) / (2 * Math.tan(fov / 2));
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
