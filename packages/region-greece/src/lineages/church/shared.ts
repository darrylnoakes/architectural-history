import * as THREE from 'three';
import { P, tint, type Builder, type CloisonneOpening, type Vec3 } from '@ah/kit';

/*
 * Shared parts of "Church". +Z is west in the town and -Z east (the altar), so +X is south and -X north.
 * Every church is opened on its south side. All pieces are placed without random shading, so that the
 * open and the closed form agree outside the cut.
 */

export type Pt = [number, number];
export const Q = { jitter: false as const };
export const SOUTH = Math.PI / 2;
export const DARK = 0x3a332b;
/** The floor of the small churches. */
export const FL = 0.2;

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  put(b: Builder, color: number, at: Vec3 = [0, 0, 0], rotY = 0): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.computeVertexNormals();
    b.add(g, color, { at, rotY, ...Q });
  }
}

/** The outline of an opening w wide and h high to the crown: up the left side, over, and down. rise = w / 2 is a round head. */
export function arch(x: number, y0: number, w: number, h: number, rise = w / 2, n = 4): Pt[] {
  const a = w / 2, R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a), ys = y0 + h - rise;
  const r = Array.from({ length: n + 1 }, (_, i) => [a - R + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)] as Pt);
  return [[x - a, y0], ...r.map(([u, v]) => [x - u, ys + v] as Pt), ...r.slice(0, -1).reverse().map(([u, v]) => [x + u, ys + v] as Pt), [x + a, y0]];
}
export const rect = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** A wall across the church (facing +Z), its middle at z; points are [x, y]. */
export function wallX(b: Builder, pts: Pt[], z: number, t: number, color: number, holes: Pt[][] = []): void {
  b.extrude(pts, t, color, { at: [0, 0, z], holes, ...Q });
}
/** A wall along the church, its middle at x; points are [z, y]. */
export function wallZ(b: Builder, pts: Pt[], x: number, t: number, color: number, holes: Pt[][] = []): void {
  const f = (l: Pt[]) => l.map(([z, y]) => [-z, y] as Pt);
  b.extrude(f(pts), t, color, { at: [x, 0, 0], rotY: SOUTH, holes: holes.map(f), ...Q });
}
/** Notch openings that stand on the ground out of a wall from x0 to x1, y1 high. */
export function doorWall(x0: number, x1: number, y1: number, doors: Pt[][], y0 = 0): Pt[] {
  return [[x0, y0], ...doors.flat(), [x1, y0], [x1, y1], [x0, y1]];
}

/** A flat pane filling an opening. `facing` is the angle its face turns from +Z. */
export function pane(b: Builder, w: number, h: number, color: number, at: Vec3, facing = 0, rise = w / 2): void {
  const pts = rise > 0 ? arch(0, 0, w, h, rise, 3) : rect(-w / 2, w / 2, 0, h);
  b.add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), color, { at, rotY: facing, ...Q });
}

/** One slope of a tiled roof with its rows of cover tiles. axis 'x': it falls along x, from (u0, y0) at the eave to (u1, y1), between v0 and v1 in z. axis 'z': the other way about. */
export function pitch(b: Builder, axis: 'x' | 'z', u0: number, y0: number, u1: number, y1: number, v0: number, v1: number, color: number, step = 0.54): void {
  const t = 0.14, line: Pt[] = [[u0, y0], [u1, y1], [u1, y1 + t], [u0, y0 + t]];
  if (axis === 'x') wallX(b, line, (v0 + v1) / 2, Math.abs(v1 - v0), color);
  else wallZ(b, line, (v0 + v1) / 2, Math.abs(v1 - v0), color);
  const T = new Tri(), n = Math.max(1, Math.round((v1 - v0 - 0.16) / step)), k = Math.min(0.1, step * 0.18), h = Math.min(0.12, step * 0.17);
  const p = (u: number, y: number, v: number): Vec3 => (axis === 'x' ? [u, y, v] : [v, y, u]);
  for (let i = 0; i <= n; i++) {
    const v = v0 + 0.08 + ((v1 - v0 - 0.16) * i) / n;
    for (const s of [-k, k]) T.quad(p(u0, y0 + t, v + s), p(u1, y1 + t, v + s), p(u1, y1 + t + h, v), p(u0, y0 + t + h, v));
  }
  T.put(b, tint(color, -0.03));
}

