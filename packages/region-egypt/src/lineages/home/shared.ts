import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers for the town house. The plot is 9 × 16 (x from -4.5 to 4.5, z from -8 to 8), the lane along
 * the front (+Z), and neighbours stand against both sides, so the side walls are blank.
 *
 * This lineage stands on a hundred plots and more, so everything is drawn cheaply. The two pieces that
 * give the look are `mudBlock` (a room or a whole storey of mud brick with its flat roof: leaning a
 * little, corners rubbed round, the top uneven) and `mudWall` (a free-standing yard wall of the same).
 * Doors, windows and patches are flat shapes set on a block's face through `onFace`, which follows the
 * lean of the wall.
 *
 * What varies from house to house comes from `trait`, which depends on the plot's seed and a name and
 * not on the random stream, so a revision cannot disturb anything built before it.
 */

export const Q = { jitter: false as const };
/** The dark of a doorway or an unglazed window: not a glazing colour, which would light up at night. */
export const SHADE = 0x40352b;
/** Dry stalks of durra, wheat or cane, stacked for fuel. */
export const STRAW = 0xbfa672;

export type Rect = [number, number, number, number];
export type Pt = [number, number];
export type Side = '+z' | '-z' | '+x' | '-x';

// ---------------------------------------------------------------- what the seed decides

/** A number from 0 to 1 fixed by the plot's seed and a name. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0)();
}

/** One of a list, by the plot's seed; the main plot always has the first. */
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

/** True on a share `p` of the plots; the main plot has what `hero` says. */
export function maybe(b: Builder, name: string, p: number, hero = true): boolean {
  return b.variant === 0 ? hero : trait(b, name) < p;
}

/** The side the door is on: +1 to the right as seen from the lane, -1 to the left. The main plot has it on the right. */
export function doorSide(b: Builder): 1 | -1 {
  return maybe(b, 'door', 0.5) ? 1 : -1;
}

// ---------------------------------------------------------------- triangles

/** A handful of triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: Vec3, q: Vec3, r: Vec3): this {
    this.pos.push(...p, ...q, ...r);
    return this;
  }
  quad(p: Vec3, q: Vec3, r: Vec3, s: Vec3): this {
    return this.tri(p, q, r).tri(p, r, s);
  }
  add(b: Builder, color: number, o: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

/** A box given by its limits: x0 to x1, y0 to y1, z0 to z1. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean } = Q): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** Level flat rectangles as one piece (a yard, a mat): each is [x0, x1, z0, z1] at height y. */
export function floors(b: Builder, rects: Rect[], y: number, color: number): void {
  const m = new Mesh();
  for (const [x0, x1, z0, z1] of rects) m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  m.add(b, color);
}

/** Flat rectangles on a wall, two triangles each: [u, v, w, h], u the middle and v the bottom. Call inside `onFace`. */
export function flats(b: Builder, rects: Rect[], color: number, off = 0.03, o: { glow?: boolean } = {}): void {
  const m = new Mesh();
  for (const [u, v, w, h] of rects) m.quad([u - w / 2, v, off], [u + w / 2, v, off], [u + w / 2, v + h, off], [u - w / 2, v + h, off]);
  m.add(b, color, o);
}

// ---------------------------------------------------------------- mud brick

/** A block of mud brick as built by `mudBlock`. */
export interface Block {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0: number;
  /** Height of the walls, with the parapet. */
  h: number;
  lean: number;
  /** Height above the ground of the roof you can stand on. */
  roof: number;
}

export interface BlockOpts {
  /** The foot of the block (default 0: the ground). */
  y0?: number;
  /** How far the walls lean in, in metres per metre (default 0.025). */
  lean?: number;
  /** How far the roof lies below the wall top (default 0.45). 0 closes the top with a low swell of mud; the whole height leaves an open room. */
  parapet?: number;
  /** Colour of the roof (default a little darker than the wall). */
  floor?: number;
  /** How uneven the wall top is (default 0.07 m either way). */
  uneven?: number;
  /** How far the wall tops dip between the corners (default 0.05). */
  dip?: number;
  /** Thickness of the wall at the top (default 0.3). */
  t?: number;
  /** Draw the walls only: a foot with something standing on it. */
  walls?: boolean;
  /** A name, so that two blocks of one house have different tops. */
  key?: string;
}

