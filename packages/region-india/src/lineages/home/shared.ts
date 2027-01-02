import * as THREE from 'three';
import { P, facingAngle, mix, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the town house. The plot is 9 × 18 (x from -4.5 to 4.5, z from -9 to 9), the lane along
 * the front (+Z). This lineage fills most of the town's plots, so everything here is drawn as cheaply
 * as it can be: openings are flat shapes on the wall (a few triangles each), and only the one or two
 * pieces that identify a type have real depth.
 *
 * What varies from house to house comes from `trait`, which depends on the plot's seed and a name and
 * not on the random stream: the same plot keeps its width, its door side and its court from one stage
 * to the next, and a revision cannot disturb anything built before it.
 */

export const Q = { jitter: false as const };

/** The dark of an open doorway or an arcade in shade: not a window colour, which would light up as one sheet. */
export const SHADE = 0x54463b;

type Rect = [number, number, number, number];
type Pt = [number, number];

// ---------------------------------------------------------------- what the seed decides

/** A number from 0 to 1 fixed by the plot's seed and a name. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 11, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0)();
}

export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

/** The side the door is on: +1 to the right as seen from the lane, -1 to the left. The main plot has it on the right, where the cards' pointers are. */
export function doorSide(b: Builder): 1 | -1 {
  return b.variant === 0 || trait(b, 'door') < 0.5 ? 1 : -1;
}

// ---------------------------------------------------------------- cheap pieces

/** A box given by its limits: x0 to x1, y0 to y1, z0 to z1. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean } = {}): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/**
 * Flat rectangles on one wall plane as a single piece, two triangles each: [x, y, w, h], x the middle
 * and y the bottom, measured in the wall's own frame from `at`, standing `off` proud of it.
 */
export function flats(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, off = 0.03, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  if (!rects.length) return;
  const pos: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    pos.push(x0, y, off, x1, y, off, x1, y + h, off, x0, y, off, x1, y + h, off, x0, y + h, off);
  }
  mesh(b, pos, color, at, facing, o);
}

/** Flat diamonds on a wall plane, two triangles each: the holes of a pierced screen, or painted flowers. [x, y of the middle, w, h]. */
export function diamonds(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, off = 0.03): void {
  if (!rects.length) return;
  const pos: number[] = [];
  for (const [x, y, w, h] of rects) {
    pos.push(x - w / 2, y, off, x, y - h / 2, off, x + w / 2, y, off, x - w / 2, y, off, x + w / 2, y, off, x, y + h / 2, off);
  }
  mesh(b, pos, color, at, facing);
}

function mesh(b: Builder, pos: number[], color: number, at: Vec3, facing: Facing, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false, ...o }, facingAngle(facing));
}

/** Level flat rectangles as one piece: roof floors, paving. Each is [x0, x1, z0, z1] at height y. */
export function floors(b: Builder, rects: Rect[], y: number, color: number): void {
  const pos: number[] = [];
  for (const [x0, x1, z0, z1] of rects) pos.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0);
  mesh(b, pos, color, [0, 0, 0], '+z');
}

export type Head = 'flat' | 'four' | 'low' | 'cusped' | 'round';

/** The outline of an opening w × h from the left foot over the head to the right foot, x about the middle. */
export function outline(w: number, h: number, head: Head): Pt[] {
  const a = w / 2;
  if (head === 'flat') return [[-a, 0], [-a, h], [a, h], [a, 0]];
  const rise = Math.min(h * 0.5, w * (head === 'four' ? 0.42 : head === 'round' ? 0.5 : 0.56));
  const hs = h - rise;
  const half: Pt[] = [];
  if (head === 'low') half.push([-a, hs - rise * 0.1], [-a * 0.66, hs + rise * 0.64]); // for the many arches of a court
  else if (head === 'four') half.push([-a, hs], [-a * 0.86, hs + rise * 0.45], [-a * 0.52, hs + rise * 0.76]);
  else if (head === 'round') for (let i = 0; i < 4; i++) half.push([-a * Math.cos((i / 4) * Math.PI * 0.5), hs + rise * Math.sin((i / 4) * Math.PI * 0.5)]);
  else {
    // three foils a side, two in a small arch: each springs from a point of the arch and swells outward between them
    const foils = w < 0.8 ? 2 : 3;
    const per = foils - 0.4;
    const c = (t: number): Pt => [-a * 0.9 * Math.cos(t * Math.PI * 0.5), hs + rise * 0.86 * Math.sin(t * Math.PI * 0.5)];
    half.push([-a, hs]);
    for (let i = 0; i < foils; i++) {
      const p = c(i / per);
      const q = c((i + 1) / per);
      if (i === foils - 1) {
        half.push([p[0] * 0.98, p[1]]);
        half.push([-a * 0.16, hs + rise * 0.93]);
        break;
      }
      const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const l = Math.hypot(m[0], m[1] - hs) || 1;
      half.push([m[0] * (1 + 0.2 * (a / l) * 0.6), hs + (m[1] - hs) * 1.2]);
      half.push(q);
    }
  }
  return [[-a, 0], ...half, [0, h], ...half.map(([x, y]): Pt => [-x, y]).reverse(), [a, 0]];
}

