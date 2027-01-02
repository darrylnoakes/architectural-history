import * as THREE from 'three';
import { P, tint, mix, type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for the River Bridge. The highway runs along Z through the origin; the river runs
 * along X between z = -8 and z = 8, flowing from +X (the hills) to -X (the lake). Banks are at y = 0,
 * the water at y = -1.2, the bed at y = -2.4. In the town the banks slope from z = ±10.5 down to the
 * bed at z = ±6.2 (see `natural`); in the gallery they are cut sheer at ±8, so whatever stands on a
 * bank is built to suit both. Every deck comes down to the street (y = 0) at z = ±END.
 */
export const BANK = 8;
export const END = 19;
export const WATER = -1.2;
export const BED = -2.4;
/** Foundations go a little below the bed so nothing shows a gap. */
export const FOOT = BED - 0.15;

export type ZY = [number, number];
export type Line = (z: number) => number;

/** The town's river bank at z: the same curve as `Land.natural` with a channel half-width of 8. */
export function natural(z: number): number {
  const t = Math.min(1, Math.max(0, (Math.abs(z) - 6.2) / 4.3));
  return BED * (1 - t * t * (3 - 2 * t));
}

/** n + 1 evenly spaced values from a to b. */
export function steps(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** An arched roadway: `crown` high in the middle, on the ground at ±END. */
export const hump = (crown: number): Line => (z) => crown * (1 - (z / END) * (z / END));

/** A level roadway h high out to z = ±flat, with a straight ramp down to the street at each end. */
export const level = (h: number, flat: number): Line => (z) => (Math.abs(z) <= flat ? h : (h * (END - Math.abs(z))) / (END - flat));

/** The walkable surface of a `level` roadway: the flat, and the ramps as shallow strips. */
export function levelDecks(b: Builder, w: number, h: number, flat: number): void {
  b.deck(w, 2 * flat + 0.02, h);
  const f = level(h, flat);
  const n = 16;
  const d = (END - flat) / n;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.deck(w, d + 0.02, f(flat + (i + 0.5) * d), { at: [0, 0, s * (flat + (i + 0.5) * d)] });
}

/** Extrude an outline drawn in elevation (Z along the road, Y up), `width` thick along X, centred on x. */
export function side(b: Builder, pts: ZY[], width: number, color: number, x = 0, o?: { holes?: ZY[][]; jitter?: boolean }): void {
  const turn = (p: ZY[]) => p.map(([z, y]) => [-z, y] as [number, number]);
  b.extrude(turn(pts), width, color, { at: [x, 0, 0], rotY: Math.PI / 2, holes: o?.holes?.map(turn), jitter: o?.jitter });
}

/** A band between two curves from z0 to z1, `width` thick along X at x. */
export function band(b: Builder, x: number, width: number, z0: number, z1: number, lo: Line, hi: Line, color: number, n = 12, jitter?: boolean): void {
  const zs = steps(n, z0, z1);
  side(b, [...zs.map((z) => [z, hi(z)] as ZY), ...zs.reverse().map((z) => [z, lo(z)] as ZY)], width, color, x, { jitter });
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

/**
 * The approach on one bank (s = 1 south, -1 north): a bank `w` wide on top whose sides stand out by
 * `batter` per metre of height, from the river face at |z| = z0 out to the street. Its foot follows
 * the town's sloping bank. With `stones` the sides and river face are laid in stones of that size.
 */
export function approach(b: Builder, s: 1 | -1, f: Line, o: { w: number; z0: number; z1?: number; batter: number; color: number; top: number; stones?: number; joint?: number }): void {
  // an earth ramp or a block of masonry on the bank: solid ground
  b.solid(() => {
    const z1 = o.z1 ?? END;
    const zs = steps(12, o.z0, z1);
    const foot = (z: number) => Math.min(natural(z), 0) - 0.12;
    const X = (z: number, y: number) => o.w / 2 + o.batter * Math.max(0, f(z) - y);
    const body: number[] = [];
    const top: number[] = [];
    for (let i = 0; i < zs.length - 1; i++) {
      const [a, c] = [zs[i], zs[i + 1]];
      quad(top, [-o.w / 2, f(a), s * a], [o.w / 2, f(a), s * a], [o.w / 2, f(c), s * c], [-o.w / 2, f(c), s * c]);
      for (const k of [-1, 1]) quad(body, [k * X(a, foot(a)), foot(a), s * a], [k * X(c, foot(c)), foot(c), s * c], [(k * o.w) / 2, f(c), s * c], [(k * o.w) / 2, f(a), s * a]);
    }
    // the river face
    const zf = o.z0;
    quad(body, [-X(zf, FOOT), FOOT, s * zf], [X(zf, FOOT), FOOT, s * zf], [o.w / 2, f(zf), s * zf], [-o.w / 2, f(zf), s * zf]);
    // and its returns, down to the bed as far as the bank covers them
    for (const k of [-1, 1]) quad(body, [k * X(zf, FOOT), FOOT, s * zf], [k * X(zf, FOOT), FOOT, s * 10.6], [(k * o.w) / 2, f(10.6), s * 10.6], [(k * o.w) / 2, f(zf), s * zf]);
    soup(b, body, o.stones ? (o.joint ?? tint(o.color, -0.2)) : o.color);
    soup(b, top, o.top);
    if (!o.stones) return;
    const size = o.stones;
    const bags: number[][] = [[], [], [], []];
    const lay = (pt: (u: number, y: number, out: number) => Vec3, u0: number, u1: number, y0: number, hi: (u: number) => number, seed: number, lowest?: Line) => {
      const h = size * 0.62;
      for (let r = 0; r < 12; r++) {
        const ya = y0 + r * h;
        let u = u0 - ((r * 0.37 + seed * 0.21) % 1) * size;
        for (let c = 0; u < u1; c++) {
          const w = size * (0.7 + (((c * 5 + r * 3 + seed) % 7) / 7) * 0.65);
          const a = Math.max(u, u0) + 0.02;
          const e = Math.min(u + w, u1) - 0.02;
          u += w;
          if (e - a < 0.1 || (lowest && ya + h < lowest(a) - 0.3)) continue;
          const ta = Math.min(ya + h - 0.035, hi(a) - 0.02);
          const te = Math.min(ya + h - 0.035, hi(e) - 0.02);
          if (ta - ya < 0.06 && te - ya < 0.06) continue;
          const p = 0.03 + ((c + r) % 3) * 0.012;
          quad(bags[(c * 3 + r * 5 + seed) % 4], pt(a, ya, p), pt(e, ya, p), pt(e, Math.max(ya, te), p), pt(a, Math.max(ya, ta), p));
        }
      }
    };
    const half = (y: number) => o.w / 2 + o.batter * Math.max(0, f(zf) - y);
    lay((u, y, p) => [u * (half(y) / half(FOOT)), y, s * (zf - p)], -half(FOOT), half(FOOT), FOOT + 0.02, () => f(zf), 1);
    for (const k of [-1, 1]) lay((u, y, p) => [k * (X(u, y) + p), y, s * u], zf, z1, FOOT + 0.02, (u) => f(u), k + 3, natural);
    const shade = [tint(o.color, -0.05), o.color, tint(o.color, 0.045), mix(o.color, P.ishigakiMoss, 0.6)];
    bags.forEach((g, i) => soup(b, g, shade[i]));
  });
}

/** Reeds in a clump. */
export function reeds(b: Builder, x: number, z: number, n = 6): void {
  return b.lasting(() => {
    for (let k = 0; k < n; k++) {
      const h = b.range(1.1, 1.9);
      const zz = z + b.range(-0.4, 0.4);
      const y = natural(zz) - 0.05;
      b.cone(0.07, h - y, mix(P.reed, P.leaf, b.range(0.2, 0.6)), { at: [x + b.range(-0.6, 0.6), y, zz], segs: 3 });
    }
  });
}

// ------------------------------------------------------------------ finials and railings

/**
 * A giboshi on a post of radius r: a collar, a pinched neck, and an onion drawn to a point, about
 * 5 r tall. `plain` is the turned wooden stand-in, with no collar or neck ring.
 */
export function giboshi(b: Builder, at: Vec3, r: number, color: number, plain = false, segs = 8): void {
  const p: [number, number][] = plain
    ? [[1.05, 0], [0.8, 0.5], [1.25, 1.6], [1.15, 2.4], [0.4, 3.3], [0, 3.8]]
    : [[1.12, 0], [1.12, 1.7], [0.74, 1.78], [0.74, 2.05], [1.2, 2.55], [1.3, 3.15], [1.0, 3.8], [0.35, 4.35], [0, 4.95]];
  b.lathe(p.map(([x, y]) => [x * r, y * r] as [number, number]), color, { at, segs, jitter: false });
}

export interface RailOpts {
  x: number;
  f: Line;
  /** z of the main posts, each of which carries a finial. */
  posts: number[];
  color: number;
  /** Height of the top rail. */
  h: number;
  r: number;
  finial?: (at: Vec3, r: number) => void;
  /** Small uprights between two main posts. */
  mids?: number;
  /** Heights and sections of the rails: [height of the underside, thickness, width]. */
  rails: [number, number, number][];
  /** How far below the deck the posts go. */
  down?: number;
  square?: boolean;
  postH?: number;
}

/** A railing in the Japanese manner: round main posts, a top rail, a flat middle rail and a sill, on small uprights. */
export function railing(b: Builder, o: RailOpts): void {
  const down = o.down ?? 0.3;
  const top = o.postH ?? o.h + 0.12;
  const sq: number[] = [];
  for (const z of o.posts) {
    if (o.square) boxSoup(sq, o.x - o.r, o.x + o.r, o.f(z) - down, o.f(z) + top, z - o.r, z + o.r);
    else b.cyl(o.r, top + down, o.color, { at: [o.x, o.f(z) - down, z], segs: 8, jitter: false });
    o.finial?.([o.x, o.f(z) + top, z], o.r);
  }
  soup(b, sq, o.color);
  const za = o.posts[0];
  const zb = o.posts[o.posts.length - 1];
  for (const [y, t, w] of o.rails) {
    const zs = steps(o.posts.length * 2 - 2, 0, 1).map((u) => {
      const i = Math.min(o.posts.length - 2, Math.floor(u * (o.posts.length - 1) + 1e-6));
      return o.posts[i] + (o.posts[i + 1] - o.posts[i]) * (u * (o.posts.length - 1) - i);
    });
    zs[0] = za;
    zs[zs.length - 1] = zb;
    side(b, [...zs.map((z) => [z, o.f(z) + y + t] as ZY), ...zs.reverse().map((z) => [z, o.f(z) + y] as ZY)], w, o.color, o.x, { jitter: false });
  }
  const mids: number[] = [];
  const m = o.mids ?? 0;
  const topRail = Math.max(...o.rails.map((r) => r[0]));
  for (let i = 0; i < o.posts.length - 1; i++) {
    for (let k = 1; k <= m; k++) {
      const z = o.posts[i] + ((o.posts[i + 1] - o.posts[i]) * k) / (m + 1);
      boxSoup(mids, o.x - o.r * 0.5, o.x + o.r * 0.5, o.f(z), o.f(z) + topRail + 0.02, z - o.r * 0.5, z + o.r * 0.5, false);
    }
  }
  soup(b, mids, tint(o.color, -0.03));
}

/** Thin dark joints across a plank deck. */
export function plankJoints(b: Builder, f: Line, w: number, z0: number, z1: number, gap: number, color: number): void {
  const out: number[] = [];
  const n = Math.round((z1 - z0) / gap);
  for (const z of steps(n, z0, z1)) quad(out, [-w / 2, f(z - 0.02) + 0.012, z - 0.02], [-w / 2, f(z + 0.02) + 0.012, z + 0.02], [w / 2, f(z + 0.02) + 0.012, z + 0.02], [w / 2, f(z - 0.02) + 0.012, z - 0.02]);
  soup(b, out, color);
}

// ------------------------------------------------------------------ life on and under the bridge

/**
 * A plank-built river boat, prow toward local +Z: a flat bottom, flared sides, a square stern and a
 * raised prow. `at` is on the water; the hull sits in it.
 */
export function boat(b: Builder, at: Vec3, rotY: number, L: number, W: number, color: number): void {
  return b.loose(() => {
    const D = 0.55;
    const n = 8;
    const hull: number[] = [];
    const floor: number[] = [];
    const sec = (i: number) => {
      const t = (i / n) * 2 - 1;
      const w = (W / 2) * (t < 0 ? 1 - 0.22 * t * t : Math.max(0.1, 1 - 0.9 * Math.pow(t, 2.2)));
      const lift = t > 0 ? 0.45 * Math.pow(t, 2.5) : 0.1 * t * t;
      return { z: (t * L) / 2, w, y0: lift * 0.9, y1: D + lift };
    };
    for (let i = 0; i < n; i++) {
      const a = sec(i);
      const c = sec(i + 1);
      for (const k of [-1, 1]) quad(hull, [k * a.w * 0.72, a.y0, a.z], [k * c.w * 0.72, c.y0, c.z], [k * c.w, c.y1, c.z], [k * a.w, a.y1, a.z]);
      quad(hull, [-a.w * 0.72, a.y0, a.z], [a.w * 0.72, a.y0, a.z], [c.w * 0.72, c.y0, c.z], [-c.w * 0.72, c.y0, c.z]);
      quad(floor, [-a.w * 0.88, a.y0 + 0.3, a.z], [a.w * 0.88, a.y0 + 0.3, a.z], [c.w * 0.88, c.y0 + 0.3, c.z], [-c.w * 0.88, c.y0 + 0.3, c.z]);
    }
    const e = sec(0);
    quad(hull, [-e.w * 0.72, e.y0, e.z], [e.w * 0.72, e.y0, e.z], [e.w, e.y1, e.z], [-e.w, e.y1, e.z]);
    b.group({ at: [at[0], at[1] - 0.2, at[2]], rotY }, () => {
      soup(b, hull, color);
      soup(b, floor, tint(color, -0.1));
      for (const z of [-L * 0.28, L * 0.12]) b.box(W * 0.86, 0.06, 0.18, tint(color, 0.06), { at: [0, D - 0.06, z] });
    });
  });
}

/** A small figure in a robe, facing +Z; `hat` is a broad sedge hat, or give none for black hair. */
export function person(b: Builder, at: Vec3, rotY: number, robe: number, o?: { hat?: number; pole?: boolean; legs?: number }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((k) => b.box(0.13, 0.55, 0.15, o?.legs ?? P.hinokiAged, { at: [k * 0.1, 0, 0] }));
      b.cyl(0.24, 0.92, robe, { at: [0, 0.45, 0], rTop: 0.16, segs: 6 });
      b.sphere(0.13, 0xd9ac86, { at: [0, 1.48, 0], segs: 6 });
      if (o?.hat) b.cone(0.36, 0.2, o.hat, { at: [0, 1.52, 0], segs: 8 });
      else b.sphere(0.12, P.black, { at: [0, 1.55, -0.03], segs: 6 });
      if (o?.pole) {
        b.beam([-0.85, 1.3, 0.05], [0.85, 1.3, 0.05], 0.05, 0.04, P.hinokiAged);
        b.sym((k) => {
          b.box(0.02, 0.6, 0.02, P.sugiBoard, { at: [k * 0.8, 0.7, 0.05] });
          b.cyl(0.2, 0.28, P.rushMat, { at: [k * 0.8, 0.42, 0.05], rTop: 0.24, segs: 7 });
        });
      }
    });
  });
}

