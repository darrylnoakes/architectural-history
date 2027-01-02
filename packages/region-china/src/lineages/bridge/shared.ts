import * as THREE from 'three';
import { P, tint, mix, type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for the Canal Bridge. Geometry rules (from the brief): the street runs along Z
 * through the origin; the canal runs along X between z = -8 and z = +8. Banks are at y = 0, the
 * water at y = -1.2 and the bed at about y = -2.4. Decks meet the street (y = 0) at z = ±18.
 * The faces of a bridge (its arches, its couplets) therefore look along ±X, up and down the canal.
 */
export const BANK = 8;
export const END = 18;
export const WATER = -1.2;
export const BED = -2.4;
/** Foundations go a little below the bed so nothing shows a gap. */
export const FOOT = BED - 0.15;

export type ZY = [number, number];

/** n + 1 evenly spaced values from a to b. */
export function steps(n: number, a: number, b: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  return out;
}

/** Height of a walkable parabolic hump, `crown` at z = 0 and 0 at z = ±half. */
export function hump(crown: number, half = END): (z: number) => number {
  return (z) => crown * (1 - (z / half) * (z / half));
}

/** Slope angle to pass as rot[0] so a box laid at z follows the curve f. */
export function tilt(f: (z: number) => number, z: number): number {
  const e = 0.05;
  return -Math.atan((f(z + e) - f(z - e)) / (2 * e));
}

/**
 * Extrude a profile drawn in the bridge elevation (Z along the street, Y up) across the canal
 * direction: the solid is `width` thick along X, centred on `x`.
 */
export function side(b: Builder, pts: ZY[], width: number, color: number, x = 0, o?: { holes?: ZY[][]; jitter?: boolean; glow?: boolean }): void {
  b.extrude(
    pts.map(([z, y]) => [-z, y] as [number, number]),
    width,
    color,
    { at: [x, 0, 0], rotY: Math.PI / 2, holes: o?.holes?.map((h) => h.map(([z, y]) => [-z, y] as [number, number])), jitter: o?.jitter, glow: o?.glow },
  );
}

/** A band between two curves lo(z) and hi(z) from z0 to z1, extruded `width` along X at `x`. */
export function band(
  b: Builder,
  x: number,
  width: number,
  z0: number,
  z1: number,
  lo: (z: number) => number,
  hi: (z: number) => number,
  color: number,
  n = 12,
  o?: { jitter?: boolean; glow?: boolean },
): void {
  const zs = steps(n, z0, z1);
  const pts: ZY[] = [...zs.map((z) => [z, hi(z)] as ZY), ...zs.reverse().map((z) => [z, lo(z)] as ZY)];
  side(b, pts, width, color, x, o);
}

/** Add a triangle soup (a flat [x, y, z, ...] list) as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter ?? false, glow: o?.glow });
}

/** Append an axis-aligned box (x0..x1, y0..y1, z0..z1) to a soup; `bottom` false skips its underside. */
export function boxSoup(out: number[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
  const q = (a: number[], b2: number[], c: number[], d: number[]) => out.push(...a, ...b2, ...c, ...a, ...c, ...d);
  q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
  q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  if (bottom) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
}

// ------------------------------------------------------------------ stepped roadways

/**
 * A stepped roadway: a level top `t` either side of the crown at height H, then n steps of rise r
 * and tread T down to the street at z = ±E. The last tread is at street level.
 */
export interface Stair {
  H: number;
  t: number;
  n: number;
  r: number;
  T: number;
  E: number;
}

export function stair(H: number, t: number, rise = 0.15, E = END): Stair {
  const n = Math.max(1, Math.round(H / rise));
  return { H, t, n, r: H / n, T: (E - t) / n, E };
}

/** Height of the tread at z. */
export function stairY(s: Stair, z: number): number {
  const a = Math.abs(z);
  if (a <= s.t) return s.H;
  const i = Math.min(s.n, Math.ceil((a - s.t) / s.T - 1e-9));
  return s.H - i * s.r;
}

/** The line through the nosings of the steps (what a parapet follows). */
export function stairLine(s: Stair, z: number): number {
  const a = Math.abs(z);
  if (a <= s.t) return s.H;
  return Math.max(0, s.H - (s.r * (a - s.t)) / s.T);
}

/** The stepped top of the roadway as an outline from z = -E to +E. */
export function stairPts(s: Stair): ZY[] {
  const pts: ZY[] = [];
  for (let i = s.n; i >= 1; i--) {
    const y = s.H - i * s.r;
    pts.push([-(s.t + i * s.T), y], [-(s.t + (i - 1) * s.T), y]);
  }
  pts.push([-s.t, s.H], [s.t, s.H]);
  for (let i = 1; i <= s.n; i++) {
    const y = s.H - i * s.r;
    pts.push([s.t + (i - 1) * s.T, y], [s.t + i * s.T, y]);
  }
  return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4);
}

/** One walkable deck per step (and one for the level top), `w` wide. */
export function stairDecks(b: Builder, s: Stair, w: number): void {
  b.deck(w, 2 * s.t + 0.02, s.H);
  for (let i = 1; i < s.n; i++) {
    const zc = s.t + (i - 0.5) * s.T;
    for (const k of [-1, 1]) b.deck(w, s.T + 0.02, s.H - i * s.r, { at: [0, 0, k * zc] });
  }
}

/** Light nosing lines on the steps: a thin pale strip along the front edge of each tread. */
export function nosings(b: Builder, s: Stair, w: number, color: number): void {
  const out: number[] = [];
  for (let i = 1; i < s.n; i++) {
    const y = s.H - i * s.r;
    for (const k of [-1, 1]) {
      const z = k * (s.t + (i - 1) * s.T);
      const z0 = k > 0 ? z : z - 0.12;
      boxSoup(out, -w / 2, w / 2, y - 0.03, y + 0.012, z0, z0 + 0.12);
    }
  }
  soup(b, out, color);
}

// ------------------------------------------------------------------ arches

/** round = semicircle; segmental = an arc of one circle meeting the abutment at an angle. */
export interface Opening {
  z0: number;
  z1: number;
  spring: number;
  rise: number;
  kind: 'round' | 'segmental';
}

/** Intrados of an arch from (z0, spring) over the top to (z1, spring), n + 1 points. */
export function archCurve(op: Opening, n = 12): ZY[] {
  const { z0, z1, spring, rise, kind } = op;
  const a = (z1 - z0) / 2;
  const cz = (z0 + z1) / 2;
  const r = kind === 'round' ? a : rise;
  const R = (a * a + r * r) / (2 * r);
  const cy = spring + r - R;
  // half the angle the arch subtends at its centre (robust when the centre is on the springing line)
  const phi = Math.atan2(a, Math.max(0, R - r));
  const t0 = Math.PI / 2 + phi;
  const t1 = Math.PI / 2 - phi;
  const out: ZY[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    out.push([cz + R * Math.cos(t), cy + R * Math.sin(t)]);
  }
  return out;
}

/** Height of an arch's intrados at z. */
export function archY(op: Opening, z: number): number {
  const c = archCurve(op, 48);
  if (z <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) {
    if (z <= c[i][0]) {
      const [za, ya] = c[i - 1];
      const [zb, yb] = c[i];
      return ya + ((yb - ya) * (z - za)) / Math.max(1e-6, zb - za);
    }
  }
  return c[c.length - 1][1];
}

/** Offset a curve outward by `d` (along the local normal). */
export function offsetCurve(c: ZY[], d: number): ZY[] {
  return c.map((p, i) => {
    const a = c[Math.max(0, i - 1)];
    const q = c[Math.min(c.length - 1, i + 1)];
    const tz = q[0] - a[0];
    const ty = q[1] - a[1];
    const l = Math.hypot(tz, ty) || 1;
    return [p[0] - (ty / l) * d, p[1] + (tz / l) * d] as ZY;
  });
}

/** The ring of an arch on one face: `blocks` voussoirs of alternating tone, `d` deep, `width` thick at x. */
export function voussoirs(b: Builder, op: Opening, o: { d: number; width: number; x: number; color: number; blocks?: number; key?: number }): void {
  const n = o.blocks ?? 11;
  const c = archCurve(op, n * 2);
  const out = offsetCurve(c, o.d);
  for (let i = 0; i < n; i++) {
    const k = i * 2;
    const isKey = o.key !== undefined && i === Math.floor(n / 2);
    const pts: ZY[] = [c[k], c[k + 1], c[k + 2], out[k + 2], out[k + 1], out[k]];
    side(b, pts, o.width, isKey ? (o.key as number) : tint(o.color, i % 2 ? 0.025 : -0.02), o.x, { jitter: false });
  }
}

/**
 * The outline of a masonry bridge body: its top is `top` (points from za to zb in increasing z), its
 * underside sits on the banks (at `base`) beyond ±BANK, goes down to the foundations between, and
 * rises over each arched opening.
 */
export function bodyOutline(o: { top: ZY[]; openings: Opening[]; base?: number; foot?: number; bank?: number }): ZY[] {
  const base = o.base ?? -0.35;
  const foot = o.foot ?? FOOT;
  const bank = o.bank ?? BANK;
  const za = o.top[0][0];
  const zb = o.top[o.top.length - 1][0];
  const bottom = (z: number): number => {
    if (Math.abs(z) >= bank) return base;
    for (const op of o.openings) if (z > op.z0 && z < op.z1) return archY(op, z);
    return foot;
  };
  const pts: ZY[] = [...o.top];
  const brk = new Set<number>([za, zb, -bank, bank]);
  for (const op of o.openings) for (const [z] of archCurve(op, 24)) brk.add(z);
  const zs = [...brk].filter((z) => z >= za - 1e-6 && z <= zb + 1e-6).sort((p, q) => q - p);
  const e = 1e-4;
  for (const z of zs) {
    const right = z >= zb - 1e-6 ? null : bottom(z + e);
    const left = z <= za + 1e-6 ? null : bottom(z - e);
    if (right !== null) pts.push([z, right]);
    if (left !== null && (right === null || Math.abs(left - right) > 1e-3)) pts.push([z, left]);
  }
  if (zs[0] >= zb - 1e-6) pts.splice(o.top.length, 0, [zb, bottom(zb - e)]);
  return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4);
}