/**
 * A room, a storey or a whole house of mud brick with its flat roof: walls that lean a little, corners
 * rubbed round, an uneven top with a soft edge, and the roof lying inside a low parapet. h is the
 * height of the walls with the parapet. About 150 to 200 triangles.
 */
export function mudBlock(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, color: number, o: BlockOpts = {}): Block {
  const { y0 = 0, lean = 0.025, parapet = 0.45, uneven = 0.07, dip = 0.05, t = 0.3 } = o;
  const rnd = mulberry32(Math.floor(trait(b, `block ${o.key ?? ''}${x0.toFixed(1)}${z0.toFixed(1)}`) * 1e6) + 3);
  const c = 0.13; // the rubbed corner
  // the outline: at each point its place, which walls it belongs to, and the height of the top there
  const line: { x: number; z: number; sx: number; sz: number; top: number }[] = [];
  const run = (xa: number, za: number, xb: number, zb: number, sx: number, sz: number, ex: number, ez: number) => {
    const len = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(len / (b.variant ? 3.1 : 2.3)));
    for (let i = 0; i <= n; i++) {
      const s = i / n, end = i === 0 || i === n;
      const wob = end ? 0.5 : i % 2 ? -0.3 : 0.3;
      line.push({
        x: xa + (xb - xa) * s, z: za + (zb - za) * s,
        sx: sx || (i === 0 ? -ex : i === n ? ex : 0), sz: sz || (i === 0 ? -ez : i === n ? ez : 0),
        top: h + (wob + (rnd() - 0.5) * 1.2) * uneven - dip * 4 * s * (1 - s),
      });
    }
  };
  run(x0 + c, z1, x1 - c, z1, 0, 1, 1, 0);
  run(x1, z1 - c, x1, z0 + c, 1, 0, 0, -1);
  run(x1 - c, z0, x0 + c, z0, 0, -1, -1, 0);
  run(x0, z0 + c, x0, z1 - c, -1, 0, 0, 1);
  const open = parapet > 0;
  const roof = y0 + h - parapet;
  const p = (i: number, y: number, inset: number): Vec3 => {
    const q = line[i % line.length];
    return [q.x - q.sx * inset, y0 + y, q.z - q.sz * inset];
  };
  const W = new Mesh(), U = new Mesh(), I = new Mesh(), F = new Mesh();
  const mid: Vec3 = [(x0 + x1) / 2, open ? roof : y0 + h + 0.05, (z0 + z1) / 2];
  for (let i = 0; i < line.length; i++) {
    const j = i + 1, a = line[i].top, d = line[j % line.length].top;
    const e = 0.14;
    W.quad(p(i, 0, 0), p(j, 0, 0), p(j, d - e, lean * (d - e)), p(i, a - e, lean * (a - e)));
    U.quad(p(i, a - e, lean * (a - e)), p(j, d - e, lean * (d - e)), p(j, d, lean * d + 0.08), p(i, a, lean * a + 0.08));
    if (o.walls) continue;
    if (!open) {
      F.tri(p(i, a, lean * a + 0.08), p(j, d, lean * d + 0.08), mid);
      continue;
    }
    const r = h - parapet;
    U.quad(p(i, a, lean * a + 0.08), p(j, d, lean * d + 0.08), p(j, d - 0.05, lean * d + t), p(i, a - 0.05, lean * a + t));
    I.quad(p(i, a - 0.05, lean * a + t), p(j, d - 0.05, lean * d + t), p(j, r, lean * d + t), p(i, r, lean * a + t));
    F.tri(p(i, r, lean * a + t), p(j, r, lean * d + t), mid);
  }
  W.add(b, color, { jitter: true });
  U.add(b, tint(color, 0.035));
  I.add(b, tint(color, -0.045));
  F.add(b, o.floor ?? tint(color, -0.03));
  return { x0, x1, z0, z1, y0, h, lean, roof };
}

