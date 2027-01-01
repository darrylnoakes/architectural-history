import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for Ferry and Bridge. The road runs along Z through the origin, the old town at -Z and
 * the sandy bank at +Z; the river runs along X between z = -HALF and z = HALF, flowing toward +X (so
 * anchors lie toward -X). Banks are at y = 0, the water at y = -1.2, the bed at y = -2.4. In the town
 * the banks slope from z = ±26.5 down to the bed at z = ±22.2 (see `natural`); in the gallery they are
 * cut sheer at ±24. Whatever stands on a bank is built to suit both: its top is never below y = 0
 * outside z = ±24, and its foot follows `natural`. Every deck comes down to y = 0 at z = ±END.
 */
export const HALF = 24;
export const END = 30;
export const WATER = -1.2;
export const BED = -2.4;
/** Foundations go a little below the bed so nothing shows a gap. */
export const FOOT = BED - 0.15;

export type ZY = [number, number];
export type Line = (z: number) => number;

/** The town's river bank at z: the same curve as `Land.natural` for this half-width. */
export function natural(z: number): number {
  const t = Math.min(1, Math.max(0, (Math.abs(z) - (HALF - 1.8)) / 4.3));
  return BED * (1 - t * t * (3 - 2 * t));
}

/** n + 1 evenly spaced values from a to b. */
export function steps(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** A straight-line profile through [z, y] points, given in ascending z; level beyond the ends. */
export function through(pts: ZY[]): Line {
  return (z) => {
    if (z <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [z1, y1] = pts[i];
      const [z0, y0] = pts[i - 1];
      if (z <= z1) return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
    }
    return pts[pts.length - 1][1];
  };
}

/** A roadway h high in the middle: a vertical curve out to z = ±c, then an even slope to the ground at ±END. */
export function crest(h: number, c: number): Line {
  const s = h / (END - c / 2);
  return (z) => (Math.abs(z) < c ? h - (s * z * z) / (2 * c) : s * (END - Math.abs(z)));
}

/** Walkable strips along a roadway w wide. */
export function decks(b: Builder, w: number, f: Line, z0: number, z1: number, n: number, x = 0): void {
  const d = (z1 - z0) / n;
  for (let i = 0; i < n; i++) b.deck(w, d + 0.02, f(z0 + (i + 0.5) * d), { at: [x, 0, z0 + (i + 0.5) * d] });
}

/** Extrude an outline drawn in elevation (Z along the road, Y up), `width` thick along X, centred on x. */
export function side(b: Builder, pts: ZY[], width: number, color: number, x = 0, jitter?: boolean): void {
  b.extrude(pts.map(([z, y]) => [-z, y] as [number, number]), width, color, { at: [x, 0, 0], rotY: Math.PI / 2, jitter });
}

/** A band between two curves from z0 to z1, `width` thick along X at x; `n` is the number of lengths, or the z of every joint. */
export function band(b: Builder, x: number, width: number, z0: number, z1: number, lo: Line, hi: Line, color: number, n: number | number[] = 12, jitter?: boolean): void {
  const s: number[] = [];
  const zs = typeof n === 'number' ? steps(n, z0, z1) : n;
  const a = x - width / 2;
  const c = x + width / 2;
  for (let i = 0; i < zs.length - 1; i++) {
    const [p, q] = [zs[i], zs[i + 1]];
    quad(s, [a, hi(p), p], [a, hi(q), q], [c, hi(q), q], [c, hi(p), p]);
    quad(s, [a, lo(q), q], [a, lo(p), p], [c, lo(p), p], [c, lo(q), q]);
    quad(s, [c, lo(q), q], [c, lo(p), p], [c, hi(p), p], [c, hi(q), q]);
    quad(s, [a, lo(p), p], [a, lo(q), q], [a, hi(q), q], [a, hi(p), p]);
  }
  quad(s, [a, lo(z1), z1], [c, lo(z1), z1], [c, hi(z1), z1], [a, hi(z1), z1]);
  quad(s, [c, lo(z0), z0], [a, lo(z0), z0], [a, hi(z0), z0], [c, hi(z0), z0]);
  soup(b, s, color, { jitter });
}

/** Add a triangle soup (a flat [x, y, z, ...] list) as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter ?? false, glow: o?.glow });
}

export function quad(out: number[], a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Append an axis-aligned box to a soup. */
export function boxSoup(out: number[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = true): void {
  quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
  quad(out, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  quad(out, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  quad(out, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  quad(out, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  if (bottom) quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
}

/** Append a bar lying in a plane of constant x (a girder's web), `t` thick along X and `w` wide in the plane. */
export function webBar(out: number[], x: number, t: number, p: ZY, q: ZY, w: number): void {
  const dz = q[0] - p[0];
  const dy = q[1] - p[1];
  const l = Math.hypot(dz, dy);
  const nz = (-dy / l) * (w / 2);
  const ny = (dz / l) * (w / 2);
  const c: ZY[] = [[p[0] + nz, p[1] + ny], [q[0] + nz, q[1] + ny], [q[0] - nz, q[1] - ny], [p[0] - nz, p[1] - ny]];
  const at = (i: number, k: number): Vec3 => [x + (k * t) / 2, c[i][1], c[i][0]];
  quad(out, at(3, 1), at(2, 1), at(1, 1), at(0, 1));
  quad(out, at(0, -1), at(1, -1), at(2, -1), at(3, -1));
  quad(out, at(0, 1), at(1, 1), at(1, -1), at(0, -1));
  quad(out, at(2, 1), at(3, 1), at(3, -1), at(2, -1));
}

/**
 * An earth or masonry ramp or embankment along Z from z0 (the river end) to z1: `w` wide on top at
 * x, its top following `f`, its sides standing out by `batter` per metre of height, its foot on the
 * town's sloping bank. The river end is closed with a face.
 */
export function embank(b: Builder, o: { x?: number; w: number; f: Line; z0: number; z1: number; batter: number; color: number; top: number; n?: number }): void {
  const x = o.x ?? 0;
  const zs = steps(o.n ?? 10, o.z0, o.z1);
  const foot = (z: number) => Math.min(natural(z), o.f(z)) - 0.15;
  const X = (z: number) => o.w / 2 + o.batter * (o.f(z) - foot(z));
  const body: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < zs.length - 1; i++) {
    const [a, c] = [zs[i], zs[i + 1]];
    quad(top, [x - o.w / 2, o.f(a), a], [x + o.w / 2, o.f(a), a], [x + o.w / 2, o.f(c), c], [x - o.w / 2, o.f(c), c]);
    for (const k of [-1, 1]) quad(body, [x + k * X(a), foot(a), a], [x + k * X(c), foot(c), c], [x + (k * o.w) / 2, o.f(c), c], [x + (k * o.w) / 2, o.f(a), a]);
  }
  for (const z of [o.z0, o.z1]) quad(body, [x - X(z), foot(z), z], [x + X(z), foot(z), z], [x + o.w / 2, o.f(z), z], [x - o.w / 2, o.f(z), z]);
  b.solid(() => {
    soup(b, body, o.color);
    soup(b, top, o.top);
  });
}

/** Reeds in a clump on the bank or in the shallows. */
export function reeds(b: Builder, x: number, z: number, n = 6): void {
  return b.lasting(() => {
    for (let k = 0; k < n; k++) {
      const h = b.range(1.0, 1.9);
      const zz = z + b.range(-0.4, 0.4);
      const y = Math.max(natural(zz), BED) - 0.05;
      b.cone(0.07, Math.max(0.5, h - y), mix(P.reed, P.leaf, b.range(0.2, 0.6)), { at: [x + b.range(-0.6, 0.6), y, zz], segs: 3 });
    }
  });
}

// ------------------------------------------------------------------ boats

export interface BoatOpts {
  L: number;
  W: number;
  color: number;
  /** Depth of the side amidships, and how much of it is under water. */
  D?: number;
  draft?: number;
  /** How far the bow (+Z) and the stern rise above the side amidships. */
  bow?: number;
  stern?: number;
  /** Width of the ends as a fraction of the middle. */
  blunt?: number;
  n?: number;
  thwarts?: number;
}

/**
 * A flat-bottomed plank boat of the Yamuna, bow toward local +Z. `at` is on the water at its middle;
 * the inside floor stands 0.06 above the water, so the river never shows through.
 */
export function hull(b: Builder, at: Vec3, rotY: number, o: BoatOpts): void {
  const D = o.D ?? 0.75;
  const dr = o.draft ?? 0.25;
  const n = o.n ?? 8;
  const blunt = o.blunt ?? 0.35;
  const sec = (i: number) => {
    const t = (i / n) * 2 - 1;
    const a = Math.abs(t);
    const w = (o.W / 2) * (1 - (1 - (t > 0 ? blunt : Math.min(1, blunt * 1.4))) * Math.pow(a, 2.6));
    const up = (t > 0 ? (o.bow ?? 0.55) : (o.stern ?? 0.35)) * Math.pow(a, 2.4);
    return { z: (t * o.L) / 2, w, y0: -dr + up * 0.85, y1: D - dr + up, yf: 0.06 + up * 0.75 };
  };
  const sides: number[] = [];
  const floor: number[] = [];
  const rim: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = sec(i);
    const c = sec(i + 1);
    for (const k of [-1, 1]) {
      quad(sides, [k * a.w * 0.74, a.y0, a.z], [k * c.w * 0.74, c.y0, c.z], [k * c.w, c.y1, c.z], [k * a.w, a.y1, a.z]);
      quad(rim, [k * (a.w + 0.03), a.y1, a.z], [k * (c.w + 0.03), c.y1, c.z], [k * (c.w - 0.1), c.y1, c.z], [k * (a.w - 0.1), a.y1, a.z]);
    }
    quad(sides, [-a.w * 0.74, a.y0, a.z], [a.w * 0.74, a.y0, a.z], [c.w * 0.74, c.y0, c.z], [-c.w * 0.74, c.y0, c.z]);
    quad(floor, [-a.w * 0.92, a.yf, a.z], [a.w * 0.92, a.yf, a.z], [c.w * 0.92, c.yf, c.z], [-c.w * 0.92, c.yf, c.z]);
  }
  for (const i of [0, n]) {
    const e = sec(i);
    quad(sides, [-e.w * 0.74, e.y0, e.z], [e.w * 0.74, e.y0, e.z], [e.w, e.y1, e.z], [-e.w, e.y1, e.z]);
  }
  b.group({ at, rotY }, () => {
    soup(b, sides, o.color);
    soup(b, floor, tint(o.color, -0.09));
    soup(b, rim, tint(o.color, 0.09));
    const m = o.thwarts ?? 2;
    for (let i = 0; i < m; i++) b.box(o.W * 0.93, 0.06, 0.2, tint(o.color, 0.06), { at: [0, D - dr - 0.1, (-0.28 + (0.56 * i) / Math.max(1, m - 1)) * o.L] });
  });
}

/** A boat that leaves with its owner: none is left in a ruin. */
export function boat(b: Builder, at: Vec3, rotY: number, o: BoatOpts): void {
  b.loose(() => hull(b, at, rotY, o));
}

/** A long steering oar over the stern (-Z) of a boat, in the boat's frame. */
export function steeringOar(b: Builder, stern: number, y: number, color: number): void {
  return b.loose(() => {
    b.beam([0.15, y + 0.75, stern + 1.5], [0.35, -0.35, stern - 1.5], 0.08, 0.08, color);
    b.beam([0.32, -0.12, stern - 1.15], [0.38, -0.55, stern - 1.95], 0.06, 0.42, color);
    b.cyl(0.06, 0.55, color, { at: [0.2, y - 0.1, stern + 0.3], segs: 5 });
  });
}

/** A barrel-shaped cabin of matting on hoops, L long along Z and w wide, floor at `at`. */
export function mattingCabin(b: Builder, at: Vec3, w: number, L: number, color: number = P.rushMat): void {
  return b.loose(() => {
    b.vault(w, L, color, { at: [at[0], at[1] + 0.35, at[2]], squash: 0.95, segs: 8 });
    for (const k of [-1, 1]) b.box(0.06, 0.4, L, tint(color, -0.05), { at: [at[0] + k * (w / 2 - 0.03), at[1], at[2]] });
    for (const z of [-L / 2, L / 2]) b.vault(w + 0.06, 0.1, P.sugiBoard, { at: [at[0], at[1] + 0.36, at[2] + z], squash: 0.97, segs: 8 });
  });
}

// ------------------------------------------------------------------ people and beasts

/** A small plain figure facing local +Z: a wrapped lower cloth, bare or covered shoulders, a turban or a veil. */
export function person(b: Builder, at: Vec3, rotY: number, o?: { cloth?: number; top?: number; head?: number; pole?: number; load?: number; sit?: boolean }): void {
  return b.loose(() => {
    const cloth = o?.cloth ?? P.limewash;
    b.group({ at, rotY }, () => {
      const s = o?.sit ? 0.45 : 0;
      if (!o?.sit) b.cyl(0.2, 0.85, cloth, { rTop: 0.18, segs: 6 });
      else b.cyl(0.34, 0.4, cloth, { rTop: 0.2, segs: 6 });
      b.cyl(0.17, 0.6, o?.top ?? 0x9a6a4a, { at: [0, 0.82 - s, 0], rTop: 0.2, segs: 6 });
      b.blob(0.135, 0x9a6a4a, { at: [0, 1.55 - s, 0.02], detail: 0 });
      b.blob(0.18, o?.head ?? P.limewash, { at: [0, 1.65 - s, -0.03], stretch: [1, 0.8, 1], detail: 0 });
      if (o?.pole) b.beam([0.3, 1.25 + o.pole * 0.45, -0.1], [0.36, 1.25 - o.pole * 0.55, 0.9], 0.05, 0.05, P.bamboo);
      if (o?.load !== undefined) b.blob(0.3, o.load, { at: [0, 1.95 - s, 0], stretch: [1.3, 0.75, 1], detail: 0 });
    });
  });
}

/** A baggage camel facing local +Z. */
export function camel(b: Builder, at: Vec3, rotY: number, load: number): void {
  return b.loose(() => {
    const c = 0xb08e62;
    b.group({ at, rotY }, () => {
      b.blob(0.5, c, { at: [0, 1.5, 0], stretch: [0.72, 0.8, 1.7], detail: 0 });
      b.cone(0.36, 0.55, c, { at: [0, 1.75, -0.05], segs: 6 });
      for (const z of [-0.6, 0.6]) b.sym((k) => b.cyl(0.07, 1.3, tint(c, -0.04), { at: [k * 0.2, 0, z], rTop: 0.12, segs: 5 }));
      b.beam([0, 1.45, 0.65], [0, 1.4, 1.2], 0.2, 0.28, c);
      b.beam([0, 1.32, 1.15], [0, 2.2, 1.5], 0.16, 0.2, c);
      b.beam([0, 2.2, 1.4], [0, 2.08, 1.95], 0.16, 0.2, c);
      b.sym((k) => b.log(0.27, 0.95, load, { at: [k * 0.48, 1.25, -0.05], axis: 'z', segs: 7 }));
      b.box(0.75, 0.12, 0.8, P.sindoor, { at: [0, 1.95, -0.05] });
    });
  });
}

/** A lattice of `rows` rails on square posts along Z at x, following f: a cheap railing in one or two pieces. */
export function postRail(b: Builder, o: { x: number; f: Line; zs: number[]; h: number; post: number; rails: [number, number, number][]; color: number; railColor?: number }): void {
  const p: number[] = [];
  for (const z of o.zs) boxSoup(p, o.x - o.post / 2, o.x + o.post / 2, o.f(z) - 0.1, o.f(z) + o.h, z - o.post / 2, z + o.post / 2, false);
  soup(b, p, o.color);
  for (const [y, t, w] of o.rails) band(b, o.x, w, o.zs[0], o.zs[o.zs.length - 1], (z) => o.f(z) + y, (z) => o.f(z) + y + t, o.railColor ?? o.color, o.zs.length - 1, false);
}

/** A ring of ripples: a pale sliver on the water. */
export function ripple(b: Builder, x: number, z: number, w: number, d: number, rotY = 0): void {
  b.box(w, 0.02, d, mix(P.water, P.white, 0.45), { at: [x, WATER + 0.05, z], rotY });
}