/** An opening (or a painted panel) as one flat shape on a wall: about ten triangles. */
export function opening(b: Builder, w: number, h: number, head: Head, color: number, at: Vec3, facing: Facing, off = 0.03, o: { glow?: boolean } = {}): void {
  const s = new THREE.Shape(outline(w, h, head).map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ShapeGeometry(s);
  g.translate(0, 0, off);
  b.add(g, color, { at, jitter: false, ...o }, facingAngle(facing));
}

/** A flat disc on a wall or standing upright: a wheel, a fan. */
export function disc(b: Builder, r: number, color: number, at: Vec3, facing: Facing, off = 0.02, n = 8): void {
  const pos: number[] = [];
  const p = (i: number): number[] => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r, off];
  for (let i = 1; i + 1 < n; i++) pos.push(...p(0), ...p(i), ...p(i + 1));
  mesh(b, pos, color, at, facing);
}

/** A flat band t wide following the head and jambs of an opening. */
export function band(b: Builder, w: number, h: number, head: Head, t: number, color: number, at: Vec3, facing: Facing, off = 0.05): void {
  const i = outline(w, h, head);
  const k = outline(w + t * 2, h + t, head);
  const pos: number[] = [];
  for (let j = 0; j + 1 < i.length; j++) {
    const [a, c, d, e] = [i[j], i[j + 1], k[j + 1], k[j]];
    pos.push(a[0], a[1], off, c[0], c[1], off, d[0], d[1], off, a[0], a[1], off, d[0], d[1], off, e[0], e[1], off);
  }
  mesh(b, pos, color, at, facing);
}

/** An opening with a flat border t wide round its head and jambs: the border is a larger opening behind, half the cost of a `band`. */
export function framed(b: Builder, w: number, h: number, head: Head, t: number, rim: number, fill: number, at: Vec3, facing: Facing, off = 0.035): void {
  opening(b, w + t * 2, h + t, head, rim, at, facing, off - 0.015);
  opening(b, w, h, head, fill, at, facing, off);
}

/** A slab w × h × t standing against a wall with an opening cut through it, so the door behind sits in real shadow. */
export function doorcase(b: Builder, w: number, h: number, t: number, color: number, ow: number, oh: number, head: Head, at: Vec3, facing: Facing): void {
  const o = outline(ow, oh, head);
  const s = new THREE.Shape([[-w / 2, 0], ...o, [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([x, y]) => new THREE.Vector2(x, y)));
  b.add(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), color, { at, jitter: false }, facingAngle(facing));
}

/** The two leaves of a plank door with iron bosses. */
export function leaves(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, off = 0.03): void {
  flats(b, [[0, 0, w, h]], color, at, facing, off);
  const r: Rect[] = [[0, 0, 0.05, h]];
  for (const y of [0.18, 0.5, 0.8]) r.push([0, h * y, w * 0.92, 0.06]);
  flats(b, r, tint(color, -0.09), at, facing, off + 0.015);
}

/** A window: a frame, a dark inside, and (if `leaf` is given) a pair of shutters folded back against the wall. */
export function casement(b: Builder, w: number, h: number, frame: number, at: Vec3, facing: Facing, o: { leaf?: number; bars?: number; glass?: number } = {}): void {
  flats(b, [[0, -0.08, w + 0.16, h + 0.16]], frame, at, facing, 0.025);
  flats(b, [[0, 0, w, h]], o.glass ?? P.windowDark, at, facing, 0.04);
  if (o.bars) {
    const r: Rect[] = [];
    for (let i = 1; i < o.bars; i++) r.push([-w / 2 + (w * i) / o.bars, 0, 0.03, h]);
    r.push([0, h / 2, w, 0.03]);
    flats(b, r, frame, at, facing, 0.055);
  }
  if (o.leaf !== undefined) flats(b, [[-w * 0.77, -0.02, w * 0.48, h + 0.04], [w * 0.77, -0.02, w * 0.48, h + 0.04]], o.leaf, at, facing, 0.06);
}

