import { P, mix, tint, type AshlarOpts, type Builder, type IndianArch, type WallOpening } from '@ah/kit';
import * as THREE from 'three';

/** Helpers of the villa lineage. Everything is given in the building's own metres, as plan rectangles. */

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

/** Crops or cloth spread to dry on a roof. */
export function drying(b: Builder, at: V3, w: number, d: number, color: number) {
  return b.loose(() => {
    b.box(w, 0.06, d, tint(P.mudPlasterLevant, 0.05), { at, jitter: false });
    b.blob(0.5, color, { at: [at[0], at[1] + 0.04, at[2]], stretch: [w * 0.8, 0.22, d * 0.8], jitter: false });
  });
}

/** A vine on a flat frame of poles. */
export function pergola(b: Builder, r: Rect, y: number, h: number, wood: number = P.cedarBeam) {
  return b.lasting(() => {
    for (const x of [r.x0, r.x1]) for (const z of [r.z0, r.z1]) b.box(0.12, h, 0.12, wood, { at: [x, y, z], jitter: false });
    const n = Math.max(3, Math.round((r.x1 - r.x0) / 0.8));
    for (let i = 0; i <= n; i++) b.box(0.08, 0.08, r.z1 - r.z0 + 0.5, wood, { at: [r.x0 + ((r.x1 - r.x0) * i) / n, y + h, cz(r)], jitter: false });
    for (let i = 0; i < 7; i++) b.blob(0.6, i % 2 ? P.vineLeaf : tint(P.vineLeaf, -0.05), { at: [r.x0 + ((r.x1 - r.x0) * (i + 0.5)) / 7, y + h + 0.12, cz(r) + (i % 2 ? 0.24 : -0.2) * (r.z1 - r.z0)], stretch: [(r.x1 - r.x0) / 4.2, 0.4, (r.z1 - r.z0) * 0.5], detail: 0, jitter: false });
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

/** The stripes of a painted room: red dado, ochre and red panels, a moulded white cornice, on the inside of a wall. */
export function frescoes(b: Builder, facing: Side, from: number, to: number, face: number, y: number, h: number, n: number, o: { a?: number; b?: number; ground?: number; dado?: number } = {}) {
  const put = (w: number, hh: number, c: number, p: number, yy: number, depth: number) =>
    b.panel(w, hh, c, { at: facing.endsWith('z') ? [p, yy, face] : [face, yy, p], facing, depth });
  const L = to - from, m = (from + to) / 2, cell = L / n;
  put(L, h * 0.96, o.ground ?? P.limePlasterLevant, m, y, 0.02);
  put(L, h * 0.17, o.dado ?? tint(P.frescoRed, -0.08), m, y, 0.035);
  for (let i = 0; i < n; i++) put(cell * 0.82, h * 0.52, i % 2 ? (o.b ?? P.frescoOchre) : (o.a ?? P.frescoRed), from + cell * (i + 0.5), y + h * 0.23, 0.04);
  put(L, h * 0.07, tint(P.limePlasterLevant, 0.03), m, y + h * 0.84, 0.1);
}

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
  /** An outline of unit size laid at a place: `s` its size, `flip` mirrors it, `turn` in radians. */
  shape(color: number, k: number, pts: [number, number][], x: number, z: number, s: number, flip = false, turn = 0) {
    const c = Math.cos(turn), n = Math.sin(turn);
    return this.poly(color, k, pts.map(([u, v]) => { const a = (flip ? -u : u) * s, q = -v * s; return [x + a * c - q * n, z + a * n + q * c] as [number, number]; }));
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

/** Unit silhouettes for the mosaics, u to the right and v up, about 1 across: masses only. */
export const BEAST: [number, number][] = [[-0.5, 0.28], [-0.42, 0.12], [-0.36, -0.36], [-0.24, -0.36], [-0.2, -0.06], [0.16, -0.06], [0.2, -0.36], [0.32, -0.36], [0.32, 0.04], [0.52, 0.1], [0.5, 0.3], [0.3, 0.36], [0.16, 0.18], [-0.34, 0.2]];
export const BIRD: [number, number][] = [[-0.5, -0.12], [-0.05, -0.24], [0.02, -0.42], [0.1, -0.24], [0.28, 0.0], [0.34, 0.24], [0.5, 0.28], [0.3, 0.4], [0.18, 0.24], [0.0, 0.12]];
export const FISH: [number, number][] = [[-0.5, 0.18], [-0.3, 0.0], [-0.5, -0.18], [-0.24, -0.08], [0.08, -0.19], [0.5, 0.02], [0.08, 0.2], [-0.24, 0.08]];
export const HULL: [number, number][] = [[-0.5, 0.16], [-0.36, -0.12], [0.3, -0.12], [0.5, 0.2], [0.34, 0.08], [-0.34, 0.06]];
export const SAIL: [number, number][] = [[-0.26, 0.16], [0.24, 0.16], [0.28, 0.52], [-0.28, 0.52]];

/** Pale stone and plaster of a well kept house. */
export const plasterOf = (b: Builder) => b.pick([P.limePlasterLevant, mix(P.limePlasterLevant, P.mizziLimestone, 0.25), mix(P.limePlasterLevant, P.mudPlasterLevant, 0.2)]);
