import * as THREE from 'three';
import { P, cow, mix, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';
import { Q, SHADE, flats, maybe, mudBlock, onFace, trait, type Block, type BlockOpts, type Rect, type Side } from '../home/shared';

/*
 * The farm. The plot is 34 × 34 (x and z from -17 to 17) with the path along the front (+Z). Until the
 * High Dam the buildings stand on a low mound, clear of the summer flood, and the beds lie round it on
 * the black silt. Every stage is written once for the main plot; others are the same thing or its
 * mirror image, by seed, because everything goes through `plan`.
 *
 * Farms repeat by the dozen, so all of it is cheap: a row of crops is a prism, a beast or a cart one mesh.
 * The mud walls themselves (`mudBlock`, `onFace`, doors, ovens, jars) are those of the town house.
 */

export { Q, SHADE };
type Pt = [number, number];
/** Half the ground a farm covers. */
export const E = 16.7;

// ---------------------------------------------------------------- triangles

/** Loose faces gathered into one piece. */
export class Soup {
  pos: number[] = [];
  tri(a: Vec3, c: Vec3, d: Vec3): this {
    this.pos.push(...a, ...c, ...d);
    return this;
  }
  quad(a: Vec3, c: Vec3, d: Vec3, e: Vec3): this {
    return this.tri(a, c, d).tri(a, d, e);
  }
  /** A box by its limits without its underside: ten triangles. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): this {
    const p: Pt[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    for (let i = 0; i < 4; i++) {
      const [a, c] = [p[i], p[(i + 1) % 4]];
      this.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]);
    }
    return this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  /** A disc wheel standing in the YZ plane at x. */
  wheel(x: number, y: number, z: number, r: number, w: number, n = 9): this {
    const p = (k: number, xx: number): Vec3 => [xx, y + Math.cos((k / n) * Math.PI * 2) * r, z + Math.sin((k / n) * Math.PI * 2) * r];
    for (let k = 0; k < n; k++) {
      this.quad(p(k, x - w / 2), p(k + 1, x - w / 2), p(k + 1, x + w / 2), p(k, x + w / 2));
      for (const e of [-1, 1]) this.tri(p(k, x + (e * w) / 2), p(k + 1, x + (e * w) / 2), [x + (e * w) / 2, y, z]);
    }
    return this;
  }
  /** A three-sided stick between two points: six triangles. */
  stick(a: Vec3, c: Vec3, r: number, r2 = r): this {
    const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
    const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize(), v = new THREE.Vector3().crossVectors(u, d);
    const p = (o: Vec3, q: number, k: number): Vec3 => { const [s, e] = [Math.sin((k / 3) * Math.PI * 2) * q, Math.cos((k / 3) * Math.PI * 2) * q]; return [o[0] + u.x * s + v.x * e, o[1] + u.y * s + v.y * e, o[2] + u.z * s + v.z * e]; };
    for (let k = 0; k < 3; k++) this.quad(p(a, r, k), p(a, r, k + 1), p(c, r2, k + 1), p(c, r2, k));
    return this;
  }
  /** Rings of radius and height turned about a vertical axis at (x, z). */
  turn(pr: Pt[], n: number, x = 0, z = 0): this {
    const p = ([r, y]: Pt, k: number): Vec3 => [x + Math.sin((k / n) * Math.PI * 2) * r, y, z + Math.cos((k / n) * Math.PI * 2) * r];
    for (let i = 0; i + 1 < pr.length; i++) for (let k = 0; k < n; k++) {
      if (pr[i + 1][0] === 0) this.tri(p(pr[i], k), p(pr[i], k + 1), p(pr[i + 1], k));
      else this.quad(p(pr[i], k), p(pr[i], k + 1), p(pr[i + 1], k + 1), p(pr[i + 1], k));
    }
    return this;
  }
  add(b: Builder, color: number, at: Vec3 = [0, 0, 0], rotY = 0, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { at, rotY, jitter: false, ...o });
  }
}

// ---------------------------------------------------------------- the mirror

export interface Plan {
  s: 1 | -1;
  /** A point. */
  p(x: number, y: number, z: number): Vec3;
  /** A turn about the vertical. */
  r(a: number): number;
  /** The two ends of a run along X, in order. */
  lim(x0: number, x1: number): Pt;
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o?: { jitter?: boolean; glow?: boolean }): void;
  flat(rects: Rect[], y: number, color: number): void;
  block(x0: number, x1: number, z0: number, z1: number, h: number, color: number, o?: BlockOpts): Block;
  /** Work on a face of a block; `u` turns a place on the plan (x on the front and back, z on the sides) into the x of the face. */
  face(k: Block, side: Side, fn: (u: (w: number) => number) => void): void;
  solid(x0: number, x1: number, z0: number, z1: number): void;
}

