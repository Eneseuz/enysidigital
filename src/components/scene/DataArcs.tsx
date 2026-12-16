'use client';

import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, QuadraticBezierCurve3, ShaderMaterial, TubeGeometry } from 'three';
import { arcFragment, arcVertex } from '@/shaders/arc';
import { arcPairs, hubs } from '@/data/services';
import { latLonToVec3 } from '@/lib/geo';
import { sceneDim } from '@/lib/rig';
import { LIME } from './palette';

type Arc = { geometry: TubeGeometry; material: ShaderMaterial };

export function DataArcs({ lite = false }: { lite?: boolean }) {
  const arcs = useMemo<Arc[]>(() => {
    const pairs = lite ? arcPairs.slice(0, 9) : arcPairs;
    return pairs.map(([a, b], i) => {
      const start = latLonToVec3(hubs[a][0], hubs[a][1], 1.004);
      const end = latLonToVec3(hubs[b][0], hubs[b][1], 1.004);
      const dist = start.distanceTo(end);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1 + dist * 0.42);
      const curve = new QuadraticBezierCurve3(start, mid, end);
      const geometry = new TubeGeometry(curve, lite ? 40 : 72, 0.0024, 4, false);
      const material = new ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: 0.12 + ((i * 37) % 10) * 0.012 },
          uOffset: { value: (i * 0.137) % 1 },
          uDim: { value: 0 },
          uColor: { value: LIME.clone() },
        },
      });
      return { geometry, material };
    });
  }, [lite]);

  useEffect(
    () => () =>
      arcs.forEach((a) => {
        a.geometry.dispose();
        a.material.dispose();
      }),
    [arcs],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const dim = sceneDim();
    for (const a of arcs) {
      a.material.uniforms.uTime.value = t;
      a.material.uniforms.uDim.value = dim;
    }
  });

  return (
    <group>
      {arcs.map((a, i) => (
        <mesh key={i} geometry={a.geometry} material={a.material} renderOrder={3} />
      ))}
    </group>
  );
}
