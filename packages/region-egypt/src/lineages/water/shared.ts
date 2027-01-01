import * as THREE from 'three';
import { P, cow, mix, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for Dike, Well and Waterworks.
 *
 * `basin-dike`, `shaduf-garden` and `saqiya` share a plot: the same canal runs along the back of all three
 * (`canal`), so its bed and water stay put while the machine beside it changes. Ground water and canal
 * stand at y = -1.2. The ground can only slope, so a walled hole is dug about 2 m wider than its
 * masonry, and a floor with a hole in it (`floor`) covers the strip behind the wall.
 */

export type V = [number, number, number];
export type XZ = [number, number];
/** x0, x1, z0, z1. */
export type Rect = [number, number, number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
export type Frame = (x: number, y: number, z: number) => V;
const SAME: Frame = (x, y, z) => [x, y, z];
const TAU = Math.PI * 2;
export const WATER = -1.2;

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): void { this.p.push(...a, ...b, ...c); }
  quad(a: V, b: V, c: V, d: V): void { this.tri(a, b, c); this.tri(a, c, d); }
  /** A box without its underside. */
  box([x, y, z, w, h, d]: Bx, f: Frame = SAME): void {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
    this.quad(f(x0, y, z1), f(x1, y, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y, z0), f(x0, y, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y, z1), f(x1, y, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y, z0), f(x0, y, z1), f(x0, y1, z1), f(x0, y1, z0));
  }
  put(b: Builder, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

type Look = { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean };
/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: Look): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}

/** A steady pseudo-random figure 0..1 for a place, the same in every stage. */
export const hash = (x: number, z: number): number => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

/** A thin sheet of soil, crop or paving lying on the ground, its top at y. */
export function patch(b: Builder, [x0, x1, z0, z1]: Rect, y: number, color: number): void {
  boxes(b, [[(x0 + x1) / 2, -0.05, (z0 + z1) / 2, x1 - x0, y + 0.05, z1 - z0]], color, { jitter: false });
}

/** A level floor `t` thick, its top at `y`, with rectangular and round ([x, z, r]) holes in it. */
export function floor(b: Builder, [x0, x1, z0, z1]: Rect, y: number, t: number, color: number, rects: readonly Rect[] = [], rounds: readonly V[] = []): void {
  const holes: XZ[][] = rects.map(([a, c, d, e]) => [[a, -d], [c, -d], [c, -e], [a, -e]]);
  for (const [x, z, r] of rounds) holes.push(Array.from({ length: 12 }, (_, i) => [x + Math.sin((i / 12) * TAU) * r, -z + Math.cos((i / 12) * TAU) * r] as XZ));
  b.extrude([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]], t, color, { at: [0, y - t / 2, 0], rot: [-Math.PI / 2, 0, 0], holes, jitter: false });
}

export function digRect(b: Builder, [x0, x1, z0, z1]: Rect, depth: number, o?: { slope?: number; color?: number }): void {
  b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], depth, { slope: o?.slope ?? 1.5, color: o?.color ?? P.floodSilt });
}

/** A sheet of water, its surface at `y`. */
export function sheet(b: Builder, [x0, x1, z0, z1]: Rect, y: number, color: number = P.nileWater): void {
  const T = new Bag();
  T.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  T.put(b, color, { mat: 'glass', jitter: false });
}

/** The four inner faces of a rectangular shaft, from y0 up to y1. */
export function shaft(b: Builder, [x0, x1, z0, z1]: Rect, y0: number, y1: number, color: number, skip = ''): void {
  const T = new Bag();
  if (!skip.includes('n')) T.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]);
  if (!skip.includes('s')) T.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]);
  T.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]);
  T.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]);
  T.put(b, color, { jitter: false });
}

