import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the town house. The plot is 8 × 28 (x from -4 to 4, z from -14 to 14) with the street
 * along +Z. From 1180 on every house stands with its ground-floor front on the line z = FRONT,
 * whatever its age, so a row of different houses keeps one street line. Houses stand in rows: side
 * walls are blank.
 */

/** The street line: the ground-floor front of every town house. Eaves, benches and curtains reach out to 13.8. */
export const FRONT = 12.5;
/** The back fence. */
export const BACK = -13.6;

export type V3 = [number, number, number];

/** A bag of triangles that becomes one piece of the model. */
export class Geo {
  private p: number[] = [];
  tri(a: V3, b: V3, c: V3): this {
    this.p.push(...a, ...b, ...c);
    return this;
  }
  quad(a: V3, b: V3, c: V3, d: V3): this {
    return this.tri(a, b, c).tri(a, c, d);
  }
  /** An axis-aligned box between two corners. `bottom` is left off unless asked for. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): this {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (bottom) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  /** A strip standing `d` proud of a wall in the plane x = x: its face, two edges and top, none of what lies against the wall. */
  strip(x: number, out: 1 | -1, d: number, y0: number, y1: number, z0: number, z1: number, top = true): this {
    const q = x + out * d;
    const face: [V3, V3, V3, V3] = [[q, y0, z1], [q, y0, z0], [q, y1, z0], [q, y1, z1]];
    if (out > 0) this.quad(...face);
    else this.quad(face[3], face[2], face[1], face[0]);
    this.quad([x, y0, z1], [q, y0, z1], [q, y1, z1], [x, y1, z1]);
    this.quad([q, y0, z0], [x, y0, z0], [x, y1, z0], [q, y1, z0]);
    if (top) this.quad([x, y1, z1], [q, y1, z1], [q, y1, z0], [x, y1, z0]);
    return this;
  }
  /** A section of [z, y] points carried from x0 to x1, closed at both ends. */
  prismX(sec: [number, number][], x0: number, x1: number): this {
    const faces = THREE.ShapeUtils.triangulateShape(sec.map(([z, y]) => new THREE.Vector2(z, y)), []);
    for (const x of [x0, x1]) for (const [i, j, k] of faces) this.tri([x, sec[i][1], sec[i][0]], [x, sec[j][1], sec[j][0]], [x, sec[k][1], sec[k][0]]);
    for (let i = 0; i < sec.length; i++) {
      const a = sec[i];
      const c = sec[(i + 1) % sec.length];
      this.quad([x0, a[1], a[0]], [x1, a[1], a[0]], [x1, c[1], c[0]], [x0, c[1], c[0]]);
    }
    return this;
  }
  /** A squat rough lump (a stone, a cabbage): 8 triangles. */
  lump(x: number, y: number, z: number, r: number, h: number, turn = 0): this {
    const top: V3 = [x, y + h, z];
    const low: V3 = [x, y - h * 0.3, z];
    const ring = [0, 1, 2, 3].map((i): V3 => {
      const a = turn + (i * Math.PI) / 2;
      return [x + Math.cos(a) * r, y + h * 0.35, z + Math.sin(a) * r * 0.8];
    });
    for (let i = 0; i < 4; i++) this.tri(ring[i], ring[(i + 1) % 4], top).tri(ring[(i + 1) % 4], ring[i], low);
    return this;
  }
  /** The upper half of a lump, for what grows out of the ground: 4 triangles. */
  tuft(x: number, y: number, z: number, r: number, h: number, turn = 0): this {
    const ring = [0, 1, 2, 3].map((i): V3 => [x + Math.cos(turn + (i * Math.PI) / 2) * r * 1.15, y - 0.06, z + Math.sin(turn + (i * Math.PI) / 2) * r]);
    for (let i = 0; i < 4; i++) this.tri(ring[(i + 1) % 4], ring[i], [x, y + h, z]);
    return this;
  }
  get empty(): boolean {
    return this.p.length === 0;
  }
  put(b: Builder, color: number, o: { at?: Vec3; rotY?: number; glow?: boolean; mat?: 'matte' | 'glass' } = {}): void {
    if (this.empty) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

// ------------------------------------------------------------------ what varies from plot to plot

export interface Look {
  /** The side the earth-floored passage is on: +1 east (right), -1 west. */
  s: 1 | -1;
  /** Width of the house and the x of its middle. */
  W: number;
  xc: number;
  /** Width of an open slip beside a narrow house, on the passage side (0 for none). */
  slip: number;
  /** The plot has a storehouse at the back (where the type can). */
  kura: boolean;
  /** 0, 1 or 2: small differences of front (lattice, curtain, colours). */
  style: number;
  /** A small stream of its own for scattered things, so that nothing else shifts. */
  rnd: () => number;
}

/** What is fixed by the plot and not by the building, so that it is the same in every stage. */
export function look(b: Builder): Look {
  const rnd = mulberry32(b.seed * 131 + 17);
  if (b.variant === 0) return { s: 1, W: 6.9, xc: 0, slip: 0, kura: true, style: 0, rnd };
  // counted off the seed, not drawn at random, so that houses with neighbouring seeds always differ
  const n = Math.abs(Math.round(b.seed));
  const s = (n + (n >> 2)) % 2 ? 1 : -1;
  const k = n % 5;
  const W = [7.4, 6.9, 7.4, 5.9, 7.2][k];
  const slip = k === 3 ? 1.6 : 0;
  return { s, W, xc: slip ? -s * 0.8 : 0, slip, kura: n % 7 % 3 !== 2, style: n % 3, rnd };
}

// ------------------------------------------------------------------ the shell of a street house

export interface Shell {
  /** Front and back of the main roof's walls, top of the walls at the eave, rise to the ridge. */
  zf: number;
  zb: number;
  eave: number;
  h: number;
  /** Eave overhang at the front and the back, and how far the verge passes the side walls. */
  ovF: number;
  ovB: number;
  verge?: number;
  thick: number;
  /** How much the slope bulges (mukuri). */
  bulge?: number;
}

/** Height of the underside of the roof at a given z. */
export function slopeY(o: Shell, z: number): number {
  const zc = (o.zf + o.zb) / 2;
  const half = (o.zf - o.zb) / 2;
  const t = Math.abs(z - zc) / half;
  return o.eave + o.h * (1 - t) + (o.bulge ?? 0) * 4 * t * Math.max(0, 1.1 - t);
}

function ts(o: Shell, front: boolean, n: number): number[] {
  const zc = (o.zf + o.zb) / 2;
  const end = front ? o.zf + o.ovF : o.zb - o.ovB;
  return Array.from({ length: n + 1 }, (_, i) => zc + ((end - zc) * i) / n);
}

/** The bare slab of the roof between x0 and x1. */
function slab(b: Builder, o: Shell, x0: number, x1: number, color: number, under: number, n: number): void {
  const fr = ts(o, true, n);
  const bk = ts(o, false, n);
  const zs = [...bk.slice(1).reverse(), ...fr];
  const top: [number, number][] = zs.map((z) => [z, slopeY(o, z) + o.thick]);
  const low: [number, number][] = zs.map((z) => [z, slopeY(o, z) + 0.03]);
  new Geo().prismX([...low, ...[...top].reverse()], x0, x1).put(b, color);
  // boards under the eaves
  const G = new Geo();
  for (const [za, zb] of [[o.zf, o.zf + o.ovF], [o.zb, o.zb - o.ovB]]) G.quad([x0, slopeY(o, za) + 0.01, za], [x1, slopeY(o, za) + 0.01, za], [x1, slopeY(o, zb) + 0.01, zb], [x0, slopeY(o, zb) + 0.01, zb]);
  G.put(b, under);
}

/**
 * A roof of thin split boards held down by bamboo poles and stones, between x0 and x1. Every stone
 * belongs to the plot's own stream, so the same plot always has the same stones.
 */
export function boardRoof(b: Builder, o: Shell, x0: number, x1: number, seed: number, o2: { color?: number; stones?: number } = {}): void {
  const color = o2.color ?? P.kokera;
  slab(b, o, x0, x1, color, P.sugiBoard, 1);
  const zc = (o.zf + o.zb) / 2;
  const y = (z: number) => slopeY(o, z) + o.thick;
  const lap = new Geo();
  const pole = new Geo();
  const rock = [new Geo(), new Geo()];
  const rnd = mulberry32(seed * 57 + Math.round(x0 * 100) + 9000);
  for (const front of [true, false]) {
    const end = front ? o.zf + o.ovF : o.zb - o.ovB;
    const run = Math.abs(end - zc);
    const dir = front ? 1 : -1;
    // the lap of each course of boards, a thin dark line
    const courses = Math.round(run / 0.62);
    for (let i = 1; i < courses; i++) {
      const z = zc + dir * (run * i) / courses;
      lap.quad([x0, y(z) + 0.035, z], [x1, y(z) + 0.035, z], [x1, y(z + dir * 0.05) + 0.01, z + dir * 0.05], [x0, y(z + dir * 0.05) + 0.01, z + dir * 0.05]);
    }
    // the poles, and the stones on them
    const rows = Math.max(2, Math.round(run / 1.35));
    for (let i = 0; i < rows; i++) {
      const z = zc + dir * (0.55 + ((run - 0.85) * i) / (rows - 1));
      const yy = y(z);
      pole.quad([x0, yy + 0.02, z - 0.05], [x1, yy + 0.02, z - 0.05], [x1, yy + 0.1, z], [x0, yy + 0.1, z]);
      pole.quad([x0, yy + 0.1, z], [x1, yy + 0.1, z], [x1, yy + 0.02, z + 0.05], [x0, yy + 0.02, z + 0.05]);
      const n = Math.max(1, Math.round((x1 - x0) / (o2.stones ?? 1.05)));
      for (let k = 0; k < n; k++) {
        const x = x0 + ((k + 0.5 + (rnd() - 0.5) * 0.5) * (x1 - x0)) / n;
        rock[rnd() < 0.6 ? 0 : 1].tuft(x, yy + 0.06, z, 0.15 + rnd() * 0.07, 0.15 + rnd() * 0.05, rnd() * 3);
      }
    }
  }
  lap.put(b, tint(color, -0.12));
  pole.put(b, tint(P.bamboo, -0.08));
  rock[0].put(b, P.ishigaki);
  rock[1].put(b, tint(P.ishigaki, -0.09));
  // a board saddle over the ridge
  const R = y(zc);
  const f = o.h / ((o.zf - o.zb) / 2);
  new Geo().prismX([[zc - 0.32, R - 0.32 * f + 0.01], [zc - 0.32, R - 0.32 * f + 0.07], [zc, R + 0.09], [zc + 0.32, R - 0.32 * f + 0.07], [zc + 0.32, R - 0.32 * f + 0.01], [zc, R]], x0, x1).put(b, tint(color, -0.06));
}

/** A pantiled roof between x0 and x1: plain slopes with the roll of each column of tiles, and a stacked ridge. */
export function tileRoof(b: Builder, o: Shell, x0: number, x1: number, o2: { color?: number; ridge?: number; roll?: number; ends?: [boolean, boolean]; n?: number; ridgeH?: number } = {}): void {
  const color = o2.color ?? P.ibushiTile;
  const ridge = o2.ridge ?? P.ibushiTileOld;
  const n = o2.n ?? 3;
  slab(b, o, x0, x1, color, P.sugiBoard, n);
  const zc = (o.zf + o.zb) / 2;
  const y = (z: number) => slopeY(o, z) + o.thick;
  const G = new Geo();
  // the rolls stand on one grid, so that a roof built in two parts shows no seam
  const roll = o2.roll ?? 0.55;
  const [e0, e1] = o2.ends ?? [true, true];
  const at: number[] = [];
  if (e0) at.push(x0 + 0.05);
  for (let k = Math.ceil((x0 + (e0 ? 0.25 : 0)) / roll); k * roll < x1 - (e1 ? 0.25 : 0); k++) at.push(k * roll);
  if (e1) at.push(x1 - 0.05);
  for (const front of [true, false]) {
    const zs = ts(o, front, n);
    for (const x of at) {
      for (let i = 0; i < n; i++) {
        const [za, zb] = [zs[i], zs[i + 1]];
        if (!front) {
          // (at the back a flat line does)
          G.quad([x - 0.06, y(za) + 0.03, za], [x + 0.06, y(za) + 0.03, za], [x + 0.06, y(zb) + 0.03, zb], [x - 0.06, y(zb) + 0.03, zb]);
          continue;
        }
        G.quad([x - 0.05, y(za), za], [x, y(za) + 0.055, za], [x, y(zb) + 0.055, zb], [x - 0.05, y(zb), zb]);
        G.quad([x, y(za) + 0.055, za], [x + 0.05, y(za), za], [x + 0.05, y(zb), zb], [x, y(zb) + 0.055, zb]);
      }
    }
  }
  G.put(b, tint(color, -0.045));
  const R = y(zc);
  const rh = o2.ridgeH ?? 0.26;
  const T = new Geo().box(x0, x1, R - 0.1, R + rh, zc - 0.13, zc + 0.13).box(x0, x1, R + rh, R + rh + 0.07, zc - 0.17, zc + 0.17, true);
  // the end tiles
  if (e0) T.box(x0 - 0.06, x0 + 0.04, R - 0.12, R + rh + 0.2, zc - 0.22, zc + 0.22);
  if (e1) T.box(x1 - 0.04, x1 + 0.06, R - 0.12, R + rh + 0.2, zc - 0.22, zc + 0.22);
  T.put(b, ridge);
}

/** A side wall under the roof: earth plaster with a boarded foot and a few posts. `dwarf` cuts it down to show the inside. */
export function sideWall(b: Builder, o: Shell, x: number, out: 1 | -1, color: number, boards: number | null, dwarf = false): void {
  const zc = (o.zf + o.zb) / 2;
  const t = 0.07;
  if (dwarf) {
    b.box(2 * t, 0.5, o.zf - o.zb, color, { at: [x, 0, zc], jitter: false });
    return;
  }
  const sec: [number, number][] = [[o.zb, 0], [o.zb, slopeY(o, o.zb)], [(o.zb + zc) / 2, slopeY(o, (o.zb + zc) / 2)], [zc, slopeY(o, zc)], [(o.zf + zc) / 2, slopeY(o, (o.zf + zc) / 2)], [o.zf, slopeY(o, o.zf)], [o.zf, 0]];
  new Geo().prismX(sec.map(([z, y]) => [z, y ? y + 0.02 : 0]), x - t, x + t).put(b, color);
  const G = new Geo();
  const xo = x + out * t;
  if (boards !== null) {
    new Geo().strip(xo, out, 0.03, 0, 1.9, o.zb, o.zf).put(b, boards);
  }
  const n = Math.max(2, Math.round((o.zf - o.zb) / 2));
  for (let i = 0; i <= n; i++) {
    const z = o.zb + 0.08 + ((o.zf - o.zb - 0.16) * i) / n;
    G.strip(xo, out, 0.045, 0, slopeY(o, z), z - 0.06, z + 0.06, false);
  }
  G.strip(xo, out, 0.045, o.eave - 0.3, o.eave - 0.14, o.zb, o.zf);
  G.put(b, P.sugiBoard);
}

/** A pent roof along the front from x0 to x1: its top `top` against the wall at z = zw, running down to `low` at z = ze. */
export function pent(b: Builder, x0: number, x1: number, zw: number, top: number, ze: number, low: number, kind: 'tile' | 'board', color: number, o: { roll?: number; stones?: number } = {}): void {
  const t = 0.09;
  new Geo().prismX([[zw, top], [ze, low], [ze, low + t], [zw, top + t]], x0, x1).put(b, color);
  new Geo().quad([x0, top - 0.012, zw], [x1, top - 0.012, zw], [x1, low - 0.012, ze], [x0, low - 0.012, ze]).put(b, P.sugiBoard);
  const G = new Geo();
  if (kind === 'tile') {
    const cols = Math.round((x1 - x0) / (o.roll ?? 0.55));
    for (let c = 0; c <= cols; c++) {
      const x = Math.min(x1 - 0.05, Math.max(x0 + 0.05, x0 + ((x1 - x0) * c) / cols));
      G.quad([x - 0.05, top + t, zw], [x, top + t + 0.055, zw], [x, low + t + 0.055, ze], [x - 0.05, low + t, ze]);
      G.quad([x, top + t + 0.055, zw], [x + 0.05, top + t, zw], [x + 0.05, low + t, ze], [x, low + t + 0.055, ze]);
    }
    G.put(b, tint(color, -0.045));
    new Geo().box(x0, x1, top + t - 0.04, top + t + 0.14, Math.min(zw, zw + 0.16 * Math.sign(ze - zw)), Math.max(zw, zw + 0.16 * Math.sign(ze - zw))).put(b, P.ibushiTileOld);
  } else {
    // two poles and a few stones
    const S = new Geo();
    for (const f of [0.25, 0.8]) {
      const z = zw + (ze - zw) * f;
      const y = top + (low - top) * f + t;
      G.box(x0, x1, y, y + 0.06, z - 0.03, z + 0.03);
      const n = Math.max(1, Math.round((x1 - x0) / (o.stones ?? 1.3)));
      for (let k = 0; k < n; k++) S.lump(x0 + ((k + 0.5 + 0.2 * Math.sin(k * 5 + f * 9)) * (x1 - x0)) / n, y + 0.03, z, 0.14 + 0.03 * Math.sin(k * 3), 0.15, k);
    }
    G.put(b, tint(P.bamboo, -0.08));
    S.put(b, P.ishigaki);
  }
}

// ------------------------------------------------------------------ fronts

/** A solid rectangle on the front, from u0 to u1 across and y0 to y1 up, its face at z = z, `t` thick behind it. */
export function plate(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, color: number, t = 0.12): void {
  new Geo().box(Math.min(x0, x1), Math.max(x0, x1), y0, y1, z - t, z, true).put(b, color);
}

/** Upright bars at each x, all as one piece. */
export function posts(b: Builder, xs: number[], y0: number, y1: number, z: number, color: number, w = 0.14, t = 0.18): void {
  const G = new Geo();
  for (const x of xs) G.box(x - w / 2, x + w / 2, y0, y1, z - t, z + 0.03, y0 > 0);
  G.put(b, color);
}

/** The folding bench on a town-house front (battari shogi), let down. */
export function bench(b: Builder, x: number, z: number, w: number, color: number): void {
  const G = new Geo().box(x - w / 2, x + w / 2, 0.42, 0.48, z, z + 0.5, true);
  for (const e of [-1, 1]) G.box(x + e * (w / 2 - 0.1) - 0.03, x + e * (w / 2 - 0.1) + 0.03, 0, 0.42, z + 0.4, z + 0.46);
  G.put(b, color);
}

/** A dark doorway with a sliding door half open across it. */
export function doorway(b: Builder, x: number, z: number, w: number, h: number, wood: number, o: { leaf?: 'boards' | 'lattice' | 'glass' | 'none'; side?: 1 | -1 } = {}): void {
  b.box(w, h, 0.05, P.black, { at: [x, 0.02, z - 0.16], jitter: false });
  const s = o.side ?? 1;
  const lw = w * 0.5;
  const leaf = o.leaf ?? 'boards';
  if (leaf === 'none') return;
  if (leaf === 'boards') {
    b.box(lw, h - 0.04, 0.05, wood, { at: [x + s * (w - lw) / 2, 0.04, z - 0.07], jitter: false });
    b.panel(lw - 0.16, 0.05, tint(wood, -0.1), { at: [x + s * (w - lw) / 2, h * 0.5, z - 0.045], depth: 0.03 });
  } else b.lattice(lw, h - 0.06, wood, { at: [x + s * (w - lw) / 2, 0.04, z - 0.1], facing: '+z', pattern: 'bars', cells: [5, 1], lower: 0.3, backing: leaf === 'glass' ? P.windowDark : P.shojiPaper });
}

/**
 * A row of n sliding doors seen from a yard, w wide in all, 0.45 above the ground, as flat strips:
 * the frames, a boarded foot and the bars over paper or glass. About 25 triangles a leaf, where
 * b.lattice takes 100: for the backs and gardens of houses that stand in dozens.
 */
export function doorRow(b: Builder, x: number, z: number, facing: Facing, w: number, h: number, n: number, wood: number, cells: [number, number], backing: number): void {
  const at: Vec3 = [x, 0.45, z];
  const o = { at, rotY: facingAngle(facing) };
  const F = new Geo();
  const K = new Geo();
  const lw = w / n;
  const y0 = h * 0.25;
  const face = (xa: number, xb: number, ya: number, yb: number, zz: number) => F.quad([xa, ya, zz], [xb, ya, zz], [xb, yb, zz], [xa, yb, zz]);
  for (let i = 0; i < n; i++) {
    const xa = -w / 2 + i * lw;
    const xb = xa + lw;
    const q = (i % 2) * 0.045 + 0.05;
    K.quad([xa, y0, q - 0.03], [xb, y0, q - 0.03], [xb, h, q - 0.03], [xa, h, q - 0.03]);
    face(xa, xb, 0, y0 + 0.05, q);
    face(xa, xb, h - 0.07, h, q);
    face(xa, xa + 0.06, y0 + 0.05, h - 0.07, q);
    face(xb - 0.06, xb, y0 + 0.05, h - 0.07, q);
    for (let c = 1; c < cells[0]; c++) face(xa + (lw * c) / cells[0] - 0.013, xa + (lw * c) / cells[0] + 0.013, y0 + 0.05, h - 0.07, q - 0.01);
    for (let c = 1; c < cells[1]; c++) {
      const y = y0 + ((h - y0) * c) / cells[1];
      face(xa + 0.06, xb - 0.06, y - 0.013, y + 0.013, q - 0.01);
    }
  }
  F.put(b, wood, o);
  K.put(b, backing, o);
}

// ------------------------------------------------------------------ inside

/** A clay cooking stove (kamado): a low bench of clay with a fire mouth under each pot. `at` is the middle of its foot; the mouths face `facing`. */
export function stove(b: Builder, at: Vec3, facing: Facing, n = 2, color: number = P.tsuchikabe): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    const w = n * 0.62 + 0.15;
    b.box(w, 0.55, 0.7, color, { jitter: false });
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.62;
      b.panel(0.3, 0.3, P.black, { at: [x, 0.05, 0.35], shape: 'round', depth: 0.01 });
      b.cyl(0.21, 0.18, P.castIron, { at: [x, 0.55, 0], segs: 7, rTop: 0.24, jitter: false });
      b.cyl(0.22, 0.06, P.sugiBoard, { at: [x, 0.73, 0], segs: 7, jitter: false });
    }
    b.panel(0.2, 0.1, P.windowLit, { at: [-((n - 1) / 2) * 0.62, 0.06, 0.36], depth: 0.012 });
  });
}

