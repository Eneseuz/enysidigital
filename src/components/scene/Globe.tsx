'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { AdditiveBlending, BackSide, Group, ShaderMaterial } from 'three';
import gsap from 'gsap';
import { atmosphereFragment, atmosphereVertex } from '@/shaders/atmosphere';
import { servicesGeo, type ServiceId } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { DEG, facingRotation, nearestAngle } from '@/lib/geo';
import { rig, sceneDim } from '@/lib/rig';
import { LandDots } from './LandDots';
import { DataArcs } from './DataArcs';
import { ServiceCable } from './ServiceCable';
import { CHROME, LIME } from './palette';

const ATMOSPHERE_RADIUS = 1.09;

// start with Istanbul (home) facing the viewer, slightly turned
rig.rotY = facingRotation(41, 29) + 0.55;

function Atmosphere() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uColor: { value: LIME.clone() },
          uChrome: { value: CHROME.clone() },
          uInner: { value: Math.sqrt(1 - 1 / (ATMOSPHERE_RADIUS * ATMOSPHERE_RADIUS)) },
          uDim: { value: 0 },
        },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(() => {
    material.uniforms.uDim.value = sceneDim();
  });
  return (
    <mesh material={material} renderOrder={1}>
      <sphereGeometry args={[ATMOSPHERE_RADIUS, 64, 64]} />
    </mesh>
  );
}

/** Rotates the globe so the selected anchor faces the camera, and resumes the spin on close. */
let scrollSpin = 0;

function useFocusChoreography() {
  const active = useExperience((s) => s.active);
  const hovered = useExperience((s) => s.hovered);

  useEffect(() => {
    const reduced = rig.reducedMotion;
    if (active) {
      const geo = servicesGeo.find((s) => s.id === active)!;
      // a small offset keeps the cable and node in profile instead of pointing at the lens
      const target = nearestAngle(rig.rotY, facingRotation(geo.anchor.lat, geo.anchor.lon) - 0.32);
      const tilt = Math.max(-0.55, Math.min(0.75, geo.anchor.lat * DEG * 0.75));
      gsap.killTweensOf(rig);
      rig.speed = 0;
      rig.spinVelocity = 0;
      gsap.to(rig, {
        rotY: target,
        tilt,
        duration: reduced ? 0.4 : 1.7,
        ease: 'power3.inOut',
      });
    } else {
      gsap.killTweensOf(rig);
      gsap.to(rig, { tilt: rig.idleTilt, duration: reduced ? 0.4 : 1.4, ease: 'power2.inOut' });
      gsap.to(rig, { speed: hovered ? rig.idleSpeed * 0.25 : rig.idleSpeed, duration: 1.2, ease: 'power1.inOut' });
    }
  }, [active, hovered]);
}

export function Globe({ labels }: { labels: Record<ServiceId, string> }) {
  const tiltRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const lite = useExperience((s) => s.tier === 'low');

  useFocusChoreography();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!rig.dragging) {
      rig.rotY += dt * rig.speed * (rig.reducedMotion ? 0.35 : 1);
      // scrolling carries the globe with it: the spin follows the scroll speed
      const target = Math.max(-2.2, Math.min(2.2, rig.scrollVelocity * 0.07));
      scrollSpin = MathUtils.damp(scrollSpin, rig.reducedMotion ? 0 : target, 4, dt);
      if (!useExperience.getState().active) rig.rotY += scrollSpin * dt;
      // fling inertia
      rig.rotY += rig.spinVelocity * dt;
      rig.spinVelocity *= Math.exp(-2.6 * dt);
      if (Math.abs(rig.spinVelocity) < 0.001) rig.spinVelocity = 0;
      // after a drag, ease the tilt back to its resting angle (focus tweens own it otherwise)
      if (!useExperience.getState().active && !gsap.isTweening(rig)) {
        rig.tilt = MathUtils.damp(rig.tilt, rig.idleTilt, 0.8, dt);
      }
    }
    if (spinRef.current) spinRef.current.rotation.y = rig.rotY;
    if (tiltRef.current) tiltRef.current.rotation.x = rig.tilt;
  });

  return (
    <group ref={tiltRef} rotation={[0, 0, 0.12]}>
      <group ref={spinRef}>
        {/* liquid chrome core */}
        <mesh renderOrder={0}>
          <sphereGeometry args={[0.995, lite ? 64 : 128, lite ? 64 : 128]} />
          <meshPhysicalMaterial
            color="#121817"
            metalness={1}
            roughness={0.3}
            clearcoat={0.7}
            clearcoatRoughness={0.22}
            envMapIntensity={1.1}
          />
        </mesh>
        <LandDots />
        <DataArcs lite={lite} />
        {servicesGeo.map((service) => (
          <ServiceCable key={service.id} service={service} label={labels[service.id]} />
        ))}
      </group>
      <Atmosphere />
    </group>
  );
}
