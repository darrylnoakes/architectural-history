import * as THREE from 'three';
import type { Builder } from './builder';
import { limb } from './prop-parts';
import { mulberry32 } from './rng';
import { Bags, TAU, Tris, frame, tbox, type Frame, type V, type V2 } from './tris';

/**
 * What the pieces of `landscape.ts` and `waterside.ts` have in common: following the ground, walking along a
 * line, and the cheap shapes of plants. Internal to the kit. Everything is in world metres, and +Z is the front.
 */

/** The height of the land at a place, as `SiteProp.build` is given it. */
export type Lie = (x: number, z: number) => number;
export type XZ = [number, number];

/** Nothing out here glows at night, and the pieces choose their own shades. */
const PLAIN = { jitter: false as const, glow: false };

/** The colours and the dice of one piece. */
export function kitbag(b: Builder, at: readonly number[], seed = 1) {
  const r = mulberry32((Math.round(at[0] * 13) * 73856093) ^ (Math.round(at[1] * 13) * 19349663) ^ (seed * 83492791));
  const L = new Bags();
  return {
    L,
    r,
    of: (c: number) => L.of(c),
    range: (a: number, c: number) => a + (c - a) * r(),
    pick: <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length],
    done: () => L.flush(b, PLAIN),
  };
}
export type Kitbag = ReturnType<typeof kitbag>;

/** A piece of ground at `at`, turned by `yaw`. */
export interface Spot {
  /** Local (x, height above the ground there, z) to the world: lies on the ground like a cloth. */
  f: Frame;
  /** A level frame standing at a local place, its foot at the lowest ground within `r`. */
  on(x: number, z: number, yaw?: number, r?: number): Frame;
  xz(x: number, z: number): XZ;
}
export function spot(lie: Lie, at: readonly number[], yaw = 0): Spot {
  const g = frame([at[0], 0, at[1]], yaw);
  const xz = (x: number, z: number): XZ => {
    const p = g(x, 0, z);
    return [p[0], p[2]];
  };
  return {
    xz,
    f: (x, y, z) => {
      const p = g(x, 0, z);
      return [p[0], lie(p[0], p[2]) + y, p[2]];
    },
    on: (x, z, turn = 0, r = 0) => {
      const p = g(x, 0, z);
      let y = lie(p[0], p[2]);
      if (r) for (const [a, c] of [[r, r], [-r, r], [r, -r], [-r, -r]]) { const q = g(x + a, 0, z + c); y = Math.min(y, lie(q[0], q[2])); }
      return frame([p[0], y, p[2]], yaw + turn);
    },
  };
}

/**
 * A rectangle of ground cover (a lawn, a path, a bed) that follows the land, `lift` above it, with its edges turned
 * down. 2 triangles for each `cell` squared, and 2 for each cell of its edge.
 */
export function drape(T: Tris, s: Spot, x0: number, x1: number, z0: number, z1: number, lift = 0.06, cell = 3) {
  const n = Math.max(1, Math.round((x1 - x0) / cell)), m = Math.max(1, Math.round((z1 - z0) / cell));
  const p = (i: number, j: number, y = lift) => s.f(x0 + ((x1 - x0) * i) / n, y, z0 + ((z1 - z0) * j) / m);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) T.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j));
  const d = -0.12;
  for (let i = 0; i < n; i++) { T.quad(p(i, m, d), p(i + 1, m, d), p(i + 1, m), p(i, m)); T.quad(p(i + 1, 0, d), p(i, 0, d), p(i, 0), p(i + 1, 0)); }
  for (let j = 0; j < m; j++) { T.quad(p(n, j + 1, d), p(n, j, d), p(n, j), p(n, j + 1)); T.quad(p(0, j, d), p(0, j + 1, d), p(0, j + 1), p(0, j)); }
}