// ------------------------------------------------------------------ the canal

/** The stone used for the canal walls from the Song on (repaired in every age, so a mixed grey). */
export const CANAL_STONE = mix(P.qingLimestone, P.jinshanGranite, 0.4);

/**
 * The stone-faced canal sides, built from the Song on and kept ever after: a wall of squared stone
 * on each bank from the bed to the bank top, a coping, and on the south bank a flight of steps down
 * to the water (a hebu) where people wash and boats tie up. Built the same in every stage that has
 * it, so it stays put when the bridge above it changes.
 */
export function canalWalls(b: Builder): void {
  const stone = CANAL_STONE;
  const cope = tint(stone, 0.07);
  for (const s of [-1, 1]) {
    b.box(16, -FOOT, 0.6, stone, { at: [0, FOOT, s * (BANK + 0.25)], jitter: false });
    b.box(16, 0.16, 0.8, cope, { at: [0, -0.12, s * (BANK + 0.32)], jitter: false });
    // courses of the facing, and the tide line of weed and silt just above the water
    const lines: number[] = [];
    const zf = s * (BANK - 0.05);
    for (const y of [-0.42, -0.84]) boxSoup(lines, -8, 8, y - 0.025, y + 0.025, Math.min(zf, zf - s * 0.02), Math.max(zf, zf - s * 0.02));
    soup(b, lines, tint(stone, -0.14));
    b.box(16, 0.32, 0.03, mix(stone, P.leafDark, 0.45), { at: [0, WATER - 0.05, s * (BANK - 0.06)], jitter: false });
  }
  // the hebu: steps down to the water along the south wall, at the west end of the plot
  const n = 7;
  const r = 1.3 / n;
  const run = 0.34;
  const x0 = -7.9;
  const prof: [number, number][] = [[x0, FOOT]];
  for (let i = 0; i < n; i++) prof.push([x0 + i * run, -(i + 1) * r], [x0 + (i + 1) * run, -(i + 1) * r]);
  prof.push([x0 + n * run, FOOT]);
  b.extrude(prof, 0.9, tint(stone, 0.04), { at: [0, 0, BANK - 0.05 - 0.45], jitter: false });
}