/** Courses of brick on a wall face: thin lines of joint and a scatter of paler and darker bricks. */
export function courses(b: Builder, w: number, h: number, step: number, color: number, at: Vec3, facing: Facing, key: string, scatter = 8, brick: [number, number] = [0.37, 0.07]): void {
  const r: Rect[] = [];
  for (let y = step; y < h - 0.05; y += step) r.push([0, y, w, 0.022]);
  flats(b, r, tint(color, -0.08), at, facing, 0.012);
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 1);
  for (const k of [0.045, -0.05]) {
    const q: Rect[] = [];
    for (let i = 0; i < scatter; i++) q.push([(rnd() - 0.5) * (w - brick[0] * 1.4), Math.floor(rnd() * (h / step)) * step + 0.03, brick[0], Math.min(brick[1], step - 0.04)].map((n, j) => (j === 1 ? Math.min(n, h - 0.12) : n)) as Rect);
    flats(b, q, tint(color, k), at, facing, 0.018);
  }
}

/** Plaster fallen from a wall: a few overlapping patches of the brick or mud under it. */
export function patches(b: Builder, spots: Pt[], color: number, at: Vec3, facing: Facing, size = 0.6, off = 0.014): void {
  const r: Rect[] = [];
  spots.forEach(([x, y], i) => {
    const k = size * (0.8 + 0.25 * (i % 3));
    r.push([x, y, k, k * 0.45], [x + k * 0.25, y + k * 0.3, k * 0.7, k * 0.4], [x - k * 0.2, y - k * 0.2, k * 0.6, k * 0.3]);
  });
  flats(b, r, color, at, facing, off);
}

/** A parapet round a flat roof (its outer limits), on the sides named. */
export function parapet(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, sides: Array<'+z' | '-z' | '+x' | '-x'>, t = 0.2): void {
  for (const s of sides) {
    if (s === '+z') bx(b, x0, x1, y, y + h, z1 - t, z1, color);
    if (s === '-z') bx(b, x0, x1, y, y + h, z0, z0 + t, color);
    if (s === '+x') bx(b, x1 - t, x1, y, y + h, z0, z1, color);
    if (s === '-x') bx(b, x0, x0 + t, y, y + h, z0, z1, color);
  }
}

/** A solid flight of n steps as one piece: w wide, climbing `rise` over `run` toward local -Z from `at` (the middle of its foot). */
export function flight(b: Builder, w: number, rise: number, run: number, n: number, color: number, at: Vec3, rotY = 0): void {
  const p: Pt[] = [[0, 0]];
  for (let i = 0; i < n; i++) p.push([(run * i) / n, (rise * (i + 1)) / n], [(run * (i + 1)) / n, (rise * (i + 1)) / n]);
  p.push([run, 0]);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  b.add(g, color, { at, rotY, jitter: false });
}

/** A box whose top is smaller than its foot by `inset` on each side: a mud wall, a platform. */
export function battered(b: Builder, w: number, h: number, d: number, inset: number, color: number, at: Vec3): void {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < h * 0.5) continue;
    p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * inset);
    p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * inset);
  }
  g.computeVertexNormals();
  b.add(g, color, { at });
}

// ---------------------------------------------------------------- things about the house

/** A round pot standing on `at`: about 45 triangles. */
export function pot(b: Builder, at: Vec3, r: number, color: number): void {
  b.lathe([[r * 0.5, 0], [r, r * 0.8], [r * 0.5, r * 1.5], [r * 0.6, r * 1.7]], color, { at, segs: 7, ...Q });
}

/** A row of round dung cakes drying on a wall. */
export function dungCakes(b: Builder, n: number, rows: number, at: Vec3, facing: Facing): void {
  const r: Rect[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) r.push([(i - (n - 1) / 2) * 0.27 + (j % 2) * 0.1, j * 0.26, 0.2, 0.2]);
  flats(b, r, 0x6b5a3e, at, facing, 0.04);
}

/** A small stack of firewood or canes lying along local X. */
export function firewood(b: Builder, at: Vec3, rotY = 0): void {
  b.group({ at, rotY }, () => {
    for (const [z, y] of [[-0.2, 0], [0.05, 0], [0.3, 0], [-0.08, 0.2], [0.18, 0.2]]) b.log(0.1, 1.3, P.bark, { at: [0, y, z], segs: 4 });
  });
}

