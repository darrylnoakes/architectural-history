import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap models for everything that fills the town between the plots of the history: plain houses, stables and
 * garages, sheds and stores, cars, trees. Whatever has one colour in a prop is gathered into one piece (`Layers`). A
 * house is 90 to 190 triangles, a parked car 42, a tree 26 to 50.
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
  add(b: Builder, o: { jitter?: boolean; glow?: boolean } = {}): void {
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

const LEAF = [0x6a9150, 0x759b58, 0x5f8648, 0x7fa460];
const SPRUCE = [0x466848, 0x3f6044, 0x507253];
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

/** The tops of a wood seen from a mile off: 20 triangles. */
export const canopy = (L: Layers, r: Rng, x: number, y: number, z: number, w: number, h: number): void => ball(L.of(pick(r, [0x5f8a4c, 0x6a9455, 0x557f48])), r, x, y + h * 0.35, z, w, h);

/** A tree: `wood` one ball on a bole (26), `shade` two (46), `spruce` two cones (18), `sapling` (26), `bush` (20), `apple` (26). */
export type TreeSort = 'wood' | 'shade' | 'spruce' | 'sapling' | 'bush' | 'apple';
export function tree(L: Layers, r: Rng, sort: TreeSort, x: number, y: number, z: number, h: number, color?: number): void {
  const c = color ?? pick(r, sort === 'spruce' ? SPRUCE : LEAF);
  const T = L.of(c);
  if (sort === 'bush') return ball(T, r, x, y + h * 0.4, z, h * 0.62, h * 0.55);
  if (sort === 'spruce') {
    const a = r() * 6;
    L.stem(BARK, [x, y - 0.3, z], [x, y + h * 0.25, z], h * 0.03, h * 0.025, 3);
    for (const [y0, y1, w] of [[0.14, 0.72, 0.2], [0.45, 1, 0.14]]) {
      const p = (k: number): Vec3 => [x + Math.sin(a + k * 1.0472) * w * h, y + y0 * h, z + Math.cos(a + k * 1.0472) * w * h];
      for (let k = 0; k < 6; k++) T.tri(p(k), p(k + 1), [x, y + y1 * h, z]);
    }
    return;
  }
  const lean = (r() - 0.5) * h * 0.05;
  const low = sort === 'apple';
  L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * (low ? 0.4 : 0.52), z], h * 0.03, h * 0.02, 3);
  if (sort === 'shade') {
    ball(T, r, x + lean, y + h * 0.66, z, h * 0.31, h * 0.34);
    const a = r() * 6.28;
    ball(T, r, x + Math.sin(a) * h * 0.17, y + h * 0.5, z + Math.cos(a) * h * 0.17, h * 0.22, h * 0.2);
    return;
  }
  ball(T, r, x + lean, y + h * 0.66, z, h * (low ? 0.42 : sort === 'sapling' ? 0.24 : 0.29), h * (low ? 0.32 : 0.36));
}

// ------------------------------------------------------------------ houses

const GLASS = P.windowDark;
const LIT = P.windowLit;
const SHINGLE = [0x6f6a62, 0x5d5a58, 0x7a6f60, 0x66706c];
const PAINT = [0xf1ede2, 0xd9d2b8, 0xb9c4b4, 0xc8b68c, 0xa9b3bb, 0xcfc0a8, 0x9a6a52, 0xe5e0d2];
const BRICK = [0x9a5646, 0xa3604c, 0x8d4f42, 0xa86a52];

export type HouseSort =
  | 'cabin' | 'stone' | 'frame' | 'brick' | 'gabled' | 'foursquare' | 'bungalow' | 'cape' | 'ranch' | 'levitt' | 'colonial' | 'gray' | 'double'
  | 'stable' | 'garage' | 'shed' | 'store' | 'shopfront' | 'shack' | 'trailer' | 'barn' | 'warehouse' | 'box' | 'offices' | 'flats';
/** The ground a house of each sort takes: width and depth, yard included (houses stand towards the front of it). */
export const LOT: Record<HouseSort, [number, number]> = {
  cabin: [14, 16], stone: [15, 20], frame: [11, 20], brick: [10.4, 20], gabled: [12.5, 20], foursquare: [12.5, 20], bungalow: [13, 20], cape: [15, 20], ranch: [20, 20], levitt: [17, 20], colonial: [19, 22], gray: [19, 22], double: [12, 19],
  stable: [7, 7], garage: [6, 7], shed: [5, 5], store: [16, 24], shopfront: [8, 20], shack: [9, 12], trailer: [6.5, 18], barn: [20, 26], warehouse: [44, 32], box: [56, 42], offices: [40, 22], flats: [30, 18],
};

