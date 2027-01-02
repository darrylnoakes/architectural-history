import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers for the harbour. The sea is at +Z. A quay's edge is at z = 8 and the plot ends at z = 15, so seven metres of
 * water belong to it. `sea` digs the bed and lays a sheet of water a hand's breadth above the town's own sea, so that
 * the two do not flicker and the stage is also whole when it is shown by itself.
 */

export const Q = { jitter: false as const };
/** A dark opening that must not light up at night. */
export const SHADE = 0x342d27;
/** The town's water level, and the bed here. */
export const WATER = -1.2;
export const BED = -2.8;
const SURFACE = WATER + 0.05;

export type Pt = [number, number];
/** x, y (foot), z of the middle, then w, h, d. */
export type Bx = readonly [number, number, number, number, number, number];

/** Triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: Vec3, q: Vec3, r: Vec3): this {
    this.pos.push(...p, ...q, ...r);
    return this;
  }
  quad(p: Vec3, q: Vec3, r: Vec3, s: Vec3): this {
    return this.tri(p, q, r).tri(p, r, s);
  }
  /** A convex outline as a fan. */
  poly(pts: readonly Vec3[]): this {
    for (let i = 1; i + 1 < pts.length; i++) this.tri(pts[0], pts[i], pts[i + 1]);
    return this;
  }
  /** A box by its limits; the underside only if asked for. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, under = false): this {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]).quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]).quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (under) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  /** A turned shape about the upright axis at (x, z): [radius, height] from the bottom up. */
  turn(profile: readonly Pt[], segs: number, x = 0, z = 0, y = 0): this {
    const p = ([r, h]: Pt, k: number): Vec3 => [x + Math.sin((k / segs) * Math.PI * 2) * r, y + h, z + Math.cos((k / segs) * Math.PI * 2) * r];
    for (let i = 0; i + 1 < profile.length; i++) for (let k = 0; k < segs; k++) {
      const [a, c] = [profile[i], profile[i + 1]];
      if (a[0] < 0.002) this.tri(p(a, k), p(c, k + 1), p(c, k));
      else if (c[0] < 0.002) this.tri(p(a, k), p(a, k + 1), p(c, k));
      else this.quad(p(a, k), p(a, k + 1), p(c, k + 1), p(c, k));
    }
    return this;
  }
  /** The same shape lying along X (or Z), its middle at the given point. */
  roll(r: number, len: number, segs: number, at: Vec3, axis: 'x' | 'z', bulge = 1): this {
    const st: Pt[] = bulge === 1 ? [[-0.5, 1], [0.5, 1]] : [[-0.5, 1], [0, bulge], [0.5, 1]];
    const p = (i: number, k: number): Vec3 => {
      const a = (k / segs) * Math.PI * 2, u = st[i][0] * len, q = r * st[i][1], c = Math.sin(a) * q, y = Math.cos(a) * q;
      return axis === 'x' ? [at[0] + u, at[1] + y, at[2] + c] : [at[0] + c, at[1] + y, at[2] + u];
    };
    for (let i = 0; i + 1 < st.length; i++) for (let k = 0; k < segs; k++) this.quad(p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k));
    for (const i of [0, st.length - 1]) this.poly(Array.from({ length: segs }, (_, k) => p(i, k)));
    return this;
  }
  add(b: Builder, color: number, o: { glow?: boolean; jitter?: boolean; mat?: 'matte' | 'glass' } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { ...Q, ...o });
  }
}

/** Boxes of one colour as one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, under = false): void {
  const m = new Mesh();
  for (const [x, y, z, w, h, d] of list) m.box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, under);
  m.add(b, color);
}

/** Flat rectangles [u, y, w, h] on a wall whose face is the plane at `at`; u runs to the right as you look at it. */
export function onWall(b: Builder, rects: readonly (readonly [number, number, number, number])[], color: number, at: Vec3, rotY = 0, push = 0.04, o?: { glow?: boolean }): void {
  const c = Math.cos(rotY), s = Math.sin(rotY), m = new Mesh();
  const p = (u: number, y: number): Vec3 => [at[0] + u * c + push * s, at[1] + y, at[2] - u * s + push * c];
  for (const [u, y, w, h] of rects) m.quad(p(u - w / 2, y), p(u + w / 2, y), p(u + w / 2, y + h), p(u - w / 2, y + h));
  m.add(b, color, o);
}

// ------------------------------------------------------------------ water and quays

/**
 * The sea from z0 to z1. `behind` carries the hollow back under a quay whose face is at z0; `slope` is the run of the
 * beach or slip on the land side, where there is no quay.
 */