/** A round or oval of ground cover. `wob` makes its edge uneven. 4 × `segs` triangles. */
export function drapeRound(T: Tris, s: Spot, x: number, z: number, rx: number, rz: number, lift = 0.06, segs = 16, wob?: (k: number) => number) {
  const p = (k: number, t: number, y = lift) => {
    const a = (k / segs) * TAU, w = (wob ? wob(k % segs) : 1) * t;
    return s.f(x + Math.sin(a) * rx * w, y, z + Math.cos(a) * rz * w);
  };
  const o = s.f(x, lift, z);
  for (let k = 0; k < segs; k++) {
    T.tri(o, p(k, 0.55), p(k + 1, 0.55));
    T.quad(p(k, 0.55), p(k, 1), p(k + 1, 1), p(k + 1, 0.55));
    T.quad(p(k, 1, -0.12), p(k + 1, 1, -0.12), p(k + 1, 1), p(k, 1));
  }
}

/** A flat outline on the ground. */
export function drapePoly(T: Tris, s: Spot, pts: V2[], lift = 0.06) {
  for (const f of THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, -z)), [])) {
    const [a, b, c] = f.map((i) => s.f(pts[i][0], lift, pts[i][1]));
    T.tri(a, b, c);
  }
}

/** A stop on the way along a line. */
export interface Step {
  x: number;
  z: number;
  /** Across the line, to the right of the way it runs; longer at a corner, so that a strip keeps its width. */
  nx: number;
  nz: number;
  /** Turns +Z along the line. */
  yaw: number;
  /** Metres from the start. */
  s: number;
  /** One of the points the line was given by. */
  corner: boolean;
}

/** Walk along a line, stopping about every `step` metres and at every corner. */
export function walk(pts: readonly (readonly number[])[], step: number, closed = false): Step[] {
  const P: number[][] = [];
  for (const p of closed ? [...pts, pts[0]] : pts) if (!P.length || Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]) > 0.02) P.push([p[0], p[1]]);
  if (P.length < 2) return [];
  const dir = P.slice(1).map((p, i) => { const [x, z] = [p[0] - P[i][0], p[1] - P[i][1]], l = Math.hypot(x, z); return [x / l, z / l, l]; });
  const out: Step[] = [];
  let s = 0;
  P.forEach((p, i) => {
    const a = dir[i - 1] ?? (closed ? dir[dir.length - 1] : dir[0]), b = dir[i] ?? (closed ? dir[0] : dir[dir.length - 1]);
    let [tx, tz] = [a[0] + b[0], a[1] + b[1]];
    const l = Math.hypot(tx, tz);
    if (l < 0.1) [tx, tz] = [a[0], a[1]];
    else [tx, tz] = [tx / l, tz / l];
    const k = 1 / Math.max(0.5, tx * a[0] + tz * a[1]);
    out.push({ x: p[0], z: p[1], nx: -tz * k, nz: tx * k, yaw: Math.atan2(tx, tz), s, corner: true });
    const d = dir[i];
    if (!d) return;
    const n = Math.max(1, Math.round(d[2] / step));
    for (let j = 1; j < n; j++) out.push({ x: p[0] + (d[0] * d[2] * j) / n, z: p[1] + (d[1] * d[2] * j) / n, nx: -d[1], nz: d[0], yaw: Math.atan2(d[0], d[1]), s: s + (d[2] * j) / n, corner: false });
    s += d[2];
  });
  return out;
}

/** Draw a cross-section along a line. `section` gives [across, height above the ground] at each stop, always the same number of points. The ends are closed. */
export function sweep(T: Tris, lie: Lie, way: Step[], section: (i: number) => V2[], from = 0, to = way.length - 1) {
  let last: V[] | null = null;
  for (let i = from; i <= to; i++) {
    const w = way[i], y = lie(w.x, w.z);
    const ring = section(i).map(([u, v]): V => [w.x + w.nx * u, y + v, w.z + w.nz * u]);
    if (last) for (let k = 0; k + 1 < ring.length; k++) T.quad(last[k], ring[k], ring[k + 1], last[k + 1]);
    if (i === from || i === to) for (let k = 1; k + 1 < ring.length; k++) T.tri(ring[0], ring[k], ring[k + 1]);
    last = ring;
  }
}

// ------------------------------------------------------------------ plants