/** Points along a line of corners, no more than `step` apart, with the direction square to it at each. */
function stations(pts: readonly XZ[], step: number): { p: XZ; n: XZ }[] {
  const q: XZ[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, c] = [pts[i], pts[i + 1]], k = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / step));
    for (let j = 0; j < k; j++) q.push([a[0] + ((c[0] - a[0]) * j) / k, a[1] + ((c[1] - a[1]) * j) / k]);
  }
  q.push(pts[pts.length - 1]);
  return q.map((p, i) => {
    const dir = (u: XZ, v: XZ): XZ => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; };
    const d0 = dir(q[Math.max(0, i - 1)], q[Math.max(1, i)]), d1 = dir(q[Math.min(q.length - 2, i)], q[Math.min(q.length - 1, i + 1)]);
    const mx = d0[0] + d1[0], mz = d0[1] + d1[1], l = Math.hypot(mx, mz) || 1, k = 1 / Math.max(0.6, (mx * d0[0] + mz * d0[1]) / l);
    return { p, n: [(-mz / l) * k, (mx / l) * k] };
  });
}

/** An earth bank along a line: `foot` and `top` its widths, h its height, soft and uneven. `path` lays a trodden strip along the crest. */
export function bank(b: Builder, pts: readonly XZ[], foot: number, top: number, h: number, color: number, o?: { rough?: number; path?: number; cap?: number; step?: number }): void {
  const S = stations(pts, o?.step ?? 2.2), T = new Bag(), W = new Bag(), r = o?.rough ?? 0.12, cap = o?.cap ?? foot * 0.2;
  const rows = S.map(({ p, n }, i) => {
    const k = (s: number) => 1 + (hash(p[0] + s * 3.1, p[1]) - 0.5) * 2 * r;
    const y = h * (1 + (hash(p[1], p[0]) - 0.5) * r * 0.7);
    // the crest stops a little short of the foot at each end
    const e = i === 0 ? 1 : i === S.length - 1 ? -1 : 0, c: XZ = [p[0] + e * n[1] * cap, p[1] - e * n[0] * cap];
    const at = (u: number, yy: number, o2: XZ = p): V => [o2[0] + n[0] * u, yy, o2[1] + n[1] * u];
    return { a: at((-foot / 2) * k(1), -0.06), b: at((-top / 2) * k(2), y, c), c: at((top / 2) * k(3), y, c), d: at((foot / 2) * k(4), -0.06), u: at(-top * 0.3, y + 0.025, c), v: at(top * 0.3, y + 0.025, c) };
  });
  for (let i = 0; i + 1 < rows.length; i++) {
    const m = rows[i], n = rows[i + 1];
    T.quad(m.a, n.a, n.b, m.b); T.quad(m.b, n.b, n.c, m.c); T.quad(m.c, n.c, n.d, m.d);
    W.quad(m.u, n.u, n.v, m.v);
  }
  const f = rows[0], l = rows[rows.length - 1];
  T.quad(f.a, f.b, f.c, f.d); T.quad(l.a, l.b, l.c, l.d);
  b.solid(() => {
    T.put(b, color, { jitter: false });
    if (o?.path !== undefined) W.put(b, o.path, { jitter: false });
  });
}

/** A field channel on its own little bank: `w` the width of the water, `h` the height of its lips. `y1` is the height at the far end. */
export function channel(b: Builder, pts: readonly XZ[], w: number, h: number, color: number, o?: { y1?: number; water?: number | false; batter?: number; lip?: number }): void {
  const S = stations(pts, 99), T = new Bag(), W = new Bag(), lip = o?.lip ?? 0.24, bt = o?.batter ?? 0.55;
  const rows = S.map(({ p, n }, i) => {
    const y = h + ((o?.y1 ?? h) - h) * (i / (S.length - 1));
    const at = (u: number, yy: number): V => [p[0] + n[0] * u, yy, p[1] + n[1] * u];
    const i0 = w / 2, i1 = i0 + lip, i2 = i1 + y * bt + 0.05;
    return [at(-i2, -0.05), at(-i1, y), at(-i0, y - 0.03), at(-i0 * 0.8, y - 0.16), at(i0 * 0.8, y - 0.16), at(i0, y - 0.03), at(i1, y), at(i2, -0.05)];
  });
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < 7; j++) (j === 3 ? W : T).quad(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
  for (const r of [rows[0], rows[rows.length - 1]]) { T.quad(r[0], r[1], r[2], r[3]); T.quad(r[0], r[3], r[4], r[7]); T.quad(r[7], r[4], r[5], r[6]); }
  T.put(b, color, { jitter: false });
  W.put(b, o?.water === false ? tint(color, -0.12) : (o?.water ?? P.nileWater), { mat: o?.water === false ? 'matte' : 'glass', jitter: false });
}

