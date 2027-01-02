import { P, facingAngle, mix, mulberry32, tint, type AshlarOpts, type Builder, type Facing, type IndianArch, type WallOpening } from '@ah/kit';
import * as THREE from 'three';

/** Helpers of the hall lineage. Everything is given in the building's own metres, as plan rectangles. */

export type Side = '+z' | '-z' | '+x' | '-x';
export type V3 = [number, number, number];
export interface Rect { x0: number; x1: number; z0: number; z1: number }
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });
export const inset = (r: Rect, t: number): Rect => rect(r.x0 + t, r.x1 - t, r.z0 + t, r.z1 - t);
const cx = (r: Rect) => (r.x0 + r.x1) / 2;
const cz = (r: Rect) => (r.z0 + r.z1) / 2;

/** A plain block on a plan rectangle. */
export function slab(b: Builder, r: Rect, y: number, h: number, color: number, o: { mat?: 'glass' | 'matte'; glow?: boolean } = {}) {
  b.box(r.x1 - r.x0, h, r.z1 - r.z0, color, { at: [cx(r), y, cz(r)], jitter: false, ...o });
}

/** An opening named by the side it is seen from and its place along X or Z in the building's own frame. */
export interface Op extends Omit<WallOpening, 'side' | 'x'> { s: Side; p: number }
export const op = (s: Side, p: number, w: number, h: number, sill = 0, o: Partial<Op> = {}): Op => ({ s, p, w, h, sill, ...o });
/** A doorway or window cut right through. */
export const hole = (s: Side, p: number, w: number, h: number, sill = 0, shape?: IndianArch): Op => ({ s, p, w, h, sill, shape, through: true });

export interface WallOpts extends Omit<AshlarOpts, 'at' | 'openings' | 'facing'> { ops?: Op[]; solid?: boolean }
/**
 * A wall (or a whole block) on a plan rectangle, plain unless a manner is given. It blocks walkers, except at
 * doorways cut through it, unless it stands off the ground or `solid` is false.
 */
export function wall(b: Builder, r: Rect, y: number, h: number, color: number, o: WallOpts = {}) {
  const { ops = [], solid, ...rest } = o;
  // a doorway as high as the wall (a wall cut down to look in) parts it in two
  const gap = ops.find((q) => q.through && !q.sill && q.h > h - 0.12 && (r.x1 - r.x0 >= r.z1 - r.z0 ? q.s.endsWith('z') : q.s.endsWith('x')));
  if (gap) {
    const more = { ...o, ops: ops.filter((q) => q !== gap) }, a = gap.p - gap.w / 2, c = gap.p + gap.w / 2, ax = gap.s.endsWith('z');
    const lies = (lo: number, hi: number) => ({ ...more, ops: more.ops.filter((q) => q.p > lo && q.p < hi) });
    wall(b, ax ? rect(r.x0, a, r.z0, r.z1) : rect(r.x0, r.x1, r.z0, a), y, h, color, lies(ax ? r.x0 : r.z0, a));
    wall(b, ax ? rect(c, r.x1, r.z0, r.z1) : rect(r.x0, r.x1, c, r.z1), y, h, color, lies(c, ax ? r.x1 : r.z1));
    return;
  }
  const X = cx(r), Z = cz(r), w = r.x1 - r.x0, d = r.z1 - r.z0;
  const openings = ops.filter((q) => q.sill! < h && (!q.sill || q.sill + q.h <= h + 0.01)).map(({ s, p, ...q }) => ({ side: s, x: s === '+z' ? p - X : s === '-z' ? X - p : s === '+x' ? Z - p : p - Z, ...q }));
  b.ashlar(w, h, d, color, { manner: 'plain', jitter: false, ...rest, at: [X, y, Z], openings });
  if (solid === false || y > 0.9) return;
  const alongX = w >= d;
  const doors = ops.filter((q) => q.through && (q.sill ?? 0) < 0.4 && (alongX ? q.s.endsWith('z') : q.s.endsWith('x'))).sort((a, c) => a.p - c.p);
  let from = alongX ? r.x0 : r.z0;
  const put = (to: number) => {
    if (to - from > 0.1) alongX ? b.collider(to - from, d, { at: [(from + to) / 2, 0, Z] }) : b.collider(w, to - from, { at: [X, 0, (from + to) / 2] });
  };
  for (const q of doors) { put(q.p - q.w / 2); from = q.p + q.w / 2; }
  put(alongX ? r.x1 : r.z1);
}

