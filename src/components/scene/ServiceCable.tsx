'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard, Html } from '@react-three/drei';
import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three';
import { cableFragment, cableVertex } from '@/shaders/cable';
import type { ServiceGeo } from '@/data/services';
import { useExperience } from '@/store/useExperience';
import { rig, sceneDim, wasDrag } from '@/lib/rig';
import { cn } from '@/lib/cn';
import { buildCable } from './cablePath';
import { CHROME, LIME, LIME_HDR } from './palette';
import styles from './ServiceCable.module.css';

const tmp = new Vector3();
const toCam = new Vector3();
const Z = new Vector3(0, 0, 1);
const center = new Vector3();

type Props = { service: ServiceGeo; label: string };

export function ServiceCable({ service, label }: Props) {
  const isHovered = useExperience((s) => s.hovered === service.id);
  const isActive = useExperience((s) => s.active === service.id);
  const anyActive = useExperience((s) => s.active !== null);
  const lite = useExperience((s) => s.tier === 'low');

  const nodeRef = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);
  const pulseRef = useRef<Mesh>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const hoverAmount = useRef(0);

  const cable = useMemo(() => buildCable(service), [service]);

  const geometry = useMemo(
    () => new TubeGeometry(cable.path, lite ? 120 : 240, 0.0065, lite ? 5 : 8, false),
    [cable, lite],
  );
  // fat, invisible tube: much easier to hit with a mouse or a finger than the visible cable
  const hitGeometry = useMemo(() => new TubeGeometry(cable.path, 48, 0.055, 6, false), [cable]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: cableVertex,
        fragmentShader: cableFragment,
        uniforms: {
          uTime: { value: 0 },
          uHover: { value: 0 },
          uDim: { value: 0 },
          uLength: { value: cable.length },
          uLime: { value: LIME.clone() },
          uChrome: { value: CHROME.clone() },
        },
      }),
    [cable],
  );
  const hitMaterial = useMemo(
    () => new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
    [],
  );
  const padMaterial = useMemo(() => new MeshBasicMaterial({ color: LIME_HDR, toneMapped: false }), []);
  const coreMaterial = useMemo(() => new MeshBasicMaterial({ color: LIME_HDR, toneMapped: false }), []);
  const pulseMaterial = useMemo(
    () => new MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0, depthWrite: false }),
    [],
  );

  // the solder pad sits flat on the globe surface, facing outward
  const padQuaternion = useMemo(
    () => new Quaternion().setFromUnitVectors(Z, cable.anchor.clone().normalize()),
    [cable],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      hitGeometry.dispose();
      material.dispose();
    },
    [geometry, hitGeometry, material],
  );
  useEffect(
    () => () => {
      hitMaterial.dispose();
      padMaterial.dispose();
      coreMaterial.dispose();
      pulseMaterial.dispose();
    },
    [hitMaterial, padMaterial, coreMaterial, pulseMaterial],
  );

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime + service.phase;
    const target = isHovered || isActive ? 1 : 0;
    hoverAmount.current = MathUtils.damp(hoverAmount.current, target, 7, delta);
    u.uHover.value = hoverAmount.current;
    const dimTarget = Math.max(anyActive && !isActive ? 0.5 : 0, sceneDim() * 0.45);
    u.uDim.value = MathUtils.damp(u.uDim.value, dimTarget, 4, delta);

    const h = hoverAmount.current;
    if (nodeRef.current) {
      const s = 1 + h * 0.35;
      nodeRef.current.scale.setScalar(s);
    }
    if (ringRef.current) ringRef.current.rotation.z += delta * (0.4 + h * 1.6);
    if (pulseRef.current) {
      const p = (state.clock.elapsedTime * 0.8 + service.phase) % 1;
      pulseRef.current.scale.setScalar(1 + p * 1.6);
      pulseMaterial.opacity = (1 - p) * (0.15 + h * 0.5) * (1 - u.uDim.value);
    }

    // hide the label while the node is behind the globe
    if (labelRef.current && nodeRef.current) {
      center.set(rig.center.x, rig.center.y, rig.center.z);
      nodeRef.current.getWorldPosition(tmp).sub(center).normalize();
      toCam.copy(state.camera.position).sub(center).normalize();
      const facing = tmp.dot(toCam);
      const visible = MathUtils.smoothstep(facing, -0.8, -0.5) * (1 - sceneDim() * 0.85);
      labelRef.current.style.opacity = visible.toFixed(3);
    }
  });

  const interactive = () => sceneDim() < 0.5;

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!interactive() || e.nativeEvent.pointerType === 'touch') return;
    useExperience.getState().setHovered(service.id);
    document.body.style.cursor = 'pointer';
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.nativeEvent.pointerType === 'touch') return;
    const s = useExperience.getState();
    if (s.hovered === service.id && s.active !== service.id) s.setHovered(null);
    document.body.style.cursor = '';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!interactive() || wasDrag()) return;
    const s = useExperience.getState();
    const pointerType = (e.nativeEvent as PointerEvent).pointerType;
    // touch: first tap highlights, second tap opens — but with a panel already open one tap switches
    if (pointerType === 'touch' && !s.active && s.hovered !== service.id) {
      s.setHovered(service.id);
      return;
    }
    s.open(service.id);
  };

  return (
    <group>
      <mesh geometry={geometry} material={material} renderOrder={4} />
      <mesh
        geometry={hitGeometry}
        material={hitMaterial}
        onPointerOver={onOver}
        onPointerOut={onOut}
        onClick={onClick}
      />

      {/* solder pad on the globe */}
      <mesh position={cable.anchor.clone().multiplyScalar(1.012)} quaternion={padQuaternion} material={padMaterial}>
        <ringGeometry args={[0.014, 0.024, 24]} />
      </mesh>

      {/* service node */}
      <group ref={nodeRef} position={cable.node}>
        <Billboard>
          <mesh ref={ringRef}>
            <torusGeometry args={[0.068, 0.0055, 10, 48]} />
            <meshPhysicalMaterial color="#cfd4d5" metalness={1} roughness={0.18} clearcoat={1} />
          </mesh>
          <mesh>
            <ringGeometry args={[0.088, 0.091, 48, 1, 0, Math.PI * 1.4]} />
            <meshBasicMaterial color={CHROME} transparent opacity={0.45} />
          </mesh>
          <mesh ref={pulseRef} material={pulseMaterial}>
            <ringGeometry args={[0.07, 0.074, 48]} />
          </mesh>
        </Billboard>
        <mesh material={coreMaterial}>
          <sphereGeometry args={[0.022, 16, 16]} />
        </mesh>
        <mesh
          onPointerOver={onOver}
          onPointerOut={onOut}
          onClick={onClick}
          material={hitMaterial}
        >
          <sphereGeometry args={[0.15, 12, 12]} />
        </mesh>

        <Html center position={[0, 0.17, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div ref={labelRef} className={cn(styles.label, (isHovered || isActive) && styles.on)}>
            <span className={styles.num}>{service.num}</span>
            <span className={styles.name}>{label}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}
