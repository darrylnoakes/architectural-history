import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared parts of "Church and Convent". Four stages (martyr-basilica, crusader-cathedral, tomb-chapel,
 * rebuilt-church) are one building made again and again on one plot, on one set of numbers.
 *
 * +Z is west in the town, -Z east (the altar), so +X is south and -X north.
 *
 *   nave             between the lines x = -AX and +AX (columns, then piers)
 *   aisles           out to the inner faces of the side walls, x = -WI and +WI
 *   bays             BAY long, from the chord of the apses (z = ZC) to the west wall (z = ZW)
 *   middle apse      radius R1 about (0, ZA); side apses radius R2 about (-XS, ZA) and (XS, ZA)
 *   crypt            under the first bays of the nave, a stair on each side of it
 *   church of 1872   the first two bays of the nave and of the north aisle
 *
 * The plan follows the survey of St George at Lydda made for Clermont-Ganneau in 1873 to 1874 and
 * the inner measurements given by Pringle (47 by 24 m). Everything that survives a change is built
 * here from these numbers, with no random placing, and is a piece of its own.
 */

export type Pt = [number, number];

export const AX = 5.65;
export const WI = 12;
export const T = 1.6;
export const WO = WI + T;
export const ZC = -20.5;
export const BAY = 7.08;
export const PZ = [0, 1, 2, 3, 4, 5, 6].map((k) => ZC + k * BAY);
export const ZW = PZ[6];
export const ZA = -21.2;
export const R1 = 4.3;
export const R2 = 2.3;
export const XS = 8.9;
/** Springing of the middle and of the side half-domes. */
export const SP1 = 6.8;
export const SP2 = 4.6;
/** The floor. */
export const FL = 0.18;
/** Springing of the arcade and aisle vaults, their crown, and the aisle terrace. */
export const S1 = 4.6;
export const C1 = 7.9;
export const H1 = 8.6;
/** The same for the nave. */
export const S2 = 8.5;
export const C2 = 12.7;
export const H2 = 13.3;

export const STONE = P.melekeLimestone;
export const OLD = mix(P.melekeLimestone, P.fieldStone, 0.4);
export const DARK = 0x3a332b;
const SOUTH = Math.PI / 2;
const Q = { jitter: false as const };

// ------------------------------------------------------------------ triangles and outlines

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
  put(b: Builder, color: number, at: Vec3 = [0, 0, 0]): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.computeVertexNormals();
    b.add(g, color, { at, ...Q });
  }
}

/** Right half of an arch of half-width a and this rise, from the springing (a, 0) to the crown (0, rise). */
function half(a: number, rise: number, n: number): Pt[] {
  const R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a);
  return Array.from({ length: n + 1 }, (_, i) => [a - R + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)] as Pt);
}

