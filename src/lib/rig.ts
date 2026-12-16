/**
 * Mutable, per-frame values shared between the DOM (scroll, GSAP) and the 3D scene.
 * Kept outside React state on purpose: these change every frame and must not re-render.
 */
export const rig = {
  /** 0 = hero composition, 1 = services composition */
  scroll: 0,
  /** 0..1 — globe recedes while the projects/about sections are on screen */
  recede: 0,
  /** 0..1 — globe partly returns for the contact section */
  contact: 0,
  /** globe spin (radians) and spin speed (rad/s) */
  rotY: 0,
  speed: 0.07,
  idleSpeed: 0.07,
  /** globe tilt around X (radians) */
  tilt: 0.3,
  idleTilt: 0.3,
  /** world-space centre of the globe, written by <Stage> every frame */
  center: { x: 0, y: 0, z: 0 },
  reducedMotion: false,
  /** drag-to-rotate state (GlobeDrag) */
  dragging: false,
  /** largest pointer travel (px) of the current/last drag — distinguishes drag from click */
  dragDistance: 0,
  /** fling velocity after release (rad/s), decays over time */
  spinVelocity: 0,
  /** page scroll velocity (px per frame, signed) — drives the background flow */
  scrollVelocity: 0,
  /** 0..1 progress through the whole page */
  page: 0,
};

/** Drag-to-rotate is only enabled once the services network fills the screen. */
export function canDrag() {
  return rig.scroll > 0.85 && sceneDim() < 0.3;
}

/** True when the last pointer gesture was a drag, not a click. */
export function wasDrag() {
  return rig.dragDistance > 6;
}

/** Recede amount actually applied to the scene. */
export function sceneDim() {
  return rig.recede * (1 - 0.4 * rig.contact);
}
