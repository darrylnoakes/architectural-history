import type { Builder } from './builder';
import { P, tint } from './palette';
import { wheel } from './prop-parts';
import { mulberry32 } from './rng';
import { IDENT, TAU, Tris, frame, tbox, tflat, tprism, turn, type Frame, type V, type V2 } from './tris';

/**
 * Trees, beasts, stones, tents and vehicles of a town in the foothills between Jerusalem and the coast.
 * Functions that take the builder, like the Egyptian and Indian props; animals and vehicles face local +Z.
 * None is walkable or solid by itself. No faces and no writing on any of them.
 */

type At = [number, number, number];
const STILL = { jitter: false as const };
/** Dark things that must not light up at night. */
const DARK = { jitter: false as const, glow: false };

const add = (b: Builder, T: Tris, c: number, o: { jitter?: boolean; glow?: boolean } = STILL) => {
  if (!T.empty) b.add(T.geometry(), c, o);
};

/** A tapering limb from p to q, round whichever way it points. */
function limb(T: Tris, p: V, q: V, r0: number, r1: number, sides = 5) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, [x, y, z] = d.map((v) => v / l);
  const h = Math.hypot(x, z), u: V = h > 1e-4 ? [z / h, 0, -x / h] : [1, 0, 0], w: V = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const c = (v: V, r: number, k: number): V => { const a = ((k + 0.5) / sides) * TAU, s = Math.sin(a) * r, e = Math.cos(a) * r; return [v[0] + u[0] * s + w[0] * e, v[1] + u[1] * s + w[1] * e, v[2] + u[2] * s + w[2] * e]; };
  for (let j = 0; j < sides; j++) T.quad(c(p, r0, j), c(p, r0, j + 1), c(q, r1, j + 1), c(q, r1, j));
}

/** A lump of leaves: an uneven ball, flatter below. About 2 × segs × 4 triangles. */
function lump(T: Tris, rnd: () => number, c: V, rx: number, ry: number, rz = rx, segs = 7, rough = 0.26) {
  const rows = [-0.72, -0.1, 0.5, 0.86], ring = rows.map((s, i) => Array.from({ length: segs }, (_, k): V => {
    const a = ((k + (i % 2) * 0.5) / segs) * TAU, r = Math.sqrt(1 - s * s) * (1 - rough / 2 + rnd() * rough);
    return [c[0] + Math.sin(a) * r * rx, c[1] + (s + (rnd() - 0.5) * rough * 0.5) * ry * (s < 0 ? 0.75 : 1), c[2] + Math.cos(a) * r * rz];
  }));
  for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < segs; k++) {
    const e = (k + 1) % segs, up = i % 2 ? e : k;
    if (i % 2 === 0) { T.tri(ring[i][k], ring[i][e], ring[i + 1][k]); T.tri(ring[i][e], ring[i + 1][e], ring[i + 1][k]); }
    else { T.tri(ring[i][k], ring[i][e], ring[i + 1][up]); T.tri(ring[i][k], ring[i + 1][up], ring[i + 1][k]); }
  }
  for (let k = 0; k < segs; k++) { T.tri(ring[3][k], ring[3][(k + 1) % segs], [c[0], c[1] + ry, c[2]]); T.tri(ring[0][k], ring[0][(k + 1) % segs], [c[0], c[1] - ry * 0.62, c[2]]); }
}

// ------------------------------------------------------------------ trees and plants

export interface LevantTreeOpts { seed?: number; rotY?: number; color?: number }

/** An olive: a short thick trunk that divides low, and a wide open crown of grey-green. `ancient` (300 years and more) has a hollow, twisted bole. 200 to 330 triangles. */
export function oliveTree(b: Builder, h: number, at: At, o?: LevantTreeOpts & { ancient?: boolean }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 419 + 3), old = !!o?.ancient, c = o?.color ?? P.oliveLeaf;
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), A = new Tris(), C = new Tris(), bark = 0x8a7c68, r = h * (old ? 0.17 : 0.075), n = old ? 4 : 3, fork = h * (old ? 0.3 : 0.34);
      if (old) {
        // the bole: several stems grown into one, turning as they rise, with a dark cleft
        const rows = 5, m = 9, p = (i: number, k: number): V => { const v = i / (rows - 1), a = (k / m) * TAU + v * 0.9, q = r * (1.18 - 0.5 * v + 0.35 * v * v) * (k % 3 === 0 ? 0.74 : 1.06); return [Math.sin(a) * q, v * fork, Math.cos(a) * q]; };
        for (let i = 0; i + 1 < rows; i++) for (let k = 0; k < m; k++) T.quad(p(i, k), p(i, (k + 1) % m), p(i + 1, (k + 1) % m), p(i + 1, k));
        const D = new Tris(), f = frame([0, 0, 0], 0.5);
        D.quad(f(-r * 0.2, 0.05, r * 1.16), f(r * 0.22, 0.05, r * 1.16), f(r * 0.12, fork * 0.62, r * 1.0), f(-r * 0.05, fork * 0.62, r * 1.0));
        add(b, D, tint(bark, -0.25), DARK);
      } else limb(T, [0, 0, 0], [h * 0.03, fork, 0], r * 1.3, r * 0.9, 6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rnd() * 0.7, R = h * (old ? 0.36 : 0.24) * (0.85 + rnd() * 0.3), q: V = [Math.sin(a) * R, h * (0.6 + rnd() * 0.1), Math.cos(a) * R];
        limb(T, [Math.sin(a) * r * 0.4, fork * 0.93, Math.cos(a) * r * 0.4], q, r * (old ? 0.42 : 0.62), r * 0.2, 4);
        lump(i % 2 ? A : C, rnd, [q[0] * 1.12, q[1] + h * 0.05, q[2] * 1.12], h * (old ? 0.31 : 0.26), h * 0.22);
      }
      lump(C, rnd, [0, h * 0.8, 0], h * (old ? 0.34 : 0.25), h * 0.2);
      add(b, T, bark); add(b, C, c); add(b, A, tint(c, -0.035));
    });
  });
}

/** A carob: a dense dark dome that comes down almost to the ground. About 190 triangles. */
export function carob(b: Builder, h: number, at: At, o?: LevantTreeOpts) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 733 + 5), c = o?.color ?? 0x44583a;
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), C = new Tris(), A = new Tris();
      limb(T, [0, 0, 0], [0, h * 0.4, 0], h * 0.08, h * 0.06, 6);
      lump(C, rnd, [0, h * 0.58, 0], h * 0.56, h * 0.42, h * 0.52, 9, 0.18);
      for (let i = 0; i < 2; i++) { const a = rnd() * TAU; lump(A, rnd, [Math.sin(a) * h * 0.24, h * 0.52, Math.cos(a) * h * 0.24], h * 0.38, h * 0.32, h * 0.38, 7, 0.2); }
      add(b, T, 0x6d5f50); add(b, C, c); add(b, A, tint(c, 0.03));
    });
  });
}

