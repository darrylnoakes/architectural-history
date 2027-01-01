import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "High Place and Temple".
 *
 * On the mound the front (+Z) looks east, so the row of stones along X runs north (+X) to south.
 * `stoneRow` is the set piece: the same ten stones and hollowed block, with fixed numbers and no
 * b.rand(), in `standing-stones` (y 0), in `raised-temple` (y 0, with `bank` heaped round them) and in
 * `dug-high-place` (on the floor of the pit).
 */

/** A fixed pseudo-random number 0..1 for a pair of numbers: the same on every plot. */
export function hash(i: number, j = 0): number {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

/** Middle line of the row (the middle stones stand a little further forward) and the block with the hollow. */
export const ROW_Z = 5.5;
export const rowZ = (x: number) => ROW_Z + 0.75 * (1 - (x / 8.5) ** 2);
export const BASIN: Vec3 = [0.05, 0, 8.05];

interface Stone { x: number; h: number; w: number; d: number; form: 'pillar' | 'slab'; head: 'round' | 'flat' | 'point'; seed: number; lean: number; turn: number; tone: number }
export const STONES: Stone[] = [
  { x: -8.5, h: 2.35, w: 0.95, d: 0.62, form: 'slab', head: 'round', seed: 11, lean: 0.06, turn: 0.1, tone: 0.0 },
  { x: -6.65, h: 1.65, w: 0.7, d: 0.55, form: 'pillar', head: 'round', seed: 12, lean: -0.03, turn: -0.2, tone: 0.03 },
  { x: -4.85, h: 2.9, w: 0.98, d: 0.7, form: 'pillar', head: 'flat', seed: 23, lean: -0.1, turn: 0.15, tone: -0.03 },
  { x: -2.95, h: 2.1, w: 1.15, d: 0.6, form: 'slab', head: 'flat', seed: 14, lean: 0.05, turn: -0.08, tone: 0.015 },
  { x: -1.2, h: 2.7, w: 0.85, d: 0.72, form: 'pillar', head: 'round', seed: 35, lean: 0.08, turn: 0.3, tone: -0.015 },
  { x: 1.2, h: 3.25, w: 1.1, d: 0.8, form: 'pillar', head: 'round', seed: 16, lean: -0.06, turn: -0.1, tone: 0.005 },
  { x: 2.95, h: 2.2, w: 0.75, d: 0.6, form: 'pillar', head: 'point', seed: 17, lean: 0.1, turn: 0.2, tone: -0.04 },
  { x: 4.9, h: 2.5, w: 1.2, d: 0.62, form: 'slab', head: 'round', seed: 28, lean: -0.05, turn: 0.05, tone: 0.02 },
  { x: 6.7, h: 1.9, w: 0.85, d: 0.7, form: 'pillar', head: 'flat', seed: 19, lean: 0.03, turn: -0.25, tone: -0.02 },
  { x: 8.5, h: 3.05, w: 1.0, d: 0.75, form: 'pillar', head: 'round', seed: 20, lean: 0.09, turn: 0.12, tone: 0.01 },
];

/**
 * One rough monolith: an unsquared block whose outline changes from its foot to its head, with a few flat
 * breaks and an uneven top. (The kit's `standingStone` is too even for the piece the whole plot is about.)
 */
function monolith(b: Builder, s: Stone, y: number, color: number): void {
  const n = 9, levels = [-0.03, 0.12, 0.3, 0.5, 0.69, 0.85, 0.95], P3: Vec3[][] = [], h1 = (i: number, j: number) => hash(s.seed + i * 3.7, j * 1.9 + s.seed);
  // an uneven many-sided outline, and up the stone a slow drift of its middle and width
  const out = Array.from({ length: n }, (_, j) => 0.8 + 0.34 * h1(1, j)), off = Array.from({ length: n }, (_, j) => ((j + 0.55 * h1(2, j)) / n) * Math.PI * 2);
  const taper = s.head === 'point' ? [1, 1.04, 0.98, 0.88, 0.74, 0.54, 0.32] : s.head === 'flat' ? [0.94, 1, 1.03, 1, 0.95, 0.9, 0.76] : [0.98, 1.05, 1, 0.95, 0.87, 0.72, 0.46];
  levels.forEach((v, i) => {
    const dx = s.lean * v + s.w * 0.09 * (h1(4, i) - 0.5) * Math.min(1, v * 3), dz = s.d * 0.12 * (h1(5, i) - 0.5) * Math.min(1, v * 3);
    P3.push(off.map((a, j) => {
      const sn = Math.sin(a), cs = Math.cos(a), sq = 1 / Math.pow(Math.abs(sn) ** 3.4 + Math.abs(cs) ** 3.4, 1 / 3.4);
      const r = taper[i] * out[j] * (1 + 0.17 * (h1(10 + i, j) - 0.5)) * sq;
      return [dx + (sn * r * s.w) / 2, y + s.h * (v + (i > 1 ? 0.045 * (h1(20 + i, j) - 0.6) : 0)), dz + (cs * r * s.d) / 2];
    }));
  });
  const v: number[] = [], t = (a: Vec3, c: Vec3, d: Vec3) => v.push(...a, ...c, ...d);
  for (let i = 0; i + 1 < P3.length; i++) for (let j = 0; j < n; j++) {
    const k = (j + 1) % n, A = P3[i][j], B = P3[i][k], C = P3[i + 1][k], D = P3[i + 1][j];
    if ((i + j) % 2) { t(A, B, C); t(A, C, D); } else { t(A, B, D); t(B, C, D); }
  }
  // the head: a peak set off the middle
  const top = P3[P3.length - 1], peak: Vec3 = [s.lean + s.w * 0.14 * (h1(6, 1) - 0.5), y + s.h, s.d * 0.1 * (h1(6, 2) - 0.5)];
  for (let j = 0; j < n; j++) t(top[j], top[(j + 1) % n], peak);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  b.add(g, color, { at: [s.x, 0, rowZ(s.x)], rotY: s.turn, jitter: false });
}

/** Field stones of a pavement, showing where the plaster has worn off it: flat, uneven and close together. */
export function cobbles(b: Builder, patches: [x: number, z: number, rx: number, rz: number][], y: number, color: number): void {
  const bags: number[][] = [[], [], []];
  patches.forEach(([cx, cz, rx, rz], p) => {
    const step = 0.52, nx = Math.ceil(rx / step), nz = Math.ceil(rz / step);
    for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) {
      const k = (i + 40) * 97 + (j + 40) * 13 + p * 7, x = cx + (i + (j % 2 ? 0.5 : 0) + 0.3 * (hash(k, 1) - 0.5)) * step, z = cz + (j + 0.3 * (hash(k, 2) - 0.5)) * step;
      if (Math.hypot((x - cx) / rx, (z - cz) / rz) > 0.78 + 0.32 * hash(k, 3)) continue;
      const bag = bags[k % 3], m = 6, r = step * (0.5 + 0.08 * hash(k, 4)), top = y + 0.035 + 0.035 * hash(k, 5), a0 = hash(k, 6) * 6;
      const q = (e: number, w: number, h: number) => { const a = a0 + ((e % m) / m) * Math.PI * 2, rr = r * w * (0.82 + 0.3 * hash(k, 10 + (e % m))); bag.push(x + Math.sin(a) * rr * 1.1, h, z + Math.cos(a) * rr); };
      for (let e = 0; e < m; e++) {
        bag.push(x, top + 0.01, z); q(e, 0.8, top); q(e + 1, 0.8, top);
        q(e, 1, y - 0.02); q(e + 1, 1, y - 0.02); q(e + 1, 0.8, top);
        q(e, 1, y - 0.02); q(e + 1, 0.8, top); q(e, 0.8, top);
      }
    }
  });
  bags.forEach((v, i) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    b.add(g, tint(color, [0.03, -0.02, 0][i]), { jitter: false });
  });
}