/** A ball of leaves, uneven and flatter below. 4 × `segs` triangles. */
export function leaves(T: Tris, r: () => number, c: V, rx: number, ry: number, segs = 6, rough = 0.3, rz = rx) {
  const turn = r() * TAU;
  const ring = (h: number, w: number, o: number) => Array.from({ length: segs }, (_, k): V => {
    const a = turn + ((k + o) / segs) * TAU, q = w * (1 - rough / 2 + r() * rough);
    return [c[0] + Math.sin(a) * rx * q, c[1] + h * ry * (1 + (r() - 0.5) * rough), c[2] + Math.cos(a) * rz * q];
  });
  const lo = ring(-0.3, 1, 0), hi = ring(0.42, 0.84, 0.5);
  const top: V = [c[0] + (r() - 0.5) * rx * 0.3, c[1] + ry, c[2] + (r() - 0.5) * rz * 0.3], foot: V = [c[0], c[1] - ry * 0.75, c[2]];
  for (let k = 0; k < segs; k++) {
    const e = (k + 1) % segs;
    T.tri(lo[k], lo[e], hi[k]);
    T.tri(lo[e], hi[e], hi[k]);
    T.tri(hi[k], hi[e], top);
    T.tri(lo[e], lo[k], foot);
  }
}

export type SmallTree = 'apple' | 'round' | 'tall' | 'alder' | 'willow' | 'pollard' | 'poplar' | 'conifer' | 'birch' | 'cypress' | 'bush' | 'plane';
const BARK: Partial<Record<SmallTree, number>> = { birch: 0xd8d5c9, plane: 0xa79f86, pollard: 0x6f6350 };
const LEAF: Record<SmallTree, number[]> = {
  apple: [0x83a85c, 0x8fb163, 0x799d56],
  round: [0x719c55, 0x66904e, 0x7fa55d],
  tall: [0x638b4c, 0x6f9752, 0x5c8247],
  alder: [0x678451, 0x708d58],
  willow: [0xabbf7e, 0xa0b676],
  pollard: [0xabbf7e, 0xb5c889],
  poplar: [0x7e9f57, 0x749551],
  conifer: [0x436448, 0x4c6e4d],
  birch: [0xa6be6c, 0x9cb666],
  cypress: [0x4a6745, 0x425e3c],
  bush: [0x6e9353, 0x7b9f5c, 0x678b4f],
  plane: [0x88aa61, 0x7ea059],
};