/** Standing crop in rows along X, ragged at the top. 4 triangles a tuft. */
export function rows(b: Builder, [x0, x1, z0, z1]: Rect, n: number, h: number, color: number, o?: { seg?: number; keep?: (x: number, z: number) => boolean }): void {
  return b.lasting(() => {
    const T = new Bag(), dz = (z1 - z0) / n, k = Math.max(1, Math.round((x1 - x0) / (o?.seg ?? 1.8))), dx = (x1 - x0) / k;
    for (let i = 0; i < n; i++) {
      const z = z0 + (i + 0.5) * dz, y = (j: number) => h * (0.75 + 0.5 * hash(j * 1.7 + x0, z));
      for (let j = 0; j < k; j++) {
        const a = x0 + j * dx, c = a + dx;
        if (o?.keep && !o.keep((a + c) / 2, z)) continue;
        const p: V = [a, y(j), z], q: V = [c, y(j + 1), z], w = dz * 0.34;
        T.quad([a, 0, z + w], [c, 0, z + w], q, p);
        T.quad([c, 0, z - w], [a, 0, z - w], p, q);
      }
    }
    T.put(b, color, { jitter: false });
  });
}

/** The old basin canal behind the field plot: the same bed and water in every stage. Its bed is at -2.3. */
export const CANAL: Rect = [-14, 14, -13.8, -7.6];
export function canal(b: Builder): void {
  b.trench(CANAL[0], CANAL[1], CANAL[2], CANAL[3], 2.3, { slope: 2, color: P.floodSilt });
  sheet(b, [CANAL[0], CANAL[1], CANAL[2] + 0.75, CANAL[3] - 0.75], WATER);
}

/** A stand of reeds at the water's edge. */
export function reeds(b: Builder, x: number, z: number, n: number, y = -1.1, color: number = P.papyrusGreen): void {
  return b.lasting(() => {
    const T = new Bag();
    for (let i = 0; i < n; i++) {
      const a = hash(x + i, z) * 6.28, r = hash(z, x + i * 2) * 0.75, h = 1.5 + hash(i, x) * 1.0, px = x + Math.cos(a) * r * 1.6, pz = z + Math.sin(a) * r * 0.7, lx = (hash(i, z) - 0.5) * 0.7, w = 0.09;
      T.tri([px - w, y, pz], [px + w, y, pz], [px + lx, y + h, pz + 0.1]);
      T.tri([px, y, pz - w], [px, y, pz + w], [px + lx * 0.6, y + h * 0.9, pz - 0.2]);
    }
    T.put(b, color, { jitter: false });
  });
}

export function basket(b: Builder, r: number, at: V, color: number = P.reedMat, load?: number): void {
  return b.loose(() => {
    b.lathe([[r * 0.7, 0], [r, r * 0.9], [r * 0.86, r * 0.9], [0.01, r * 0.6]], color, { at, segs: 7, jitter: false });
    if (load !== undefined) b.lathe([[r * 0.84, 0], [0.01, r * 0.5]], load, { at: [at[0], at[1] + r * 0.8, at[2]], segs: 7, jitter: false });
  });
}

/** A round pot with a neck. */
export function pot(b: Builder, r: number, at: V, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[r * 0.35, 0], [r, r * 0.75], [r * 0.85, r * 1.3], [r * 0.42, r * 1.6], [r * 0.6, r * 1.85]], color, { at, segs: 7, jitter: false });
  });
}