/** An evergreen or Tabor oak: a stout trunk under a broad, dark, uneven crown. About 280 triangles. */
export function oakTree(b: Builder, h: number, at: At, o?: LevantTreeOpts) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 557 + 9), c = o?.color ?? 0x55683c;
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), C = new Tris(), A = new Tris(), n = 4;
      limb(T, [0, 0, 0], [0, h * 0.36, 0], h * 0.07, h * 0.05, 6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rnd() * 0.8, R = h * (0.27 + rnd() * 0.08), q: V = [Math.sin(a) * R, h * (0.56 + rnd() * 0.12), Math.cos(a) * R];
        limb(T, [0, h * 0.33, 0], q, h * 0.035, h * 0.015, 4);
        lump(i % 2 ? A : C, rnd, q, h * 0.27, h * 0.2);
      }
      lump(C, rnd, [0, h * 0.77, 0], h * 0.33, h * 0.23);
      add(b, T, 0x6f6152); add(b, C, c); add(b, A, tint(c, 0.035));
    });
  });
}

/** An orange or lemon tree: a neat dark ball on a short stem. `fruit` adds dots of colour (true for oranges). 70 to 130 triangles. */
export function citrusTree(b: Builder, h: number, at: At, o?: LevantTreeOpts & { fruit?: boolean | number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 211 + 7);
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), C = new Tris(), F = new Tris(), r = h * 0.4, cy = h * 0.6;
      limb(T, [0, 0, 0], [0, h * 0.34, 0], h * 0.035, h * 0.03, 4);
      lump(C, rnd, [0, cy, 0], r, r * 1.02, r, 7, 0.14);
      if (o?.fruit) for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU * 2.4, s = -0.35 + (i / 12) * 1.1, k = Math.sqrt(Math.max(0, 1 - s * s)) * r * 1.0, e = 0.065, f = frame([Math.sin(a) * k, cy + s * r * 0.95, Math.cos(a) * k], a);
        const q: V[] = [f(0, -e, 0), f(e, 0, 0), f(0, e, 0), f(-e, 0, 0)], tip = f(0, 0, e);
        for (let j = 0; j < 4; j++) F.tri(q[j], q[(j + 1) % 4], tip);
      }
      add(b, T, 0x6e6152); add(b, C, o?.color ?? P.citrusLeaf); add(b, F, typeof o?.fruit === 'number' ? o.fruit : 0xdb8a35);
    });
  });
}

/** A row of vines `len` long along X: bushes on the ground (the old way), or trained on a low `trellis`. 34 triangles a vine. */
export function vineRow(b: Builder, len: number, at: At, rotY = 0, o?: { trellis?: boolean; h?: number; spacing?: number; seed?: number; color?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 89 + 1), tr = !!o?.trellis, n = Math.max(1, Math.round(len / (o?.spacing ?? (tr ? 1.5 : 1.9)))), s = len / n, h = o?.h ?? (tr ? 1.5 : 0.65), c = o?.color ?? P.vineLeaf;
    b.group({ at, rotY }, () => {
      const T = new Tris(), C = new Tris(), W = new Tris();
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + (i + 0.5) * s, y0 = tr ? h * 0.42 : 0.12, rx = tr ? s * 0.56 : s * 0.36, rz = tr ? 0.26 : s * 0.33, m = 6;
        limb(T, [x, 0, 0], [x + 0.05, y0 + 0.15, 0], 0.05, 0.04, 3);
        const ring = (y: number, k: number) => Array.from({ length: m }, (_, j): V => { const a = (j / m) * TAU, r = k * (0.8 + rnd() * 0.35); return [x + Math.sin(a) * rx * r, y, Math.cos(a) * rz * r]; });
        const A = ring(y0, 0.8), B = ring(y0 + (h - y0) * 0.55, 1.05), top: V = [x + (rnd() - 0.5) * 0.2, h * (0.94 + rnd() * 0.12), 0];
        for (let j = 0; j < m; j++) { C.quad(A[j], A[(j + 1) % m], B[(j + 1) % m], B[j]); C.tri(B[j], B[(j + 1) % m], top); }
      }
      if (tr) for (let i = 0; i <= n; i += 2) tbox(W, IDENT, -len / 2 + i * s - 0.035, -len / 2 + i * s + 0.035, 0, h + 0.12, -0.035, 0.035, true, false);
      add(b, T, 0x6b5844); add(b, C, c); add(b, W, 0x8c7a62);
    });
  });
}

/** A clump of prickly pear, planted as hedges round villages from about 1600: flat pads one on another, h high. A hedge is a run of clumps. About 130 triangles. */
export function pricklyPear(b: Builder, h: number, at: At, o?: LevantTreeOpts & { w?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 307 + 11), w = o?.w ?? h * 1.1, c = o?.color ?? 0x7d9160;
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), A = new Tris(), F = new Tris(), R = Math.min(0.32, h * 0.2);
      const pad = (S: Tris, x: number, y: number, z: number, yaw: number, lean: number, r: number) => {
        const f = frame([x, y, z], yaw), m = 6, p = (k: number, e: number): V => { const a = (k / m) * TAU, u = Math.sin(a) * r * 0.72, v = r - Math.cos(a) * r; return f(u + v * Math.sin(lean) * 0.7, v * Math.cos(lean), e); };
        for (const e of [0.035, -0.035]) { const mid = f(r * Math.sin(lean) * 0.7, r * Math.cos(lean), e * 1.6); for (let k = 0; k < m; k++) S.tri(p(k, 0), p(k + 1, 0), mid); }
        return f(2 * r * Math.sin(lean) * 0.62, 2 * r * Math.cos(lean) * 0.94, 0);
      };
      for (let i = 0; i < 4; i++) {
        let q: V = [((i + 0.5) / 4 - 0.5) * w * 0.75, -0.05, (rnd() - 0.5) * w * 0.3], y = rnd() * Math.PI;
        for (let k = 0; q[1] < h * 0.62 && k < 4; k++) {
          const l = (rnd() - 0.5) * 1.1, q0 = q;
          q = pad(k % 2 ? A : T, q[0], q[1], q[2], y, l, R * (1 - k * 0.1));
          if (k) pad(A, q0[0], q0[1], q0[2], y + 1, -l * 1.4 + 0.4, R * 0.75);
          y += 0.8 + rnd();
        }
        tbox(F, IDENT, q[0] - 0.03, q[0] + 0.03, q[1] - 0.02, q[1] + 0.06, q[2] - 0.03, q[2] + 0.03, true, false);
      }
      add(b, T, c); add(b, A, tint(c, 0.04)); add(b, F, 0xc87a4a);
    });
  });
}