/** Paving: a slab with a few joints drawn across it. */
export function paving(b: Builder, r: Rect, y: number, color: number, cell = 1.2) {
  slab(b, r, y, 0.06, color);
  const j = tint(color, -0.08), nx = Math.round((r.x1 - r.x0) / cell), nz = Math.round((r.z1 - r.z0) / cell);
  const f = new Flat();
  for (let i = 1; i < nx; i++) { const x = r.x0 + ((r.x1 - r.x0) * i) / nx; f.rect(j, 0, x - 0.02, x + 0.02, r.z0, r.z1); }
  for (let i = 1; i < nz; i++) { const z = r.z0 + ((r.z1 - r.z0) * i) / nz; f.rect(j, 0, r.x0, r.x1, z - 0.02, z + 0.02); }
  f.put(b, [0, y + 0.068, 0]);
}

/** Dressed blocks at a corner, long and short in turn. `sx`, `sz` say which corner: the wall lies on the other side. */
export function quoins(b: Builder, x: number, z: number, sx: number, sz: number, h: number, color: number, y = 0, course = 0.5) {
  const n = Math.round(h / course), c = h / n;
  for (let i = 0; i < n; i++) {
    const a = i % 2 ? 1.0 : 0.55, d = i % 2 ? 0.55 : 1.0;
    b.box(a, c - 0.03, d, i % 3 ? color : tint(color, -0.035), { at: [x - sx * (a / 2 - 0.05), y + i * c, z - sz * (d / 2 - 0.05)], jitter: false });
  }
}


// ------------------------------------------------------------------ cheap merged pieces

const STILL = { jitter: false as const };

/** Polygons and blocks gathered into one piece of one colour. */
export class Sheet {
  pos: number[] = [];
  /** A convex polygon, counter-clockwise as seen from outside. */
  poly(...p: V3[]): this {
    for (let i = 1; i + 1 < p.length; i++) this.pos.push(...p[0], ...p[i], ...p[i + 1]);
    return this;
  }
  /** Centre x, foot y, centre z, then width, height, depth. No underside unless asked for: 10 or 12 triangles. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, under = false): this {
    const [a, c, e, f, g, i] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
    this.poly([a, e, i], [c, e, i], [c, f, i], [a, f, i]).poly([c, e, g], [a, e, g], [a, f, g], [c, f, g]);
    this.poly([c, e, i], [c, e, g], [c, f, g], [c, f, i]).poly([a, e, g], [a, e, i], [a, f, i], [a, f, g]);
    this.poly([a, f, i], [c, f, i], [c, f, g], [a, f, g]);
    return under ? this.poly([a, e, g], [c, e, g], [c, e, i], [a, e, i]) : this;
  }
  /**
   * A flat outline `out` in front of a wall face. Points are [p, y], p along X or Z in the building's own frame;
   * give them so that they run counter-clockwise with p to the right and y up.
   */
  on(s: Side, face: number, pts: [number, number][], out = 0.04): this {
    const q = s === '+z' || s === '+x' ? 1 : -1, d = face + out * q;
    const l = pts.map(([p, y]): V3 => (s.endsWith('z') ? [p, y, d] : [d, y, p]));
    return this.poly(...(s === '+z' || s === '-x' ? l : l.reverse()));
  }
  put(b: Builder, color: number, o: { at?: V3; rotY?: number; glow?: boolean; mat?: 'glass' } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { ...STILL, ...o });
  }
}

/** Outlines for `Sheet.on`: a rectangle and an arch-headed panel standing at p, y. */
export const pane = (p: number, y: number, w: number, h: number): [number, number][] => [[p - w / 2, y], [p + w / 2, y], [p + w / 2, y + h], [p - w / 2, y + h]];
export function arched(p: number, y: number, w: number, h: number, n = 6): [number, number][] {
  const r = w / 2, out: [number, number][] = [[p - r, y], [p + r, y]];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; out.push([p + Math.cos(a) * r, y + h - r + Math.sin(a) * r]); }
  return out;
}

