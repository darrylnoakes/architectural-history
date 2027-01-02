import * as THREE from 'three';
import { P, mix, mulberry32, pine, tint, type Builder, type CurvedRoofOpts, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of the Residence and Garden lineage: a bag of triangles for merged detail, ponds with
 * islands, rocks, plants and fences, a post-and-beam room with its screens, and the roofs of the
 * three house styles. Nothing here draws positions from the builder's random stream.
 */

export type Pt = [number, number];
export type Side = '+z' | '-z' | '+x' | '-x';
type Frame = (u: number, y: number, out: number) => Vec3;

export function rng(seed: number): () => number {
  return mulberry32(seed * 7919 + 101);
}

/** Triangles gathered into one piece, so that fine detail in one colour costs one `add`. */
export class Bag {
  p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A box in a frame; the underside is left off unless asked for. */
  box(f: Frame, u0: number, u1: number, y0: number, y1: number, w0: number, w1: number, bottom = false, top = true): void {
    const a = f(u0, y0, w1), b = f(u1, y0, w1), c = f(u1, y1, w1), d = f(u0, y1, w1);
    const e = f(u0, y0, w0), g = f(u1, y0, w0), h = f(u1, y1, w0), k = f(u0, y1, w0);
    this.quad(a, b, c, d);
    this.quad(b, g, h, c);
    this.quad(g, e, k, h);
    this.quad(e, a, d, k);
    if (top) this.quad(d, c, h, k);
    if (bottom) this.quad(e, g, b, a);
  }
  /** A flat rectangle on a wall plane. */
  rect(f: Frame, u0: number, u1: number, y0: number, y1: number, w: number): void {
    this.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w));
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; mat?: 'glass' | 'matte'; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

export const WORLD: Frame = (x, y, z) => [x, y, z];

/** The frame of a wall plane: u runs along it, `out` away from the building. */
export function sideFrame(side: Side, x0: number, x1: number, z0: number, z1: number): Frame {
  if (side === '+z') return (u, y, w) => [u, y, z1 + w];
  if (side === '-z') return (u, y, w) => [u, y, z0 - w];
  if (side === '+x') return (u, y, w) => [x1 + w, y, u];
  return (u, y, w) => [x0 - w, y, u];
}

// ------------------------------------------------------------------ outlines, ground and water

function signedArea(pts: Pt[]): number {
  let a = 0;
  pts.forEach(([x0, z0], i) => {
    const [x1, z1] = pts[(i + 1) % pts.length];
    a += x0 * z1 - x1 * z0;
  });
  return a / 2;
}

/** The outline moved d metres inwards (outwards if negative). */
export function insetPoly(pts: Pt[], d: number): Pt[] {
  const s = signedArea(pts) > 0 ? 1 : -1;
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1;
    const n1 = [(-(p[1] - a[1]) / l1) * s, ((p[0] - a[0]) / l1) * s];
    const n2 = [(-(c[1] - p[1]) / l2) * s, ((c[0] - p[0]) / l2) * s];
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1;
    mx /= ml;
    mz /= ml;
    const cos = Math.max(0.4, mx * n1[0] + mz * n1[1]);
    return [p[0] + (mx * d) / cos, p[1] + (mz * d) / cos] as Pt;
  });
}

/** A closed curve through the points (Catmull-Rom), `k` pieces to a side. */
export function smooth(pts: Pt[], k = 3): Pt[] {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const f = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}

export function oval(x: number, z: number, rx: number, rz: number, n = 9, seed = 0): Pt[] {
  const R = rng(seed + 1);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = seed ? 0.9 + R() * 0.2 : 1;
    return [x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k] as Pt;
  });
}

/** A level outline at height y: water, sand, moss, a path. */
export function flat(b: Builder, pts: Pt[], y: number, color: number, o?: { mat?: 'matte' | 'glass'; holes?: Pt[][] }): void {
  const v = (l: Pt[]) => l.map(([x, z]) => new THREE.Vector2(x, z));
  const holes = o?.holes ?? [];
  const all = [pts, ...holes].flat();
  const T = new Bag();
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v(pts), holes.map(v))) {
    const [A, B, C] = [all[i], all[j], all[k]];
    const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
    const q = (p: Pt): Vec3 => [p[0], y, p[1]];
    if (up) T.tri(q(A), q(B), q(C));
    else T.tri(q(A), q(C), q(B));
  }
  T.add(b, color, { jitter: false, mat: o?.mat });
}

export const rect = (x0: number, x1: number, z0: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A ribbon w wide along a line of points at height y: a gravel path. */
export function path(b: Builder, pts: Pt[], w: number, color: number, y = 0.04): void {
  const T = new Bag();
  const side = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const nx = (-(c[1] - a[1]) / l) * (w / 2), nz = ((c[0] - a[0]) / l) * (w / 2);
    return [[p[0] + nx, y, p[1] + nz], [p[0] - nx, y, p[1] - nz]] as [Vec3, Vec3];
  });
  for (let i = 0; i + 1 < side.length; i++) T.quad(side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]);
  T.add(b, color, { jitter: false });
}

/**
 * A pond dug in the ground, with islands left standing at ground level. The outline runs in to each
 * island and back along the same line (a keyhole), and those two edges are `open`, so the bank round an
 * island is as real as the outer one and can be walked on.
 */