/** A eucalyptus, planted by the colonies from the 1880s: a tall pale trunk and a thin, drooping crown high up. About 270 triangles. */
export function eucalyptus(b: Builder, h: number, at: At, o?: LevantTreeOpts) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 641 + 13), c = o?.color ?? 0x7e9478;
    b.group({ at, rotY: o?.rotY ?? rnd() * TAU }, () => {
      const T = new Tris(), C = new Tris(), A = new Tris(), k: V = [h * 0.02, h * 0.5, -h * 0.015], e: V = [-h * 0.015, h * 0.86, 0];
      limb(T, [0, 0, 0], k, h * 0.032, h * 0.024, 6); limb(T, k, e, h * 0.024, h * 0.008, 5);
      for (let i = 0; i < 5; i++) {
        const a = i * 2.3 + rnd(), y = h * (0.5 + i * 0.075), R = h * (0.17 - i * 0.012), q: V = [Math.sin(a) * R, y + h * 0.12, Math.cos(a) * R];
        limb(T, [k[0] * 0.5, y, 0], q, h * 0.012, h * 0.005, 3);
        lump(i % 2 ? A : C, rnd, [q[0], q[1] - h * 0.02, q[2]], h * 0.1, h * 0.12, h * 0.1, 6, 0.4);
      }
      lump(C, rnd, [e[0], h * 0.9, 0], h * 0.09, h * 0.1, h * 0.09, 6, 0.4);
      add(b, T, 0xc6bba8); add(b, C, c); add(b, A, tint(c, -0.03));
    });
  });
}

// ------------------------------------------------------------------ beasts

type Rib = [number, number, number, number]; // z, height of the middle, half-width, half-height
function trunk(T: Tris, R: Rib[], sides = 6) {
  const ring = ([z, y, w, h]: Rib): V[] => Array.from({ length: sides }, (_, k) => { const a = ((k + 0.5) / sides) * TAU; return [Math.sin(a) * w, y + Math.cos(a) * h, z]; });
  const A = R.map(ring);
  for (let i = 0; i + 1 < A.length; i++) for (let k = 0; k < sides; k++) T.quad(A[i][k], A[i][(k + 1) % sides], A[i + 1][(k + 1) % sides], A[i + 1][k]);
  for (const e of [A[0], A[A.length - 1]]) for (let k = 1; k + 1 < sides; k++) T.tri(e[0], e[k], e[k + 1]);
}
function fourLegs(T: Tris, y: number, x: number, zs: number[], w: number) {
  for (const z of zs) for (const s of [1, -1]) limb(T, [s * x, y, z], [s * x, 0, z], w * 1.25, w, 3);
}

/** A fat-tailed sheep: a woolly barrel, a darker head. About 95 triangles. */
export function sheep(b: Builder, at: At, rotY = 0, o?: { color?: number; head?: number; grazing?: boolean }) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Tris(), H = new Tris(), down = o?.grazing ? 0.42 : 0;
      trunk(T, [[-0.5, 0.56, 0.12, 0.13], [-0.38, 0.6, 0.23, 0.22], [0.05, 0.6, 0.26, 0.24], [0.36, 0.62, 0.21, 0.21], [0.46, 0.66, 0.12, 0.13]]);
      limb(T, [0, 0.55, -0.48], [0, 0.32, -0.53], 0.09, 0.05, 4);
      limb(H, [0, 0.72, 0.42], [0, 0.86 - down, 0.6], 0.1, 0.085, 4);
      limb(H, [0, 0.89 - down, 0.55], [0, 0.74 - down, 0.8], 0.085, 0.045, 5);
      for (const s of [1, -1]) H.tri([s * 0.05, 0.9 - down, 0.57], [s * 0.05, 0.84 - down, 0.59], [s * 0.2, 0.82 - down, 0.55]);
      fourLegs(H, 0.42, 0.12, [-0.32, 0.28], 0.032);
      add(b, T, o?.color ?? 0xd9cfba); add(b, H, o?.head ?? 0x6b5444);
    });
  });
}

/** A black goat with swept-back horns. About 95 triangles. */
export function goat(b: Builder, at: At, rotY = 0, o?: { color?: number; grazing?: boolean }) {
  return b.loose(() => {
    const c = o?.color ?? 0x3b332d;
    b.group({ at, rotY }, () => {
      const T = new Tris(), H = new Tris(), down = o?.grazing ? 0.42 : 0;
      trunk(T, [[-0.46, 0.62, 0.08, 0.12], [-0.34, 0.6, 0.15, 0.19], [0.1, 0.58, 0.18, 0.2], [0.36, 0.63, 0.12, 0.17]]);
      limb(T, [0, 0.66, 0.3], [0, 0.92 - down, 0.5], 0.09, 0.07, 4);
      limb(T, [0, 0.96 - down, 0.45], [0, 0.8 - down, 0.7], 0.075, 0.04, 5);
      limb(T, [0, 0.7, -0.45], [0, 0.82, -0.53], 0.03, 0.02, 3);
      for (const s of [1, -1]) { T.tri([s * 0.05, 0.96 - down, 0.47], [s * 0.05, 0.9 - down, 0.49], [s * 0.17, 0.82 - down, 0.46]); limb(H, [s * 0.035, 0.99 - down, 0.47], [s * 0.1, 1.17 - down, 0.33], 0.025, 0.01, 3); }
      fourLegs(T, 0.46, 0.09, [-0.32, 0.26], 0.028);
      add(b, T, c); add(b, H, 0x8a7d6a);
    });
  });
}

// ------------------------------------------------------------------ stones and yard things

/** A clay bread oven: a small dome open at the top, a stoke-hole in front and a glow of embers. About 75 triangles. */
export function tabun(b: Builder, at: At, rotY = 0, o?: { r?: number; color?: number; lit?: boolean }) {
  const r = o?.r ?? 0.45, c = o?.color ?? P.mudPlasterLevant;
  b.group({ at, rotY }, () => {
    const T = new Tris(), D = new Tris();
    turn(T, [[r, 0], [r * 0.98, r * 0.4], [r * 0.8, r * 0.8], [r * 0.5, r * 1.05], [r * 0.4, r * 1.02], [r * 0.4, r * 0.8]], 10);
    turn(D, [[r * 0.42, r * 0.82], [0, r * 0.82]], 10);
    tflat(D, (u, v, w) => [u, v, r * (0.985 - v * 0.1) + w], [[-r * 0.3, 0], [r * 0.3, 0], [r * 0.3, r * 0.3], [0, r * 0.48], [-r * 0.3, r * 0.3]], 0);
    add(b, T, c); add(b, D, 0x2f2a27, DARK);
    if (o?.lit) { const E = new Tris(); turn(E, [[r * 0.3, r * 0.84], [0, r * 0.84]], 8); b.add(E.geometry(), 0xe07a35, { jitter: false, glow: true }); }
  });
}

