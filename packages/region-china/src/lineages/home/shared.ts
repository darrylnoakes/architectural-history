import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the courtyard house. The plot is 14 × 32 (x from -7 to 7, z from -16 to 16): the
 * street along the front (+Z), and often a canal along the back (-Z), which the town dig beyond the
 * plot's back edge. Several plots stand side by side, so the side walls (x = ±7) are left blank.
 */

export const HX = 7;
export const HZ = 16;

/**
 * The side of the plot (+1 east, -1 west) that the passage, the fire lane or the open side yard is
 * on. Fixed by the plot, not drawn from the random stream, so it is the same in every stage.
 */
export function laneSide(b: Builder): 1 | -1 {
  return b.variant === 0 || b.seed % 2 === 0 ? 1 : -1;
}

/** One bay more or less on some plots (again fixed by the plot): 0 or 1. */
export function wideHouse(b: Builder): boolean {
  return b.variant !== 0 && b.seed % 3 === 1;
}

/** Run fn in the frame of a wall surface: local x along the wall to the viewer's right, y up, +z out. */
export function onWall(b: Builder, at: Vec3, facing: Facing, fn: () => void): void {
  b.group({ at, rotY: facingAngle(facing) }, fn);
}

/** A thin flat surface just above the ground: a yard, a skywell paved in stone, a path. */
export function pave(b: Builder, w: number, d: number, color: number, at: Vec3, y = 0.01): void {
  b.box(w, 0.04, d, color, { at: [at[0], at[1] + y, at[2]], jitter: false });
}

/**
 * Many flat rectangles on one wall plane, as a single piece: windows of a tower, the bars of a
 * grille, boards of a shopfront. `rects` are [x, y, w, h] in the wall's frame (x to the right, y up
 * from `at`); each stands `off` proud of the surface. Each rectangle is 2 triangles, and each is
 * a separate pane at night if painted as glazing.
 */
export function flats(b: Builder, rects: [number, number, number, number][], color: number, at: Vec3, facing: Facing, off = 0.04, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  if (!rects.length) return;
  const pos: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y1 = y + h;
    pos.push(x0, y, off, x1, y, off, x1, y1, off, x0, y, off, x1, y1, off, x0, y1, off);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false, mat: o.mat, glow: o.glow }, facingAngle(facing));
}

/**
 * Bars of a grille or a fence of poles as flat strips on one plane: `nx` uprights and `ny` rails
 * over a w × h rectangle whose bottom centre is `at` (one piece, 2 triangles a bar).
 */
export function grille(b: Builder, w: number, h: number, at: Vec3, facing: Facing, nx: number, ny: number, color: number, off = 0.12, t = 0.03): void {
  const r: [number, number, number, number][] = [];
  for (let i = 0; i <= nx; i++) r.push([-w / 2 + (w * i) / nx, 0, t, h]);
  for (let j = 0; j <= ny; j++) r.push([0, (h * j) / ny - (j === ny ? t : 0), w, t]);
  flats(b, r, color, at, facing, off);
}

/**
 * Lattice leaves drawn flat, for faces seen mostly from above or across a skywell: about 30
 * triangles a leaf against 80 to 130 for `b.lattice`, and every leaf on one wall in three pieces.
 * `leaves` are [x, y, w, h] in the wall's frame (see `flats`); `cells` are openings across and up;
 * `lower` is the fraction of the height boarded solid below a waist rail.
 */