/** A small native horse facing local +Z, with straw-wrapped packs if `load` gives their colour. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number, load?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.56, 1.35, color, { at: [0, 0.72, 0] });
      for (const z of [-0.52, 0.52]) b.sym((k) => b.box(0.13, 0.75, 0.15, tint(color, -0.04), { at: [k * 0.15, 0, z] }));
      b.beam([0, 1.05, 0.55], [0, 1.6, 0.95], 0.24, 0.36, color);
      b.beam([0, 1.62, 0.85], [0, 1.36, 1.32], 0.2, 0.22, color);
      b.beam([0, 1.25, 0.42], [0, 1.78, 0.82], 0.08, 0.14, P.black);
      b.beam([0, 1.2, -0.66], [0, 0.55, -0.85], 0.1, 0.1, P.black);
      if (load !== undefined) {
        b.sym((k) => b.log(0.24, 0.85, load, { at: [k * 0.42, 0.85, -0.05], axis: 'z', segs: 7 }));
        b.log(0.2, 0.75, tint(load, 0.04), { at: [0, 1.28, -0.05], axis: 'z', segs: 7 });
      }
    });
  });
}

/** Abstract brush strokes on a board facing `facing`: never real characters. */
export function strokes(b: Builder, at: Vec3, facing: '+z' | '-z' | '+x' | '-x', w: number, h: number, cols: number): void {
  const along = facing === '+z' ? [1, 0] : facing === '-z' ? [-1, 0] : facing === '+x' ? [0, -1] : [0, 1];
  for (let c = 0; c < cols; c++) {
    const u = -w / 2 + ((c + 0.5) * w) / cols;
    const len = h * (0.55 + ((c * 3) % 5) * 0.09);
    b.panel(0.035, len, P.black, { at: [at[0] + along[0] * u, at[1] + h - len, at[2] + along[1] * u], facing, depth: 0.01 });
  }
}