/** A mat floor x0 to x1, z0 to z1, raised to y: a board base with the dark borders of its mats. */
export function mats(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, kind: 'tatami' | 'boards' = 'tatami'): void {
  const [xa, xb] = [Math.min(x0, x1), Math.max(x0, x1)];
  new Geo().box(xa, xb, 0, y, z0, z1).put(b, kind === 'tatami' ? P.tatami : P.hinokiAged);
  const G = new Geo();
  if (kind === 'tatami') {
    const nz = Math.max(1, Math.round((z1 - z0) / 0.95));
    for (let i = 0; i <= nz; i++) {
      const z = Math.min(z1 - 0.03, Math.max(z0 + 0.03, z0 + ((z1 - z0) * i) / nz));
      G.quad([xa, y + 0.012, z - 0.03], [xb, y + 0.012, z - 0.03], [xb, y + 0.012, z + 0.03], [xa, y + 0.012, z + 0.03]);
    }
    const xm = xa + Math.min(1.9, (xb - xa) / 2);
    G.quad([xm - 0.02, y + 0.012, z0], [xm + 0.02, y + 0.012, z0], [xm + 0.02, y + 0.012, z1], [xm - 0.02, y + 0.012, z1]);
    G.put(b, P.norenIndigo);
  } else {
    const n = Math.round((xb - xa) / 0.5);
    for (let i = 1; i < n; i++) {
      const x = xa + ((xb - xa) * i) / n;
      G.quad([x - 0.015, y + 0.012, z0], [x + 0.015, y + 0.012, z0], [x + 0.015, y + 0.012, z1], [x - 0.015, y + 0.012, z1]);
    }
    G.put(b, tint(P.hinokiAged, -0.14));
  }
}

