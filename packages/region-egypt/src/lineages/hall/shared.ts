import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';
import * as THREE from 'three';

/* Helpers for the governor's seat: merged boxes and panes, soft mud walls, posts, and the furniture of an office yard. */

export type Side = '+z' | '-z' | '+x' | '-x';

/** Swept earth of a yard. */
export const EARTH = mix(P.mudPlasterNile, P.desertSand, 0.45);
/** Ends of reeds and unpainted wood seen in shadow. Dark, but not a pane, so it stays dark at night. */
export const DARK = 0x4a3f35;

const still = { jitter: false as const };

function geom(p: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

/** A fixed pseudo-random figure from 0 to 1 for a place, so that two states of a building agree. */
export const hash = (a: number, b = 0): number => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** One flat rectangle on a wall: the middle of its bottom edge on the wall face, and its size. */
export interface Pane { x: number; y: number; z: number; w: number; h: number; f: Side }

/** Many flat rectangles as one piece, two triangles each. */
export function panes(b: Builder, list: Pane[], color: number, o: { out?: number; mat?: 'glass'; glow?: boolean } = {}) {
  if (!list.length) return;
  const out = o.out ?? 0.04, p: number[] = [];
  for (const { x, y, z, w, h, f } of list) {
    const alongX = f === '+z' || f === '-z', s = f === '+z' || f === '+x' ? 1 : -1;
    const c = (u: number, v: number): Vec3 => (alongX ? [x + u * s, y + v, z + out * s] : [x + out * s, y + v, z - u * s]);
    const [A, B, C, D] = [c(-w / 2, 0), c(w / 2, 0), c(w / 2, h), c(-w / 2, h)];
    p.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  b.add(geom(p), color, { ...still, mat: o.mat, glow: o.glow });
}

/** Centre x, foot y, centre z, then width, height, depth. */
export type Bx = [number, number, number, number, number, number];

/** Many boxes as one piece, 12 triangles each. */
export function boxes(b: Builder, list: Bx[], color: number, o: { glow?: boolean; mat?: 'glass' } = {}) {
  if (!list.length) return;
  const p: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2];
    const q = (a: Vec3, c: Vec3, e: Vec3, g: Vec3) => p.push(...a, ...c, ...e, ...a, ...e, ...g);
    q([X[0], Y[0], Z[1]], [X[1], Y[0], Z[1]], [X[1], Y[1], Z[1]], [X[0], Y[1], Z[1]]);
    q([X[1], Y[0], Z[0]], [X[0], Y[0], Z[0]], [X[0], Y[1], Z[0]], [X[1], Y[1], Z[0]]);
    q([X[1], Y[0], Z[1]], [X[1], Y[0], Z[0]], [X[1], Y[1], Z[0]], [X[1], Y[1], Z[1]]);
    q([X[0], Y[0], Z[0]], [X[0], Y[0], Z[1]], [X[0], Y[1], Z[1]], [X[0], Y[1], Z[0]]);
    q([X[0], Y[1], Z[1]], [X[1], Y[1], Z[1]], [X[1], Y[1], Z[0]], [X[0], Y[1], Z[0]]);
    q([X[0], Y[0], Z[0]], [X[1], Y[0], Z[0]], [X[1], Y[0], Z[1]], [X[0], Y[0], Z[1]]);
  }
  b.add(geom(p), color, { ...still, ...o });
}

/** Many upright posts as one piece: foot, radius and height of each. 3 triangles a facet. */
export function posts(b: Builder, list: { at: Vec3; r: number; h: number }[], color: number, segs = 7, taper = 0.86) {
  const p: number[] = [];
  for (const { at: [x, y, z], r, h } of list) for (let i = 0; i < segs; i++) {
    const c = (k: number, rr: number, yy: number): Vec3 => [x + Math.sin((k / segs) * 2 * Math.PI) * rr, y + yy, z + Math.cos((k / segs) * 2 * Math.PI) * rr];
    const A = c(i, r, 0), B = c(i + 1, r, 0), C = c(i + 1, r * taper, h), D = c(i, r * taper, h);
    p.push(...A, ...B, ...C, ...A, ...C, ...D, ...D, ...C, x, y + h, z);
  }
  b.add(geom(p), color, still);
}

/**
 * A mud-brick wall along a line: thick at the foot, thinner at the top, its upper edge soft and
 * uneven. It is solid for walkers. Straight runs along X or Z only.
 */