export function sea(b: Builder, x0: number, x1: number, z0: number, z1: number, o: { behind?: number; slope?: number; depth?: number; water?: number } = {}): void {
  const back = z0 - (o.behind ?? 2.2);
  b.dig([[x0, back], [x1, back], [x1, z1], [x0, z1]], o.depth ?? -BED, { slope: o.slope ?? 1.5, color: mix(P.sand, P.water, 0.35), open: [1, 2, 3] });
  const from = o.water ?? z0;
  new Mesh().quad([x0, SURFACE, z1], [x1, SURFACE, z1], [x1, SURFACE, from], [x0, SURFACE, from]).add(b, 0x5f9bb0, { mat: 'glass' });
}

/** A quay of squared blocks from x0 to x1 with its face at z = `edge`, back to z = `back`; its top at y. Walkable. */
export function blockQuay(b: Builder, x0: number, x1: number, back: number, edge: number, y: number, color: number, o: { stone?: number; coping?: number; seed?: number } = {}): void {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  b.box(w, y - BED - 0.02, 3.2, tint(color, -0.05), { at: [cx, BED, edge - 1.62], ...Q });
  b.ashlar(w, y - BED - 0.3, 0, color, { at: [cx, BED, edge], manner: 'block', course: 0.8, stone: o.stone ?? 1.9, stones: 160, seed: o.seed ?? 3 });
  b.box(w, y, edge - 3 - back, tint(color, 0.02), { at: [cx, 0, (back + edge - 3) / 2], ...Q });
  // the coping, in long stones
  const n = Math.round(w / 2.4), m = new Mesh(), k = new Mesh();
  for (let i = 0; i < n; i++) (i % 2 ? m : k).box(x0 + (i * w) / n, x0 + ((i + 1) * w) / n - 0.05, y - 0.3, y + 0.03, edge - 1, edge + 0.06, true);
  m.add(b, o.coping ?? tint(color, 0.05));
  k.add(b, tint(o.coping ?? tint(color, 0.05), -0.03));
  b.deck(w, edge - back, y, { at: [cx, 0, (edge + back) / 2] });
}

// ------------------------------------------------------------------ boats

/** A rib: place along the hull, half-width at the gunwale, height of the gunwale and of the keel. */
export type Rib = readonly [z: number, half: number, top: number, keel: number];

/** A planked hull, bow to local +Z: lower planks, top strake and a deck or bottom boards. Origin at the waterline. */
export function hull(b: Builder, ribs: readonly Rib[], lower: number, strake: number, deck: number, o: { sink?: number; band?: number; flat?: number } = {}): void {
  return b.loose(() => {
    const T = new Mesh(), S = new Mesh(), D = new Mesh(), sink = o.sink ?? 0.3, band = o.band ?? 0.8, flat = o.flat ?? 0.62;
    const prof: Pt[] = [[0, 0], [flat, 0.2], [0.94, 0.55], [1, band], [1, 1]];
    const p = ([z, w, t, k]: Rib, j: number, s: number): Vec3 => [s * w * prof[j][0], k + (t - k) * prof[j][1], z];
    const d = ([z, w, t, k]: Rib, s: number): Vec3 => [s * w * 0.96, t - Math.min(sink, (t - k) * 0.55), z];
    for (let i = 0; i + 1 < ribs.length; i++) {
      const [a, c] = [ribs[i], ribs[i + 1]];
      for (const s of [1, -1]) for (let j = 0; j < 4; j++) (j === 3 ? S : T).quad(p(a, j, s), p(c, j, s), p(c, j + 1, s), p(a, j + 1, s));
      D.quad(d(a, 1), d(c, 1), d(c, -1), d(a, -1));
    }
    // a flat stern or stem is closed
    for (const r of [ribs[0], ribs[ribs.length - 1]]) if (r[1] > 0.2) T.poly([p(r, 0, 1), p(r, 1, 1), p(r, 2, 1), p(r, 3, 1), p(r, 4, 1), p(r, 4, -1), p(r, 3, -1), p(r, 2, -1), p(r, 1, -1)]);
    T.add(b, lower);
    S.add(b, strake);
    D.add(b, deck);
  });
}

