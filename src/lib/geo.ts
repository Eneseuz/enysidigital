import { Vector3 } from 'three';

export const DEG = Math.PI / 180;

/** Latitude/longitude (degrees) → point on a sphere of radius r. Same convention everywhere. */
export function latLonToVec3(lat: number, lon: number, r = 1, target = new Vector3()) {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return target.set(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

/** Globe Y-rotation that brings a longitude to face the camera (+Z). */
export function facingRotation(lat: number, lon: number) {
  const p = latLonToVec3(lat, lon, 1);
  return -Math.atan2(p.x, p.z);
}

/** Nearest equivalent of `target` to `current` (avoids spinning the long way round). */
export function nearestAngle(current: number, target: number) {
  const TAU = Math.PI * 2;
  let diff = (target - current) % TAU;
  if (diff > Math.PI) diff -= TAU;
  if (diff < -Math.PI) diff += TAU;
  return current + diff;
}