/** A light column of one piece: base, shaft and spreading capital. */
export function shaft(b: Builder, r: number, h: number, color: number, at: Vec3, segs = 6): void {
  b.lathe([[r * 1.5, 0], [r * 1.1, r * 0.7], [r * 0.92, h - r * 2], [r * 1.65, h - r * 0.4], [r * 1.65, h]], color, { at, segs, ...Q });
}

/** A plain cross facing +Z. */
export function cross(b: Builder, h: number, color: number, at: Vec3): void {
  const t = Math.max(0.05, h * 0.11);
  b.box(t, h, t, color, { at, ...Q });
  b.box(h * 0.6, t, t * 0.96, color, { at: [at[0], at[1] + h * 0.6, at[2]], ...Q });
}
export function bell(b: Builder, r: number, at: Vec3): void {
  b.lathe([[r, 0], [r * 0.72, r * 0.35], [r * 0.6, r * 1.1], [r * 0.3, r * 1.45], [0, r * 1.5]], P.bronze, { at, segs: 8, ...Q });
}
/** A hanging oil lamp: one small light on a chain. */
export function lamp(b: Builder, at: Vec3, up: number): void {
  return b.loose(() => {
    b.cyl(0.08, 0.16, P.windowLit, { at, rTop: 0.13, segs: 6, ...Q });
    b.box(0.025, up, 0.025, P.iron, { at: [at[0], at[1] + 0.16, at[2]], ...Q });
  });
}
/** The holy table: a slab on a block or on small columns. */
export function altar(b: Builder, x: number, z: number, w: number, y: number, legs = false): void {
  if (legs) for (const [i, k] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box(0.14, 0.9, 0.14, tint(P.marble, -0.05), { at: [x + i * (w / 2 - 0.16), y, z + k * 0.32], ...Q });
  else b.box(w * 0.8, 0.9, 0.7, tint(P.marble, -0.05), { at: [x, y, z], ...Q });
  b.box(w, 0.12, 0.95, P.marble, { at: [x, y + 0.9, z], ...Q });
}

/** Painted walls as fields of colour in red frames: `facing` as for a pane, `rows` upward from `at`. No picture is drawn. */
export function frescoes(b: Builder, w: number, h: number, at: Vec3, facing: number, n: number, rows = 1, seed = 0): void {
  const frame = new Tri(), z = 0.012, cols = [P.frescoOchre, P.egyptianBlue, tint(P.frescoRed, -0.04), tint(P.frescoOchre, 0.08)], bag = cols.map(() => new Tri()), q = (T: Tri, x0: number, x1: number, y0: number, y1: number, k: number) => T.quad([x0, y0, k], [x1, y0, k], [x1, y1, k], [x0, y1, k]);
  q(frame, -w / 2, w / 2, 0, h, z);
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) q(bag[(i * 3 + r * 2 + seed) % 4], -w / 2 + (w * i) / n + 0.06, -w / 2 + (w * (i + 1)) / n - 0.06, (h * r) / rows + 0.06, (h * (r + 1)) / rows - 0.06, z * 2);
  frame.put(b, tint(P.frescoRed, -0.12), at, facing);
  bag.forEach((T, i) => T.put(b, tint(cols[i], -0.03), at, facing));
}

/** A paving of two colours of slab. */
export function paving(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, cell: number, c0: number, c1: number): void {
  const A = new Tri(), B = new Tri(), nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell)), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
  A.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if ((i + k) % 2) { const x = x0 + i * dx, z = z0 + k * dz; B.quad([x, y + 0.012, z], [x + dx, y + 0.012, z], [x + dx, y + 0.012, z + dz], [x, y + 0.012, z + dz]); }
  A.put(b, c0);
  B.put(b, c1);
}