/** An open boat with a lateen yard, len 9 to 13 m; the origin is the waterline, the keel lies len × 0.06 below it. */
export function lateenBoat(b: Builder, at: Vec3, rotY: number, len: number, color: number, strake: number, o: { heel?: number; pitch?: number; sail?: boolean } = {}): void {
  return b.loose(() => {
    const H = len / 2, w = len * 0.15, dr = len * 0.06, h = len * 0.075;
    b.group({ at, rotY, rot: [o.pitch ?? 0, 0, o.heel ?? 0] }, () => {
      hull(b, [[-H, 0.06, h * 2, -dr * 0.2], [-H * 0.82, w * 0.62, h * 1.5, -dr * 0.8], [-H * 0.4, w * 0.96, h * 1.1, -dr], [H * 0.1, w, h, -dr], [H * 0.55, w * 0.85, h * 1.25, -dr * 0.95], [H * 0.86, w * 0.42, h * 1.8, -dr * 0.6], [H, 0.05, h * 2.3, 0]], color, strake, tint(P.pine, -0.05), { sink: h * 0.75 });
      boxes(b, [-0.55, -0.2, 0.42].map((k): Bx => [0, h * 0.72, H * k, w * 1.75, 0.07, 0.26]), P.oak, true);
      b.beam([0, -dr * 0.5, H * 0.14], [0, len * 0.52, H * 0.24], 0.15, 0.15, P.pine, Q);
      // the long yard lowered on the thwarts or hoisted, with the sail rolled round it
      const y0 = o.sail ? h * 2.2 : h * 1.75, y1 = o.sail ? len * 0.8 : h * 2.5;
      b.beam([0.12, y0, H * 0.95], [0.12, y1, -H * 0.8], 0.11, 0.11, P.pine, Q);
      b.beam([0.12, y0 + 0.12, H * 0.72], [0.12, y1 + 0.1, -H * 0.68], 0.26, 0.24, P.linenSail, Q);
    });
  });
}

/** A rope that hangs a little, in four lengths. */
export function rope(b: Builder, p: Vec3, q: Vec3, sag = 0.25, color: number = P.linenSail): void {
  return b.loose(() => {
    const at = (t: number): Vec3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 4 * sag * t * (1 - t), p[2] + (q[2] - p[2]) * t];
    for (let i = 0; i < 4; i++) b.beam(at(i / 4), at((i + 1) / 4), 0.05, 0.05, tint(color, -0.12), Q);
  });
}

// ------------------------------------------------------------------ goods, people, beasts

/** Amphorae standing on their points, leaning on one another: [x, y, z] of the foot. */
export function amphorae(b: Builder, list: readonly Vec3[], color: number, h = 0.95): void {
  return b.loose(() => {
    const m = new Mesh();
    for (const [x, y, z] of list) m.turn([[0.03, 0], [h * 0.17, h * 0.3], [h * 0.19, h * 0.62], [h * 0.06, h * 0.8], [h * 0.08, h]], 6, x, z, y);
    m.add(b, color);
  });
}

/** Barrels, standing or lying along an axis: about 70 triangles each. */
export function barrels(b: Builder, list: readonly { at: Vec3; lie?: 'x' | 'z' }[], color: number, r = 0.34, h = 0.85): void {
  return b.loose(() => {
    const m = new Mesh(), hoop = new Mesh();
    for (const { at: [x, y, z], lie } of list) {
      if (lie) m.roll(r * 0.84, h, 7, [x, y + r, z], lie, 1.19);
      else {
        m.turn([[r * 0.84, 0], [r, h / 2], [r * 0.84, h], [0, h]], 7, x, z, y);
        hoop.turn([[r * 0.95, h * 0.22], [r * 0.99, h * 0.3]], 7, x, z, y);
        hoop.turn([[r * 0.99, h * 0.7], [r * 0.95, h * 0.78]], 7, x, z, y);
      }
    }
    m.add(b, color);
    hoop.add(b, P.iron);
  });
}

/** People as pegs of cloth with a head: [x, y, z, colour]. */
export function people(b: Builder, list: readonly (readonly [number, number, number, number])[]): void {
  return b.loose(() => {
    const heads = new Mesh();
    for (const [x, y, z, c] of list) {
      new Mesh().turn([[0.22, 0], [0.2, 0.9], [0.23, 1.32], [0.08, 1.47]], 6, x, z, y).add(b, c);
      heads.turn([[0.01, 1.42], [0.13, 1.54], [0.12, 1.68], [0.01, 1.76]], 6, x, z, y);
    }
    heads.add(b, 0xb98a66);
  });
}