/** An opening w wide and h high to the crown: up the left side, over, and down. `rise` defaults to a pointed arch; w / 2 makes it round. */
export function arch(x: number, y0: number, w: number, h: number, rise = w * 0.62, n = 4): Pt[] {
  const r = half(w / 2, rise, n), ys = y0 + h - rise;
  return [[x - w / 2, y0], ...r.map(([u, v]) => [x - u, ys + v] as Pt), ...r.slice(0, -1).reverse().map(([u, v]) => [x + u, ys + v] as Pt), [x + w / 2, y0]];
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
/** A level slab, its top at y; points are [x, z]. */
export function slab(b: Builder, pts: Pt[], y: number, t: number, color: number, holes: Pt[][] = []): void {
  const f = (l: Pt[]) => l.map(([x, z]) => [x, -z] as Pt);
  b.extrude(f(pts), t, color, { at: [0, y - t / 2, 0], rot: [-Math.PI / 2, 0, 0], holes: holes.map(f), ...Q });
}
/** Notch an opening that stands on the ground out of a wall from x0 to x1, y1 high. */
export function doorWall(x0: number, x1: number, y1: number, doors: Pt[][], y0 = 0): Pt[] {
  return [[x0, y0], ...doors.flat(), [x1, y0], [x1, y1], [x0, y1]];
}

/** A flat dark or lit pane filling an opening: far lighter than a panel. `facing` is the angle its face turns from +Z. */
export function pane(b: Builder, w: number, h: number, color: number, at: Vec3, facing = 0, round = false): void {
  const g = new THREE.ShapeGeometry(new THREE.Shape(arch(0, 0, w, h, round ? w / 2 : w * 0.62, 3).map(([x, y]) => new THREE.Vector2(x, y))));
  b.add(g, color, { at, rotY: facing, ...Q });
}
/** The half-round floor of an apse, up to the chord. */
export function apseFloor(b: Builder, which: 0 | 1 | -1, color: number): void {
  const r = which ? R2 : R1, x = which * XS;
  const pts: Pt[] = [[x + r, ZC], [x - r, ZC], [x - r, ZA]];
  for (let i = 1; i < 8; i++) pts.push([x - r * Math.cos((i * Math.PI) / 8), ZA - r * Math.sin((i * Math.PI) / 8)]);
  pts.push([x + r, ZA]);
  slab(b, pts, FL - 0.005, 0.18, color);
}

/** Coursed blocks on a face; `gaps` are openings the stones stop at. x is measured from the middle of the face. */
export function skin(b: Builder, w: number, h: number, at: Vec3, facing: number, color: number, o: { stones?: number; course?: number; seed?: number; gaps?: { x: number; sill: number; w: number; h: number; round?: boolean }[] } = {}): void {
  b.ashlar(w, h, 0, color, {
    at, facing, manner: 'block', course: o.course ?? 0.62, stones: o.stones ?? 60, seed: o.seed ?? 3, ...Q,
    openings: (o.gaps ?? [{ x: 0, sill: -5, w: 0.01, h: 0.01 }]).map((g) => ({ ...g, shape: g.round ? ('round' as const) : ('pointed' as const), through: true })),
  });
}

// ------------------------------------------------------------------ the crypt

/** The chamber (half-width, east and west end), its floor, and the stairs that flank it. */
export const CR = { x: 2.4, z0: -20, z1: -12.4, y: -2.3, sx0: 2.5, sx1: 3.6, top: -11.2, bottom: -14.8 };
export const STAIR_HOLES: Pt[][] = [1, -1].map((s) => [[s * CR.sx0, CR.top], [s * CR.sx1, CR.top], [s * CR.sx1, CR.bottom], [s * CR.sx0, CR.bottom]] as Pt[]);
export const CHAMBER_HOLE: Pt[] = [[-CR.x, CR.z1], [CR.x, CR.z1], [CR.x, CR.z0], [-CR.x, CR.z0]];

/** The crypt with one tomb: always the same in the four churches. It is dug 2.6 m deep under the paving of the nave. */
export function crypt(b: Builder, seen = b.cutaway): void {
  const { x, z0, z1, y, sx0, sx1, top, bottom } = CR, zd = -16.1, stone = tint(OLD, -0.05);
  if (seen) b.dig([[-5.5, -22], [5.5, -22], [5.5, -9.2], [-5.5, -9.2]], 2.65, { slope: 1.6, color: P.nariChalk });
  const W = new Tri(), F = new Tri(), S = new Tri(), hi = 0;
  F.quad([-x, y, z1], [x, y, z1], [x, y, z0], [-x, y, z0]);
  W.quad([-x, y, z0], [x, y, z0], [x, hi, z0], [-x, hi, z0]);
  W.quad([-x, y, z1], [x, y, z1], [x, hi, z1], [-x, hi, z1]);
  for (const s of [1, -1]) {
    // the side of the chamber, with the doorway from the foot of the stair
    for (const [a, c, lo] of [[z0, zd, y], [zd, bottom, -0.5], [bottom, z1, y]] as const) W.quad([s * x, lo, a], [s * x, lo, c], [s * x, hi, c], [s * x, hi, a]);
    // the stair well
    F.quad([s * x, y, zd], [s * sx1, y, zd], [s * sx1, y, bottom + 0.4], [s * x, y, bottom + 0.4]);
    W.quad([s * sx1, y - 0.1, zd], [s * sx1, y - 0.1, top], [s * sx1, hi, top], [s * sx1, hi, zd]);
    W.quad([s * x, y, zd], [s * sx1, y, zd], [s * sx1, hi, zd], [s * x, hi, zd]);
    W.quad([s * sx0, y - 0.1, bottom], [s * sx0, y - 0.1, top], [s * sx0, hi, top], [s * sx0, hi, bottom]);
    const n = 10, dz = (top - bottom) / n, dy = (FL - y) / n;
    for (let i = 0; i < n; i++) {
      const za = top - i * dz, zb = za - dz, ya = FL - (i + 1) * dy;
      S.quad([s * sx0, ya, za], [s * sx1, ya, za], [s * sx1, ya, zb], [s * sx0, ya, zb]);
      S.quad([s * sx0, ya + dy, za], [s * sx1, ya + dy, za], [s * sx1, ya, za], [s * sx0, ya, za]);
    }
  }
  W.put(b, stone);
  F.put(b, tint(stone, -0.05));
  S.put(b, tint(OLD, 0.03));
  b.box(1.15, 0.7, 2.3, P.marble, { at: [0, y, -17.6], ...Q });
  b.box(1.35, 0.2, 2.5, tint(P.marble, -0.04), { at: [0, y + 0.7, -17.6], ...Q });
  b.box(0.16, 0.2, 0.16, P.windowLit, { at: [0, y + 0.9, -18.5], ...Q });
}

/** The paving of the first bays, with the stairs' mouths, and over the chamber too unless `open`. */
export function eastFloor(b: Builder, z1: number, color: number, open: boolean): void {
  slab(b, [[-AX, z1], [AX, z1], [AX, ZA], [-AX, ZA]], FL, 0.2, color, [...STAIR_HOLES, CHAMBER_HOLE]);
  if (!open) slab(b, CHAMBER_HOLE, FL, 0.2, color);
}

// ------------------------------------------------------------------ apses

/** The inside of the middle apse: a half-round wall and half-dome, the one line all four churches share. */
export function apseInside(b: Builder, which: 0 | 1 | -1, color: number): void {
  const r = which ? R2 : R1, sp = which ? SP2 : SP1, x = which * XS, half2 = { start: Math.PI / 2, sweep: Math.PI, segs: which ? 8 : 12, ...Q };
  b.lathe([[r, 0], [r, sp]], color, { at: [x, 0, ZA], ...half2 });
  b.lathe(half(r, r, 5), tint(color, 0.02), { at: [x, sp, ZA], ...half2 });
  b.lathe([[r + 0.01, 0], [r - 0.12, 0.05], [r - 0.12, 0.22], [r + 0.01, 0.27]], tint(color, -0.05), { at: [x, sp - 0.16, ZA], ...half2 });
}

/** The Crusaders' apse outside: five flat faces and a low stone cap. */
export function apseOutside(b: Builder, which: 0 | 1 | -1, color: number): void {
  const R = which ? R2 + 1.25 : R1 + T, h = which ? 6.2 : 9, x = which * XS, o = { at: [x, 0, ZA] as Vec3, start: Math.PI / 2, sweep: Math.PI, segs: 5, ...Q };
  b.lathe([[R + 0.14, 0], [R + 0.14, 0.7], [R, 0.85], [R, h]], color, o);
  b.lathe([[R, h - 0.3], [R + 0.16, h - 0.22], [R + 0.16, h], [R * 0.84, h + R * 0.24], [R * 0.45, h + R * 0.42], [0, h + R * 0.48]], tint(color, -0.02), o);
  // a slit in the middle face
  const f = R * Math.cos(Math.PI / 10);
  pane(b, which ? 0.55 : 0.95, which ? 1.7 : 2.9, tint(color, 0.05), [x, which ? 2.1 : 3.1, ZA - f - 0.03], Math.PI);
  pane(b, which ? 0.3 : 0.55, which ? 1.4 : 2.5, P.windowDark, [x, which ? 2.22 : 3.25, ZA - f - 0.05], Math.PI);
}

/** The wall round the mouth of an apse, at the chord. Its top is where it still stands in the ruin. */
export function apseWall(b: Builder, which: 0 | 1 | -1, color: number, top?: Pt[]): void {
  const r = which ? R2 : R1, sp = which ? SP2 : SP1, zm = (ZC + ZA) / 2, d = ZC - ZA, x = which * XS;
  const x0 = which === 0 ? -AX : which > 0 ? AX : -WO, x1 = which === 0 ? AX : which > 0 ? WO : -AX, h = which ? H1 - 0.6 : 11.9;
  wallX(b, [...doorWall(x0, x1, h, [arch(x, 0, r * 2, sp + r, r, 6)]).slice(0, -2), ...(top ?? [[x1, h], [x0, h]] as Pt[])], zm, d, color);
}

// ------------------------------------------------------------------ piers, arcades and vaults

/** A clustered pier: a square core with a half-column on each face, that towards the nave rising to the high vault. */
export function pier(b: Builder, x: number, z: number, color: number, o: { top?: number; capital?: number } = {}): void {
  const nave = x < 0 ? 1 : -1, c = 0.62, r = 0.29, top = o.top ?? S2;
  b.box(1.9, 0.42, 1.9, tint(color, -0.03), { at: [x, FL, z], ...Q });
  b.box(c * 2, top - FL, c * 2, color, { at: [x, FL, z], ...Q });
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const y = dx === nave ? S2 : S1;
    if (y > top + 0.01) continue;
    b.lathe([[r * 1.4, 0], [r * 1.4, 0.16], [r, 0.3], [r, y - FL - 0.95], [r * 1.7, y - FL - 0.32]], tint(color, 0.03), { at: [x + dx * c, FL + 0.3, z + dz * c], start: Math.atan2(dx, dz) - Math.PI / 2, sweep: Math.PI, segs: 4, ...Q });
    b.box(r * 3.4, 0.24, r * 3.4, tint(color, 0.05), { at: [x + dx * c, y - 0.05, z + dz * c], ...Q });
  }
}