// ------------------------------------------------------------------ the yard

/** A wooden-curbed well with a bucket; `hood` gives it posts, a beam and a pulley, `pump` a hand pump on a closed lid. */
export function well(b: Builder, at: Vec3, o: { hood?: boolean; pump?: boolean; stone?: boolean } = {}): void {
  b.group({ at }, () => {
    const c = o.stone ? P.ishigaki : P.sugiBoard;
    b.box(1.5, 0.05, 1.5, tint(P.ishigaki, -0.04), { jitter: false });
    const G = new Geo();
    for (const e of [-1, 1]) G.box(-0.5, 0.5, 0.05, 0.72, e * 0.45 - 0.05, e * 0.45 + 0.05).box(e * 0.45 - 0.05, e * 0.45 + 0.05, 0.05, 0.66, -0.4, 0.4);
    G.put(b, c);
    if (o.pump) {
      b.box(1.04, 0.05, 1.04, P.sugiBoard, { at: [0, 0.72, 0], jitter: false });
      b.cyl(0.09, 0.6, P.doorGreen, { at: [0, 0.77, 0], segs: 6, rTop: 0.1, jitter: false });
      b.beam([0, 1.35, -0.05], [0, 1.15, -0.65], 0.04, 0.05, P.doorGreen);
      b.box(0.07, 0.07, 0.3, P.doorGreen, { at: [0, 1.12, 0.18], jitter: false });
      return;
    }
    b.box(0.82, 0.02, 0.82, P.black, { at: [0, 0.4, 0], jitter: false });
    b.cyl(0.14, 0.26, tint(P.sugiBoard, 0.06), { at: [0.62, 0.05, 0.5], segs: 6, rTop: 0.17, jitter: false });
    if (o.hood) {
      for (const e of [-1, 1]) b.box(0.09, 2.0, 0.09, P.sugiBoard, { at: [e * 0.6, 0, 0], jitter: false });
      b.box(1.45, 0.1, 0.1, P.sugiBoard, { at: [0, 2.0, 0], jitter: false });
      b.log(0.12, 0.08, P.oakDark, { at: [0, 1.72, 0], axis: 'z', segs: 6 });
      b.box(0.02, 1.1, 0.02, P.reed, { at: [0.11, 0.7, 0], jitter: false });
    }
  });
}