/** Washing on a line between two points: long cloths, as a length of sari or dhoti hangs. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, key: string, n = 3): void {
  b.beam(p0, p1, 0.02, 0.02, P.oakDark, Q);
  const cols = [P.saffron, P.white, P.distemperBlue, P.sindoor, P.marigold, P.distemperPink, P.white];
  const yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
  const k = Math.floor(trait(b, key) * 7);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.7) / (n + 0.4);
    const h = 0.75 + ((i + k) % 3) * 0.3;
    const c = i % 2 ? 0.475 : 0.3;
    const [x, y, z] = [0, 1, 2].map((j) => p0[j] + (p1[j] - p0[j]) * t);
    const [ux, uz] = [Math.sin(yaw) * c, Math.cos(yaw) * c];
    const q = [x - ux, y - h, z - uz, x + ux, y - h, z + uz, x + ux, y, z + uz, x - ux, y - h, z - uz, x + ux, y, z + uz, x - ux, y, z - uz];
    const back = [0, 2, 1, 3, 5, 4].flatMap((n) => [q[n * 3] - Math.cos(yaw) * 0.02, q[n * 3 + 1], q[n * 3 + 2] + Math.sin(yaw) * 0.02]);
    mesh(b, [...q, ...back], cols[(k + i * 2) % 7], [0, 0, 0], '+z');
  }
}

/** The black plastic roof tank at a third of the cost of the kit's (`roofTank`), for houses repeated by the dozen. */
export function tank(b: Builder, at: Vec3, r = 0.55, stand = 0.5, color: number = P.sintexBlack): void {
  if (stand > 0) b.box(r * 1.9, stand, r * 1.9, P.rajBrick, { at, ...Q });
  b.lathe(b.variant ? [[r, 0], [r, r * 1.6], [0.01, r * 2.05]] : [[r, 0], [r, r * 1.5], [r * 0.42, r * 2.05], [0, r * 2.05]], color, { at: [at[0], at[1] + stand, at[2]], segs: b.variant ? 6 : 8, ...Q });
}

/** An overhead wire that sags between two points. */
export function wire(b: Builder, p0: Vec3, p1: Vec3, sag = 0.4, t = 0.03): void {
  const m: Vec3 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - sag, (p0[2] + p1[2]) / 2];
  // three sides and no ends: nobody sees more of a wire
  const pos: number[] = [];
  for (const [p, q] of [[p0, m], [m, p1]]) {
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
    const [nx, nz] = [(-(q[2] - p[2]) / l) * t * 0.6, ((q[0] - p[0]) / l) * t * 0.6];
    const ring = (v: Vec3): Vec3[] => [[v[0] + nx, v[1] - t * 0.4, v[2] + nz], [v[0] - nx, v[1] - t * 0.4, v[2] - nz], [v[0], v[1] + t * 0.6, v[2]]];
    const [a, c] = [ring(p), ring(q)];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      pos.push(...a[i], ...a[j], ...c[j], ...a[i], ...c[j], ...c[i]);
    }
  }
  mesh(b, pos, P.black, [0, 0, 0], '+z');
}

/** A small car parked by a house, nose toward local +Z: a third of the cost of the kit's, for rows of houses. */
export function parkedCar(b: Builder, at: Vec3, rotY: number, color: number): void {
  b.group({ at, rotY }, () => {
    b.box(1.5, 0.52, 3.6, color, { at: [0, 0.26, 0], ...Q });
    b.box(1.44, 0.12, 3.3, tint(color, -0.02), { at: [0, 0.78, 0], ...Q });
    // the glasshouse narrows to the roof and slopes more in front than behind
    const ring = (w: number, y: number, z0: number, z1: number): Vec3[] => [[-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0]];
    const wall = (lo: Vec3[], hi: Vec3[]): number[] => lo.flatMap((p, i) => {
      const j = (i + 1) % 4;
      return [...p, ...lo[j], ...hi[j], ...p, ...hi[j], ...hi[i]];
    });
    mesh(b, wall(ring(0.7, 0.88, -1.55, 0.95), ring(0.58, 1.38, -1.25, 0.2)), P.windowDark, [0, 0, 0], '+z');
    const roof = ring(0.6, 1.4, -1.3, 0.25);
    mesh(b, [...wall(ring(0.6, 1.35, -1.3, 0.25), roof), ...roof[0], ...roof[1], ...roof[2], ...roof[0], ...roof[2], ...roof[3]], color, [0, 0, 0], '+z');
    for (const s of ['+x', '-x'] as const) for (const z of [-1.15, 1.15]) disc(b, 0.31, 0x1d1d1f, [s === '+x' ? 0.75 : -0.75, 0.31, z], s, 0.02);
    flats(b, [[-0.55, 0, 0.3, 0.14], [0.55, 0, 0.3, 0.14]], P.cladWhite, [0, 0.56, 1.8], '+z', 0.01);
    flats(b, [[-0.6, 0, 0.2, 0.14], [0.6, 0, 0.2, 0.14]], P.cladRed, [0, 0.6, -1.8], '-z', 0.01);
  });
}

/** A scooter (or motor cycle), 1.7 m long, nose toward local +Z. */
export function scooter(b: Builder, at: Vec3, rotY: number, color: number): void {
  b.group({ at, rotY }, () => {
    for (const z of [-0.55, 0.6]) for (const f of ['+x', '-x'] as const) disc(b, 0.24, 0x1d1d1f, [f === '+x' ? 0.04 : -0.04, 0.24, z], f, 0, 6);
    b.box(0.34, 0.42, 0.75, color, { at: [0, 0.35, -0.42], ...Q });
    b.box(0.26, 0.12, 0.8, P.black, { at: [0, 0.77, -0.38], ...Q });
    b.box(0.36, 0.7, 0.1, color, { at: [0, 0.3, 0.48], ...Q });
    b.box(0.62, 0.05, 0.05, P.black, { at: [0, 1.02, 0.42], ...Q });
  });
}

