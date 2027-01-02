import * as THREE from 'three';
import { P, facingAngle, mix, spread, tint, type Builder, type Facing, type Opts } from '@ah/kit';
import { shadeTree as thinTree } from '../../thin';

/*
 * Local helpers for the courthouse lineage (this lineage's shared.ts), and THE COUNTY COURTHOUSE OF 1839 that its enlargement
 * of 1871 keeps (`courthouseCore`): the stuccoed temple with its portico and courtroom block, built
 * with the same code and the same numbers in both stages so that in the town only the wings and the
 * clock tower grow.
 *
 * Plan of the courthouse plot (front, +Z, faces Main Street):
 *   courtroom block   x -8..8,       z -12..10   (CH)
 *   portico           x -8..8,       z 10..14.2  steps down to z 17.2
 *   cupola (1839)     on the ridge at z 3
 *   wings (1871)      x ±8..±19.2,   z -11..5    (WING)
 *   clock tower (1871) on the ridge at z 3, in place of the cupola
 *   lawn and walk     z 17.2..22
 */

export type V3 = [number, number, number];
export type XZ = [number, number];

// ------------------------------------------------------------------ raw triangles

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: Opts): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  b.add(g, color, o);
}

/**
 * A collector of flat faces laid on wall surfaces (window frames and glass, glazing bars, shutters,
 * joint lines, loopholes), flushed as one merged piece per colour. A whole wall of small-paned sash
 * windows costs a few hundred triangles this way. `at` is a point on the wall surface (y is the base
 * of the local frame), `facing` the way the wall faces; u runs to the right as seen from outside.
 */
export class Flat {
  private m = new Map<string, { color: number; mat: 'matte' | 'glass'; pos: number[] }>();
  constructor(private b: Builder) {}

  private list(color: number, mat: 'matte' | 'glass'): number[] {
    const k = `${color}|${mat}`;
    let e = this.m.get(k);
    if (!e) {
      e = { color, mat, pos: [] };
      this.m.set(k, e);
    }
    return e.pos;
  }

  /** A polygon (convex, or star-shaped about its centroid) of [u, v] points on the wall, `off` proud of it. */
  poly(color: number, at: V3, facing: Facing, pts: XZ[], off: number, mat: 'matte' | 'glass' = 'matte'): void {
    const a = facingAngle(facing);
    const rx = Math.cos(a);
    const rz = -Math.sin(a);
    const nx = Math.sin(a);
    const nz = Math.cos(a);
    const W = (u: number, v: number) => [at[0] + rx * u + nx * off, at[1] + v, at[2] + rz * u + nz * off];
    const out = this.list(color, mat);
    if (pts.length === 4) {
      const [p0, p1, p2, p3] = pts.map(([u, v]) => W(u, v));
      out.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
      return;
    }
    let cu = 0;
    let cv = 0;
    for (const [u, v] of pts) {
      cu += u;
      cv += v;
    }
    const c = W(cu / pts.length, cv / pts.length);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % pts.length];
      out.push(...c, ...W(p[0], p[1]), ...W(q[0], q[1]));
    }
  }

  /** A rectangle w × h whose bottom centre is at (u, v) in the wall's frame. */
  rect(color: number, at: V3, facing: Facing, u: number, v: number, w: number, h: number, off: number, mat: 'matte' | 'glass' = 'matte'): void {
    this.poly(color, at, facing, [[u - w / 2, v], [u + w / 2, v], [u + w / 2, v + h], [u - w / 2, v + h]], off, mat);
  }

  /** An arched opening outline (see `archOutline`) w wide and h tall, bottom centre at (u, v). */
  arch(color: number, at: V3, facing: Facing, u: number, v: number, w: number, h: number, shape: ArchShape, off: number, mat: 'matte' | 'glass' = 'matte'): void {
    this.poly(color, at, facing, archOutline(w, h, shape).map(([x, y]) => [u + x, v + y] as XZ), off, mat);
  }

  /** A horizontal triangle (for sills seen from above, roof flashings): three world points. */
  tri(color: number, p: V3, q: V3, r: V3): void {
    this.list(color, 'matte').push(...p, ...q, ...r);
  }

  flush(): void {
    for (const e of this.m.values()) soup(this.b, e.pos, e.color, { jitter: false, mat: e.mat });
    this.m.clear();
  }
}

export type ArchShape = 'rect' | 'round' | 'segmental';

/** Outline of an opening w wide and h tall (to the apex), counter-clockwise from the bottom left. */
export function archOutline(w: number, h: number, shape: ArchShape, n = 4): XZ[] {
  const a = w / 2;
  if (shape === 'rect') return [[-a, 0], [a, 0], [a, h], [-a, h]];
  const pts: XZ[] = [[-a, 0], [a, 0]];
  if (shape === 'segmental') {
    const rise = Math.min(h * 0.4, w * 0.2);
    const hs = h - rise;
    for (let i = 0; i <= n; i++) {
      const x = a - (2 * a * i) / n;
      pts.push([x, hs + rise * (1 - (x / a) * (x / a))]);
    }
    return pts;
  }
  const hs = Math.max(0, h - a);
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    pts.push([a * Math.cos(t), hs + a * Math.sin(t)]);
  }
  return pts;
}

