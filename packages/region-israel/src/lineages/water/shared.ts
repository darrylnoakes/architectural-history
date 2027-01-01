import * as THREE from 'three';
import { P, mix, type Builder } from '@ah/kit';

/*
 * Local helpers for Spring, Cistern and Water Tower.
 *
 * The ground can only slope, so whatever is dug here is dug about 2 m wider than it is, and a raised floor
 * with a hole in it (`slab`) covers the strip behind the wall. Water in the two dug stages stands at y = -1.2.
 */

export type V = [number, number, number];
export type V2 = [number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
const TAU = Math.PI * 2;
export const WATER = -1.2;
export const J = { jitter: false as const };
type Look = { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean };

/** A fixed ragged number between 0 and 1. */
export const hash = (i: number, j = 0): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 9.1) * 43758.5453;
  return v - Math.floor(v);
};

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): void { this.p.push(...a, ...b, ...c); }
  quad(a: V, b: V, c: V, d: V): void { this.tri(a, b, c); this.tri(a, c, d); }
  /** A box without its underside, turned by `r` about its own middle. */
  box([x, y, z, w, h, d]: Bx, r = 0): void {
    const c = Math.cos(r), s = Math.sin(r), y1 = y + h, X = w / 2, Z = d / 2;
    const f = (u: number, k: number, v: number): V => [x + c * u + s * v, k, z - s * u + c * v];
    this.quad(f(-X, y1, Z), f(X, y1, Z), f(X, y1, -Z), f(-X, y1, -Z));
    this.quad(f(-X, y, Z), f(X, y, Z), f(X, y1, Z), f(-X, y1, Z));
    this.quad(f(X, y, -Z), f(-X, y, -Z), f(-X, y1, -Z), f(X, y1, -Z));
    this.quad(f(X, y, Z), f(X, y, -Z), f(X, y1, -Z), f(X, y1, Z));
    this.quad(f(-X, y, -Z), f(-X, y, Z), f(-X, y1, Z), f(-X, y1, -Z));
  }
  /** A flat shape at height y with holes in it, as [x, z] outlines. */
  sheet(line: V2[], y: number, holes: V2[][] = []): void {
    const v = (l: V2[]) => l.map(([a, c]) => new THREE.Vector2(a, c)), all = [line, ...holes].flat();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v(line), holes.map(v))) this.tri([all[i][0], y, all[i][1]], [all[j][0], y, all[j][1]], [all[k][0], y, all[k][1]]);
  }
  /** Upright walls round an outline from y0 to y1, leaving out the edges in `skip` (edge i runs from point i to the next). */
  walls(line: V2[], y0: number, y1: number, skip: number[] = []): void {
    line.forEach(([x, z], i) => {
      if (skip.includes(i)) return;
      const [X, Z] = line[(i + 1) % line.length];
      this.quad([x, y0, z], [X, y0, Z], [X, y1, Z], [x, y1, z]);
    });
  }
  put(b: Builder, color: number, o?: Look): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o: Look = J): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}

export const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** A flat sheet of water. */
export function pool(b: Builder, line: V2[], y: number, color: number = mix(P.water, P.cisternPlaster, 0.25)): void {
  const T = new Bag();
  T.sheet(line, y);
  T.put(b, color, { mat: 'glass', jitter: false });
}

/** A thin layer of earth, paving or crop on the ground, its top at y. */
export function patch(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number): void {
  boxes(b, [[(x0 + x1) / 2, -0.05, (z0 + z1) / 2, x1 - x0, y + 0.05, z1 - z0]], color);
}

/** A stone or clay jar with a neck, about 2 r high. */
export function jar(b: Builder, r: number, at: V, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[r * 0.3, 0], [r, r * 0.9], [r * 0.85, r * 1.5], [r * 0.36, r * 1.85], [r * 0.5, r * 2.1]], color, { at, segs: 7, jitter: false });
  });
}

