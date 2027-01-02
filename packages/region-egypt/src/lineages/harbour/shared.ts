import * as THREE from 'three';
import { P, mix, tint, datePalm, donkey, type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for Landing, Ferry and Bridge. The river runs along X between z = -HALF and z = HALF and
 * flows toward +X; the town bank is at -Z and the far bank at +Z. Banks are at y = 0, the water at -1.2,
 * the bed at -2.4. In the town the bank falls from z = ±57.5 to the bed at ±53.2 (`natural`); in the
 * gallery it is cut sheer at ±55. Whatever stands on a bank is built to suit both: its top is not below
 * y = 0 outside ±55, and its foot goes down to the bed.
 *
 * +Z is north, so the wind comes from +Z. A boat bound upstream has its bow to -X (rotY = UP).
 */
export const HALF = 55;
export const END = 75;
export const WATER = -1.2;
export const BED = -2.4;
export const FOOT = BED - 0.15;
export const UP = -Math.PI / 2;
export const DOWN = Math.PI / 2;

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

/** A straight-line profile through points given in ascending order; level beyond the ends. */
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

// ------------------------------------------------------------------ triangles

export function quad(out: number[], a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Add a flat [x, y, z, ...] list of triangles as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter ?? false, glow: o?.glow });
}

/** Append an axis-aligned box. */
export function boxSoup(out: number[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
  quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
  quad(out, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  quad(out, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  quad(out, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  quad(out, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  if (bottom) quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
}

/** Append a bar lying in a plane of constant x (a girder's web), `t` thick along X and `w` wide in the plane; `flat` leaves out its two edges. */
export function webBar(out: number[], x: number, t: number, p: ZY, q: ZY, w: number, flat = false): void {
  const dz = q[0] - p[0];
  const dy = q[1] - p[1];
  const l = Math.hypot(dz, dy);
  const nz = (-dy / l) * (w / 2);
  const ny = (dz / l) * (w / 2);
  const c: ZY[] = [[p[0] + nz, p[1] + ny], [q[0] + nz, q[1] + ny], [q[0] - nz, q[1] - ny], [p[0] - nz, p[1] - ny]];
  const at = (i: number, k: number): Vec3 => [x + (k * t) / 2, c[i][1], c[i][0]];
  quad(out, at(3, 1), at(2, 1), at(1, 1), at(0, 1));
  quad(out, at(0, -1), at(1, -1), at(2, -1), at(3, -1));
  if (flat) return;
  quad(out, at(0, 1), at(1, 1), at(1, -1), at(0, -1));
  quad(out, at(2, 1), at(3, 1), at(3, -1), at(2, -1));
}

/** A band between two curves from z0 to z1, `width` thick along X at x, in n lengths (or with joints at the given z). */
export function band(b: Builder, x: number, width: number, z0: number, z1: number, lo: Line, hi: Line, color: number, n: number | number[] = 8): void {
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
  soup(b, s, color);
}

/** Walkable strips along a way w wide that follows f. */
export function decks(b: Builder, w: number, f: Line, z0: number, z1: number, n: number, x = 0): void {
  const d = (z1 - z0) / n;
  for (let i = 0; i < n; i++) b.deck(w, d + 0.02, f(z0 + (i + 0.5) * d), { at: [x, 0, z0 + (i + 0.5) * d] });
}

/** An embankment along Z: `w` wide on top, its top following f, its sides out by `batter` per metre of height, closed at both ends. */
export function embank(b: Builder, o: { x?: number; w: number; f: Line; z0: number; z1: number; batter: number; color: number; top: number; n?: number }): void {
  const x = o.x ?? 0;
  const zs = steps(o.n ?? 8, o.z0, o.z1);
  const foot = (z: number) => Math.min(natural(z), o.f(z)) - 0.15;
  const X = (z: number) => o.w / 2 + o.batter * (o.f(z) - foot(z));
  const body: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < zs.length - 1; i++) {
    const [a, c] = [zs[i], zs[i + 1]];
    quad(top, [x - o.w / 2, o.f(a), a], [x - o.w / 2, o.f(c), c], [x + o.w / 2, o.f(c), c], [x + o.w / 2, o.f(a), a]);
    for (const k of [-1, 1]) quad(body, [x + k * X(a), foot(a), a], [x + k * X(c), foot(c), c], [x + (k * o.w) / 2, o.f(c), c], [x + (k * o.w) / 2, o.f(a), a]);
  }
  for (const z of [o.z0, o.z1]) quad(body, [x - X(z), foot(z), z], [x + X(z), foot(z), z], [x + o.w / 2, o.f(z), z], [x - o.w / 2, o.f(z), z]);
  soup(b, body, o.color);
  soup(b, top, o.top);
}

// ------------------------------------------------------------------ banks

export interface ShoreOpts {
  /** -1 the town bank, +1 the far bank. */
  s: 1 | -1;
  /** Distance of the inland edge and of the drowned toe from mid-river. */
  land: number;
  toe: number;
  x0: number;
  x1: number;
  color: number;
  wet?: number;
  /** Unevenness of the waterline. */
  wave?: number;
  seed?: number;
}

/** A sloping bank of silt laid over the river's edge: dry above, wet and dark along the water, its ends dying into the river. */
export function shore(b: Builder, o: ShoreOpts): Line {
  const nx = 10;
  const xs = steps(nx, o.x0, o.x1);
  // level to the lip of the bank, then down: how far out toward the toe, and how high
  const lip = HALF - 0.1;
  const rows: ZY[] = [[0, 0.05], [0.25, -0.28], [0.5, -0.72], [0.75, -1.12], [0.88, -1.4], [1, -2.3]];
  const k = o.seed ?? 1;
  const p = (i: number, j: number): Vec3 => {
    // the inland edge wanders, and its corners are rounded off
    if (j === 0) return [xs[i], 0.05, o.s * (o.land + Math.sin(i * 2.1 + k) * 0.7 - Math.pow(Math.abs((2 * i) / nx - 1), 4) * 3.2)];
    const [t, y] = rows[j - 1];
    const u = i / nx;
    const edge = Math.pow(Math.abs(2 * u - 1), 5);
    const out = o.toe + edge * (lip - o.toe) * 0.6 + (o.wave ?? 1) * Math.sin(i * 1.7 + k) * 0.7;
    return [xs[i], j > 1 && (i === 0 || i === nx) ? y - 0.35 : y, o.s * (lip + (out - lip) * t)];
  };
  const dry: number[] = [];
  const wet: number[] = [];
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < nx; i++) quad(j < 3 ? dry : wet, p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j));
  for (const i of [0, nx]) for (let j = 0; j < rows.length; j++) {
    const [a, c] = [p(i, j), p(i, j + 1)];
    quad(wet, a, c, [c[0], FOOT, c[2]], [a[0], FOOT, a[2]]);
  }
  soup(b, dry, o.color);
  soup(b, wet, o.wet ?? tint(o.color, -0.09));
  const f = through(rows.map(([t, y]) => [t, y]));
  return (z) => f((lip - Math.abs(z)) / (lip - o.toe));
}

/** A path of trodden earth on the level bank. */
export function path(b: Builder, x: number, w: number, z0: number, z1: number, color: number = mix(P.nileMud, P.desertSand, 0.45)): void {
  b.box(w, 0.07, Math.abs(z1 - z0), color, { at: [x, 0, (z0 + z1) / 2], jitter: false });
}

/** Rows of a crop on the level bank. `h` is how high it stands. */
export function crop(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, h: number, soil: number = P.floodSilt): void {
  return b.lasting(() => {
    const s: number[] = [];
    b.box(x1 - x0, 0.06, z1 - z0, soil, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
    const n = Math.max(2, Math.round((x1 - x0) / 0.95));
    const pitch = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * pitch;
      const [a, c, w] = [z0 + 0.25, z1 - 0.25, pitch * 0.36];
      quad(s, [x - w, 0.05, a], [x - w, 0.05, c], [x - w * 0.6, h, c - 0.1], [x - w * 0.6, h, a + 0.1]);
      quad(s, [x + w, 0.05, c], [x + w, 0.05, a], [x + w * 0.6, h, a + 0.1], [x + w * 0.6, h, c - 0.1]);
      quad(s, [x - w * 0.6, h, a + 0.1], [x - w * 0.6, h, c - 0.1], [x + w * 0.6, h, c - 0.1], [x + w * 0.6, h, a + 0.1]);
      for (const [z, t] of [[a, a + 0.1], [c, c - 0.1]]) quad(s, [x - w, 0.05, z], [x + w, 0.05, z], [x + w * 0.6, h, t], [x - w * 0.6, h, t]);
    }
    soup(b, s, color);
  });
}

/** The palm grove of the far bank: the same trees in every stage, so that they stay where they are. */
export function farPalms(b: Builder): void {
  ([[-12.4, 71.5, 8.4], [-9.6, 73.0, 7.0], [-12.6, 67.2, 6.6], [12.9, 72.2, 7.6]] as const).forEach(([x, z, h], i) => datePalm(b, h, [x, 0, z], { seed: 11 + i, rotY: i, fronds: 8 }));
}

/** Reeds in a clump in the shallows. */
export function reeds(b: Builder, x: number, z: number, n = 7, color: number = P.papyrusGreen): void {
  return b.lasting(() => {
    const s: number[] = [];
    for (let k = 0; k < n; k++) {
      const [px, pz, h] = [x + b.range(-0.9, 0.9), z + b.range(-0.6, 0.6), b.range(0.7, 1.7)];
      const lean = b.range(-0.25, 0.25);
      const top: Vec3 = [px + lean, WATER + h + 0.4, pz + lean * 0.6];
      for (let i = 0; i < 3; i++) {
        const q = (j: number): Vec3 => [px + Math.sin((j / 3) * 6.283) * 0.09, WATER - 0.7, pz + Math.cos((j / 3) * 6.283) * 0.09];
        s.push(...q(i), ...q(i + 1), ...top);
      }
    }
    soup(b, s, color);
  });
}

/** A pale sliver on the water. */
export function ripple(b: Builder, x: number, z: number, w: number, d = 0.16, rotY = 0): void {
  b.box(w, 0.02, d, mix(P.water, P.white, 0.4), { at: [x, WATER + 0.04, z], rotY, jitter: false });
}

/** A mooring stake or stone, and a rope to a boat that sags a little. */
export function rope(b: Builder, p: Vec3, q: Vec3, sag = 0.3, color: number = P.reedMat): void {
  return b.loose(() => {
    const m: Vec3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - sag, (p[2] + q[2]) / 2];
    b.beam(p, m, 0.05, 0.05, color, { jitter: false });
    b.beam(m, q, 0.05, 0.05, color, { jitter: false });
  });
}

// ------------------------------------------------------------------ boats

export interface HullOpts {
  L: number;
  /** Full width amidships. */
  W: number;
  color: number;
  /** Height of the side above the water amidships. */
  side?: number;
  /** How far the bow (+Z) and the stern rise above that. */
  bow?: number;
  stern?: number;
  /** How sharply the ends turn up: 2 is a sickle, 4 a flat boat with curled ends. */
  curl?: number;
  /** Width of bow and stern as a fraction of the middle. */
  tipBow?: number;
  tipStern?: number;
  n?: number;
  deck?: number;
  rim?: number;
  strake?: number;
}

/** A wooden hull afloat, bow to local +Z; `at` is on the water. The deck lies a little below the side. */
export function hull(b: Builder, at: Vec3, rotY: number, o: HullOpts, fn?: (deckY: number) => void): void {
  return b.loose(() => {
    const n = o.n ?? 8;
    const e = o.curl ?? 2.4;
    const side = o.side ?? 0.6;
    const sec = (i: number) => {
      const t = (i / n) * 2 - 1;
      const a = Math.abs(t);
      const tip = t > 0 ? (o.tipBow ?? 0.12) : (o.tipStern ?? 0.3);
      const w = (o.W / 2) * (1 - (1 - tip) * Math.pow(a, 2.4));
      const up = (t > 0 ? (o.bow ?? 0.7) : (o.stern ?? 0.7)) * Math.pow(a, e);
      return { z: (t * o.L) / 2, w, y0: -0.35 + up * 0.94, y1: side + up, yf: side - 0.22 + up * 0.97 };
    };
    const body: number[] = [];
    const floor: number[] = [];
    const rim: number[] = [];
    const stripe: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = sec(i);
      const c = sec(i + 1);
      for (const k of [-1, 1]) {
        quad(body, [k * a.w * 0.6, a.y0, a.z], [k * c.w * 0.6, c.y0, c.z], [k * c.w, c.y1, c.z], [k * a.w, a.y1, a.z]);
        quad(rim, [k * (a.w + 0.05), a.y1 + 0.02, a.z], [k * (c.w + 0.05), c.y1 + 0.02, c.z], [k * c.w * 0.88, c.y1 + 0.02, c.z], [k * a.w * 0.88, a.y1 + 0.02, a.z]);
        if (o.strake !== undefined) quad(stripe, [k * (a.w + 0.03), a.y1 - 0.24, a.z], [k * (c.w + 0.03), c.y1 - 0.24, c.z], [k * (c.w + 0.05), c.y1, c.z], [k * (a.w + 0.05), a.y1, a.z]);
      }
      quad(body, [-a.w * 0.6, a.y0, a.z], [a.w * 0.6, a.y0, a.z], [c.w * 0.6, c.y0, c.z], [-c.w * 0.6, c.y0, c.z]);
      quad(floor, [-a.w * 0.96, a.yf, a.z], [-c.w * 0.96, c.yf, c.z], [c.w * 0.96, c.yf, c.z], [a.w * 0.96, a.yf, a.z]);
    }
    for (const i of [0, n]) {
      const s = sec(i);
      quad(body, [-s.w * 0.6, s.y0, s.z], [s.w * 0.6, s.y0, s.z], [s.w, s.y1, s.z], [-s.w, s.y1, s.z]);
    }
    b.group({ at, rotY }, () => {
      soup(b, body, o.color);
      soup(b, floor, o.deck ?? tint(o.color, 0.06));
      soup(b, rim, o.rim ?? tint(o.color, 0.12));
      if (o.strake !== undefined) soup(b, stripe, o.strake);
      fn?.(side - 0.22);
    });
  });
}

