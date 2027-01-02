import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap models for the land between the plots of the history: trees and parked cars, and the tools the houses of
 * houses.ts are drawn with. Whatever has one colour in a prop is gathered into one piece (`Layers`). A parked car is 42
 * triangles, a tree 16 to 46.
 */

/** A local frame: x to the right, z to the front, turned about the vertical. */
export type Fr = (x: number, y: number, z: number) => Vec3;
export const frame = (x0: number, y0: number, z0: number, rotY = 0): Fr => {
  const [c, n] = [Math.cos(rotY), Math.sin(rotY)];
  return (x, y, z) => [x0 + c * x + n * z, y0 + y, z0 - n * x + c * z];
};
export type Rng = () => number;
export const rng = (seed: number): Rng => mulberry32(Math.round(seed * 1000) + 7);
export const pick = <T,>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
export const between = (r: Rng, a: number, c: number) => a + (c - a) * r();

export class Bag {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
}

export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  /** A box standing on something: five faces, 10 triangles. */
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    const T = this.of(color);
    T.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    T.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    T.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    T.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    if (top) T.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A flat face looking to the front (`side` 0), the right (1), the back (2) or the left (3) of a frame. */
  face(color: number, f: Fr, side: number, at: number, u0: number, u1: number, y0: number, y1: number): void {
    const g: Fr = side === 0 ? (u, y) => f(u, y, at) : side === 1 ? (u, y) => f(at, y, -u) : side === 2 ? (u, y) => f(-u, y, -at) : (u, y) => f(-at, y, u);
    this.of(color).quad(g(u0, y0, 0), g(u1, y0, 0), g(u1, y1, 0), g(u0, y1, 0));
  }
  /** A pitched roof with its ridge along x (or z): two slopes, and the gables in the wall's colour. 12 triangles. */
  gable(roof: number, wall: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, alongZ = false, over = 0.35): void {
    const g: Fr = alongZ ? (x, yy, z) => f(z, yy, x) : f;
    const [a0, a1, c0, c1] = alongZ ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    const m = (c0 + c1) / 2;
    const drop = (over * rise) / ((c1 - c0) / 2);
    const R = this.of(roof);
    const W = this.of(wall);
    const q = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => (alongZ ? R.quad(d, c, b, a) : R.quad(a, b, c, d));
    for (const t of [0, -0.1]) {
      // (the underside shows at the eaves)
      if (t === 0) {
        q(g(a0 - over, y - drop, c1 + over), g(a1 + over, y - drop, c1 + over), g(a1 + over, y + rise, m), g(a0 - over, y + rise, m));
        q(g(a1 + over, y - drop, c0 - over), g(a0 - over, y - drop, c0 - over), g(a0 - over, y + rise, m), g(a1 + over, y + rise, m));
      }
    }
    const tri = (a: Vec3, b: Vec3, c: Vec3) => (alongZ ? W.tri(c, b, a) : W.tri(a, b, c));
    tri(g(a1, y, c1), g(a1, y, c0), g(a1, y + rise - 0.06, m));
    tri(g(a0, y, c0), g(a0, y, c1), g(a0, y + rise - 0.06, m));
  }
  /** A hipped roof: 6 triangles. */
  hip(roof: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, over = 0.45): void {
    const R = this.of(roof);
    const [w, d] = [x1 - x0, z1 - z0];
    const [X0, X1, Z0, Z1] = [x0 - over, x1 + over, z0 - over, z1 + over];
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const k = Math.max(0, (w - d) / 2);
    const j = Math.max(0, (d - w) / 2);
    const [A, B] = k > 0 ? [f(mx - k, y + rise, mz), f(mx + k, y + rise, mz)] : [f(mx, y + rise, mz + j), f(mx, y + rise, mz - j)];
    const [a, b, c, e] = [f(X0, y, Z1), f(X1, y, Z1), f(X1, y, Z0), f(X0, y, Z0)];
    if (k > 0) {
      R.quad(a, b, B, A);
      R.tri(b, c, B);
      R.quad(c, e, A, B);
      R.tri(e, a, A);
    } else {
      R.tri(a, b, A);
      R.quad(b, c, B, A);
      R.tri(c, e, B);
      R.quad(e, a, A, B);
    }
  }
  /** An upright tapering prism of n sides without ends. */
  stem(color: number, a: Vec3, b: Vec3, r0: number, r1: number, n = 4): void {
    const T = this.of(color);
    const c = (p: Vec3, r: number, k: number): Vec3 => [p[0] + Math.sin((k / n) * Math.PI * 2) * r, p[1], p[2] + Math.cos((k / n) * Math.PI * 2) * r];
    for (let k = 0; k < n; k++) T.quad(c(a, r0, k), c(a, r0, k + 1), c(b, r1, k + 1), c(b, r1, k));
  }
  /** A bar between two points, seen from both sides and above: for wires and rails. 4 triangles. */
  wire(color: number, a: Vec3, b: Vec3, t = 0.035): void {
    const T = this.of(color);
    T.quad([a[0], a[1] - t, a[2]], [b[0], b[1] - t, b[2]], [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]);
    T.quad([b[0], b[1] - t, b[2]], [a[0], a[1] - t, a[2]], [a[0], a[1] + t, a[2]], [b[0], b[1] + t, b[2]]);
  }
  add(b: Builder, o: { jitter?: boolean; glow?: boolean; mat?: 'glass' } = {}): void {
    for (const [color, t] of this.bags) {
      if (!t.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
      g.computeVertexNormals();
      b.add(g, color, { jitter: false, ...o });
    }
  }
}

