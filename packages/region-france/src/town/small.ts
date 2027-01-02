import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';
import { along, lengthOf } from './lines';
import type { P2 } from './plan';

/*
 * Small cheap things for the streets, the yards, the line and the fields. Everything of one colour in a prop is gathered
 * into one piece by `Layers`.
 */

/** A local frame: x to the right, z outward, turned about the vertical. */
export type Fr = (x: number, y: number, z: number) => Vec3;
export const frame = (x0: number, y0: number, z0: number, rotY = 0, s = 1): Fr => {
  const [c, n] = [Math.cos(rotY) * s, Math.sin(rotY) * s];
  return (x, y, z) => [x0 + c * x + n * z, y0 + y * s, z0 - n * x + c * z];
};
export const rng = (seed: number) => mulberry32(seed);
export type Lie = (x: number, z: number) => number;

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  /** A box in a frame, without its underside: 10 triangles. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A panel on a face that looks to +z (or to -z with `back`). */
  pane(f: Fr, x0: number, x1: number, y0: number, y1: number, z: number, back = false): void {
    if (back) this.quad(f(x1, y0, z), f(x0, y0, z), f(x0, y1, z), f(x1, y1, z));
    else this.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
  }
  add(b: Builder, color: number, o?: { glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.of(color).box(f, x0, x1, y0, y1, z0, z1);
  }
  /** A round heap: rings of [radius, height], its top a point if the last radius is 0. */
  heap(color: number, f: Fr, x: number, z: number, rings: [number, number][], n = 7, squash = 1): void {
    const T = this.of(color);
    const p = (r: number, y: number, i: number): Vec3 => {
      const a = (i / n) * Math.PI * 2;
      return f(x + Math.cos(a) * r, y, z - Math.sin(a) * r * squash);
    };
    for (let k = 0; k + 1 < rings.length; k++)
      for (let i = 0; i < n; i++) {
        const [[r0, y0], [r1, y1]] = [rings[k], rings[k + 1]];
        if (r1 === 0) T.tri(p(r0, y0, i), p(r0, y0, i + 1), f(x, y1, z));
        else if (r0 === 0) T.tri(f(x, y0, z), p(r1, y1, i + 1), p(r1, y1, i));
        else T.quad(p(r0, y0, i), p(r0, y0, i + 1), p(r1, y1, i + 1), p(r1, y1, i));
      }
  }
  /** A bar from one point to another, `w` broad and `h` deep, its top on the line between them. */
  beam(color: number, a: Vec3, c: Vec3, w: number, h: number): void {
    const [dx, dy, dz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const len = Math.hypot(dx, dz) || 1;
    const [nx, nz] = [(-dz / len) * (w / 2), (dx / len) * (w / 2)];
    const T = this.of(color);
    const p = (q: Vec3, s: number, y: number): Vec3 => [q[0] + nx * s, q[1] + y, q[2] + nz * s];
    T.quad(p(a, -1, 0), p(a, 1, 0), p(c, 1, 0), p(c, -1, 0));
    T.quad(p(a, 1, 0), p(a, 1, -h), p(c, 1, -h), p(c, 1, 0));
    T.quad(p(a, -1, -h), p(a, -1, 0), p(c, -1, 0), p(c, -1, -h));
    T.quad(p(a, -1, -h), p(a, 1, -h), p(a, 1, 0), p(a, -1, 0));
    T.quad(p(c, 1, -h), p(c, -1, -h), p(c, -1, 0), p(c, 1, 0));
    void dy;
  }
  /**
   * A strip along a line between two offsets from it (positive to the right), lying `y` above `lie`, with a side this
   * deep along each edge. The corners are mitred.
   */
  strip(color: number, pts: P2[], a: number, c: number, lie: Lie, y: number, deep = 0): void {
    const T = this.of(color);
    const n = pts.map((p, i) => {
      const [q, r] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const len = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      return [-(r[1] - q[1]) / len, (r[0] - q[0]) / len];
    });
    const at = (i: number, d: number, k = 0): Vec3 => {
      const [x, z] = [pts[i][0] + n[i][0] * d, pts[i][1] + n[i][1] * d];
      return [x, lie(x, z) + y - k, z];
    };
    for (let i = 0; i + 1 < pts.length; i++) {
      T.quad(at(i, c), at(i + 1, c), at(i + 1, a), at(i, a));
      if (!deep) continue;
      T.quad(at(i, c, deep), at(i + 1, c, deep), at(i + 1, c), at(i, c));
      T.quad(at(i, a), at(i + 1, a), at(i + 1, a, deep), at(i, a, deep));
    }
  }
  add(b: Builder): void {
    for (const [color, t] of this.bags) t.add(b, color);
  }
}
/** A line cut so that no piece is longer than `step`: for what has to follow the ground. */
export function fine(pts: P2[], step: number): P2[] {
  const len = lengthOf(pts);
  const n = Math.max(1, Math.ceil(len / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = along(pts, (len * i) / n);
    return [p.x, p.z] as P2;
  });
}

// ------------------------------------------------------------------ carts, carriages, cars

const WOOD = P.oakDark;
/** A horse, nose toward local +Z: thirty triangles. */
export function horse(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.28, 0.28, 0.85, 1.5, -0.95, 0.75);
  L.box(tint(color, -0.02), f, -0.15, 0.15, 1.3, 2.15, 0.65, 1.15);
  for (const z of [-0.8, 0.6]) L.box(tint(color, -0.05), f, -0.25, 0.25, 0, 0.9, z - 0.1, z + 0.1);
}
/** A cart on two wheels with its horse or ox, the load any colour. */
export function cart(L: Layers, f: Fr, load: number | null, beast: number | null = 0x6b4a33): void {
  L.box(WOOD, f, -0.7, 0.7, 0.75, 0.88, -1.5, 1.2);
  for (const x of [-0.82, 0.82]) L.heap(tint(WOOD, 0.03), (u, v, w) => f(x + (v - 0.1), 0.72 + u, -0.2 + w), 0, 0, [[0.7, 0], [0.7, 0.1], [0, 0.1]], 8);
  for (const x of [-0.5, 0.5]) L.box(WOOD, f, x - 0.04, x + 0.04, 0.8, 0.9, 1.2, 3.2);
  if (load !== null) L.box(load, f, -0.62, 0.62, 0.88, 1.6, -1.4, 1);
  if (beast !== null) horse(L, (x, y, z) => f(x, y, z + 2.6), beast);
}
/** A covered carriage or a diligence. */
export function coach(L: Layers, f: Fr, color: number, long = 2.4): void {
  L.box(color, f, -0.8, 0.8, 0.85, 2.3, -long / 2, long / 2);
  L.box(P.black, f, -0.85, 0.85, 2.3, 2.42, -long / 2 - 0.1, long / 2 + 0.1);
  L.box(P.windowDark, f, -0.82, 0.82, 1.5, 2.05, -long / 4, long / 4);
  for (const [z, r] of [[-long / 2, 0.68], [long / 2 + 0.5, 0.5]]) for (const x of [-0.85, 0.85]) L.box(WOOD, f, x - 0.05, x + 0.05, 0.05, r * 2, z - r, z + r);
  L.box(WOOD, f, -0.5, 0.5, 0.9, 1.5, long / 2, long / 2 + 0.7);
  for (const x of [-0.5, 0.5]) horse(L, (u, y, z) => f(x + u, y, z + long / 2 + 2.4), x < 0 ? 0x6b4a33 : 0x8a7a66);
}
/** A car of some sixty triangles for the streets, nose toward local +Z. */
export function lowCar(L: Layers, f: Fr, color: number, age: 'brass' | 'twenties' | 'fifties' | 'eighties' | 'now'): void {
  if (age === 'brass') {
    // open, high off the ground, on four thin wheels, with a brass radiator and the hood folded behind
    L.box(P.black, f, -0.5, 0.5, 0.5, 0.68, -1.5, 1.55);
    L.box(color, f, -0.66, 0.66, 0.68, 1.2, -1.45, -0.2);
    L.box(color, f, -0.4, 0.4, 0.68, 1.15, 0.55, 1.45);
    L.box(0xb08a3c, f, -0.42, 0.42, 0.62, 1.2, 1.45, 1.55);
    L.box(0x3a2a20, f, -0.58, 0.58, 1.2, 1.55, -1.5, -1.2);
    L.box(0x3a2a20, f, -0.58, 0.58, 1, 1.35, -0.45, -0.25);
    for (const z of [-1.1, 1.2]) for (const s of [-0.68, 0.68]) L.heap(0x4a4038, (x, y, w) => f(s + y, x + 0.42, z + w), 0, 0, [[0.42, -0.04], [0.42, 0.04], [0, 0.05]], 8);
    return;
  }
  if (age === 'twenties') {
    L.box(P.black, f, -0.8, 0.8, 0.35, 0.62, -1.7, 1.75);
    L.box(color, f, -0.68, 0.68, 0.55, 1.15, -1.6, 0.35);
    L.box(color, f, -0.42, 0.42, 0.6, 1.1, 0.35, 1.6);
    L.box(P.windowDark, f, -0.64, 0.64, 1.15, 1.62, -1.5, 0.3);
    L.box(P.black, f, -0.7, 0.7, 1.62, 1.72, -1.6, 0.4);
  } else {
    const [w, l, h, t] = age === 'fifties' ? [0.74, 1.9, 0.82, 1.42] : age === 'eighties' ? [0.8, 1.95, 0.82, 1.36] : [0.88, 2.05, 0.95, 1.52];
    L.box(color, f, -w, w, 0.28, h, -l, l);
    L.box(P.windowDark, f, -w + 0.1, w - 0.1, h, t - 0.06, -l * 0.8, l * 0.36);
    L.box(color, f, -w + 0.16, w - 0.16, t - 0.06, t + 0.02, -l * 0.66, l * 0.18);
  }
  for (const z of [-1.2, 1.25]) L.box(P.black, f, -0.84, 0.84, 0, 0.58, z - 0.3, z + 0.3);
}
/** A van or a small lorry. */
export function van(L: Layers, f: Fr, cab: number, load: number): void {
  L.box(cab, f, -0.95, 0.95, 0.4, 2.1, 1.1, 2.7);
  L.box(P.windowDark, f, -0.85, 0.85, 1.25, 1.9, 2.7, 2.73);
  L.box(load, f, -1, 1, 0.6, 2.5, -2.6, 1.05);
  for (const z of [-1.7, 1.8]) L.box(P.black, f, -0.98, 0.98, 0, 0.7, z - 0.36, z + 0.36);
}
export const PAINT = {
  twenties: [0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a],
  fifties: [0xd9d4c6, 0x8fa9b8, 0xe6dcc0, 0x7b8a80, 0x5f666b, 0x34495e],
  eighties: [0xd8d4c8, 0xa33a34, 0x3f6f9c, 0xc9b36a, 0x7b8086, 0xefece4, 0x5d7a52],
  now: [0xc9ced2, 0xf0efea, 0x30343a, 0x4a5058, 0x9a2f2a, 0x7b8086],
};
export const TREE = mix(P.leaf, P.leafDark, 0.4);
/** People standing about: a coat and a head, twenty triangles each. */
export function folk(L: Layers, f: Fr, r: () => number, year: number): void {
  const old = year < 1920;
  const coat = old ? [0x6b5138, 0x7d6a4a, 0x8a3f33, 0x4f5f6f, 0xcfc3a5][Math.floor(r() * 5)] : [0x2f3a48, 0x6a6f74, 0x8a3f33, 0xcfc8b8, 0x3f5a48][Math.floor(r() * 5)];
  L.box(coat, f, -0.2, 0.2, old ? 0.05 : 0.7, 1.42, -0.13, 0.13);
  if (!old) L.box(0x2c3138, f, -0.15, 0.15, 0, 0.72, -0.1, 0.1);
  L.box(0xd9b08c, f, -0.1, 0.1, 1.42, 1.7, -0.1, 0.1);
}