/** The wall over a row of supports: n round arches along X. The supports are separate. About 30 triangles an arch. */
export function archRow(b: Builder, len: number, n: number, color: number, o: { at: V3; rotY?: number; spring: number; top: number; t?: number; pier?: number; k?: number; ring?: number }): void {
  const S = new Sheet(), R = new Sheet(), t = (o.t ?? 0.6) / 2, p = len / n, pier = o.pier ?? 0.7, a = (p - pier) / 2, k = o.k ?? 6, y0 = o.spring, y1 = o.top;
  const c = Array.from({ length: k + 1 }, (_, i): [number, number] => { const g = Math.PI * (1 - i / k); return [Math.cos(g) * a, Math.sin(g) * a]; });
  for (let i = 0; i < n; i++) {
    const m = -len / 2 + (i + 0.5) * p;
    for (let j = 0; j < k; j++) {
      const [u, v] = c[j], [w, q] = c[j + 1];
      S.poly([m + u, y0 + v, t], [m + w, y0 + q, t], [m + w, y1, t], [m + u, y1, t]).poly([m + w, y0 + q, -t], [m + u, y0 + v, -t], [m + u, y1, -t], [m + w, y1, -t]);
      S.poly([m + u, y0 + v, -t], [m + w, y0 + q, -t], [m + w, y0 + q, t], [m + u, y0 + v, t]);
      if (o.ring) { const e = 1 + 0.26 / a; for (const z of [t + 0.03, -t - 0.03]) R.poly([m + u, y0 + v, z], [m + w, y0 + q, z], [m + w * e, y0 + q * e, z], [m + u * e, y0 + v * e, z]); }
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + i * p, l = i ? x - pier / 2 : x, r = i < n ? x + pier / 2 : x;
    S.poly([l, y0, -t], [r, y0, -t], [r, y0, t], [l, y0, t]).poly([l, y0, t], [r, y0, t], [r, y1, t], [l, y1, t]).poly([r, y0, -t], [l, y0, -t], [l, y1, -t], [r, y1, -t]);
  }
  S.poly([-len / 2, y1, t], [len / 2, y1, t], [len / 2, y1, -t], [-len / 2, y1, -t]);
  S.poly([-len / 2, y0, -t], [-len / 2, y0, t], [-len / 2, y1, t], [-len / 2, y1, -t]).poly([len / 2, y0, t], [len / 2, y0, -t], [len / 2, y1, -t], [len / 2, y1, t]);
  S.put(b, color, { at: o.at, rotY: o.rotY });
  if (o.ring) R.put(b, o.ring, { at: o.at, rotY: o.rotY });
}

/** Rows of abstract strokes: an inscription without letters. `at` is the foot of the middle of the rows, on a wall face. */
export function strokes(b: Builder, w: number, rows: number, h: number, color: number, at: V3, facing: Facing = '+z'): void {
  const S = new Sheet();
  for (let r = 0; r < rows; r++) {
    const n = Math.max(2, Math.round(w / (h * 0.8)));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (w * (i + 0.5)) / n, y = r * h;
      S.on('+z', 0, pane(x, y + h * 0.16, h * 0.14, h * [0.68, 0.42, 0.56][(i + r) % 3]));
      if (i % 2) S.on('+z', 0, pane(x + h * 0.32, y + h * 0.2, h * 0.36, h * 0.13));
    }
  }
  S.put(b, color, { at, rotY: facingAngle(facing) });
}

/** Swept or paved ground, a thin sheet on the earth. */
export const yard = (b: Builder, r: Rect, color: number, y = 0.02) => slab(b, r, y, 0.04, color);

/**
 * Flat patches of colour on a floor: mosaic figures as the plainest of silhouettes, joints, paths. Points are
 * [x, z]; a level is a centimetre, to keep patches from flickering.
 */