/**
 * A sash window on a wall, drawn as flat faces: a painted frame, dark glass, and glazing bars
 * [cols, rows] across both sashes (a twelve-over-twelve is [3, 8], a six-over-six [3, 4], a
 * one-over-one [1, 2], two-over-two [2, 2]... rows counts the panes of both sashes together). Optional shutters either
 * side, a stone lintel or hood over it and a sill under it.
 */
export function sash(
  f: Flat,
  at: V3,
  facing: Facing,
  w: number,
  h: number,
  o: {
    bars: [number, number];
    frame?: number;
    glass?: number;
    shape?: ArchShape;
    shutters?: number;
    lintel?: number;
    sill?: number;
    mat?: 'matte' | 'glass';
  },
): void {
  const frame = o.frame ?? P.white;
  const glass = o.glass ?? P.windowDark;
  const shape = o.shape ?? 'rect';
  const bd = Math.min(0.1, w * 0.1);
  const iw = w - bd * 2;
  const ih = h - bd * 2;
  if (o.lintel !== undefined) {
    if (shape === 'rect') f.rect(o.lintel, at, facing, 0, h, w + 0.36, 0.3, 0.02);
    else f.arch(o.lintel, at, facing, 0, 0, w + 0.4, h + 0.25, shape, 0.015);
  }
  if (o.sill !== undefined) f.rect(o.sill, at, facing, 0, -0.14, w + 0.24, 0.14, 0.05);
  f.arch(frame, at, facing, 0, 0, w, h, shape, 0.03);
  f.arch(glass, at, facing, 0, bd, iw, ih, shape, 0.05, o.mat);
  const [cols, rows] = o.bars;
  const t = 0.045;
  const straight = shape === 'rect' ? ih : shape === 'round' ? ih - iw / 2 : ih - Math.min(ih * 0.4, iw * 0.2);
  for (let i = 1; i < cols; i++) f.rect(frame, at, facing, -iw / 2 + (iw * i) / cols, bd, t, straight, 0.065);
  for (let j = 1; j < rows; j++) {
    const v = (ih * j) / rows;
    if (v > straight) continue;
    // the meeting rail between the two sashes is heavier
    f.rect(frame, at, facing, 0, bd + v - (j * 2 === rows ? t : t / 2), iw, j * 2 === rows ? t * 2 : t, 0.065);
  }
  if (o.shutters !== undefined) {
    for (const s of [-1, 1]) {
      f.rect(o.shutters, at, facing, s * (w / 2 + w * 0.26 + 0.03), 0, w * 0.5, h, 0.04);
      f.rect(tint(o.shutters, -0.06), at, facing, s * (w / 2 + w * 0.26 + 0.03), h * 0.5 - 0.03, w * 0.5, 0.06, 0.06);
    }
  }
}

/** Evenly spaced horizontal joint lines on a wall face from u0 to u1 (scored stucco, log chinking). */
export function joints(f: Flat, color: number, at: V3, facing: Facing, u0: number, u1: number, y0: number, y1: number, step: number, t = 0.05): void {
  for (let y = y0 + step; y < y1 - step * 0.3; y += step) f.rect(color, at, facing, (u0 + u1) / 2, y - y0 - t / 2, u1 - u0, t, 0.012);
}

// ------------------------------------------------------------------ solids

/** A flat area of paving or grass at ground level, from corners. */
export function pave(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, y = 0, h = 0.05): void {
  b.box(x1 - x0, h, z1 - z0, color, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], jitter: false });
}