export function pond(b: Builder, outline: Pt[], o: { depth?: number; water?: number; slope?: number; islands?: Pt[][]; color?: number } = {}): void {
  const depth = o.depth ?? 1.2, water = o.water ?? -0.42, slope = o.slope ?? 1.5;
  let ring = outline.slice();
  let open: number[] = [];
  for (const isl of o.islands ?? []) {
    let best = Infinity, bi = 0, bj = 0;
    ring.forEach((p, i) => isl.forEach((q, j) => {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best) [best, bi, bj] = [d, i, j];
    }));
    const m = isl.length;
    const loop = Array.from({ length: m + 1 }, (_, k) => isl[(bj + k) % m]);
    ring = [...ring.slice(0, bi + 1), ...loop, ring[bi], ...ring.slice(bi + 1)];
    open = open.map((e) => (e >= bi ? e + m + 2 : e));
    open.push(bi, bi + m + 1);
  }
  b.dig(ring, depth, { slope, color: o.color ?? mix(P.soil, P.leafDark, 0.35), open });
  flat(b, insetPoly(outline, (-water / depth) * slope - 0.08), water, P.water, { mat: 'glass' });
}

/** Rocks scattered along an outline where the bank meets the water. */
export function shoreRocks(b: Builder, outline: Pt[], inset: number, every: number, size: number, seed: number, y = -0.25): void {
  return b.lasting(() => {
    const R = rng(seed);
    const ring = insetPoly(outline, inset);
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const n = Math.max(0, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / every + R() - 0.5));
      for (let j = 0; j < n; j++) {
        const t = (j + 0.2 + R() * 0.6) / n;
        rock(b, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, size * (0.6 + R() * 0.8), Math.floor(R() * 999), y, 0.8);
      }
    });
  });
}

/** One rock: a low-poly lump sunk a little in the ground. `up` stretches it upright. */
export function rock(b: Builder, x: number, z: number, r: number, seed: number, y = 0, up = 1): void {
  return b.lasting(() => {
    const R = rng(seed);
    b.blob(r, tint(mix(P.ishigaki, P.ishigakiMoss, R()), (R() - 0.6) * 0.14), {
      at: [x, y + r * 0.35 * up, z], stretch: [1.05 + R() * 0.4, up * (0.8 + R() * 0.25), 0.75 + R() * 0.3], rotY: R() * 6.28, detail: 0,
    });
  });
}

/** A group of rocks as a gardener sets it: one upright, one lower at its side, one flat in front. */
export function rockGroup(b: Builder, x: number, z: number, h: number, seed: number, y = 0): void {
  return b.lasting(() => {
    const R = rng(seed);
    const a = R() * 6.28;
    rock(b, x, z, h * 0.5, seed, y, 1.7);
    rock(b, x + Math.cos(a) * h * 0.6, z + Math.sin(a) * h * 0.5, h * 0.4, seed + 1, y, 1.0);
    rock(b, x + Math.cos(a + 2.2) * h * 0.75, z + Math.sin(a + 2.2) * h * 0.6, h * 0.42, seed + 2, y - 0.05, 0.55);
  });
}

/** Raked gravel: a pale bed with the furrows of the rake drawn as fine lines, running along X. */
export function raked(b: Builder, x0: number, x1: number, z0: number, z1: number, step = 0.42, y = 0.04): void {
  flat(b, rect(x0, x1, z0, z1), y, P.rakedGravel);
  const T = new Bag();
  for (let z = z0 + step; z < z1 - 0.1; z += step) T.quad([x0 + 0.1, y + 0.012, z - 0.05], [x0 + 0.1, y + 0.012, z + 0.05], [x1 - 0.1, y + 0.012, z + 0.05], [x1 - 0.1, y + 0.012, z - 0.05]);
  T.add(b, tint(P.rakedGravel, -0.1), { jitter: false });
}

/** Rings raked round a rock or a mossy islet in the gravel. */
export function rakedRings(b: Builder, x: number, z: number, rx: number, rz: number, n = 3, y = 0.055): void {
  const N = 14;
  const band = (k0: number, k1: number, c: number, yy: number) => {
    const T = new Bag();
    const at = (i: number, k: number): Vec3 => [x + Math.cos((i / N) * Math.PI * 2) * (rx + k), yy, z + Math.sin((i / N) * Math.PI * 2) * (rz + k)];
    for (let i = 0; i < N; i++) T.quad(at(i, k0), at(i, k1), at(i + 1, k1), at(i + 1, k0));
    T.add(b, c, { jitter: false });
  };
  band(0, n * 0.28 + 0.1, P.rakedGravel, y);
  for (let k = 0; k < n; k++) band(0.14 + k * 0.28, 0.24 + k * 0.28, tint(P.rakedGravel, -0.1), y + 0.01);
}

// ------------------------------------------------------------------ plants and small things

export function pines(b: Builder, list: [number, number, number, number, number?][]): void {
  for (const [x, z, h, seed, y] of list) pine(b, h, [x, y ?? 0, z], { seed, rotY: seed * 1.7, pads: h > 5 ? 5 : 4 });
}

/** A clipped azalea: a low green dome. */
export function shrub(b: Builder, x: number, z: number, r: number, y = 0, color: number = P.hedge): void {
  return b.lasting(() => {
    b.blob(r, color, { at: [x, y + r * 0.35, z], stretch: [1.15, 0.75, 1.1], detail: r > 0.8 ? 1 : 0 });
  });
}