export function flatLattice(
  b: Builder,
  leaves: [number, number, number, number][],
  at: Vec3,
  facing: Facing,
  wood: number,
  o: { cells?: [number, number]; lower?: number; backing?: number } = {},
): void {
  const [cx, cy] = o.cells ?? [2, 5];
  const lower = o.lower ?? 0;
  const fr = 0.06;
  const bar = 0.03;
  const back: [number, number, number, number][] = [];
  const bars: [number, number, number, number][] = [];
  for (const [x, y, w, h] of leaves) {
    const yl = y + lower * h; // top of the boarding
    back.push([x, yl, w, y + h - yl]);
    if (lower > 0) bars.push([x, y, w, yl - y + fr / 2]);
    else bars.push([x, y, w, fr]);
    bars.push([x, y + h - fr, w, fr], [x - w / 2 + fr / 2, y, fr, h], [x + w / 2 - fr / 2, y, fr, h]);
    for (let i = 1; i < cx; i++) bars.push([x - w / 2 + (w * i) / cx, yl, bar, y + h - yl]);
    for (let j = 1; j < cy; j++) bars.push([x, yl + ((y + h - yl) * j) / cy - bar / 2, w, bar]);
  }
  flats(b, back, o.backing ?? P.paperWindow, at, facing, 0.02);
  flats(b, bars, wood, at, facing, 0.06);
}

/** Vertical boards across an opening (the removable shutter boards of a shop, a plank wall): one piece. */
export function boards(b: Builder, w: number, h: number, at: Vec3, facing: Facing, color: number, width = 0.28): void {
  const n = Math.max(2, Math.round(w / width));
  const r: [number, number, number, number][] = [];
  for (let i = 0; i < n; i++) r.push([-w / 2 + ((i + 0.5) * w) / n, 0, w / n - 0.025, h]);
  b.panel(w, h, tint(color, -0.12), { at, facing, depth: 0.03 });
  flats(b, r, color, at, facing, 0.05);
}

/** A small boat: a wooden hull with a hood of bamboo matting (a wupeng boat), nose toward local +X. */
export function boat(b: Builder, at: Vec3, rotY: number, len = 5.2, hood = true): void {
  return b.loose(() => {
    const wood = tint(P.tungOilWood, -0.08);
    b.group({ at, rotY }, () => {
      const hw = 0.75;
      // the hull: a flat-bottomed punt, pointed and raised at both ends
      b.extrude([[-len / 2, 0.45], [-len / 2 + 0.7, 0], [len / 2 - 0.7, 0], [len / 2, 0.45], [len / 2 - 0.15, 0.5], [-len / 2 + 0.15, 0.5]], hw * 2, wood, { jitter: false });
      b.box(len - 1.5, 0.06, hw * 2 - 0.12, tint(wood, -0.15), { at: [0, 0.4, 0], jitter: false });
      if (hood) b.vault(hw * 2 - 0.1, 1.6, tint(P.reed, -0.25), { at: [-0.3, 0.42, 0], axis: 'x', squash: 0.9, segs: 6 });
      b.beam([len / 2 - 0.4, 0.5, 0], [len / 2 + 0.9, 1.6, 0.0], 0.05, 0.05, P.bamboo);
    });
  });
}

/**
 * Stone steps down to the canal (a hebu) from the back edge of the plot at z = zEdge: a landing at
 * ground level against the back wall, then a flight running along the bank and down past the edge
 * to the water (about 1.2 m down), where the town's canal is dug. A boat is moored at the foot.
 */
export function hebu(b: Builder, x: number, zEdge: number, o: { boat?: boolean; dir?: 1 | -1; hood?: boolean } = {}): void {
  const stone = P.jinshanGranite;
  const dir = o.dir ?? 1;
  // the coping of the canal wall, and the landing
  b.box(4.2, 0.18, 0.9, tint(stone, 0.03), { at: [x, 0, zEdge + 0.45], jitter: false });
  // the flight, cut into the bank beyond the edge: eight steps of 0.16 m, along the bank
  for (let i = 0; i < 8; i++) {
    b.box(0.42, 0.16, 0.9, stone, { at: [x + dir * (0.4 + i * 0.4), -0.16 * (i + 1), zEdge - 0.45], jitter: false });
  }
  b.box(1.4, 0.16, 1.0, stone, { at: [x + dir * 3.8, -1.44, zEdge - 0.5], jitter: false });
  // a mooring stone with a hole, set in the bank wall
  b.box(0.3, 0.3, 0.06, tint(stone, -0.08), { at: [x - dir * 1.5, -0.7, zEdge - 0.03], jitter: false });
  if (o.boat) boat(b, [x + dir * 1.0, -1.42, zEdge - 1.9], 0, 5.2, o.hood ?? true);
}