export class Flat {
  private bags = new Map<number, number[]>();
  poly(color: number, k: number, pts: [number, number][]) {
    let l = this.bags.get(color);
    if (!l) this.bags.set(color, (l = []));
    const y = k * 0.012, f = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const [i, j, m] of f) {
      const [a, q, c] = [pts[i], pts[j], pts[m]];
      // turned so that the face looks up
      const up = (q[1] - a[1]) * (c[0] - a[0]) - (q[0] - a[0]) * (c[1] - a[1]) > 0;
      for (const v of up ? [a, q, c] : [a, c, q]) l.push(v[0], y, v[1]);
    }
    return this;
  }
  rect(color: number, k: number, x0: number, x1: number, z0: number, z1: number) { return this.poly(color, k, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]); }
  /** A regular figure: a disc, an octagon (n = 8). */
  disc(color: number, k: number, x: number, z: number, r: number, n = 12, turn = 0) {
    return this.poly(color, k, Array.from({ length: n }, (_, i) => { const a = ((i + turn) / n) * Math.PI * 2; return [x + Math.sin(a) * r, z + Math.cos(a) * r] as [number, number]; }));
  }
  frame(color: number, k: number, x0: number, x1: number, z0: number, z1: number, t: number) {
    return this.rect(color, k, x0, x1, z0, z0 + t).rect(color, k, x0, x1, z1 - t, z1).rect(color, k, x0, x0 + t, z0 + t, z1 - t).rect(color, k, x1 - t, x1, z0 + t, z1 - t);
  }
  put(b: Builder, at: V3) {
    for (const [c, l] of this.bags) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3));
      g.computeVertexNormals();
      b.add(g, c, { at, jitter: false });
    }
  }
}

/**
 * One slope of a tiled roof: a thin slab and the ridges of its cover tiles running down it. `a` and `b2` are the ends
 * of the eaves, `c` and `d` the ends of the ridge above `b2` and `a`. About 5 triangles a ridge.
 */
export function tiles(b: Builder, a: V3, b2: V3, c: V3, d: V3, color: number, step = 0.8): void {
  const S = new Sheet(), R = new Sheet(), L = Math.hypot(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]), n = Math.max(2, Math.round(L / step));
  const down = (p: V3): V3 => [p[0], p[1] - 0.14, p[2]];
  S.poly(a, b2, c, d).poly(down(b2), down(a), down(d), down(c)).poly(down(a), down(b2), b2, a).poly(down(b2), down(c), c, b2).poly(down(d), down(a), a, d);
  const mix3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const w = 0.1 / L;
  for (let i = 0; i <= n; i++) {
    const t = Math.min(1 - w, Math.max(w, i / n)), e0 = mix3(a, b2, t - w), e1 = mix3(a, b2, t + w), r0 = mix3(d, c, t - w), r1 = mix3(d, c, t + w), m0 = mix3(a, b2, t), m1 = mix3(d, c, t);
    m0[1] += 0.1; m1[1] += 0.1;
    R.poly(e0, m0, m1, r0).poly(m0, e1, r1, m1).poly(e0, e1, m0);
  }
  S.put(b, color);
  R.put(b, tint(color, 0.035));
}

/** A closed solid between two outlines of the same number of points, given foot first, both counter-clockwise from above. */
export function hull(S: Sheet, foot: V3[], head: V3[], cap = true): void {
  const n = foot.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; S.poly(foot[i], foot[j], head[j], head[i]); }
  if (cap) S.poly(...head);
}

/** A row of windows as merged panes: frame, glass, cross bars and a sill. Shared by the houses of the modern state. */
export class Windows {
  frame = new Sheet(); glass = new Sheet(); dim = new Sheet(); bar = new Sheet(); sill = new Sheet(); leaf = new Sheet();
  private k = 0;
  add(s: Side, face: number, p: number, y: number, w: number, h: number, o: { round?: boolean; sill?: boolean; leaf?: 'open' | 'shut' | 'none'; bars?: number; trim?: number } = {}): this {
    const q = s === '+z' || s === '+x' ? 1 : -1, ax = s.endsWith('z'), shape = o.round ? arched : pane, t = o.trim ?? 0.16, lh = o.round ? h - w / 2 : h;
    if (t) this.frame.on(s, face, shape(p, y - (o.sill === false ? 0 : 0.04), w + t * 2, h + t), 0.04);
    (this.k++ % 3 === 1 ? this.dim : this.glass).on(s, face, shape(p, y, w, h), 0.07);
    this.bar.on(s, face, pane(p, y, 0.06, h - 0.04), 0.09);
    for (let i = 1; i <= (o.bars ?? 1); i++) this.bar.on(s, face, pane(p, y + (lh * i) / ((o.bars ?? 1) + 1), w, 0.05), 0.09);
    if (o.sill !== false) this.sill.box(ax ? p : face + 0.08 * q, y - 0.16, ax ? face + 0.08 * q : p, ax ? w + 0.45 : 0.24, 0.12, ax ? 0.24 : w + 0.45, true);
    if (o.leaf === 'shut') this.leaf.on(s, face, pane(p, y, w, lh), 0.12);
    else if (o.leaf === 'open') for (const e of [-1, 1]) this.leaf.on(s, face, pane(p + e * (w * 0.75 + 0.06), y, w * 0.46, lh), 0.09);
    return this;
  }
  put(b: Builder, trim: number, bars: number, leaf?: number): void {
    this.frame.put(b, trim); this.sill.put(b, trim); this.bar.put(b, bars);
    this.glass.put(b, P.windowDark, { mat: 'glass' }); this.dim.put(b, tint(P.windowDark, 0.04), { mat: 'glass', glow: false });
    this.leaf.put(b, leaf ?? P.shutterGreen, { glow: false });
  }
}