/** An upright bicycle, nose toward local +X. */
export function bicycle(b: Builder, at: Vec3, rotY: number): void {
  b.group({ at, rotY }, () => {
    for (const x of [-0.55, 0.55]) for (const f of ['+z', '-z'] as const) disc(b, 0.33, 0x2a2a2a, [x, 0.33, 0], f, 0.02, 9);
    b.beam([-0.55, 0.33, 0], [0.1, 0.85, 0], 0.04, 0.04, P.black, Q);
    b.beam([-0.15, 0.85, 0], [0.55, 0.33, 0], 0.04, 0.04, P.black, Q);
    b.beam([0.55, 0.33, 0], [0.42, 1.0, 0], 0.04, 0.04, P.black, Q);
    b.box(0.05, 0.05, 0.5, P.black, { at: [0.4, 1.0, 0], ...Q });
    b.box(0.25, 0.08, 0.14, P.oakDark, { at: [-0.2, 0.9, 0], ...Q });
  });
}

/** A holy basil in its square plastered pedestal, as it stands in the court of a Vaishnava house. */
export function tulsi(b: Builder, at: Vec3): void {
  b.box(0.6, 0.75, 0.6, P.limewash, { at, ...Q });
  b.box(0.74, 0.1, 0.74, P.sindoor, { at: [at[0], at[1] + 0.75, at[2]], ...Q });
  if (b.variant) b.cone(0.3, 0.55, P.leafDark, { at: [at[0], at[1] + 0.85, at[2]], segs: 4, ...Q });
  else b.blob(0.3, P.leafDark, { at: [at[0], at[1] + 1.1, at[2]], detail: 0, ...Q });
}

/** An oil lamp burning in a wall niche. */
export function nicheLamp(b: Builder, at: Vec3, facing: Facing): void {
  opening(b, 0.26, 0.36, 'four', SHADE, at, facing, 0.02);
  flats(b, [[0, 0.05, 0.07, 0.1]], P.windowLit, at, facing, 0.04);
  const a = facingAngle(facing);
  b.light([at[0] + Math.sin(a) * 0.6, 0, at[2] + Math.cos(a) * 0.6], 1.8, 0xff9a48);
}

// ---------------------------------------------------------------- the brick house round a court, 1640 onward

/** Heights and depths shared by the lakhauri house and the carved house: they are one building. */
export const F = 7.5; // the front wall
export const A = 3.1; // front of the court
export const C = -0.3; // back of the court
export const B = -5.7; // the back wall
export const H1 = 3.2; // first floor
export const H2 = 6.1; // roof of the two-storey ranges

export interface Shell {
  /** The house's side walls, and the middle of its front. */
  x0: number;
  x1: number;
  w: number;
  /** The court, and its middle. */
  c0: number;
  c1: number;
  cx: number;
  /** The side with the door and the passage to the court. */
  s: 1 | -1;
  /** Middle of the front door. */
  dx: number;
  wall: number;
  roof: number;
  /** The side range that is only one storey high. */
  low: 1 | -1;
}

/** The measurements of the house on this plot. */
export function shellOf(b: Builder): Shell {
  const hero = b.variant === 0;
  const w = hero ? 7.8 : oneOf(b, 'width', [6.4, 7.2, 7.8, 9, 9]);
  const g = hero || trait(b, 'gap') < 0.5 ? 1 : -1; // the side of the strip left over beside a narrow house
  const x0 = g > 0 ? -4.5 : 4.5 - w;
  const x1 = x0 + w;
  const cx = (x0 + x1) / 2;
  const s = doorSide(b);
  return {
    x0, x1, w, cx, s,
    c0: cx - 1.5, c1: cx + 1.5,
    dx: w < 7 ? cx + s * 1.2 : cx + s * (w * 0.5 - 1.75),
    wall: oneOf(b, 'lime', [P.limewash, P.limewashOld, mix(P.limewash, P.ochreWash, 0.4), mix(P.limewashOld, P.pinkWash, 0.55), mix(P.limewash, P.pwdYellow, 0.25)]),
    roof: tint(P.limewashOld, -0.06),
    low: hero || trait(b, 'low') < 0.5 ? 1 : -1,
  };
}

/**
 * Everything of the brick house behind its front: the front range as a plain block two storeys high,
 * the court with its arched rooms, one side range of two storeys and one of a single storey, the back
 * range, the terraces with their parapets and stairs, the strip beside a narrow house and the yard
 * behind. The lakhauri house and the carved house both call it, so it stays where it is when the front
 * is rebuilt.
 */