/** A round clay pot or jar standing on `at`. */
export function jar(b: Builder, at: Vec3, r = 0.3, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[r * 0.6, 0], [r, r * 0.6], [r * 0.95, r * 1.3], [r * 0.55, r * 1.6], [r * 0.6, r * 1.75], [0, r * 1.75]], color, { at, segs: 7 });
  });
}

/** A black pig, nose toward local +X. */
export function pig(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    const c = 0x2c2826;
    b.group({ at, rotY }, () => {
      b.box(0.9, 0.42, 0.45, c, { at: [0, 0.22, 0] });
      b.box(0.3, 0.3, 0.32, c, { at: [0.55, 0.3, 0] });
      for (const x of [-0.3, 0.3]) for (const z of [-0.14, 0.14]) b.box(0.1, 0.22, 0.1, c, { at: [x, 0, z], jitter: false });
    });
  });
}

/** A hen. */
export function hen(b: Builder, at: Vec3, rotY: number, color = 0xa8743c): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.3, 0.22, 0.18, color, { at: [0, 0.12, 0] });
      b.box(0.1, 0.16, 0.1, color, { at: [0.16, 0.3, 0] });
      b.box(0.04, 0.05, 0.04, P.postRed, { at: [0.18, 0.46, 0], jitter: false });
    });
  });
}

/** Rows of a vegetable plot: dark soil with green rows along Z. */
export function vegetables(b: Builder, x: number, z: number, w: number, d: number, rows = 0): void {
  return b.lasting(() => {
    b.box(w, 0.1, d, P.soil, { at: [x, 0, z], jitter: false });
    const n = rows || Math.max(2, Math.round(w / 0.75));
    for (let i = 0; i < n; i++) {
      const t = -0.5 + (i + 0.5) / n;
      b.box(0.32, 0.22, d - 0.4, i % 3 === 1 ? P.leafDark : P.leaf, { at: [x + t * w, 0.1, z] });
    }
  });
}

/** A tiled cap on a wall running along Z (the kit's `coping` runs along X). */
export function copingZ(b: Builder, len: number, w: number, color: number, at: Vec3, ridge?: number): void {
  b.coping(len, w, color, { at, rotY: Math.PI / 2, ridge });
}

// ---------------------------------------------------------------- the many families of 1956

/** Corrugated asbestos-cement sheet, as it weathers. */
export const ASBESTOS = 0xb9bbb4;

export interface LeanTo {
  /** Centre of the lean-to's footprint, its size along X and Z. */
  x: number;
  z: number;
  w: number;
  d: number;
  /** The wall it leans against: the roof falls away from this side. */
  against: '+x' | '-x' | '+z' | '-z';
  /** Height at the wall (default 2.5); it falls 0.6 to the open side. */
  h?: number;
  /** Which side the door is on (default the open side opposite `against`). */
  door?: '+x' | '-x' | '+z' | '-z';
}

const OPP = { '+x': '-x', '-x': '+x', '+z': '-z', '-z': '+z' } as const;

/**
 * A lean-to kitchen of the 1950s built in a skywell: unplastered brick, a roof of corrugated
 * asbestos-cement sheet falling away from the wall it leans on, a plank door, a small window and an
 * iron stove pipe. Build with `jitter: false` so the old house around it does not shift.
 */