/**
 * Work on one face of a block: inside `fn` x runs to the right as you look at the wall, y up it and z
 * out of it, and the frame leans with the wall. `u` turns a place on the plot (x for the front and
 * back, z for the sides) into the x of this frame.
 */
export function onFace(b: Builder, k: Block, side: Side, fn: (u: (w: number) => number) => void): void {
  const at: Vec3 = side === '+z' ? [0, k.y0, k.z1] : side === '-z' ? [0, k.y0, k.z0] : side === '+x' ? [k.x1, k.y0, 0] : [k.x0, k.y0, 0];
  b.group({ at, rotY: facingAngle(side), rot: [-k.lean, 0, 0] }, () => fn((w) => (side === '+z' || side === '-x' ? w : -w)));
}

/** A free-standing wall of mud brick from (xa, za) to (xb, zb), thicker at the foot, with a rounded and uneven top. */
export function mudWall(b: Builder, xa: number, za: number, xb: number, zb: number, h: number, color: number, t = 0.34, key = ''): void {
  const rnd = mulberry32(Math.floor(trait(b, `wall ${key}${xa}${za}`) * 1e6) + 5);
  const len = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(len / (b.variant ? 2.8 : 1.9)));
  const nx = (zb - za) / len, nz = -(xb - xa) / len;
  const W = new Mesh(), U = new Mesh();
  const ring = (i: number): Vec3[] => {
    const s = i / n, y = h + (rnd() - 0.5) * 0.22, x = xa + (xb - xa) * s, z = za + (zb - za) * s;
    const q = (o: number, v: number): Vec3 => [x + nx * o, v, z + nz * o];
    return [q(t / 2, 0), q(t * 0.41, y - 0.12), q(t * 0.12, y), q(-t * 0.12, y), q(-t * 0.41, y - 0.12), q(-t / 2, 0)];
  };
  let a = ring(0);
  const cap = (r: Vec3[]) => { for (let i = 1; i < 5; i++) W.tri(r[0], r[i], r[i + 1]); };
  cap(a);
  for (let i = 1; i <= n; i++) {
    const c = ring(i);
    for (let k = 0; k < 5; k++) (k === 0 || k === 4 ? W : U).quad(a[k], c[k], c[k + 1], a[k + 1]);
    a = c;
  }
  cap(a);
  W.add(b, color, { jitter: true });
  U.add(b, tint(color, 0.035));
}

/** Uneven patches on a wall where the plaster has been renewed or has fallen: [u, v, w, h]. Call inside `onFace`. */
export function patches(b: Builder, spots: Rect[], color: number, off = 0.012): void {
  const m = new Mesh();
  spots.forEach(([u, v, w, h], s) => {
    const r = Array.from({ length: 7 }, (_, i): Vec3 => {
      const a = (i / 7) * Math.PI * 2 + s, k = 0.78 + 0.22 * Math.sin(i * 2.7 + s * 1.9);
      return [u + Math.cos(a) * (w / 2) * k, v + h / 2 + Math.sin(a) * (h / 2) * k, off];
    });
    for (let i = 1; i < 6; i++) m.tri(r[0], r[i], r[i + 1]);
  });
  m.add(b, color);
}

/** Lines of brick joints across a wall from u0 to u1, dipping by `dip` in the middle. Call inside `onFace`. */
export function sagLines(b: Builder, u0: number, u1: number, ys: number[], dip: number, color: number, h = 0.05, off = 0.015): void {
  const m = new Mesh(), n = 4;
  for (const y of ys)
    for (let i = 0; i < n; i++) {
      const p = (k: number, up: number): Vec3 => { const s = k / n; return [u0 + (u1 - u0) * s, y - dip * 4 * s * (1 - s) + up, off]; };
      m.quad(p(i, 0), p(i + 1, 0), p(i + 1, h), p(i, h));
    }
  m.add(b, color);
}

