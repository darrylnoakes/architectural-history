import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the gate lineage. In every stage the road comes in at the middle of the front (x = 0) and
 * runs along Z to the back; the outside of the town (or quarter) is +Z. Nothing solid stands within
 * 1.6 m of x = 0. In the first four stages the town wall runs along X on the line z = 0 and is cut
 * clean at x = -14 and x = 14.
 */

export type Pt = [number, number];
export type Fr = (x: number, y: number, z: number) => Vec3;
export const NJ = { jitter: false } as const;
export const EDGE = 14;
export const DUST = mix(P.desertSand, P.mudBrickEgypt, 0.45);

/** A local frame at `o` turned `yaw` about the vertical: x to the right seen from outside, z outward. */
export function fr(o: Vec3, yaw = 0): Fr {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return (x, y, z) => [o[0] + c * x + s * z, o[1] + y, o[2] - s * x + c * z];
}

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3) {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A box in a frame, without its underside: 10 triangles. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A flat rectangle on a wall face: x is its middle, y its foot, z in front of the face. */
  pane(f: Fr, x: number, y: number, w: number, h: number, z = 0.03) {
    this.quad(f(x - w / 2, y, z), f(x + w / 2, y, z), f(x + w / 2, y + h, z), f(x - w / 2, y + h, z));
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean }) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

/**
 * A wall along X from x0 to x1 with the cross-section `sec` ([z, y] from the outer foot over to the
 * inner). With `wob` the points above the ground rise and sink a little on the way, as mud does; the two
 * ends are always exact, so that a wall can carry on from them. Ends closed.
 */
export function wallX(b: Builder, T: Bag, x0: number, x1: number, sec: Pt[], wob = 0, step = 1.6) {
  if (x0 > x1) [x0, x1] = [x1, x0];
  const n = wob ? Math.max(2, Math.round((x1 - x0) / step)) : 1;
  let prev = sec;
  for (let i = 1; i <= n; i++) {
    const dy = i < n && wob ? (b.rand() - 0.6) * wob : 0, dz = i < n && wob ? (b.rand() - 0.5) * wob * 0.4 : 0;
    const cur = sec.map(([z, y]): Pt => (y > 0 ? [z + dz, y + dy] : [z, y]));
    const a = x0 + ((x1 - x0) * (i - 1)) / n, c = x0 + ((x1 - x0) * i) / n;
    for (let k = 0; k + 1 < sec.length; k++) T.quad([a, prev[k][1], prev[k][0]], [c, cur[k][1], cur[k][0]], [c, cur[k + 1][1], cur[k + 1][0]], [a, prev[k + 1][1], prev[k + 1][0]]);
    prev = cur;
  }
  for (let k = 1; k + 1 < sec.length; k++) {
    const p = (x: number, i: number): Vec3 => [x, sec[i][1], sec[i][0]];
    T.tri(p(x1, 0), p(x1, k + 1), p(x1, k));
    T.tri(p(x1, 0), p(x1, k), p(x1, k + 1));
    T.tri(p(x0, 0), p(x0, k), p(x0, k + 1));
    T.tri(p(x0, 0), p(x0, k + 1), p(x0, k));
  }
}

/**
 * A tower with a half-round front: r at the ground, leaning in by `lean` metres a metre. The middle of the
 * round is at (x, z); straight sides run back from there to zb. Drawn from y0 to y1, so that bands of
 * another colour can be stacked; `cap` closes the top.
 */
export function uTower(T: Bag, x: number, z: number, zb: number, r: number, y0: number, y1: number, lean: number, segs = 10, cap = true, grow = 0) {
  const ring = (y: number): Vec3[] => {
    const q = r - lean * y + grow, out: Vec3[] = [[x - q, y, zb]];
    for (let i = 0; i <= segs; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / segs;
      out.push([x + Math.sin(a) * q, y, z + Math.cos(a) * q]);
    }
    out.push([x + q, y, zb]);
    return out;
  };
  const A = ring(y0), B = ring(y1), n = A.length;
  for (let i = 0; i < n; i++) T.quad(A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]);
  if (cap) for (let i = 1; i + 1 < n; i++) T.tri(B[0], B[i], B[i + 1]);
}

/** One merlon in a frame: 'step' (a narrow block on a broad one) or 'round' (a softened hump of mud). */
function merlon(T: Bag, f: Fr, x: number, y: number, w: number, h: number, t: number, form: 'step' | 'round') {
  if (form === 'step') {
    T.box(f, x - w / 2, x + w / 2, y, y + h * 0.5, -t, t);
    T.box(f, x - w * 0.24, x + w * 0.24, y + h * 0.5, y + h, -t, t);
    return;
  }
  const o: Pt[] = [[-0.5, 0], [0.5, 0], [0.46, 0.6], [0.2, 1], [-0.2, 1], [-0.46, 0.6]];
  const p = (i: number, z: number) => f(x + o[i][0] * w, y + o[i][1] * h, z);
  for (let i = 1; i + 1 < o.length; i++) {
    T.tri(p(0, t), p(i, t), p(i + 1, t));
    T.tri(p(0, -t), p(i + 1, -t), p(i, -t));
  }
  for (let i = 1; i < o.length; i++) T.quad(p(i, t), p(i, -t), p((i + 1) % 6, -t), p((i + 1) % 6, t));
}

/** Merlons along a line of a frame from x0 to x1, about `step` apart. */
export function merlons(T: Bag, f: Fr, x0: number, x1: number, y: number, h: number, step: number, form: 'step' | 'round', t = 0.2) {
  if (x0 > x1) [x0, x1] = [x1, x0];
  const n = Math.max(1, Math.round((x1 - x0) / step)), s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) merlon(T, f, x0 + (i + 0.5) * s, y, s * 0.66, h, t, form);
}