/** The ten stones and the hollowed block, standing on a floor at `y`. `old`: grey with weather. */
export function stoneRow(b: Builder, y = 0, old = false): void {
  return b.lasting(() => {
    const base = old ? mix(P.mizziLimestone, P.fieldStone, 0.55) : P.mizziLimestone, q = { jitter: false as const };
    STONES.forEach((s, i) => {
      const z = rowZ(s.x);
      monolith(b, s, y, tint(base, s.tone));
      // small stones wedged round the foot
      for (let k = 0; k < 3; k++) {
        const a = hash(i, k) * 6.28;
        b.blob(0.17 + 0.08 * hash(k, i), tint(P.fieldStone, 0.05 * (hash(i, k + 5) - 0.5)), { at: [s.x + Math.sin(a) * s.w * 0.62, y + 0.05, z + Math.cos(a) * s.d * 0.72], stretch: [1.2, 0.7, 1], detail: 0, ...q });
      }
      b.collider(s.w, s.d, { at: [s.x, 0, z] });
    });
    // ---- the squared block, 1.85 by 1.5 m, with a square hollow in its top
    const [bx, , bz] = BASIN, W = 1.85, D = 1.5, H = 0.78, w = 0.88, d = 0.62, c = tint(base, 0.025);
    b.box(W, H - 0.4, D, c, { at: [bx, y, bz], ...q });
    b.sym((s) => {
      b.box((W - w) / 2, 0.4, D, c, { at: [bx + (s * (W + w)) / 4, y + H - 0.4, bz], ...q });
      b.box(w, 0.4, (D - d) / 2, c, { at: [bx, y + H - 0.4, bz + (s * (D + d)) / 4], ...q });
    });
    b.box(w, 0.02, d, tint(base, -0.16), { at: [bx, y + H - 0.4, bz], ...q });
    b.collider(W, D, { at: [bx, 0, bz] });
  });
}

/** A sheet of ground whose height is `f(x, z)`, over a rectangle: banks, heaps and rubbish. */
export function heap(b: Builder, x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, color: number, f: (x: number, z: number) => number): void {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  b.solid(() => b.add(g, color, { jitter: false }));
}

/** A round heap of tipped earth, r across the foot and h high. */
export function spoil(b: Builder, x: number, z: number, rx: number, rz: number, h: number, color: number, seed: number): void {
  heap(b, x - rx, x + rx, z - rz, z + rz, 9, 7, color, (px, pz) => {
    const r = Math.hypot((px - x) / rx, (pz - z) / rz);
    return r >= 0.97 ? -0.08 : h * (1 - r) ** 0.8 * (0.8 + 0.4 * hash(Math.round(px * 7) + seed, Math.round(pz * 7)));
  });
}

/** A small flame of an oil lamp or a hearth, with its pool of light. */
export function flame(b: Builder, at: Vec3, s: number, pool: number): void {
  return b.loose(() => {
    b.cone(0.1 * s, 0.24 * s, P.windowLit, { at, segs: 5, jitter: false });
    if (pool) b.light([at[0], 0.05, at[2]], pool, 0xffb060);
  });
}

/** A pottery stand with its bowl, 0.8 m high. */
export function offeringStand(b: Builder, at: Vec3, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[0.17, 0], [0.1, 0.18], [0.09, 0.55], [0.12, 0.62], [0.24, 0.74], [0.22, 0.75], [0, 0.68]], tint(color, 0.04), { at, segs: 8, jitter: false });
  });
}