export function shell(b: Builder, m: Shell): void {
  const { x0, x1, c0, c1, cx, wall, low } = m;
  const inner = tint(wall, 0.02);
  const backTwo = trait(b, 'back') < 0.45;
  const yb = backTwo ? H2 : H1;
  const jb = Q;

  // the four ranges
  bx(b, x0, x1, 0, H2, A, F, wall, jb);
  for (const s of [1, -1] as const) {
    const [a, c] = s > 0 ? [c1, x1] : [x0, c0];
    bx(b, a, c, 0, s === low ? H1 : H2, C, A, wall, jb);
  }
  bx(b, x0, x1, 0, yb, B, C, tint(wall, -0.015), jb);

  // terraces: a floor of beaten lime, and parapets breast high round the outside, low round the court
  const [la, lc] = low > 0 ? [c1, x1] : [x0, c0];
  const [ha, hc] = low > 0 ? [x0, c0] : [c1, x1];
  const out = low > 0 ? '+x' : '-x';
  const outH = low > 0 ? '-x' : '+x';
  floors(b, [[x0, x1, A, F]], H2 + 0.02, m.roof);
  floors(b, [[ha, hc, C, A]], H2 + 0.02, tint(m.roof, -0.02));
  floors(b, [[la, lc, C, A]], H1 + 0.02, tint(m.roof, 0.02));
  floors(b, [[x0, x1, B, C]], yb + 0.02, tint(m.roof, -0.03));
  parapet(b, x0, x1, A, F, H2, 0.85, wall, ['+x', '-x']);
  parapet(b, x0, x1, B, C, yb, 0.85, wall, ['+x', '-x', '-z']);
  parapet(b, ha, hc, C, A, H2, 0.85, wall, [outH]);
  parapet(b, la, lc, C, A, H1, 0.85, wall, [out]);
  bx(b, c0, c1, H2, H2 + 0.4, A, A + 0.16, inner, jb); // the court's edge, front and back
  bx(b, c0, c1, yb, yb + 0.4, C - 0.16, C, inner, jb);
  const hx = low > 0 ? c0 : c1;
  bx(b, hx - 0.08, hx + 0.08, H2, H2 + 0.4, C, A, inner, jb);

  // the stair from the low terrace to the front roof, and the stair house on the front roof
  flight(b, 0.85, H2 - H1, 2.9, b.variant ? 5 : 7, tint(P.lakhauri, 0.05), [low > 0 ? lc - 0.72 : la + 0.72, H1, C + 0.3], Math.PI);
  const sx = m.s > 0 ? x0 + 1.05 : x1 - 1.05;
  bx(b, sx - 0.95, sx + 0.95, H2, H2 + 2.1, A + 0.2, A + 2.3, tint(wall, -0.02), jb);
  bx(b, sx - 1.05, sx + 1.05, H2 + 2.1, H2 + 2.22, A + 0.1, A + 2.4, tint(wall, 0.03), jb);
  leaves(b, 0.8, 1.75, P.oak, [sx, H2 + 0.02, A + 2.3], '+z');

  // the court: paved, with arched rooms on its sides
  floors(b, [[c0, c1, C, A]], 0.05, tint(P.buffSandstone, -0.06));
  const stone = mix(wall, P.buffSandstone, 0.5);
  for (const [z, f] of [[A, '-z'], [C, '+z']] as const) {
    for (const i of [-1, 0, 1]) {
      // (only the house that people walk into has its arches framed)
      if (b.variant) opening(b, 0.8, 2.3, 'low', SHADE, [cx + i * 0.96, 0.1, z], f, 0.02);
      else framed(b, 0.8, 2.3, 'low', 0.08, stone, SHADE, [cx + i * 0.96, 0.1, z], f);
      if (f === '-z' || backTwo) opening(b, 0.6, 1.5, 'low', i ? P.oak : P.windowDark, [cx + i * 0.96, H1 + 0.45, z], f, 0.03);
    }
    if (f === '-z' || backTwo) bx(b, c0, c1, H1 - 0.05, H1 + 0.08, z - (f === '-z' ? 0.45 : 0), z + (f === '-z' ? 0 : 0.45), stone, jb);
  }
  for (const s of [1, -1] as const) {
    const f = s > 0 ? '-x' : '+x';
    const x = s > 0 ? c1 : c0;
    for (const z of [-0.8, 0.8]) opening(b, 1.05, 2.3, 'low', SHADE, [x, 0.1, (A + C) / 2 + z], f, 0.02);
    if (s !== low) for (const z of [-0.8, 0.8]) opening(b, 0.6, 1.4, 'low', P.oak, [x, H1 + 0.5, (A + C) / 2 + z], f, 0.03);
  }
  if (trait(b, 'court') < 0.6) tulsi(b, [cx, 0.05, (A + C) / 2]);
  else {
    pot(b, [cx - 0.9, 0.05, C + 0.5], 0.28, P.terracotta);
    pot(b, [cx - 0.25, 0.05, C + 0.45], 0.24, tint(P.terracotta, 0.05));
    b.box(1.0, 0.12, 1.0, stone, { at: [cx + 0.7, 0.05, A - 0.8], ...Q });
  }

  // the strip beside a narrow house: a side yard shut from the lane by a wall and a door
  const gap = 9 - m.w;
  if (gap > 0.5) {
    const g0 = x0 < -4.4 ? x1 : -4.5;
    const g1 = g0 + gap;
    const gm = (g0 + g1) / 2;
    bx(b, g0, g1, 0, 2.5, F - 0.6, F - 0.3, tint(P.lakhauri, -0.01), jb);
    bx(b, g0, g1, 2.5, 2.6, F - 0.68, F - 0.22, tint(wall, -0.03), jb);
    courses(b, gap, 2.5, 0.24, P.lakhauri, [gm, 0, F - 0.3], '+z', 'strip', 5, [0.2, 0.06]);
    opening(b, 0.8, 1.85, 'four', P.oakDark, [gm, 0, F - 0.3], '+z', 0.03);
    const e = g0 < -4.4 ? -4.5 : 4.5;
    bx(b, e - (e > 0 ? 0.2 : 0), e + (e > 0 ? 0 : 0.2), 0, 1.9, B, F - 0.6, tint(P.lakhauri, 0.01), jb);
    if (gap > 1.5) firewood(b, [gm, 0, 1.2], Math.PI / 2);
  }
  // the yard behind: a low wall, a small shed, and the back door
  const yw = tint(P.lakhauri, -0.02);
  bx(b, -4.5, 4.5, 0, 1.8, -8.9, -8.7, yw, jb);
  bx(b, -4.5, -4.3, 0, 1.8, -8.7, B, yw, jb);
  bx(b, 4.3, 4.5, 0, 1.8, -8.7, B, yw, jb);
  const ys = trait(b, 'yard') < 0.5 ? 1 : -1;
  bx(b, ys * 3.3 - 1.0, ys * 3.3 + 1.0, 0, 2.1, -8.7, -7.1, tint(P.lakhauri, 0.03), jb);
  bx(b, ys * 3.3 - 1.1, ys * 3.3 + 1.1, 2.1, 2.25, -8.8, -7.0, m.roof, jb);
  opening(b, 0.7, 1.7, 'flat', P.oakDark, [ys * 3.3, 0, -7.1], '+z');
  opening(b, 0.9, 1.9, 'four', P.oakDark, [cx, 0, B], '-z');
  opening(b, 0.9, 1.7, 'flat', P.oakDark, [-ys * 2.4, 0, -8.9], '-z');
  for (const x of [-1.9, 1.9]) flats(b, [[0, 0, 0.45, 0.6]], P.windowDark, [cx + x, 1.9, B], '-z');
  if (backTwo) for (const x of [-1.6, 1.6]) opening(b, 0.6, 1.3, 'low', P.oak, [cx + x, H1 + 0.7, B], '-z');
  patches(b, [[-2.2, 0.8], [1.4, 0.5], [0.4, 2.3]], P.lakhauri, [cx, 0, B], '-z', 0.8);
  // the blank party walls, seen only where the neighbour is lower
  for (const [x, f] of [[x0, '-x'], [x1, '+x']] as const) patches(b, [[0.5, 2.9]], P.lakhauri, [x, 0, 1], f, 0.9);

  // a gate through the wall is no use to a walker: only the masses block
  b.collider(m.w, F - A, { at: [cx, 0, (F + A) / 2] });
  b.collider(m.w, C - B, { at: [cx, 0, (B + C) / 2] });
  for (const s of [1, -1]) b.collider(m.w / 2 - 1.5, A - C, { at: [cx + s * (1.5 + (m.w / 2 - 1.5) / 2), 0, (A + C) / 2] });
  b.collider(9, 0.3, { at: [0, 0, -8.8] });
  if (gap > 0.5) b.collider(gap, 0.4, { at: [x0 < -4.4 ? x1 + gap / 2 : -4.5 + gap / 2, 0, F - 0.45] });
}