export function plan(b: Builder): Plan {
  const s: 1 | -1 = maybe(b, 'hand', 0.5) ? 1 : -1;
  const lim = (x0: number, x1: number): Pt => (s > 0 ? [x0, x1] : [-x1, -x0]);
  return {
    s,
    lim,
    p: (x, y, z) => [s * x, y, z],
    r: (a) => s * a,
    box(x0, x1, y0, y1, z0, z1, color, o = Q) {
      b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(s * (x0 + x1)) / 2, y0, (z0 + z1) / 2], ...o });
    },
    flat(rects, y, color) {
      const S = new Soup();
      for (const [x0, x1, z0, z1] of rects) { const [a, c] = lim(x0, x1); S.quad([a, y, z1], [c, y, z1], [c, y, z0], [a, y, z0]); }
      S.add(b, color);
    },
    block: (x0, x1, z0, z1, h, color, o) => { const [a, c] = lim(x0, x1); return mudBlock(b, a, c, z0, z1, h, color, o); },
    face(k, side, fn) {
      const f: Side = s > 0 || side.endsWith('z') ? side : side === '+x' ? '-x' : '+x';
      onFace(b, k, f, (u) => fn((w) => u(side.endsWith('z') ? s * w : w)));
    },
    solid: (x0, x1, z0, z1) => { b.collider(x1 - x0, z1 - z0, { at: [(s * (x0 + x1)) / 2, 0, (z0 + z1) / 2] }); },
  };
}

// ---------------------------------------------------------------- the ground

/** The black land the whole plot lies on. */
export function land(m: Plan, color: number = mix(P.floodSilt, P.earth, 0.62)): void {
  m.flat([[-E, E, -E, E]], 0.02, color);
}

/** A low mound with sloping sides, walkable; its top is x0 to x1 by z0 to z1. `fn` builds what stands on it, measuring height from the top. */
export function mound(b: Builder, m: Plan, x0: number, x1: number, z0: number, z1: number, h: number, color: number, fn: () => void): void {
  const S = new Soup(), k = h * 1.7;
  const T: Vec3[] = [m.p(x0, h, z1), m.p(x1, h, z1), m.p(x1, h, z0), m.p(x0, h, z0)];
  const G: Vec3[] = [m.p(x0 - k, 0, z1 + k), m.p(x1 + k, 0, z1 + k), m.p(x1 + k, 0, z0 - k), m.p(x0 - k, 0, z0 - k)];
  for (let i = 0; i < 4; i++) S.quad(G[i], G[(i + 1) % 4], T[(i + 1) % 4], T[i]);
  S.quad(T[0], T[1], T[2], T[3]);
  S.add(b, color);
  b.deck(x1 - x0, z1 - z0, h, { at: [(m.s * (x0 + x1)) / 2, 0, (z0 + z1) / 2] });
  b.group({ at: [0, h, 0] }, fn);
}

/** Low earth banks along lines [x0, z0, x1, z1]: six triangles each. */
export function bunds(b: Builder, m: Plan, lines: [number, number, number, number][], h = 0.18, w = 0.5, color = mix(P.floodSilt, P.earth, 0.85)): void {
  const S = new Soup();
  for (const [x0, z0, x1, z1] of lines) {
    const l = Math.hypot(x1 - x0, z1 - z0) || 1;
    const [nx, nz] = [((z1 - z0) / l) * w * 0.5, (-(x1 - x0) / l) * w * 0.5];
    for (const e of [1, -1]) S.quad(m.p(x0 + e * nx, 0, z0 + e * nz), m.p(x1 + e * nx, 0, z1 + e * nz), m.p(x1, h, z1), m.p(x0, h, z0));
    S.tri(m.p(x0 + nx, 0, z0 + nz), m.p(x0 - nx, 0, z0 - nz), m.p(x0, h, z0));
    S.tri(m.p(x1 + nx, 0, z1 + nz), m.p(x1 - nx, 0, z1 - nz), m.p(x1, h, z1));
  }
  S.add(b, color);
}

/** A sheet of water. */
export function water(b: Builder, m: Plan, [x0, x1, z0, z1]: Rect, y: number, color: number = P.nileWater): void {
  const [a, c] = m.lim(x0, x1);
  new Soup().quad([a, y, z1], [c, y, z1], [c, y, z0], [a, y, z0]).add(b, color, [0, 0, 0], 0, { mat: 'glass' });
}

