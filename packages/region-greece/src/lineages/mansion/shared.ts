import { P, tint, type AshlarOpts, type Builder, type IndianArch, type TileRoofOpts, type WallOpening } from '@ah/kit';
import * as THREE from 'three';

/*
 * Helpers of the great houses. The plot is 24 × 26 (x from -12 to 12, z from -13 to 13), the street along
 * the front (+Z). Everything is given in the building's own metres, as plan rectangles.
 *
 * Pieces other lineages may want: `Flat` (coloured patches on a floor or, turned, on a wall), `blocks`
 * (plaster painted as coursed blocks, the Greek manner of about 400 to 100 BC), `panels` (the Roman manner:
 * dado, tall panels, white cornice), `sash` (a window cut through a wall, seen from both sides).
 */

export type Side = '+z' | '-z' | '+x' | '-x';
export type V3 = [number, number, number];
export interface Rect { x0: number; x1: number; z0: number; z1: number }
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });
export const inset = (r: Rect, t: number): Rect => rect(r.x0 + t, r.x1 - t, r.z0 + t, r.z1 - t);
export const cx = (r: Rect) => (r.x0 + r.x1) / 2;
export const cz = (r: Rect) => (r.z0 + r.z1) / 2;

export const Q = { jitter: false as const };
/** The dark of an unglazed opening: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d342c;

const YAW: Record<Side, number> = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };

/** A plain block on a plan rectangle. */
export function slab(b: Builder, r: Rect, y: number, h: number, color: number, o: { mat?: 'glass' | 'matte'; glow?: boolean } = {}) {
  b.box(r.x1 - r.x0, h, r.z1 - r.z0, color, { at: [cx(r), y, cz(r)], jitter: false, ...o });
}

/** An opening named by the side it is seen from and its place along X or Z in the building's own frame. */
export interface Op extends Omit<WallOpening, 'side' | 'x'> { s: Side; p: number }
export const op = (s: Side, p: number, w: number, h: number, sill = 0, o: Partial<Op> = {}): Op => ({ s, p, w, h, sill, ...o });
/** A doorway or window cut right through. */
export const hole = (s: Side, p: number, w: number, h: number, sill = 0, shape?: IndianArch): Op => ({ s, p, w, h, sill, shape, through: true });

/** Openings placed in the building's frame, turned into those of a wall whose middle is at X, Z. */
export const local = (ops: Op[], X: number, Z: number) => ops.map(({ s, p, ...q }) => ({ side: s, x: s === '+z' ? p - X : s === '-z' ? X - p : s === '+x' ? Z - p : p - Z, ...q }));

export interface WallOpts extends Omit<AshlarOpts, 'at' | 'openings' | 'facing'> { ops?: Op[]; solid?: boolean }
/**
 * A wall (or a whole block) on a plan rectangle, plain unless a manner is given. It blocks walkers, except at
 * doorways cut through it, unless it stands off the ground or `solid` is false. Openings that do not fit under
 * `h` are left out, so a wall lowered for the open view keeps only its doors.
 */
export function wall(b: Builder, r: Rect, y: number, h: number, color: number, o: WallOpts = {}) {
  const { ops = [], solid, ...rest } = o;
  const X = cx(r), Z = cz(r), w = r.x1 - r.x0, d = r.z1 - r.z0;
  const fit = ops.filter((q) => (q.sill ?? 0) < h - 0.05 && (!q.sill || q.sill + q.h <= h + 0.01)).map((q) => (q.sill ? q : { ...q, h: Math.min(q.h, h + 0.0) }));
  // a lowered wall is broken at its doors, so that no opening reaches the top edge
  const doors = fit.filter((q) => !q.sill && q.through && q.h >= h - 0.02);
  if (doors.length) {
    const alongX = w >= d;
    let from = alongX ? r.x0 : r.z0;
    const rest2 = fit.filter((q) => !doors.includes(q));
    const piece = (to: number) => { if (to - from > 0.05) wall(b, alongX ? rect(from, to, r.z0, r.z1) : rect(r.x0, r.x1, from, to), y, h, color, { ...o, ops: rest2.filter((q) => q.p > from && q.p < to) }); };
    for (const q of [...doors].sort((a, c) => a.p - c.p)) { piece(q.p - q.w / 2); from = q.p + q.w / 2; }
    piece(alongX ? r.x1 : r.z1);
    return;
  }
  b.ashlar(w, h, d, color, { manner: 'plain', jitter: false, ...rest, at: [X, y, Z], openings: local(fit, X, Z) });
  if (solid === false || y > 0.9) return;
  block(b, r, fit);
}