/** Earth banks of the early canal: clumps of reeds along the water's edge. */
export function reeds(b: Builder, x: number, z: number, n = 5): void {
  return b.lasting(() => {
    for (let k = 0; k < n; k++) {
      b.cone(0.05, b.range(0.9, 1.5), tint(P.reed, b.range(-0.08, 0.02)), { at: [x + b.range(-0.5, 0.5), 0, z + b.range(-0.3, 0.3)], segs: 3 });
    }
  });
}

// ------------------------------------------------------------------ boats

/**
 * A boat lying along the canal (length along X), hull bottom just under the water.
 *  - dugout: a hollowed log, Wu and Yue;
 *  - covered: a wooden boat with a half-round awning of bamboo matting (the Jiangnan covered boat);
 *  - sampan: an open wooden boat with a sculling oar at the stern;
 *  - barge: a cement-hulled boat of the 1960s and 1970s, with a low cabin at the stern.
 */
export function boat(b: Builder, kind: 'dugout' | 'covered' | 'sampan' | 'barge', at: Vec3, flip = false): void {
  return b.loose(() => {
    const L = kind === 'dugout' ? 5.2 : kind === 'barge' ? 11 : kind === 'covered' ? 7.4 : 6.2;
    const B = kind === 'dugout' ? 0.7 : kind === 'barge' ? 2.6 : kind === 'covered' ? 1.8 : 1.6;
    const D = kind === 'dugout' ? 0.5 : kind === 'barge' ? 1.0 : 0.72;
    const hull = kind === 'dugout' ? P.bark : kind === 'barge' ? P.concreteDark : mix(P.tungOilWood, P.oakDark, 0.35);
    b.group({ at: [at[0], WATER - D * 0.35, at[2]], rotY: flip ? Math.PI : 0 }, () => {
      const h = L / 2;
      const rake = kind === 'barge' ? 1.0 : L * 0.2;
      const sheer = kind === 'barge' ? 0.15 : D * 0.35;
      b.extrude(
        [
          [-h + rake, 0],
          [h - rake, 0],
          [h, D + sheer],
          [h - 0.25, D + sheer],
          [h - rake * 0.6, D],
          [-h + rake * 0.6, D],
          [-h + 0.25, D + sheer],
          [-h, D + sheer],
        ],
        B,
        hull,
      );
      // the open inside: a darker floor just under the gunwales
      b.box(L - rake * 1.3, 0.04, B - 0.16, tint(hull, -0.12), { at: [0, D - 0.12, 0] });
      if (kind === 'covered') {
        // the awning of bamboo matting, blackened with tung oil and soot
        b.vault(B - 0.1, L * 0.38, mix(P.lacquerBlack, P.reed, 0.25), { at: [-0.3, D - 0.05, 0], axis: 'x', squash: 0.75, segs: 8 });
        b.vault(B - 0.05, L * 0.14, mix(P.lacquerBlack, P.reed, 0.4), { at: [-0.3 + L * 0.26, D - 0.05, 0], axis: 'x', squash: 0.7, segs: 8 });
      }
      if (kind === 'sampan' || kind === 'covered') {
        // the sculling oar (yuloh) over the stern
        b.beam([-h + 0.4, D + 0.3, 0.1], [-h - 1.6, -0.1, 0.25], 0.08, 0.06, P.tungOilWood);
      }
      if (kind === 'barge') {
        b.box(2.2, 1.3, B - 0.4, P.cementRender, { at: [-h + 2.1, D, 0] });
        b.box(2.5, 0.08, B - 0.2, P.steelRoofBlue, { at: [-h + 2.1, D + 1.3, 0] });
        b.panel(0.6, 0.5, P.windowDark, { at: [-h + 3.21, D + 0.6, 0], facing: '+x' });
        // a cargo of sand heaped in the hold
        b.blob(1.6, P.sand, { at: [1.2, D - 0.35, 0], stretch: [2.0, 0.42, 0.62], detail: 1 });
      }
      if (kind === 'dugout') {
        b.beam([0.4, D + 0.05, 0.2], [2.4, D + 0.05, -0.15], 0.05, 0.03, P.oak);
      }
    });
  });
}