/** A channel with flat-topped banks, its water standing above the fields. Runs along `axis`, `across` its middle, w the width of the water. */
export function canal(b: Builder, m: Plan, axis: 'x' | 'z', [a0, a1]: Pt, across: number, w: number, h: number, bank: number, crest = 0.45): void {
  const S = new Soup();
  const q = (a: number, c: number, y: number): Vec3 => (axis === 'x' ? m.p(a, y, across + c) : m.p(across + c, y, a));
  for (const e of [1, -1]) {
    const pr: Pt[] = [[w / 2 - h * 0.3, h * 0.35], [w / 2, h], [w / 2 + crest, h], [w / 2 + crest + h * 1.1, 0]];
    for (let i = 0; i < 3; i++) S.quad(q(a0, e * pr[i][0], pr[i][1]), q(a1, e * pr[i][0], pr[i][1]), q(a1, e * pr[i + 1][0], pr[i + 1][1]), q(a0, e * pr[i + 1][0], pr[i + 1][1]));
    for (const a of [a0, a1]) S.quad(q(a, e * (w / 2 - h * 0.3), 0), q(a, e * pr[1][0], h), q(a, e * pr[2][0], h), q(a, e * pr[3][0], 0));
  }
  S.add(b, bank);
  water(b, m, axis === 'x' ? [a0, a1, across - w / 2, across + w / 2] : [across - w / 2, across + w / 2, a0, a1], h * 0.7);
}

// ---------------------------------------------------------------- crops

export type Crop = 'emmer' | 'barley' | 'wheat' | 'flax' | 'vines' | 'clover' | 'beans' | 'melons' | 'greens' | 'cane' | 'maize';

/** Rows along Z, each a low prism (flat-topped if `flat`), broken into n lengths of uneven height. */
function rows(b: Builder, [x0, x1, z0, z1]: Rect, y0: number, h: number, step: number, wide: number, color: number, o: { n?: number; rough?: number; seed?: number; flat?: number; weave?: number } = {}): void {
  const L = new Soup(), Z = new Soup(), n = o.n ?? 1, rnd = mulberry32(o.seed ?? 5), rough = o.rough ?? 0;
  const count = Math.max(1, Math.round((x1 - x0) / step)), pitch = (x1 - x0) / count, w = (pitch * wide) / 2, t = w * (o.flat ?? 0);
  for (let i = 0; i < count; i++) {
    const x = x0 + pitch * (i + 0.5), S = i % 2 ? Z : L;
    let ha = h * (1 - rnd() * rough);
    const first = ha;
    let jb = 0;
    for (let k = 0; k < n; k++) {
      const za = z0 + ((z1 - z0) * k) / n, zb = z0 + ((z1 - z0) * (k + 1)) / n, hb = h * (1 - rnd() * rough);
      const ja = jb;
      if (o.weave && k < n - 1) jb = (rnd() - 0.5) * w * 0.7; else jb = 0;
      for (const e of [-1, 1]) S.quad([x + e * w, y0, za], [x + e * w, y0, zb], [x + jb + e * t, y0 + hb, zb], [x + ja + e * t, y0 + ha, za]);
      if (t) S.quad([x + ja - t, y0 + ha, za], [x + ja + t, y0 + ha, za], [x + jb + t, y0 + hb, zb], [x + jb - t, y0 + hb, zb]);
      ha = hb;
    }
    if (h > 0.4) for (const [z, y] of [[z0, first], [z1, ha]]) t ? S.quad([x - w, y0, z], [x + w, y0, z], [x + t, y0 + y, z], [x - t, y0 + y, z]) : S.tri([x - w, y0, z], [x + w, y0, z], [x, y0 + y, z]);
  }
  L.add(b, color);
  Z.add(b, tint(color, o.weave ?? 0));
}

/** Small upright flecks over a bed (flowers, cobs): two triangles each. */
function flecks(b: Builder, [x0, x1, z0, z1]: Rect, n: number, y: number, size: number, color: number, seed: number): void {
  const S = new Soup(), rnd = mulberry32(seed + 3);
  for (let i = 0; i < n; i++) {
    const [x, z, q] = [x0 + 0.3 + rnd() * (x1 - x0 - 0.6), z0 + 0.3 + rnd() * (z1 - z0 - 0.6), y * (0.88 + rnd() * 0.24)];
    S.tri([x - size, q, z], [x + size, q, z], [x, q + size * 1.5, z]).tri([x, q, z - size], [x, q, z + size], [x, q + size * 1.5, z]);
  }
  S.add(b, color);
}