/** A vegetable bed w × d: rows of earth with green tufts. */
export function vegBed(b: Builder, w: number, d: number, at: Vec3, rnd: () => number): void {
  b.group({ at }, () => {
    b.box(w, 0.05, d, P.soil, { jitter: false });
    const rows = Math.max(2, Math.round(w / 0.75));
    const E = new Geo();
    const L = [new Geo(), new Geo()];
    for (let i = 0; i < rows; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / rows;
      E.quad([x - 0.26, 0.05, -d / 2 + 0.1], [x - 0.26, 0.05, d / 2 - 0.1], [x, 0.17, d / 2 - 0.1], [x, 0.17, -d / 2 + 0.1]);
      E.quad([x, 0.17, -d / 2 + 0.1], [x, 0.17, d / 2 - 0.1], [x + 0.26, 0.05, d / 2 - 0.1], [x + 0.26, 0.05, -d / 2 + 0.1]);
      const n = Math.round(d / 0.7);
      for (let k = 0; k < n; k++) L[i % 2].tuft(x, 0.16, -d / 2 + ((k + 0.5) * d) / n, 0.17 + rnd() * 0.06, 0.2 + rnd() * 0.12, rnd() * 3);
    }
    E.put(b, tint(P.soil, 0.05));
    L[0].put(b, P.leaf);
    L[1].put(b, P.moss);
  });
}