/** A round threshing floor of beaten earth or rock, with a heap of straw, spread sheaves and a sledge. About 110 triangles. */
export function threshingFloor(b: Builder, r: number, at: At, o?: { rotY?: number; color?: number; heap?: boolean; kerb?: boolean; seed?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 53 + 3), c = o?.color ?? P.nariChalk;
  b.group({ at, rotY: o?.rotY }, () => {
    const T = new Tris(), S = new Tris(), W = new Tris(), H = new Tris();
    turn(T, [[r + 0.25, -0.05], [r, 0.07], [0, 0.07]], 18);
    if (o?.kerb !== false) for (let i = 0; i < 18; i++) { const f = frame([0, 0, 0], ((i + 0.5) / 18) * TAU), w = r * 0.15, h = 0.13 + rnd() * 0.1; tbox(T, f, -w, w, 0, h, r - 0.12, r + 0.1, true, false); }
    const m = 12, a = Array.from({ length: m }, (_, i): V => { const k = (i / m) * TAU, q = r * (0.52 + rnd() * 0.24); return [Math.sin(k) * q, 0.1, Math.cos(k) * q]; });
    for (let i = 0; i < m; i++) S.tri(a[i], a[(i + 1) % m], [0, 0.13, 0]);
    if (o?.heap !== false) turn(H, [[r * 0.24, 0], [r * 0.19, r * 0.12], [r * 0.09, r * 0.22], [0, r * 0.25]], 9, r * 0.45, -r * 0.4, 0.08);
    const f = frame([-r * 0.42, 0.12, r * 0.25], 0.7);
    tprism(W, (u, v, w) => f(w, v, u), [[-0.8, 0.05], [0.7, 0.03], [1, 0.28], [0.95, 0.34], [0.68, 0.1], [-0.8, 0.11]], -0.38, 0.38);
    add(b, T, c); add(b, S, P.barleyField); add(b, H, tint(P.barleyField, 0.05)); add(b, W, P.cedarBeam);
  });
}

/** A stone roller for a flat mud roof, about 0.7 m long, its axis along X. 36 triangles. */
export function roofRoller(b: Builder, at: At, rotY = 0, o?: { len?: number; r?: number; color?: number }) {
  return b.loose(() => {
    const r = o?.r ?? 0.14, L = (o?.len ?? 0.7) / 2;
    b.group({ at, rotY }, () => {
      const T = new Tris(), n = 9, p = (i: number, x: number, k = 1): V => [x, r + Math.cos((i / n) * TAU) * r * k, Math.sin((i / n) * TAU) * r * k];
      for (let i = 0; i < n; i++) { T.quad(p(i, -L), p(i + 1, -L), p(i + 1, L), p(i, L)); for (const s of [L, -L]) T.tri(p(i, s), p(i + 1, s), [s, r, 0]); }
      add(b, T, o?.color ?? P.mizziLimestone);
    });
  });
}

/** A Roman milestone: a rough column on a square base, 1.8 m high unless told otherwise. 36 triangles. */
export function milestone(b: Builder, at: At, o?: { h?: number; color?: number; lean?: number; rotY?: number }) {
  return b.lasting(() => {
    const h = o?.h ?? 1.8, c = o?.color ?? P.mizziLimestone;
    b.group({ at, rotY: o?.rotY, rot: [0, 0, o?.lean ?? 0.03] }, () => {
      const T = new Tris();
      tbox(T, IDENT, -0.32, 0.32, 0, 0.42, -0.32, 0.32, true, false);
      turn(T, [[0.25, 0.42], [0.23, h], [0, h]], 9);
      add(b, T, c);
    });
  });
}

/** The disc that closed a tomb, standing on edge in its slot: it rolls along X, against the rock behind it (−Z). About 90 triangles. */
export function rollingStone(b: Builder, r: number, at: At, rotY = 0, o?: { slot?: number | false; color?: number }) {
  return b.lasting(() => {
    const c = o?.color ?? P.mizziLimestone, t = 0.26, L = o?.slot === false ? 0 : (o?.slot ?? r * 3.6);
    b.group({ at, rotY }, () => {
      const T = new Tris(), S = new Tris(), n = 16, y = r + 0.03, p = (i: number, k: number, z: number): V => [Math.sin((i / n) * TAU) * r * k, y + Math.cos((i / n) * TAU) * r * k, z];
      for (let i = 0; i < n; i++) { T.quad(p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, 1, t), p(i, 1, t)); for (const z of [0, t]) T.tri(p(i, 1, z), p(i + 1, 1, z), [0, y, z]); }
      if (L) { tbox(S, IDENT, -L / 2, L / 2, 0, r * 0.42, t + 0.06, t + 0.34, true, false); tbox(S, IDENT, -L / 2, L / 2, 0, 0.04, -0.05, t + 0.06, true, false); tbox(S, IDENT, L / 2 - 0.2, L / 2, 0, r * 0.7, -0.05, t + 0.06, true, false); }
      add(b, T, tint(c, 0.04)); add(b, S, tint(c, -0.03));
    });
  });
}

/** A small lidded stone box for bones, about 0.6 m long, with two plain rosettes. About 60 triangles. */
export function ossuary(b: Builder, at: At, rotY = 0, o?: { len?: number; color?: number; lid?: 'flat' | 'vaulted' | 'gabled' }) {
  return b.lasting(() => {
    const L = o?.len ?? 0.62, w = L * 0.44, h = L * 0.5, c = o?.color ?? P.nariChalk, lid = o?.lid ?? 'vaulted';
    b.group({ at, rotY }, () => {
      const T = new Tris(), D = new Tris(), K = new Tris(), X = L / 2;
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tbox(T, IDENT, sx * (X - 0.05) - 0.03, sx * (X - 0.05) + 0.03, 0, 0.05, sz * (w / 2 - 0.05) - 0.03, sz * (w / 2 - 0.05) + 0.03, true, false);
      tbox(T, IDENT, -X, X, 0.05, h, -w / 2, w / 2);
      const pr: V2[] = lid === 'flat' ? [[-w / 2, h], [w / 2, h], [w / 2, h + 0.05], [-w / 2, h + 0.05]] : lid === 'gabled' ? [[-w / 2 - 0.01, h], [w / 2 + 0.01, h], [0, h + w * 0.4]] : [[-w / 2 - 0.01, h], [w / 2 + 0.01, h], [w * 0.36, h + w * 0.22], [0, h + w * 0.32], [-w * 0.36, h + w * 0.22]];
      tprism(K, (u, v, x) => [x, v, u], pr, -X - 0.01, X + 0.01);
      for (const s of [1, -1]) { const r = h * 0.28, cx = s * X * 0.46, cy = h * 0.55; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, e = 0.3; D.tri([cx, cy, w / 2 + 0.004], [cx + Math.sin(a - e) * r, cy + Math.cos(a - e) * r, w / 2 + 0.004], [cx + Math.sin(a + e) * r, cy + Math.cos(a + e) * r, w / 2 + 0.004]); } }
      add(b, T, c); add(b, K, tint(c, 0.03)); add(b, D, tint(c, -0.16));
    });
  });
}