/** A short-handled hoe leaning at `at`: the wooden hoe of every age before iron. */
export function hoe(b: Builder, at: V, rotY: number, color: number = P.oak): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.beam([0, 0, 0], [0, 1.15, -0.45], 0.05, 0.05, color, { jitter: false });
      b.beam([0, 1.1, -0.43], [0, 0.62, 0.12], 0.16, 0.05, tint(color, 0.05), { jitter: false });
    });
  });
}

/** The cubit marks of a nilometer: long and short cut lines on a wall in the plane x = const, facing `s`. */
export function cubits(b: Builder, x: number, s: 1 | -1, z: number, y0: number, y1: number, w: number, color: number, step = 0.13): void {
  const T = new Bag();
  for (let i = 0, y = y0; y < y1 - 0.02; i++, y += step) {
    const l = i % 4 === 0 ? w : w * 0.5, X = x + s * 0.012;
    T.quad([X, y, z], [X, y, z + l], [X, y + 0.045, z + l], [X, y + 0.045, z]);
  }
  T.quad([x + s * 0.012, y0, z - 0.05], [x + s * 0.012, y0, z], [x + s * 0.012, y1, z], [x + s * 0.012, y1, z - 0.05]);
  T.put(b, color, { jitter: false });
}

/** A wheel: a flat rim, spokes and pegs. `f(u, v, w)` places it, w along the axle. */
export function wheel(T: Bag, f: Frame, r: number, rim: number, t: number, o: { n?: number; spokes?: number; pegs?: number; pegW?: 'side' | 'rim'; hub?: number }): void {
  const n = o.n ?? 14, c = (R: number, i: number, w: number): V => f(Math.sin((i / n) * TAU) * R, Math.cos((i / n) * TAU) * R, w), h = t / 2, q = r - rim;
  for (let i = 0; i < n; i++) {
    T.quad(c(r, i, h), c(r, i + 1, h), c(q, i + 1, h), c(q, i, h));
    T.quad(c(r, i, -h), c(r, i + 1, -h), c(q, i + 1, -h), c(q, i, -h));
    T.quad(c(r, i, -h), c(r, i + 1, -h), c(r, i + 1, h), c(r, i, h));
    T.quad(c(q, i, -h), c(q, i + 1, -h), c(q, i + 1, h), c(q, i, h));
  }
  const bar = (a: number, r0: number, r1: number, w: number, w0: number, w1: number) => {
    const s = Math.sin(a), k = Math.cos(a), g: Frame = (u, v, z) => f(s * v + k * u, k * v - s * u, z);
    T.box([0, r0, (w0 + w1) / 2, w, r1 - r0, w1 - w0], g);
  };
  for (let i = 0; i < (o.spokes ?? 0); i++) bar((i / o.spokes!) * TAU, o.hub ?? 0, q + 0.02, 0.09, -h * 0.7, h * 0.7);
  for (let i = 0; i < (o.pegs ?? 0); i++) {
    const a = ((i + 0.5) / o.pegs!) * TAU;
    if (o.pegW === 'side') bar(a, r - rim * 0.8, r - rim * 0.2, 0.07, -h - 0.16, -h);
    else bar(a, r, r + 0.12, 0.07, -h * 0.7, h * 0.7);
  }
}

/** How far in front of the middle of its platform an `oxWheel` has its well, and the opening of that well. */
export const WELL_Z = 5.3;
export const WELL_W = 2.9;
export const WELL_D = 1.3;

/**
 * An ox-wheel (saqiya) on its raised round platform, the well at local +Z. The well's own lining, its hole and
 * the floor round it belong to the caller. The flat wheel turns on an upright post under a beam; it drives a small
 * upright wheel, whose axle runs under the animal's path to the wheel that carries the chain of pots.
 */