/** A Japanese maple or other broad-leaved tree: a forked stem under two or three layered crowns. */
export function maple(b: Builder, x: number, z: number, h: number, color: number = P.leaf, y = 0): void {
  return b.lasting(() => {
    b.beam([x, y - 0.1, z], [x + h * 0.08, y + h * 0.55, z], h * 0.05, h * 0.05, P.bark);
    b.beam([x + h * 0.03, y + h * 0.25, z], [x - h * 0.2, y + h * 0.6, z + h * 0.06], h * 0.035, h * 0.035, P.bark);
    b.blob(h * 0.3, color, { at: [x + h * 0.1, y + h * 0.74, z], stretch: [1.25, 0.72, 1.2], detail: 1 });
    b.blob(h * 0.22, tint(color, 0.03), { at: [x - h * 0.24, y + h * 0.6, z + h * 0.08], stretch: [1.25, 0.65, 1.1], detail: 0 });
  });
}

/** A bamboo grove: a stand of canes and the loose cloud of leaves over it. */
export function bamboo(b: Builder, x0: number, x1: number, z0: number, z1: number, n: number, h: number, seed: number): void {
  return b.lasting(() => {
    const R = rng(seed);
    const canes = new Bag();
    for (let i = 0; i < n; i++) {
      const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), hh = h * (0.7 + R() * 0.25);
      const l = (R() - 0.5) * 0.8, m = (R() - 0.5) * 0.8, r = 0.05;
      const p = [[r, 0], [-r / 2, r], [-r / 2, -r]];
      for (let k = 0; k < 3; k++) {
        const a = p[k], c = p[(k + 1) % 3];
        canes.quad([x + a[0], 0, z + a[1]], [x + c[0], 0, z + c[1]], [x + l + c[0], hh, z + m + c[1]], [x + l + a[0], hh, z + m + a[1]]);
      }
      if (i % 4 !== 3) {
        b.blob(0.95 + R() * 0.45, tint(mix(P.leaf, P.bamboo, 0.45), (R() - 0.5) * 0.12), { at: [x + l * 0.8, hh * (0.55 + R() * 0.45), z + m * 0.8], stretch: [1.1, 1.35, 1.1], rotY: R() * 6.28, detail: 0 });
      }
    }
    canes.add(b, P.bamboo);
  });
}

/** A row of upright stakes along a line, each a three-sided post, with rails: a palisade. */
export function palisade(b: Builder, runs: [Pt, Pt][], o: { h: number; every: number; r?: number; rails?: number[]; color?: number; seed?: number; y0?: number; pointed?: boolean }): void {
  const R = rng(o.seed ?? 5);
  const T = new Bag();
  const r = o.r ?? 0.1;
  const y0 = o.y0 ?? 0;
  for (const [p, q] of runs) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(1, Math.round(len / o.every));
    const ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len;
    for (let i = 0; i <= n; i++) {
      const x = p[0] + ux * (len * i) / n, z = p[1] + uz * (len * i) / n;
      const h = o.h * (0.93 + R() * 0.12);
      const c = [[ux * r, uz * r], [-uz * r, ux * r], [-ux * r, -uz * r], [uz * r, -ux * r]];
      for (let k = 0; k < 4; k++) {
        const a = c[k], d = c[(k + 1) % 4];
        T.quad([x + a[0], y0, z + a[1]], [x + d[0], y0, z + d[1]], [x + d[0], y0 + h, z + d[1]], [x + a[0], y0 + h, z + a[1]]);
        if (o.pointed) T.tri([x + a[0], y0 + h, z + a[1]], [x + d[0], y0 + h, z + d[1]], [x, y0 + h + r * 2.2, z]);
      }
      if (!o.pointed) T.quad([x + c[0][0], y0 + h, z + c[0][1]], [x + c[1][0], y0 + h, z + c[1][1]], [x + c[2][0], y0 + h, z + c[2][1]], [x + c[3][0], y0 + h, z + c[3][1]]);
    }
    const f: Frame = (u, y, w) => [p[0] + ux * u - uz * w, y, p[1] + uz * u + ux * w];
    for (const y of o.rails ?? []) T.box(f, 0, len, y0 + y, y0 + y + 0.1, r * 0.8, r * 0.8 + 0.07, true);
  }
  T.add(b, o.color ?? P.sugiBoard);
}

/** A board fence between posts, with a cap board: `runs` are lines on the ground. */
export function boardFence(b: Builder, runs: [Pt, Pt][], h: number, color: number, o: { every?: number; cap?: boolean; panel?: number } = {}): void {
  const T = new Bag(), W = new Bag();
  for (const [p, q] of runs) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len;
    const f: Frame = (u, y, w) => [p[0] + ux * u - uz * w, y, p[1] + uz * u + ux * w];
    W.box(f, 0, len, 0.08, h, -0.04, 0.04);
    const n = Math.max(1, Math.round(len / (o.every ?? 1.9)));
    for (let i = 0; i <= n; i++) T.box(f, (len * i) / n - 0.08, (len * i) / n + 0.08, 0, h + 0.08, -0.1, 0.1);
    T.box(f, 0, len, h * 0.55, h * 0.55 + 0.1, -0.07, 0.07);
    if (o.cap ?? true) T.box(f, -0.1, len + 0.1, h + 0.08, h + 0.17, -0.28, 0.28, true);
  }
  W.add(b, o.panel ?? tint(color, 0.05));
  T.add(b, color);
}