/** The ends of the palm logs that carry a roof, in a row from u0 to u1 at height v. Call inside `onFace`. */
export function logEnds(b: Builder, u0: number, u1: number, v: number, spacing = 0.8, out = 0.2, color: number = P.palmLog): void {
  const n = Math.max(2, Math.round((u1 - u0) / spacing) + 1), r = 0.075;
  const L = new Mesh(), E = new Mesh();
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / (n - 1), y = v + (i % 3) * 0.02;
    const c: Pt[] = [[u - r, y], [u, y - r], [u + r, y], [u, y + r]];
    for (let k = 0; k < 4; k++) { const [p, q] = [c[k], c[(k + 1) % 4]]; L.quad([p[0], p[1], -0.05], [q[0], q[1], -0.05], [q[0], q[1], out], [p[0], p[1], out]); }
    E.quad([c[0][0], c[0][1], out], [c[1][0], c[1][1], out], [c[2][0], c[2][1], out], [c[3][0], c[3][1], out]);
  }
  L.add(b, color);
  E.add(b, tint(color, 0.1));
}

/**
 * A door on a wall: a plank leaf (or, without `leaf`, the dark of an open doorway) between jambs and
 * under a lintel that stand `out` proud of the face. Call inside `onFace`; (u, v) is the middle of its sill.
 */
export function door(b: Builder, u: number, v: number, w: number, h: number, o: { leaf?: number; jamb?: number; lintel?: number; jw?: number; out?: number } = {}): void {
  const { jamb = P.palmLog, jw = 0.14, out = 0.09 } = o;
  flats(b, [[u, v, w, h]], o.leaf ?? SHADE, 0.03);
  if (o.leaf !== undefined) flats(b, [[u - w / 6, v, 0.025, h], [u + w / 6, v, 0.025, h], [u, v + h * 0.22, w, 0.07], [u, v + h * 0.72, w, 0.07]], tint(o.leaf, -0.09), 0.045);
  for (const s of [1, -1]) bx(b, u + s * (w / 2 + jw / 2) - jw / 2, u + s * (w / 2 + jw / 2) + jw / 2, v, v + h, -0.12, out, jamb);
  bx(b, u - w / 2 - jw * 1.6, u + w / 2 + jw * 1.6, v + h, v + h + 0.17, -0.15, out + 0.03, o.lintel ?? jamb);
}

/** Small openings high in a wall, each with a wooden head and upright bars. Call inside `onFace`. */
export function slits(b: Builder, rects: Rect[], bars = 2, frame: number = P.palmLog, dark: number = SHADE): void {
  if (!rects.length) return;
  flats(b, rects.map(([u, v, w, h]): Rect => [u, v - 0.06, w + 0.14, h + 0.14]), frame, 0.022);
  flats(b, rects, dark, 0.036);
  const r: Rect[] = [];
  for (const [u, v, w, h] of rects) for (let i = 1; i <= bars; i++) r.push([u - w / 2 + (w * i) / (bars + 1), v, 0.04, h]);
  if (r.length) flats(b, r, frame, 0.05);
}

/** A solid flight of n mud steps, w wide, climbing `rise` over `run` toward local -Z from `at`, the middle of its foot. */
export function flight(b: Builder, w: number, rise: number, run: number, n: number, color: number, at: Vec3, rotY = 0): void {
  const m = new Mesh(), X = w / 2;
  for (let i = 0; i < n; i++) {
    const y = (rise * i) / n, y1 = (rise * (i + 1)) / n, z = (-run * i) / n, z1 = (-run * (i + 1)) / n;
    m.quad([-X, y, z], [X, y, z], [X, y1, z], [-X, y1, z]);
    m.quad([-X, y1, z], [X, y1, z], [X, y1, z1], [-X, y1, z1]);
    for (const s of [1, -1]) m.quad([s * X, 0, z], [s * X, 0, z1], [s * X, y1, z1], [s * X, y1, z]);
  }
  m.quad([-X, 0, -run], [X, 0, -run], [X, rise, -run], [-X, rise, -run]);
  m.add(b, color, { at, rotY });
}