// ------------------------------------------------------------------ trees

const LEAF = [0x5f8a48, 0x6b9450, 0x54803f, 0x769c55];
const BARK = 0x5f4e3e;

/** A ball of leaves: 20 triangles, its corners pushed about. */
function ball(T: Bag, r: Rng, x: number, y: number, z: number, rx: number, ry: number): void {
  const n = 5;
  const turn = r() * 6.28;
  const ring = (h: number, w: number, o: number): Vec3[] =>
    Array.from({ length: n }, (_, k): Vec3 => {
      const a = turn + ((k + o) / n) * 6.283;
      const q = w * (0.84 + r() * 0.3);
      return [x + Math.sin(a) * rx * q, y + h * ry, z + Math.cos(a) * rx * q];
    });
  const lo = ring(-0.28, 1, 0);
  const hi = ring(0.46, 0.8, 0.5);
  const top: Vec3 = [x + (r() - 0.5) * rx * 0.3, y + ry, z + (r() - 0.5) * rx * 0.3];
  const foot: Vec3 = [x, y - ry * 0.8, z];
  for (let k = 0; k < n; k++) {
    const e = (k + 1) % n;
    T.tri(lo[k], lo[e], hi[k]);
    T.tri(lo[e], hi[e], hi[k]);
    T.tri(hi[k], hi[e], top);
    T.tri(lo[e], lo[k], foot);
  }
}

/** The tops of a wood seen from afar: 20 triangles. */
export const canopy = (L: Layers, r: Rng, x: number, y: number, z: number, w: number, h: number): void => ball(L.of(pick(r, [0x5f8a4c, 0x6a9455, 0x557f48])), r, x, y + h * 0.35, z, w, h);

/**
 * A tree: `camphor` a broad dark crown (46), `round` one ball on a bole (26), `willow` a drooping skirt (34), `pine` two
 * flat layers (18), `redwood` a slim cone (the metasequoia of the roads and canals since the 1970s, 24), `bush` (20),
 * `mulberry` a pollard (26), `plum` a small orchard tree (26), `bamboo` a clump of leaning stems with one plume (30).
 */
