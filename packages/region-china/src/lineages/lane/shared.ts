import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Lane and Block lineage. The plot is 26 m along the lane (X) by 18 m deep
 * (Z), the lane at +Z. Rows of identical small dwellings are the subject, and rows of identical
 * windows, boards, balconies and railings are what blow the triangle budget, so the repeated parts
 * are drawn as flat quads and merged boxes, one mesh per colour (after the row lineage of the USA).
 */

export const PW = 26;
export const PD = 18;
export const HX = PW / 2;
export const HZ = PD / 2;

/** A low flat patch of ground (yard, path, paving), slightly raised to avoid z-fighting. */
export function patch(b: Builder, w: number, d: number, color: number, at: [number, number], y = 0.03): void {
  b.box(w, y, d, color, { at: [at[0], 0, at[1]], jitter: false });
}

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: false, glow: o?.glow });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/**
 * The frame of a wall: the plane through `at` facing `facing`. Returns a function giving the point
 * at `u` along the wall (to the right as you face it), height `y` and `n` out from the wall.
 */
export function wallFrame(at: Vec3, facing: Facing): (u: number, y: number, n: number) => number[] {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (u, y, n) => [at[0] + u * c + n * s, y, at[2] - u * s + n * c];
}

/** [u, y, w, h]: a rectangle on a wall, u its centre along the wall, y its bottom. */
export type Rect = [number, number, number, number];

/** Flat rectangles on a wall, all in one cheap mesh (two triangles each), standing `push` proud of it. */
export function wallRects(
  b: Builder,
  rects: Rect[],
  color: number,
  at: Vec3,
  facing: Facing,
  push = 0.04,
  o?: { mat?: 'matte' | 'glass'; glow?: boolean },
): void {
  const F = wallFrame(at, facing);
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, F(u - w / 2, y, push), F(u + w / 2, y, push), F(u + w / 2, y + h, push), F(u - w / 2, y + h, push));
  soup(b, out, color, o);
}

/** [u, y, w, h, out]: a block on a wall (sill, lintel, bracket, slab edge), `out` deep. */
export type WallBox = [number, number, number, number, number];

/** Small blocks on a wall, one mesh, five faces each (none against the wall). */
export function wallBoxes(b: Builder, list: WallBox[], color: number, at: Vec3, facing: Facing): void {
  const F = wallFrame(at, facing);
  const out: number[] = [];
  for (const [u, y, w, h, n] of list) {
    const u0 = u - w / 2;
    const u1 = u + w / 2;
    const y1 = y + h;
    quad(out, F(u0, y, n), F(u1, y, n), F(u1, y1, n), F(u0, y1, n));
    quad(out, F(u0, y1, 0), F(u0, y1, n), F(u1, y1, n), F(u1, y1, 0));
    quad(out, F(u0, y, 0), F(u1, y, 0), F(u1, y, n), F(u0, y, n));
    quad(out, F(u0, y, 0), F(u0, y, n), F(u0, y1, n), F(u0, y1, 0));
    quad(out, F(u1, y, 0), F(u1, y1, 0), F(u1, y1, n), F(u1, y, n));
  }
  soup(b, out, color);
}

/** [x, y, z, w, h, d]: a box by its base centre, as `b.box` takes it. */
export type BoxSpec = [number, number, number, number, number, number];