/** One bed under one crop: a flat of colour and low rows. Rows run along the longer side. */
export function crop(b: Builder, m: Plan, rect: Rect, kind: Crop): void {
  return b.lasting(() => {
    const [a, c] = m.lim(rect[0], rect[1]), r: Rect = [a, c, rect[2], rect[3]];
    const seed = Math.abs(Math.round(rect[0] * 7 + rect[2] * 13)) + b.seed;
    const base: Record<Crop, number> = {
      emmer: tint(P.wheatStubble, -0.03), barley: mix(P.wheatStubble, P.wheatGreen, 0.3), wheat: P.wheatGreen, flax: mix(P.papyrusGreen, P.floodSilt, 0.25), vines: mix(P.floodSilt, P.earth, 0.8),
      clover: tint(P.berseemGreen, -0.03), beans: mix(P.leafDark, P.floodSilt, 0.35), melons: mix(P.floodSilt, P.earth, 0.75), greens: mix(P.floodSilt, P.earth, 0.5), cane: mix(P.caneGreen, P.floodSilt, 0.55), maize: mix(P.floodSilt, P.leafDark, 0.4),
    };
    const y = 0.045;
    m.flat([rect], y, base[kind]);
    const draw = (q: Rect): void => {
      const g: Rect = [q[0] + 0.12, q[1] - 0.12, q[2] + 0.15, q[3] - 0.15], area = (q[1] - q[0]) * (q[3] - q[2]);
      /** A close stand: a solid lower half, and shallow rows on top of it. */
      const stand = (h: number, color: number, step = 1.15): void => {
        const S = new Soup(), lo = y + h * 0.55;
        S.box(g[0], g[1], y, lo, g[2], g[3]);
        S.add(b, tint(color, -0.05));
        rows(b, g, lo, h * 0.45, step, 1, color, { flat: 0.12, n: 2, rough: 0.35, seed });
      };
      if (kind === 'emmer') stand(0.85, P.wheatStubble);
      else if (kind === 'barley') stand(0.75, mix(P.wheatRipe, P.wheatGreen, 0.35));
      else if (kind === 'wheat') stand(0.6, tint(P.wheatGreen, -0.02));
      else if (kind === 'clover') rows(b, g, y, 0.26, 1.5, 0.95, P.berseemGreen, { flat: 0.75 });
      else if (kind === 'flax') {
        stand(0.75, P.papyrusGreen);
        flecks(b, g, Math.round(area * 0.45), 0.62, 0.19, 0x7f9fd6, seed);
      } else if (kind === 'beans') {
        rows(b, g, y, 0.55, 1.1, 0.72, P.leafDark, { flat: 0.4, n: 2, rough: 0.2, seed });
        flecks(b, g, Math.round(area * 0.2), 0.45, 0.13, P.limewashNile, seed);
      } else if (kind === 'greens') rows(b, g, y, 0.28, 1.0, 0.6, P.leaf, { flat: 0.4 });
      else if (kind === 'melons') {
        rows(b, g, y, 0.15, 1.7, 0.75, mix(P.leaf, P.berseemGreen, 0.5), { flat: 0.6 });
        const S = new Soup(), rnd = mulberry32(seed);
        for (let i = 0, n = Math.round(area / 4.5); i < n; i++) {
          const [x, z] = [g[0] + 0.4 + rnd() * (g[1] - g[0] - 0.8), g[2] + 0.4 + rnd() * (g[3] - g[2] - 0.8)], k = 0.24;
          const o: Pt[] = [[-k, k], [k, k], [k, -k], [-k, -k]];
          const f = ([p, q]: Pt, v: number, s: number): Vec3 => [x + p * s, v, z + q * s];
          for (let j = 0; j < 4; j++) S.quad(f(o[j], 0.16, 1), f(o[(j + 1) % 4], 0.16, 1), f(o[(j + 1) % 4], 0.44, 0.72), f(o[j], 0.44, 0.72));
          S.quad(f(o[0], 0.44, 0.72), f(o[1], 0.44, 0.72), f(o[2], 0.44, 0.72), f(o[3], 0.44, 0.72));
        }
        S.add(b, 0x9db465);
      } else if (kind === 'vines') {
        rows(b, g, y + 0.35, 0.85, 2.0, 0.42, P.leaf, { flat: 0.55, n: 2, rough: 0.3, seed });
        const S = new Soup(), n = Math.max(1, Math.round((g[1] - g[0]) / 2.0)), pitch = (g[1] - g[0]) / n;
        for (let i = 0; i < n; i++) for (const t of [0.04, 0.5, 0.96]) { const x = g[0] + pitch * (i + 0.5), z = g[2] + (g[3] - g[2]) * t; S.quad([x - 0.05, 0, z], [x + 0.05, 0, z], [x + 0.05, 1.35, z], [x - 0.05, 1.35, z]).quad([x, 0, z - 0.05], [x, 0, z + 0.05], [x, 1.35, z + 0.05], [x, 1.35, z - 0.05]); }
        S.add(b, P.palmLog);
      } else if (kind === 'maize') {
        rows(b, g, y, 1.75, 1.25, 0.7, tint(P.leaf, -0.04), { flat: 0.3, n: Math.max(2, Math.round((g[3] - g[2]) / 3)), rough: 0.3, seed, weave: 0.03 });
        flecks(b, g, Math.round(area * 0.45), 1.6, 0.13, P.wheatRipe, seed);
      } else {
        // cane: a stand of jointed stalks, higher than a man can reach, under a ragged crest of leaves
        const n = Math.max(2, Math.round((g[3] - g[2]) / 3.6));
        rows(b, g, y, 1.05, 1.8, 0.94, mix(P.caneGreen, P.bamboo, 0.5), { flat: 0.92 });
        rows(b, g, 0.75, 2.45, 1.45, 1.12, P.caneGreen, { flat: 0.2, n, rough: 0.55, seed, weave: -0.035 });
      }
    };
    if (c - a > (r[3] - r[2]) * 1.2) b.group({ rotY: Math.PI / 2 }, () => draw([-r[3], -r[2], r[0], r[1]]));
    else draw(r);
  });
}