/** One arch of the arcade between nave and aisle, in bay k (0 is the easternmost): the wall over it stands to S2 + 0.2. */
export function arcadeBay(b: Builder, side: 1 | -1, k: number, color: number): void {
  const z0 = PZ[k], z1 = PZ[k + 1], w = BAY - 1.5, m = (z0 + z1) / 2, a = arch(m, S1, w, C1 - S1 - 0.25, C1 - S1 - 0.25, 6);
  wallZ(b, [[z0, S1], ...a, [z1, S1], [z1, S2 + 0.2], [z0, S2 + 0.2]], side * AX, 1.05, color);
  // the inner order of the arch
  const ring = arch(m, S1, w, C1 - S1 - 0.25, C1 - S1 - 0.25, 4), inner = arch(m, S1, w - 0.5, C1 - S1 - 0.55, C1 - S1 - 0.55, 4);
  wallZ(b, [...ring, ...inner.reverse()], side * AX, 0.62, tint(color, 0.03));
}

/** One groin vault, seen from below: half-sizes a (x) and c (z). */
export function groin(b: Builder, x: number, z: number, a: number, c: number, spring: number, crown: number, color: number, n = 5): void {
  const V = new Tri(), U = new Tri(), C = half(1, 1.15, n).map(([u, v]) => [u, v / 1.15] as Pt), y = (v: number) => spring + (crown - spring) * v;
  for (const [S, along] of [[V, true], [U, false]] as const) for (const m of [1, -1]) for (const s of [1, -1]) for (let q = 0; q < n; q++) {
    const [u0, v0] = C[q], [u1, v1] = C[q + 1];
    const at = (u: number, v: number, e: number): Vec3 => (along ? [x + s * u * a, y(v), z + m * e * c] : [x + m * e * a, y(v), z + s * u * c]);
    S.quad(at(u0, v0, u0), at(u0, v0, 1), at(u1, v1, 1), at(u1, v1, u1));
  }
  V.put(b, color);
  U.put(b, tint(color, -0.04));
}