/** Stops walkers at a wall, except in its doorways. */
export function block(b: Builder, r: Rect, ops: Op[] = []) {
  const X = cx(r), Z = cz(r), w = r.x1 - r.x0, d = r.z1 - r.z0, alongX = w >= d;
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

/** A tiled roof on a plan rectangle, drawn plainly unless asked otherwise. */
export function tiles(b: Builder, r: Rect, y: number, h: number, color: number, o: TileRoofOpts = {}) {
  b.tileRoof(r.x1 - r.x0, r.z1 - r.z0, h, color, { detail: 'low', overhang: 0.3, ...o, at: [cx(r), y, cz(r)] });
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
    const a = i % 2 ? 0.95 : 0.55, d = i % 2 ? 0.55 : 0.95;
    b.box(a, c - 0.03, d, i % 3 ? color : tint(color, -0.035), { at: [x - sx * (a / 2 - 0.05), y + i * c, z - sz * (d / 2 - 0.05)], jitter: false });
  }
}

/** A panel laid on the inside of a wall whose face is at `face`; `p` is its middle along the wall. */
const lay = (b: Builder, facing: Side, face: number) => (w: number, h: number, c: number, p: number, y: number, depth: number) =>
  b.panel(w, h, c, { at: facing.endsWith('z') ? [p, y, face] : [face, y, p], facing, depth });

/** The Roman manner: a dark dado, `n` tall panels in turn, a moulded white cornice. */
export function panels(b: Builder, facing: Side, from: number, to: number, face: number, y: number, h: number, n: number, o: { a?: number; b?: number; ground?: number; dado?: number } = {}) {
  const put = lay(b, facing, face), L = to - from, m = (from + to) / 2, cell = L / n;
  put(L, h * 0.96, o.ground ?? P.stucco, m, y, 0.02);
  put(L, h * 0.17, o.dado ?? tint(P.frescoRed, -0.08), m, y, 0.035);
  for (let i = 0; i < n; i++) put(cell * 0.82, h * 0.52, i % 2 ? (o.b ?? P.frescoOchre) : (o.a ?? P.frescoRed), from + cell * (i + 0.5), y + h * 0.23, 0.04);
  put(L, h * 0.07, tint(P.stucco, 0.03), m, y + h * 0.84, 0.1);
}

/** The Greek manner: plaster marked out and coloured as courses of blocks, a plain high course at the foot. */
export function blocks(b: Builder, facing: Side, from: number, to: number, face: number, y: number, h: number, o: { foot?: number; main?: number; band?: number; top?: number } = {}) {
  const put = lay(b, facing, face), L = to - from, m = (from + to) / 2, foot = o.foot ?? P.black, main = o.main ?? P.stucco, n = Math.max(2, Math.round(L / 1.0));
  put(L, h, tint(main, -0.1), m, y, 0.015);
  put(L, h * 0.09, foot, m, y, 0.05);
  const c = L / n;
  for (let i = 0; i < n; i++) put(c - 0.04, h * 0.27, main, from + c * (i + 0.5), y + h * 0.1, 0.035);
  put(L, h * 0.06, o.band ?? P.frescoRed, m, y + h * 0.39, 0.045);
  for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) {
    const a = Math.max(from, from + c * (i - (j ? 0 : 0.5))), e = Math.min(to, from + c * (i + 1 - (j ? 0 : 0.5)));
    if (e - a > 0.1) put(e - a - 0.04, h * 0.16, j ? main : i % 2 ? (o.top ?? P.frescoOchre) : tint(main, -0.03), (a + e) / 2, y + h * (0.465 + j * 0.17), 0.035);
  }
  put(L, h * 0.05, tint(P.stucco, 0.03), m, y + h * 0.83, 0.09);
}

/** A small oil lamp: a point of light and its pool. */
export function oilLamp(b: Builder, at: V3, r = 2.2) {
  return b.loose(() => {
    b.box(0.16, 0.08, 0.16, tint(P.mudbrick, -0.08), { at, jitter: false });
    b.box(0.06, 0.1, 0.06, P.windowLit, { at: [at[0], at[1] + 0.08, at[2]], jitter: false });
    b.light([at[0], 0, at[2]], r, 0xffb868);
  });
}