/** A fence between two points: split bamboo, brushwood or boards, held by rails. Drawn as flat strips. */
export function fence(b: Builder, p0: [number, number], p1: [number, number], h: number, kind: 'bamboo' | 'brush' | 'boards', rnd: () => number): void {
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  if (len < 0.3) return;
  const yaw = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]);
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: yaw }, () => {
    if (kind === 'boards') {
      new Geo().box(-len / 2, len / 2, 0.08, h, -0.02, 0.02).put(b, P.sugiBoard);
      const G = new Geo().box(-len / 2, len / 2, h, h + 0.06, -0.1, 0.1, true);
      const n = Math.max(1, Math.round(len / 1.9));
      for (let i = 0; i <= n; i++) {
        const [xa, xb] = [-len / 2 + (len * i) / n - 0.05, -len / 2 + (len * i) / n + 0.05];
        // (a flat strip on each face: the cap covers the top)
        G.quad([xa, 0, 0.05], [xb, 0, 0.05], [xb, h, 0.05], [xa, h, 0.05]).quad([xb, 0, -0.05], [xa, 0, -0.05], [xa, h, -0.05], [xb, h, -0.05]);
      }
      G.put(b, tint(P.sugiBoard, -0.08));
      return;
    }
    const step = kind === 'bamboo' ? 0.36 : 0.24;
    const n = Math.round(len / step);
    const A = [new Geo(), new Geo()];
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * (len / n);
      const top = h * (kind === 'bamboo' ? 0.95 + rnd() * 0.08 : 0.82 + rnd() * 0.3);
      const w = kind === 'bamboo' ? 0.13 : 0.13;
      const lean = kind === 'bamboo' ? 0 : (rnd() - 0.5) * 0.12;
      const z = i % 2 ? 0.02 : -0.02;
      A[i % 2].quad([x - w, 0, z], [x + w, 0, z], [x + w + lean, top, z], [x - w + lean, top, z]);
    }
    const c = kind === 'bamboo' ? P.bamboo : P.bark;
    A[0].put(b, tint(c, kind === 'bamboo' ? -0.04 : 0.08));
    A[1].put(b, tint(c, kind === 'bamboo' ? -0.12 : 0.02));
    new Geo().box(-len / 2, len / 2, h * 0.3, h * 0.3 + 0.05, -0.05, 0.05).box(-len / 2, len / 2, h * 0.75, h * 0.75 + 0.05, -0.05, 0.05).put(b, tint(c, -0.08));
  });
}

/** The fence round the back of a town plot, from the rear of the house (z = zTop) to the back line. */
export function backFence(b: Builder, zTop: number, h: number, kind: 'bamboo' | 'brush' | 'boards', rnd: () => number): void {
  fence(b, [-3.85, BACK], [3.85, BACK], h, kind, rnd);
  for (const e of [-1, 1]) fence(b, [e * 3.85, BACK], [e * 3.85, zTop], h, kind, rnd);
}

/** A round clay jar. */
export function jar(b: Builder, at: Vec3, r = 0.26, color: number = P.haniwa): void {
  b.lathe([[r * 0.5, 0], [r, r * 0.9], [r * 0.6, r * 1.7], [r * 0.75, r * 1.95]], color, { at, segs: 7 });
}