/** A stone coffin with a gabled lid and raised corners. About 60 triangles. */
export function sarcophagus(b: Builder, at: At, rotY = 0, o?: { len?: number; color?: number; garland?: boolean; lid?: boolean }) {
  return b.lasting(() => {
    const L = o?.len ?? 2.1, w = L * 0.4, h = L * 0.38, X = L / 2, c = o?.color ?? P.melekeLimestone;
    b.group({ at, rotY }, () => {
      const T = new Tris(), K = new Tris();
      tbox(K, IDENT, -X - 0.04, X + 0.04, 0, 0.12, -w / 2 - 0.04, w / 2 + 0.04, true, false);
      tbox(T, IDENT, -X, X, 0.12, h, -w / 2, w / 2, true, o?.lid !== false);
      if (o?.lid !== false) {
        tprism(T, (u, v, x) => [x, v, u], [[-w / 2 - 0.05, h], [w / 2 + 0.05, h], [w / 2 + 0.05, h + 0.09], [0, h + w * 0.36], [-w / 2 - 0.05, h + 0.09]], -X - 0.05, X + 0.05);
        for (const sx of [1, -1]) for (const sz of [1, -1]) tbox(K, IDENT, sx * (X - 0.07) - 0.12, sx * (X - 0.07) + 0.12, h + 0.09, h + 0.3, sz * (w / 2 - 0.05) - 0.1, sz * (w / 2 - 0.05) + 0.1, true, false);
      }
      if (o?.garland) for (const s of [-1, 0, 1]) { const n = 5, r = X * 0.3, p = (i: number, k: number): V => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [s * X * 0.62 + Math.sin(a) * r * k, h * 0.86 - Math.cos(a) * r * 0.62 * k, w / 2 + 0.03]; }; for (let i = 0; i < n; i++) K.quad(p(i, 1.12), p(i + 1, 1.12), p(i + 1, 0.86), p(i, 0.86)); }
      add(b, T, c); add(b, K, tint(c, 0.04));
    });
  });
}

/** The mouth of a cistern: a pierced capstone or a ring of stone grooved by ropes, on a slab, with a small trough. About 110 triangles. */
export function cisternHead(b: Builder, at: At, rotY = 0, o?: { r?: number; h?: number; color?: number; trough?: boolean; square?: boolean; lid?: boolean }) {
  return b.lasting(() => {
    const r = o?.r ?? 0.5, h = o?.h ?? 0.55, c = o?.color ?? P.mizziLimestone;
    b.group({ at, rotY }, () => {
      const T = new Tris(), S = new Tris(), D = new Tris(), n = o?.square ? 4 : 12, k = o?.square ? Math.SQRT2 : 1;
      tbox(S, IDENT, -r * 1.9, r * 1.9, 0, 0.1, -r * 1.7, r * 1.7, true, false);
      turn(T, [[r * k, 0.1], [r * 0.97 * k, h], [r * 0.62 * k, h], [r * 0.58 * k, h * 0.3]], n);
      if (o?.lid) turn(S, [[r * 0.8, h], [r * 0.8, h + 0.09], [0, h + 0.09]], 10); else turn(D, [[r * 0.6 * k, h * 0.42], [0, h * 0.42]], n);
      if (o?.trough !== false) {
        const x = r * 1.35 + 0.35;
        tbox(S, IDENT, x - 0.26, x + 0.26, 0, 0.36, -0.55, 0.55, true, false);
        const W = new Tris();
        W.quad([x - 0.17, 0.366, 0.46], [x + 0.17, 0.366, 0.46], [x + 0.17, 0.366, -0.46], [x - 0.17, 0.366, -0.46]);
        b.add(W.geometry(), P.water, { mat: 'glass', jitter: false });
      }
      add(b, T, c); add(b, S, tint(c, -0.04)); add(b, D, 0x2c2a28, DARK);
    });
  });
}

// ------------------------------------------------------------------ tents and huts

/** A long low tent of black goat hair, open along the front (`'goat-hair'`), or a canvas ridge tent (`'ridge'`: the camps of 1949, an army tent). 60 to 130 triangles. */
export function tent(b: Builder, at: At, rotY = 0, o?: { kind?: 'goat-hair' | 'ridge'; w?: number; d?: number; h?: number; color?: number }) {
  return b.loose(() => {
    const ridge = o?.kind === 'ridge', w = o?.w ?? (ridge ? 3.4 : 9), d = o?.d ?? (ridge ? 4.4 : 3.6), h = o?.h ?? (ridge ? 2.3 : 1.95), c = o?.color ?? (ridge ? P.khakiCanvas : P.goatHair);
    b.group({ at, rotY }, () => {
      const T = new Tris(), R = new Tris(), W = new Tris(), D = new Tris(), X = w / 2, Z = d / 2;
      if (ridge) {
        const e = 0.62, line: V2[] = [[-X, 0], [-X, e], [0, h], [X, e], [X, 0]];
        for (let i = 0; i + 1 < line.length; i++) T.quad([line[i][0], line[i][1], Z], [line[i + 1][0], line[i + 1][1], Z], [line[i + 1][0], line[i + 1][1], -Z], [line[i][0], line[i][1], -Z]);
        for (const s of [1, -1]) T.tri([s * X, e, Z], [s * (X + 0.25), e - 0.1, Z], [s * X, e, -Z]);
        tflat(T, IDENT, line, -Z);
        // the front, with one flap tied back
        T.quad([-X, 0, Z], [-0.05, 0, Z], [0, h, Z], [-X, e, Z]);
        T.quad([X * 0.55, 0, Z], [X, 0, Z], [X, e, Z], [0, h, Z]);
        D.tri([-0.05, 0, Z - 0.05], [X * 0.56, 0, Z - 0.05], [0, h - 0.05, Z - 0.05]);
        T.quad([X * 0.55, 0, Z], [X * 0.72, 0.05, Z + 0.22], [X * 0.36, h * 0.5, Z + 0.12], [X * 0.28, h * 0.5, Z]);
        tbox(W, IDENT, -0.04, 0.04, 0, h + 0.12, Z + 0.01, Z + 0.09, true, false);
        for (const z of [-Z, 0, Z]) for (const s of [1, -1]) limb(R, [s * X, e, z], [s * (X + 1), 0, z], 0.012, 0.012, 3);
        for (const s of [1, -1]) limb(R, [0, h, s * Z], [0, 0, s * (Z + 1.5)], 0.012, 0.012, 3);
      } else {
        // cloths sagging between three rows of poles
        const n = Math.max(3, Math.round(w / 2.4)), col = (z: number, y: number, sag: number) => Array.from({ length: n * 2 + 1 }, (_, i): V => [-X + (w * i) / (n * 2), y - (i % 2 ? sag : 0) - (i === 0 || i === n * 2 ? 0.3 : 0), z]);
        const A = col(Z, h * 0.8, 0.09), M = col(Z * 0.1, h, 0.13), B = col(-Z, h * 0.62, 0.08);
        for (let i = 0; i + 1 < A.length; i++) {
          T.quad(A[i], A[i + 1], M[i + 1], M[i]); T.quad(M[i], M[i + 1], B[i + 1], B[i]);
          D.quad([A[i][0], 0, -Z - 0.05], [A[i + 1][0], 0, -Z - 0.05], B[i + 1], B[i]);
        }
        for (const s of [0, A.length - 1]) { D.tri([A[s][0], 0, -Z], [A[s][0], 0, Z * 0.1], M[s]); D.tri([A[s][0], 0, -Z], M[s], B[s]); }
        for (let i = 0; i < A.length; i += 2) {
          for (const [q, z] of [[A[i], Z], [M[i], Z * 0.1]] as [V, number][]) tbox(W, IDENT, q[0] - 0.035, q[0] + 0.035, 0, q[1], z - 0.035, z + 0.035, true, false);
          limb(R, A[i], [A[i][0] * 1.06, 0, Z + 1.7], 0.012, 0.012, 3); limb(R, B[i], [B[i][0] * 1.06, 0, -Z - 1.5], 0.012, 0.012, 3);
        }
        // the curtain between the two halves
        T.quad([w * 0.12, 0, Z * 0.7], [w * 0.12, 0, -Z], [w * 0.12, h * 0.6, -Z], [w * 0.12, h * 0.8, Z * 0.7]);
      }
      add(b, T, c); add(b, D, tint(c, ridge ? -0.28 : 0.04), DARK); add(b, W, 0x8c7552); add(b, R, 0xa89a80);
    });
  });
}

