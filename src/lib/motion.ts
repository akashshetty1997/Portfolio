// Maths behind the blog's motion demos. Pure functions, so tests can check them.

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

// A ring drawn from two clipped half-discs: the right half fills 0–50 %, the left half 50–100 %.
export function ringAngles(p: number): [right: number, left: number] {
  const c = Math.min(Math.max(p, 0), 1);
  return [Math.min(c, 0.5) * 360, Math.max(c - 0.5, 0) * 360];
}

// One damped spring step towards 0. Semi-implicit Euler is stable at the small dt we use.
export function springStep(x: number, v: number, stiffness: number, damping: number, dt: number): [number, number] {
  const nv = v + (-stiffness * x - damping * v) * dt;
  return [x + nv * dt, nv];
}

// ζ: 1 settles without overshoot, below 1 bounces.
export const dampingRatio = (stiffness: number, damping: number) => damping / (2 * Math.sqrt(stiffness));

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const atRest = (x: number, v: number) => Math.abs(x) < 0.5 && Math.abs(v) < 5;