export function leanTo(b: Builder, l: LeanTo): void {
  const h = l.h ?? 2.5;
  const low = h - 0.6;
  const brick = tint(mix2(P.greyBrick, P.brickRed), 0.02);
  const q = { jitter: false as const };
  b.box(l.w, low, l.d, brick, { at: [l.x, 0, l.z], ...q });
  // the wedge of brick between the low and the high side, then the sheet roof over it
  b.shed(l.w, l.d, 0.6, brick, { at: [l.x, low, l.z], high: l.against, ...q });
  const alongX = l.against === '+z' || l.against === '-z';
  const rw = alongX ? l.w + 0.2 : l.w + 0.35;
  const rd = alongX ? l.d + 0.35 : l.d + 0.2;
  const off = 0.15 * (l.against === '+x' ? -1 : l.against === '-x' ? 1 : 0);
  const offz = 0.15 * (l.against === '+z' ? -1 : l.against === '-z' ? 1 : 0);
  b.group({ at: [l.x + off, low + 0.02, l.z + offz] }, () => {
    b.shed(rw, rd, 0.6, ASBESTOS, { high: l.against, ...q });
  });
  // the door and window on the open side, the stove pipe
  const door = l.door ?? OPP[l.against];
  const dx = door === '+x' ? l.w / 2 : door === '-x' ? -l.w / 2 : 0;
  const dz = door === '+z' ? l.d / 2 : door === '-z' ? -l.d / 2 : 0;
  const along = door === '+z' || door === '-z' ? l.w : l.d;
  const sh = along > 1.8 ? along / 2 - 0.55 : 0;
  const shift = (v: number): [number, number] => (door === '+z' || door === '-z' ? [v, 0] : [0, v]);
  const [ax, az] = shift(-sh);
  b.panel(0.75, 1.75, tint(P.oak, -0.12), { at: [l.x + dx + ax, 0, l.z + dz + az], facing: door, depth: 0.05, jitter: false });
  if (along > 1.8) {
    const [wx, wz] = shift(sh * 0.9);
    const wat: Vec3 = [l.x + dx + wx, 1.0, l.z + dz + wz];
    flats(b, [[0, 0, 0.6, 0.5]], tint(P.oak, -0.05), wat, door, 0.02);
    flats(b, [[0, 0.05, 0.5, 0.4]], P.windowDark, wat, door, 0.035);
    flats(b, [[0, 0.05, 0.04, 0.4]], tint(P.oak, -0.05), wat, door, 0.05);
  }
  b.cyl(0.06, 1.2, P.iron, { at: [l.x - off * 2, h - 0.2, l.z - offz * 2], segs: 5, jitter: false });
}

function mix2(a: number, c: number): number {
  return mix(a, c, 0.35);
}

/** A coal stove for honeycomb briquettes, with a kettle on it, standing on `at`. */
export function stove(b: Builder, at: Vec3): void {
  return b.loose(() => {
    b.cyl(0.2, 0.55, tint(P.iron, 0.1), { at, segs: 7, jitter: false });
    b.cyl(0.13, 0.16, P.aluminium, { at: [at[0], at[1] + 0.55, at[2]], segs: 6, rTop: 0.08, jitter: false });
  });
}

/** A bamboo pole of washing from p0 to p1 (both at the pole's height), with a few garments hanging. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, n = 4): void {
  return b.loose(() => {
    b.beam(p0, p1, 0.05, 0.05, P.bamboo, { jitter: false });
    const cols = [P.doorBlue, P.white, 0x5d6a78, tint(P.doorBlue, 0.15), 0x7a5a4a, P.cream];
    const yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.7) / (n + 0.4);
      const x = p0[0] + (p1[0] - p0[0]) * t;
      const y = p0[1] + (p1[1] - p0[1]) * t;
      const z = p0[2] + (p1[2] - p0[2]) * t;
      const h = 0.55 + (i % 3) * 0.2;
      b.box(0.03, h, 0.5, cols[(i * 7 + Math.round(x * 3)) % cols.length], { at: [x, y - h, z], rotY: yaw, jitter: false });
    }
  });
}

/** A black upright bicycle (a Flying Pigeon), leaning on its stand, facing local +X. */
export function bicycle(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    const c = 0x1f2124;
    b.group({ at, rotY }, () => {
      for (const x of [-0.55, 0.55]) b.log(0.33, 0.04, 0x2a2a2a, { at: [x, 0, -0.02], axis: 'z', segs: 6, jitter: false });
      b.beam([-0.55, 0.33, 0], [0.1, 0.85, 0], 0.04, 0.04, c, { jitter: false });
      b.beam([-0.15, 0.85, 0], [0.55, 0.33, 0], 0.04, 0.04, c, { jitter: false });
      b.box(0.05, 0.05, 0.5, c, { at: [0.45, 1.0, 0], jitter: false });
    });
  });
}