/** A well: a square board or stone curb, and a gabled roof on two or four posts. */
export function well(b: Builder, x: number, z: number, o: { curb?: number; roof?: number; stone?: boolean } = {}): void {
  const c = o.curb ?? P.sugiBoard;
  for (const s of [-1, 1]) {
    b.box(1.5, 0.75, 0.12, c, { at: [x, 0, z + s * 0.6] });
    b.box(0.12, 0.75, 1.5, c, { at: [x + s * 0.6, 0, z] });
  }
  b.box(1.1, 0.4, 1.1, P.windowDark, { at: [x, 0, z], jitter: false, glow: false });
  if (o.roof === undefined) return;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.13, 2.3, 0.13, P.hinokiAged, { at: [x + sx * 1.05, 0, z + sz * 0.95] });
  b.gable(2.1, 1.9, 0.75, o.roof, { at: [x, 2.3, z], overhang: 0.45, thick: 0.16, wall: P.hinokiAged });
}

/** A horse standing nose toward local +Z (Kiso ponies were about 1.3 m at the withers). */
export function horse(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.55, 1.35, color, { at: [0, 0.72, 0] });
      b.beam([0, 1.12, 0.55], [0, 1.62, 1.0], 0.24, 0.36, color);
      b.beam([0, 1.66, 0.94], [0, 1.44, 1.42], 0.2, 0.24, color);
      b.beam([0, 1.3, 0.55], [0, 1.78, 0.9], 0.07, 0.14, P.black);
      b.beam([0, 1.2, -0.66], [0, 0.6, -0.86], 0.12, 0.12, P.black);
      for (const sx of [-1, 1]) for (const z of [-0.55, 0.52]) b.box(0.13, 0.76, 0.15, tint(color, -0.05), { at: [sx * 0.15, 0, z] });
    });
  });
}

// ------------------------------------------------------------------ roofs

/** Roof settings of the lineage: low, quiet and unpainted; bark and shingle edges by default. */
export function bark(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, o: CurvedRoofOpts = {}): void {
  b.curvedRoof(w, d, h, color, {
    at, edge: 0.24, overhang: 1.6, drop: 0.5, sag: 0.3, upturn: 0.1, sweep: 1, hips: false, segs: 3,
    gableAt: 0.3, verge: 0.8, ridgeEnds: 'oni', ridgeH: 0.4, ridgeColor: P.ibushiTileOld,
    soffit: P.hinokiAged, barge: P.hinokiAged, wall: P.shikkui, ...o,
  });
}

/**
 * A gabled roof of boards laid from ridge to eave, held down by battens and stones (itabuki): the
 * common roof of medieval towns and outbuildings. Ridge along X.
 */
export function boardRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: { overhang?: number; rotY?: number; wall?: number; stones?: number; seed?: number; color?: number } = {}): void {
  const ov = o.overhang ?? 0.7, t = 0.09, half = d / 2;
  const R = rng(o.seed ?? 9);
  b.group({ at, rotY: o.rotY }, () => {
    b.gable(w, d, h, o.color ?? P.sugiBoard, { overhang: ov, thick: t, wall: o.wall ?? P.tsuchikabe });
    const T = new Bag(), S = new Bag();
    const top = (z: number) => h - (Math.abs(z) / half) * h + (t * Math.hypot(half, h)) / half;
    const L = w / 2 + ov;
    for (const s of [-1, 1]) {
      for (const k of [0.3, 0.62, 0.93]) {
        const z = s * (half + ov) * k;
        T.box(WORLD, -L, L, top(z) - 0.02, top(z) + 0.06, z - 0.05, z + 0.05);
        const n = Math.round((w + 2 * ov) / (o.stones ?? 1.5));
        for (let i = 0; i < n; i++) {
          const x = -L + ((i + 0.3 + R() * 0.4) * 2 * L) / n, r = 0.11 + R() * 0.05, y = top(z) + 0.05, zz = z - s * 0.13;
          const c: Vec3[] = [[x - r, y - 0.05, zz - r], [x + r, y - 0.05, zz - r], [x + r, y - 0.05, zz + r], [x - r, y - 0.05, zz + r]];
          const p: Vec3 = [x, y + r * 0.9, zz];
          for (let j = 0; j < 4; j++) S.tri(c[j], c[(j + 1) % 4], p);
        }
      }
    }
    T.box(WORLD, -L, L, h + t, h + t + 0.12, -0.2, 0.2);
    T.add(b, tint(P.sugiBoard, -0.1));
    S.add(b, P.ishigaki);
  });
}

/**
 * The thatched gable of the bronze bells and the clay houses: the ridge is longer than the eaves, so
 * the gable ends lean outward. `over` is how far the eave passes the end wall, `lean` how much further
 * the ridge does. w × d is the wall line, `at` the wall top.
 */