/** A row of windows on one side of a house. */
function windows(L: Layers, f: Fr, r: Rng, side: number, at: number, half: number, ys: number[], n: number, w = 0.95, h = 1.5, skip: number[] = []): void {
  for (const y of ys)
    for (let i = 0; i < n; i++) {
      if (y === ys[0] && skip.includes(i)) continue;
      const u = n === 1 ? 0 : -half + 1.3 + (i * (2 * half - 2.6)) / (n - 1);
      L.face(r() < 0.3 ? LIT : GLASS, f, side, at + 0.03, u - w / 2, u + w / 2, y, y + h);
    }
}
function porch(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, h: number, roof: number, wood: number, posts: number): void {
  L.box(tint(wood, -0.12), f, x0, x1, -0.3, y, z0, z1);
  const R = L.of(roof);
  R.quad(f(x0 - 0.2, y + h, z1 + 0.25), f(x1 + 0.2, y + h, z1 + 0.25), f(x1 + 0.2, y + h + 0.7, z0), f(x0 - 0.2, y + h + 0.7, z0));
  L.face(wood, f, 0, z1 + 0.05, x0, x1, y + h - 0.28, y + h);
  for (let i = 0; i < posts; i++) {
    const x = x0 + 0.15 + ((x1 - x0 - 0.3) * i) / (posts - 1);
    L.stem(wood, f(x, y, z1 - 0.15), f(x, y + h, z1 - 0.15), 0.12, 0.1, 3);
  }
}
const chimney = (L: Layers, f: Fr, x: number, z: number, y0: number, y1: number, c = BRICK[0], w = 0.45) => L.box(c, f, x - w, x + w, y0, y1, z - 0.35, z + 0.35);

