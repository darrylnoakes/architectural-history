import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the row lineage. The plot is 26 m along the street (X) by 16 m deep (Z); the
 * street is at +Z (z = +8). Rows of identical small dwellings are the subject here, and rows of
 * identical windows, porches and chimneys are what blow the triangle budget, so the repeated parts
 * are drawn as flat quads and merged boxes, one mesh per colour.
 */

export const PW = 26;
export const PD = 16;
export const HX = PW / 2;
export const HZ = PD / 2;
export const DEG = Math.PI / 180;

/** A low flat patch of ground (yard, path, paving), slightly raised to avoid z-fighting. */
export function patch(b: Builder, w: number, d: number, color: number, at: [number, number], y = 0.03): void {
  b.box(w, y, d, color, { at: [at[0], 0, at[1]], jitter: false });
}

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'matte' | 'glass' }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: false });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/**
 * The frame of a wall: the plane through `at` facing `facing`. Returns a function giving the world
 * point at `u` along the wall (to the right as you face it), height `y` and `n` out from the wall.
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
export function wallRects(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, mat?: 'matte' | 'glass'): void {
  const F = wallFrame(at, facing);
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, F(u - w / 2, y, push), F(u + w / 2, y, push), F(u + w / 2, y + h, push), F(u - w / 2, y + h, push));
  soup(b, out, color, { mat });
}

/** [u, y, w, h, out]: a block on a wall (sill, lintel, bracket, cornice), `out` deep. */
export type WallBox = [number, number, number, number, number];

/** Small blocks on a wall, one mesh, at most five faces each: thin ones go without the faces nobody can tell are missing. */
export function wallBoxes(b: Builder, list: WallBox[], color: number, at: Vec3, facing: Facing): void {
  const F = wallFrame(at, facing);
  const out: number[] = [];
  for (const [u, y, w, h, n] of list) {
    const u0 = u - w / 2;
    const u1 = u + w / 2;
    const y1 = y + h;
    quad(out, F(u0, y, n), F(u1, y, n), F(u1, y1, n), F(u0, y1, n)); // face
    quad(out, F(u0, y1, 0), F(u0, y1, n), F(u1, y1, n), F(u1, y1, 0)); // top
    if (n > 0.13) quad(out, F(u0, y, 0), F(u1, y, 0), F(u1, y, n), F(u0, y, n)); // underside
    if (n < 0.07) continue;
    quad(out, F(u0, y, 0), F(u0, y, n), F(u0, y1, n), F(u0, y1, 0)); // left end
    quad(out, F(u1, y, 0), F(u1, y1, 0), F(u1, y1, n), F(u1, y, n)); // right end
  }
  soup(b, out, color);
}

/** [x, y, z, w, h, d]: a box by its base centre, as `b.box` takes it. */
export type BoxSpec = [number, number, number, number, number, number];

/** Many plain boxes in one mesh (posts, rails, blocks, steps). The bottom face is left off. */
export function boxes(b: Builder, list: BoxSpec[], color: number): void {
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
  soup(b, out, color);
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
  /** A pair of shutters open beside each window, in this colour. */
  shutters?: number;
  /** A sash rail across the middle (a two-sash window), in the frame colour. */
  meeting?: boolean;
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
  const sh: number[] = [];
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
    } else if (o.meeting) {
      const yy = (iy0 + iy1) / 2;
      q(bar, iu0, yy - t, iu1, yy + t, push + 0.035);
    }
    if (o.shutters !== undefined) {
      for (const s of [-1, 1]) q(sh, u + s * (w / 2 + 0.04), y, u + s * (w / 2 + 0.04 + w / 2), y + h, push + 0.01);
    }
    if (o.sill !== undefined) sills.push([u, y - 0.08, w + 0.16, 0.08, 0.12]);
    if (o.head !== undefined) heads.push([u, y + h, w + 0.16, 0.16, 0.06]);
  }
  soup(b, fr, frame);
  soup(b, gl, glass, { mat: o.mat });
  if (bar.length) soup(b, bar, frame);
  if (sh.length) soup(b, sh, o.shutters!);
  if (sills.length) wallBoxes(b, sills, o.sill!, at, facing);
  if (heads.length) wallBoxes(b, heads, o.head!, at, facing);
}

/** Evenly spaced positions: n items centred in the span a..b (half a gap at each end). */
export function spaced(n: number, a: number, c: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(a + ((c - a) * (i + 0.5)) / n);
  return out;
}

