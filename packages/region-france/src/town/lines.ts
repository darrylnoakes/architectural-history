import type { P2 } from './plan';

/** A street as it was trodden: a smooth line through its points, a point about every `step` metres. */
export function bend(pts: P2[], step = 9): P2[] {
  const out: P2[] = [];
  const at = (i: number): P2 => (i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= pts.length ? [2 * pts[pts.length - 1][0] - pts[pts.length - 2][0], 2 * pts[pts.length - 1][1] - pts[pts.length - 2][1]] : pts[i]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const t = (p: P2, q: P2) => Math.max(1e-3, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])));
    const [t1, t2, t3] = [t(a, b), t(a, b) + t(b, c), t(a, b) + t(b, c) + t(c, d)];
    const n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const u = t1 + ((t2 - t1) * k) / n;
      const mix = (p: P2, q: P2, ta: number, tb: number): P2 => [0, 1].map((j) => (p[j] * (tb - u) + q[j] * (u - ta)) / (tb - ta)) as P2;
      const [p, q, r] = [mix(a, b, 0, t1), mix(b, c, t1, t2), mix(c, d, t2, t3)];
      const [v, w] = [mix(p, q, 0, t2), mix(q, r, t1, t3)];
      const e = mix(v, w, t1, t2);
      out.push([Math.round(e[0] * 100) / 100, Math.round(e[1] * 100) / 100]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export interface Spot {
  x: number;
  z: number;
  /** Turns +Z to face the line. */
  rotY: number;
}
export const lengthOf = (pts: P2[]): number => pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** The point `s` metres along a line, and the way it runs there. */
export function along(pts: P2[], s: number): { x: number; z: number; dx: number; dz: number } {
  let left = Math.max(0, s);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const len = Math.hypot(bx - ax, bz - az);
    if (left > len && i + 2 < pts.length) {
      left -= len;
      continue;
    }
    const k = Math.min(1, left / len);
    return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, dx: (bx - ax) / len, dz: (bz - az) / len };
  }
  throw new Error('a line needs two points');
}
/** A place beside a line and facing it, its middle `back` metres away: side 1 is to the right of the way it runs. */
export function beside(pts: P2[], s: number, side: 1 | -1, back: number, half = 4): Spot {
  const p = along(pts, s);
  // (on a bend the front is set square to the chord it stands on)
  const [a, b] = [along(pts, s - half), along(pts, s + half)];
  const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  const [nx, nz] = [(-(b.z - a.z) / len) * side, ((b.x - a.x) / len) * side];
  const r = (v: number) => Math.round(v * 100) / 100;
  return { x: r(p.x + nx * back), z: r(p.z + nz * back), rotY: Math.round(Math.atan2(-nx, -nz) * 1000) / 1000 };
}
/** How far along a line the point of it nearest to (x, z) is, and how far off it lies. */
export function nearest(pts: P2[], x: number, z: number): { s: number; d: number } {
  let [best, at, s] = [Infinity, 0, 0];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const [dx, dz] = [bx - ax, bz - az];
    const len = Math.hypot(dx, dz);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len || 1)));
    const d = Math.hypot(x - ax - t * dx, z - az - t * dz);
    if (d < best) [best, at] = [d, s + t * len];
    s += len;
  }
  return { s: at, d: best };
}
/** The part of a line between two distances along it. */
export function part(pts: P2[], a: number, b: number): P2[] {
  const out: P2[] = [];
  const p = along(pts, a);
  out.push([p.x, p.z]);
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s > a + 0.5 && s < b - 0.5) out.push(pts[i]);
  }
  const q = along(pts, b);
  out.push([q.x, q.z]);
  return out;
}
/** A line moved `d` metres to its right. */
export const offset = (pts: P2[], d: number): P2[] =>
  pts.map((p, i) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((b[1] - a[1]) / len) * d, p[1] + ((b[0] - a[0]) / len) * d];
  });