/** A skiff of bundled papyrus, both ends drawn up, with dark bindings; `at` on the water. Cheaper than the kit's. */
export function skiff(b: Builder, at: Vec3, rotY: number, L: number): void {
  return b.loose(() => {
    const n = 8;
    const m = 6;
    const s: number[] = [];
    const bind: number[] = [];
    const sec = (t: number) => {
      const u = Math.abs(t * 2 - 1);
      return { z: (t - 0.5) * L, y: 0.1 + Math.pow(u, 2.6) * L * 0.19, r: 0.09 + 0.38 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.2))) };
    };
    const p = (t: number, k: number, g: number): Vec3 => {
      const q = sec(t);
      const a = (k / m) * 6.2832;
      return [Math.sin(a) * q.r * 1.25 * g, q.y + Math.cos(a) * q.r * 0.62 * g, q.z];
    };
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) quad(s, p(i / n, k, 1), p((i + 1) / n, k, 1), p((i + 1) / n, k + 1, 1), p(i / n, k + 1, 1));
    for (let i = 1; i < n; i++) for (const k of [0, 1, 4, 5]) quad(bind, p(i / n - 0.008, k, 1.07), p(i / n + 0.008, k, 1.07), p(i / n + 0.008, k + 1, 1.07), p(i / n - 0.008, k + 1, 1.07));
    b.group({ at, rotY }, () => {
      soup(b, s, P.papyrusGreen);
      soup(b, bind, tint(P.palmLog, -0.06));
    });
  });
}