/** A walk collider from the corners of a rectangle. */
export function rectCollider(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

/**
 * A flight of steps climbing toward local -Z (like `b.stairs`) that can be walked up: each tread is
 * also a deck. `at` and `rotY` are in building coordinates (not inside a group).
 */
export function steps(b: Builder, w: number, h: number, d: number, n: number, color: number, at: V3, rotY = 0): void {
  b.stairs(w, h, d, n, color, { at, rotY });
  const run = d / n;
  for (let i = 0; i < n; i++) {
    const lz = d / 2 - (i + 0.5) * run;
    b.deck(w, run, at[1] + (h * (i + 1)) / n, { at: [at[0] + lz * Math.sin(rotY), 0, at[2] + lz * Math.cos(rotY)], rotY });
  }
}

/**
 * A cheap classical column on `at`: square plinth, tapering shaft open at the ends, and a capital:
 * 'doric' (a plain echinus), 'ionic' (with a pair of scrolls) or 'corinthian' (a tall bell).
 */
export function column(b: Builder, at: V3, r: number, h: number, color: number, order: 'doric' | 'ionic' | 'corinthian' = 'doric', segs = 8): void {
  const q = { jitter: false as const };
  const baseH = order === 'doric' ? 0 : h * 0.045;
  const capH = order === 'corinthian' ? h * 0.12 : h * 0.065;
  const sh = h - baseH - capH;
  if (baseH) b.box(r * 2.6, baseH, r * 2.6, color, { at, ...q });
  const shaft = new THREE.CylinderGeometry(r * 0.85, r, sh, segs, 1, true);
  shaft.translate(0, baseH + sh / 2, 0);
  b.add(shaft, color, { at, ...q });
  const y = at[1] + h - capH;
  if (order === 'corinthian') {
    const bell = new THREE.CylinderGeometry(r * 1.3, r * 0.85, capH * 0.78, segs, 1, true);
    bell.translate(0, capH * 0.39, 0);
    b.add(bell, color, { at: [at[0], y, at[2]], ...q });
    b.box(r * 2.9, capH * 0.22, r * 2.9, color, { at: [at[0], y + capH * 0.78, at[2]], ...q });
  } else if (order === 'ionic') {
    b.box(r * 2.0, capH * 0.5, r * 2.0, color, { at: [at[0], y, at[2]], ...q });
    // the scrolls (volutes), seen from the front as two rolls under a thin abacus
    b.box(r * 3.0, capH * 0.5, r * 1.9, color, { at: [at[0], y + capH * 0.25, at[2]], ...q });
    for (const s of [-1, 1]) b.log(capH * 0.32, r * 2.0, color, { at: [at[0] + s * r * 1.2, y + capH * 0.05, at[2]], axis: 'z', segs: 6, ...q });
    b.box(r * 2.4, capH * 0.25, r * 2.4, color, { at: [at[0], y + capH * 0.75, at[2]], ...q });
  } else {
    const ech = new THREE.CylinderGeometry(r * 1.25, r * 0.85, capH * 0.55, segs, 1, true);
    ech.translate(0, capH * 0.275, 0);
    b.add(ech, color, { at: [at[0], y, at[2]], ...q });
    b.box(r * 2.6, capH * 0.45, r * 2.6, color, { at: [at[0], y + capH * 0.55, at[2]], ...q });
  }
}

/**
 * A mansard roof: steep lower slopes rising `h` from a w × d rectangle at `at`, set in by `inset`
 * on every side, and a flat top. Drawn as one piece with its top.
 */
export function mansard(b: Builder, w: number, d: number, h: number, inset: number, color: number, at: V3, top = tint(color, -0.08)): void {
  const [x, y, z] = at;
  const A = (sx: number, sz: number, yy: number, i: number): number[] => [x + sx * (w / 2 - i), yy, z + sz * (d / 2 - i)];
  const c = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const pos: number[] = [];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = c[k];
    const [bx, bz] = c[(k + 1) % 4];
    const p0 = A(ax, az, y, 0);
    const p1 = A(bx, bz, y, 0);
    const p2 = A(bx, bz, y + h, inset);
    const p3 = A(ax, az, y + h, inset);
    pos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  }
  soup(b, pos, color);
  const t0 = A(-1, 1, y + h, inset);
  const t1 = A(1, 1, y + h, inset);
  const t2 = A(1, -1, y + h, inset);
  const t3 = A(-1, -1, y + h, inset);
  soup(b, [...t0, ...t1, ...t2, ...t0, ...t2, ...t3], top);
}

/** A clock dial on a wall facing `facing`, its centre at `at` (on the wall surface). */
export function clock(b: Builder, at: V3, facing: Facing, d: number, frame: number): void {
  const a = facingAngle(facing);
  b.group({ at, rotY: a }, () => {
    b.panel(d + 0.35, d + 0.35, frame, { at: [0, -(d + 0.35) / 2, 0], shape: 'circle', depth: 0.08 });
    b.panel(d, d, P.white, { at: [0, -d / 2, 0], shape: 'circle', depth: 0.12 });
    b.box(0.09, d * 0.36, 0.04, P.black, { at: [0, 0, 0.16], jitter: false });
    b.box(0.07, d * 0.44, 0.04, P.black, { at: [d * 0.15, -0.05, 0.17], rot: [0, 0, -2.2], jitter: false });
  });
}

/** A flag on a pole standing on `at`: `pole` tall, the flag hung from the top toward local +X. */
export function flagpole(b: Builder, at: V3, pole: number, o?: { w?: number; h?: number; rotY?: number; stars?: boolean }): void {
  const w = o?.w ?? 2.4;
  const h = o?.h ?? 1.3;
  b.group({ at, rotY: o?.rotY ?? 0 }, () => {
    b.cyl(0.09, pole, P.white, { segs: 6, rTop: 0.05 });
    b.sphere(0.12, P.gold, { at: [0, pole + 0.1, 0], segs: 6 });
    // the Stars and Stripes: seven red stripes on white, a blue canton
    const y0 = pole - h - 0.15;
    b.box(w, h, 0.03, P.white, { at: [0.08 + w / 2, y0, 0], jitter: false });
    for (let i = 0; i < 7; i++) b.box(w, h / 13, 0.05, 0xb3343a, { at: [0.08 + w / 2, y0 + (h * 2 * i) / 13, 0], jitter: false });
    b.box(w * 0.4, h * (7 / 13), 0.06, 0x2c3e6b, { at: [0.08 + w * 0.2, y0 + h * (6 / 13), 0], jitter: false });
  });
}

/** A deciduous street tree (a maple or an elm) on a short trunk. */
export function shadeTree(b: Builder, x: number, z: number, h: number): void {
  thinTree(b, h, { kind: 'round', at: [x, 0, z] });
}