// ---------------------------------------------------------------- walls and yard

/** A free-standing mud wall through several points, thick at the foot, its top soft and uneven: eight triangles every 3 m or so. Solid to walkers. */
export function yardWall(b: Builder, m: Plan, pts: Pt[], h: number, color: number, t = 0.42): void {
  const S = new Soup(), U = new Soup();
  for (let j = 0; j + 1 < pts.length; j++) {
    const [[x0, z0], [x1, z1]] = [pts[j], pts[j + 1]];
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3));
    const [dx, dz] = [(x1 - x0) / len, (z1 - z0) / len];
    const rnd = mulberry32(Math.floor(trait(b, `yard${x0}${z0}${x1}`) * 1e6) + 7);
    const ring = (i: number): Vec3[] => {
      const d = -t / 2 + ((len + t) * i) / n, x = x0 + dx * d, z = z0 + dz * d, y = h + (rnd() - 0.5) * 0.2;
      const q = (o: number, v: number): Vec3 => m.p(x - dz * o, v, z + dx * o);
      return [q(t / 2, 0), q(t * 0.33, y - 0.08), q(0, y + 0.03), q(-t * 0.33, y - 0.08), q(-t / 2, 0)];
    };
    let a = ring(0);
    const cap = (r: Vec3[]) => { S.quad(r[0], r[1], r[3], r[4]); S.tri(r[1], r[2], r[3]); };
    cap(a);
    for (let i = 1; i <= n; i++) {
      const c = ring(i);
      for (let k = 0; k < 4; k++) (k % 3 ? U : S).quad(a[k], c[k], c[k + 1], a[k + 1]);
      a = c;
    }
    cap(a);
    m.solid(Math.min(x0, x1) - t / 2, Math.max(x0, x1) + t / 2, Math.min(z0, z1) - t / 2, Math.max(z0, z1) + t / 2);
  }
  S.add(b, color);
  U.add(b, tint(color, 0.035));
}

/** A gate in a front wall: two mud piers and a lintel, and a leaf of planks standing open inward if `leaf`. */
export function gate(b: Builder, m: Plan, x: number, z: number, w: number, h: number, color: number, leaf?: number): void {
  for (const e of [1, -1]) m.box(x + e * (w / 2 + 0.3) - 0.3, x + e * (w / 2 + 0.3) + 0.3, 0, h, z - 0.32, z + 0.32, color);
  m.box(x - w / 2 - 0.5, x + w / 2 + 0.5, h, h + 0.18, z - 0.25, z + 0.25, P.palmLog);
  if (leaf !== undefined) m.box(x - w / 2 - 0.02, x - w / 2 + 0.07, 0.05, h - 0.1, z - 0.3 - w * 0.9, z - 0.3, leaf);
}

/** A flat roof of palm logs and mud on posts, open toward the yard: x0 to x1, z0 to z1 at height y. `ends` shows the logs on that side. */
export function shedRoof(b: Builder, m: Plan, x0: number, x1: number, z0: number, z1: number, y: number, posts: Pt[], color: number, ends: '+x' | '+z' = '+z'): void {
  m.box(x0 - 0.12, x1 + 0.12, y, y + 0.24, z0 - 0.12, z1 + 0.12, color);
  const S = new Soup(), n = Math.round((ends === '+z' ? x1 - x0 : z1 - z0) / 0.95);
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = 0.08;
    if (ends === '+z') { const x = m.s * (x0 + 0.15 + (x1 - x0 - 0.3) * t); S.box(x - r, x + r, y - 0.17, y, z1 - 0.3, z1 + 0.32); }
    else { const z = z0 + 0.15 + (z1 - z0 - 0.3) * t, [a, c] = m.lim(x1 - 0.3, x1 + 0.32); S.box(a, c, y - 0.17, y, z - r, z + r); }
  }
  S.add(b, P.palmLog);
  for (const [x, z] of posts) b.cyl(0.11, y - 0.1, P.palmLog, { at: m.p(x, 0, z), segs: 5, ...Q });
}

/** A flat round of trodden earth or straw, n sides. */
export function round(b: Builder, m: Plan, x: number, y: number, z: number, r: number, color: number, n = 16): void {
  const S = new Soup(), p = (k: number): Vec3 => m.p(x + Math.sin((k / n) * Math.PI * 2) * r, y, z + Math.cos((k / n) * Math.PI * 2) * r);
  for (let k = 0; k < n; k++) S.tri(m.p(x, y, z), p(k), p(k + 1));
  S.add(b, color);
}