/** A trough: a block hollowed out and full of water. `along` is its long direction. */
export function trough(b: Builder, len: number, at: V, color: number, along: 'x' | 'z' = 'x', h = 0.5, w = 0.8, water = true): void {
  const [x, y, z] = at, t = 0.13, X = along === 'x' ? len : w, Z = along === 'x' ? w : len;
  boxes(b, [[x, y, z + (Z - t) / 2, X, h, t], [x, y, z - (Z - t) / 2, X, h, t], [x + (X - t) / 2, y, z, t, h, Z - 2 * t], [x - (X - t) / 2, y, z, t, h, Z - 2 * t], [x, y, z, X - 2 * t, h * 0.3, Z - 2 * t]], color);
  if (water) pool(b, rect(x - X / 2 + t, x + X / 2 - t, z - Z / 2 + t, z + Z / 2 - t), y + h * 0.76);
}

/** A pointed arch from (-a, 0) over (0, rise) to (a, 0), 2 n + 1 points. `rise` is at least `a`: equal to it, the arch is round. */
export function arc(a: number, rise: number, n: number): V2[] {
  const R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a);
  const right = Array.from({ length: n + 1 }, (_, i): V2 => [a - R + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)]);
  return [...right.map(([x, y]): V2 => [-x, y]), ...right.slice(0, -1).reverse()];
}

/** Reeds and rushes at a wet place: blades of 1 to 2 m. */
export function reeds(b: Builder, x: number, z: number, n: number, y = 0, h = 1.4, spread = 0.9): void {
  return b.lasting(() => {
    const T = new Bag();
    for (let i = 0; i < n; i++) {
      const a = hash(i, x) * TAU, r = Math.sqrt(hash(z, i)) * spread, k = h * (0.7 + 0.6 * hash(i, z)), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, l = (hash(i, 5) - 0.5) * 0.5;
      T.tri([px - 0.06, y, pz], [px + 0.06, y, pz], [px + l, y + k, pz + 0.1]);
      T.tri([px, y, pz - 0.06], [px, y, pz + 0.06], [px + l * 0.6, y + k * 0.9, pz - 0.12]);
    }
    T.put(b, P.papyrusGreen, J);
  });
}

/** A fence of posts and `rails` thin bars along a line of points. */
export function fence(b: Builder, pts: readonly V2[], h: number, color: number, o: { y?: number; step?: number; rails?: number; post?: number; bar?: number } = {}): void {
  const T = new Bag(), y = o.y ?? 0, r = o.rails ?? 2, pw = o.post ?? 0.07, bw = o.bar ?? 0.035;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [cx, cz] = pts[i + 1], len = Math.hypot(cx - ax, cz - az), n = Math.max(1, Math.round(len / (o.step ?? 2))), rot = -Math.atan2(cz - az, cx - ax);
    for (let k = i ? 1 : 0; k <= n; k++) T.box([ax + ((cx - ax) * k) / n, y, az + ((cz - az) * k) / n, pw, h, pw]);
    for (let k = 1; k <= r; k++) T.box([(ax + cx) / 2, y + (h * k) / r - bw, (az + cz) / 2, len, bw, bw], rot);
  }
  T.put(b, color, J);
}

/** A light steel fence, cheap enough for a long line: three-sided posts and flat wires seen from both sides. */
export function wireFence(b: Builder, pts: readonly V2[], h: number, color: number, step = 7): void {
  const T = new Bag(), r = 0.05;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [cx, cz] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(cx - ax, cz - az) / step));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const x = ax + ((cx - ax) * k) / n, z = az + ((cz - az) * k) / n;
      T.walls([[x, z + r * 1.4], [x + r * 1.2, z - r * 0.7], [x - r * 1.2, z - r * 0.7]], 0, h);
    }
    for (const y of [h * 0.5, h - 0.05]) {
      T.quad([ax, y, az], [cx, y, cz], [cx, y + 0.04, cz], [ax, y + 0.04, az]);
      T.quad([cx, y, cz], [ax, y, az], [ax, y + 0.04, az], [cx, y + 0.04, cz]);
    }
  }
  T.put(b, color, J);
}

/** A small oil lamp or torch flame with its pool of light. */
export function flame(b: Builder, at: V, r = 2.4, floor = 0): void {
  return b.loose(() => {
    b.sphere(0.08, P.windowLit, { at, segs: 5, jitter: false });
    b.light([at[0], floor, at[2]], r, 0xffa850);
  });
}