// ------------------------------------------------------------------ THE COURTHOUSE OF 1839 (kept in 1871)

/** The courtroom block: walls from x0 to x1, z0 (back) to z1 (front wall inside the portico). */
export const CH = { x0: -8, x1: 8, z0: -12, z1: 10 };
/** Raised basement, ground floor of offices and the courtroom floor over it. */
export const PODIUM = 1.5;
export const FLOOR2 = 5.9;
/** Top of the walls (bottom of the entablature) and top of the entablature (the eaves). */
export const WALLTOP = 11.2;
export const EAVES = 12.6;
/** Rise of the low temple roof and of its pediment. */
export const RISE = 2.9;
/** The portico: its front edge, the line of the columns, and the foot of the steps. */
export const PORT_Z = 14.2;
export const COL_Z = 13.4;
export const STEP_Z = 17.2;
export const COLS = spread(6, -6.9, 6.9);
/** Where the cupola stands on the ridge (1839), and the clock tower in its place (1871). */
export const CUPOLA_Z = 3;
/** Window bays of the side walls. */
export const SIDE_BAYS = spread(5, -9.6, 7.6);

/** The courthouse wings of 1871 (each side, mirrored). */
export const WING = { x0: 8, x1: 19.2, z0: -11, z1: 5, top: 11.4, roof: 3.8 };

/** Colours of the 1839 courthouse: brick stuccoed and scored to look like stone, painted wood. */
export const STUCCO = 0xe7e0cd;
export const STUCCO_LINE = tint(STUCCO, -0.17);
export const TRIM = P.white;

/**
 * The county courthouse of 1839: a temple of stuccoed brick on a raised basement, a portico of six
 * Ionic columns with a low pediment, two storeys of six-over-six sash windows with green shutters
 * down the sides, and the courtroom upstairs. Also its lawn and walk. Everything here is built the
 * same in 1839 and 1871 (the cupola is separate), with colliders and decks.
 */