/** A tree of height `h` at a world point: 30 triangles for an apple, 60 for most, 130 for a weeping willow. */
export function plant(K: Kitbag, kind: SmallTree, at: V, h: number, color?: number) {
  const { r } = K, [x, y, z] = at, c = color ?? K.pick(LEAF[kind]), T = K.of(c), B = K.of(BARK[kind] ?? 0x66533f);
  const bole = (r0: number, top: number, r1 = r0 * 0.7, lean = 0.04) => {
    const q: V = [x + (r() - 0.5) * h * lean, y + top, z + (r() - 0.5) * h * lean];
    limb(B, [x, y - 0.2, z], q, r0, r1, 4);
    return q;
  };
  const at2 = (dx: number, up: number, dz: number): V => [x + dx * h, y + up * h, z + dz * h];
  const a = r() * TAU, [s, k] = [Math.sin(a), Math.cos(a)];
  switch (kind) {
    case 'bush':
      return leaves(T, r, [x, y + h * 0.4, z], h * 0.62, h * 0.6, 6, 0.35);
    case 'apple': {
      bole(0.035 * h, h * 0.42, 0.03 * h, 0.12);
      return leaves(T, r, at2(0, 0.66, 0), h * 0.4, h * 0.34, 6, 0.32);
    }
    case 'conifer': {
      bole(0.028 * h, h * 0.3);
      for (const [y0, y1, w] of [[0.14, 0.58, 0.22], [0.4, 0.8, 0.165], [0.64, 1, 0.1]]) for (let i = 0; i < 6; i++) { const p = (j: number): V => at2(Math.sin(a + (j / 6) * TAU) * w, y0, Math.cos(a + (j / 6) * TAU) * w); T.tri(p(i), p(i + 1), at2(0, y1, 0)); }
      return;
    }
    case 'cypress':
      bole(0.02 * h, h * 0.15);
      return leaves(T, r, at2(0, 0.52, 0), h * 0.085, h * 0.5, 6, 0.16);
    case 'poplar':
      bole(0.022 * h, h * 0.25);
      return leaves(T, r, at2(0, 0.56, 0), h * 0.11, h * 0.46, 7, 0.22);
    case 'birch': {
      bole(0.016 * h, h * 0.7, 0.008 * h);
      leaves(T, r, at2(0, 0.56, 0), h * 0.18, h * 0.3, 6, 0.4);
      return leaves(T, r, at2(s * 0.05, 0.8, k * 0.05), h * 0.12, h * 0.2, 5, 0.4);
    }
    case 'alder':
      bole(0.022 * h, h * 0.5);
      leaves(T, r, at2(0, 0.48, 0), h * 0.21, h * 0.26, 6);
      return leaves(T, r, at2(s * 0.03, 0.74, k * 0.03), h * 0.15, h * 0.26, 6);
    case 'pollard': {
      // a willow cut back to its head every few years: a thick bole and a brush of straight shoots
      bole(0.075 * h, h * 0.42, 0.085 * h, 0.1);
      leaves(B, r, at2(0, 0.43, 0), h * 0.11, h * 0.07, 5);
      leaves(T, r, at2(0, 0.68, 0), h * 0.27, h * 0.27, 8, 0.5);
      for (let i = 0; i < 6; i++) {
        const b = a + i * 2.4, o = i < 3 ? 0.14 : 0.3, t = h * (0.9 + r() * 0.12) - (i < 3 ? 0 : h * 0.12), w = h * 0.07;
        const tip: V = [x + Math.sin(b) * o * h, y + t, z + Math.cos(b) * o * h], m: V = [x + Math.sin(b) * o * h * 0.72, y + h * 0.43 + (t - h * 0.43) * 0.55, z + Math.cos(b) * o * h * 0.72];
        const foot = at2(Math.sin(b) * 0.05, 0.44, Math.cos(b) * 0.05);
        for (let j = 0; j < 3; j++) { const e = (q: number): V => [m[0] + Math.sin((q / 3) * TAU) * w, m[1], m[2] + Math.cos((q / 3) * TAU) * w]; T.tri(foot, e(j), e(j + 1)); T.tri(e(j), e(j + 1), tip); }
      }
      return;
    }
    case 'willow': {
      // a weeping crown: a low dome, and curtains that hang from it nearly to the ground
      bole(0.05 * h, h * 0.5, 0.035 * h, 0.1);
      leaves(T, r, at2(0, 0.72, 0), h * 0.34, h * 0.28, 7, 0.25);
      const H = K.of(c - 0x0a0a06);
      for (let i = 0; i < 9; i++) {
        const b = a + (i / 9) * TAU, o = 0.36 + r() * 0.08, w = 0.085 + r() * 0.03, lo = 0.1 + r() * 0.24;
        const p = (q: number, out: number, up: number): V => at2(Math.sin(b) * out + Math.cos(b) * q, up, Math.cos(b) * out - Math.sin(b) * q);
        H.quad(p(-w, o * 0.72, 0.84), p(w, o * 0.72, 0.84), p(w * 1.1, o, 0.62), p(-w * 1.1, o, 0.62));
        H.quad(p(-w * 1.1, o, 0.62), p(w * 1.1, o, 0.62), p(w * 0.6, o * 1.08, lo), p(-w * 0.5, o * 1.04, lo + 0.05));
      }
      return;
    }
    default: {
      const wide = kind === 'plane' ? 1.15 : kind === 'tall' ? 0.85 : 1;
      bole(0.032 * h, h * 0.5, 0.022 * h);
      leaves(T, r, at2(-s * 0.05, 0.62, -k * 0.05), h * 0.3 * wide, h * 0.27, 7);
      leaves(K.of(K.pick(LEAF[kind])), r, at2(s * 0.14 * wide, 0.5, k * 0.14 * wide), h * 0.2 * wide, h * 0.2, 6);
      if (kind !== 'round') leaves(T, r, at2(s * 0.03, 0.82, k * 0.03), h * 0.19 * wide, h * 0.18, 6);
    }
  }
}