/** An ox without a hump, nose to local +Z: about 110 triangles. */
export function ox(b: Builder, at: Vec3, rotY: number, coat: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const m = new Mesh(), h = new Mesh();
      m.box(-0.33, 0.33, 0.62, 1.34, -0.95, 0.75, true);
      for (const z of [-0.78, 0.55]) for (const x of [-0.22, 0.22]) m.box(x - 0.09, x + 0.09, 0, 0.64, z - 0.1, z + 0.1);
      m.box(-0.17, 0.17, 0.85, 1.42, 0.7, 1.12, true).box(-0.15, 0.15, 0.82, 1.32, 1.1, 1.56, true);
      m.add(b, coat);
      for (const s of [-1, 1]) h.quad([s * 0.13, 1.28, 1.22], [s * 0.13, 1.36, 1.3], [s * 0.42, 1.5, 1.36], [s * 0.42, 1.46, 1.3]).tri([s * 0.42, 1.46, 1.3], [s * 0.42, 1.5, 1.36], [s * 0.46, 1.74, 1.4]);
      h.add(b, P.cream);
      b.box(0.05, 0.62, 0.05, mix(coat, P.black, 0.4), { at: [0, 0.66, -0.99], ...Q });
    });
  });
}

/** Two oxen under one yoke, noses to local +Z. */
export function oxPair(b: Builder, at: Vec3, rotY: number, coats: Pt): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      ox(b, [-0.62, 0, 0], 0, coats[0]);
      ox(b, [0.62, 0, 0.08], 0, coats[1]);
      b.box(1.8, 0.12, 0.14, P.oak, { at: [0, 1.38, 0.72], ...Q });
    });
  });
}

/** Solid wooden wheels, axle along Z or X: [x, y (axle), z]. */
export function discWheels(b: Builder, list: readonly Vec3[], r: number, axis: 'x' | 'z', color: number, t = 0.14, segs = 12): void {
  return b.loose(() => {
    const m = new Mesh();
    for (const at of list) m.roll(r, t, segs, at, axis);
    m.add(b, color);
  });
}

// ------------------------------------------------------------------ roofs that open

/**
 * A hipped roof over x0..x1, z0..z1 (the eaves' line), rising h from y. With `cut` only the part to the left of that x is
 * drawn, so the building can be opened at its right-hand end.
 */
export function hipRoof(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, o: { cut?: number; ribs?: number } = {}): void {
  const hd = (z1 - z0) / 2, zc = (z0 + z1) / 2, r0 = x0 + hd, r1 = x1 - hd, xc = o.cut ?? 1e9, m = new Mesh(), k = new Mesh();
  // height of the front or back slope at (x, distance from the eave)
  const top = (x: number) => Math.min(1, (x - x0) / hd, (x1 - x) / hd);
  const xs = [x0, r0, r1, x1].filter((x) => x < xc);
  if (xc < x1) xs.push(xc);
  for (const s of [1, -1]) {
    const e = zc + s * hd;
    const p = (x: number, t: number): Vec3 => [x, y + h * t, e - s * hd * t];
    m.poly([...xs.map((x) => p(x, 0)), ...[...xs].reverse().map((x) => p(x, top(x)))]);
    const n = Math.round((x1 - x0) / (o.ribs ?? 0.9));
    for (let i = 1; i < n; i++) {
      const x = x0 + (i * (x1 - x0)) / n, t = top(x);
      if (x > xc - 0.1 || t < 0.08) continue;
      const a = p(x, 0), c = p(x, t);
      k.tri([x - 0.1, a[1] + 0.01, a[2]], [x + 0.1, a[1] + 0.01, a[2]], [x, a[1] + 0.12, a[2]]);
      k.quad([x - 0.1, a[1] + 0.01, a[2]], [x, a[1] + 0.12, a[2]], [x, c[1] + 0.1, c[2]], [x - 0.1, c[1], c[2]]);
      k.quad([x, a[1] + 0.12, a[2]], [x + 0.1, a[1] + 0.01, a[2]], [x + 0.1, c[1], c[2]], [x, c[1] + 0.1, c[2]]);
    }
  }
  m.tri([x0, y, z0], [x0, y, z1], [r0, y + h, zc]);
  if (xc >= x1) m.tri([x1, y, z1], [x1, y, z0], [r1, y + h, zc]);
  m.add(b, color);
  k.add(b, tint(color, 0.05));
  const R = Math.min(r1, xc), c = tint(color, 0.07);
  b.beam([r0, y + h + 0.05, zc], [R, y + h + 0.05, zc], 0.3, 0.2, c, Q);
  for (const s of [1, -1]) {
    b.beam([x0, y + 0.05, zc + s * hd], [r0, y + h + 0.05, zc], 0.26, 0.18, c, Q);
    if (xc >= x1) b.beam([x1, y + 0.05, zc + s * hd], [r1, y + h + 0.05, zc], 0.26, 0.18, c, Q);
  }
}