export function courthouseCore(b: Builder): void {
  const { x0, x1, z0, z1 } = CH;
  const W = x1 - x0;
  const D = z1 - z0;
  const zc = (z0 + z1) / 2;
  const stone = STUCCO;
  const dark = tint(stone, -0.06);
  const f = new Flat(b);

  // ---------------------------------------------------------- grounds: lawn, walk, two shade trees
  pave(b, -21.8, 21.8, STEP_Z, 21.8, tint(P.grass, 0.02), 0, 0.04);
  pave(b, -2.6, 2.6, STEP_Z, 21.8, P.paving, 0, 0.07);
  shadeTree(b, -16.5, 16.5, 10.5);
  shadeTree(b, 16.5, 17, 11);

  // ---------------------------------------------------------- raised basement and walls
  b.box(W + 0.3, PODIUM, D + 0.3, dark, { at: [0, 0, zc] });
  b.box(W + 0.5, 0.2, D + 0.5, tint(dark, -0.02), { at: [0, PODIUM - 0.2, zc], jitter: false });
  b.box(W, WALLTOP - PODIUM, D, stone, { at: [0, PODIUM, zc] });
  // corner pilasters (antae) on the four corners
  for (const sx of [-1, 1])
    for (const sz of [z0, z1]) b.box(0.9, WALLTOP - PODIUM, 0.9, TRIM, { at: [sx * (W / 2 - 0.35), PODIUM, sz + (sz === z1 ? -0.35 : 0.35)], jitter: false });
  // the entablature, carried round the block and over the portico
  b.box(W + 0.5, 0.8, PORT_Z - z0 + 0.25, TRIM, { at: [0, WALLTOP, (z0 + PORT_Z) / 2 - 0.125] });
  b.box(W + 0.9, EAVES - WALLTOP - 0.8, PORT_Z - z0 + 0.65, TRIM, { at: [0, WALLTOP + 0.8, (z0 + PORT_Z) / 2] });

  // scored stucco: joint lines on the three outer walls
  const LINE = 0.66;
  // (on a +x face u runs toward -z, on a -x face toward +z)
  joints(f, STUCCO_LINE, [W / 2, PODIUM, 0], '+x', -z1 + 0.8, -z0 - 0.8, 0, WALLTOP - PODIUM, LINE);
  joints(f, STUCCO_LINE, [-W / 2, PODIUM, 0], '-x', z0 + 0.8, z1 - 0.8, 0, WALLTOP - PODIUM, LINE);
  joints(f, STUCCO_LINE, [0, PODIUM, z0], '-z', -W / 2 + 0.8, W / 2 - 0.8, 0, WALLTOP - PODIUM, LINE);
  joints(f, STUCCO_LINE, [0, PODIUM, z1], '+z', -W / 2 + 0.8, W / 2 - 0.8, 0, WALLTOP - PODIUM, LINE);

  // ---------------------------------------------------------- the low temple roof and pediment
  const roofD = PORT_Z - z0 + 0.65;
  b.gable(W + 0.9, roofD, RISE, P.tinRoof, { at: [0, EAVES, (z0 + PORT_Z) / 2], ridge: 'z', overhang: 0.15, wall: stone, thick: 0.12 });
  // raking cornices along the front and back gables
  for (const ez of [PORT_Z + 0.33, z0 - 0.33]) {
    for (const s of [-1, 1]) b.beam([s * (W / 2 + 0.65), EAVES - 0.05, ez], [0, EAVES + RISE + 0.12, ez], 0.5, 0.35, TRIM);
    b.box(W + 1.1, 0.3, 0.5, TRIM, { at: [0, EAVES - 0.05, ez - (ez > 0 ? 0.08 : -0.08)], jitter: false });
  }
  // a round window in the tympanum
  b.window(1.1, 1.1, { at: [0, EAVES + 0.6, PORT_Z + 0.33], facing: '+z', shape: 'circle', frame: TRIM });
  b.window(0.9, 0.9, { at: [0, EAVES + 0.7, z0 - 0.33], facing: '-z', shape: 'circle', frame: TRIM });
  // two stove chimneys at the back
  for (const s of [-1, 1]) b.chimney(0.8, 2.6, 0.9, P.brickRed, { at: [s * 4.2, EAVES + RISE * 0.45, z0 + 2.2] });

  // ---------------------------------------------------------- the portico
  b.box(W + 0.3, PODIUM, PORT_Z - z1, dark, { at: [0, 0, (z1 + PORT_Z) / 2] });
  b.box(W, 0.06, PORT_Z - z1 - 0.2, P.marble, { at: [0, PODIUM, (z1 + PORT_Z) / 2 - 0.1], jitter: false });
  for (const x of COLS) column(b, [x, PODIUM, COL_Z], 0.46, WALLTOP - PODIUM, TRIM, 'ionic', 10);
  b.deck(W + 0.3, PORT_Z - z1, PODIUM, { at: [0, 0, (z1 + PORT_Z) / 2] });
  steps(b, W - 1, PODIUM, STEP_Z - PORT_Z, 7, P.marble, [0, 0, (PORT_Z + STEP_Z) / 2]);
  // cheek walls of the steps
  for (const s of [-1, 1]) b.box(0.5, PODIUM + 0.15, STEP_Z - PORT_Z, dark, { at: [s * (W / 2 - 0.1), 0, (PORT_Z + STEP_Z) / 2] });

  // the front wall inside the portico: the great door, windows either side on both floors
  const front: V3 = [0, 0, z1];
  b.panel(2.6, 4.0, TRIM, { at: [0, PODIUM, z1], facing: '+z', depth: 0.1 });
  b.panel(2.0, 3.0, P.doorGreen, { at: [0, PODIUM, z1], facing: '+z', depth: 0.14 });
  b.panel(0.05, 3.0, tint(P.doorGreen, -0.12), { at: [0, PODIUM, z1], facing: '+z', depth: 0.16 });
  sash(f, [0, PODIUM + 3.1, z1 + 0.1], '+z', 2.0, 0.7, { bars: [5, 1] });
  b.box(3.0, 0.3, 0.3, TRIM, { at: [0, PODIUM + 4.0, z1 + 0.15], jitter: false });
  for (const x of [-5.4, -2.9, 2.9, 5.4]) {
    sash(f, [x, PODIUM + 0.9, z1], '+z', 1.2, 2.5, { bars: [3, 4] });
    sash(f, [x, FLOOR2 + 1.1, z1], '+z', 1.3, 3.2, { bars: [3, 4] });
  }
  void front;

  // ---------------------------------------------------------- the sides: five bays, shuttered
  for (const s of [-1, 1]) {
    const fc: Facing = s > 0 ? '+x' : '-x';
    for (const z of SIDE_BAYS) {
      // the wall frame runs right-handed: on +x faces u = -z, on -x faces u = z
      const at: V3 = [s * (W / 2), 0, z];
      sash(f, [at[0], PODIUM + 0.9, z], fc, 1.2, 2.5, { bars: [3, 4], shutters: P.shutterGreen, sill: TRIM });
      sash(f, [at[0], FLOOR2 + 1.0, z], fc, 1.3, 3.4, { bars: [3, 4], shutters: P.shutterGreen, sill: TRIM });
      f.rect(P.windowDark, [at[0], 0, z], fc, 0, 0.45, 0.9, 0.55, 0.16); // basement light
    }
  }
  // the back: three bays, and a door to the jail yard at basement level
  for (const x of [-5, 0, 5]) {
    if (x !== 0) sash(f, [x, PODIUM + 0.9, z0], '-z', 1.2, 2.5, { bars: [3, 4], shutters: P.shutterGreen, sill: TRIM });
    sash(f, [x, FLOOR2 + 1.0, z0], '-z', 1.3, 3.4, { bars: [3, 4], shutters: P.shutterGreen, sill: TRIM });
  }
  b.panel(1.4, 2.3, P.doorGreen, { at: [0, PODIUM, z0], facing: '-z', depth: 0.1 });
  b.panel(1.9, 0.3, TRIM, { at: [0, PODIUM + 2.3, z0], facing: '-z', depth: 0.14 });
  steps(b, 2.4, PODIUM, 2.4, 6, dark, [0, 0, z0 - 1.2], Math.PI);
  f.flush();

  // ---------------------------------------------------------- colliders
  rectCollider(b, x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.05);
  for (const x of COLS) b.collider(1.1, 1.1, { at: [x, 0, COL_Z] });
  for (const s of [-1, 1]) b.collider(0.5, STEP_Z - PORT_Z, { at: [s * (W / 2 - 0.1), 0, (PORT_Z + STEP_Z) / 2] });
}

