import { P, facingAngle, tint, type AshlarOpts, type Builder, type Facing, type IndianArch, type WallOpening } from '@ah/kit';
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

/** Four low walls round the edge of a rectangle: a parapet, a kerb or a screen. `skip` leaves sides out. */
export function rim(b: Builder, r: Rect, y: number, h: number, t: number, color: number, skip: Side[] = []) {
  const back = !skip.includes('-z'), front = !skip.includes('+z');
  if (back) slab(b, rect(r.x0, r.x1, r.z0, r.z0 + t), y, h, color);
  if (front) slab(b, rect(r.x0, r.x1, r.z1 - t, r.z1), y, h, color);
  const z0 = r.z0 + (back ? t : 0), z1 = r.z1 - (front ? t : 0);
  if (!skip.includes('-x')) slab(b, rect(r.x0, r.x0 + t, z0, z1), y, h, color);
  if (!skip.includes('+x')) slab(b, rect(r.x1 - t, r.x1, z0, z1), y, h, color);
}

/** A flat roof of beams and earth or plaster: the slab, a trodden top and a parapet. */
export function flatRoof(b: Builder, r: Rect, y: number, color: number, o: { t?: number; parapet?: number; pt?: number; top?: number; skip?: Side[] } = {}) {
  const t = o.t ?? 0.3, p = o.parapet ?? 0.45, pt = o.pt ?? 0.3;
  slab(b, r, y, t, color);
  slab(b, inset(r, 0.04), y + t, 0.03, o.top ?? tint(color, -0.05));
  if (p > 0) rim(b, r, y + t, p, pt, color, o.skip);
}

/** The round ends of roof beams showing along a wall top. */
export function beamEnds(b: Builder, s: Side, from: number, to: number, face: number, y: number, n: number, color: number = P.cedarBeam) {
  for (let i = 0; i < n; i++) {
    const p = from + ((to - from) * i) / (n - 1), out = face + (s === '+z' || s === '+x' ? 0.1 : -0.1);
    b.box(0.15, 0.15, 0.36, color, { at: s.endsWith('z') ? [p, y, out] : [out, y, p], rotY: s.endsWith('z') ? 0 : Math.PI / 2, jitter: false });
  }
}

/** A small clay or glass oil lamp: a point of light and its pool. */
export function oilLamp(b: Builder, at: V3, r = 2.2) {
  return b.loose(() => {
    b.box(0.16, 0.08, 0.16, tint(P.mudBrickCanaan, -0.08), { at, jitter: false });
    b.box(0.06, 0.1, 0.06, P.windowLit, { at: [at[0], at[1] + 0.08, at[2]], jitter: false });
    b.light([at[0], 0, at[2]], r, 0xffb868);
  });
}

/** A tall storage jar. */
export function jar(b: Builder, at: V3, h = 0.95, color: number = P.mudBrickCanaan, segs = 7) {
  return b.loose(() => {
    b.lathe([[h * 0.08, 0], [h * 0.27, h * 0.45], [h * 0.25, h * 0.75], [h * 0.1, h * 0.88], [h * 0.13, h]], color, { at, segs });
  });
}
/** Many jars as one piece, for a storeroom: about 30 triangles each. */
export function jars(b: Builder, list: V3[], h: number, color: number = P.mudBrickCanaan) {
  return b.loose(() => {
    const S = new Sheet(), prof = [[0.08, 0], [0.27, 0.48], [0.24, 0.76], [0.11, 0.96]], n = 5;
    list.forEach(([x, y, z], k) => {
      const s = h * (0.92 + ((k * 37) % 17) / 100), q = (i: number, j: number): V3 => { const a = ((i + k * 0.3) / n) * Math.PI * 2; return [x + Math.sin(a) * prof[j][0] * s, y + prof[j][1] * s, z + Math.cos(a) * prof[j][0] * s]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) S.poly(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
    });
    S.put(b, color);
  });
}

/** Crops or cloth spread to dry on a roof. */
export function drying(b: Builder, at: V3, w: number, d: number, color: number) {
  return b.loose(() => {
    b.box(w, 0.06, d, tint(P.mudPlasterLevant, 0.05), { at, jitter: false });
    b.blob(0.5, color, { at: [at[0], at[1] + 0.04, at[2]], stretch: [w * 0.8, 0.22, d * 0.8], jitter: false });
  });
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

/** A round post of wood or stone with a base and a spreading head: about 60 triangles. */
export function post(b: Builder, at: V3, h: number, r: number, color: number, o: { head?: number; foot?: number; segs?: number } = {}) {
  b.cyl(r, h - 0.3, color, { at: [at[0], at[1] + 0.1, at[2]], rTop: r * 0.86, segs: o.segs ?? 9, ...STILL });
  b.cyl(r * 1.55, 0.2, o.foot ?? P.fieldStone, { at, rTop: r * 1.4, segs: o.segs ?? 9, ...STILL });
  b.box(r * 3, 0.22, r * 3, o.head ?? color, { at: [at[0], at[1] + h - 0.22, at[2]], ...STILL });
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
