import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for Ford and Bridge. The road (or the line) runs along Z through the origin; +Z is the
 * town's bank, the south. The wadi runs along X between z = -6 and 6 and flows to -X, so cutwaters stand
 * at +X. Banks are at y = 0. The engine lays water at y = -1.2 over the whole bed: `wadi` covers it with
 * gravel and leaves only a trickle open. In the gallery the banks are cut sheer at z = ±6; in the town
 * they slope from about ±8 to the bed, 2.4 m down. Whatever stands there suits both: it reaches down to
 * FOOT, and nothing dips below y = 0 outside z = ±6.
 */
export const HALF = 6;
export const WATER = -1.2;
export const BED = -1.05;
export const FOOT = -2.5;
/** Open ground of the wadi's banks: dry grass and low scrub. */
export const GROUND = mix(P.bathaScrub, P.summerGrass, 0.5);
/** Trodden earth. */
export const WAY = mix(P.earth, P.summerGrass, 0.45);

export type ZY = [number, number];
export type Line = (z: number) => number;

/** The town's own bank at z, for a river of this half-width. */
function natural(z: number): number {
  const t = Math.min(1, Math.max(0, (Math.abs(z) - (HALF - 1.8)) / 4.3));
  return -2.4 * (1 - t * t * (3 - 2 * t));
}

export function steps(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** A straight-line profile through [z, y] points in ascending z; level beyond the ends. */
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

/** A hump h high in the middle: rounded out to z = ±c, then an even slope to the ground at ±end. */
export function hump(h: number, c: number, end: number): Line {
  const s = h / (end - c / 2);
  return (z) => (Math.abs(z) < c ? h - (s * z * z) / (2 * c) : Math.max(0, s * (end - Math.abs(z))));
}

// ------------------------------------------------------------------ triangles

export function quad(out: number[], a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Add a flat [x, y, z, ...] list of triangles as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, ...o });
}