export function oxWheel(b: Builder, at: V, rotY: number, o?: { iron?: boolean; ox?: boolean; chain?: boolean; brick?: number; still?: boolean }): void {
  const iron = o?.iron ?? false, wood = iron ? tint(P.iron, 0.1) : tint(P.palmLog, -0.05), br = o?.brick ?? P.mudBrickEgypt, py = 0.55;
  b.group({ at, rotY }, () => {
    // the platform, and the ring the animal has trodden on it
    b.lathe([[4.75, -0.05], [4.2, py], [0.01, py]], tint(P.mudBrickPale, -0.04), { segs: 18, jitter: false });
    b.lathe([[2.1, py + 0.03], [3.55, py + 0.03]], tint(P.floodSilt, 0.12), { segs: 18, jitter: false });
    // two pillars and the beam that holds the top of the post
    for (const s of [1, -1]) b.batterWall(0.75, 2.7, 0.75, br, { at: [s * 4.0, py - 0.1, 0], batter: 0.06, jitter: false });
    b.beam([-4.35, py + 2.72, 0], [4.35, py + 2.72, 0], 0.24, 0.24, P.palmLog, { jitter: false });
    // a low bridge of planks and earth over the axle, where the path crosses it
    boxes(b, [[0, py, 2.85, 0.9, 0.16, 1.5]], P.palmLog, { jitter: false });
    boxes(b, [[0, -0.02, 4.32, 0.7, 0.42, 0.5]], br, { jitter: false });

    const ay = py + 0.02;
    const W = new Bag();
    // the flat wheel with its pegs hanging, the upright one that meets them
    wheel(W, (u, v, w) => [u, py + 1.05 + w, v], 1.35, 0.22, 0.12, { spokes: 4, pegs: iron ? 24 : 16, pegW: 'side', n: 16 });
    wheel(W, (u, v, w) => [u, ay + v, 1.22 + w], 0.72, iron ? 0.12 : 0.2, 0.12, { spokes: 4, pegs: iron ? 14 : 10, n: 12 });
    // the wheel over the well
    if (iron) wheel(W, (u, v, w) => [u, ay + v, WELL_Z + w], 1.05, 0.12, 0.42, { spokes: 6, n: 14 });
    else for (const s of [1, -1]) wheel(W, (u, v, w) => [u, ay + v, WELL_Z + s * 0.2 + w], 1.05, 0.12, 0.08, { spokes: 6, n: 14 });
    W.put(b, wood, { jitter: false });
    b.beam([0, ay, 1.0], [0, ay, WELL_Z + WELL_D / 2 + 0.25], iron ? 0.1 : 0.17, iron ? 0.1 : 0.17, wood, { jitter: false });
    b.cyl(0.13, 2.75, P.palmLog, { at: [0, py, 0], segs: 6, jitter: false });

    if (o?.chain !== false) {
      // the endless rope and its pots: over the wheel, down one side, through the water, up the other
      const R = 1.17, yb = -1.75, half = Math.PI * R, side = ay - yb, L = 2 * side + 2 * half;
      const on = (s: number): [number, number, number] => {
        s = ((s % L) + L) % L;
        if (s < half) { const a = s / R - Math.PI / 2; return [Math.sin(a) * R, ay + Math.cos(a) * R, a]; }
        s -= half; if (s < side) return [R, ay - s, Math.PI / 2];
        s -= side; if (s < half) { const a = s / R + Math.PI / 2; return [Math.sin(a) * R, yb + Math.cos(a) * R, a]; }
        return [-R, yb + (s - half), -Math.PI / 2];
      };
      const K = new Bag(), Q = new Bag(), n = Math.round(L / (iron ? 0.62 : 0.55));
      for (let i = 0; i < n; i++) {
        const [x, y, a] = on((i / n) * L);
        if (y < WATER - 0.35) continue;
        const s = Math.sin(a), c = Math.cos(a);
        // u along the rope, v outward: mouth forward, up the rising side
        const g = (u: number, v: number, w: number): V => [x + c * u + s * v, y - s * u + c * v, WELL_Z + w];
        const ring = (u: number, r: number): V[] => [0, 1, 2, 3, 4].map((k) => g(u, 0.02 + Math.cos((k / 5) * TAU) * r, Math.sin((k / 5) * TAU) * r));
        const m = ring(0.19, 0.12), k2 = ring(-0.1, 0.145);
        for (let k = 0; k < 5; k++) { K.quad(m[k], m[(k + 1) % 5], k2[(k + 1) % 5], k2[k]); K.tri(k2[k], k2[(k + 1) % 5], g(-0.24, 0.02, 0)); }
        const [x2, y2] = on(((i + 1) / n) * L);
        for (const w of [0.2, -0.2]) Q.quad([x, y, WELL_Z + w - 0.02], [x2, y2, WELL_Z + w - 0.02], [x2, y2, WELL_Z + w + 0.02], [x, y, WELL_Z + w + 0.02]);
      }
      K.put(b, iron ? tint(P.steel, -0.08) : P.terracotta, { jitter: false });
      Q.put(b, P.oakDark, { jitter: false });
    }
    // the draught pole, and the ox on its round
    const a = 0.95, r = 2.85, ox: V = [Math.sin(a) * r, py + 0.03, Math.cos(a) * r], f = a + Math.PI / 2;
    b.beam([0, py + 1.45, 0], [ox[0] + Math.sin(f) * 0.62, py + 1.42, ox[2] + Math.cos(f) * 0.62], 0.13, 0.13, P.palmLog, { jitter: false });
    if (o?.ox !== false) {
      cow(b, ox, f, { color: 0x9c6f4c });
      b.group({ at: ox, rotY: f }, () => b.box(1.0, 0.1, 0.12, P.palmLog, { at: [0, 1.4, 0.62], jitter: false }));
    }
  });
}

