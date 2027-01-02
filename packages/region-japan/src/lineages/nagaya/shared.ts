import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for Row House and Danchi. Rows of identical doors, windows, balconies and railings
 * are the subject here and also what blows the triangle budget, so repeated parts are drawn as flat
 * quads and open-bottomed boxes, merged into one mesh per colour.
 */

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: false, glow: o?.glow });
}

/** Push a quad (its corners in order round the edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** A flat patch of ground, just proud of the land. */
export function patch(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, y = 0.03): void {
  b.box(x1 - x0, y, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
}

/** The wall plane through `at` looking along `facing`: `u` along it (to the right), `y` up, `n` out from it. */
export function wallFrame(at: Vec3, facing: Facing): (u: number, y: number, n: number) => number[] {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (u, y, n) => [at[0] + u * c + n * s, at[1] + y, at[2] - u * s + n * c];
}

/** [u, y, w, h]: a rectangle on a wall, u its centre, y its bottom. */
export type Rect = [number, number, number, number];

export function wallRects(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, push = 0.03, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  const F = wallFrame(at, facing);
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, F(u - w / 2, y, push), F(u + w / 2, y, push), F(u + w / 2, y + h, push), F(u - w / 2, y + h, push));
  soup(b, out, color, o);
}

export interface WinOpts {
  frame?: number;
  glass?: number;
  /** Panes across and up. */
  bars?: [number, number];
  border?: number;
  push?: number;
}

/** A run of windows (or glazed doors) on one wall: frames, panes and bars as flat quads. */
export function windows(b: Builder, at: Vec3, facing: Facing, list: Rect[], o: WinOpts = {}): void {
  const push = o.push ?? 0.03;
  const bd = o.border ?? 0.07;
  const [cols, rows] = o.bars ?? [2, 1];
  const inner: Rect[] = list.map(([u, y, w, h]) => [u, y + bd, w - 2 * bd, h - 2 * bd]);
  const bar: Rect[] = [];
  for (const [u, y, w, h] of inner) {
    for (let i = 1; i < cols; i++) bar.push([u - w / 2 + (w * i) / cols, y, 0.045, h]);
    for (let j = 1; j < rows; j++) bar.push([u, y + (h * j) / rows - 0.02, w, 0.04]);
  }
  const frame = o.frame ?? P.sugiBoard;
  wallRects(b, list, frame, at, facing, push);
  wallRects(b, inner, o.glass ?? P.windowDark, at, facing, push + 0.02);
  wallRects(b, bar, frame, at, facing, push + 0.035);
}

/** [x, y, z, w, h, d]: a box by its base centre, as `b.box` takes it. */
export type BoxSpec = [number, number, number, number, number, number];

/** Many plain boxes in one mesh; `bottom` adds the underside (balconies and eaves seen from below). */
export function boxes(b: Builder, list: BoxSpec[], color: number, o?: { glow?: boolean; bottom?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    quad(out, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (o?.bottom) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, o);
}

export interface SlopeOpts {
  thick?: number;
  /** Spacing of raised lines down the slope (tile courses or seams of sheet metal), and their colour. */
  lines?: number;
  lineColor?: number;
}

/**
 * A plain roof slab from x0 to x1 falling from (z0, y0) to (z1, y1), given by its underside: pent
 * roofs and the two halves of a long gable. About 12 triangles, and two more for each line.
 */
export function slope(b: Builder, x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, color: number, o: SlopeOpts = {}): void {
  const t = o.thick ?? 0.12;
  const out: number[] = [];
  quad(out, [x0, y0 + t, z0], [x1, y0 + t, z0], [x1, y1 + t, z1], [x0, y1 + t, z1]);
  quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]);
  quad(out, [x0, y1, z1], [x1, y1, z1], [x1, y1 + t, z1], [x0, y1 + t, z1]);
  quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y0 + t, z0], [x0, y0 + t, z0]);
  for (const x of [x0, x1]) quad(out, [x, y0, z0], [x, y1, z1], [x, y1 + t, z1], [x, y0 + t, z0]);
  soup(b, out, color);
  if (o.lines) {
    const n = Math.max(1, Math.round((x1 - x0) / o.lines));
    const L: number[] = [];
    const r = 0.045;
    const up = t + 0.05;
    for (let i = 0; i <= n; i++) {
      const x = Math.min(x1 - r, Math.max(x0 + r, x0 + ((x1 - x0) * i) / n));
      quad(L, [x - r, y0 + up, z0], [x + r, y0 + up, z0], [x + r, y1 + up, z1], [x - r, y1 + up, z1]);
    }
    soup(b, L, o.lineColor ?? tint(color, -0.05));
  }
}

export interface LongGableOpts extends SlopeOpts {
  /** Overhang at the eaves and past the two ends (`[at x0, at x1]`). */
  overhang?: number;
  verge?: [number, number];
  /** Colour of the gable triangles at x0 and x1 (omit an end with null). */
  walls?: [number | null, number | null];
  ridge?: number;
}