/** Small heaps of fallen stone and brick, merged: about 8 triangles a lump. */
export function rubbleHeap(b: Builder, list: [number, number, number, number][], color: number, seed = 5): void {
  const S = new Sheet(), rnd = mulberry32(seed);
  for (const [x, z, r, h] of list) {
    const n = 7, ring: V3[] = [], top: V3[] = [];
    for (let i = 0; i < n; i++) { const a = -(i / n) * Math.PI * 2, q = r * (0.75 + rnd() * 0.4); ring.push([x + Math.cos(a) * q, 0, z + Math.sin(a) * q]); top.push([x + Math.cos(a) * q * 0.6, h * (0.42 + rnd() * 0.45), z + Math.sin(a) * q * 0.6]); }
    hull(S, ring, top, false);
    for (let i = 0; i < n; i++) S.poly(top[i], top[(i + 1) % n], [x + r * 0.15, h * 0.95, z - r * 0.1]);
  }
  S.put(b, color);
}

/** A seated or standing figure is never modelled: this is a statue as a plain draped block on its base. */
export function drapedBlock(b: Builder, at: V3, h: number, color: number, base = 1.1): void {
  const [x, y, z] = at, S = new Sheet(), D = new Sheet();
  S.box(x, y, z, 0.95, base, 0.8).box(x, y + base, z, 1.08, 0.1, 0.92);
  const o = (w: number, d: number, yy: number): V3[] => [[x - w / 2, yy, z + d / 2], [x + w / 2, yy, z + d / 2], [x + w / 2, yy, z - d / 2], [x - w / 2, yy, z - d / 2]];
  const y0 = y + base + 0.1;
  hull(D, o(0.62, 0.5, y0), o(0.5, 0.4, y0 + h * 0.5), false);
  hull(D, o(0.5, 0.4, y0 + h * 0.5), o(0.62, 0.36, y0 + h * 0.8), true);
  hull(D, o(0.24, 0.24, y0 + h * 0.8), o(0.22, 0.24, y0 + h), true);
  S.put(b, tint(color, -0.05)); D.put(b, color);
}

// ------------------------------------------------------------------ the palace and the hall in its ruins

/**
 * The plan that `megaron-palace` and `narrow-megaron` share, so that what survives of the one stands in the same
 * place in the other. The hall opens to +Z. Sizes of hall, anteroom and porch follow Doerpfeld's measures at Tiryns.
 */
export const PAL = {
  /** Outer edge of the palace. */
  X: 17, Z0: -18.6, Z1: 18.2,
  /** Half the clear width of hall, anteroom and porch; thickness of their walls. */
  hx: 4.9, t: 1.0,
  /** Hall, anteroom and porch from back to front, clear of the walls. */
  hall: [-17.6, -5.8] as [number, number],
  ante: [-4.8, -0.2] as [number, number],
  porch: [0.7, 5.3] as [number, number],
  /** The hearth's middle and radius, the four columns' spacing, the porch columns. */
  hearth: [0, -11.7] as [number, number], hr: 1.65, sp: 5.0,
  /** Outer face of the corridors on both sides. */
  cx: 7.6,
  /** The court: half its width to the back wall of its colonnades, front edge; the altar. */
  court: 9.9, cz: 17.4, altar: [0, 13.2] as [number, number],
  /** The throne against the right wall, as one enters. */
  throne: [4.25, -11.7] as [number, number],
  floor: 0.45,
};