/** Corbels under a balcony: a curved block for each x, `d` deep and `h` high, its top at `y`, standing out from the wall at z. */
export function corbels(b: Builder, xs: number[], y: number, z: number, d: number, h: number, color: number, w = 0.16): void {
  // the two cheeks and the curve beneath; the back is in the wall and the top under the floor
  const pos: number[] = [];
  const side: Pt[] = [[0, 0], [0, -h], [d * 0.4, -h * 0.5], [d, -h * 0.26], [d, 0]];
  for (const x of xs) {
    const at = (i: number, s: number): Vec3 => [x + (s * w) / 2, y + side[i][1], z + side[i][0]];
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) pos.push(...at(i, -1), ...at(j, -1), ...at(k, -1), ...at(i, 1), ...at(k, 1), ...at(j, 1));
    for (const i of [1, 2, 3]) pos.push(...at(i, -1), ...at(i, 1), ...at(i + 1, 1), ...at(i, -1), ...at(i + 1, 1), ...at(i + 1, -1));
  }
  mesh(b, pos, color, [0, 0, 0], '+z');
}

/** A sloping stone eave along a wall facing +Z, from x0 to x1: a slab, and brackets under it. */
export function eave(b: Builder, x0: number, x1: number, y: number, z: number, depth: number, color: number, o: { brackets?: number; drop?: number; under?: number } = {}): void {
  const drop = o.drop ?? depth * 0.34;
  b.extrude([[0, 0], [depth, -drop], [depth, -drop + 0.08], [0, 0.12]], x1 - x0, color, { at: [(x0 + x1) / 2, y, z], rotY: -Math.PI / 2, ...Q });
  if (o.under !== undefined) b.extrude([[0.02, -0.03], [depth - 0.06, -drop - 0.005], [depth - 0.06, -drop - 0.02], [0.02, -0.05]], x1 - x0 - 0.06, o.under, { at: [(x0 + x1) / 2, y, z], rotY: -Math.PI / 2, ...Q });
  const n = o.brackets ?? 0;
  for (let i = 0; i < n; i++) {
    const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / (n - 1);
    b.extrude([[0, -0.1], [0, -0.5], [depth * 0.62, -drop * 0.62 - 0.05]], 0.1, tint(color, -0.02), { at: [x, y, z], rotY: -Math.PI / 2, ...Q });
  }
}