/** A tall storage jar, 56 triangles. */
export function jar(b: Builder, at: V3, h = 0.95, color: number = P.terracotta, segs = 7) {
  return b.loose(() => {
    b.lathe([[h * 0.12, 0], [h * 0.3, h * 0.45], [h * 0.28, h * 0.72], [h * 0.12, h * 0.88], [h * 0.16, h]], color, { at, segs });
  });
}

/** A dining or sitting couch against a wall, head to one end: long side along x before it is turned. */
export function couch(b: Builder, at: V3, rotY: number, cover: number, wood: number = P.oakDark, l = 1.8, w = 0.8) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(l, 0.36, w, wood, Q);
      b.box(l - 0.06, 0.13, w - 0.06, cover, { at: [0, 0.36, 0], jitter: false });
      b.box(0.34, 0.16, w - 0.16, tint(cover, 0.1), { at: [-l / 2 + 0.24, 0.49, 0], jitter: false });
    });
  });
}

export interface SashOpts { frame?: number; bars?: [number, number]; pane?: number }
/**
 * Frames and panes for a window cut right through a wall: `face` is the middle plane of the wall. Seen from
 * inside and out. Four triangles a pane and four more.
 */
export function sash(b: Builder, s: Side, p: number, face: number, y: number, w: number, h: number, o: SashOpts = {}) {
  const f = o.frame ?? P.white, [nx, ny] = o.bars ?? [2, 2], t = 0.075;
  b.group({ at: s.endsWith('z') ? [p, y, face] : [face, y, p], rotY: YAW[s] }, () => {
    const F = new Mesh(), G = new Mesh(), q = (m: Mesh, x0: number, x1: number, y0: number, y1: number, z: number) => (z > 0 ? m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]) : m.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]));
    const cw = (w - t) / nx, ch = (h - t) / ny;
    for (const z of [0.02, -0.02]) {
      q(F, -w / 2, w / 2, 0, h, z);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) q(G, -w / 2 + t / 2 + cw * i + t / 2, -w / 2 + t / 2 + cw * (i + 1) - t / 2, t / 2 + ch * j + t / 2, t / 2 + ch * (j + 1) - t / 2, z * 1.6);
    }
    F.add(b, f); G.add(b, o.pane ?? P.windowDark);
  });
}

/** Iron bars between two points of the plan, with a rail at the foot and the top: four triangles a bar. */
export function iron(b: Builder, a: [number, number], e: [number, number], y: number, h: number, o: { step?: number; spear?: boolean; color?: number } = {}) {
  const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(2, Math.round(L / (o.step ?? 0.22))), ux = (e[0] - a[0]) / L, uz = (e[1] - a[1]) / L, c = o.color ?? P.castIron, m = new Mesh(), r = 0.018, H = h + (o.spear ? 0.2 : 0);
  for (let i = 0; i <= n; i++) {
    const x = a[0] + (ux * L * i) / n, z = a[1] + (uz * L * i) / n;
    m.quad([x - ux * r, y, z - uz * r], [x + ux * r, y, z + uz * r], [x + ux * r, y + H, z + uz * r], [x - ux * r, y + H, z - uz * r]);
    m.quad([x - uz * r, y, z + ux * r], [x + uz * r, y, z - ux * r], [x + uz * r, y + H, z - ux * r], [x - uz * r, y + H, z + ux * r]);
  }
  m.add(b, c);
  for (const v of [0.08, h - 0.06]) b.beam([a[0], y + v, a[1]], [e[0], y + v, e[1]], 0.045, 0.045, c, Q);
}

/** A pair of louvred shutters on a wall's outer face, folded back or closed. */
export function shutters(b: Builder, s: Side, p: number, face: number, y: number, w: number, h: number, color: number, closed = false) {
  b.group({ at: s.endsWith('z') ? [p, y, face] : [face, y, p], rotY: YAW[s] }, () => {
    const A = new Mesh(), L = new Mesh(), d = 0.07;
    for (const e of [1, -1]) {
      const x = closed ? (e * w) / 4 : e * (w * 0.75 + 0.15), k = w / 4 - 0.005, [x0, x1] = [x - k, x + k];
      A.quad([x0, 0, d], [x1, 0, d], [x1, h, d], [x0, h, d]).quad([x1, 0, d], [x1, 0, 0], [x1, h, 0], [x1, h, d]).quad([x0, 0, 0], [x0, 0, d], [x0, h, d], [x0, h, 0]).quad([x0, h, d], [x1, h, d], [x1, h, 0], [x0, h, 0]);
      for (const v of [0.05, 0.53]) L.quad([x0 + 0.06, h * v, d + 0.008], [x1 - 0.06, h * v, d + 0.008], [x1 - 0.06, h * (v + 0.42), d + 0.008], [x0 + 0.06, h * (v + 0.42), d + 0.008]);
    }
    A.add(b, color); L.add(b, tint(color, -0.07));
  });
}