/** A heap: a low cone. */
export function heap(b: Builder, at: Vec3, r: number, h: number, color: number, segs = 8): void {
  return b.loose(() => {
    b.cone(r, h, color, { at, segs, ...Q });
  });
}

/** Sheaves stood together to dry, tied under the ears: about 30 triangles. */
export function stook(b: Builder, at: Vec3, color: number, h = 1.0): void {
  return b.loose(() => {
    b.lathe([[h * 0.36, 0], [h * 0.12, h * 0.62], [h * 0.3, h]], color, { at, segs: 5, ...Q });
  });
}

/** The tall jar-shaped grain bin of a village house, of mud and chaff, with its lid: about 60 triangles. */
export function bin(b: Builder, at: Vec3, r: number, h: number, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.lathe([[r * 0.7, 0], [r * 0.95, h * 0.45], [r, h * 0.68], [r * 0.52, h * 0.92], [r * 0.52, h * 0.95]], color, { segs: 9 });
    b.cone(r * 0.62, h * 0.09, tint(color, 0.05), { at: [0, h * 0.94, 0], segs: 7, ...Q });
    flats(b, [[0, h * 0.14, r * 0.34, r * 0.34]], SHADE, r * 0.86);
  });
}

// ---------------------------------------------------------------- beasts and machines

/** Geese, hens or pigeons on the ground: a body, a neck and a tail in eleven triangles each. `size` is the length of the body. */
export function birds(b: Builder, m: Plan, spots: [number, number, number][], y: number, size: number, color: number): void {
  return b.loose(() => {
    const S = new Soup(), k = size;
    for (const [x0, z0, a] of spots) {
      const f = (x: number, v: number, z: number): Vec3 => { const [X, , Z] = [x * Math.cos(a) + z * Math.sin(a), 0, -x * Math.sin(a) + z * Math.cos(a)]; return m.p(x0 + X * k, y + v * k, z0 + Z * k); };
      const l = f(-0.26, 0.5, 0), r = f(0.26, 0.5, 0), t = f(0, 0.62, -0.62), n = f(0, 0.55, 0.45), u = f(0, 0.12, 0), top = f(0, 0.8, 0);
      S.tri(l, n, top).tri(n, r, top).tri(r, t, top).tri(t, l, top).tri(l, n, u).tri(n, r, u).tri(r, t, u).tri(t, l, u);
      S.tri(f(-0.07, 0.6, 0.36), f(0.07, 0.6, 0.36), f(0, 1.2, 0.5)).tri(f(0, 1.2, 0.42), f(0, 1.02, 0.46), f(0, 1.05, 0.78));
    }
    S.add(b, color);
  });
}

const TYRE = 0x26262a;

/** A tractor, nose toward local +Z, 3.3 m long: about 190 triangles. */
export function tractor(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Soup(), C = new Soup(), H = new Soup();
      for (const e of [1, -1]) {
        T.wheel(e * 0.72, 0.68, -0.75, 0.68, 0.34, 10).wheel(e * 0.62, 0.36, 1.25, 0.36, 0.2, 7);
        C.box(e * 0.72 - 0.2, e * 0.72 + 0.2, 1.36, 1.44, -1.25, -0.2);
        H.quad([e * 0.9, 0.42, -0.75], [e * 0.9, 0.68, -0.49], [e * 0.9, 0.94, -0.75], [e * 0.9, 0.68, -1.01]);
        H.quad([e * 0.18 - 0.08, 1.0, 1.52], [e * 0.18 + 0.08, 1.0, 1.52], [e * 0.18 + 0.08, 1.16, 1.52], [e * 0.18 - 0.08, 1.16, 1.52]);
      }
      T.box(-0.28, 0.28, 0.45, 0.85, -1.0, 1.4).box(0.16, 0.22, 1.3, 2.05, 0.7, 0.76).quad([-0.22, 1.36, -0.12], [0.22, 1.36, -0.12], [0.22, 1.5, 0.14], [-0.22, 1.5, 0.14]);
      T.add(b, TYRE);
      C.box(-0.3, 0.3, 0.82, 1.32, 0.15, 1.5).box(-0.26, 0.26, 1.05, 1.5, -1.08, -0.62);
      C.add(b, color);
      H.add(b, 0xd9d3bd);
    });
  });
}