/** Many plain boxes in one mesh (posts, rails, blocks, steps). The bottom face is left off. */
export function boxes(b: Builder, list: BoxSpec[], color: number, o?: { glow?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const z0 = z - d / 2;
    const z1 = z + d / 2;
    const y1 = y + h;
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    quad(out, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  soup(b, out, color, o);
}

export interface WinOpts {
  frame?: number;
  glass?: number;
  /** Glazing bars: [columns, rows] of panes. */
  bars?: [number, number];
  border?: number;
  /** How far the frame stands off the wall. */
  push?: number;
  /** A sill under each window, in this colour. */
  sill?: number;
  /** A lintel or head over each window, in this colour. */
  head?: number;
  mat?: 'matte' | 'glass';
}

/**
 * A run of windows on one wall in a handful of cheap meshes: frames, glass and bars as flat quads,
 * sills and heads as small blocks. `list` gives each window as [u, y, w, h] on the wall through `at`.
 */
export function windows(b: Builder, at: Vec3, facing: Facing, list: Rect[], o: WinOpts = {}): void {
  if (!list.length) return;
  const push = o.push ?? 0.03;
  const frame = o.frame ?? P.white;
  const glass = o.glass ?? P.windowDark;
  const F = wallFrame(at, facing);
  const fr: number[] = [];
  const gl: number[] = [];
  const bar: number[] = [];
  const sills: WallBox[] = [];
  const heads: WallBox[] = [];
  const q = (out: number[], u0: number, y0: number, u1: number, y1: number, n: number) =>
    quad(out, F(u0, y0, n), F(u1, y0, n), F(u1, y1, n), F(u0, y1, n));
  for (const [u, y, w, h] of list) {
    const bd = o.border ?? Math.min(0.09, w * 0.1);
    q(fr, u - w / 2, y, u + w / 2, y + h, push);
    const iu0 = u - w / 2 + bd;
    const iu1 = u + w / 2 - bd;
    const iy0 = y + bd;
    const iy1 = y + h - bd;
    q(gl, iu0, iy0, iu1, iy1, push + 0.02);
    const t = Math.min(0.045, w * 0.05);
    if (o.bars) {
      const [cols, rows] = o.bars;
      for (let i = 1; i < cols; i++) {
        const uu = iu0 + ((iu1 - iu0) * i) / cols;
        q(bar, uu - t / 2, iy0, uu + t / 2, iy1, push + 0.035);
      }
      for (let j = 1; j < rows; j++) {
        const yy = iy0 + ((iy1 - iy0) * j) / rows;
        q(bar, iu0, yy - t / 2, iu1, yy + t / 2, push + 0.035);
      }
    }
    if (o.sill !== undefined) sills.push([u, y - 0.08, w + 0.16, 0.08, 0.12]);
    if (o.head !== undefined) heads.push([u, y + h, w + 0.16, 0.14, 0.06]);
  }
  soup(b, fr, frame);
  soup(b, gl, glass, { mat: o.mat });
  if (bar.length) soup(b, bar, frame);
  if (sills.length) wallBoxes(b, sills, o.sill!, at, facing);
  if (heads.length) wallBoxes(b, heads, o.head!, at, facing);
}

/**
 * Abstract brush strokes standing for writing without being writing (no real or fake characters):
 * `n` characters' worth of short bars filling w × h on a wall, in a row or a `vertical` column, all
 * in one flat mesh. `at` is the bottom centre of the area on the surface.
 */
export function strokes(
  b: Builder,
  w: number,
  h: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; weight?: number; push?: number; glow?: boolean },
): void {
  const n = o.n ?? 3;
  const vertical = o.vertical ?? false;
  const c = vertical ? Math.min(w * 0.85, (h / n) * 0.85) : Math.min(h * 0.85, (w / n) * 0.85);
  const t = c * (o.weight ?? 0.13);
  const F = wallFrame(o.at, o.facing ?? '+z');
  const push = o.push ?? 0.03;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const cu = vertical ? 0 : (k * w) / n;
    const cy = vertical ? h / 2 - (k * h) / n : h / 2;
    const m = 3 + Math.floor(b.rand() * 3);
    for (let j = 0; j < m; j++) {
      const kind = b.rand();
      let len = c * 0.75;
      let a = 0;
      if (kind < 0.35) len = c * b.range(0.5, 0.85);
      else if (kind < 0.62) {
        a = Math.PI / 2;
        len = c * b.range(0.55, 0.9);
      } else if (kind < 0.88) {
        a = b.pick([0.75, -0.75, 0.55, -0.4]);
        len = c * b.range(0.35, 0.55);
      } else {
        len = t * 1.4;
        a = 0.6;
      }
      const u = cu + b.range(-0.22, 0.22) * c;
      const y = o.at[1] + cy + b.range(-0.25, 0.25) * c;
      const du = (Math.cos(a) * len) / 2;
      const dy = (Math.sin(a) * len) / 2;
      const nu = (-Math.sin(a) * t) / 2;
      const ny = (Math.cos(a) * t) / 2;
      quad(out, F(u - du - nu, y - dy - ny, push), F(u + du - nu, y + dy - ny, push), F(u + du + nu, y + dy + ny, push), F(u - du + nu, y - dy + ny, push));
    }
  }
  soup(b, out, ink, { glow: o.glow });
}

/**
 * The canal along the back of the plot (Ming row and straw huts): the cut runs from the back edge
 * to `edge` and on past both ends of the plot into the neighbours' water. `face` set gives a
 * stone embankment with its face there (the cut's outline 2 m behind it); without it the bank is
 * plain earth sloping to the water over `slope` metres.
 */
export const CANAL = { back: -HZ, depth: 2.2, water: -1.2 };