/** A hut of corrugated sheet: `'curved'` (a Nissen or Quonset hut) or `'pitched'` (the maabara hut of 1950). 90 to 170 triangles. */
export function tinHut(b: Builder, at: At, rotY = 0, o?: { roof?: 'curved' | 'pitched'; w?: number; d?: number; h?: number; color?: number; roofColor?: number; door?: number }) {
  const curved = o?.roof === 'curved', w = o?.w ?? (curved ? 4.8 : 3.6), d = o?.d ?? (curved ? 8 : 4.8), h = o?.h ?? (curved ? w * 0.5 : 2.2), c = o?.color ?? P.tinSheet;
  b.group({ at, rotY }, () => {
    const T = new Tris(), L = new Tris(), E = new Tris(), W = new Tris(), D = new Tris(), X = w / 2, Z = d / 2, n = Math.round(d / 0.4);
    const line: V2[] = curved ? Array.from({ length: 11 }, (_, i): V2 => [-Math.cos((i / 10) * Math.PI) * X, Math.sin((i / 10) * Math.PI) * h]) : [[-X, 0], [-X, h], [0, h + w * 0.2], [X, h], [X, 0]];
    const over = curved ? 0 : 0.18;
    for (let i = 0; i + 1 < line.length; i++) T.quad([line[i][0], line[i][1], Z], [line[i + 1][0], line[i + 1][1], Z], [line[i + 1][0], line[i + 1][1], -Z], [line[i][0], line[i][1], -Z]);
    // the corrugations, a stripe to every other sheet edge
    for (let k = 1; k < n; k += 2) { const z = -Z + (d * k) / n; for (let i = 0; i + 1 < line.length; i += 1) { const m = curved ? 1.004 : 1.006; L.quad([line[i][0] * m, line[i][1] * m + (i ? 0.008 : 0), z - 0.06], [line[i + 1][0] * m, line[i + 1][1] * m + 0.008, z - 0.06], [line[i + 1][0] * m, line[i + 1][1] * m + 0.008, z + 0.06], [line[i][0] * m, line[i][1] * m + (i ? 0.008 : 0), z + 0.06]); } }
    for (const s of [1, -1]) tflat(E, (u, v, q) => [u, v, q], line, s * (Z - 0.02));
    if (!curved) for (const s of [1, -1]) tprism(W, IDENT, [[0, h + w * 0.2 + 0.07], [s * (X + over), h - (over * 0.4) + 0.05], [s * (X + over), h - over * 0.4], [0, h + w * 0.2 + 0.02]], -Z - over, Z + over);
    tbox(D, IDENT, -0.42, 0.42, 0, 1.95, Z - 0.02, Z + 0.03, false, false);
    const G = new Tris();
    for (const s of [1, -1]) G.quad([s * X * 0.62 - 0.3, 1, Z], [s * X * 0.62 + 0.3, 1, Z], [s * X * 0.62 + 0.3, Math.min(1.6, h * 0.72), Z], [s * X * 0.62 - 0.3, Math.min(1.6, h * 0.72), Z]);
    add(b, T, c); add(b, L, tint(c, -0.07)); add(b, E, tint(c, -0.03)); add(b, W, o?.roofColor ?? tint(c, 0.03)); add(b, D, o?.door ?? 0x6d7a5c); add(b, G, P.windowDark);
  });
}

// ------------------------------------------------------------------ vehicles

/** A horse as a plain shape, for harness. */
function horseT(T: Tris, H: Tris, f: Frame) {
  const g = new Tris(), m = new Tris();
  trunk(g, [[-0.72, 1.18, 0.16, 0.2], [-0.5, 1.16, 0.27, 0.29], [0.1, 1.12, 0.27, 0.28], [0.5, 1.18, 0.2, 0.28]]);
  limb(g, [0, 1.25, 0.42], [0, 1.72, 0.86], 0.18, 0.11, 5); limb(g, [0, 1.8, 0.8], [0, 1.5, 1.2], 0.13, 0.07, 5);
  fourLegs(g, 1, 0.16, [-0.55, 0.38], 0.05);
  limb(m, [0, 1.42, 0.34], [0, 1.86, 0.76], 0.05, 0.04, 3); limb(m, [0, 1.28, -0.7], [0, 0.6, -0.85], 0.05, 0.03, 3);
  for (const [S, Q] of [[g, T], [m, H]] as const) for (let i = 0; i < S.p.length; i += 9) { const v = (k: number) => f(S.p[i + k], S.p[i + k + 1], S.p[i + k + 2]); Q.tri(v(0), v(3), v(6)); }
}