export function leaningThatch(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, o: { rotY?: number; over?: number; lean?: number; eave?: number; thick?: number; wall?: number; timber?: number; finials?: boolean; billets?: number } = {}): void {
  const over = o.over ?? 0.5, lean = o.lean ?? 1.4, ev = o.eave ?? 0.8, t = o.thick ?? 0.42;
  const timber = o.timber ?? P.sugiBoard;
  const c = d / 2, s = h / c;
  b.group({ at, rotY: o.rotY }, () => {
    const T = new Bag(), U = new Bag();
    const xAt = (k: number) => w / 2 + over + lean * k; // k = 0 at the eave, 1 at the ridge
    const N = 3;
    for (const sz of [-1, 1]) {
      const row = (k: number, top: boolean) => {
        const z = (c + ev) * (1 - k);
        const y = h - z * s + (top ? t * Math.hypot(1, s) * (k === 0 ? 0.55 : 1) : 0) - (top ? 0 : 0) - Math.sin(k * Math.PI) * 0.12;
        return { x: xAt(k), y, z: z * sz };
      };
      for (let i = 0; i < N; i++) {
        const a = row(i / N, true), e = row((i + 1) / N, true);
        T.quad([-a.x, a.y, a.z], [a.x, a.y, a.z], [e.x, e.y, e.z], [-e.x, e.y, e.z]);
        const a2 = row(i / N, false), e2 = row((i + 1) / N, false);
        U.quad([-a2.x, a2.y, a2.z], [a2.x, a2.y, a2.z], [e2.x, e2.y, e2.z], [-e2.x, e2.y, e2.z]);
        for (const sx of [-1, 1]) T.quad([sx * a.x, a.y, a.z], [sx * e.x, e.y, e.z], [sx * e2.x, e2.y, e2.z], [sx * a2.x, a2.y, a2.z]);
      }
      const a = row(0, true), a2 = row(0, false);
      T.quad([-a.x, a.y, a.z], [a.x, a.y, a.z], [a2.x, a2.y, a2.z], [-a2.x, a2.y, a2.z]);
    }
    T.add(b, color);
    U.add(b, tint(color, -0.12));
    // gable walls of boards, upright, under the leaning verge
    const G = new Bag();
    for (const sx of [-1, 1]) G.tri([sx * w / 2, 0, -c], [sx * w / 2, 0, c], [sx * w / 2, h, 0]);
    G.add(b, o.wall ?? P.sugiBoard);
    // ridge board, verge poles and billets
    const top = h + t * Math.hypot(1, s);
    const W = new Bag();
    W.box(WORLD, -xAt(1) - 0.15, xAt(1) + 0.15, top - 0.12, top + 0.12, -0.26, 0.26, true);
    W.add(b, timber);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const e: Vec3 = [sx * (xAt(0) + 0.06), h - (c + ev) * s + 0.1, sz * (c + ev + 0.05)];
        const k = o.finials ? 1.22 : 1.02;
        const r: Vec3 = [sx * (xAt(1) + 0.08), top + 0.05, 0];
        b.beam(e, [e[0] + (r[0] - e[0]) * k, e[1] + (r[1] - e[1]) * k, e[2] + (r[2] - e[2]) * k], 0.1, 0.2, timber);
      }
    }
    const n = o.billets ?? 0;
    for (let i = 0; i < n; i++) b.log(0.12, 1.1, timber, { at: [-w * 0.38 + (w * 0.76 * i) / Math.max(1, n - 1), top + 0.08, 0], axis: 'z', segs: 6 });
  });
}

/**
 * Run `fn` with everything it adds cut off beyond x = `cx` (in the frame it is called in): a roof
 * sliced to show the room under it. Works for unrotated pieces, which is all it is used for.
 */
export function cutAt(b: Builder, cx: number | null, fn: () => void): void {
  if (cx === null) return fn();
  const own = b.add;
  b.add = function (this: Builder, geom, color, o, extra) {
    const g = geom.index ? geom.toNonIndexed() : geom;
    const src = g.attributes.position.array as ArrayLike<number>;
    const lim = cx - (o?.at?.[0] ?? 0);
    const out: number[] = [];
    for (let i = 0; i < src.length; i += 9) {
      const poly: number[][] = [];
      for (let k = 0; k < 3; k++) {
        const p = [src[i + k * 3], src[i + k * 3 + 1], src[i + k * 3 + 2]];
        const m = (k + 1) % 3;
        const q = [src[i + m * 3], src[i + m * 3 + 1], src[i + m * 3 + 2]];
        if (p[0] <= lim) poly.push(p);
        if (p[0] <= lim !== q[0] <= lim) {
          const f = (lim - p[0]) / (q[0] - p[0]);
          poly.push([lim, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]);
        }
      }
      for (let k = 1; k + 1 < poly.length; k++) out.push(...poly[0], ...poly[k], ...poly[k + 1]);
    }
    if (!out.length) return this;
    const cut = new THREE.BufferGeometry();
    cut.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    cut.computeVertexNormals();
    return own.call(this, cut, color, o, extra);
  } as Builder['add'];
  try {
    fn();
  } finally {
    b.add = own;
  }
}

// ------------------------------------------------------------------ a room on posts

/**
 * What fills a bay: 'shoji' (paper screens), 'shitomi' (a lattice shutter hinged up under the eave,
 * its lower half standing, a bamboo blind behind), 'sudare' (a blind only), 'wall' (plaster over a
 * boarded foot), 'plaster', 'board', 'glass' (sashes, from the 1880s), 'dark' (an open doorway seen
 * from outside) or 'open'.
 */
export type Fill = 'shoji' | 'shitomi' | 'sudare' | 'wall' | 'plaster' | 'board' | 'glass' | 'dark' | 'open';

