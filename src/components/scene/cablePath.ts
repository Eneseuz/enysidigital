import { CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from 'three';
import { latLonToVec3 } from '@/lib/geo';
import type { ServiceGeo } from '@/data/services';

export const GLOBE_RADIUS = 1;

/**
 * Circuit-trace waypoints from the anchor on the globe surface to the service node:
 * radial rise → horizontal run → diagonal climb → short horizontal entry.
 * Pure numbers so it can be unit-tested without WebGL.
 */
export function cableWaypoints(service: ServiceGeo): Vector3[] {
  const { anchor, node } = service;
  const A = latLonToVec3(anchor.lat, anchor.lon, GLOBE_RADIUS);
  const N = latLonToVec3(anchor.lat + node.dLat, anchor.lon + node.dLon, node.radius);

  const P0 = A.clone().multiplyScalar(0.995);
  const P1 = A.clone().multiplyScalar(1.22);
  const H = N.clone().sub(P1);

  const Q1 = P1.clone().add(new Vector3(H.x * 0.5, 0, H.z * 0.5));
  const Q2 = Q1.clone().add(new Vector3(H.x * 0.32, H.y, H.z * 0.32));
  return [P0, P1, Q1, Q2, N];
}

/** Polyline with rounded (bezier) corners, like a routed PCB trace. */
export function roundedPath(points: Vector3[], radius = 0.07) {
  const path = new CurvePath<Vector3>();
  let cursor = points[0].clone();
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const v = points[i];
    const next = points[i + 1];
    const toPrev = prev.clone().sub(v);
    const toNext = next.clone().sub(v);
    const r = Math.min(radius, toPrev.length() * 0.45, toNext.length() * 0.45);
    const start = v.clone().add(toPrev.normalize().multiplyScalar(r));
    const end = v.clone().add(toNext.normalize().multiplyScalar(r));
    if (cursor.distanceTo(start) > 1e-4) path.add(new LineCurve3(cursor.clone(), start));
    path.add(new QuadraticBezierCurve3(start, v.clone(), end));
    cursor = end;
  }
  path.add(new LineCurve3(cursor.clone(), points[points.length - 1].clone()));
  return path;
}

export function buildCable(service: ServiceGeo) {
  const points = cableWaypoints(service);
  const path = roundedPath(points);
  return {
    anchor: points[0],
    node: points[points.length - 1],
    path,
    length: path.getLength(),
  };
}