// ------------------------------------------------------------------ stone details

/**
 * A carved stone lion sitting on a pedestal, as on the end posts of Ming and Qing bridges. `at` is
 * the top of the post; the lion faces `rotY` (0 = toward +Z).
 */
export function lion(b: Builder, at: Vec3, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.box(0.34, 0.06, 0.42, tint(color, -0.04));
    // haunches, chest and the curly-maned head
    b.blob(0.17, color, { at: [0, 0.2, -0.08], stretch: [1, 1.05, 1.15], detail: 0 });
    b.blob(0.13, color, { at: [0, 0.34, 0.06], stretch: [1, 1.2, 0.9], detail: 0 });
    b.blob(0.13, tint(color, 0.03), { at: [0, 0.54, 0.08], detail: 0 });
    b.box(0.08, 0.2, 0.08, color, { at: [-0.07, 0.06, 0.13] });
    b.box(0.08, 0.2, 0.08, color, { at: [0.07, 0.06, 0.13] });
  });
}

/**
 * A drum stone (baogu shi): the round-ended stone that props the last post of a balustrade at the
 * foot of the steps. Its flat faces look along ±X; it runs along Z, the drum toward `dir`.
 */
export function drumStone(b: Builder, at: Vec3, color: number, dir: 1 | -1, h = 0.72, t = 0.2): void {
  b.group({ at, rotY: dir > 0 ? 0 : Math.PI }, () => {
    const pts: ZY[] = [[0, 0], [0.75, 0], [0.75, 0.12]];
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 8;
      pts.push([0.5 + 0.24 * Math.cos(a), 0.36 + 0.24 * Math.sin(a)]);
    }
    pts.push([0.2, 0.62], [0, h]);
    side(b, pts, t, color);
  });
}