/** A picket or paling fence from p0 to p1: pales as flat quads on two rails. */
export function paling(b: Builder, p0: [number, number], p1: [number, number], o: { h?: number; color?: number; gap?: number } = {}): void {
  const h = o.h ?? 1.0;
  const color = o.color ?? P.white;
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(len / (o.gap ?? 0.2)));
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    boxes(b, [[0, 0.25, -0.03, len, 0.07, 0.04], [0, h - 0.25, -0.03, len, 0.07, 0.04]], tint(color, -0.08));
    const out: number[] = [];
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (len * i) / n;
      quad(out, [x - 0.045, 0, 0], [x + 0.045, 0, 0], [x + 0.045, h, 0], [x - 0.045, h, 0]);
    }
    soup(b, out, color);
  });
}

/** A cast-iron hand pump on a stone slab with a trough, spout toward local +Z. */
export function pump(b: Builder, x: number, z: number, rotY = 0, slab: number = P.paving): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.box(1.1, 0.12, 1.0, slab, { jitter: false });
    b.cyl(0.12, 1.2, P.castIron, { at: [0, 0.12, -0.2], segs: 8 });
    b.cyl(0.16, 0.12, P.castIron, { at: [0, 1.32, -0.2], segs: 8 });
    b.beam([0, 1.05, -0.08], [0, 0.95, 0.22], 0.06, 0.06, P.castIron);
    b.beam([0, 1.4, -0.2], [0.05, 1.65, -0.72], 0.05, 0.05, P.castIron);
    b.box(0.75, 0.35, 0.4, tint(slab, -0.1), { at: [0, 0.12, 0.25] });
  });
}

/** A board privy (outhouse) with a shed roof, door toward local +Z. */
export function privy(b: Builder, x: number, z: number, rotY: number, wall: number, roof: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.box(1.1, 2.0, 1.2, wall);
    b.shed(1.3, 1.4, 0.3, roof, { at: [0, 2.0, 0], high: '-z' });
    b.panel(0.7, 1.75, tint(wall, -0.12), { at: [0, 0.05, 0.6], facing: '+z', depth: 0.03 });
    b.panel(0.14, 0.14, P.timberBlack, { at: [0, 1.85, 0.62], facing: '+z', depth: 0.02, shape: 'circle' });
  });
}

/** A washing line from p0 to p1 with `n` garments pegged on it. */
export function washing(b: Builder, p0: Vec3, p1: Vec3, n: number): void {
  b.beam(p0, p1, 0.02, 0.02, P.oakSilver, { jitter: false });
  const cols = [P.white, P.cream, P.doorBlue, P.pinkWash, P.limewash, P.cladRed, P.white, P.cladBlue];
  const yaw = Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / (n + 0.2);
    const x = p0[0] + (p1[0] - p0[0]) * t;
    const y = p0[1] + (p1[1] - p0[1]) * t;
    const z = p0[2] + (p1[2] - p0[2]) * t;
    const w = b.range(0.4, 0.75);
    const h = b.range(0.45, 0.8);
    b.box(w, h, 0.03, b.pick(cols), { at: [x, y - h, z], rotY: yaw });
  }
}

/** A clothes post with a T top, for drying yards. */
export function clothesPost(b: Builder, x: number, z: number, color: number = P.iron, h = 2.1): void {
  b.box(0.07, h, 0.07, color, { at: [x, 0, z] });
  b.box(0.9, 0.06, 0.06, color, { at: [x, h - 0.06, z] });
}

/**
 * The look of rubble stonework on a plain wall: a scatter of flat stones a shade lighter and darker
 * than the wall, drawn as two cheap meshes. The wall runs `len` along through `at`, from y0 to y1.
 */
export function rubble(b: Builder, at: Vec3, facing: Facing, len: number, y0: number, y1: number, color: number, density = 1.4): void {
  const n = Math.round(len * (y1 - y0) * density);
  const light: Rect[] = [];
  const dark: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const w = b.range(0.3, 0.6);
    const h = b.range(0.18, 0.3);
    const u = b.range(-len / 2 + w / 2 + 0.05, len / 2 - w / 2 - 0.05);
    const y = b.range(y0, y1 - h);
    (i % 2 ? light : dark).push([u, y, w, h]);
  }
  wallRects(b, light, tint(color, 0.05), at, facing, 0.012);
  wallRects(b, dark, tint(color, -0.06), at, facing, 0.012);
}