export function canal(
  b: Builder,
  o: { edge: number; face?: number; stone?: number; slope?: number; bed?: number },
): void {
  const { back, depth, water } = CANAL;
  const slope = o.slope ?? 1.5;
  b.dig(
    [
      [-HX, back],
      [HX, back],
      [HX, o.edge],
      [-HX, o.edge],
    ],
    depth,
    { color: o.bed ?? P.mud, slope, open: [0, 1, 3] },
  );
  // where the water meets the bank
  const shore = o.face ?? o.edge - (slope * (-water)) / depth;
  b.box(PW, 0.04, shore - back, P.water, { at: [0, water - 0.04, (shore + back) / 2], mat: 'glass', jitter: false });
  if (o.face !== undefined && o.stone !== undefined) {
    b.box(PW, depth + 0.04, o.edge - o.face, o.stone, { at: [0, -depth, (o.face + o.edge) / 2], jitter: false });
    b.box(PW, 0.1, 0.45, tint(o.stone, 0.06), { at: [0, 0, o.face + 0.225], jitter: false });
  }
}

/** A sampan: a small flat-bottomed boat, bow toward local +X, floating with its bottom at `at`. */
export function sampan(b: Builder, at: Vec3, rotY: number, o: { len?: number; wood?: number; awning?: number | null } = {}): void {
  return b.loose(() => {
    const L = o.len ?? 5.2;
    const wood = o.wood ?? tint(P.tungOilWood, -0.06);
    b.group({ at, rotY }, () => {
      // the hull: a long shallow tray, its ends raked up
      b.extrude(
        [
          [-L / 2, 0.45],
          [-L / 2 + 0.7, 0],
          [L / 2 - 0.9, 0],
          [L / 2, 0.5],
          [L / 2 - 0.1, 0.62],
          [-L / 2 + 0.05, 0.58],
        ],
        1.3,
        wood,
      );
      b.box(L - 1.2, 0.04, 1.1, tint(wood, 0.1), { at: [-0.1, 0.42, 0] });
      if (o.awning !== null) b.vault(1.3, 1.8, o.awning ?? tint(P.bamboo, -0.15), { at: [-0.3, 0.58, 0], axis: 'x', squash: 0.75, segs: 6 });
      b.beam([-L / 2 + 0.2, 0.6, 0], [-L / 2 - 1.2, 1.0, 0.2], 0.06, 0.06, P.oak);
    });
  });
}

/** A bamboo drying pole from p0 to p1 with `n` garments and sheets hung over it. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, n: number, cols?: number[]): void {
  return b.loose(() => {
    b.beam(p0, p1, 0.04, 0.04, P.bamboo, { jitter: false });
    const palette = cols ?? [P.white, P.cream, P.doorBlue, P.pinkWash, P.limewash, P.cladRed, P.cladBlue, P.leafAutumn];
    const yaw = Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]);
    const out: Record<number, number[]> = {};
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / (n + 0.2);
      const x = p0[0] + (p1[0] - p0[0]) * t;
      const y = p0[1] + (p1[1] - p0[1]) * t;
      const z = p0[2] + (p1[2] - p0[2]) * t;
      const w = b.range(0.35, 0.7);
      const h = b.range(0.45, 0.85);
      const c = b.pick(palette);
      const cx = Math.cos(yaw) * (w / 2);
      const cz = -Math.sin(yaw) * (w / 2);
      (out[c] ??= []);
      quad(out[c], [x - cx, y - h, z - cz], [x + cx, y - h, z + cz], [x + cx, y, z + cz], [x - cx, y, z - cz]);
    }
    for (const [c, pos] of Object.entries(out)) soup(b, pos, Number(c));
  });
}

/** A bicycle of the Flying Pigeon kind, about 1.8 m long, along local +X, standing on `at`. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.55, 0.55]) b.cyl(0.33, 0.04, P.castIron, { at: [x, 0.33, 0], rot: [Math.PI / 2, 0, 0], segs: 8, jitter: false });
      b.beam([-0.55, 0.36, 0], [0.05, 0.72, 0], 0.04, 0.04, color, { jitter: false });
      b.beam([0.05, 0.72, 0], [0.5, 0.8, 0], 0.04, 0.04, color, { jitter: false });
      b.beam([0.5, 0.95, 0], [0.55, 0.33, 0], 0.04, 0.04, color, { jitter: false });
      b.beam([-0.55, 0.33, 0], [0.12, 0.33, 0], 0.03, 0.03, color, { jitter: false });
      b.box(0.22, 0.05, 0.1, P.black, { at: [-0.05, 0.84, 0], jitter: false });
      b.box(0.06, 0.04, 0.52, color, { at: [0.52, 0.98, 0], jitter: false });
    });
  });
}

/** A rough tree of the kinds planted in the estates (plane, camphor), as the kit draws it. */
export function plane(b: Builder, x: number, z: number, h: number): void {
  b.tree(h, { kind: 'round', at: [x, 0, z], color: tint(P.leaf, b.range(-0.04, 0.03)) });
}