/** The window of an aisle bay: its sill, width and height. */
export const WIN = { sill: 3.3, w: 0.95, h: 2.5 };

/** One bay of the outer wall of an aisle, with its window, its stones and the flat buttress at its west end. */
export function aisleBay(b: Builder, side: 1 | -1, k: number, color: number, o: { window?: boolean; buttress?: boolean; to?: number } = {}): void {
  const z0 = PZ[k], z1 = PZ[k + 1], m = (z0 + z1) / 2, win = o.window !== false, xo = side * WO, h = o.to ?? H1;
  wallZ(b, rect(z0, z1, 0, h), side * (WI + T / 2), T, tint(color, -0.05), win ? [arch(m, WIN.sill, WIN.w, WIN.h, WIN.w * 0.62, 3)] : []);
  skin(b, BAY, h, [xo, 0, m], side * SOUTH, color, { stones: 46, seed: k + 5, gaps: win ? [{ x: 0, sill: WIN.sill, w: WIN.w + 0.05, h: WIN.h + 0.05 }] : undefined });
  if (win) pane(b, WIN.w, WIN.h, P.windowDark, [side * (WI + 0.5), WIN.sill, m], side * SOUTH);
  if (o.buttress !== false) buttress(b, xo, z1 - (k === 5 ? 0.2 : 0), side, h - 0.9, color);
}
export function buttress(b: Builder, x: number, z: number, side: 1 | -1, h: number, color: number): void {
  b.box(0.5, h - 0.4, 1.3, color, { at: [x + side * 0.25, 0, z], ...Q });
  b.shed(0.5, 1.3, 0.55, tint(color, 0.03), { at: [x + side * 0.25, h - 0.4, z], high: side > 0 ? '-x' : '+x', ...Q });
}