// ---------------------------------------------------------------- concrete

/** A level slab cut to any outline in plan: `pts` are [x, z] corners, its underside at y, `h` thick. */
export function plate(b: Builder, pts: Pt[], y: number, h: number, color: number): void {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y, 0], jitter: false });
}

/** An upright band following a line in plan: a curved parapet, the rail of a rounded balcony. Both faces show. */
export function ribbon(b: Builder, pts: Pt[], y: number, h: number, color: number, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  const pos: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    pos.push(x0, y, z0, x1, y, z1, x1, y + h, z1, x0, y, z0, x1, y + h, z1, x0, y + h, z0);
  }
  mesh(b, pos, color, [0, 0, 0], '+z', o);
}

/** Points along a quarter circle about (cx, cz), from angle a0 to a1 (0 is +Z, a quarter turn is +X). */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number, n = 5): Pt[] {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
  });
}

/** The outdoor half of a split air-conditioner, on a wall. */
export function acUnit(b: Builder, at: Vec3, facing: Facing): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(0.85, 0.6, 0.32, P.cladWhite, { at: [0, 0, 0.2], ...Q });
    disc(b, 0.23, P.concreteDark, [-0.12, 0.3, 0.36], '+z', 0.01);
  });
}

/** A satellite dish on a short mast. */
export function dish(b: Builder, at: Vec3, rotY = 0): void {
  b.cyl(0.03, 0.8, P.steel, { at, segs: 4, ...Q });
  b.cone(0.38, 0.14, P.cladGrey, { at: [at[0], at[1] + 0.85, at[2]], rot: [2.2, 0, 0], rotY, segs: 8, ...Q });
}

/** Cut thorn heaped along a line in plan: a tangle of thin spikes as one piece, two triangles each. */
export function thorns(b: Builder, pts: Pt[], per: number, h: number, color: number, key: string): void {
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 7);
  const pos: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++)
    for (let k = 0; k < per; k++) {
      const t = (k + rnd()) / per;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + (rnd() - 0.5) * 0.35;
      const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t + (rnd() - 0.5) * 0.35;
      const y = rnd() * h * 0.45;
      const a = rnd() * Math.PI * 2;
      const l = 0.45 + rnd() * 0.5;
      const [dx, dz] = [Math.cos(a) * l, Math.sin(a) * l];
      const up = (rnd() * 0.9 + 0.1) * h * 0.75;
      const [nx, nz] = [-Math.sin(a) * 0.09, Math.cos(a) * 0.09];
      pos.push(x + nx, y, z + nz, x - nx, y, z - nz, x + dx, y + up, z + dz);
      pos.push(x, y - 0.03, z, x, y + 0.16, z, x - dx * 0.7, y + up * 0.6, z - dz * 0.7);
    }
  mesh(b, pos, color, [0, 0, 0], '+z');
}