/** A stack of firewood along X. */
export function firewood(b: Builder, at: Vec3, w: number, h: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.box(w, h, 0.4, P.bark, { jitter: false });
    const G = new Geo();
    const nx = Math.round(w / 0.2);
    const ny = Math.round(h / 0.2);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = -w / 2 + ((i + 0.5) * w) / nx;
      const y = ((j + 0.5) * h) / ny;
      G.quad([x - 0.07, y, 0.205], [x, y - 0.07, 0.205], [x + 0.07, y, 0.205], [x, y + 0.07, 0.205]);
    }
    G.put(b, P.hinoki);
  });
}

/** A one-pitch lean-to shed (lavatory, bath, store) standing free: high side at the back (-Z of its frame), a plank door in front. */
export function privy(b: Builder, at: Vec3, facing: Facing, w: number, d: number, roof: number, o: { wall?: number; glass?: boolean } = {}): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    const wall = o.wall ?? P.tsuchikabe;
    new Geo().prismX([[-d / 2, 0], [d / 2, 0], [d / 2, 1.95], [-d / 2, 2.3]], -w / 2, w / 2).put(b, wall);
    new Geo().prismX([[-d / 2 - 0.15, 2.35], [d / 2 + 0.35, 1.86], [d / 2 + 0.35, 1.95], [-d / 2 - 0.15, 2.44]], -w / 2 - 0.15, w / 2 + 0.15).put(b, roof);
    b.panel(0.65, 1.65, P.sugiBoard, { at: [-w / 2 + 0.55, 0.05, d / 2], depth: 0.04 });
    if (w > 1.5) b.panel(0.5, 0.35, o.glass ? P.windowDark : P.black, { at: [w / 2 - 0.5, 1.3, d / 2], depth: 0.03 });
  });
}

/**
 * The storehouse (kura) at the back of the plot: thick white plaster over a boarded foot, one small
 * window with iron-hard plaster shutters, a door in the gable end towards the house (+Z).
 */
export function kura(b: Builder, x: number, zf: number, w: number, d: number, o: { boards?: number; tile?: number } = {}): void {
  const eave = 3.9;
  const zc = zf - d / 2;
  const white = P.shikkui;
  b.box(w + 0.2, 0.25, d + 0.2, P.ishigaki, { at: [x, 0, zc], jitter: false });
  // the gable faces the yard: build it turned a quarter
  b.group({ at: [x, 0, zc], rotY: -Math.PI / 2 }, () => {
    const o2: Shell = { zf: w / 2, zb: -w / 2, eave, h: w * 0.27, ovF: 0.38, ovB: 0.38, thick: 0.14 };
    const sec: [number, number][] = [[-w / 2, 0.25], [-w / 2, eave], [0, eave + o2.h], [w / 2, eave], [w / 2, 0.25]];
    new Geo().prismX(sec, -d / 2, d / 2).put(b, white);
    // a thick moulded band of plaster under the eaves
    new Geo().box(-d / 2 - 0.05, d / 2 + 0.05, eave - 0.25, eave - 0.02, -w / 2 - 0.12, w / 2 + 0.12, true).put(b, tint(white, -0.03));
    tileRoof(b, o2, -d / 2 - 0.3, d / 2 + 0.3, { color: o.tile, n: 1, ridgeH: 0.2, roll: 0.9 });
  });
  const foot = o.boards ?? P.yakisugi;
  const G = new Geo();
  G.box(x - w / 2 - 0.05, x + w / 2 + 0.05, 0.25, 1.75, zc - d / 2 - 0.05, zc + d / 2 - 0.1);
  G.put(b, foot);
  // the door, its two thick leaves folded back, and the hood over it
  const dx = x;
  b.panel(1.0, 1.85, P.black, { at: [dx, 0.25, zf], depth: 0.01 });
  b.box(0.98, 1.8, 0.05, P.sugiBoard, { at: [dx, 0.27, zf], jitter: false });
  b.sym((s) => b.box(0.62, 1.95, 0.16, tint(white, -0.02), { at: [dx + s * 0.86, 0.25, zf + 0.09], jitter: false }));
  b.box(2.5, 0.09, 0.75, o.tile ?? P.ibushiTile, { at: [dx, 2.42, zf + 0.35], rot: [0.2, 0, 0], jitter: false });
  b.box(1.3, 0.2, 0.55, P.ishigaki, { at: [dx, 0, zf + 0.35], jitter: false });
  // the window above, its shutters standing open
  b.panel(0.55, 0.6, P.black, { at: [dx, 3.1, zf], depth: 0.02 });
  b.sym((s) => b.box(0.3, 0.72, 0.1, tint(white, -0.02), { at: [dx + s * 0.44, 3.04, zf + 0.05], jitter: false }));
}

/** Washing on a bamboo pole between two posts, along X. */
export function washing(b: Builder, at: Vec3, w: number, rnd: () => number): void {
  b.group({ at }, () => {
    const G = new Geo();
    for (const e of [-1, 1]) G.box(e * (w / 2) - 0.03, e * (w / 2) + 0.03, 0, 2.0, -0.03, 0.03);
    G.box(-w / 2 - 0.2, w / 2 + 0.2, 1.95, 2.0, -0.025, 0.025, true);
    G.put(b, P.bamboo);
    const cols = [P.norenIndigo, P.white, P.shikkuiAged];
    const n = Math.max(2, Math.floor(w / 0.75));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      const h = 0.6 + rnd() * 0.5;
      new Geo().quad([x - 0.27, 1.96 - h, 0.02], [x + 0.27, 1.96 - h, 0.04], [x + 0.27, 1.97, 0], [x - 0.27, 1.97, 0]).put(b, cols[i % 3]);
    }
  });
}

/** A small tree or shrub with a clear trunk: 40 triangles. */
export function shrub(b: Builder, at: Vec3, h: number, color: number = P.leafDark): void {
  b.cyl(h * 0.03, h * 0.55, P.bark, { at, segs: 4 });
  b.blob(h * 0.3, color, { at: [at[0], at[1] + h * 0.72, at[2]], detail: 0, stretch: [1.1, 0.9, 1.1] });
}