/** The board struck instead of a bell. */
export function semantron(b: Builder, at: Vec3, up: number, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.5, 0.16, 0.05, tint(P.oak, 0.04), { at: [0, 0, 0], ...Q });
      for (const s of [1, -1]) b.box(0.025, up, 0.025, P.oakSilver, { at: [s * 0.45, 0.16, 0], ...Q });
    });
  });
}

// ------------------------------------------------------------------ the small domed church on four columns

export type Face = (b: Builder, w: number, h: number, at: Vec3, facing: number, o: { openings?: CloisonneOpening[]; low?: boolean; upper?: boolean; gable?: number; seed: number; stones: number }) => void;

export interface DomedOpts {
  /** Half-width of the walls; east wall, west wall of the middle room, west front (all outer faces). */
  X: number; z0: number; zn: number; z1: number;
  /** Middle of the dome; half the distance between columns; radius and height of the drum. */
  zc: number; a: number; r: number; dh: number;
  /** Heights: corner roofs, cross arms, their gables. */
  hL: number; hA: number; g: number;
  /** Radii of the middle and side apses, and the height of the apses. */
  R: [number, number]; hR: number;
  steps: number; stepColor: number;
  face: Face;
  /** Inside of the walls. */
  inner: number; paint: boolean;
  /** The plain outer faces of the arms and the foot of the drum. */
  outer: number;
  column: (x: number, z: number, h: number, i: number) => void;
  door: { w: number; h: number; color: number; frame: number };
  /** Two-light or three-light windows of the arms. */
  lights: 1 | 2 | 3;
  apseWindow: (at: Vec3, facing: number, w: number, main: boolean) => void;
  drum: () => void;
}

/** Foot of the drum. */
export const drumFoot = (o: { hA: number; g: number }) => o.hA + o.g + 0.1;

/**
 * A cross-in-square church on four free columns, with a porch room (narthex) at the west and three apses.
 * In the cutaway the south side is lowered and its roofs lifted off: the four columns, the arches and the
 * dome over them stay.
 */