/** A bench or a dais of mud with rubbed edges: 26 triangles. */
export function bench(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, color: number, y = 0): void {
  const m = new Mesh(), U = new Mesh(), e = 0.07;
  const ring = (i: number, v: number): Vec3[] => [[x0 + i, y + v, z1 - i], [x1 - i, y + v, z1 - i], [x1 - i, y + v, z0 + i], [x0 + i, y + v, z0 + i]];
  const a = ring(0, 0), c = ring(0.03, h - e), d = ring(0.03 + e, h);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.quad(a[i], a[j], c[j], c[i]);
    U.quad(c[i], c[j], d[j], d[i]);
  }
  U.quad(d[0], d[1], d[2], d[3]);
  m.add(b, color);
  U.add(b, tint(color, 0.035));
}

// ---------------------------------------------------------------- things about the yard, the door and the roof

/** A round pot with a dark mouth, standing on `at`: about 40 triangles. */
export function jar(b: Builder, at: Vec3, r: number, color: number = P.terracotta, tall = 1): void {
  const h = r * 2.3 * tall;
  b.lathe([[r * 0.45, 0], [r, h * 0.5], [r * 0.9, h * 0.74], [r * 0.5, h * 0.93]], color, { at, segs: b.variant ? 6 : 7, ...Q });
  const k = r * 0.34;
  floors(b, [[at[0] - k, at[0] + k, at[2] - k, at[2] + k]], at[1] + h * 0.935, tint(color, -0.2));
}

/** A domed bread oven of clay with its mouth toward local +Z, lit inside if `fire`: about 45 triangles. */
export function oven(b: Builder, at: Vec3, r: number, rotY: number, color: number, fire = false): void {
  b.group({ at, rotY }, () => {
    b.lathe([[r, 0], [r * 0.96, r * 0.6], [r * 0.7, r * 1.15], [r * 0.3, r * 1.4]], color, { segs: 8, ...Q });
    b.cyl(r * 0.31, 0.02, SHADE, { at: [0, r * 1.38, 0], segs: 6, ...Q });
    flats(b, [[0, 0.08, r * 0.62, r * 0.6]], SHADE, r * 0.97);
    if (fire) {
      flats(b, [[0, 0.1, r * 0.4, r * 0.22]], P.windowLit, r * 0.985);
      b.light([0, 0, r + 0.5], 2.1, 0xff8a3c);
    }
  });
}

/** An open fire: a few sticks, a glow and its light. */
export function fire(b: Builder, at: Vec3, r = 0.3): void {
  b.cyl(r * 1.35, 0.07, tint(P.nileMud, -0.14), { at, segs: 7, ...Q });
  for (const a of [0.3, 1.4, 2.5]) b.beam([at[0] - Math.cos(a) * r, at[1] + 0.08, at[2] - Math.sin(a) * r], [at[0] + Math.cos(a) * r, at[1] + 0.2, at[2] + Math.sin(a) * r], 0.06, 0.06, P.bark, Q);
  b.cone(r * 0.45, r * 0.8, P.windowLit, { at: [at[0], at[1] + 0.07, at[2]], segs: 4, ...Q });
  b.light(at, 2.6, 0xff8a3c);
}

/** The lamp in its niche beside a door: the one light an ordinary house shows. Call inside `onFace` of a block that stands on the ground. */
export function lampNiche(b: Builder, u: number, v: number): void {
  flats(b, [[u, v, 0.26, 0.3]], SHADE, 0.035);
  flats(b, [[u, v + 0.04, 0.08, 0.12]], P.windowLit, 0.05);
  b.light([u, 0, 0.6], 1.7, 0xff9a48);
}