/** A clump of stalks or blades: `n` triangles that lean out from a point. */
export function blades(T: Tris, r: () => number, at: V, h: number, spread: number, n = 5, w = 0.05) {
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = spread * (0.3 + r() * 0.7), [s, c] = [Math.sin(a), Math.cos(a)];
    const x = at[0] + s * d * 0.5, z = at[2] + c * d * 0.5;
    T.tri([x + c * w, at[1] - 0.05, z - s * w], [x - c * w, at[1] - 0.05, z + s * w], [at[0] + s * d, at[1] + h * (0.7 + r() * 0.35), at[2] + c * d]);
  }
}

/** An upright post in a frame: 10 triangles (no bottom). */
export function post(T: Tris, f: Frame, x: number, z: number, h: number, w = 0.1, y0 = -0.25) {
  tbox(T, f, x - w / 2, x + w / 2, y0, h, z - w / 2, z + w / 2, true, false);
}

/** A bench with a back, facing +Z. About 50 triangles. */
export function seat(K: Kitbag, f: Frame, w = 1.6, wood = 0x8a6b48, iron = 0x3a3d3c) {
  const W = K.of(wood), I = K.of(iron);
  tbox(W, f, -w / 2, w / 2, 0.42, 0.47, -0.2, 0.22);
  tbox(W, f, -w / 2, w / 2, 0.58, 0.86, -0.27, -0.23);
  for (const s of [-1, 1]) tbox(I, f, s * (w / 2 - 0.12) - 0.03, s * (w / 2 - 0.12) + 0.03, -0.1, 0.42, -0.2, 0.18, true, false);
}

/** A hut with a pitched roof along X, door to +Z: 24 triangles. */
export function hut(K: Kitbag, f: Frame, w: number, d: number, h: number, wall: number, roof: number, door = 0x5b4a3a) {
  const T = K.of(wall), R = K.of(roof), e = h * 0.72, [a, c] = [w / 2, d / 2];
  tbox(T, f, -a, a, -0.3, e, -c, c, true, false);
  for (const s of [-1, 1]) T.tri(f(s * a, e, -c), f(s * a, e, c), f(s * a, h, 0));
  const o = 0.12;
  for (const s of [-1, 1]) R.quad(f(-a - o, e - o * 0.5, s * (c + o)), f(a + o, e - o * 0.5, s * (c + o)), f(a + o, h + 0.03, 0), f(-a - o, h + 0.03, 0));
  const D = K.of(door), t = Math.min(0.42, w * 0.3);
  D.quad(f(-t, 0, c + 0.02), f(t, 0, c + 0.02), f(t, Math.min(1.8, e * 0.92), c + 0.02), f(-t, Math.min(1.8, e * 0.92), c + 0.02));
}

/** One lily pad, and now and then a flower. 6 or 9 triangles. */
export function pad(K: Kitbag, at: V, rr: number) {
  const a = K.r() * TAU, T = K.of(K.pick([0x5f8f4a, 0x6e9a52])), c = (k: number): V => [at[0] + Math.sin(a + (k / 7) * TAU) * rr, at[1], at[2] + Math.cos(a + (k / 7) * TAU) * rr];
  for (let k = 0; k < 6; k++) T.tri(at, c(k), c(k + 1));
  if (K.r() < 0.25) for (let k = 0; k < 3; k++) K.of(0xf3e9ee).tri([at[0] + Math.sin(k * 2.1) * 0.13, at[1] + 0.02, at[2] + Math.cos(k * 2.1) * 0.13], [at[0] + Math.sin(k * 2.1 + 2.1) * 0.13, at[1] + 0.02, at[2] + Math.cos(k * 2.1 + 2.1) * 0.13], [at[0], at[1] + 0.16, at[2]]);
}
