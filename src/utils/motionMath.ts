export interface Vec2 {
  x: number;
  y: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

export interface SquashStretch {
  angleDeg: number;
  scaleX: number;
  scaleY: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

/**
 * Advances a 1D damped harmonic spring toward `target`.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  const safeDt = clamp(dt, 0, 0.05);
  const force = (target - state.value) * stiffness;
  const acceleration = force - state.velocity * damping;
  const velocity = state.velocity + acceleration * safeDt;
  const value = state.value + velocity * safeDt;
  return { value, velocity };
}

/**
 * Computes subtle magnetic pull offset for buttons and headlines near the pointer.
 */
export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  centerX: number,
  centerY: number,
  radius: number,
  strength: number
): Vec2 {
  if (radius <= 0) return { x: 0, y: 0 };
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  const dist = Math.hypot(dx, dy);
  if (dist >= radius || dist === 0) {
    return { x: 0, y: 0 };
  }
  const falloff = 1 - dist / radius;
  const eased = falloff * falloff;
  return {
    x: dx * eased * strength,
    y: dy * eased * strength,
  };
}

/**
 * Converts pointer velocity into smooth orientation + squash-and-stretch scale factors.
 */
export function computeCursorSquashStretch(
  vx: number,
  vy: number,
  maxStretch = 0.28,
  speedScale = 45
): SquashStretch {
  const speed = Math.hypot(vx, vy);
  if (speed < 0.05) {
    return { angleDeg: 0, scaleX: 1, scaleY: 1 };
  }
  const stretch = clamp(speed / speedScale, 0, maxStretch);
  const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return {
    angleDeg,
    scaleX: 1 + stretch,
    scaleY: 1 - stretch * 0.45,
  };
}

/**
 * Computes a gentle hydrodynamic repulsion impulse when the cursor sweeps through flower pixels.
 */
export function computeRepulsionImpulse(
  px: number,
  py: number,
  pointerX: number,
  pointerY: number,
  pointerVx: number,
  pointerVy: number,
  radius: number,
  strength: number
): Vec2 {
  if (radius <= 0) return { x: 0, y: 0 };
  const dx = px - pointerX;
  const dy = py - pointerY;
  const distSq = dx * dx + dy * dy;
  const radiusSq = radius * radius;
  if (distSq >= radiusSq || distSq < 0.001) {
    return { x: 0, y: 0 };
  }
  const dist = Math.sqrt(distSq);
  const falloff = 1 - dist / radius;
  const radial = falloff * falloff * strength;
  const nx = dx / dist;
  const ny = dy / dist;
  // Blend outward radial push with subtle wake drift along pointer velocity
  return {
    x: nx * radial + pointerVx * falloff * 0.24,
    y: ny * radial + pointerVy * falloff * 0.24,
  };
}

/**
 * Normalizes scroll position to [0, 1].
 */
export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - innerHeight);
  if (maxScroll === 0) return 0;
  return clamp(scrollY / maxScroll, 0, 1);
}
