'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { NeutralToneMapping } from 'three';
import type { ServiceId } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { wasDrag } from '@/lib/rig';
import { Stage } from './Stage';
import { Globe } from './Globe';
import { Particles } from './Particles';
import { Effects } from './Effects';
import { GlobeDrag } from './GlobeDrag';

/** Studio lighting baked into an environment map: the source of the liquid chrome reflections. */
function ChromeEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 5, -1]} scale={[12, 1.6, 1]} />
      <Lightformer form="rect" intensity={1.3} color="#eef2f2" position={[-6, 1, 3]} scale={[2, 9, 1]} />
      <Lightformer form="rect" intensity={0.7} color="#cfd4d5" position={[6, -1, -3]} scale={[3, 6, 1]} />
      <Lightformer form="rect" intensity={0.35} color="#ffffff" position={[0, -5, 2]} scale={[10, 1, 1]} />
      <Lightformer form="ring" intensity={0.55} color="#C6FF00" position={[4, 2, 5]} scale={2.2} />
    </Environment>
  );
}

export default function Experience({ labels }: { labels: Record<ServiceId, string> }) {
  const tier = useExperience((s) => s.tier);
  const high = tier === 'high';
  const paused = useExperience((s) => s.paused);

  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={high ? [1, 1.75] : [1, 1.4]}
      camera={{ fov: 35, near: 0.1, far: 100, position: [0, 0, 9] }}
      gl={{ antialias: !high, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#050707', 1);
        gl.toneMapping = NeutralToneMapping;
        useExperience.getState().setSceneReady();
      }}
      onPointerMissed={() => {
        if (wasDrag()) return;
        const s = useExperience.getState();
        if (s.active) s.close();
        else if (s.hovered) s.setHovered(null);
      }}
    >
      <PerformanceMonitor onDecline={() => useExperience.getState().setTier('low')} />
      <GlobeDrag />
      <Suspense fallback={null}>
        <ChromeEnvironment resolution={high ? 256 : 128} />
        <Stage>
          <Globe labels={labels} />
        </Stage>
        <Particles count={high ? 650 : 240} />
        {high && <Effects />}
      </Suspense>
    </Canvas>
  );
}