/** Oars along both sides, blades in the water, in a boat's frame. */
export function oars(b: Builder, W: number, y: number, zs: number[], len = 2.6, color: number = P.palmLog): void {
  return b.loose(() => {
    const s: number[] = [];
    for (const z of zs) for (const k of [-1, 1]) {
      const [a, c] = [k * W * 0.42, k * (W / 2 + len * 0.72)];
      const at = (t: number, dy: number, dz: number): Vec3 => [a + (c - a) * t, y + 0.45 + (-0.2 - y - 0.45) * t + dy, z - 0.7 * t + dz];
      quad(s, at(0, 0.03, -0.03), at(1, 0.03, -0.03), at(1, 0.03, 0.03), at(0, 0.03, 0.03));
      quad(s, at(0, -0.03, 0), at(1, -0.03, 0), at(1, 0.03, 0), at(0, 0.03, 0));
      quad(s, at(0.76, 0.03, -0.13), at(1, 0.03, -0.13), at(1, 0.03, 0.13), at(0.76, 0.03, 0.13));
    }
    soup(b, s, color);
  });
}

/** One or two steering oars over the stern (-Z) of a boat, in its frame. */
export function steering(b: Builder, L: number, y: number, x: number, color: number = P.palmLog): void {
  return b.loose(() => {
    b.beam([x, y + 1.5, -L * 0.33], [x * 1.3, -0.45, -L * 0.5], 0.09, 0.09, color);
    b.beam([x * 1.22, 0.05, -L * 0.475], [x * 1.32, -0.55, -L * 0.505], 0.08, 0.42, color);
    b.cyl(0.05, 1.1, color, { at: [x * 0.98, y, -L * 0.385], segs: 5 });
  });
}