/** Colours of the palace, fresh and after the fire. */
export const PCOL = { wall: P.stucco, stone: mix(P.rubble, P.citadelStone, 0.4), burnt: mix(P.mudbrick, P.frescoRed, 0.28), base: P.porosStone };

/** A wall of the palace: its place, height, openings, and the part it belongs to. */
export interface PalWall { r: Rect; h: number; ops?: Op[]; zone: 'hall' | 'cross' | 'right' | 'left' | 'court' }
const MEG = 5.4, WING = 3.4;
export const PH = { meg: MEG, wing: WING };
export const palaceWalls: PalWall[] = (() => {
  const { X, Z0, Z1, hx, t, cx, court, cz, hall, ante, porch } = PAL, o = hx + t, T = 0.7, l: PalWall[] = [];
  const add = (zone: PalWall['zone'], r: Rect, h: number, ops?: Op[]) => l.push({ zone, r, h, ops });
  // the great hall, its anteroom and porch in one line
  add('left', rect(-o, -hx, Z0, porch[1]), MEG, [hole('-x', -2.5, 1.1, 2.3, 0.45)]);
  add('hall', rect(hx, o, Z0, porch[1]), MEG, [hole('+x', -2.5, 1.1, 2.3, 0.45)]);
  add('left', rect(-hx, hx, Z0, hall[0]), MEG);
  add('cross', rect(-hx, hx, hall[1], ante[0]), MEG, [hole('+z', 0, 2.0, 3.1, 0.45)]);
  add('cross', rect(-hx, hx, ante[1], porch[0]), MEG, [-3.1, 0, 3.1].map((x) => hole('+z', x, 1.7, 3.1, 0.45)));
  // the left wing: corridor, stores, the bath, rooms of service
  add('left', rect(-X, -o, Z0, Z0 + T), WING);
  add('left', rect(-X, -X + T, Z0 + T, Z1), WING, [op('-x', -14, 0.5, 0.6, 2.2, { color: tint(P.stucco, -0.55) }), op('-x', 1.5, 0.5, 0.6, 2.2, { color: tint(P.stucco, -0.55) }), op('-x', 11, 0.5, 0.6, 2.2, { color: tint(P.stucco, -0.55) })]);
  add('left', rect(-cx - T, -cx, Z0 + T, porch[1]), WING, [hole('-x', -14, 1.1, 2.2), hole('-x', -8, 1.1, 2.2), hole('-x', -2.5, 1.0, 2.2), hole('-x', 2.8, 1.0, 2.2)]);
  for (const z of [-11, -4.8, 0.2]) add('left', rect(-X + T, -cx - T, z, z + 0.6), WING, z === 0.2 ? [hole('+z', -14.6, 1.0, 2.2)] : []);
  add('left', rect(-13.1, -12.5, -4.2, 0.2), WING, [hole('-x', -1.2, 0.9, 2.1)]);
  // the right wing: corridor, a smaller hall with its porch and yard, stores
  add('right', rect(o, X, Z0, Z0 + T), WING);
  add('right', rect(X - T, X, Z0 + T, Z1), WING, [hole('+x', -3.5, 1.2, 2.2)]);
  add('right', rect(cx, cx + T, Z0 + T, porch[1]), WING, [hole('+x', -3.5, 1.1, 2.2), hole('+x', 2.8, 1.0, 2.2)]);
  add('right', rect(cx + T, X - T, -10.6, -10), WING, [hole('+z', 12.2, 1.3, 2.2)]);
  add('right', rect(cx + T, X - T, 0.2, 0.8), WING);
  // round the court
  for (const s of [-1, 1]) {
    const zone = s < 0 ? 'left' : 'right';
    add('court', s < 0 ? rect(-X + T, -o, porch[1], porch[1] + T) : rect(o, X - T, porch[1], porch[1] + T), WING, [hole('+z', s * 6.75, 1.1, 2.2)]);
    add(zone, s < 0 ? rect(-court - T, -court, porch[1] + T, cz) : rect(court, court + T, porch[1] + T, cz), WING, [hole(s < 0 ? '+x' : '-x', 9, 1.1, 2.2), hole(s < 0 ? '+x' : '-x', 14.6, 1.1, 2.2)]);
    add(zone, s < 0 ? rect(-X + T, -court - T, 11.6, 12.2) : rect(court + T, X - T, 11.6, 12.2), WING);
  }
  add('court', rect(-X + T, X - T, cz, Z1), WING, [hole('+z', 0, 2.4, 2.6)]);
  return l;
})();
/** Draw one of them: standing to `h` (its full height by default), or broken down by `ruin`. */
export function palaceWall(b: Builder, w: PalWall, o: { h?: number; ruin?: number; seed?: number; color?: number } = {}): void {
  const h = Math.min(w.h, o.h ?? w.h), alongX = w.r.x1 - w.r.x0 >= w.r.z1 - w.r.z0, long = Math.max(w.r.x1 - w.r.x0, w.r.z1 - w.r.z0);
  wall(b, w.r, 0, h, PCOL.stone, {
    ops: w.ops?.filter((q) => (o.ruin ? q.through : true)).map((q) => (q.through ? { ...q, sill: 0, h: q.h + (q.sill ?? 0) } : q)),
    ...(o.ruin ? { manner: 'rubble' as const, course: 0.7, stone: 1.6, stones: Math.round(long * 0.95), only: alongX ? ['+z', '-z'] as Side[] : ['+x', '-x'] as Side[], ruin: o.ruin, seed: o.seed ?? 1 } : { upper: { from: 0.55, color: o.color ?? PCOL.wall } }),
  });
}