/** The cupola of 1839 on the ridge: a square base, an open octagonal belfry, a small dome. */
export function cupola(b: Builder): void {
  const z = CUPOLA_Z;
  const y0 = EAVES - 0.4;
  const top = EAVES + RISE + 0.9;
  b.box(3.4, top - y0, 3.4, TRIM, { at: [0, y0, z] });
  b.box(3.8, 0.35, 3.8, TRIM, { at: [0, top, z] });
  const yb = top + 0.35;
  const r = 1.35;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    b.box(0.22, 2.2, 0.22, TRIM, { at: [Math.sin(a) * r, yb, z + Math.cos(a) * r], jitter: false });
  }
  b.cyl(r - 0.25, 2.2, P.windowDark, { at: [0, yb, z], segs: 8 });
  b.cyl(r + 0.25, 0.4, TRIM, { at: [0, yb + 2.2, z], segs: 8 });
  b.dome(r + 0.05, P.tinRoof, { at: [0, yb + 2.6, z], segs: 8, squash: 0.85 });
  b.cyl(0.05, 1.4, P.iron, { at: [0, yb + 2.6 + r * 0.85, z], segs: 4 });
  b.sphere(0.16, P.gold, { at: [0, yb + 3.5 + r * 0.85, z], segs: 6 });
}

/** Height of the top of the cupola's dome, for anchors. */
export const CUPOLA_TOP = EAVES + RISE + 0.9 + 0.35 + 2.6 + 1.15;

// ------------------------------------------------------------------ THE ENLARGEMENT OF 1871

/** Brick and brownstone of the 1871 wings and tower. */
export const WING_BRICK = tint(P.brickRed, -0.02);
export const WING_STONE = P.brownstone;
/** Heights of the clock tower's stages. */
export const TOWER = { w: 5, y0: EAVES - 0.4, belfry: 19.6, clock: 23.8, roof: 29.2, top: 33.6 };

/** Cast-iron cresting along a roof edge: a rail with a row of spikes and finials, as flat faces. */
export function cresting(f: Flat, at: V3, facing: Facing, len: number, h: number): void {
  f.rect(P.castIron, at, facing, 0, 0, len, 0.08, 0);
  f.rect(P.castIron, at, facing, 0, h * 0.55, len, 0.06, 0);
  const n = Math.max(2, Math.round(len / 0.75));
  for (let i = 0; i <= n; i++) {
    const u = -len / 2 + (len * i) / n;
    const tall = i % 4 === 0 ? 1.35 : 1;
    f.poly(P.castIron, at, facing, [[u - 0.05, 0], [u + 0.05, 0], [u, h * tall]], 0);
  }
}

/** A dormer on a mansard slope: its face on the eaves line (`at`, facing `facing`), a segmental hood. */
function dormer(b: Builder, f: Flat, at: V3, facing: Facing, slate: number): void {
  const a = facingAngle(facing);
  b.group({ at, rotY: a }, () => {
    b.box(1.5, 1.9, 1.6, slate, { at: [0, 0, -0.8] });
    b.extrude(archOutline(1.8, 0.55, 'segmental', 4).map(([x, y]) => [x, y] as [number, number]).slice(1).concat([[-0.9, 0]]), 1.9, slate, { at: [0, 1.9, -0.75], jitter: false });
  });
  sash(f, [at[0] + Math.sin(a) * 0.01, at[1] + 0.25, at[2] + Math.cos(a) * 0.01], facing, 0.9, 1.4, { bars: [2, 2], shape: 'segmental', frame: P.cream });
}

/**
 * The two wings of 1871 either side of the old courthouse: pressed red brick on a brownstone
 * basement, tall two-over-two windows under arched stone hoods, a bracketed cornice, and a mansard
 * roof of slate in coloured bands with dormers and iron cresting. A side entrance in each end.
 */