/**
 * The square sail of the Pharaohs' and the Romans' boats in a boat's frame, between two yards, its mast at z.
 * `brace` turns the yards round the mast; `bipod` gives the two-legged mast of the Old Kingdom.
 */
export function squareSail(b: Builder, z: number, y: number, o: { w: number; h: number; mast: number; foot?: number; brace?: number; bipod?: boolean; color?: number; topW?: number; furled?: boolean }): void {
  return b.loose(() => {
    const foot = o.foot ?? 0.9;
    const wood = P.cedarMast;
    if (o.bipod) b.sym((k) => b.beam([k * 0.75, y - 0.1, z], [k * 0.08, y + o.mast, z - 0.12], 0.13, 0.13, wood));
    else b.cyl(0.13, o.mast + 0.1, wood, { at: [0, y - 0.1, z], rTop: 0.07, segs: 6 });
    b.beam([0, y + o.mast - 0.1, z], [0, y + 0.9, z - o.mast * 0.85], 0.04, 0.04, P.reedMat, { jitter: false });
    b.beam([0, y + o.mast - 0.1, z], [0, y + 0.7, z + o.mast * 0.42], 0.04, 0.04, P.reedMat, { jitter: false });
    b.group({ at: [0, y, z], rotY: o.brace ?? 0 }, () => {
      const tw = (o.topW ?? o.w) / 2;
      const bw = o.w / 2;
      const top = foot + o.h;
      b.log(0.07, tw * 2 + 0.7, wood, { at: [0, top - 0.02, 0.16], segs: 5 });
      if (o.furled) {
        b.log(0.17, tw * 2, o.color ?? P.linenSail, { at: [0, top - 0.32, 0.16], segs: 6 });
        return;
      }
      b.log(0.06, bw * 2 + 0.5, wood, { at: [0, foot - 0.06, 0.16], segs: 5 });
      const s: number[] = [];
      const p = (i: number, j: number): Vec3 => {
        const [u, v] = [i / 5, j / 4];
        const half = bw + (tw - bw) * v;
        return [-half + 2 * half * u, foot + o.h * v, 0.2 + 0.16 * o.w * Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.85 + 0.2)];
      };
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) quad(s, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
      soup(b, s, o.color ?? P.linenSail);
    });
  });
}