export type TreeSort = 'camphor' | 'round' | 'willow' | 'pine' | 'redwood' | 'bush' | 'mulberry' | 'plum' | 'bamboo';
const cone = (L: Layers, color: number, x: number, y0: number, y1: number, z: number, w: number, n: number, turn: number): void => {
  const T = L.of(color);
  const p = (k: number): Vec3 => [x + Math.sin(turn + (k / n) * 6.2832) * w, y0, z + Math.cos(turn + (k / n) * 6.2832) * w];
  for (let k = 0; k < n; k++) T.tri(p(k), p(k + 1), [x, y1, z]);
};
export function tree(L: Layers, r: Rng, sort: TreeSort, x: number, y: number, z: number, h: number, color?: number): void {
  const T = (c: number) => L.of(color ?? c);
  const turn = r() * 6.28;
  const lean = (r() - 0.5) * h * 0.05;
  switch (sort) {
    case 'bush':
      return ball(T(pick(r, LEAF)), r, x, y + h * 0.4, z, h * 0.62, h * 0.55);
    case 'pine':
      L.stem(0x6f5744, [x, y - 0.3, z], [x + lean, y + h * 0.8, z], h * 0.028, h * 0.014, 3);
      cone(L, pick(r, [0x3f6242, 0x486a46]), x + lean, y + h * 0.42, y + h * 0.78, z, h * 0.3, 6, turn);
      return cone(L, pick(r, [0x3f6242, 0x527552]), x + lean, y + h * 0.66, y + h, z, h * 0.22, 6, turn + 0.5);
    case 'redwood':
      L.stem(0x7a5a46, [x, y - 0.3, z], [x, y + h * 0.3, z], h * 0.022, h * 0.018, 3);
      // (feathery sprays: three steep cones, each a little out of line with the next)
      for (const [a, b, w] of [[0.1, 0.58, 0.15], [0.3, 0.8, 0.125], [0.54, 1, 0.085]]) cone(L, pick(r, [0x6a9450, 0x759d58, 0x628b4b]), x + lean * b, y + h * a, y + h * b, z, h * w, 6, turn + b * 3);
      return;
    case 'bamboo': {
      const c = pick(r, [0x7f9f4c, 0x8cab58, 0x6f9244]);
      for (let k = 0; k < 4; k++) {
        const a = turn + k * 1.57 + r();
        const [u, v] = [Math.sin(a), Math.cos(a)];
        const q = h * (0.75 + r() * 0.35);
        const [ax, az] = [x + u * h * 0.1, z + v * h * 0.1];
        const [bx, bz] = [x + u * h * 0.26, z + v * h * 0.26];
        L.wire(0x8f9f58, [ax, y - 0.1, az], [bx, y + q * 0.8, bz], 0.05);
        ball4(T(c), r, x + u * h * 0.2, y + q * 0.72, z + v * h * 0.2, h * 0.2, q * 0.36);
      }
      return;
    }
    case 'willow': {
      L.stem(BARK, [x, y - 0.3, z], [x + lean * 2, y + h * 0.6, z], h * 0.034, h * 0.024, 3);
      const c = pick(r, [0x86a854, 0x91b05c, 0x7a9d4c]);
      const n = 6;
      const ring = (yy: number, w: number): Vec3[] => Array.from({ length: n }, (_, k): Vec3 => [x + lean * 2 + Math.sin(turn + (k / n) * 6.2832) * w * (0.85 + r() * 0.3), yy, z + Math.cos(turn + (k / n) * 6.2832) * w * (0.85 + r() * 0.3)]);
      const [a, b, d] = [ring(y + h * 0.26, h * 0.36), ring(y + h * 0.72, h * 0.34), ring(y + h * 0.9, h * 0.16)];
      const Q = T(c);
      for (let k = 0; k < n; k++) {
        const e = (k + 1) % n;
        // (the skirt is notched, as strands hang)
        Q.tri([(a[k][0] + a[e][0]) / 2, a[k][1], (a[k][2] + a[e][2]) / 2], b[e], b[k]);
        Q.quad(b[k], b[e], d[e], d[k]);
        Q.tri(d[k], d[e], [x + lean * 2, y + h, z]);
      }
      return;
    }
    case 'camphor': {
      const c = pick(r, [0x4f7d3c, 0x5a8843, 0x477338]);
      L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * 0.5, z], h * 0.045, h * 0.03, 4);
      ball(T(c), r, x + lean, y + h * 0.66, z, h * 0.42, h * 0.32);
      const a = r() * 6.28;
      return ball(T(c), r, x + Math.sin(a) * h * 0.25, y + h * 0.52, z + Math.cos(a) * h * 0.25, h * 0.28, h * 0.2);
    }
    default: {
      const low = sort !== 'round';
      L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * (low ? 0.4 : 0.52), z], h * 0.032, h * 0.02, 3);
      return ball(T(sort === 'mulberry' ? pick(r, [0x7ba24a, 0x86ad52]) : pick(r, LEAF)), r, x + lean, y + h * 0.66, z, h * (low ? 0.42 : 0.31), h * (low ? 0.32 : 0.36));
    }
  }
}

/** Eight faces: a plume of leaves. */
function ball4(T: Bag, r: Rng, x: number, y: number, z: number, rx: number, ry: number): void {
  const a = r() * 6.28;
  const p = Array.from({ length: 4 }, (_, k): Vec3 => [x + Math.sin(a + k * 1.5708) * rx, y, z + Math.cos(a + k * 1.5708) * rx]);
  for (let k = 0; k < 4; k++) {
    T.tri(p[k], p[(k + 1) % 4], [x, y + ry, z]);
    T.tri(p[(k + 1) % 4], p[k], [x, y - ry, z]);
  }
}