/** Cut cane lying in a pile along local Z between two heights: a rough prism, its butts paler. */
export function canePile(b: Builder, at: Vec3, rotY: number, w: number, len: number, h: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const S = new Soup(), C = new Soup(), pr: Pt[] = [[-w / 2, 0], [-w * 0.52, h * 0.6], [-w * 0.22, h], [w * 0.24, h * 0.94], [w * 0.52, h * 0.55], [w / 2, 0]];
      for (let i = 0; i < 5; i++) { const [p, q] = [pr[i], pr[i + 1]]; S.quad([p[0], p[1], len / 2], [q[0], q[1], len / 2 + 0.1], [q[0], q[1], -len / 2 - 0.15], [p[0], p[1], -len / 2]); }
      for (const e of [1, -1]) for (let i = 1; i < 5; i++) C.tri([pr[0][0], pr[0][1], (e * len) / 2], [pr[i][0], pr[i][1], e * (len / 2 + 0.05)], [pr[i + 1][0], pr[i + 1][1], e * (len / 2 + 0.05)]);
      S.add(b, mix(P.caneGreen, P.bamboo, 0.65));
      C.add(b, tint(P.bamboo, 0.12));
    });
  });
}

/** Sacks in a stack, laid like bricks: ten triangles a sack. */
export function sacks(b: Builder, m: Plan, x: number, z: number, y: number, cols: number, tiers: number, color: number): void {
  return b.loose(() => {
    const S = new Soup(), D = new Soup();
    for (let j = 0; j < tiers; j++) for (let i = 0; i < cols - (j % 2); i++) {
      const X = m.s * (x + (i + (j % 2) * 0.5) * 0.78), Y = y + j * 0.26;
      ((i + j) % 3 ? S : D).box(X - 0.36, X + 0.36, Y, Y + 0.24, z - 0.27, z + 0.27);
    }
    S.add(b, color);
    D.add(b, tint(color, -0.06));
  });
}

/**
 * Pigeon towers, `n` of them built together, radius r at the foot and about h high: 250 triangles each. The kit's
 * `pigeonTower` is the finer piece; this one has three-sided perches, and none where one tower faces another.
 */
export function pigeonTowers(b: Builder, at: Vec3, r: number, h: number, color: number, o: { n?: number; rows?: number; lime: number; dome?: boolean; turn?: number }): void {
  const n = o.n ?? 1, rowsN = o.rows ?? 6, segs = 10, mud = new Soup(), white = new Soup(), wood = new Soup(), dark = new Soup();
  for (let c = 0; c < n; c++) {
    const ca = (c / n) * Math.PI * 2 + (o.turn ?? 0.5), cr = n === 1 ? 0 : n === 2 ? r * 0.92 : r * 1.1;
    const cx = Math.sin(ca) * cr, cz = Math.cos(ca) * cr, H = h * (n === 1 ? 1 : [1, 0.9, 0.95][c % 3]), body = o.dome === false ? H : H - r * 0.55;
    const R = (v: number): number => r * (1 - 0.42 * v), ring = (v: number): Pt => [R(v), body * v];
    mud.turn([ring(0), ring(0.5)], segs, cx, cz).turn([ring(0.57), ring(0.8)], segs, cx, cz);
    white.turn([ring(0.5), ring(0.57)], segs, cx, cz).turn([ring(0.8), ring(1)], segs, cx, cz);
    if (o.dome === false) white.turn([[R(1) * 1.08, body - 0.1], [R(1) * 1.08, body + 0.12], [0, body + 0.12]], segs, cx, cz);
    else white.turn([[R(1), body], [R(1) * 0.8, body + r * 0.33], [0, body + r * 0.55]], segs, cx, cz);
    for (let j = 0; j < rowsN; j++) for (let i = 0; i < 8; i++) {
      const a = ((i + (j % 2) * 0.5) / 8) * Math.PI * 2, v = 0.3 + (0.64 * j) / (rowsN - 1), y = body * v, q = R(v) * 0.96;
      if (n > 1 && Math.cos(a - ca) < -0.55) continue;
      const [s, k] = [Math.sin(a), Math.cos(a)], f = (u: number, w: number, d: number): Vec3 => [cx + s * (q + d) + k * u, y + w, cz + k * (q + d) - s * u];
      const e = 0.045, l = 0.42, tip = f(0, 0.03, l);
      wood.tri(f(-e, 0, 0), f(e, 0, 0), tip).tri(f(-e, 0, 0), f(0, e * 2, 0), tip).tri(f(e, 0, 0), f(0, e * 2, 0), tip);
      dark.tri(f(-0.1, 0.13, 0.05), f(0.1, 0.13, 0.05), f(0, 0.32, 0.04));
    }
  }
  mud.add(b, color, at);
  white.add(b, o.lime, at);
  wood.add(b, P.palmLog, at);
  dark.add(b, SHADE, at);
}

/**
 * A water wheel turned by an ox, for farms: about 400 triangles, where the kit's `saqiya` has 1,000 and the same
 * plan (the ox walks about `at`; the pit and its wheel lie 5.1 m toward +Z). `iron` has a drum and iron gears.
 */