/** A lateen sail on its long slanting yard in a boat's frame: the mast at z, `mast` high, the yard `yard` long, the belly toward lee (±1 along X). */
export function lateenSail(b: Builder, z: number, y: number, o: { mast: number; yard: number; lee?: 1 | -1; furled?: boolean; color?: number; angle?: number }): void {
  return b.loose(() => {
    const lee = o.lee ?? 1;
    const e = o.angle ?? 0.98;
    const [H, L, x] = [o.mast, o.yard, 0.16 * lee];
    b.cyl(0.15, H + 0.1, P.palmLog, { at: [0, y - 0.1, z], rTop: 0.09, segs: 6 });
    const at = (t: number): Vec3 => [x, y + H + Math.sin(e) * L * (t - 0.34), z - Math.cos(e) * L * (t - 0.34)];
    b.beam(at(0), at(0.5), 0.13, 0.13, P.palmLog, { jitter: false });
    b.beam(at(0.5), at(1), 0.09, 0.09, P.palmLog, { jitter: false });
    if (o.furled) {
      for (let i = 0; i < 4; i++) b.beam(at(0.08 + i * 0.21), at(0.08 + (i + 1) * 0.21 + 0.012), 0.26 - i * 0.03, 0.26 - i * 0.03, o.color ?? P.linenSail, { jitter: false });
      return;
    }
    const clew: Vec3 = [x, y + 0.9, z - L * 0.4];
    const s: number[] = [];
    const p = (i: number, j: number): Vec3 => {
      const [a, t] = [at(0.03 + (0.95 * i) / 6), j / 4];
      const belly = lee * Math.sin(t * Math.PI) * Math.sin(((i + 0.6) / 7.2) * Math.PI) * L * 0.09;
      return [a[0] + (clew[0] - a[0]) * t + belly, a[1] + (clew[1] - a[1]) * t, a[2] + (clew[2] - a[2]) * t];
    };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) quad(s, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
    soup(b, s, o.color ?? P.linenSail);
    b.beam(clew, [0, y + 0.2, z - L * 0.47], 0.04, 0.04, P.reedMat, { jitter: false });
  });
}