/** Merlons round the head of a `uTower`: its round front, both flanks and the back. */
export function towerMerlons(T: Bag, x: number, z: number, zb: number, r: number, y: number, h: number, step: number, form: 'step' | 'round', t = 0.2) {
  const q = r - t, n = Math.max(3, Math.round((Math.PI * q) / step));
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.PI * (i + 0.5)) / n;
    merlon(T, fr([x + Math.sin(a) * q, 0, z + Math.cos(a) * q], a), 0, y, ((Math.PI * q) / n) * 0.66, h, t, form);
  }
  if (z - zb > step * 0.7) for (const s of [1, -1]) merlons(T, fr([x + s * q, 0, (z + zb) / 2], (s * Math.PI) / 2), -(z - zb) / 2, (z - zb) / 2, y, h, step, form, t);
  merlons(T, fr([x, 0, zb + t], Math.PI), -r, r, y, h, step, form, t);
}

/** Bricks or stones picked out on a wall: flat patches in two shades. `out(y)` is how far out the face stands at height y. */
export function patches(b: Builder, f: Fr, x0: number, x1: number, y0: number, y1: number, n: number, color: number, o?: { w?: number; h?: number; out?: (y: number) => number; spread?: number; z?: number; skip?: (x: number, y: number) => boolean }) {
  const A = new Bag(), B = new Bag();
  const w = o?.w ?? 0.8, h = o?.h ?? 0.3, out = o?.out ?? (() => 0);
  const rows = Math.max(1, Math.floor((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.floor(b.rand() * rows) * h, pw = w * (0.6 + b.rand() * 0.8), x = x0 + pw / 2 + b.rand() * Math.max(0, x1 - x0 - pw), z = (o?.z ?? 0.03) + b.rand() * 0.015;
    if (o?.skip?.(x, y)) continue;
    (i % 2 ? A : B).quad(f(x - pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + h - 0.03, out(y + h) + z), f(x - pw / 2, y + h - 0.03, out(y + h) + z));
  }
  const s = o?.spread ?? 0.035;
  A.add(b, tint(color, s));
  B.add(b, tint(color, -s));
}

/** A strip of trodden road, a hair above the ground. */
export function road(b: Builder, half: number, z0: number, z1: number, color: number = DUST) {
  b.box(half * 2, 0.03, z1 - z0, color, { at: [0, 0, (z0 + z1) / 2], ...NJ });
}

/** A solid flight of steps in a frame: from x0 at the ground to x1 at height h, z0 to z1 deep, 10 triangles a step. */
export function flight(b: Builder, f: Fr, x0: number, x1: number, h: number, z0: number, z1: number, n: number, color: number) {
  const A = new Bag(), B = new Bag(), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + w * i, c = x0 + w * (i + 1);
    (i % 2 ? A : B).box(f, Math.min(a, c), Math.max(a, c), 0, (h * (i + 1)) / n, z0, z1);
  }
  A.add(b, color);
  B.add(b, tint(color, 0.03));
}

/** A small oil lamp or torch on a wall: the flame shines at night and lights the ground. */
export function flame(b: Builder, at: Vec3, ground: Vec3, r = 3.2, big = false) {
  return b.loose(() => {
    b.cyl(big ? 0.1 : 0.12, big ? 0.3 : 0.08, big ? P.iron : P.terracotta, { at: [at[0], at[1] - (big ? 0.3 : 0.08), at[2]], rTop: 0.14, segs: 6, ...NJ });
    b.cone(big ? 0.12 : 0.07, big ? 0.34 : 0.18, P.windowLit, { at, segs: 5, ...NJ });
    b.light(ground, r, 0xff9a50);
  });
}

/** A round-bellied pottery jar. 48 triangles. */
export function jar(b: Builder, at: Vec3, s = 1, color: number = P.terracotta) {
  return b.loose(() => {
    b.lathe([[0.1 * s, 0], [0.27 * s, 0.28 * s], [0.24 * s, 0.48 * s], [0.1 * s, 0.6 * s], [0.15 * s, 0.68 * s]], color, { at, segs: 6, ...NJ });
  });
}

/** Sacks or bales in a heap. */
export function sacks(b: Builder, at: Vec3, n: number, color: number = P.linenSail) {
  return b.loose(() => {
    for (let i = 0; i < n; i++) b.blob(0.36, tint(color, (i % 3) * 0.03 - 0.06), { at: [at[0] + (i % 3) * 0.55 + (i > 2 ? 0.25 : 0), at[1] + 0.22 + (i > 2 ? 0.36 : 0), at[2] + ((i * 7) % 3) * 0.12], stretch: [0.95, 0.62, 0.8], detail: 0, ...NJ });
  });
}

/** A mud bench against a wall (a mastaba). */
export function bench(b: Builder, w: number, d: number, at: Vec3, color: number) {
  b.box(w, 0.45, d, color, { at, ...NJ });
}

/** A door leaf of planks standing open along Z against the side of a passage, its good face toward `inX` (1 or -1). */
export function openLeaf(b: Builder, x: number, z0: number, z1: number, h: number, inX: number, wood: number) {
  const w = z1 - z0, zc = (z0 + z1) / 2;
  b.box(0.12, h, w, wood, { at: [x, 0.05, zc], ...NJ });
  for (const k of [0.1, 0.45, 0.8]) b.box(0.08, 0.2, w * 0.96, tint(wood, -0.06), { at: [x + inX * 0.08, 0.05 + h * k, zc], ...NJ });
}