export interface RoomSpec {
  at: Pt;
  xs: number[];
  zs: number[];
  /** Floor level, and the underside of the roof (both above the ground). */
  floor: number;
  plate: number;
  timber: number;
  /** One fill for the whole side, or one for each bay (left to right along +x, or along +z). */
  sides: Partial<Record<Side, Fill | Fill[]>>;
  /** Head of the screens above the floor (default 1.85). */
  lintel?: number;
  /** Half width of a post (default 0.08), round posts for the old houses. */
  r?: number;
  round?: boolean;
  plaster?: number;
  /** Colour of the floor seen through open bays (default the timber). */
  mat?: number;
  /** Posts under the floor go down this far below the ground (a room over water). */
  down?: number;
  /** Boards close the space under the floor (kitchens, stores). */
  skirt?: boolean;
  collide?: boolean;
  /** Fewer lines: screens without their middle bars, no footing stones (for large compounds). */
  plain?: boolean;
}

/** A room on posts: frame, raised floor and the filling of every bay, in a handful of merged pieces. */
export function room(b: Builder, s: RoomSpec): void {
  const { xs, zs, floor, plate, timber } = s;
  const r = s.r ?? 0.08, lintel = floor + (s.lintel ?? 1.85);
  const [x0, x1] = [xs[0], xs[xs.length - 1]], [z0, z1] = [zs[0], zs[zs.length - 1]];
  const wood = new Bag(), paper = new Bag(), plaster = new Bag(), board = new Bag(), dark = new Bag(), blind = new Bag(), stone = new Bag(), glass = new Bag();
  const foot = -(s.down ?? 0);
  const post = (x: number, z: number) => {
    if (!s.round) wood.box(WORLD, x - r, x + r, foot, plate, z - r, z + r, false, false);
    else for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 6.2832, c = ((k + 1) / 6) * 6.2832;
      wood.quad([x + Math.cos(a) * r, foot, z + Math.sin(a) * r], [x + Math.cos(c) * r, foot, z + Math.sin(c) * r], [x + Math.cos(c) * r, plate, z + Math.sin(c) * r], [x + Math.cos(a) * r, plate, z + Math.sin(a) * r]);
    }
    if (!s.down && !s.plain) stone.box(WORLD, x - r * 2, x + r * 2, 0, 0.1, z - r * 2, z + r * 2);
  };
  xs.forEach((x) => { post(x, z0); post(x, z1); });
  zs.slice(1, -1).forEach((z) => { post(x0, z); post(x1, z); });
  // the beam on the post tops
  wood.box(WORLD, x0 - 0.15, x1 + 0.15, plate - 0.22, plate, z1 - 0.1, z1 + 0.1, true);
  wood.box(WORLD, x0 - 0.15, x1 + 0.15, plate - 0.22, plate, z0 - 0.1, z0 + 0.1, true);
  for (const x of [x0, x1]) wood.box(WORLD, x - 0.1, x + 0.1, plate - 0.22, plate, z0, z1, true);
  const deck = new Bag();
  deck.box(WORLD, x0 - 0.05, x1 + 0.05, floor - 0.16, floor, z0 - 0.05, z1 + 0.05, true);
  deck.add(b, s.mat ?? tint(timber, 0.05), { at: [s.at[0], 0, s.at[1]] });

  for (const side of ['+z', '-z', '+x', '-x'] as Side[]) {
    const spec = s.sides[side] ?? 'wall';
    const lines = side === '+z' || side === '-z' ? xs : zs;
    const f = sideFrame(side, x0, x1, z0, z1);
    for (let i = 0; i + 1 < lines.length; i++) {
      const fill = Array.isArray(spec) ? spec[Math.min(i, spec.length - 1)] : spec;
      const a = lines[i] + r, c = lines[i + 1] - r, m = (a + c) / 2;
      const top = plate - 0.2;
      if (s.skirt && fill !== 'dark') board.rect(f, a, c, 0.05, floor - 0.1, -0.02);
      if (fill === 'open') {
        wood.box(f, a, c, lintel, lintel + 0.12, -0.05, 0.05, true);
        continue;
      }
      if (fill === 'wall' || fill === 'plaster' || fill === 'board') {
        const waist = fill === 'wall' ? floor + 0.85 : fill === 'board' ? top : floor;
        if (waist > floor) {
          board.rect(f, a, c, floor, waist, 0.03);
          if (!s.plain) for (let k = 1; k < 3; k++) wood.rect(f, a + ((c - a) * k) / 3 - 0.025, a + ((c - a) * k) / 3 + 0.025, floor, waist, 0.045);
        }
        if (waist < top) plaster.rect(f, a, c, waist, top, 0);
        wood.rect(f, a, c, waist - 0.05, waist + 0.05, 0.05);
        continue;
      }
      // everything else has a lintel with plaster over it
      if (lintel < top - 0.05) plaster.rect(f, a, c, lintel, top, 0);
      wood.rect(f, a, c, lintel - 0.02, lintel + 0.1, 0.07);
      wood.quad(f(a, lintel - 0.02, 0), f(c, lintel - 0.02, 0), f(c, lintel - 0.02, 0.07), f(a, lintel - 0.02, 0.07));
      if (fill === 'dark') dark.rect(f, a, c, 0.04, lintel, -0.12);
      if (fill === 'shoji' || fill === 'glass') {
        const low = fill === 'shoji' ? 0.3 : 0.55;
        (fill === 'shoji' ? paper : glass).rect(f, a, m, floor + low, lintel, 0);
        (fill === 'shoji' ? paper : glass).rect(f, m, c, floor + low, lintel, 0.035);
        board.rect(f, a, c, floor, floor + low, 0.02);
        for (const [p, q, w] of [[a, m, 0.02], [m, c, 0.055]] as [number, number, number][]) {
          wood.rect(f, p, p + 0.05, floor, lintel, w);
          wood.rect(f, q - 0.05, q, floor, lintel, w);
          wood.rect(f, p, q, floor + low - 0.03, floor + low + 0.03, w);
          const mid = (p + q) / 2;
          if (fill === 'shoji' && !s.plain) wood.rect(f, mid - 0.012, mid + 0.012, floor + low, lintel, w);
          for (const k of fill === 'shoji' && !s.plain ? [0.33, 0.66] : [0.5]) wood.rect(f, p, q, floor + low + (lintel - floor - low) * k - 0.012, floor + low + (lintel - floor - low) * k + 0.012, w);
        }
      }
      if (fill === 'shitomi' || fill === 'sudare') {
        dark.rect(f, a, c, floor, lintel, -0.3);
        blind.rect(f, a, c, floor + 0.95, lintel, -0.08);
        blind.rect(f, a, c, lintel - 0.12, lintel, -0.04);
      }
      if (fill === 'shitomi') {
        // the lower leaf, black lattice on boards, and the upper one hooked up level under the eave
        const hh = 0.82, y1 = lintel - 0.03;
        board.rect(f, a, c, floor, floor + hh, 0.02);
        const L = lintel - floor - hh;
        const tilt = (k: number): [number, number] => [y1 + 0.16 * k, 0.06 + L * k];
        const [ya, wa] = tilt(0), [yb, wb] = tilt(1);
        board.quad(f(a, ya, wa), f(c, ya, wa), f(c, yb, wb), f(a, yb, wb));
        for (let k = 0; k <= 4; k++) {
          const u = a + ((c - a - 0.05) * k) / 4;
          wood.rect(f, u, u + 0.05, floor, floor + hh, 0.045);
          wood.quad(f(u, ya - 0.03, wa), f(u + 0.05, ya - 0.03, wa), f(u + 0.05, yb - 0.03, wb), f(u, yb - 0.03, wb));
        }
        for (let k = 0; k <= 3; k++) {
          wood.rect(f, a, c, floor + ((hh - 0.05) * k) / 3, floor + ((hh - 0.05) * k) / 3 + 0.05, 0.045);
          const [y, w] = tilt(k / 3);
          wood.quad(f(a, y - 0.03, w - 0.05), f(c, y - 0.03, w - 0.05), f(c, y - 0.03, w), f(a, y - 0.03, w));
        }
      }
    }
  }
  const o = { at: [s.at[0], 0, s.at[1]] as Vec3 };
  stone.add(b, P.ishigaki, o);
  wood.add(b, timber, o);
  board.add(b, P.sugiBoard, o);
  plaster.add(b, s.plaster ?? P.shikkui, o);
  paper.add(b, P.shojiPaper, { ...o, jitter: false });
  glass.add(b, P.windowDark, { ...o, jitter: false });
  dark.add(b, P.black, { ...o, jitter: false });
  blind.add(b, mix(P.bamboo, P.reed, 0.4), o);
  if (s.collide ?? true) b.collider(x1 - x0, z1 - z0, { at: [s.at[0] + (x0 + x1) / 2, 0, s.at[1] + (z0 + z1) / 2] });
}