export function mudWall(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, t: number, color: number, wave = 0.16) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3.6));
  const ux = (x1 - x0) / len, uz = (z1 - z0) / len, p: number[] = [];
  const pt = (i: number, side: number, y: number): Vec3 => {
    const s = (len * i) / n, k = (side * t * (y > 0 ? 0.72 : 1)) / 2;
    return [x0 + ux * s - uz * k, y, z0 + uz * s + ux * k];
  };
  const top = (i: number) => h + (hash(x0 + ux * len * (i / n) + 3.1, z0 + uz * len * (i / n)) - 0.5) * 2 * wave;
  const q = (a: Vec3, c: Vec3, e: Vec3, g: Vec3) => p.push(...a, ...c, ...e, ...a, ...e, ...g);
  for (let i = 0; i < n; i++) {
    const ya = top(i), yb = top(i + 1);
    q(pt(i, 1, 0), pt(i + 1, 1, 0), pt(i + 1, 1, yb), pt(i, 1, ya));
    q(pt(i + 1, -1, 0), pt(i, -1, 0), pt(i, -1, ya), pt(i + 1, -1, yb));
    q(pt(i, 1, ya), pt(i + 1, 1, yb), pt(i + 1, -1, yb), pt(i, -1, ya));
  }
  for (const i of [0, n]) {
    const y = top(i);
    q(pt(i, 1, 0), pt(i, -1, 0), pt(i, -1, y), pt(i, 1, y));
  }
  b.add(geom(p), color, still);
  b.collider(Math.abs(x1 - x0) || t, Math.abs(z1 - z0) || t, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

/** Trodden earth or paving: a thin sheet just clear of the ground. */
export function yard(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, y = 0.03) {
  b.box(x1 - x0, y, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...still });
}

export interface BlockOpts {
  batter?: number;
  /** Height of the parapet round the roof, 0 for none; the colour of the roof itself. */
  parapet?: number;
  roof?: number;
  /** Leave the roof off, with walls this thick and a floor of this colour, to look inside. */
  open?: { t?: number; floor?: number; inner?: number };
  /** No ceiling logs. */
  logs?: boolean;
  /** Doorways on the sides, drawn through the wall when it is open. */
  solid?: boolean;
}

/**
 * A mud-brick block x0..x1 by z0..z1 with a flat roof behind a parapet; or, `open`, the same walls
 * without the roof. Measured at the foot. Solid for walkers.
 */
export function mudBlock(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, color: number, o: BlockOpts = {}) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, bt = o.batter ?? 0.025, ph = o.parapet ?? 0.5;
  if (o.open) {
    const t = o.open.t ?? 0.7, inn = o.open.inner ?? tint(color, -0.06), H = h + ph;
    const p: number[] = [], i: number[] = [], c: number[] = [];
    const q = (l: number[], a: Vec3, e: Vec3, f: Vec3, g: Vec3) => l.push(...a, ...e, ...f, ...a, ...f, ...g);
    const O = (k: number, y: number): Vec3 => { const s = bt * y; return [k === 0 || k === 3 ? x0 + s : x1 - s, y, k < 2 ? z1 - s : z0 + s]; };
    const I = (k: number, y: number): Vec3 => [k === 0 || k === 3 ? x0 + t : x1 - t, y, k < 2 ? z1 - t : z0 + t];
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      q(p, O(k, 0), O(m, 0), O(m, H), O(k, H));
      q(i, I(m, 0.05), I(k, 0.05), I(k, H), I(m, H));
      q(c, O(k, H), O(m, H), I(m, H), I(k, H));
    }
    b.add(geom(p), color, still);
    b.add(geom(i), inn, still);
    b.add(geom(c), tint(color, 0.05), still);
    b.box(w - t * 2 + 0.1, 0.06, d - t * 2 + 0.1, o.open.floor ?? tint(color, 0.02), { at: [cx, 0, cz], ...still });
  } else {
    b.batterWall(w, h, d, color, { at: [cx, 0, cz], batter: bt, ...still });
    const tw = w - bt * h * 2, td = d - bt * h * 2;
    if (o.logs !== false) b.mudRoof(tw, td, color, { at: [cx, h, cz], parapet: ph, spacing: 1.5, logs: 0.24, t: 0.34, ...still });
    else b.mudRoof(tw, td, color, { at: [cx, h, cz], parapet: ph, only: [], t: 0.34, ...still });
  }
  if (o.solid !== false) b.collider(w, d, { at: [cx, 0, cz] });
}

/** A tall storage jar with a mud stopper. */
export function jars(b: Builder, list: Vec3[], o: { r?: number; h?: number; color?: number; seal?: number } = {}) {
  return b.loose(() => {
    const r = o.r ?? 0.27, h = o.h ?? 0.85, c = o.color ?? P.terracotta;
    for (const at of list) {
      b.lathe([[r * 0.45, 0], [r, h * 0.55], [r * 0.5, h * 0.88], [r * 0.6, h * 0.94]], c, { at, segs: 7 });
      b.cone(r * 0.56, h * 0.2, o.seal ?? P.nileMud, { at: [at[0], at[1] + h * 0.92, at[2]], segs: 7, ...still });
    }
  });
}