export function victorianWings(b: Builder): void {
  const f = new Flat(b);
  const { x0, x1, z0, z1, top, roof } = WING;
  const w = x1 - x0;
  const d = z1 - z0;
  const zc = (z0 + z1) / 2;
  const slate = P.slate;
  const band = mix(P.slate, P.tinRoofRed, 0.45);
  for (const s of [-1, 1]) {
    const xc = s * (x0 + x1) / 2;
    const xo = s * x1;
    const fo: Facing = s > 0 ? '+x' : '-x';
    b.box(w, PODIUM, d + 0.2, WING_STONE, { at: [xc - s * 0.1, 0, zc] });
    b.box(w, top - PODIUM, d, WING_BRICK, { at: [xc, PODIUM, zc] });
    b.box(w + 0.1, 0.3, d + 0.3, WING_STONE, { at: [xc, FLOOR2 - 0.3, zc], jitter: false });
    // bracketed cornice
    b.box(w + 0.3, 0.6, d + 0.9, P.cream, { at: [xc + s * 0.15, top, zc] });
    b.box(w + 0.1, 0.25, d + 0.5, tint(P.cream, -0.1), { at: [xc, top - 0.25, zc], jitter: false });
    for (const z of spread(7, z0 + 0.6, z1 - 0.6)) b.box(0.18, 0.5, 0.35, P.cream, { at: [xo + s * 0.12, top - 0.5, z], jitter: false });
    for (const x of spread(5, x0 + 0.6, x1 - 0.6)) {
      b.box(0.18, 0.5, 0.35, P.cream, { at: [s * x, top - 0.5, z1 + 0.12], jitter: false });
      b.box(0.18, 0.5, 0.35, P.cream, { at: [s * x, top - 0.5, z0 - 0.12], jitter: false });
    }
    // mansard: slate, a band of red-tinted slate, slate again, flat top with cresting
    const yR = top + 0.6;
    const ins = 1.1;
    const mw = w + 0.1;
    const mx = xc + s * 0.05;
    const seg = (y0: number, y1: number, c: number) => {
      const i0 = (ins * (y0 - yR)) / roof;
      const i1 = (ins * (y1 - yR)) / roof;
      mansard(b, mw - 2 * i0, d + 0.6 - 2 * i0, y1 - y0, i1 - i0, c, [mx, y0, zc], P.tinRoof);
    };
    seg(yR, yR + 1.5, slate);
    seg(yR + 1.5, yR + 2.2, band);
    seg(yR + 2.2, yR + roof, slate);
    const cw = mw - 2 * ins;
    const cd = d + 0.6 - 2 * ins;
    for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
      const a = facingAngle(fc);
      const along = fc === '+z' || fc === '-z' ? cw : cd;
      cresting(f, [mx + Math.sin(a) * (cw / 2), yR + roof, zc + Math.cos(a) * (cd / 2)], fc, along, 0.6);
    }
    // dormers: two on the front, three on the end, two at the back
    for (const x of [x0 + 3.2, x1 - 3.2]) {
      dormer(b, f, [s * x, yR + 0.25, z1 + 0.2], '+z', slate);
      dormer(b, f, [s * x, yR + 0.25, z0 - 0.2], '-z', slate);
    }
    for (const z of [z0 + 3.5, zc, z1 - 3.5]) dormer(b, f, [xo + s * 0.2, yR + 0.25, z], fo, slate);

    // windows: tall two-over-two under arched brownstone hoods
    for (const x of [x0 + 2.4, (x0 + x1) / 2, x1 - 2.4]) {
      for (const [z, fz] of [[z1, '+z'], [z0, '-z']] as [number, Facing][]) {
        sash(f, [s * x, PODIUM + 0.8, z], fz, 1.25, 2.9, { bars: [2, 2], shape: 'segmental', frame: P.cream, lintel: WING_STONE, sill: WING_STONE });
        sash(f, [s * x, FLOOR2 + 0.9, z], fz, 1.3, 3.4, { bars: [2, 2], shape: 'round', frame: P.cream, lintel: WING_STONE, sill: WING_STONE });
      }
    }
    const endZ = [z0 + 2.2, z0 + 5, z1 - 5, z1 - 2.2];
    for (const z of endZ) {
      sash(f, [xo, PODIUM + 0.8, z], fo, 1.25, 2.9, { bars: [2, 2], shape: 'segmental', frame: P.cream, lintel: WING_STONE, sill: WING_STONE });
      sash(f, [xo, FLOOR2 + 0.9, z], fo, 1.3, 3.4, { bars: [2, 2], shape: 'round', frame: P.cream, lintel: WING_STONE, sill: WING_STONE });
    }
    // the side entrance in the middle of the end, with a round-arched window over it
    f.arch(WING_STONE, [xo, PODIUM, zc], fo, 0, 0, 2.5, 3.7, 'round', 0.03);
    f.arch(P.doorBlack, [xo, PODIUM, zc], fo, 0, 0, 1.9, 3.3, 'round', 0.06);
    f.rect(tint(P.oakDark, 0.05), [xo, PODIUM, zc], fo, 0, 0, 1.7, 2.5, 0.08);
    sash(f, [xo, FLOOR2 + 0.9, zc], fo, 1.6, 3.4, { bars: [2, 2], shape: 'round', frame: P.cream, lintel: WING_STONE, sill: WING_STONE });
    steps(b, 3.2, PODIUM, 2.4, 6, WING_STONE, [xo + s * 1.2, 0, zc], s > 0 ? Math.PI / 2 : -Math.PI / 2);
    // quoins at the outer corners
    for (const z of [z0, z1])
      for (let y = PODIUM, i = 0; y < top - 0.4; y += 0.55, i++) {
        const wq = i % 2 ? 0.5 : 0.85;
        const fz: Facing = z === z1 ? '+z' : '-z';
        f.rect(P.cream, [xo, y, z], fz, (z === z1 ? s : -s) * -(wq / 2), 0, wq, 0.5, 0.025);
        f.rect(P.cream, [xo, y, z], fo, ((s > 0) === (z === z1) ? 1 : -1) * (wq / 2), 0, wq, 0.5, 0.025);
      }
    // basement lights
    for (const x of [x0 + 2.4, (x0 + x1) / 2, x1 - 2.4]) f.rect(P.windowDark, [s * x, 0, z1 + 0.1], '+z', 0, 0.45, 0.9, 0.55, 0.05);
    rectCollider(b, s > 0 ? x0 : -x1, s > 0 ? x1 + 0.2 : -x0, z0 - 0.2, z1 + 0.2);
  }
  f.flush();
}