/** Lines `n` bays of `w` wide, centred on 0. */
export const grid = (n: number, w: number): number[] => Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * w);

/** A gabled covered corridor on posts from (x, z0) to (x, z1) or (x0, z) to (x1, z), its floor at `floor`. */
export function corridor(b: Builder, p: Pt, q: Pt, o: { w: number; floor: number; plate: number; timber: number; roof: number; h?: number; edge?: number; blinds?: boolean; closed?: boolean; down?: number; every?: number; over?: number }): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const mid: Vec3 = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2];
  const rotY = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? 0 : Math.PI / 2;
  b.group({ at: mid, rotY }, () => {
    const W = new Bag(), F = new Bag(), B = new Bag();
    const n = Math.max(1, Math.round(len / (o.every ?? 2.2)));
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
      const x = -len / 2 + (len * i) / n, z = s * (o.w / 2 - 0.08);
      W.box(WORLD, x - 0.07, x + 0.07, -(o.down ?? 0), o.plate, z - 0.07, z + 0.07, false, false);
    }
    F.box(WORLD, -len / 2, len / 2, o.floor - 0.14, o.floor, -o.w / 2, o.w / 2, true);
    for (const s of [-1, 1]) {
      const z = s * (o.w / 2 - 0.08);
      W.box(WORLD, -len / 2, len / 2, o.plate - 0.16, o.plate, z - 0.06, z + 0.06, true);
      if (o.closed) B.box(WORLD, -len / 2, len / 2, o.floor, o.plate - 0.1, z - 0.02, z + 0.02);
      else {
        W.box(WORLD, -len / 2, len / 2, o.floor + 0.62, o.floor + 0.69, z - 0.04, z + 0.04, true);
        W.box(WORLD, -len / 2, len / 2, o.floor + 0.3, o.floor + 0.35, z - 0.03, z + 0.03, true);
      }
    }
    F.add(b, tint(o.timber, 0.05));
    W.add(b, o.timber);
    B.add(b, P.shikkui);
    b.gable(len, o.w, o.h ?? o.w * 0.36, o.roof, { at: [0, o.plate, 0], overhang: o.over ?? 0.55, thick: o.edge ?? 0.16, wall: o.timber });
  });
}