/**
 * Abstract carved strokes in a column, standing for the couplet or the name cut into a stone (never
 * real characters). On a wall face at x looking along ±X, centred on z, from y0 downward.
 */
export function strokes(b: Builder, x: number, facing: 1 | -1, z: number, y0: number, n: number, color: number, size = 0.22): void {
  const f = facing > 0 ? '+x' : '-x';
  for (let i = 0; i < n; i++) {
    const y = y0 - i * size * 1.35;
    const k = (i * 7 + Math.round(z * 10)) % 4;
    const zz = (d: number) => z + d * size * facing;
    b.panel(size * (k === 1 ? 0.5 : 0.85), size * 0.14, color, { at: [x, y, zz(k === 3 ? 0.1 : 0)], facing: f, depth: 0.02 });
    if (k !== 1) b.panel(size * 0.12, size * (k === 2 ? 0.5 : 0.75), color, { at: [x, y - size * 0.7, zz(k === 0 ? -0.2 : 0.25)], facing: f, depth: 0.02 });
    if (k === 1 || k === 2) b.panel(size * 0.7, size * 0.12, color, { at: [x, y - size * 0.55, zz(-0.05)], facing: f, depth: 0.02 });
    if (k === 3) b.panel(size * 0.14, size * 0.14, color, { at: [x, y - size * 0.45, zz(-0.3)], facing: f, depth: 0.02 });
  }
}

/** Ivy and creepers rooted in the joints of an old bridge: hanging clumps on a face at x. */
export function vines(b: Builder, x: number, pts: [number, number][], color: number): void {
  for (const [z, y] of pts) {
    b.blob(0.5, tint(color, b.range(-0.05, 0.04)), { at: [x, y, z], stretch: [0.35, 1.5, 1.1], detail: 0 });
    b.blob(0.32, tint(color, b.range(-0.02, 0.06)), { at: [x, y - 0.8, z + b.range(-0.3, 0.3)], stretch: [0.3, 1.6, 0.8], detail: 0 });
  }
}

/**
 * A stone balustrade following a stepped roadway: square posts (wangzhu) with capped tops, solid
 * panels (lanban) between them under a rounded rail, all at x, from -zEnd to zEnd. Posts and caps are
 * merged into one piece each to save triangles. `drums` props the last post at each foot with a
 * drum stone.
 */
export function balustrade(
  b: Builder,
  s: Stair,
  o: { x: number; zEnd: number; n: number; color: number; postColor?: number; h?: number; drums?: boolean },
): void {
  const h = o.h ?? 0.62;
  const pc = o.postColor ?? tint(o.color, 0.05);
  const line = (z: number) => stairLine(s, z);
  lineBand(b, s, o.x, 0.13, o.zEnd, -0.2, h - 0.1, o.color);
  lineBand(b, s, o.x, 0.17, o.zEnd, h - 0.1, h, tint(o.color, 0.06));
  const posts: number[] = [];
  const caps: number[] = [];
  for (const z of steps(o.n, -o.zEnd, o.zEnd)) {
    const y = line(z);
    boxSoup(posts, o.x - 0.12, o.x + 0.12, y - 0.2, y + h + 0.22, z - 0.12, z + 0.12);
    boxSoup(caps, o.x - 0.1, o.x + 0.1, y + h + 0.22, y + h + 0.4, z - 0.1, z + 0.1);
    boxSoup(caps, o.x - 0.135, o.x + 0.135, y + h + 0.2, y + h + 0.26, z - 0.135, z + 0.135);
  }
  soup(b, posts, pc);
  soup(b, caps, tint(pc, 0.05));
  if (o.drums) {
    for (const k of [-1, 1] as const) drumStone(b, [o.x, line(o.zEnd) - 0.02, k * o.zEnd], pc, k, h + 0.2, 0.16);
  }
}

/**
 * A band that follows the line of a stepped roadway (a parapet, a rail, a string course) between
 * dlo and dhi above it, from -zEnd to zEnd: the line is straight but for its two bends, so the band
 * needs only those corners.
 */
export function lineBand(b: Builder, s: Stair, x: number, width: number, zEnd: number, dlo: number, dhi: number, color: number): void {
  const zs = [-zEnd, -s.t, s.t, zEnd];
  const pts: ZY[] = [...zs.map((z) => [z, stairLine(s, z) + dhi] as ZY), ...zs.reverse().map((z) => [z, stairLine(s, z) + dlo] as ZY)];
  side(b, pts, width, color, x);
}
