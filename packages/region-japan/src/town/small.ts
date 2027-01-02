import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap models for what fills the town between the plots of the history: trees, walls, and plain houses of each
 * age. Whatever has one colour in a prop is gathered into one piece (`Layers`). A tree is 20 to 46 triangles, a town
 * house 80 to 150, 10 m of garden wall 14.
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
  /** A flat piece of ground. */
  flat(color: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number): void {
    this.of(color).quad(f(x0, y, z1), f(x1, y, z1), f(x1, y, z0), f(x0, y, z0));
  }
  /** A flat face looking to the front (`side` 0), the right (1), the back (2) or the left (3) of a frame. */
  face(color: number, f: Fr, side: number, at: number, u0: number, u1: number, y0: number, y1: number): void {
    const g: Fr = side === 0 ? (u, y) => f(u, y, at) : side === 1 ? (u, y) => f(at, y, -u) : side === 2 ? (u, y) => f(-u, y, -at) : (u, y) => f(-at, y, u);
    this.of(color).quad(g(u0, y0, 0), g(u1, y0, 0), g(u1, y1, 0), g(u0, y1, 0));
  }
  /** A roof with its ridge along x: two slopes with a shadow under the front eave, a ridge cap, and the gables in the wall's colour. */
  gable(roof: number, wall: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, o: { over?: number; side?: number; lines?: number; cap?: number } = {}): void {
    const over = o.over ?? 0.6;
    const side = o.side ?? 0.25;
    const m = (z0 + z1) / 2;
    const drop = (over * rise) / ((z1 - z0) / 2);
    const R = this.of(roof);
    const [a, b] = [x0 - side, x1 + side];
    for (const s of [1, -1]) {
      const g: Fr = s > 0 ? f : (x, yy, z) => f(a + b - x, yy, 2 * m - z);
      const e = s > 0 ? z1 : 2 * m - z0;
      R.quad(g(a, y - drop, e + over), g(b, y - drop, e + over), g(b, y + rise, m), g(a, y + rise, m));
      // the edge of the eave, and its underside
      const D = this.of(tint(roof, -0.09));
      D.quad(g(a, y - drop - 0.14, e + over), g(b, y - drop - 0.14, e + over), g(b, y - drop, e + over), g(a, y - drop, e + over));
      if (s > 0) D.quad(g(a, y - 0.1, e), g(b, y - 0.1, e), g(b, y - drop - 0.14, e + over), g(a, y - drop - 0.14, e + over));
      // rows of tiles
      const n = o.lines ? Math.round((b - a) / o.lines) : 0;
      const T = this.of(tint(roof, 0.05));
      for (let i = 1; i < n; i++) {
        const x = a + ((b - a) * i) / n;
        T.quad(g(x - 0.05, y - drop + 0.03, e + over), g(x + 0.05, y - drop + 0.03, e + over), g(x + 0.05, y + rise + 0.03, m), g(x - 0.05, y + rise + 0.03, m));
      }
    }
    this.box(o.cap ?? tint(roof, -0.05), f, a, b, y + rise - 0.05, y + rise + 0.26, m - 0.16, m + 0.16);
    const W = this.of(wall);
    W.tri(f(x1, y - 0.1, z1), f(x1, y - 0.1, z0), f(x1, y + rise - 0.06, m));
    W.tri(f(x0, y - 0.1, z0), f(x0, y - 0.1, z1), f(x0, y + rise - 0.06, m));
  }
  /** A pent roof along a front: from the wall at height y1 down to y0, `out` metres out. */
  pent(roof: number, f: Fr, x0: number, x1: number, z: number, y1: number, y0: number, out: number): void {
    const R = this.of(roof);
    R.quad(f(x0, y0, z + out), f(x1, y0, z + out), f(x1, y1, z), f(x0, y1, z));
    const D = this.of(tint(roof, -0.09));
    D.quad(f(x0, y0 - 0.12, z + out), f(x1, y0 - 0.12, z + out), f(x1, y0, z + out), f(x0, y0, z + out));
    D.quad(f(x0, y1 - 0.25, z), f(x1, y1 - 0.25, z), f(x1, y0 - 0.12, z + out), f(x0, y0 - 0.12, z + out));
    D.tri(f(x1, y0 - 0.1, z + out), f(x1, y0 - 0.1, z), f(x1, y1, z));
    D.tri(f(x0, y0 - 0.1, z), f(x0, y0 - 0.1, z + out), f(x0, y1, z));
  }
  /** An upright tapering prism of n sides without ends. */
  stem(color: number, a: Vec3, b: Vec3, r0: number, r1: number, n = 4): void {
    const T = this.of(color);
    const c = (p: Vec3, r: number, k: number): Vec3 => [p[0] + Math.sin((k / n) * Math.PI * 2) * r, p[1], p[2] + Math.cos((k / n) * Math.PI * 2) * r];
    for (let k = 0; k < n; k++) T.quad(c(a, r0, k), c(a, r0, k + 1), c(b, r1, k + 1), c(b, r1, k));
  }
  /** A bar between two points: 2 triangles, upright. */
  wire(color: number, a: Vec3, b: Vec3, t = 0.02): void {
    this.of(color).quad([a[0], a[1] - t, a[2]], [b[0], b[1] - t, b[2]], [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]);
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

const LEAF = [0x5f8a4a, 0x6a9450, 0x567f45, 0x739a56];
const OAK = [0x4f7843, 0x587f48, 0x48703f];
const PINE = [0x4a6f47, 0x527850, 0x436642];
const CEDAR = [0x3f6241, 0x466a47, 0x395a3c];
const BLOOM = [0xf2c9d2, 0xf6d9de, 0xeebcc8];
const BARK = 0x5d4d3e;
const PINE_BARK = 0x74543f;

/** A ball of leaves: 20 triangles, its corners pushed about. */
function ball(T: Bag, r: Rng, x: number, y: number, z: number, rx: number, ry: number, n = 5): void {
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

/** The tops of a wood seen from far off: 20 triangles. */
export const canopy = (L: Layers, r: Rng, x: number, y: number, z: number, w: number, h: number, colors: readonly number[] = OAK): void => ball(L.of(pick(r, colors)), r, x, y + h * 0.3, z, w, h);
export const TONES = { broad: OAK, leaf: LEAF, pine: PINE, cedar: CEDAR };

/** leaf, oak: one crown on a bole (26); big: two (46); pine: a leaning bole and three flat pads (36); cedar: two cones (18); cherry, willow, bush (20), bamboo: a clump of leaning stems with feathered tops (24). */
export type TreeSort = 'leaf' | 'oak' | 'big' | 'pine' | 'cedar' | 'cherry' | 'willow' | 'bush' | 'bamboo';
export function tree(L: Layers, r: Rng, sort: TreeSort, x: number, y: number, z: number, h: number, color?: number): void {
  const c = color ?? pick(r, sort === 'cedar' ? CEDAR : sort === 'pine' ? PINE : sort === 'cherry' ? BLOOM : sort === 'oak' ? OAK : LEAF);
  const T = L.of(c);
  if (sort === 'bush') return ball(T, r, x, y + h * 0.4, z, h * 0.62, h * 0.55);
  if (sort === 'cedar') {
    const a = r() * 6;
    L.stem(BARK, [x, y - 0.3, z], [x, y + h * 0.25, z], h * 0.028, h * 0.02, 3);
    for (const [y0, y1, w] of [[0.16, 0.74, 0.17], [0.46, 1, 0.12]]) {
      const p = (k: number): Vec3 => [x + Math.sin(a + k * 1.0472) * w * h, y + y0 * h, z + Math.cos(a + k * 1.0472) * w * h];
      for (let k = 0; k < 6; k++) T.tri(p(k), p(k + 1), [x, y + y1 * h, z]);
    }
    return;
  }
  if (sort === 'pine') {
    const a = r() * 6.28;
    const lean = h * between(r, 0.05, 0.16);
    const top: Vec3 = [x + Math.sin(a) * lean, y + h * 0.86, z + Math.cos(a) * lean];
    L.stem(PINE_BARK, [x, y - 0.3, z], top, h * 0.03, h * 0.014, 3);
    // (a flat pad: a low dome over six corners)
    const pad = (px: number, py: number, pz: number, w: number) => {
      const q = Array.from({ length: 5 }, (_, k): Vec3 => [px + Math.sin(a + k * 1.257) * w * (0.8 + r() * 0.4), py, pz + Math.cos(a + k * 1.257) * w * (0.8 + r() * 0.4)]);
      for (let k = 0; k < 5; k++) {
        T.tri(q[k], q[(k + 1) % 5], [px, py + w * 0.5, pz]);
        T.tri(q[(k + 1) % 5], q[k], [px, py - w * 0.08, pz]);
      }
    };
    pad(top[0], top[1] - h * 0.02, top[2], h * 0.24);
    for (const [k, w, u] of [[1.9, 0.21, 0.66], [4.3, 0.2, 0.55]]) {
      const b = a + k + r() * 0.7;
      pad(x + Math.sin(a) * lean * u + Math.sin(b) * h * 0.17, y + h * u, z + Math.cos(a) * lean * u + Math.cos(b) * h * 0.17, h * w);
    }
    return;
  }
  if (sort === 'bamboo') {
    const n = 4;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.28 + r();
      const [dx, dz] = [Math.sin(a), Math.cos(a)];
      const [bx, bz] = [x + dx * 0.7, z + dz * 0.7];
      const H = h * between(r, 0.8, 1.05);
      const w = h * 0.13;
      const [tx, tz] = [bx + dx * H * 0.22, bz + dz * H * 0.22];
      L.of(0x8a9a52).tri([bx - 0.07, y, bz], [bx + 0.07, y, bz], [bx + dx * 0.3, y + H * 0.6, bz + dz * 0.3]);
      const mid: Vec3 = [bx + dx * H * 0.05, y + H * 0.62, bz + dz * H * 0.05];
      const base: Vec3 = [bx, y + H * 0.3, bz];
      const tip: Vec3 = [tx, y + H * 0.94, tz];
      for (const s of [-1, 1]) {
        T.tri(base, [mid[0] - dz * w * s, mid[1], mid[2] + dx * w * s], tip);
        T.tri(base, [mid[0] + dx * w * s, mid[1] + 0.2, mid[2] + dz * w * s], tip);
      }
    }
    return;
  }
  const lean = (r() - 0.5) * h * 0.05;
  const low = sort === 'cherry' || sort === 'willow';
  L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * (low ? 0.42 : 0.52), z], h * 0.03, h * 0.02, 3);
  if (sort === 'big') {
    ball(T, r, x + lean, y + h * 0.66, z, h * 0.32, h * 0.34);
    const a = r() * 6.28;
    ball(T, r, x + Math.sin(a) * h * 0.18, y + h * 0.5, z + Math.cos(a) * h * 0.18, h * 0.23, h * 0.2);
    return;
  }
  ball(T, r, x + lean, y + h * 0.66, z, h * (low ? 0.44 : 0.3), h * (sort === 'willow' ? 0.44 : low ? 0.32 : 0.36));
}

export { P };