/** A garden or field bed divided into small squares by ridges of earth, each square a pan for water. */
export function squares(b: Builder, [x0, x1, z0, z1]: Rect, nx: number, nz: number, ridge: number, tones: readonly number[], h = 0.17): void {
  const w = 0.2, dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, B = new Bag();
  patch(b, [x0, x1, z0, z1], 0.05, tint(P.floodSilt, 0.05));
  for (let i = 0; i <= nx; i++) B.box([x0 + i * dx, 0, (z0 + z1) / 2, w, h, z1 - z0 + w]);
  for (let j = 0; j <= nz; j++) B.box([(x0 + x1) / 2, 0, z0 + j * dz, x1 - x0, h - 0.01, w]);
  B.put(b, ridge, { jitter: false });
  const C = tones.map(() => new Bag());
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (i + 0.5) * dx, z = z0 + (j + 0.5) * dz, k = Math.floor(hash(x * 1.3, z * 0.7) * (tones.length + 0.35));
    if (k >= tones.length) continue;
    // a tuft of leaf: three ridges of green
    for (const u of [-0.28, 0, 0.28]) {
      const zz = z + u * dz, a = dx * 0.38, t = 0.2 + 0.16 * hash(x, zz), e = dz * 0.12;
      C[k].quad([x - a, 0.05, zz + e], [x + a, 0.05, zz + e], [x + a * 0.8, 0.05 + t, zz], [x - a * 0.8, 0.05 + t, zz]);
      C[k].quad([x + a, 0.05, zz - e], [x - a, 0.05, zz - e], [x - a * 0.8, 0.05 + t, zz], [x + a * 0.8, 0.05 + t, zz]);
    }
  }
  b.lasting(() => C.forEach((c, i) => c.put(b, tones[i], { jitter: false })));
}

/** River water off the bank of the pump house and the waterworks: just under the town's own, so the two do not flicker. */
export function river(b: Builder, x: number, z0: number, z1: number): void {
  b.dig([[-x, z0], [x, z0], [x, z1], [-x, z1]], 2.4, { slope: 2.4, color: P.floodSilt, open: [0, 1, 3] });
  sheet(b, [-x, x, z0, z1 - 0.9], WATER - 0.05, mix(P.nileWater, P.nileFlood, 0.15));
}