/**
 * Flat patches of colour on a floor: mosaic figures as the plainest of shapes, joints, carpets. Points are
 * [x, z]; a level is 1.2 cm, to keep patches from flickering.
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
  /** A star or a flower of `n` points between two radii. */
  star(color: number, k: number, x: number, z: number, r: number, q: number, n = 8, turn = 0) {
    return this.poly(color, k, Array.from({ length: n * 2 }, (_, i) => { const a = ((i + turn) / (n * 2)) * Math.PI * 2, u = i % 2 ? q : r; return [x + Math.sin(a) * u, z + Math.cos(a) * u] as [number, number]; }));
  }
  frame(color: number, k: number, x0: number, x1: number, z0: number, z1: number, t: number) {
    return this.rect(color, k, x0, x1, z0, z0 + t).rect(color, k, x0, x1, z1 - t, z1).rect(color, k, x0, x0 + t, z0 + t, z1 - t).rect(color, k, x1 - t, x1, z0 + t, z1 - t);
  }
  /** A row of teeth or running waves along the inside of a rectangle's edge. */
  teeth(color: number, k: number, x0: number, x1: number, z0: number, z1: number, t: number, step = 0.32) {
    const run = (a0: number, a1: number, at: (u: number, v: number) => [number, number]) => { const n = Math.max(2, Math.round((a1 - a0) / step)), s = (a1 - a0) / n; for (let i = 0; i < n; i++) this.poly(color, k, [at(a0 + s * i, 0), at(a0 + s * (i + 1), 0), at(a0 + s * (i + 0.75), t)]); };
    run(x0, x1, (u, v) => [u, z0 + v]); run(x0, x1, (u, v) => [u, z1 - v]);
    run(z0 + t, z1 - t, (u, v) => [x0 + v, u]); run(z0 + t, z1 - t, (u, v) => [x1 - v, u]);
    return this;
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

/** A handful of triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: V3, q: V3, r: V3) { this.pos.push(...p, ...q, ...r); return this; }
  quad(p: V3, q: V3, r: V3, s: V3) { return this.tri(p, q, r).tri(p, r, s); }
  add(b: Builder, color: number, at: V3 = [0, 0, 0]) {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { at, jitter: false });
  }
}

/** A woven carpet with a border and lozenges. */
export function carpet(b: Builder, r: Rect, y: number, a: number = P.frescoRed, c: number = P.frescoOchre) {
  return b.loose(() => {
    const f = new Flat(), n = Math.max(1, Math.round((r.z1 - r.z0) / 1.1)), X = cx(r), s = (r.z1 - r.z0) / n, w = (r.x1 - r.x0) * 0.27;
    f.rect(a, 0, r.x0, r.x1, r.z0, r.z1).frame(c, 1, r.x0 + 0.1, r.x1 - 0.1, r.z0 + 0.1, r.z1 - 0.1, 0.09);
    for (let i = 0; i < n; i++) { const z = r.z0 + s * (i + 0.5); f.poly(c, 1, [[X, z - s * 0.36], [X + w, z], [X, z + s * 0.36], [X - w, z]]); }
    f.put(b, [0, y, 0]);
  });
}

/**
 * A tiled roof falling inward to an open court, mitred at the corners: from the rectangle `out` at height
 * `yo` down to the rectangle `inn` at height `yi` (undersides). `only` picks the sides. About 60 to 90
 * triangles a side.
 */
export function courtRoof(b: Builder, out: Rect, inn: Rect, yo: number, yi: number, color: number, o: { only?: Side[]; pitch?: number; t?: number } = {}) {
  const t = o.t ?? 0.12, pan = new Mesh(), roll = new Mesh(), under = new Mesh(), edge = new Mesh();
  const C = (r: Rect, y: number): Record<string, V3> => ({ nw: [r.x0, y, r.z0], ne: [r.x1, y, r.z0], sw: [r.x0, y, r.z1], se: [r.x1, y, r.z1] });
  const A = C(out, yo), I = C(inn, yi), up = (p: V3, d = t): V3 => [p[0], p[1] + d, p[2]];
  // each side as seen from the court: left and right ends
  const S: Record<Side, [string, string]> = { '-z': ['nw', 'ne'], '+x': ['ne', 'se'], '+z': ['se', 'sw'], '-x': ['sw', 'nw'] };
  for (const s of o.only ?? (['-z', '+x', '+z', '-x'] as Side[])) {
    const [l, r] = S[s], a = I[l], c = I[r], d = A[r], e = A[l];
    pan.quad(up(a), up(c), up(d), up(e));
    under.quad(e, d, c, a);
    edge.quad(a, c, up(c), up(a)).quad(d, e, up(e), up(d)).quad(c, d, up(d), up(c)).quad(e, a, up(a), up(e));
    // rows of cover tiles, from the eave up to the outer edge or the valley
    const alongX = s.endsWith('z'), u0 = alongX ? e[0] : e[2], u1 = alongX ? d[0] : d[2], v0 = alongX ? e[2] : e[0], ai = alongX ? a[0] : a[2], ci = alongX ? c[0] : c[2], vi = alongX ? a[2] : a[0];
    const n = Math.max(3, Math.round(Math.abs(u1 - u0) / (o.pitch ?? 1.1)));
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.5)) / n, k = (u - u0) / (ai - u0), m = (u1 - u) / (u1 - ci);
      const f = Math.min(1, ai === u0 ? 1 : k, ci === u1 ? 1 : m); // how far down it runs: 1 reaches the eave
      if (f < 0.08) continue;
      const pt = (du: number, w: number, h: number): V3 => { const y = yo + (yi - yo) * w + t + h, v = v0 + (vi - v0) * w; return alongX ? [u + du, y, v] : [v, y, u + du]; };
      const g = Math.sign(u1 - u0) * 0.12;
      roll.quad(pt(-g, f, 0), pt(0, f, 0.1), pt(0, 0, 0.1), pt(-g, 0, 0)).quad(pt(0, f, 0.1), pt(g, f, 0), pt(g, 0, 0), pt(0, 0, 0.1)).tri(pt(-g, f, 0), pt(g, f, 0), pt(0, f, 0.1));
    }
  }
  pan.add(b, tint(color, -0.03)); under.add(b, tint(color, -0.16)); edge.add(b, tint(color, 0.02)); roll.add(b, tint(color, 0.03));
}