/** A round grain silo of mud with a hatch and a little door, toward local +Z: about 60 triangles. */
export function silo(b: Builder, at: Vec3, r: number, h: number, rotY: number, color: number): void {
  b.group({ at, rotY }, () => {
    b.lathe([[r, 0], [r * 0.98, h * 0.35], [r * 0.82, h * 0.68], [r * 0.45, h * 0.92], [0.02, h]], color, { segs: 10 });
    flats(b, [[0, 0.12, r * 0.42, r * 0.42]], SHADE, r * 0.985);
    b.group({ at: [0, h * 0.66, r * 0.86], rot: [-0.75, 0, 0] }, () => flats(b, [[0, 0, r * 0.36, r * 0.34]], P.palmLog, 0.05));
  });
}

/** A light roof of mats or palm sticks on four poles: a shelter on a flat roof or over a yard oven. About 90 triangles. */
export function shelter(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number = P.reedMat): void {
  for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) b.cyl(0.05, h, P.palmLog, { at: [x, y, z], segs: 4, ...Q });
  const m = new Mesh(), D = new Mesh(), n = 4, Y = y + h;
  // a mat that sags a little and hangs in points at its edges
  const p = (i: number, k: number): Vec3 => [x0 - 0.15 + ((x1 - x0 + 0.3) * i) / n, Y - 0.07 * Math.sin((i / n) * Math.PI) + (k ? 0.05 : 0), k ? z0 - 0.2 : z1 + 0.2];
  for (let i = 0; i < n; i++) {
    m.quad(p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1));
    for (const k of [0, 1]) {
      const a = p(i, k), c = p(i + 1, k);
      D.quad(a, c, [c[0], c[1] - 0.14 - (i % 2) * 0.05, c[2]], [a[0], a[1] - 0.17, a[2]]);
    }
  }
  m.add(b, color);
  D.add(b, tint(color, -0.07));
}

/** Bundles of stalks laid out along local X, for fuel or fodder: 12 triangles a bundle. */
export function stalks(b: Builder, at: Vec3, len: number, rows: number, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    for (let i = 0; i < rows; i++) {
      const up = i % 2, s = 0.14;
      const m = new Mesh(), z = (i - (rows - 1) / 2) * 0.24, y = up * 0.13, a = len / 2 + ((i * 7) % 5) * 0.06, c = -len / 2 - ((i * 3) % 4) * 0.07;
      const r = (x: number, k: number): Vec3[] => [[x, y, z - s * k], [x, y + s * 1.7 * k, z], [x, y, z + s * k]];
      const p = r(c, 1), q = r(0, 0.85), t = r(a, 1.15);
      for (const [f, g] of [[p, q], [q, t]]) { m.quad(f[0], g[0], g[1], f[1]); m.quad(f[1], g[1], g[2], f[2]); }
      m.tri(p[0], p[1], p[2]).tri(t[0], t[1], t[2]);
      m.add(b, tint(color, (i % 3) * 0.03 - 0.03));
    }
  });
}

/** A crop spread to dry on a mat: dates, peppers, grain. 4 triangles and a low heap. */
export function drying(b: Builder, x: number, z: number, y: number, w: number, d: number, crop: number): void {
  floors(b, [[x - w / 2, x + w / 2, z - d / 2, z + d / 2]], y + 0.03, P.reedMat);
  floors(b, [[x - w * 0.42, x + w * 0.42, z - d * 0.38, z + d * 0.38]], y + 0.055, crop);
}

/** A ladder of two poles from its foot to its head: 72 triangles. */
export function ladder(b: Builder, p0: Vec3, p1: Vec3, w = 0.5): void {
  const yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]), dx = Math.cos(yaw) * (w / 2), dz = -Math.sin(yaw) * (w / 2);
  for (const s of [1, -1]) b.beam([p0[0] + s * dx, p0[1], p0[2] + s * dz], [p1[0] + s * dx, p1[1], p1[2] + s * dz], 0.07, 0.07, P.palmLog, Q);
  for (let i = 1; i <= 5; i++) {
    const t = i / 6, c: Vec3 = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t];
    b.beam([c[0] - dx, c[1], c[2] - dz], [c[0] + dx, c[1], c[2] + dz], 0.05, 0.05, P.palmLog, Q);
  }
}