/** A round clay oven with its fire showing. */
export function oven(b: Builder, at: Vec3, rotY = 0, r = 0.6) {
  b.group({ at, rotY }, () => {
    b.lathe([[r, 0], [r * 0.95, r * 0.8], [r * 0.5, r * 1.5], [r * 0.32, r * 1.55]], tint(P.nileMud, 0.05), { segs: 9 });
    b.panel(r * 0.55, r * 0.5, 0xd8873a, { at: [0, 0.08, r * 0.92], shape: 'round', depth: 0.05, glow: true });
    b.light([0, 0, r + 0.5], 2.4, 0xff9a40);
  });
}

/** A torch or an oil lamp on a post. */
export function torch(b: Builder, at: Vec3, h = 1.8) {
  b.cyl(0.05, h, P.palmLog, { at, segs: 5 });
  b.cyl(0.06, 0.14, P.terracotta, { at: [at[0], at[1] + h, at[2]], rTop: 0.14, segs: 6 });
  b.loose(() => b.cone(0.07, 0.2, P.windowLit, { at: [at[0], at[1] + h + 0.12, at[2]], segs: 5, ...still }));
  b.light(at, 3.4, 0xffa850);
}

/** A plain draped block on a pedestal: a statue without features. */
export function blockStatue(b: Builder, at: Vec3, h: number, color: number, base: number) {
  return b.lasting(() => {
    const [x, y, z] = at;
    boxes(b, [[x, y, z, 1.0, 1.1, 1.0], [x, y + 1.1, z, 1.15, 0.12, 1.15]], base);
    b.cyl(0.32 * (h / 1.9), h * 0.8, color, { at: [x, y + 1.22, z], rTop: 0.25 * (h / 1.9), segs: 7, ...still });
    b.box(0.26, h * 0.17, 0.26, color, { at: [x, y + 1.22 + h * 0.83, z], ...still });
  });
}

/** A flag of coloured bands flying to local +X from the top of a staff; the staff is drawn too. */
export function flag(b: Builder, at: Vec3, h: number, bands: number[], o: { w?: number; fh?: number; pole?: number; upright?: boolean; spot?: number } = {}) {
  return b.loose(() => {
    const w = o.w ?? 2.1, fh = o.fh ?? 1.35, [x, y, z] = at, n = bands.length;
    b.cyl(0.08, h, o.pole ?? P.palmLog, { at, rTop: 0.05, segs: 6, ...still });
    bands.forEach((c, i) => {
      if (o.upright) b.box(w / n, fh, 0.04, c, { at: [x + 0.05 + (w * (i + 0.5)) / n, y + h - fh - 0.1, z], ...still });
      else b.box(w, fh / n, 0.04, c, { at: [x + 0.05 + w / 2, y + h - fh - 0.1 + (fh * (n - 1 - i)) / n, z], ...still });
    });
    if (o.spot !== undefined) b.box(fh * 0.3, fh * 0.3, 0.07, o.spot, { at: [x + 0.05 + w * 0.45, y + h - fh * 0.65 - 0.1, z], ...still });
  });
}

/** A straight flight against a wall, climbing toward local -Z from +Z, solid beneath. */
export function mudStair(b: Builder, at: Vec3, rotY: number, w: number, h: number, run: number, color: number) {
  b.group({ at, rotY }, () => {
    const n = Math.max(3, Math.round(h / 0.32)), pts: [number, number][] = [[0, 0]];
    for (let i = 0; i < n; i++) pts.push([(run * i) / n, (h * (i + 1)) / n], [(run * (i + 1)) / n, (h * (i + 1)) / n]);
    pts.push([run, 0]);
    b.extrude(pts, w, color, { rotY: Math.PI / 2, ...still });
  });
}

/** A saddle horse, plainly blocked out; its nose is toward local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number, saddle?: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.56, 1.45, color, { at: [0, 0.85, 0] });
      b.beam([0, 1.25, 0.6], [0, 1.85, 1.0], 0.24, 0.38, color);
      b.beam([0, 1.85, 0.9], [0, 1.62, 1.42], 0.2, 0.24, color);
      boxes(b, [-0.15, 0.15].flatMap((x) => [-0.58, 0.58].map((z): Bx => [x, 0, z, 0.13, 0.88, 0.15])), tint(color, -0.05));
      b.beam([0, 1.35, -0.72], [0, 0.7, -0.9], 0.1, 0.1, tint(color, -0.12));
      if (saddle !== undefined) b.box(0.56, 0.16, 0.7, saddle, { at: [0, 1.36, 0] });
    });
  });
}

/** A rug or mat on the ground. */
export function mat(b: Builder, at: Vec3, w: number, d: number, color: number, rotY = 0) {
  return b.loose(() => {
    b.box(w, 0.04, d, color, { at, rotY, ...still });
  });
}