/** A clump of reeds: `n` narrow blades leaning apart, 2 triangles each. */
export function reeds(L: Layers, r: Rng, x: number, y: number, z: number, h: number, n: number): void {
  const T = L.of(pick(r, [0x8f9a55, 0x7f9350, 0xa89a62]));
  const turn = r() * 6.28;
  for (let k = 0; k < n; k++) {
    const a = turn + (k / n) * 6.28 + r() * 0.8;
    const [u, v, far, q] = [Math.cos(a), Math.sin(a), h * (0.1 + r() * 0.34), h * (0.7 + r() * 0.4)];
    const [cx, cz] = [x + u * far, z + v * far];
    const w = h * 0.11;
    const [p, e, t]: Vec3[] = [[cx - v * w, y, cz + u * w], [cx + v * w, y, cz - u * w], [cx + u * h * 0.16, y + q, cz + v * h * 0.16]];
    T.tri(p, e, t);
    T.tri(e, p, t);
  }
}

// ------------------------------------------------------------------ on the road

const COLOURS = {
  thirties: [0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a, 0x1f2a24],
  fifties: [0xd9d4c6, 0x8fb3bf, 0xe6dcc0, 0xa33a34, 0x5d7a52, 0x9aa3a8, 0x34495e, 0xd9b45a, 0x7fb5a0, 0xd98f86],
  seventies: [0xb98a3e, 0x6f7a4a, 0x8a5a3c, 0xd6cfb8, 0x7c2f2a, 0x40566a, 0xe2dfd4],
  nineties: [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0x8a2f2c, 0x2f5a4a, 0xa89c86],
  modern: [0xc9ced2, 0xf0efea, 0x26292d, 0x3f5f84, 0x8e2f2c, 0x7b8086, 0xe8e8e6],
};
export type CarAge = keyof typeof COLOURS;
export const carAge = (year: number): CarAge => (year < 1946 ? 'thirties' : year < 1970 ? 'fifties' : year < 1988 ? 'seventies' : year < 2005 ? 'nineties' : 'modern');

/** A parked car, its nose to +z: 42 triangles. */
export function parked(L: Layers, f: Fr, age: CarAge, r: Rng): void {
  const c = pick(r, COLOURS[age]);
  const van = age === 'nineties' || age === 'modern' ? r() < 0.45 : r() < 0.12;
  const [len, w, hood, top] = age === 'thirties' ? [2.1, 0.78, 0.95, 1.72] : age === 'fifties' ? [2.6, 0.96, 0.86, 1.5] : age === 'seventies' ? [2.65, 0.97, 0.82, 1.4] : van ? [2.35, 0.94, 1, 1.78] : [2.2, 0.88, 0.84, 1.42];
  L.box(c, f, -w, w, 0.32, hood, -len, len);
  const [z0, z1] = age === 'thirties' ? [-1.7, 0.7] : van ? [-len + 0.1, 0.9] : age === 'fifties' ? [-1.5, 0.8] : [-1.6, 0.9];
  const T = L.of(c);
  const g = L.of(0x2b3338);
  const i = w - 0.14;
  const [a, b] = [0.35, 0.55];
  const q = (x: number, y: number, z: number) => f(x, y, z);
  g.quad(q(-i, hood, z1), q(i, hood, z1), q(i - 0.1, top, z1 - b), q(-i + 0.1, top, z1 - b));
  g.quad(q(i, hood, z0), q(-i, hood, z0), q(-i + 0.1, top, z0 + a), q(i - 0.1, top, z0 + a));
  g.quad(q(i, hood, z1), q(i, hood, z0), q(i - 0.1, top, z0 + a), q(i - 0.1, top, z1 - b));
  g.quad(q(-i, hood, z0), q(-i, hood, z1), q(-i + 0.1, top, z1 - b), q(-i + 0.1, top, z0 + a));
  T.quad(q(-i + 0.1, top, z1 - b), q(i - 0.1, top, z1 - b), q(i - 0.1, top, z0 + a), q(-i + 0.1, top, z0 + a));
  for (const s of [-1, 1]) for (const z of [-len * 0.6, len * 0.62]) L.face(0x1d1d1f, f, s > 0 ? 1 : 3, w + 0.02, (s > 0 ? -z : z) - 0.32, (s > 0 ? -z : z) + 0.32, 0, 0.64);
  if (age === 'fifties' || age === 'seventies') {
    L.face(P.aluminium, f, 0, len + 0.03, -w, w, 0.36, 0.52);
    L.face(P.aluminium, f, 2, len + 0.03, -w, w, 0.36, 0.52);
  }
}