/** A goat or a sheep, 0.65 m at the shoulder, nose toward local +Z: about 70 triangles. */
export function goat(b: Builder, at: Vec3, rotY: number, color: number): void {
  b.group({ at, rotY }, () => {
    b.log(0.17, 0.7, color, { at: [0, 0.36, 0], axis: 'z', segs: 6, ...Q });
    for (const x of [-0.1, 0.1]) for (const z of [-0.26, 0.26]) b.cone(0.055, 0.42, tint(color, -0.1), { at: [x, 0.42, z], rot: [Math.PI, 0, 0], segs: 3, ...Q });
    b.beam([0, 0.6, 0.3], [0, 0.86, 0.46], 0.13, 0.14, color, Q);
    b.beam([0, 0.88, 0.4], [0, 0.76, 0.66], 0.12, 0.13, tint(color, -0.05), Q);
  });
}

/** `poles`: how far down to the roof the poles at its ends reach (0: tied to something already there). Washing on a line between two points: coloured cloths, 12 triangles each. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, colors: number[], key: string, poles = 0): void {
  b.beam(p0, p1, 0.02, 0.02, P.oakDark, Q);
  if (poles) for (const p of [p0, p1]) b.beam([p[0], p[1] - poles, p[2]], [p[0], p[1] + 0.12, p[2]], 0.07, 0.07, P.palmLog, Q);
  const n = colors.length, k = Math.floor(trait(b, key) * n), W = [0.75, 0.5, 0.9, 0.6];
  const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), ux = (p1[0] - p0[0]) / len, uz = (p1[2] - p0[2]) / len;
  colors.forEach((_, i) => {
    const t = (i + 0.6) / (n + 0.2), h = 0.6 + ((i + k) % 3) * 0.22, w = W[(i + k) % 4] / 2;
    const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t, z = p0[2] + (p1[2] - p0[2]) * t;
    new Mesh().quad([x - ux * w, y - h, z - uz * w], [x + ux * w, y - h + 0.05, z + uz * w], [x + ux * w, y, z + uz * w], [x - ux * w, y, z - uz * w]).add(b, colors[(i + k) % n]);
  });
}

/** A row of pots built into the top of a wall for pigeons to nest in, their mouths outward. Call inside `onFace`. */
export function pigeonPots(b: Builder, u0: number, n: number, v: number, rows = 1): void {
  const m = new Mesh(), D = new Mesh(), r = 0.13;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const u = u0 + i * 0.36 + (j % 2) * 0.18, y = v + j * 0.31;
      const c = (k: number, s: number): Pt => [u + Math.cos((k / 6) * Math.PI * 2) * r * s, y + Math.sin((k / 6) * Math.PI * 2) * r * s];
      for (let k = 0; k < 6; k++) m.quad([...c(k, 1), 0], [...c(k + 1, 1), 0], [...c(k + 1, 0.8), 0.16], [...c(k, 0.8), 0.16]);
      for (let k = 1; k < 5; k++) D.tri([...c(0, 0.78), 0.13], [...c(k, 0.78), 0.13], [...c(k + 1, 0.78), 0.13]);
    }
  m.add(b, P.terracotta);
  D.add(b, SHADE);
}

/** Straw heaped or trodden about a trough: a low cone. */
export function heap(b: Builder, at: Vec3, r: number, h: number, color: number): void {
  b.cone(r, h, color, { at, segs: 7, ...Q });
}

/** A quern: a slab with a rubbing stone, or two round stones once `rotary`. */
export function quern(b: Builder, at: Vec3, rotary = false, color: number = tint(P.silsilaSandstoneDark, -0.1)): void {
  if (rotary) {
    b.cyl(0.36, 0.24, color, { at, segs: 9, ...Q });
    b.cyl(0.33, 0.14, tint(color, 0.06), { at: [at[0], at[1] + 0.26, at[2]], segs: 9, ...Q });
    b.cyl(0.03, 0.25, P.palmLog, { at: [at[0] + 0.22, at[1] + 0.38, at[2]], segs: 4, ...Q });
    return;
  }
  b.box(0.36, 0.2, 0.7, color, { at, rot: [0.12, 0, 0], ...Q });
  b.log(0.07, 0.4, tint(color, 0.07), { at: [at[0], at[1] + 0.22, at[2]], segs: 5, ...Q });
}