/**
 * A hipped roof on a plan rectangle longer in x, with boarded eaves. `cutAt` leaves off everything to the
 * right of that x for the open view and shows the timbers of the section; the rest is the same either way.
 */
export function hipRoof(b: Builder, r: Rect, y: number, h: number, color: number, o: { overhang?: number; cutAt?: number; soffit?: number; pitch?: number; antefix?: number; wood?: number } = {}) {
  const ov = o.overhang ?? 0.5, E = rect(r.x0 - ov, r.x1 + ov, r.z0 - ov, r.z1 + ov), Z = cz(r), D = (E.z1 - E.z0) / 2, ra = E.x0 + D, rb = E.x1 - D, cut = o.cutAt, top = y + h, y0 = y + 0.1;
  const xe = cut ?? E.x1, T = new Mesh(), R = new Mesh(), K = new Mesh(), p = (x: number, k: number, s: number, up = 0): V3 => [x, y0 + (top - y0) * k + up, Z + s * D * (1 - k)];
  slab(b, rect(E.x0, xe, E.z0, E.z1), y, 0.1, o.soffit ?? P.oak);
  const n = Math.round((E.x1 - E.x0) / (o.pitch ?? 0.9)), m = Math.round((D * 2) / (o.pitch ?? 0.9));
  for (const s of [1, -1]) {
    const q: V3[] = cut === undefined ? [p(E.x0, 0, s), p(E.x1, 0, s), p(rb, 1, s), p(ra, 1, s)] : [p(E.x0, 0, s), p(cut, 0, s), p(cut, 1, s), p(ra, 1, s)];
    s > 0 ? T.quad(q[0], q[1], q[2], q[3]) : T.quad(q[3], q[2], q[1], q[0]);
    for (let i = 0; i < n; i++) {
      const x = E.x0 + ((E.x1 - E.x0) * (i + 0.5)) / n, k = Math.min(1, (x - E.x0) / D, (E.x1 - x) / D);
      if (cut !== undefined && x > cut - 0.1) continue;
      const g = 0.1 * s;
      R.quad(p(x - g, 0, s), p(x, 0, s, 0.09), p(x, k, s, 0.09), p(x - g, k, s)).quad(p(x, 0, s, 0.09), p(x + g, 0, s), p(x + g, k, s), p(x, k, s, 0.09));
      if (o.antefix) { const v = p(x, 0, s), w = 0.11; K.tri([v[0] - w * s, v[1] - 0.05, v[2] + s * 0.02], [v[0] + w * s, v[1] - 0.05, v[2] + s * 0.02], [v[0], v[1] + 0.3, v[2] + s * 0.02]); }
    }
  }
  for (const s of cut === undefined ? [1, -1] : [-1]) {
    const e = s > 0 ? E.x1 : E.x0, ri = s > 0 ? rb : ra, at = (z: number, k: number, up = 0): V3 => [e + (ri - e) * k, y0 + (top - y0) * k + up, z];
    T.tri(at(E.z0, 0), s > 0 ? at(Z, 1) : at(E.z1, 0), s > 0 ? at(E.z1, 0) : at(Z, 1));
    for (let i = 0; i < m; i++) { const z = E.z0 + ((E.z1 - E.z0) * (i + 0.5)) / m, k = Math.min(1, 1 - Math.abs(z - Z) / D), g = -0.1 * s; R.quad(at(z - g, 0), at(z, 0, 0.09), at(z, k, 0.09), at(z - g, k)).quad(at(z, 0, 0.09), at(z + g, 0), at(z + g, k), at(z, k, 0.09)); }
    for (const q of [1, -1]) b.beam([e, y0 + 0.02, Z + q * D], [ri, top + 0.02, Z], 0.24, 0.14, tint(color, 0.05), Q);
  }
  b.beam([ra, top + 0.02, Z], [cut ?? rb, top + 0.02, Z], 0.26, 0.16, tint(color, 0.05), Q);
  T.add(b, color); R.add(b, tint(color, 0.035)); if (o.antefix) K.add(b, o.antefix);
  if (cut !== undefined) {
    const w = o.wood ?? P.oakDark;
    // the section: rafters, a post, boards behind
    const M = new Mesh().tri([cut - 0.06, y0, E.z1], [cut - 0.06, y0, E.z0], [cut - 0.06, top, Z]);
    M.add(b, tint(w, 0.12));
    for (const s of [1, -1]) b.beam([cut - 0.02, y0, Z + s * D], [cut - 0.02, top - 0.06, Z], 0.12, 0.16, w, Q);
    b.beam([cut - 0.02, y0 + 0.04, Z - D], [cut - 0.02, y0 + 0.04, Z + D], 0.12, 0.16, w, Q);
    b.box(0.14, top - y0, 0.14, w, { at: [cut - 0.02, y0, Z], ...Q });
  }
}