/**
 * One slope of a tiled roof about the middle [x, z], facing `s`: from the eave, `D` out at height y0 and running from a0 to
 * a1 (along X or Z), up to an inner line D1 out at y1 from i0 to i1. The rows of cover tiles run straight up and stop at the
 * hips. `edge` shows the thickness at the two sides, for gables and for a roof cut open.
 */
export function slope(b: Builder, s: Side, c: [number, number], o: { D: number; D1: number; y0: number; y1: number; a: [number, number]; i: [number, number]; step?: number; color: number; t?: number; under?: number }): void {
  const q = s === '+z' || s === '+x' ? 1 : -1, ax = s.endsWith('z'), t = o.t ?? 0.16;
  const at = (p: number, u: number, n: number): V3 => { const d = q * (o.D + (o.D1 - o.D) * u), y = o.y0 + (o.y1 - o.y0) * u + n; return ax ? [c[0] + p, y, c[1] + d] : [c[0] + d, y, c[1] + p]; };
  const T = new Sheet(), R = new Sheet(), U = new Sheet(), flip = !(s === '+z' || s === '-x');
  const f = (S: Sheet, ...p: V3[]) => S.poly(...(flip ? p.reverse() : p));
  const [a0, a1] = o.a, [i0, i1] = o.i;
  f(T, at(a0, 0, t), at(a1, 0, t), at(i1, 1, t), at(i0, 1, t)); f(U, at(a1, 0, 0), at(a0, 0, 0), at(i0, 1, 0), at(i1, 1, 0));
  f(T, at(a0, 0, 0), at(a1, 0, 0), at(a1, 0, t), at(a0, 0, t)); f(T, at(a1, 0, 0), at(i1, 1, 0), at(i1, 1, t), at(a1, 0, t)); f(T, at(i0, 1, 0), at(a0, 0, 0), at(a0, 0, t), at(i0, 1, t));
  const n = Math.max(2, Math.round((a1 - a0) / (o.step ?? 0.8))), w = 0.1;
  for (let k = 0; k <= n; k++) {
    const p = Math.min(a1 - w, Math.max(a0 + w, a0 + ((a1 - a0) * k) / n));
    const u = p < i0 ? (p - a0) / (i0 - a0) : p > i1 ? (a1 - p) / (a1 - i1) : 1;
    if (u < 0.05) continue;
    f(R, at(p - w, 0, t), at(p, 0, t + 0.1), at(p, u, t + 0.1), at(p - w, u, t)); f(R, at(p, 0, t + 0.1), at(p + w, 0, t), at(p + w, u, t), at(p, u, t + 0.1)); f(R, at(p - w, 0, t), at(p + w, 0, t), at(p, 0, t + 0.1));
  }
  T.put(b, o.color); R.put(b, tint(o.color, 0.04)); U.put(b, o.under ?? P.oak);
}