export function domed(b: Builder, o: DomedOpts): void {
  const { X, z0, zn, z1, zc, a, hL, hA, g } = o, T = 0.65, cut = b.cutaway, S = 3.1, A = a + 0.35, tile = P.coppi;
  const L = z1 - z0, zm = (z0 + z1) / 2, low = 0.95 + FL;
  // ---- the steps it stands on, and the floor
  for (let i = 0; i < o.steps; i++) { const e = 0.32 * (o.steps - i), h = FL / o.steps; b.box(X * 2 + e * 2, h * (i + 1), L + e * 2, tint(o.stepColor, -0.02 * (o.steps - i)), { at: [0, 0, zm], ...Q }); }
  if (cut) {
    b.box((X - T) * 2, 0.02, L - T * 2, tint(P.porosStone, -0.02), { at: [0, FL, zm], ...Q });
    paving(b, -a + 0.35, a - 0.35, zc - a + 0.35, zc + a - 0.35, FL + 0.03, 0.62, P.marble, P.marbleRed);
  }
  // ---- outer walls: north, south (low when open), east, west
  const winS = { sill: 1.7, w: 0.42, h: 1.15 };
  const side = (s: 1 | -1) => {
    const open = cut && s > 0, f = s * SOUTH, u = (z: number) => s * (zm - z);
    o.face(b, L, open ? low - FL : hL - FL, [s * (X - T / 2), FL, zm], f, { seed: 3 + s, stones: 84, low: open, openings: open ? [] : [{ x: u((z0 + zc - a) / 2), ...winS }, { x: u((zc + a + zn) / 2), ...winS }, { x: u(zc), sill: 1.5, w: o.lights > 1 ? 1.15 : 0.55, h: 1.5, lights: o.lights }] });
    if (!open) o.face(b, A * 2, hA - hL, [s * (X - T / 2), hL, zc], f, { seed: 7 + s, stones: 36, upper: true, gable: g, openings: [{ x: 0, sill: 0.35, w: 0.95, h: 1.25, lights: o.lights }] });
  };
  side(1); side(-1);
  o.face(b, X * 2 - T * 2, hL - FL, [0, FL, z0 + T / 2], Math.PI, { seed: 11, stones: 40, openings: [{ x: 0, sill: 0, w: o.R[0] * 1.6, h: 3.1, color: null, through: true }] });
  o.face(b, A * 2, hA - hL, [0, hL, z0 + T / 2], Math.PI, { seed: 12, stones: 36, upper: true, gable: g, openings: [{ x: 0, sill: 0.6, w: 0.45, h: 0.9 }] });
  o.face(b, A * 2, hA - hL, [0, hL, zn - T / 2], 0, { seed: 13, stones: 40, upper: true, gable: g, openings: [{ x: 0, sill: 1.12, w: 0.95, h: 0.95, lights: o.lights }] });
  // the west front in three widths, so that the southern one can be lowered
  const wf = X - T, wB = wf - A;
  o.face(b, wB, hL - FL, [-(A + wB / 2), FL, z1 - T / 2], 0, { seed: 14, stones: 28, openings: [{ x: 0, ...winS }] });
  o.face(b, A * 2, hL - FL, [0, FL, z1 - T / 2], 0, { seed: 15, stones: 28, openings: [{ x: 0, sill: 0, w: o.door.w, h: o.door.h, color: o.door.color }] });
  o.face(b, wB, cut ? low - FL : hL - FL, [A + wB / 2, FL, z1 - T / 2], 0, { seed: 16, stones: 34, low: cut, openings: cut ? [] : [{ x: 0, ...winS }] });
  // marble round the door
  const df = o.door.frame, dw = o.door.w / 2 + 0.13;
  for (const s of [1, -1]) b.box(0.24, o.door.h - o.door.w / 2 + 0.05, 0.16, df, { at: [s * dw, FL, z1 + 0.02], ...Q });
  b.box(o.door.w + 0.75, 0.24, 0.22, tint(df, 0.03), { at: [0, FL + o.door.h - o.door.w / 2 + 0.05, z1 + 0.03], ...Q });
  // ---- apses: three flat faces each
  const apse = (x: number, R: number, h: number) => {
    const H = R * 0.866, v: Pt[] = [[-R, 0], [-R / 2, -H], [R / 2, -H], [R, 0]], C = new Tri(), e = 1.12;
    for (let i = 0; i < 3; i++) {
      const [x0, y0] = v[i], [x1, y1] = v[i + 1], ang = Math.PI + (1 - i) * (Math.PI / 3);
      o.face(b, R, h - FL, [x + (x0 + x1) / 2, FL, z0 + (y0 + y1) / 2], ang, { seed: 20 + i, stones: R > 1 ? 24 : 12 });
      C.tri([x + x0 * e, h, z0 + y0 * e], [x + x1 * e, h, z0 + y1 * e], [x, h + R * 0.55, z0]);
      C.quad([x + x0 * e, h, z0 + y0 * e], [x + x1 * e, h, z0 + y1 * e], [x + x1 * e, h - 0.12, z0 + y1 * e], [x + x0 * e, h - 0.12, z0 + y0 * e]);
    }
    C.put(b, tile);
    o.apseWindow([x, 0, z0 - H], Math.PI, R, R > 1);
  };
  const xs = (A + X - T) / 2 + 0.05;
  apse(0, o.R[0], o.hR);
  for (const s of [1, -1]) apse(s * xs, o.R[1], o.hR - 0.7);
  // ---- arcades on the four columns
  const iz0 = z0 + T, izn = zn - T, half = 0.27, W = o.inner;
  const bay = (p: number, q: number) => arch((p + q) / 2, S, q - p - 0.1, Math.min((q - p) / 2, 1.15), Math.min((q - p) / 2 - 0.05, 1.1), 4);
  const big = arch(zc, S, a * 2 - half * 2, a + 0.65 - half, a - half, 6);
  if (cut) for (const s of [1, -1]) wallZ(b, [[iz0, S], ...bay(iz0, zc - a - half), ...big, ...bay(zc + a + half, izn), [izn, S], [izn, hA], [iz0, hA]], s * a, half * 2, W);
  // the stone face of the arm above the corner roofs, on each side of the crossing
  for (const s of [1, -1]) if (!(cut && s > 0)) for (const [p, q] of [[iz0, zc - a - half], [zc + a + half, izn]]) wallZ(b, rect(p, q, hL, hA), s * (a + half), 0.06, o.outer);
  for (const k of [1, -1]) {
    const z = zc + k * a;
    if (cut) wallX(b, [[-a, S], ...arch(0, S, a * 2 - half * 2, a + 0.65 - half, a - half, 6), [a, S], [a, hA], [-a, hA]], z, half * 2 - 0.03, W);
    for (const s of [1, -1]) if (!(cut && s > 0)) {
      const p = arch(s * (a + half + X - T) / 2, S, X - T - a - half - 0.1, 0.72, 0.6, 4);
      const x0 = s > 0 ? a + half : -X + T, x1 = s > 0 ? X - T : -a - half;
      if (cut) wallX(b, [[x0, S], ...p, [x1, S], [x1, hL], [x0, hL]], z, half * 2 - 0.02, W);
      wallX(b, rect(x0, x1, hL, hA), z, half * 2 - 0.02, o.outer);
    }
    if (cut) for (const s of [1, -1]) o.column(s * a, z, S - FL, k + s);
  }
  // the wall between porch and nave, with its door; the walls between the altar rooms
  wallX(b, [...doorWall(-X + T, A, hL, [arch(0, FL, 1.25, 2.5)], FL)], zn - T / 2, T - 0.05, W);
  if (!cut) wallX(b, rect(A, X - T, FL, hL), zn - T / 2, T - 0.05, W);
  // ---- roofs
  const e = 0.28, up = 0.95;
  for (const s of [1, -1]) if (!(cut && s > 0)) {
    pitch(b, 'x', s * (X + e), hL, s * (a + half - 0.02), hL + up, z0 - 0.15, zn, tile);
    pitch(b, 'z', zc + A + e, hA - 0.12, zc, hA + g, s > 0 ? A - 0.2 : -X - 0.2, s > 0 ? X + 0.2 : -A + 0.2, tile);
    pitch(b, 'z', zc - A - e, hA - 0.12, zc, hA + g, s > 0 ? A - 0.2 : -X - 0.2, s > 0 ? X + 0.2 : -A + 0.2, tile);
  }
  for (const s of [1, -1]) for (const [p, q] of [[z0 - 0.2, zc - A + 0.1], [zc + A - 0.1, zn + 0.2]]) pitch(b, 'x', s * (A + e), hA - 0.12, 0, hA + g, p, q, tile);
  pitch(b, 'z', z1 + e, hL, zn - 0.05, hL + up, -X - 0.2, cut ? A : X + 0.2, tile);
  // ---- the square foot of the drum, and the dome
  b.box(A * 2, g + 0.2, A * 2, o.outer, { at: [0, hA - 0.1, zc], ...Q });
  o.drum();
  // ---- inside
  if (cut) {
    if (o.paint) {
      frescoes(b, zn - z0 - T * 2 - 0.2, 1.9, [-X + T + 0.01, FL + 1, (z0 + zn) / 2], SOUTH, 8, 1);
      for (const s of [1, -1]) frescoes(b, (a - half) * 0.9, hA - S - 0.35, [s * a * 0.62, S + 0.25, zc + a + half], 0, 1, 1, s + 1);
      frescoes(b, a - 0.1, 1.7, [-(A + 0.65), FL + 1, zn - T + 0.01], Math.PI, 2, 1, 2);
    }
    // the screen before the altar: posts, slabs and a beam, the pictures left as fields of colour
    const zs = zc - a, sw = a * 2 - 0.7;
    for (const t of [-0.5, -0.18, 0.18, 0.5]) b.box(0.12, 2, 0.12, P.marble, { at: [t * sw, FL, zs], ...Q });
    for (const s of [1, -1]) { b.box(sw * 0.3, 0.9, 0.1, tint(P.marble, -0.05), { at: [s * sw * 0.34, FL, zs], ...Q }); }
    b.box(sw + 0.2, 0.18, 0.18, tint(P.marble, 0.02), { at: [0, FL + 2, zs], ...Q });
    altar(b, 0, z0 + T + 0.25, 1.1, FL);
    lamp(b, [0, 3.2, zc], hA - 3.3);
  }
}