/** The two-masted cargo boat of the later Nile (gyassa), broad and low, its bow curling up. `lee` as in `lateenSail`. */
export function gyassa(b: Builder, at: Vec3, rotY: number, o: { L?: number; furled?: boolean; lee?: 1 | -1; load?: number; color?: number }): void {
  return b.loose(() => {
    const L = o.L ?? 17;
    hull(b, at, rotY, { L, W: L * 0.27, side: 0.75, bow: 1.7, stern: 0.55, curl: 3.4, tipBow: 0.06, tipStern: 0.55, color: o.color ?? P.oakDark, deck: P.oak, strake: P.limewashNile }, (y) => {
      lateenSail(b, L * 0.27, y, { mast: L * 0.42, yard: L * 1.18, lee: o.lee, furled: o.furled });
      lateenSail(b, -L * 0.27, y, { mast: L * 0.3, yard: L * 0.72, lee: o.lee, furled: o.furled });
      b.beam([0, 1.3, -L * 0.36], [0, 1.25, -L * 0.5], 0.09, 0.09, P.palmLog);
      b.box(0.09, 1.6, 1.1, P.oakDark, { at: [0, -0.35, -L * 0.53] });
      if (o.load !== undefined) {
        b.box(L * 0.2, 0.75, L * 0.17, o.load, { at: [0, y, L * 0.08] });
        b.box(L * 0.18, 0.75, L * 0.17, tint(o.load, -0.03), { at: [0, y, -L * 0.11] });
        b.gable(L * 0.17, L * 0.32, 0.5, tint(o.load, 0.03), { at: [0, y + 0.74, -0.2], ridge: 'z', thick: 0.05 });
      }
    });
  });
}

// ------------------------------------------------------------------ people and goods

/** A small plain figure facing local +Z: a cloth and a head, no features. */
export function person(b: Builder, at: Vec3, rotY: number, o?: { cloth?: number; bare?: boolean; head?: number; load?: number; sit?: boolean; pole?: number }): void {
  return b.loose(() => {
    const skin = 0x8a5a3c;
    const cloth = o?.cloth ?? P.linenSail;
    b.group({ at, rotY }, () => {
      const d = o?.sit ? 0.55 : 0;
      // two open five-sided drums, one on the other, and a cap for the shoulders
      const drum = (rows: ZY[], color: number, cap: boolean): void => {
        const s: number[] = [];
        const q = (i: number, j: number): Vec3 => [Math.sin((i / 5) * 6.2832) * rows[j][0], rows[j][1], Math.cos((i / 5) * 6.2832) * rows[j][0]];
        for (let i = 0; i < 5; i++) {
          for (let j = 0; j < rows.length - 1; j++) quad(s, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
          if (cap) s.push(...q(i, rows.length - 1), ...q(i + 1, rows.length - 1), 0, rows[rows.length - 1][1] + 0.06, 0);
        }
        soup(b, s, color);
      };
      const [hem, waist, neck]: ZY[] = [[o?.sit ? 0.32 : 0.21, 0], [0.165, 0.87 - d], [0.2, 1.43 - d]];
      if (o?.bare) {
        drum([hem, waist], cloth, false);
        drum([waist, neck], skin, true);
      } else drum([hem, waist, neck], cloth, true);
      b.blob(0.14, o?.head ?? 0x3a2a22, { at: [0, 1.56 - d, 0], detail: 0 });
      if (o?.pole) b.beam([0.28, 1.2 + o.pole * 0.45, -0.1], [0.36, 1.2 - o.pole * 0.6, 0.8], 0.05, 0.05, P.palmLog);
      if (o?.load !== undefined) b.blob(0.3, o.load, { at: [0, 1.88 - d, 0], stretch: [1.2, 0.75, 1], detail: 0 });
    });
  });
}

/** Jars standing in rows, all one piece: slim two-handled wine jars, sugar jars or round pots. */
export function jars(b: Builder, at: Vec3, nx: number, nz: number, o?: { h?: number; r?: number; color?: number; pitch?: number; rotY?: number }): void {
  return b.loose(() => {
    const [h, r, p] = [o?.h ?? 0.8, o?.r ?? 0.2, o?.pitch ?? 0.46];
    const s: number[] = [];
    const prof: ZY[] = [[r * 0.35, 0], [r, h * 0.55], [r * 0.4, h * 0.85], [r * 0.5, h]];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const [x, z] = [(i - (nx - 1) / 2) * p, (j - (nz - 1) / 2) * p];
      const q = (k: number, m: number): Vec3 => [x + Math.sin((k / 4) * 6.2832) * prof[m][0], prof[m][1], z + Math.cos((k / 4) * 6.2832) * prof[m][0]];
      for (let k = 0; k < 4; k++) for (let m = 0; m < 3; m++) quad(s, q(k, m), q(k + 1, m), q(k + 1, m + 1), q(k, m + 1));
    }
    b.group({ at, rotY: o?.rotY }, () => soup(b, s, o?.color ?? P.terracotta));
  });
}