/**
 * The clock tower of 1871, rising from the ridge where the cupola stood: a brick shaft with louvred
 * arched openings for the bell, a clock stage with four dials, a tall concave mansard of slate with
 * iron cresting, and a finial.
 */
export function clockTower(b: Builder): void {
  const f = new Flat(b);
  const { w, y0, belfry, clock: ck, roof, top } = TOWER;
  const z = CUPOLA_Z;
  const h = w / 2;
  b.box(w, belfry - y0, w, WING_BRICK, { at: [0, y0, z] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.6, belfry - y0, 0.6, WING_STONE, { at: [sx * (h - 0.2), y0, z + sz * (h - 0.2)], jitter: false });
  b.box(w + 0.4, 0.4, w + 0.4, WING_STONE, { at: [0, belfry - 0.4, z], jitter: false });
  for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
    const a = facingAngle(fc);
    const at: V3 = [Math.sin(a) * h, 0, z + Math.cos(a) * h];
    // paired arched louvred openings for the bell
    for (const u of [-0.8, 0.8]) {
      f.arch(WING_STONE, [at[0], belfry - 4.8, at[2]], fc, u, 0, 1.25, 3.7, 'round', 0.03);
      f.arch(P.windowDark, [at[0], belfry - 4.8, at[2]], fc, u, 0.1, 1.0, 3.45, 'round', 0.05);
      for (let k = 0; k < 6; k++) f.rect(tint(P.oakDark, 0.1), [at[0], belfry - 4.8, at[2]], fc, u, 0.4 + k * 0.42, 1.0, 0.12, 0.07);
    }
  }
  // the clock stage, a little wider, with a bracketed cornice
  b.box(w + 0.3, ck - belfry, w + 0.3, WING_BRICK, { at: [0, belfry, z] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.7, ck - belfry, 0.7, WING_STONE, { at: [sx * (h - 0.1), belfry, z + sz * (h - 0.1)], jitter: false });
  for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
    const a = facingAngle(fc);
    clock(b, [Math.sin(a) * (h + 0.15), (belfry + ck) / 2 - 0.1, z + Math.cos(a) * (h + 0.15)], fc, 2.5, WING_STONE);
  }
  b.box(w + 1.1, 0.5, w + 1.1, P.cream, { at: [0, ck, z] });
  for (const s of [-1, 1])
    for (const u of spread(4, -h + 0.3, h - 0.3)) {
      b.box(0.18, 0.45, 0.4, P.cream, { at: [u, ck - 0.45, z + s * (h + 0.32)], jitter: false });
      b.box(0.4, 0.45, 0.18, P.cream, { at: [s * (h + 0.32), ck - 0.45, z + u], jitter: false });
    }
  // the tall mansard, curved inward in three steps, and a lantern on top
  const rw = w + 0.9;
  const prof = [0, 0.45, 0.8, 1.05];
  const ys = [ck + 0.5, ck + 2.2, ck + 3.7, roof];
  for (let i = 0; i < 3; i++) mansard(b, rw - 2 * prof[i], rw - 2 * prof[i], ys[i + 1] - ys[i], prof[i + 1] - prof[i], i === 1 ? mix(P.slate, P.tinRoofRed, 0.45) : P.slate, [0, ys[i], z]);
  // a round dormer (oeil-de-boeuf) on each face of the roof
  for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
    const a = facingAngle(fc);
    b.group({ at: [Math.sin(a) * (rw / 2 - 0.5), ck + 1.6, z + Math.cos(a) * (rw / 2 - 0.5)], rotY: a }, () => {
      b.box(1.1, 1.3, 1.0, P.slate, { at: [0, 0, -0.3] });
      b.panel(0.8, 0.8, P.cream, { at: [0, 0.25, 0.2], shape: 'circle', depth: 0.06 });
      b.panel(0.55, 0.55, P.windowDark, { at: [0, 0.37, 0.2], shape: 'circle', depth: 0.09 });
      b.cone(0.75, 0.6, P.slate, { at: [0, 1.3, -0.3], segs: 4, rotY: Math.PI / 4 });
    });
  }
  const tw = rw - 2 * prof[3];
  for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
    const a = facingAngle(fc);
    cresting(f, [Math.sin(a) * (tw / 2), roof, z + Math.cos(a) * (tw / 2)], fc, tw, 0.7);
  }
  b.pyramid(tw, tw, top - roof - 1.4, P.slate, { at: [0, roof, z] });
  b.cyl(0.07, 2.2, P.castIron, { at: [0, top - 1.6, z], segs: 4 });
  b.sphere(0.2, P.gold, { at: [0, top - 0.9, z], segs: 6 });
  f.flush();
}