// ------------------------------------------------------------------ small things

/** A plain equal-armed or Latin cross standing on `at`, facing +Z. */
export function cross(b: Builder, h: number, color: number, at: Vec3): void {
  const t = h * 0.12;
  b.box(t, h, t, color, { at, ...Q });
  b.box(h * 0.6, t, t * 0.96, color, { at: [at[0], at[1] + h * 0.6, at[2]], ...Q });
}
export function bell(b: Builder, r: number, at: Vec3): void {
  b.lathe([[r, 0], [r * 0.72, r * 0.35], [r * 0.6, r * 1.1], [r * 0.3, r * 1.45], [0, r * 1.5]], P.bronze, { at, segs: 8, ...Q });
}
/** A hanging glass lamp: one small light on a chain. */
export function lamp(b: Builder, at: Vec3, up: number): void {
  return b.loose(() => {
    b.cyl(0.14, 0.24, P.windowLit, { at, rTop: 0.2, segs: 6, ...Q });
    b.box(0.03, up, 0.03, P.iron, { at: [at[0], at[1] + 0.24, at[2]], ...Q });
  });
}
/** A plain stone altar. */
export function altar(b: Builder, x: number, z: number, w = 2, y = FL): void {
  b.box(w, 0.9, 0.9, tint(STONE, 0.02), { at: [x, y, z], ...Q });
  b.box(w + 0.3, 0.14, 1.1, P.marble, { at: [x, y + 0.9, z], ...Q });
}
