/*
 * The grid lines of the engine's main sheet of ground (gridLines in apps/town/src/world/terrain.ts draws them the same
 * way): evenly spaced inside DETAIL, then wider and wider towards the horizon.
 */
export const CENTRE: [number, number] = [60, -60];
// (nothing is dug in it: the city's own patch lies over it)
export const DETAIL = { x0: 58, z0: -62, x1: 62, z1: -58 };
const SPAN = 1700;

/** The lines along x (axis 0) or z (axis 1). */
export function lines(axis: 0 | 1): number[] {
  const [a, b] = axis ? [DETAIL.z0, DETAIL.z1] : [DETAIL.x0, DETAIL.x1];
  const n = Math.max(1, Math.round((b - a) / 1.5));
  const out = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = 1.5;
    while (Math.abs(x - CENTRE[axis]) < SPAN) {
      step = Math.min(80, step * 1.05);
      x += dir * step;
      out.push(x);
    }
  }
  return out.sort((p, q) => p - q);
}
export const snapper = (l: number[]) => (v: number): number => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