/** One small building, its front to +z. Returns the half width, half depth and middle (z) of what is solid. */
export function house(L: Layers, f: Fr, sort: HouseSort, r: Rng, color?: number): [w: number, d: number, z: number] {
  const roof = pick(r, SHINGLE);
  switch (sort) {
    case 'cabin': {
      const wall = 0x80694e;
      L.box(wall, f, -3.4, 3.4, -0.3, 2.7, -2.6, 2.6, false);
      for (const y of [0.45, 1.05, 1.65, 2.25]) L.face(tint(wall, 0.12), f, 0, 2.63, -3.4, 3.4, y, y + 0.12);
      L.gable(0x77695a, wall, f, -3.4, 3.4, -2.6, 2.6, 2.7, 2.5);
      L.box(P.fieldstone, f, -4.3, -3.4, -0.3, 6.1, -0.7, 0.7);
      L.face(0x4d3c2c, f, 0, 2.66, -0.5, 0.5, 0, 1.9);
      windows(L, f, r, 0, 2.62, 3.4, [1.1], 2, 0.6, 0.7);
      return [4.2, 2.8, 0];
    }
    case 'stone': {
      const wall = tint(P.fieldstone, (r() - 0.5) * 0.06);
      L.box(wall, f, -5, 5, -0.3, 5.8, -3.6, 3.6, false);
      L.gable(roof, wall, f, -5, 5, -3.6, 3.6, 5.8, 3.1);
      for (const s of [-1, 1]) chimney(L, f, s * 4.6, 0, 7.8, 10.1, tint(wall, -0.05));
      for (const s of [0, 2]) windows(L, f, r, s, 3.6, 5, [1.1, 3.7], 5, 0.85, 1.35, [2]);
      L.face(P.white, f, 0, 3.64, -0.75, 0.75, 0, 2.6);
      L.face(P.doorGreen, f, 0, 3.68, -0.5, 0.5, 0, 2.2);
      windows(L, f, r, 1, 5, 3.6, [1.1, 3.7], 2, 0.8, 1.3);
      windows(L, f, r, 3, 5, 3.6, [1.1, 3.7], 2, 0.8, 1.3);
      return [5.1, 3.8, 0];
    }
    case 'frame':
    case 'brick': {
      // three bays, two storeys, the side to the neighbour nearly blind: the plain house of a side street from 1800 to 1880
      const wall = color ?? (sort === 'brick' ? pick(r, BRICK) : pick(r, PAINT));
      const trim = P.white;
      L.box(wall, f, -3.6, 3.6, -0.3, 6.2, -3.6, 4.4, false);
      L.gable(roof, wall, f, -3.6, 3.6, -3.6, 4.4, 6.2, 2.7, sort === 'frame' && r() < 0.5);
      L.box(wall, f, -3.6, 0.8, -0.3, 4.6, -7.6, -3.6, false);
      L.of(roof).quad(f(-3.9, 4.5, -7.9), f(-3.9, 5.6, -3.6), f(1.1, 5.6, -3.6), f(1.1, 4.5, -7.9));
      chimney(L, f, 3.0, -1, 6.4, 9.6);
      windows(L, f, r, 0, 4.4, 3.6, [1.2, 4.1], 3, 0.9, 1.55, [2]);
      L.face(trim, f, 0, 4.44, 1.6, 3.0, 0, 2.7);
      L.face(pick(r, [P.doorGreen, P.doorBlack, P.doorRed]), f, 0, 4.48, 1.85, 2.75, 0.3, 2.3);
      L.box(P.brownstone, f, 1.6, 3.0, -0.3, 0.3, 4.4, 5.3);
      windows(L, f, r, 2, 7.6, 2, [1.2], 1, 0.9, 1.4);
      for (const s of [1, 3]) windows(L, f, r, s, 3.6, 3, [1.2, 4.1], 2, 0.8, 1.4);
      L.box(trim, f, -3.7, 3.7, 5.9, 6.2, 4.4, 4.6);
      return [3.7, 6, -1.6];
    }
    case 'gabled': {
      // the builder's house of 1885 to 1910: a front gable, a cross gable, and a porch across the front
      const wall = color ?? pick(r, PAINT);
      L.box(wall, f, -3.9, 3.9, -0.3, 6.4, -5, 4, false);
      L.gable(roof, tint(wall, -0.08), f, -3.9, 3.9, -5, 4, 6.4, 4.2, true);
      L.gable(roof, tint(wall, -0.08), f, -4.4, 4.4, -2.6, 1.6, 6.4, 3.4, false);
      chimney(L, f, 1.6, -2, 8, 12);
      porch(L, f, -3.9, 3.9, 4, 6.2, 0.6, 2.7, roof, P.white, 4);
      windows(L, f, r, 0, 4, 3.9, [1.2, 4.1], 2, 1.0, 1.6);
      L.face(GLASS, f, 0, 4.06, -0.6, 0.6, 7.4, 8.8);
      L.face(P.doorGreen, f, 0, 4.06, -0.5, 0.5, 0.6, 2.8);
      for (const s of [1, 3]) windows(L, f, r, s, 3.9, 4.4, [1.2, 4.1], 3, 0.9, 1.5);
      windows(L, f, r, 2, 5, 3.9, [1.2, 4.1], 2, 0.9, 1.5);
      return [4, 5.6, 0.4];
    }
    case 'foursquare': {
      const wall = color ?? pick(r, PAINT);
      L.box(wall, f, -4.2, 4.2, -0.3, 6.4, -4.4, 4, false);
      L.hip(roof, f, -4.2, 4.2, -4.4, 4, 6.4, 3, 0.7);
      L.box(wall, f, -1.3, 1.3, 7, 8.5, 1.2, 3.4, false);
      L.hip(roof, f, -1.3, 1.3, 1.0, 3.4, 8.5, 0.8, 0.3);
      L.face(GLASS, f, 0, 3.44, -0.9, 0.9, 7.4, 8.3);
      porch(L, f, -4.2, 4.2, 4, 6.3, 0.6, 2.6, roof, tint(wall, 0.1), 3);
      windows(L, f, r, 0, 4, 4.2, [1.2, 4.1], 2, 1.5, 1.5);
      L.face(P.doorBlack, f, 0, 4.05, -0.5, 0.5, 0.6, 2.8);
      for (const s of [1, 3]) windows(L, f, r, s, 4.2, 4, [1.2, 4.1], 2, 1, 1.5);
      windows(L, f, r, 2, 4.4, 4.2, [1.2, 4.1], 2, 1, 1.5);
      chimney(L, f, -4.4, -0.5, 0, 9.6);
      return [4.4, 5.2, 0.8];
    }
    case 'bungalow': {
      const wall = color ?? pick(r, [0x8c8468, 0xa89a78, 0x9a6a52, 0xc9bd9c, 0x7d8a78]);
      L.box(wall, f, -4.3, 4.3, -0.3, 3.1, -6, 3, false);
      L.gable(roof, tint(wall, 0.06), f, -4.3, 4.3, -6, 5.6, 3.1, 2.5, true, 0.7);
      L.box(0x6b5f55, f, -4.3, 4.3, -0.3, 0.5, 3, 5.6);
      for (const s of [-1, 1]) L.stem(P.fieldstone, f(s * 3.8, 0.5, 5.3), f(s * 3.8, 3, 5.3), 0.42, 0.26, 4);
      L.face(GLASS, f, 0, 5.64, -0.9, 0.9, 3.7, 4.6);
      windows(L, f, r, 0, 3, 4.3, [1.1], 2, 1.7, 1.4);
      L.face(0x5b4030, f, 0, 3.05, -0.5, 0.5, 0.5, 2.6);
      for (const s of [1, 3]) windows(L, f, r, s, 4.3, 4, [1.1], 3, 1, 1.3);
      chimney(L, f, 4.4, -1.5, 0, 6.4, P.fieldstone);
      return [4.5, 6, -0.2];
    }
    case 'cape':
    case 'levitt': {
      const wall = color ?? pick(r, [0xefece2, 0xb7c6cf, 0xdccfa6, 0xb5c4ad, 0xd9b9a6, 0x93a0a5]);
      const long = sort === 'levitt' ? 6 : 4.9;
      const dark = pick(r, [0x59544e, 0x6b4f45, 0x4f5a57]);
      L.box(wall, f, -long, long, -0.2, 2.7, -3.6, 3.6, false);
      L.gable(dark, wall, f, -long, long, -3.6, 3.6, 2.7, sort === 'cape' ? 3 : 1.5);
      chimney(L, f, sort === 'cape' ? 0.4 : -2, -0.4, 3.6, sort === 'cape' ? 6.6 : 5.2);
      windows(L, f, r, 0, 3.6, long, [0.9], sort === 'cape' ? 3 : 2, sort === 'cape' ? 1.1 : 1.9, 1.3, sort === 'cape' ? [1] : []);
      L.face(pick(r, [P.doorRed, P.doorGreen, P.doorBlue]), f, 0, 3.64, -0.5, 0.5, 0, 2.1);
      windows(L, f, r, 2, 3.6, long, [1], 3, 1.1, 1.2);
      for (const s of [1, 3]) windows(L, f, r, s, long, 3.4, [1], 1, 1.1, 1.1);
      if (sort === 'levitt') {
        // the carport under the same roof line
        L.of(dark).quad(f(long, 2.5, 3.4), f(long + 3.3, 2.3, 3.4), f(long + 3.3, 2.3, -2.2), f(long, 2.5, -2.2));
        for (const z of [-2, 3.2]) L.stem(P.white, f(long + 3.1, 0, z), f(long + 3.1, 2.3, z), 0.07, 0.07, 3);
      }
      return [long + 0.2, 3.8, 0];
    }
    case 'ranch': {
      const wall = color ?? pick(r, [0xb07a5f, 0xcdbf9f, 0xa9b0a6, 0xd9d4c4]);
      const dark = pick(r, [0x55504a, 0x6e5346, 0x474d4b]);
      L.box(wall, f, -8.2, 5, -0.2, 2.7, -4, 3.4, false);
      L.hip(dark, f, -8.2, 5, -4, 3.4, 2.7, 1.9, 0.8);
      L.box(tint(wall, 0.05), f, 1.8, 8.2, -0.2, 2.7, -3.2, 4.8, false);
      L.hip(dark, f, 1.8, 8.2, -3.2, 4.8, 2.7, 1.7, 0.7);
      L.face(P.white, f, 0, 4.84, 2.9, 7.3, 0, 2.2);
      windows(L, f, r, 0, 3.4, 3, [0.7], 1, 3.2, 1.6);
      L.face(GLASS, f, 0, 3.44, -7.4, -5.4, 1.1, 2.3);
      L.face(P.doorRed, f, 0, 3.44, -3.6, -2.6, 0, 2.1);
      windows(L, f, r, 2, 4, 7, [0.9], 4, 1.4, 1.3);
      chimney(L, f, -4.8, -0.6, 3.4, 5.6, 0x8d7466, 0.8);
      return [8.4, 4.8, 0.4];
    }
    case 'colonial':
    case 'gray': {
      // the big houses of the last forty years
      const wall = color ?? (sort === 'gray' ? pick(r, [0xe9eae6, 0xf3f2ee, 0x59626a]) : pick(r, [0xd8cdb8, 0xb98c74, 0xcfd2cc, 0xe3dcc8]));
      const dark = sort === 'gray' ? 0x3f4347 : pick(r, [0x5c5650, 0x4d4a49]);
      L.box(wall, f, -7, 3.4, -0.3, 6.2, -5, 3.6, false);
      L.hip(dark, f, -7, 3.4, -5, 3.6, 6.2, 3.4, 0.4);
      L.box(tint(wall, 0.03), f, 1.4, 8, -0.3, 5.6, -4, 5.2, false);
      L.gable(dark, tint(wall, 0.03), f, 1.4, 8, -4, 5.2, 5.6, 3.2, true, 0.3);
      L.box(wall, f, -6, -2.6, -0.3, 6.2, 3.6, 4.6, false);
      L.gable(dark, wall, f, -6, -2.6, 1, 4.6, 6.2, 2.1, true, 0.25);
      L.face(sort === 'gray' ? 0x2f3234 : P.white, f, 0, 5.24, 2.2, 7.2, 0, 2.3);
      windows(L, f, r, 0, 5.2, 3, [3.6], 1, 1, 1);
      L.face(GLASS, f, 0, 5.24, 3.9, 5.5, 3.6, 5);
      L.face(GLASS, f, 0, 4.64, -5.3, -3.3, 0.8, 2.6);
      L.face(GLASS, f, 0, 4.64, -5.1, -3.5, 3.9, 5.3);
      L.face(P.doorBlack, f, 0, 3.64, -1.4, -0.2, 0, 3.1);
      L.face(GLASS, f, 0, 3.64, -1.6, 0, 3.7, 5.3);
      windows(L, f, r, 2, 5, 6, [0.8, 3.8], 4, 1.2, 1.5);
      for (const s of [1, 3]) windows(L, f, r, s, s === 1 ? 8 : 7, 3.5, [1, 3.9], 2, 1, 1.4);
      return [8.2, 5.2, 0];
    }
    case 'double': {
      // two houses under one roof, the company's pattern
      const wall = color ?? pick(r, [0x9a5646, 0xb9a98a, 0xa8adaa, 0x8d4f42]);
      L.box(wall, f, -4.8, 4.8, -0.3, 5.4, -3.6, 3, false);
      L.gable(roof, wall, f, -4.8, 4.8, -3.6, 3, 5.4, 2.5);
      chimney(L, f, 0, -0.3, 7, 9.2);
      porch(L, f, -4.8, 4.8, 3, 4.8, 0.45, 2.2, roof, 0xcfc8b6, 4);
      windows(L, f, r, 0, 3, 4.8, [1, 3.6], 4, 0.85, 1.35, [1, 2]);
      for (const s of [-1, 1]) L.face(0x4f4034, f, 0, 3.05, s * 1.3 - 0.45, s * 1.3 + 0.45, 0.45, 2.4);
      windows(L, f, r, 2, 3.6, 4.8, [1, 3.6], 4, 0.8, 1.3);
      L.box(tint(0x84725c, (r() - 0.5) * 0.1), f, -1.2, 1.2, -0.3, 2.1, -8.6, -7.2);
      return [4.9, 4.2, 0.6];
    }
    case 'stable': {
      const wall = pick(r, [0x8a4b3d, 0x9a8a6e, 0x94604c]);
      L.box(wall, f, -2.8, 2.8, -0.3, 3.9, -2.8, 2.8, false);
      L.gable(roof, wall, f, -2.8, 2.8, -2.8, 2.8, 3.9, 2, true);
      L.face(0x5b4534, f, 0, 2.84, -1.3, 1.3, 0, 2.6);
      L.face(0x4a3a2e, f, 0, 2.84, -0.5, 0.5, 3.3, 4.5);
      return [2.9, 2.9, 0];
    }
    case 'garage': {
      const wall = pick(r, [0xe9e5d8, 0xc3b69a, 0xa9b0a8, 0x9a5646]);
      L.box(wall, f, -1.9, 1.9, -0.2, 2.5, -3, 2.6, false);
      if (r() < 0.5) L.gable(roof, wall, f, -1.9, 1.9, -3, 2.6, 2.5, 1.3, true, 0.2);
      else L.hip(roof, f, -1.9, 1.9, -3, 2.6, 2.5, 1.2, 0.25);
      L.face(pick(r, [0x5d6b5c, 0xf1eee4, 0x6b5140]), f, 0, 2.64, -1.35, 1.35, 0, 2.1);
      return [2, 2.9, -0.2];
    }
    case 'shed': {
      const wall = pick(r, [0x8c7a63, 0x9b8e78, 0xb4b9b0]);
      L.box(wall, f, -1.5, 1.5, -0.3, 2, -1.2, 1.2, false);
      L.gable(roof, wall, f, -1.5, 1.5, -1.2, 1.2, 2, 0.9, false, 0.15);
      L.face(0x5a4a3c, f, 0, 1.24, -0.4, 0.4, 0, 1.7);
      return [1.6, 1.3, 0];
    }
    case 'store': {
      // a low flat-roofed store of the strip, its sign as big as its front
      const wall = color ?? pick(r, [0xc9b99c, 0xb46a50, 0xd9d6cc, 0xa7b2b4]);
      const sign = pick(r, [0xb33a30, 0x2f6a9a, 0xd9a43a, 0x2f7a55, 0xc9622f]);
      L.box(wall, f, -7, 7, -0.3, 4.2, -8, 3, false);
      L.box(0x5b5b58, f, -7, 7, 4.1, 4.15, -8, 3);
      L.face(GLASS, f, 0, 3.04, -6.2, 6.2, 0.4, 2.8);
      L.box(sign, f, -7.1, 7.1, 3.1, 5.1, 2.8, 3.5);
      L.face(P.white, f, 0, 3.54, -3.6, 3.6, 3.7, 4.5);
      L.stem(0x6b6f70, f(-7.4, 0, 10.5), f(-7.4, 7.5, 10.5), 0.14, 0.12, 4);
      L.box(sign, f, -9.2, -5.8, 5.4, 7.6, 10.35, 10.65);
      L.box(0x8d9192, f, 2, 4, 4.15, 5, -5, -3.4);
      return [7.2, 5.6, -2.5];
    }
    case 'shopfront': {
      const wall = color ?? pick(r, [...BRICK, 0xb7a68a, 0x7b4a42]);
      const h = pick(r, [6.8, 7.4, 10.2, 10.6]);
      const floors = h > 9 ? [4.2, 7.3] : [4.2];
      L.box(wall, f, -4, 4, -0.3, h, -10, 9.6, false);
      L.box(0x5a5752, f, -3.8, 3.8, h - 0.5, h - 0.45, -9.8, 9.4);
      L.box(tint(wall, -0.18), f, -4.1, 4.1, h - 0.7, h + 0.25, 9.4, 10.1);
      L.face(GLASS, f, 0, 9.64, -3.5, 1.9, 0.6, 2.9);
      L.face(0x4c4038, f, 0, 9.64, 2.3, 3.4, 0, 2.8);
      L.face(pick(r, [0x2f4f45, 0x7c3a30, 0xd8c9a0, 0x38424c]), f, 0, 9.68, -3.8, 3.8, 3.0, 3.7);
      windows(L, f, r, 0, 9.6, 4, floors, 3, 1, 1.9);
      windows(L, f, r, 2, 10, 4, [1.2, ...floors], 2, 1, 1.5);
      return [4, 9.9, -0.2];
    }
    case 'shack': {
      const wall = pick(r, [0x8f816c, 0x9c8b70, 0x7f7668]);
      L.box(wall, f, -3, 3, -0.3, 2.5, -3.4, 2.4, false);
      L.gable(0x625d55, wall, f, -3, 3, -3.4, 2.4, 2.5, 1.6, true);
      L.face(0x4e4136, f, 0, 2.44, 0.6, 1.5, 0, 2);
      L.face(GLASS, f, 0, 2.44, -1.8, -0.8, 1, 1.9);
      windows(L, f, r, 1, 3, 2.6, [1], 2, 0.8, 0.9);
      chimney(L, f, -1.6, -1, 3, 4.9, BRICK[2], 0.3);
      return [3.1, 3, -0.5];
    }
    case 'trailer': {
      const wall = pick(r, [0xe6e2d5, 0xb9d0cf, 0xd9c79c, 0xcfd5d8]);
      L.box(wall, f, -1.8, 1.8, 0.1, 3, -7.4, 6.6);
      L.box(0x6f6a62, f, -1.7, 1.7, -0.3, 0.4, -7.3, 6.5, false);
      for (const s of [1, 3]) L.face(pick(r, [0x5f8a8a, 0xa8553f, 0x7d8a5a]), f, s, 1.83, -6.6, 7.4, 0.9, 1.3);
      for (const s of [1, 3]) windows(L, f, r, s, 1.8, 6.4, [1.5], 4, 1.1, 0.8);
      L.face(GLASS, f, 0, 6.63, -1.3, 1.3, 1.4, 2.4);
      return [1.9, 7, -0.4];
    }
    case 'barn': {
      const wall = pick(r, [0x8e3f35, 0x9a8f7c, 0x8e3f35]);
      L.box(P.fieldstone, f, -8.4, 8.4, -0.4, 2.6, -6, 5, false);
      L.box(wall, f, -8.4, 8.4, 2.6, 6.8, -6, 6.4, false);
      L.of(0x3c352e).quad(f(-8.4, 2.6, 5), f(8.4, 2.6, 5), f(8.4, 2.6, 6.4), f(-8.4, 2.6, 6.4));
      L.gable(0x6d6c69, wall, f, -8.4, 8.4, -6, 6.4, 6.8, 4.6, false, 0.5);
      for (const x of [-5.5, -1.8, 1.8, 5.5]) L.face(0x3d332b, f, 0, 5.04, x - 0.6, x + 0.6, 0, 2.2);
      for (const x of [-4, 0, 4]) L.face(P.white, f, 0, 6.44, x - 0.45, x + 0.45, 3.8, 5.2);
      L.face(0x5d4a3c, f, 2, 6.04, -2, 2, 2.6, 6.2);
      return [8.6, 6.4, 0.2];
    }
    case 'warehouse':
    case 'box': {
      const [w, d, h] = sort === 'box' ? [26, 17, 8.2] : [20, 13, 7];
      const wall = color ?? pick(r, [0xd6d3c8, 0xc3c8ca, 0xb9a78c]);
      const band = pick(r, [0x2f6a9a, 0xb33a30, 0x2f7a55, 0x4b5a66]);
      L.box(wall, f, -w, w, -0.3, h, -d, d, false);
      L.box(0xa9a9a3, f, -w + 0.3, w - 0.3, h - 0.5, h - 0.45, -d + 0.3, d - 0.3);
      for (const s of [0, 1, 2, 3]) L.face(band, f, s, (s % 2 ? w : d) + 0.04, s % 2 ? -d : -w, s % 2 ? d : w, h - 1.5, h - 0.7);
      if (sort === 'box') {
        L.box(band, f, -6, 6, -0.3, h + 1.8, d, d + 1.6);
        L.face(P.white, f, 0, d + 1.64, -4.4, 4.4, h - 0.9, h + 0.7);
        L.face(P.glass, f, 0, d + 1.66, -4.6, 4.6, 0, 3);
      } else for (let x = -w + 3; x < w - 2; x += 5) L.face(0x8c9397, f, 0, d + 0.05, x, x + 3, 1, 4);
      for (const x of [-w * 0.5, 0, w * 0.5]) L.box(0x8d9192, f, x - 1.4, x + 1.4, h - 0.45, h + 1, -3, -0.6);
      return [w, d + 0.8, 0.4];
    }
    case 'offices': {
      const wall = color ?? pick(r, [0xb9b2a4, 0xa87860, 0xcfcabd]);
      const n = pick(r, [3, 4]);
      const h = n * 3.6 + 0.8;
      L.box(wall, f, -18, 18, -0.3, h, -8, 8, false);
      L.box(0x8e8e88, f, -17.7, 17.7, h - 0.5, h - 0.45, -7.7, 7.7);
      for (let i = 0; i < n; i++) for (const s of [0, 1, 2, 3]) L.face(P.glassDark, f, s, (s % 2 ? 18 : 8) + 0.05, s % 2 ? -8 : -18, s % 2 ? 8 : 18, 1 + i * 3.6, 2.9 + i * 3.6);
      L.box(tint(wall, 0.08), f, -3.4, 3.4, -0.3, h + 0.8, 8, 9.4);
      L.face(P.glassDark, f, 0, 9.45, -2.4, 2.4, 0, h - 1);
      L.box(0x8d9192, f, -5, 3, h - 0.45, h + 1.7, -3, 2);
      return [18.2, 9, 0.5];
    }
    case 'flats': {
      const wall = color ?? pick(r, [0xa8664f, 0xb58a6b]);
      L.box(wall, f, -13.5, 13.5, -0.3, 8.6, -5, 5, false);
      L.gable(0x5f5a54, wall, f, -13.5, 13.5, -5, 5, 8.6, 2.4);
      for (const x of [-6.8, 6.8]) {
        L.box(P.white, f, x - 1.6, x + 1.6, 0, 8.6, 5, 5.5);
        L.face(P.doorGreen, f, 0, 5.54, x - 0.6, x + 0.6, 0, 2.2);
      }
      for (const s of [0, 2]) for (const y of [0.9, 3.7, 6.5]) for (const x of [-11.5, -9.4, -4.2, -2, 2, 4.2, 9.4, 11.5]) L.face(r() < 0.3 ? LIT : GLASS, f, s, 5.03, x - 0.6, x + 0.6, y, y + 1.3);
      return [13.7, 5.3, 0];
    }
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
  for (const s of [-1, 1]) for (const z of [-len * 0.6, len * 0.62]) for (const k of [0]) L.face(0x1d1d1f, (x, y, zz) => f(x + 0, y, zz + k), s > 0 ? 1 : 3, w + 0.02, (s > 0 ? -z : z) - 0.32, (s > 0 ? -z : z) + 0.32, 0, 0.64);
  if (age === 'fifties' || age === 'seventies') {
    L.face(P.aluminium, f, 0, len + 0.03, -w, w, 0.36, 0.52);
    L.face(P.aluminium, f, 2, len + 0.03, -w, w, 0.36, 0.52);
  }
}

/** A farm wagon or a dray with its horses, nose to +z: about 110 triangles. */
export function wagon(L: Layers, f: Fr, r: Rng, cover: boolean): void {
  const body = pick(r, [0x4f6a80, 0x6b5a46, 0x7a4a38]);
  L.box(body, f, -0.75, 0.75, 0.75, 1.35, -2.6, 0.9);
  if (cover) {
    const C = L.of(0xe6dfca);
    const arch: [number, number][] = [[-0.8, 1.3], [-0.85, 2.2], [0, 2.9], [0.85, 2.2], [0.8, 1.3]];
    for (let i = 0; i < 4; i++) C.quad(f(arch[i][0], arch[i][1], -2.9), f(arch[i][0], arch[i][1], 1.1), f(arch[i + 1][0], arch[i + 1][1], 1.1), f(arch[i + 1][0], arch[i + 1][1], -2.9));
  } else L.box(pick(r, [0xb9a46a, 0x8b6b4a, 0x5a5550]), f, -0.65, 0.65, 1.3, 1.9, -2.4, 0.5);
  const W = L.of(0x5d4a38);
  for (const z of [-1.9, 0.4]) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
    const p = (j: number): Vec3 => f(s * 0.86, 0.6 + Math.sin((j / 6) * 6.283) * 0.6, z + Math.cos((j / 6) * 6.283) * 0.6);
    W.tri(f(s * 0.86, 0.6, z), p(k), p(k + 1));
  }
  for (const s of [-0.5, 0.5]) horse(L, (x, y, z) => f(x + s, y, z + 3), r);
}

/** A horse, or a mule on the towpath, its nose to +z: about 50 triangles. */
export function horse(L: Layers, f: Fr, r: Rng): void {
  const c = pick(r, [0x6b4a34, 0x4a3628, 0x8a6a4a, 0x3a2f2a]);
  L.box(c, f, -0.28, 0.28, 0.85, 1.5, -0.85, 0.75);
  const T = L.of(c);
  T.quad(f(-0.14, 1.25, 0.7), f(-0.1, 2.0, 1.25), f(-0.1, 2.15, 1.05), f(-0.14, 1.5, 0.3));
  T.quad(f(0.14, 1.5, 0.3), f(0.1, 2.15, 1.05), f(0.1, 2.0, 1.25), f(0.14, 1.25, 0.7));
  L.box(c, f, -0.12, 0.12, 1.75, 2.1, 1.05, 1.65);
  for (const x of [-0.19, 0.19]) for (const z of [-0.7, 0.6]) L.stem(tint(c, -0.08), f(x, 0, z), f(x, 0.9, z), 0.07, 0.09, 3);
}