/** The wicket and the path in the slip beside a narrow house. */
export function slipGate(b: Builder, L: Look, zEnd: number): void {
  if (!L.slip) return;
  const x = L.s * (4 - L.slip / 2 - 0.05);
  b.box(L.slip - 0.1, 1.95, 0.07, P.sugiBoard, { at: [x, 0, FRONT - 0.3], jitter: false });
  b.box(L.slip, 0.1, 0.4, tint(P.sugiBoard, -0.08), { at: [x, 1.95, FRONT - 0.3], jitter: false });
  b.panel(0.7, 1.7, tint(P.sugiBoard, -0.07), { at: [x, 0.05, FRONT - 0.265], depth: 0.03 });
  b.box(0.7, 0.04, FRONT - 0.4 - zEnd, tint(P.gravel, -0.05), { at: [x, 0.01, (FRONT - 0.4 + zEnd) / 2], jitter: false });
}

// ------------------------------------------------------------------ the machiya of the castle town

/**
 * The inside of a machiya, built only when it is cut open: mat rooms in a line, the passage with its
 * stoves beside them, the floor of the low upper storey over the front room, posts and tie beams.
 * `X` turns distances from the far side wall into plot x; `rooms` are the lines between the rooms from
 * front to back; `uCut` is how far the roof still reaches.
 */
export function machiyaInside(
  b: Builder,
  L: Look,
  X: (u: number) => number,
  o: Shell,
  p: { W: number; LW: number; front: number; rooms: number[]; uCut: number; upper: number; wood: number; stove: number; stoveZ: number; n: number; pipe?: boolean },
): void {
  const { s } = L;
  const room = p.W - p.LW;
  const back = p.rooms[p.rooms.length - 1];
  b.box(p.LW, 0.02, p.front - back - 0.3, tint(P.earth, -0.03), { at: [X(p.W - p.LW / 2), 0, (p.front + back) / 2], jitter: false });
  // the shop floor of boards at the street, mats behind
  let z1 = p.front - 0.25;
  p.rooms.forEach((z0, i) => {
    mats(b, X(0.15), X(room - 0.05), z0 + 0.06, z1 - 0.02, 0.45, i === 0 ? 'boards' : 'tatami');
    z1 = z0;
  });
  // sliding screens between the rooms, drawn half open
  for (const z of p.rooms.slice(0, -1)) {
    b.box(room * 0.52, 1.72, 0.05, P.shikkuiAged, { at: [X(0.15 + room * 0.26), 0.45, z], jitter: false });
    b.box(room - 0.1, 0.36, 0.08, P.jurakuWall, { at: [X(room / 2), 2.27, z], jitter: false });
    b.box(room - 0.1, 0.1, 0.13, p.wood, { at: [X(room / 2), 2.17, z], jitter: false });
    b.box(0.4, 0.5, 0.02, P.norenIndigo, { at: [X(0.8), 0.6, z + 0.03], jitter: false });
  }
  // the timbers standing between the rooms and the passage, open to the roof
  const T = new Geo();
  const lines = [p.front - 0.95, ...p.rooms];
  for (const z of lines) {
    const zz = Math.min(o.zf - 0.1, Math.max(o.zb + 0.1, z));
    const top = slopeY(o, zz) - 0.16;
    T.box(X(room) - 0.08, X(room) + 0.08, 0, top, zz - 0.08, zz + 0.08);
    T.box(X(p.W - 0.1) - 0.07, X(p.W - 0.1) + 0.07, 0, top, zz - 0.07, zz + 0.07);
    T.box(Math.min(X(room), X(p.W)), Math.max(X(room), X(p.W)), o.eave - 0.5, o.eave - 0.26, zz - 0.09, zz + 0.09, true);
  }
  const zc = (o.zf + o.zb) / 2;
  for (const z of [o.zf - 0.06, zc, o.zb + 0.06]) T.box(Math.min(X(p.uCut), X(p.W)), Math.max(X(p.uCut), X(p.W)), slopeY(o, z) - 0.2, slopeY(o, z) - 0.02, z - 0.08, z + 0.08, true);
  T.put(b, p.wood);
  // the floor of the upper storey over the front room, cut back to the line of the roof
  if (p.rooms.length > 1) b.box(p.uCut - 0.15, 0.12, o.zf - p.rooms[0], P.hinokiAged, { at: [X(p.uCut / 2 + 0.07), p.upper, (o.zf + p.rooms[0]) / 2], jitter: false });
  // the box stair up to it, its steps cupboards
  const S = new Geo();
  for (let i = 0; i < 6; i++) S.box(Math.min(X(room - 0.75), X(room - 0.1)), Math.max(X(room - 0.75), X(room - 0.1)), 0.45, 0.45 + (i + 1) * 0.32, p.rooms[0] + 1.9 - (i + 1) * 0.3, p.rooms[0] + 1.9 - i * 0.3);
  S.put(b, P.keyaki);
  // the stoves along the outer wall of the passage, a sink of stone, a water jar
  const f: Facing = s > 0 ? '-x' : '+x';
  stove(b, [X(p.W - 0.5), 0, p.stoveZ], f, p.n, p.stove);
  if (p.pipe) b.cyl(0.09, o.eave + 0.6, P.iron, { at: [X(p.W - 0.22), 0.5, p.stoveZ + 0.9], segs: 6, jitter: false });
  b.box(0.6, 0.6, 1.0, P.ishigaki, { at: [X(p.W - 0.48), 0, p.stoveZ - 1.9], jitter: false });
  b.box(0.42, 0.02, 0.8, P.black, { at: [X(p.W - 0.48), 0.6, p.stoveZ - 1.9], jitter: false });
  jar(b, [X(p.W - 0.42), 0, p.stoveZ - 2.85], 0.3, tint(P.bengara, -0.04));
  // the living room: a sunken hearth or brazier, a low table
  const zl = (p.rooms[0] + (p.rooms[1] ?? back)) / 2;
  b.cyl(0.24, 0.22, P.tileBrown, { at: [X(room - 1.1), 0.46, zl - 0.5], segs: 8, jitter: false });
  b.cyl(0.18, 0.02, P.windowLit, { at: [X(room - 1.1), 0.68, zl - 0.5], segs: 8, jitter: false });
  b.light([X(room - 1.1), 0.46, zl - 0.5], 1.7, 0xffa860);
}