export interface Win { p: number; w: number; h: number; sill: number; door?: boolean }
export interface FacadeOpts { bars?: [number, number]; frame?: number; trim?: number; shutter?: number; sills?: boolean; t?: number; ends?: boolean }
/** A plastered wall with sash windows cut through it, trims and sills on the outer side `s`, shutters if asked. */
export function facade(b: Builder, r: Rect, s: Side, y: number, h: number, color: number, wins: Win[], o: FacadeOpts = {}) {
  const alongX = s.endsWith('z'), out = s === '+z' ? r.z1 : s === '-z' ? r.z0 : s === '+x' ? r.x1 : r.x0, mid = alongX ? cz(r) : cx(r), sg = s[0] === '+' ? 1 : -1;
  wall(b, r, y, h, color, { ops: wins.map((q) => hole(s, q.p, q.w, q.h, q.sill)) });
  const at = (p: number, yy: number, d: number): V3 => (alongX ? [p, y + yy, out + sg * d] : [out + sg * d, y + yy, p]), box = (w: number, hh: number, d: number, p: number, yy: number, c: number) => b.box(alongX ? w : d, hh, alongX ? d : w, c, { at: at(p, yy, d / 2 - 0.02), ...Q });
  for (const q of wins) {
    sash(b, s, q.p, mid + sg * 0.05, y + q.sill, q.w, q.h, { bars: o.bars ?? [2, 3], frame: o.frame, ...(q.door ? { bars: [2, 2] as [number, number] } : {}) });
    if (o.trim) { for (const e of [1, -1]) box(0.14, q.h, 0.07, q.p + e * (q.w / 2 + 0.07), q.sill, o.trim); box(q.w + 0.44, 0.2, 0.12, q.p, q.sill + q.h, o.trim); }
    if (o.sills !== false && q.sill > 0.2) box(q.w + 0.4, 0.1, 0.18, q.p, q.sill - 0.1, o.trim ?? P.marble);
    if (o.shutter) shutters(b, s, q.p, out, y + q.sill, q.w, q.h, o.shutter);
  }
}