/**
 * A box of turned wood on a wall, for a house that stands in the town many times over: the lattice is flat strips on
 * a dark ground. `at` is the middle of its back at the foot. About 130 triangles, a third of `b.mashrabiya`.
 */
export function oriel(b: Builder, w: number, h: number, d: number, wood: number, at: Vec3, cell = 0.34): void {
  b.group({ at }, () => {
    bx(b, -w / 2, w / 2, 0, h, 0, d, tint(wood, -0.17));
    for (const [y, t, o] of [[-0.1, 0.14, 0.06], [h * 0.34, 0.1, 0.035], [h - 0.04, 0.16, 0.1]]) bx(b, -w / 2 - o, w / 2 + o, y, y + t, 0, d + o, wood);
    for (const s of [-1, 1]) b.beam([s * (w / 2 - 0.12), -0.62, 0.04], [s * (w / 2 - 0.12), -0.08, d - 0.15], 0.1, 0.1, wood, Q);
    const net = (W: number): void => {
      const m = new Mesh(), e = 0.03, y1 = h - 0.04, y0 = h * 0.34 + 0.1, H = y1 - y0;
      for (let u = -W / 2 - H + cell / 2; u < W / 2; u += cell)
        for (const g of [1, -1]) {
          // a strip climbing at 45 degrees, cut off at the sides of the panel
          const t0 = Math.max(0, -W / 2 - u), t1 = Math.min(H, W / 2 - u);
          if (t1 - t0 < 0.06) continue;
          const p = (t: number, k: number): Vec3 => [g * (u + t) , y0 + t + k * e, 0.012];
          if (g > 0) m.quad(p(t0, -1), p(t1, -1), p(t1, 1), p(t0, 1));
          else m.quad(p(t1, -1), p(t0, -1), p(t0, 1), p(t1, 1));
        }
      m.add(b, tint(wood, 0.07));
      flats(b, [-1, 1].map((k): Rect => [k * (W / 2 - 0.05), 0, 0.1, h]), wood, 0.02);
      flats(b, [[0, 0.1, W - 0.36, h * 0.34 - 0.2]], tint(wood, 0.05), 0.02);
    };
    b.group({ at: [0, 0, d] }, () => net(w));
    for (const s of [-1, 1]) b.group({ at: [(s * w) / 2, 0, d / 2], rotY: (s * Math.PI) / 2 }, () => net(d));
  });
}

/** A satellite dish on a stub of pipe, for roofs that carry several: 20 triangles. */
export function dish(b: Builder, at: Vec3, rotY: number, r = 0.5, h = 1): void {
  b.group({ at, rotY }, () => {
    const D = new Mesh(), S = new Mesh(), tilt = 0.75, n = 8;
    const f = (x: number, y: number, z: number): Vec3 => [x, h + Math.cos(tilt) * y + Math.sin(tilt) * z, 0.08 - Math.sin(tilt) * y + Math.cos(tilt) * z];
    const c = (i: number): Vec3 => f(Math.sin((i / n) * Math.PI * 2) * r, Math.cos((i / n) * Math.PI * 2) * r, r * 0.3);
    for (let i = 0; i < n; i++) D.tri(f(0, 0, 0), c(i + 1), c(i));
    const limb = (a: Vec3, e: Vec3, t: number) => {
      const q = (v: Vec3, i: number): Vec3 => [v[0] + Math.sin(i * 2.1) * t, v[1], v[2] + Math.cos(i * 2.1) * t];
      for (let i = 0; i < 3; i++) S.quad(q(a, i), q(a, i + 1), q(e, i + 1), q(e, i));
    };
    limb([0, 0, 0], [0, h, 0], 0.035);
    limb(f(0, -r, r * 0.3), f(0, 0, r * 1.05), 0.022);
    D.add(b, P.concreteRaw);
    S.add(b, P.steel);
  });
}