/** Wing walls (sodekabe) at the ends of an upper storey, under the eave: plastered, with a tile cap. */
export function wings(b: Builder, xs: number[], zw: number, y0: number, y1: number, out: number): void {
  for (const x of xs) {
    new Geo().prismX([[zw, y0], [zw + out * 0.55, y0], [zw + out, y0 + 0.4], [zw + out, y1 - out * 0.4], [zw, y1]], x - 0.09, x + 0.09).put(b, P.shikkui);
    b.box(0.2, 0.05, out * 0.7, P.sugiBoard, { at: [x, y0 - 0.02, zw + out * 0.3], jitter: false });
  }
}

/** A flat modern sign with a plain mark and two bars where the writing would be (never characters), on a surface facing +Z. */
export function sign(b: Builder, x: number, y: number, z: number, w: number, h: number, ground: number, ink: number, lit = false): void {
  b.panel(w, h, ground, { at: [x, y, z], depth: 0.07, glow: lit });
  const d = h * 0.62;
  b.panel(d, d, ink, { at: [x - w / 2 + d * 0.5 + h * 0.25, y + (h - d) / 2, z + 0.07], shape: 'circle', depth: 0.015 });
  const x0 = x - w / 2 + d + h * 0.5;
  const x1 = x + w / 2 - h * 0.3;
  new Geo().box(x0, x1, y + h * 0.48, y + h * 0.74, z + 0.07, z + 0.085).box(x0, x0 + (x1 - x0) * 0.7, y + h * 0.24, y + h * 0.34, z + 0.07, z + 0.085).put(b, ink);
}

/** Corrugated or ribbed sheet over a wall facing +Z: a flat sheet with thin upright ribs. */
export function sheet(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, color: number, pitch = 0.3): void {
  const G = new Geo();
  const n = Math.round((x1 - x0) / pitch);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    G.quad([x - 0.03, y0, z], [x, y0, z + 0.035], [x, y1, z + 0.035], [x - 0.03, y1, z]).quad([x, y0, z + 0.035], [x + 0.03, y0, z], [x + 0.03, y1, z], [x, y1, z + 0.035]);
  }
  G.put(b, tint(color, 0.05));
}

/** A television aerial on its mast. */
export function aerial(b: Builder, at: Vec3): void {
  b.group({ at }, () => {
    const G = new Geo().box(-0.025, 0.025, 0, 1.9, -0.025, 0.025).box(-0.02, 0.02, 1.6, 1.64, -0.7, 0.7, true);
    for (let i = 0; i < 6; i++) G.box(-0.42 + i * 0.03, 0.42 - i * 0.03, 1.62, 1.65, -0.62 + i * 0.24, -0.6 + i * 0.24, true);
    G.put(b, P.steel);
  });
}

/** An air-conditioner's outdoor unit, facing +Z in its frame. */
export function acUnit(b: Builder, at: Vec3, facing: Facing = '+z'): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(0.8, 0.6, 0.3, P.cladWhite, { jitter: false });
    b.panel(0.44, 0.44, P.cladGrey, { at: [-0.1, 0.08, 0.15], shape: 'circle', depth: 0.02 });
  });
}

/**
 * The family car beside a house, standing along z with its nose to +z (or turned by `rotY`): a body, a cabin with
 * sloping glass and four wheels, about 70 triangles.
 */
export function familyCar(b: Builder, at: Vec3, rotY: number, color: number, kind: 'saloon' | 'hatch' | 'kei'): void {
  const [L, W, H] = { saloon: [4.1, 1.55, 1.32], hatch: [4.2, 1.72, 1.48], kei: [3.35, 1.46, 1.72] }[kind];
  // the cabin: where the glass starts and ends at the waist and at the roof, from the tail
  const [a0, a1, r0, r1] = { saloon: [0.16, 0.72, 0.28, 0.58], hatch: [0.02, 0.76, 0.1, 0.52], kei: [0.01, 0.84, 0.03, 0.68] }[kind];
  const z = (k: number) => -L / 2 + L * k;
  const w = W / 2;
  const r = w - 0.13;
  const belt = kind === 'kei' ? 0.95 : 0.84;
  const body = new Geo().box(-w, w, 0.24, belt, z(0), z(1));
  const roof = new Geo().quad([-r, H, z(r1)], [r, H, z(r1)], [r, H, z(r0)], [-r, H, z(r0)]);
  const glass = new Geo();
  glass.quad([-w + 0.05, belt, z(a1)], [w - 0.05, belt, z(a1)], [r, H, z(r1)], [-r, H, z(r1)]);
  glass.quad([w - 0.05, belt, z(a0)], [-w + 0.05, belt, z(a0)], [-r, H, z(r0)], [r, H, z(r0)]);
  glass.quad([w - 0.05, belt, z(a1)], [w - 0.05, belt, z(a0)], [r, H, z(r0)], [r, H, z(r1)]);
  glass.quad([-w + 0.05, belt, z(a0)], [-w + 0.05, belt, z(a1)], [-r, H, z(r1)], [-r, H, z(r0)]);
  // the door post
  for (const s of [-1, 1] as const) {
    const m = (a0 + a1) / 2;
    const q: V3[] = [[s * (w - 0.03), belt, z(m + 0.012)], [s * (w - 0.03), belt, z(m - 0.012)], [s * (r + 0.02), H, z(m - 0.012)], [s * (r + 0.02), H, z(m + 0.012)]];
    if (s > 0) body.quad(q[0], q[1], q[2], q[3]);
    else body.quad(q[1], q[0], q[3], q[2]);
  }
  const dark = new Geo();
  for (const k of [0.2, 0.8])
    for (const s of [-1, 1]) {
      const ring = Array.from({ length: 6 }, (_, i): V3 => [s * (w + 0.02), 0.31 + Math.sin(i * 1.047) * 0.31, z(k) + Math.cos(i * 1.047) * 0.31]);
      for (let i = 1; i < 5; i++) if (s > 0) dark.tri(ring[0], ring[i + 1], ring[i]);
      else dark.tri(ring[0], ring[i], ring[i + 1]);
    }
  const o = { at, rotY };
  const edge = new Geo().quad([-w * 0.85, 0.62, z(1) + 0.01], [w * 0.85, 0.62, z(1) + 0.01], [w * 0.85, 0.76, z(1) + 0.01], [-w * 0.85, 0.76, z(1) + 0.01]);
  body.put(b, color, o);
  roof.put(b, tint(color, 0.03), o);
  glass.put(b, P.glassDark, { ...o, glow: false });
  dark.put(b, P.black, o);
  edge.put(b, P.aluminium, o);
}