/** A covered four-wheeled carriage of about 1870, the kind that ran between Jaffa and Jerusalem, with its two horses. About 480 triangles. */
export function coach(b: Builder, at: At, rotY = 0, o?: { color?: number; cover?: number; horses?: boolean }) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Tris(), C = new Tris(), I = new Tris(), H = new Tris(), M = new Tris(), D = new Tris(), X = 0.72;
      tbox(T, IDENT, -X, X, 0.85, 1.35, -1.5, 1.1);
      tbox(T, IDENT, -X, X, 0.8, 0.95, 1.1, 1.6); tbox(T, IDENT, -X, X, 1.25, 1.35, 1.1, 1.5);
      for (const z of [-1.46, -0.6, 0.25, 1.06]) for (const s of [1, -1]) tbox(T, IDENT, s * X - 0.03, s * X + 0.03, 1.35, 2.15, z - 0.03, z + 0.03, true, false);
      // the canvas roof, rolled curtains and the back
      const r: V2[] = [[-X - 0.12, 2.1], [-X * 0.6, 2.32], [0, 2.4], [X * 0.6, 2.32], [X + 0.12, 2.1]];
      tprism(C, IDENT, [...r, [X + 0.08, 2.04], [0, 2.32], [-X - 0.08, 2.04]], -1.6, 1.35);
      C.quad([-X, 1.35, -1.49], [X, 1.35, -1.49], [X, 2.15, -1.49], [-X, 2.15, -1.49]);
      for (const s of [1, -1]) tbox(D, IDENT, s * X - 0.02, s * X + 0.02, 1.95, 2.08, -1.45, 1.05);
      for (const s of [1, -1]) { wheel(I, s * (X + 0.12), 0.62, -0.95, 0.62, 0.08, 8, 12); wheel(I, s * (X + 0.08), 0.48, 1, 0.48, 0.08, 8, 12); }
      tbox(I, IDENT, -X, X, 0.55, 0.63, -1, -0.9); tbox(I, IDENT, -X, X, 0.44, 0.52, 0.95, 1.05);
      if (o?.horses !== false) { tbox(I, IDENT, -0.035, 0.035, 0.72, 0.8, 1.5, 4.2); for (const s of [1, -1]) horseT(s > 0 ? H : M, D, frame([s * 0.52, 0, 3], 0)); }
      add(b, T, o?.color ?? 0x6d4a35); add(b, C, o?.cover ?? 0xcbbd9d); add(b, I, 0x4a3b30); add(b, H, 0x7a5a42); add(b, M, 0x8d8074); add(b, D, 0x3a302a);
    });
  });
}

const pane = (T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, z = 0.012) => T.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
function wheels(T: Tris, H: Tris, x: number, zs: number[], r: number, w = 0.24) {
  for (const z of zs) for (const s of [1, -1]) {
    wheel(T, s * x, r, z, r, w, 0, 10);
    const f = frame([s * (x + w * 0.52), r, z], (s * Math.PI) / 2), n = 6;
    for (let i = 0; i < n; i++) { const p = (k: number): V => f(Math.sin((k / n) * TAU) * r * 0.42, Math.cos((k / n) * TAU) * r * 0.42, 0); H.tri(p(i), p(i + 1), f(0, 0, 0.02)); }
  }
}

/** A bus: the rounded, bonneted body of the 1950s, or a `modern` city bus. About 330 triangles. */
export function bus(b: Builder, at: At, rotY = 0, o?: { modern?: boolean; color?: number; trim?: number }) {
  return b.loose(() => {
    const mod = !!o?.modern, L = mod ? 12 : 8.6, w = mod ? 2.5 : 2.3, h = mod ? 3 : 2.75, c = o?.color ?? (mod ? 0x4f9160 : 0x5f8a9c), tr = o?.trim ?? (mod ? 0xe4e4df : 0xe6e0cf);
    b.group({ at, rotY }, () => {
      const T = new Tris(), R = new Tris(), G = new Tris(), W = new Tris(), H = new Tris(), X = w / 2, Z = L / 2, zf = mod ? Z : Z - 1.35, y0 = 0.42, r = mod ? 0.12 : 0.34;
      // the body: a section with rounded shoulders, run from back to front
      const sec: V2[] = [[X, y0], [X, h - r], [X - r * 0.3, h - r * 0.3], [X - r, h], [-X + r, h], [-X + r * 0.3, h - r * 0.3], [-X, h - r], [-X, y0]];
      for (let i = 0; i + 1 < sec.length; i++) (i < 1 || i > 5 ? T : R).quad([...sec[i], zf] as V, [...sec[i + 1], zf] as V, [...sec[i + 1], -Z] as V, [...sec[i], -Z] as V);
      tflat(T, IDENT, sec, -Z); tflat(T, IDENT, sec, zf);
      if (!mod) { tprism(T, (u, v, x) => [x, v, u], [[zf, y0], [Z, y0], [Z + 0.05, 1.1], [Z - 0.15, 1.32], [zf, 1.42]], -0.62, 0.62); for (const s of [1, -1]) tprism(T, (u, v, x) => [s * x, v, u], [[zf - 0.2, 0.45], [Z - 0.05, 0.45], [Z - 0.05, 0.75], [Z - 0.45, 0.98], [zf, 0.98]], 0.62, X); }
      const y1 = mod ? 1.05 : 1.35, y2 = mod ? 2.35 : 2.12, n = mod ? 7 : 6;
      for (const s of [1, -1]) {
        const f = frame([s * X, 0, 0], (s * Math.PI) / 2), a = -s;
        for (let i = 0; i < n; i++) { const u0 = -Z + 0.35 + ((zf + Z - 0.6) * i) / n, u1 = u0 + (zf + Z - 0.6) / n - (mod ? 0.06 : 0.2); pane(G, f, Math.min(a * u0, a * u1), Math.max(a * u0, a * u1), y1, y2); }
        pane(R, f, -Z * 0.99, mod ? Z * 0.99 : Z * 0.99, y1 - 0.2, y1 - 0.12, 0.008);
        if (!mod) pane(R, f, s > 0 ? -zf : -Z, s > 0 ? Z : zf, y0 + 0.5, y0 + 0.56, 0.008);
      }
      const F = frame([0, 0, zf], 0), K = frame([0, 0, -Z], Math.PI);
      if (mod) pane(G, F, -X + 0.12, X - 0.12, 0.95, 2.55); else for (const s of [1, -1]) pane(G, F, s > 0 ? 0.05 : -X + 0.2, s > 0 ? X - 0.2 : -0.05, 1.5, 2.15);
      pane(G, K, -X + 0.35, X - 0.35, 1.45, 2.2);
      const S = new Tris(), ff = frame([0, 0, mod ? Z : Z + 0.02], 0);
      for (const s of [1, -1]) tbox(S, ff, s * (X - 0.42) - 0.13, s * (X - 0.42) + 0.13, 0.66, 0.86, 0, 0.05, false);
      tbox(S, ff, -X + 0.05, X - 0.05, 0.42, 0.52, 0, 0.1);
      wheels(W, H, X - 0.03, [mod ? Z - 2.6 : Z - 0.95, -Z + (mod ? 3 : 2)], 0.48);
      add(b, T, c); add(b, R, tr); add(b, G, 0x34414b, DARK); add(b, W, 0x2c2c2d, DARK); add(b, H, 0x9b9c98); add(b, S, 0xd3d1c8);
    });
  });
}