/** A long plain gabled roof along X from x0 to x1 over a depth `d` centred on `z`, its eaves springing from `y`. */
export function longGable(b: Builder, x0: number, x1: number, z: number, d: number, y: number, h: number, color: number, o: LongGableOpts = {}): void {
  const half = d / 2;
  const ov = o.overhang ?? 0.6;
  const drop = (ov * h) / half;
  const [va, vb] = o.verge ?? [0.3, 0.3];
  for (const s of [1, -1]) slope(b, x0 - va, x1 + vb, z, y + h, z + s * (half + ov), y - drop, color, o);
  const w = o.walls ?? [null, null];
  [x0, x1].forEach((x, i) => {
    const c = w[i];
    if (c !== null) soup(b, [x, y, z - half, x, y, z + half, x, y + h, z], c);
  });
  if (o.ridge !== undefined) b.box(x1 - x0 + va + vb + 0.06, 0.2, 0.26, o.ridge, { at: [(x0 + x1 + vb - va) / 2, y + h + (o.thick ?? 0.12) - 0.04, z], jitter: false });
}

/** Washing on a pole from p0 to p1. Always draws the same amount from `b.rand`, so later pieces do not shift. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, n: number, cols: number[] = [P.white, P.shikkuiAged, P.norenIndigo, P.pinkWash, P.totanBlue, P.cream]): void {
  return b.loose(() => {
    b.beam(p0, p1, 0.04, 0.04, P.reed, { jitter: false });
    const l = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
    const ux = (p1[0] - p0[0]) / l;
    const uz = (p1[2] - p0[2]) / l;
    const by = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.6) / (n + 0.2)) * l;
      const w = Math.min(0.75, (l / n) * 0.8) * b.range(0.65, 1);
      const h = b.range(0.5, 0.9);
      const c = b.pick(cols);
      const x = p0[0] + ux * t, y = p0[1], z = p0[2] + uz * t;
      const out = by.get(c) ?? [];
      by.set(c, out);
      quad(out, [x - (ux * w) / 2, y - h, z - (uz * w) / 2], [x + (ux * w) / 2, y - h, z + (uz * w) / 2], [x + (ux * w) / 2, y, z + (uz * w) / 2], [x - (ux * w) / 2, y, z - (uz * w) / 2]);
    }
    for (const [c, pos] of by) soup(b, pos, c);
  });
}

/** A bicycle about 1.8 m long, along local +X, its wheels eight-sided rims. About 110 triangles. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const q = { jitter: false as const };
      for (const x of [-0.55, 0.55]) b.cyl(0.33, 0.035, P.cladGrey, { at: [x, 0.33, -0.018], rot: [Math.PI / 2, 0, 0], segs: 7, ...q });
      b.beam([-0.55, 0.36, 0], [-0.08, 0.8, 0], 0.04, 0.04, color, q);
      b.beam([-0.08, 0.5, 0], [0.45, 0.82, 0], 0.05, 0.05, color, q);
      b.beam([0.42, 0.98, 0], [0.55, 0.33, 0], 0.04, 0.04, color, q);
      b.box(0.24, 0.06, 0.12, P.black, { at: [-0.12, 0.84, 0], ...q });
      b.box(0.06, 0.04, 0.5, P.steel, { at: [0.42, 0.98, 0], ...q });
      b.box(0.26, 0.2, 0.32, P.steel, { at: [0.72, 0.72, 0], ...q });
    });
  });
}

/** Tall grey bottles of propane against a wall, in a pair, at [x, y, z] each. */
export function gasBottles(b: Builder, list: Vec3[]): void {
  return b.loose(() => {
    for (const [x, y, z] of list) b.cyl(0.17, 1.15, P.sidingGrey, { at: [x, y, z], segs: 6, jitter: false });
  });
}

/** A large painted numeral on a wall, `h` high, as its strokes. */
export function numeral(b: Builder, n: number, h: number, color: number, at: Vec3, facing: Facing, push = 0.03): void {
  const w = h * 0.55;
  const t = h * 0.16;
  const seg: Record<string, Rect> = {
    a: [0, h - t, w, t], g: [0, h / 2 - t / 2, w, t], d: [0, 0, w, t],
    b: [w / 2 - t / 2, h / 2, t, h / 2], c: [w / 2 - t / 2, 0, t, h / 2],
    f: [-w / 2 + t / 2, h / 2, t, h / 2], e: [-w / 2 + t / 2, 0, t, h / 2],
  };
  const on = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'][n % 10];
  const rects = n === 1 ? ([[0, 0, t, h], [-t * 0.7, h - t * 1.5, t * 0.8, t * 0.8]] as Rect[]) : [...on].map((k) => seg[k]);
  wallRects(b, rects, color, at, facing, push);
}

/** Rows of vegetables: a dark bed with low ridges of leaf. */
export function vegetables(b: Builder, x0: number, x1: number, z0: number, z1: number, rows: number): void {
  return b.lasting(() => {
    patch(b, x0, x1, z0, z1, P.soil, 0.06);
    const list: BoxSpec[] = [];
    for (let i = 0; i < rows; i++) list.push([(x0 + x1) / 2, 0.04, z0 + ((i + 0.5) * (z1 - z0)) / rows, x1 - x0 - 0.4, 0.22, 0.3]);
    boxes(b, list.filter((_, i) => i % 2 === 0), P.leaf);
    boxes(b, list.filter((_, i) => i % 2 === 1), P.paddyGreen);
  });
}

/** A clipped hedge along X or Z between two points. */
export function hedge(b: Builder, x0: number, z0: number, x1: number, z1: number, h = 1.3, t = 0.6): void {
  return b.lasting(() => {
    b.box(Math.max(t, Math.abs(x1 - x0)), h, Math.max(t, Math.abs(z1 - z0)), P.hedge, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
  });
}