/** A plank footbridge from p to q: level, or humped by `rise`, with an optional rail. */
export function bridge(b: Builder, p: Pt, q: Pt, o: { w: number; rise?: number; y?: number; color: number; bed?: number; rail?: number; down?: number; thick?: number; n?: number; posts?: number }): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const rotY = Math.atan2(q[0] - p[0], q[1] - p[1]);
  const y0 = o.y ?? 0.08, rise = o.rise ?? 0, n = rise ? o.n ?? 8 : 1, t = o.thick ?? 0.14;
  const at: Vec3 = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2];
  const H = (z: number) => y0 + rise * (1 - (2 * z / len) ** 2);
  b.group({ at, rotY }, () => {
    const D = new Bag(), T = new Bag(), R = new Bag();
    for (let i = 0; i < n; i++) {
      const za = -len / 2 + (len * i) / n, zb = za + len / n, ya = H(za), yb = H(zb), w = o.w / 2;
      D.quad([-w, ya, za], [w, ya, za], [w, yb, zb], [-w, yb, zb]);
      D.quad([-w, ya - t, za], [w, ya - t, za], [w, yb - t, zb], [-w, yb - t, zb]);
      for (const s of [-1, 1]) {
        T.quad([s * w, ya + 0.02, za], [s * w, yb + 0.02, zb], [s * w, yb - t - 0.08, zb], [s * w, ya - t - 0.08, za]);
        if (o.rail !== undefined) for (const [h, k] of [[0.78, 0.1], [0.42, 0.07]]) {
          const e = s * (w - 0.06);
          R.quad([e - k / 2, ya + h + k, za], [e + k / 2, ya + h + k, za], [e + k / 2, yb + h + k, zb], [e - k / 2, yb + h + k, zb]);
          for (const d of [-1, 1]) R.quad([e + (d * k) / 2, ya + h, za], [e + (d * k) / 2, yb + h, zb], [e + (d * k) / 2, yb + h + k, zb], [e + (d * k) / 2, ya + h + k, za]);
        }
      }
    }
    for (const s of [-1, 1]) for (const e of [-1, 1]) T.quad([-o.w / 2, H(e * len / 2), e * len / 2], [o.w / 2, H(e * len / 2), e * len / 2], [o.w / 2, H(e * len / 2) - t * s, e * len / 2], [-o.w / 2, H(e * len / 2) - t * s, e * len / 2]);
    const m = o.posts ?? Math.max(2, Math.round(len / 2));
    for (let i = 0; i <= m; i++) {
      const z = -len / 2 + 0.1 + ((len - 0.2) * i) / m;
      for (const s of [-1, 1]) {
        const x = s * (o.w / 2 - 0.06);
        if (o.rail !== undefined) R.box(WORLD, x - 0.07, x + 0.07, H(z), H(z) + (i % m ? 0.86 : 1.05), z - 0.07, z + 0.07);
        if (o.down && i % m) T.box(WORLD, x - 0.08, x + 0.08, -o.down, H(z) - t, z - 0.08, z + 0.08, false, false);
      }
    }
    D.add(b, o.bed ?? o.color);
    T.add(b, tint(o.color, -0.06));
    R.add(b, o.rail ?? o.color);
  });
  b.deck(o.w, len, y0 + rise, { at, rotY, ...(rise ? { yEnds: y0 } : {}) });
}

/** Tatami laid on a floor: pale green mats with dark cloth edges, two mats' length to a course. */
export function mats(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number): void {
  const M = new Bag(), E = new Bag();
  const nz = Math.max(1, Math.round((z1 - z0) / 0.97)), nx = Math.max(1, Math.round((x1 - x0) / 1.94));
  M.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]);
  const line = (a: number, c: number, p: number, q: number) => E.quad([a, y + 0.012, p], [a, y + 0.012, q], [c, y + 0.012, q], [c, y + 0.012, p]);
  for (let j = 0; j <= nz; j++) line(x0, x1, z0 + ((z1 - z0) * j) / nz - 0.03, z0 + ((z1 - z0) * j) / nz + 0.03);
  for (let j = 0; j < nz; j++) for (let i = 1; i < nx + (j % 2); i++) {
    const x = x0 + ((x1 - x0) * (i - (j % 2) * 0.5)) / nx;
    line(x - 0.03, x + 0.03, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz);
  }
  M.add(b, P.tatami, { jitter: false });
  E.add(b, mix(P.norenIndigo, P.black, 0.4), { jitter: false });
}

/** Stepping stones along a line. */
export function steppingStones(b: Builder, pts: Pt[], every = 0.75, seed = 3, y = 0.0): void {
  const R = rng(seed);
  let left = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (; left < len; left += every) {
      const t = left / len, r = 0.24 + R() * 0.1;
      b.cyl(r, 0.09, tint(P.ishigaki, (R() - 0.5) * 0.08), { at: [p[0] + (q[0] - p[0]) * t + (R() - 0.5) * 0.25, y, p[1] + (q[1] - p[1]) * t + (R() - 0.5) * 0.25], segs: 6, rTop: r * 0.9, rotY: R() * 6 });
    }
    left -= len;
  }
}