/** A farm tractor of about 1950. About 260 triangles. */
export function tractor(b: Builder, at: At, rotY = 0, o?: { color?: number; cab?: boolean }) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Tris(), W = new Tris(), H = new Tris(), I = new Tris();
      tprism(T, (u, v, x) => [x, v, u], [[0.1, 0.75], [1.7, 0.75], [1.72, 1.4], [0.1, 1.5]], -0.3, 0.3);
      tbox(I, IDENT, -0.22, 0.22, 0.5, 0.95, -0.9, 0.4); tbox(I, IDENT, -0.26, 0.26, 0.82, 1.32, 1.7, 1.74);
      tbox(I, IDENT, -0.7, 0.7, 0.42, 0.52, 1.25, 1.36);
      wheel(W, 0.85, 0.75, -0.65, 0.75, 0.34, 0, 14); wheel(W, -0.85, 0.75, -0.65, 0.75, 0.34, 0, 14);
      wheel(W, 0.68, 0.38, 1.3, 0.38, 0.2, 0, 10); wheel(W, -0.68, 0.38, 1.3, 0.38, 0.2, 0, 10);
      for (const s of [1, -1]) { tprism(T, (u, v, x) => [s * x, v, u], [[-1.3, 1.05], [-1, 1.55], [-0.35, 1.58], [0, 1.2], [-0.4, 1.5], [-0.95, 1.47], [-1.2, 1.05]], 0.6, 1); wheel(H, s * 1, 0.75, -0.65, 0.4, 0.05, 0, 8); }
      tbox(I, IDENT, -0.24, 0.24, 1.05, 1.15, -0.85, -0.4); tbox(I, IDENT, -0.24, 0.24, 1.15, 1.5, -0.88, -0.82);
      limb(I, [0, 1.35, 0], [0, 1.62, -0.25], 0.03, 0.03, 4); tbox(I, IDENT, -0.2, 0.2, 1.61, 1.65, -0.42, -0.1);
      limb(I, [0.16, 1.4, 1.1], [0.16, 2.05, 1.1], 0.04, 0.04, 5);
      if (o?.cab) { for (const x of [-0.6, 0.6]) for (const z of [-1.1, 0]) tbox(I, IDENT, x - 0.03, x + 0.03, 1.1, 2.4, z - 0.03, z + 0.03); tbox(T, IDENT, -0.7, 0.7, 2.4, 2.48, -1.2, 0.1); }
      add(b, T, o?.color ?? 0x5f7f3e); add(b, W, 0x2d2c2b, DARK); add(b, I, 0x43454a); add(b, H, 0xd0b04a);
    });
  });
}

/** An open army jeep. About 230 triangles. */
export function jeep(b: Builder, at: At, rotY = 0, o?: { color?: number; top?: boolean }) {
  return b.loose(() => {
    const c = o?.color ?? 0x77704e;
    b.group({ at, rotY }, () => {
      const T = new Tris(), W = new Tris(), H = new Tris(), D = new Tris(), S = new Tris();
      tbox(T, IDENT, -0.7, 0.7, 0.45, 0.95, -1.6, 0.35, true, true);
      tprism(T, (u, v, x) => [x, v, u], [[0.35, 0.5], [1.55, 0.5], [1.55, 0.95], [0.35, 1.08]], -0.48, 0.48);
      for (const s of [1, -1]) tbox(T, IDENT, s * 0.6 - 0.16, s * 0.6 + 0.16, 0.78, 0.84, 0.55, 1.6);
      // the open well with its seats, and the windscreen
      D.quad([-0.62, 0.956, 0.3], [0.62, 0.956, 0.3], [0.62, 0.956, -1.5], [-0.62, 0.956, -1.5]);
      for (const s of [1, -1]) { tbox(S, IDENT, s * 0.34 - 0.22, s * 0.34 + 0.22, 0.95, 1.05, -0.65, -0.2); tbox(S, IDENT, s * 0.34 - 0.22, s * 0.34 + 0.22, 1.05, 1.42, -0.72, -0.64); }
      tbox(S, IDENT, -0.55, 0.55, 0.95, 1.05, -1.45, -1.1);
      for (const [x0, x1, y0, y1] of [[-0.62, 0.62, 1.05, 1.1], [-0.62, 0.62, 1.5, 1.55], [-0.62, -0.57, 1.05, 1.55], [0.57, 0.62, 1.05, 1.55], [-0.025, 0.025, 1.05, 1.55]]) tbox(T, IDENT, x0, x1, y0, y1, 0.3, 0.34);
      for (const s of [1, -1]) tbox(D, IDENT, s * 0.3 - 0.09, s * 0.3 + 0.09, 0.66, 0.84, 1.55, 1.58, false);
      tbox(D, IDENT, -0.75, 0.75, 0.42, 0.52, 1.62, 1.7);
      if (o?.top) { tprism(S, (u, v, x) => [x, v, u], [[0.32, 1.55], [-1.6, 1.62], [-1.62, 0.95], [-1.66, 0.95], [-1.64, 1.68], [0.34, 1.6]], -0.68, 0.68); }
      wheels(W, H, 0.62, [1.05, -1], 0.36, 0.2);
      add(b, T, c); add(b, D, 0x37342b, DARK); add(b, S, tint(c, 0.05)); add(b, W, 0x2c2b29, DARK); add(b, H, tint(c, -0.04));
    });
  });
}

/** A solar water heater, one to a flat on every roof after about 1960: a white drum behind a sloping dark panel that faces +Z (turn it south). 28 triangles. */
export function solarHeater(b: Builder, at: At, rotY = 0, o?: { color?: number; panel?: number; upright?: boolean }) {
  b.group({ at, rotY }, () => {
    const T = new Tris(), G = new Tris(), n = 6, r = 0.27;
    if (o?.upright) { for (let i = 0; i < n; i++) { const p = (k: number, y: number): V => [Math.sin((k / n) * TAU) * r, y, -0.5 + Math.cos((k / n) * TAU) * r]; T.quad(p(i, 0.35), p(i + 1, 0.35), p(i + 1, 1.6), p(i, 1.6)); T.tri(p(i, 1.6), p(i + 1, 1.6), [0, 1.66, -0.5]); } }
    else { const p = (k: number, x: number): V => [x, 1.35 + Math.cos((k / n) * TAU) * r, -0.45 + Math.sin((k / n) * TAU) * r]; for (let i = 0; i < n; i++) T.quad(p(i, -0.62), p(i + 1, -0.62), p(i + 1, 0.62), p(i, 0.62)); for (const x of [-0.62, 0.62]) for (let i = 1; i + 1 < n; i++) T.tri(p(0, x), p(i, x), p(i + 1, x)); }
    // the panel, and the stand under it as two uprights
    G.quad([-0.5, 0.25, 0.95], [0.5, 0.25, 0.95], [0.5, 1.15, -0.2], [-0.5, 1.15, -0.2]);
    for (const s of [1, -1]) T.quad([s * 0.48, 0, -0.45], [s * 0.48, 0, 0.9], [s * 0.48, 0.24, 0.9], [s * 0.48, 1.12, -0.45]);
    b.add(T.geometry(), o?.color ?? 0xe4e3dd, STILL); b.add(G.geometry(), o?.panel ?? P.solarGlass, DARK);
  });
}