/** Append an axis-aligned box, without its underside unless asked. */
export function boxSoup(out: number[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
  quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
  quad(out, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  quad(out, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  quad(out, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  quad(out, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  if (bottom) quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
}

/** Append a flat bar in a plane of constant x, seen from both sides. */
export function webBar(out: number[], x: number, p: ZY, q: ZY, w: number): void {
  const dz = q[0] - p[0];
  const dy = q[1] - p[1];
  const l = Math.hypot(dz, dy);
  const nz = (-dy / l) * (w / 2);
  const ny = (dz / l) * (w / 2);
  quad(out, [x, p[1] + ny, p[0] + nz], [x, q[1] + ny, q[0] + nz], [x, q[1] - ny, q[0] - nz], [x, p[1] - ny, p[0] - nz]);
}

/** A band between two curves from z0 to z1, `width` thick along X at x, with joints at the given z or in n lengths. */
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

/** A flat strip lying on a roadway (a line, a wheel track, a surface). */
export function strip(b: Builder, x0: number, x1: number, zs: number[], f: Line, color: number): void {
  const s: number[] = [];
  for (let i = 0; i < zs.length - 1; i++) quad(s, [x0, f(zs[i]), zs[i]], [x0, f(zs[i + 1]), zs[i + 1]], [x1, f(zs[i + 1]), zs[i + 1]], [x1, f(zs[i]), zs[i]]);
  soup(b, s, color);
}

/** Walkable strips along a roadway w wide. */
export function decks(b: Builder, w: number, f: Line, z0: number, z1: number, n: number): void {
  const d = (z1 - z0) / n;
  for (let i = 0; i < n; i++) b.deck(w, d + 0.02, f(z0 + (i + 0.5) * d), { at: [0, 0, z0 + (i + 0.5) * d] });
}

/** Extrude an outline drawn in elevation (z along the road, y up) across the road, `width` along X. */
export function across(b: Builder, pts: ZY[], width: number, color: number, x = 0): void {
  b.extrude(pts.map(([z, y]) => [-z, y] as [number, number]), width, color, { at: [x, 0, 0], rotY: Math.PI / 2, jitter: false });
}

// ------------------------------------------------------------------ the wadi

/** A small repeatable noise, -1 to 1, that takes nothing from the builder's own random numbers. */
export const rough = (x: number, z: number) => {
  const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return (h - Math.floor(h)) * 2 - 1;
};

export interface WadiOpts {
  /** Half the width of the plot along the wadi. */
  X: number;
  /** Where the bank meets the bed. */
  toe?: number;
  /** z of the trickle at x. */
  trickle?: (x: number) => number;
  /** Half the width of a trodden way down to the bed. */
  ramp?: number;
}

/**
 * The bed and banks across the plot: gravel over the engine's water with a trickle left open, banks of
 * earth and stones. At the plot's edges it sinks into the ground and the water of the town's wadi.
 */
export function wadi(b: Builder, o: WadiOpts): void {
  const toe = o.toe ?? 4.2;
  const tr = o.trickle ?? ((x) => Math.sin(x * 0.4) * 0.8);
  const nx = Math.round((o.X * 2) / 1.5);
  const zs = [-9, -7.6, -6.05, -(6 + toe) / 2, -toe, ...steps(10, -toe + 0.5, toe - 0.5), toe, (6 + toe) / 2, 6.05, 7.6, 9];
  const xs = steps(nx, -o.X, o.X);
  const at = (i: number, j: number): Vec3 => {
    const edge = i === 0 || i === nx || j === 0 || j === zs.length - 1;
    const x = xs[i];
    let z = zs[j];
    const inBed = Math.abs(z) < toe - 0.01;
    // two rows of the grid follow the edges of the trickle, so that it runs clean
    const d = Math.abs(z);
    let y: number;
    if (!inBed) {
      const t = Math.min(1, Math.max(0, (d - toe) / (6 - toe)));
      y = BED + (0.04 - BED) * t * t * (3 - 2 * t);
      if (d < 6 && d > toe && !edge) y += rough(i, j) * 0.08;
    } else {
      y = BED + rough(i, j) * 0.045;
      const off = z - tr(x);
      if (Math.abs(off) < 0.62) y = -1.36;
    }
    if (d > 7) y = -0.01;
    // (towards the ends the made bank runs out into the natural one, which is lower and less steep)
    const out = Math.min(1, Math.max(0, (Math.abs(x) - o.X + 4.6) / 3.1));
    if (!inBed && out > 0) y += (Math.max(BED, natural(z) + 0.03) - y) * out;
    // the ends die into the natural ground, and into the water
    if (edge) y = Math.min(y - 0.35, natural(z) - 0.12);
    if (!edge && inBed) z += rough(j, i) * 0.12;
    return [x, y, z];
  };
  const bag: Record<string, number[]> = { bank: [], stone: [], bed: [], wet: [], path: [] };
  for (let i = 0; i < nx; i++) for (let j = 0; j < zs.length - 1; j++) {
    const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)] as const;
    const y = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const mx = (xs[i] + xs[i + 1]) / 2;
    const mz = (zs[j] + zs[j + 1]) / 2;
    const k = o.ramp && Math.abs(mx) < o.ramp && Math.abs(mz) > toe - 0.6 ? 'path' : Math.abs(mz) > 6 ? 'bank' : Math.abs(mz) > toe ? (rough(i, j) > 0.1 ? 'stone' : 'bank') : y < -1.12 ? 'wet' : 'bed';
    quad(bag[k], q[0], q[1], q[2], q[3]);
  }
  soup(b, bag.bank, GROUND);
  soup(b, bag.stone, mix(GROUND, P.wadiGravel, 0.4));
  soup(b, bag.bed, P.wadiGravel);
  soup(b, bag.wet, mix(P.wadiGravel, P.mud, 0.35));
  soup(b, bag.path, WAY);
  // the bed can be walked on
  b.deck(o.X * 2 - 1, toe * 2, BED, { at: [0, 0, 0] });
  for (const s of [-1, 1]) for (const t of [0.25, 0.75]) b.deck(o.X * 2 - 1, (6 - toe) / 2 + 0.05, BED * (1 - t), { at: [0, 0, s * (toe + (6 - toe) * t)] });
}

/** Boulders at the given [x, z, radius] places, sitting on the bed or the bank. */
export function boulders(b: Builder, list: [number, number, number][], toe = 4.2): void {
  for (const [x, z, r] of list) {
    const t = Math.min(1, Math.max(0, (Math.abs(z) - toe) / (6 - toe)));
    b.blob(r, b.pick([P.fieldStone, tint(P.mizziLimestone, -0.05), P.wadiGravel]), { at: [x, BED * (1 - t) + r * 0.25, z], stretch: [1.2, 0.7, 1], detail: 0, rotY: b.range(0, 3) });
  }
}

/** A tamarisk: a loose grey-green bush of leaning sprays, h high. */
export function tamariskBush(b: Builder, x: number, z: number, h: number): void {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + b.range(0, 0.5);
    const lean = i ? 0.42 : 0;
    const k = i ? b.range(0.62, 0.85) : 1;
    const top = [x + Math.sin(a) * lean * h, h * k * 0.62, z + Math.cos(a) * lean * h] as Vec3;
    b.beam([x, 0, z], top, 0.07, 0.07, P.bark, { jitter: false });
    b.blob(h * 0.2, mix(P.oliveLeaf, P.bathaScrub, b.range(0.1, 0.7)), { at: top, stretch: [1, 1.75 * k, 1], detail: 0, rot: [Math.cos(a) * lean, 0, -Math.sin(a) * lean] });
  }
}

/** A clump of reeds and rushes. */
export function reeds(b: Builder, x: number, z: number, n = 7): void {
  const s: number[] = [];
  for (let k = 0; k < n * 2; k++) {
    const [px, pz] = [x + b.range(-0.7, 0.7), z + b.range(-0.35, 0.35)];
    const h = b.range(0.9, 1.9);
    const a = b.range(0, Math.PI);
    const [dx, dz] = [Math.cos(a) * 0.07, Math.sin(a) * 0.07];
    const [lx, lz] = [b.range(-0.25, 0.25), b.range(-0.25, 0.25)];
    s.push(px - dx, -1.3, pz - dz, px + dx, -1.3, pz + dz, px + lx, BED + h, pz + lz);
  }
  soup(b, s, mix(P.reed, P.leaf, 0.35));
}

// ------------------------------------------------------------------ arched masonry

/** An opening of a bridge: centre, half span, level of the springing, rise. A rise equal to `a` is a half circle. */
export interface Arch { z: number; a: number; ys: number; rise: number }

/** Half the width of an arch at y, with `r` added all round (the back of a ring of stones). Zero above its crown. */
function halfAt(A: Arch, y: number, r: number): number {
  if (y <= A.ys) return A.a + r;
  const R = (A.a * A.a + A.rise * A.rise) / (2 * A.a);
  const k = (R + r) ** 2 - (y - A.ys) ** 2;
  return k <= 0 ? 0 : Math.max(0, A.a - R + Math.sqrt(k));
}
/** Points of the arch's curve, from the left springer over the crown to the right one. */
function curve(A: Arch, r: number, n: number): ZY[] {
  const R = (A.a * A.a + A.rise * A.rise) / (2 * A.a);
  const top = Math.acos(Math.min(1, (R - A.a) / (R + r)));
  const right: ZY[] = Array.from({ length: n + 1 }, (_, i) => {
    const t = (top * i) / n;
    return [A.a - R + Math.cos(t) * (R + r), A.ys + Math.sin(t) * (R + r)];
  });
  return [...right.map(([u, y]) => [A.z - u, y] as ZY), ...right.slice(0, -1).reverse().map(([u, y]) => [A.z + u, y] as ZY)];
}

export interface ArchedOpts {
  /** Overall width of the masonry, and its ends. */
  w: number;
  z0: number;
  z1: number;
  /** The roadway, and the top of the faces (the parapet, where there is one). */
  road: Line;
  top: Line;
  arches: Arch[];
  ring: number;
  course: number;
  stone: number;
  color: number;
  /** Colours the blocks are drawn from. */
  blocks: number[];
  voussoir: number;
  seed: number;
}

/**
 * The body of a stone bridge: one solid with its arches cut through it, both faces laid in courses that
 * stop at a ring of wedge-shaped stones round each arch.
 */
export function archedBody(b: Builder, o: ArchedOpts): void {
  const N = 7;
  const out: ZY[] = [[o.z0, FOOT]];
  for (const A of o.arches) out.push([A.z - A.a, FOOT], ...curve(A, 0, N), [A.z + A.a, FOOT]);
  out.push([o.z1, FOOT]);
  for (const z of steps(16, o.z1, o.z0)) out.push([z, o.road(z) - 0.03]);
  across(b, out, o.w, tint(o.color, -0.09));

  const bags = o.blocks.map(() => [] as number[]);
  const wedge: number[][] = [[], []];
  for (const k of [-1, 1]) {
    const x = k * (o.w / 2 + 0.03);
    const face = (T: number[], p: ZY[]) => quad(T, [x, p[0][1], p[0][0]], [x, p[1][1], p[1][0]], [x, p[2][1], p[2][0]], [x, p[3][1], p[3][0]]);
    let row = 0;
    const hi = Math.max(...steps(20, o.z0, o.z1).map(o.top));
    for (let y = -1.35; y < hi; y += o.course, row++) {
      const [ya, yb] = [y + 0.025, y + o.course];
      // the free lengths of this course, at its foot and at its head
      const at = (yy: number) => {
        const v = [o.z0];
        for (const A of o.arches) { const h = halfAt(A, yy, o.ring * 0.9); v.push(A.z - h, A.z + h); }
        return [...v, o.z1];
      };
      const [lo, up] = [at(ya), at(yb)];
      for (let j = 0; j < lo.length; j += 2) {
        const c = (z: number, v: number[]) => Math.min(v[j + 1], Math.max(v[j], z));
        const first = Math.floor((o.z0 - 1) / o.stone) * o.stone + (row % 2) * o.stone * 0.5;
        for (let z = first, i = 0; z < o.z1; z += o.stone, i++) {
          const wob = (n: number) => rough(n + row * 3.1, o.seed + k) * o.stone * 0.16;
          const [a, e] = [z + wob(i), z + o.stone + wob(i + 1) - 0.03];
          const p: ZY[] = [[c(a, lo), ya], [c(e, lo), ya], [c(e, up), yb], [c(a, up), yb]];
          if (p[1][0] - p[0][0] < 0.02 && p[2][0] - p[3][0] < 0.02) continue;
          const mid = (p[0][0] + p[1][0]) / 2;
          if (Math.abs(mid) > 7 && yb < 0.05) continue;
          for (const q of p) q[1] = Math.min(q[1], o.top(q[0]));
          if (p[2][1] - p[1][1] < 0.03 && p[3][1] - p[0][1] < 0.03) continue;
          face(bags[Math.floor(((rough(i * 1.7 + row, o.seed * 3 + k) + 1) / 2) * 0.999 * bags.length)], p);
        }
      }
    }
    for (const A of o.arches) {
      const n = Math.max(5, Math.round((A.a * 1.7) / 0.62));
      const [i0, i1] = [curve(A, 0, n), curve(A, o.ring, n)];
      for (let i = 0; i < i0.length - 1; i++) {
        const xx = k * (o.w / 2 + 0.06);
        const T = wedge[i % 2];
        quad(T, [xx, i0[i][1], i0[i][0]], [xx, i0[i + 1][1], i0[i + 1][0]], [xx, i1[i + 1][1], i1[i + 1][0]], [xx, i1[i][1], i1[i][0]]);
        // its edge, turned back to the face
        quad(T, [xx, i0[i][1], i0[i][0]], [xx, i0[i + 1][1], i0[i + 1][0]], [xx - k * 0.1, i0[i + 1][1], i0[i + 1][0]], [xx - k * 0.1, i0[i][1], i0[i][0]]);
      }
    }
  }
  bags.forEach((s, i) => soup(b, s, o.blocks[i]));
  soup(b, wedge[0], o.voussoir);
  soup(b, wedge[1], tint(o.voussoir, -0.045));
}

/** A pointed cutwater on the +X face at x, `h2` half as wide as its pier, `len` long, in courses under a sloping cap. */
export function cutwater(b: Builder, x: number, z: number, h2: number, len: number, top: number, cap: number, course: number, color: number): void {
  const s: number[][] = [[], []];
  let i = 0;
  for (let y = -1.35 - course * 2; y < top - 0.01; y += course, i++) {
    const y1 = Math.min(top, y + course);
    for (const k of [-1, 1]) quad(s[i % 2], [x, y, z + k * h2], [x + len, y, z], [x + len, y1, z], [x, y1, z + k * h2]);
  }
  const c: number[] = [];
  for (const k of [-1, 1]) c.push(x, top, z + k * (h2 + 0.06), x + len + 0.08, top, z, x, cap, z);
  soup(b, s[0], color);
  soup(b, s[1], tint(color, -0.05));
  soup(b, c, tint(color, 0.03));
}

/** Paving of slabs over a roadway from z0 to z1: courses across the way, the joints showing the bed below. */
export function paving(b: Builder, w: number, z0: number, z1: number, f: Line, size: number, colors: number[], bed: number, lift = 0.03): void {
  strip(b, -w / 2, w / 2, steps(12, z0, z1), f, bed);
  const bags = colors.map(() => [] as number[]);
  const n = Math.round((z1 - z0) / size);
  const m = Math.max(2, Math.round(w / (size * 1.25)));
  for (let i = 0; i < n; i++) {
    const [a, c] = [z0 + ((z1 - z0) * i) / n + 0.03, z0 + ((z1 - z0) * (i + 1)) / n - 0.03];
    let x = -w / 2;
    for (let j = 0; j < m; j++) {
      const e = j === m - 1 ? w / 2 : -w / 2 + ((j + 1 + rough(i, j) * 0.24) * w) / m;
      const T = bags[Math.floor(((rough(i * 2.3, j * 5.1) + 1) / 2) * 0.999 * bags.length)];
      quad(T, [x + 0.03, f(a) + lift, a], [x + 0.03, f(c) + lift, c], [e - 0.03, f(c) + lift, c], [e - 0.03, f(a) + lift, a]);
      x = e;
    }
  }
  bags.forEach((s, i) => soup(b, s, colors[i]));
}