export function oxWheel(b: Builder, at: Vec3, brick: number, iron = false): void {
  b.group({ at }, () => {
    const W = new Soup(), B = new Soup(), G = new Soup(), D = new Soup(), J = new Soup(), pz = 5.08, wr = 1.2, wy = 1.15, gy = 1.75, gr = 1.05;
    G.turn([[3.8, 0.03], [3.5, 0.1], [2.3, 0.1]], 14);
    B.box(-1.6, 1.6, 0, 0.55, pz - 0.8, pz + 0.8);
    D.quad([-1.3, 0.56, pz - 0.5], [1.3, 0.56, pz - 0.5], [1.3, 0.56, pz + 0.5], [-1.3, 0.56, pz + 0.5]);
    for (const e of [1, -1]) B.box(-0.18, 0.18, 0.55, wy - 0.04, pz + e * 0.66 - 0.12, pz + e * 0.66 + 0.12).box(e * 3.95 - 0.26, e * 3.95 + 0.26, 0, gy + 0.6, -0.26, 0.26);
    // the wheel stands across its axle, which runs in under the path of the ox
    const at2 = (a: number, r: number, z: number): Vec3 => [Math.sin(a) * r, wy + Math.cos(a) * r, pz + z];
    const n = 12, T = Math.PI * 2;
    if (iron) for (let k = 0; k < n; k++) {
      const [a, c] = [(k / n) * T, ((k + 1) / n) * T];
      W.quad(at2(a, wr, -0.24), at2(c, wr, -0.24), at2(c, wr, 0.24), at2(a, wr, 0.24));
      for (const z of [-0.24, 0.24]) W.quad(at2(a, wr, z), at2(c, wr, z), at2(c, 0.45, z), at2(a, 0.45, z));
    } else {
      for (const z of [-0.2, 0.2]) {
        for (let k = 0; k < n; k++) W.quad(at2((k / n) * T, wr, z), at2(((k + 1) / n) * T, wr, z), at2(((k + 1) / n) * T, wr - 0.13, z), at2((k / n) * T, wr - 0.13, z));
        for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI, w = 0.05; W.quad(at2(a - w, wr, z), at2(a + w, wr, z), at2(a + Math.PI - w, wr, z), at2(a + Math.PI + w, wr, z)); }
      }
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * T, tip = at2(a - 0.2, wr + 0.02, 0), m: Vec3[] = [at2(a + 0.02, wr - 0.13, 0), at2(a + 0.02, wr + 0.02, 0.13), at2(a + 0.02, wr + 0.17, 0), at2(a + 0.02, wr + 0.02, -0.13)];
        for (let j = 0; j < 4; j++) J.tri(m[j], m[(j + 1) % 4], tip);
        J.quad(m[0], m[1], m[2], m[3]);
      }
    }
    W.stick([0, wy, pz + 0.8], [0, wy, 0.9], 0.08);
    for (let k = 0; k < 8; k++) { const f = (q: number, r: number): Vec3 => [Math.sin((q / 8) * T) * r, wy + Math.cos((q / 8) * T) * r, 1.0]; W.tri(f(k, 0.55), f(k + 1, 0.55), [0, wy, 1.0]).tri(f(k + 0.2, 0.5), f(k + 0.8, 0.5), f(k + 0.5, 0.72)); }
    W.turn([[gr * 0.8, gy], [gr, gy], [gr, gy + 0.1], [gr * 0.8, gy + 0.1]], 12);
    for (let k = 0; k < 12; k++) { const f = (q: number, y: number): Vec3 => [Math.sin((q / 12) * T) * gr * 0.96, y, Math.cos((q / 12) * T) * gr * 0.96]; W.tri(f(k + 0.2, gy), f(k + 0.7, gy), f(k + 0.45, gy - 0.18)); }
    W.stick([-gr, gy + 0.05, 0], [gr, gy + 0.05, 0], 0.06).stick([0, gy + 0.05, -gr], [0, gy + 0.05, gr], 0.06).stick([0, 0, 0], [0, gy + 0.7, 0], 0.11).stick([-4.1, gy + 0.7, 0], [4.1, gy + 0.7, 0], iron ? 0.08 : 0.13);
    // the ox, and the pole it draws
    const a = -2.3, r = 2.9, q = a + Math.PI / 2, ox: Vec3 = [Math.sin(a) * r, 0.08, Math.cos(a) * r], y: Vec3 = [ox[0] + Math.sin(q) * 0.45, 1.5, ox[2] + Math.cos(q) * 0.45];
    W.stick([0, gy + 0.3, 0], y, 0.06).stick([y[0] - Math.cos(q) * 0.5, 1.5, y[2] + Math.sin(q) * 0.5], [y[0] + Math.cos(q) * 0.5, 1.5, y[2] - Math.sin(q) * 0.5], 0.06);
    G.add(b, tint(P.floodSilt, 0.14));
    B.add(b, brick);
    D.add(b, SHADE);
    W.add(b, iron ? tint(P.iron, 0.12) : P.palmLog);
    J.add(b, P.terracotta);
    cow(b, ox, q, { color: 0x9c6f4c });
  });
}