/** A heap of sacks or bales, n at the foot and fewer above. */
export function sacks(b: Builder, at: Vec3, rotY: number, n: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let row = 0; row < 3; row++) for (let i = 0; i < n - row; i++) {
        b.box(0.78, 0.36, 0.62 - row * 0.04, tint(color, ((i + row) % 3) * 0.025 - 0.02), { at: [(i - (n - row - 1) / 2) * 0.84, row * 0.35, 0], jitter: false });
      }
    });
  });
}

/** A cone of threshed grain. */
export function grainHeap(b: Builder, at: Vec3, r: number, h = r * 0.6): void {
  return b.loose(() => {
    b.cone(r, h, P.wheatStubble, { at, segs: 9 });
  });
}

/** A cloth or mat stretched on four poles. */
export function awning(b: Builder, at: Vec3, w: number, d: number, h: number, color: number, stripe?: number, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(0.06, h + (z > 0 ? 0 : 0.35), P.palmLog, { at: [x * (w / 2 - 0.1), 0, z * (d / 2 - 0.1)], segs: 5 });
      const n = stripe === undefined ? 1 : Math.max(3, Math.round(w / 0.55));
      const [a, c]: [number[], number[]] = [[], []];
      for (let i = 0; i < n; i++) {
        const [x0, x1] = [-w / 2 + (w * i) / n, -w / 2 + (w * (i + 1)) / n];
        const s = i % 2 ? c : a;
        const [z0, zm, z1] = [-d / 2 - 0.15, 0, d / 2 + 0.15];
        quad(s, [x0, h + 0.36, z0], [x0, h + 0.05, zm], [x1, h + 0.05, zm], [x1, h + 0.36, z0]);
        quad(s, [x0, h + 0.05, zm], [x0, h + 0.02, z1], [x1, h + 0.02, z1], [x1, h + 0.05, zm]);
        quad(s, [x0, h + 0.02, z1], [x0, h - 0.24, z1], [x1, h - 0.24, z1], [x1, h + 0.02, z1]);
      }
      soup(b, a, color);
      if (stripe !== undefined) soup(b, c, stripe);
    });
  });
}

/** Donkeys on their way along the bank, one behind the other toward rotY. */
export function donkeys(b: Builder, at: Vec3, rotY: number, n: number, load?: number): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      const d = -i * 2.1;
      donkey(b, [at[0] + Math.sin(rotY) * d, at[1], at[2] + Math.cos(rotY) * d], rotY, { panniers: load ?? true, color: [0x8c857c, 0x9a8f80, 0x756e68][i % 3] });
    }
  });
}

/** A plank from the bank to a boat's side. */
export function plank(b: Builder, p: Vec3, q: Vec3, w = 0.55): void {
  return b.loose(() => {
    b.beam(p, q, w, 0.08, P.oak);
  });
}
