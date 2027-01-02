import type { Builder } from './builder';
import { P, mix, tint } from './palette';
import { CONCRETE, PAINT } from './road-styles';
import { Bags, tbox, turn, type Frame, type V } from './tris';

/**
 * What stands beside roads and over them. Every piece is drawn in a frame that looks the way the traffic runs: x
 * forward, y up, z to the driver's right. Faces meant to be read look back at the driver.
 */

/** Colours of direction signs: green, blue, brown, white. */
export const SIGNS = { green: 0x1f6b47, blue: 0x24528f, brown: 0x6b4a33, white: 0xf0efe8 } as const;
const POLE = P.steel;
const DARK = 0x25282b;

const face = (L: Bags, color: number, f: Frame, x: number, z0: number, z1: number, y0: number, y1: number) =>
  L.of(color).quad(f(x, y0, z0), f(x, y0, z1), f(x, y1, z1), f(x, y1, z0));

/** What is on a panel: bars for lines of text, an arrow, a shield for the road's number. */
export interface SignLook {
  color: number;
  arrow?: 'down' | 'right' | 'left' | 'up' | 'none';
  lines?: number;
  shield?: number;
  /** A small tab on top, as on American exit signs. */
  tab?: boolean;
}

/** One sign board between z0 and z1. */
export function board(L: Bags, f: Frame, z0: number, z1: number, y0: number, y1: number, o: SignLook): void {
  const ink = o.color === SIGNS.white ? 0x2b2d30 : 0xf0efe8;
  tbox(L.of(tint(P.steel, -0.05)), f, 0, 0.1, y0, y1, z0, z1);
  face(L, ink, f, -0.015, z0, z1, y0, y1);
  const b = 0.07;
  face(L, o.color, f, -0.03, z0 + b, z1 - b, y0 + b, y1 - b);
  const [w, h] = [z1 - z0, y1 - y0];
  const n = o.lines ?? 2;
  const arrow = o.arrow ?? 'none';
  const side = arrow === 'none' ? 0 : arrow === 'down' ? 0 : Math.min(w * 0.3, 1.1);
  const foot = arrow === 'down' ? Math.min(0.75, h * 0.3) : 0;
  const room = h - 0.5 - foot;
  for (let i = 0; i < n; i++) {
    const t = Math.min(0.34, (room / n) * 0.55);
    const y = y1 - 0.3 - t - (room / n) * i;
    const len = (w - 0.7 - side) * (i % 2 ? 0.6 : 0.88);
    const from = z0 + 0.35 + (o.shield !== undefined && i === 0 ? 0.75 : 0);
    face(L, ink, f, -0.045, from, Math.min(z1 - 0.3 - side, from + len), y, y + t);
  }
  if (o.shield !== undefined) face(L, o.shield, f, -0.05, z0 + 0.3, z0 + 0.9, y1 - 0.85, y1 - 0.25);
  if (arrow !== 'none') {
    const [cz, cy, k] = arrow === 'down' ? [(z0 + z1) / 2, y0 + 0.12 + foot / 2, foot * 0.5] : [z1 - 0.3 - side / 2, (y0 + y1) / 2, side * 0.48];
    const turnBy = { down: Math.PI, up: 0, right: Math.PI / 4, left: -Math.PI / 4 }[arrow];
    const p = (u: number, v: number): V => f(-0.05, cy + (v * Math.cos(turnBy) - u * Math.sin(turnBy)) * k, cz + (u * Math.cos(turnBy) + v * Math.sin(turnBy)) * k);
    const A = L.of(ink);
    A.tri(p(0.75, 0.1), p(-0.75, 0.1), p(0, 1));
    A.quad(p(0.22, -1), p(-0.22, -1), p(-0.22, 0.1), p(0.22, 0.1));
  }
  if (o.tab) {
    tbox(L.of(o.color), f, -0.03, 0.06, y1, y1 + 0.55, z1 - Math.min(2, w * 0.45), z1);
    face(L, ink, f, -0.045, z1 - Math.min(2, w * 0.45) + 0.2, z1 - 0.2, y1 + 0.16, y1 + 0.38);
  }
}

/**
 * A gantry over the road from z0 to z1 (only one leg, at the end named by `arm`, if given), its boards hung where given. `style`: lattice =
 * a truss (the United States, Italy), beam = a steel box (Europe).
 */
export function gantry(L: Bags, f: Frame, z0: number, z1: number, boards: { z0: number; z1: number; h: number; look: SignLook }[], o: { style?: 'lattice' | 'beam'; arm?: 'z0' | 'z1'; clear?: number; foot?: [number, number] } = {}): void {
  const S = L.of(POLE);
  const y = (o.clear ?? 5.6) + 1.1;
  const [g0, g1] = o.foot ?? [0, 0];
  for (const [z, g] of o.arm === 'z1' ? [[z1, g1]] : o.arm === 'z0' ? [[z0, g0]] : [[z0, g0], [z1, g1]]) {
    if (o.style === 'lattice') {
      for (const x of [-0.5, 0.5]) tbox(S, f, x + 0.25 - 0.1, x + 0.25 + 0.1, g - 0.4, y + 1.2, z - 0.1, z + 0.1);
      for (let k = 0; k < 4; k++) {
        const [a, b] = [g + ((y - g) * k) / 4, g + ((y - g) * (k + 1)) / 4];
        S.quad(f(-0.25 + (k % 2), a, z - 0.05), f(-0.25 + (k % 2), a, z + 0.05), f(0.75 - (k % 2), b, z + 0.05), f(0.75 - (k % 2), b, z - 0.05));
      }
    } else tbox(S, f, 0.12, 0.48, g - 0.4, y + 0.9, z - 0.18, z + 0.18);
    tbox(L.of(CONCRETE), f, -0.5, 1, g - 0.5, g + 0.35, z - 0.4, z + 0.4);
  }
  if (o.style === 'lattice') {
    for (const x of [-0.25, 0.75]) for (const h of [0.1, 1.2]) tbox(S, f, x - 0.06, x + 0.06, y + h - 0.06, y + h + 0.06, z0, z1);
    const n = Math.max(2, Math.round((z1 - z0) / 1.6));
    for (let k = 0; k < n; k++) {
      const [a, b] = [z0 + ((z1 - z0) * k) / n, z0 + ((z1 - z0) * (k + 1)) / n];
      const [p, q] = k % 2 ? [0.1, 1.2] : [1.2, 0.1];
      for (const x of [-0.25, 0.75]) S.quad(f(x, y + p - 0.05, a), f(x, y + q - 0.05, b), f(x, y + q + 0.05, b), f(x, y + p + 0.05, a));
    }
  } else tbox(S, f, 0.08, 0.52, y + 0.1, y + 0.75, z0, z1);
  for (const b of boards) board(L, (u, v, w) => f(u - (o.style === 'lattice' ? 0.42 : 0.05), v, w), b.z0, b.z1, y + 0.65 - b.h / 2, y + 0.65 + b.h / 2, b.look);
}

/** A board on posts beside the road, its middle at the frame's origin. */
export function vergeSign(L: Bags, f: Frame, w: number, h: number, look: SignLook, clear = 1.8): void {
  for (const z of w > 1.6 ? [-w * 0.32, w * 0.32] : [0]) tbox(L.of(POLE), f, 0.1, 0.22, -0.6, clear + h * 0.8, z - 0.07, z + 0.07);
  board(L, f, -w / 2, w / 2, clear, clear + h, look);
}

/** A lamp column with an arm to its left and, if `double`, one to its right. */
export function lampColumn(L: Bags, lit: Bags, b: Builder | null, f: Frame, o: { h?: number; double?: boolean; age?: 'modern' | '1960' | '1935'; reach?: number; light?: number; pole?: number } = {}): void {
  const h = o.h ?? 10;
  const r = o.reach ?? 2.2;
  const C = L.of(o.pole ?? (o.age === '1960' ? CONCRETE : o.age === '1935' ? mix(P.castIron, 0x3f5a48, 0.5) : POLE));
  const [x0, , z0] = f(0, 0, 0);
  const y0 = f(0, 0, 0)[1];
  turn(C, [[0.13, -0.5], [0.07, h]], 5, x0, z0, y0);
  for (const s of o.double ? [-1, 1] : [-1]) {
    const q = (z: number, y: number, x: number) => f(x, y, s * z);
    // the arm rises a little to the lantern
    for (const [a, c] of [[-0.05, 0.05], [0.05, -0.05]]) C.quad(q(0, h - 0.25, a), q(r, h + 0.12, a), q(r, h + 0.22, c), q(0, h - 0.12, c));
    tbox(L.of(o.age === '1935' ? DARK : P.aluminium), (x, y, z) => f(x, y, s * z), -0.16, 0.16, h + 0.08, h + 0.24, r - 0.1, r + 0.7);
    lit.of(o.light ?? 0xffe9b8).quad(f(-0.12, h + 0.07, s * r), f(0.12, h + 0.07, s * r), f(0.12, h + 0.07, s * (r + 0.6)), f(-0.12, h + 0.07, s * (r + 0.6)));
    b?.light(f(0, 0.05, s * (r + 0.3)), 11, o.light ?? 0xffdca0);
  }
}

/** A head of three lights looking back at the driver, its top at y. */
export function signalHead(L: Bags, lit: Bags, f: Frame, x: number, y: number, z: number, on: 'red' | 'green', o: { yellow?: boolean } = {}): void {
  tbox(L.of(o.yellow ? 0xc99a2e : DARK), f, x - 0.02, x + 0.22, y - 1.02, y, z - 0.17, z + 0.17);
  const c = { red: 0xd8342a, amber: 0x6b4a1c, green: 0x2fae6a };
  for (const [i, k] of (['red', 'amber', 'green'] as const).entries()) {
    const yy = y - 0.18 - i * 0.33;
    const shine = k === on;
    face(shine ? lit : L, shine ? c[k] : tint(c[k], k === 'amber' ? 0 : -0.25), f, x - 0.035, z - 0.11, z + 0.11, yy - 0.11, yy + 0.11);
  }
}

/** A post with a head on it, as in Europe; the head hangs over the road too if `arm` metres are given. */
export function signalPost(L: Bags, lit: Bags, f: Frame, on: 'red' | 'green', arm = 0): void {
  tbox(L.of(mix(DARK, POLE, 0.5)), f, -0.07, 0.07, -0.4, arm ? 6.1 : 3.3, -0.07, 0.07);
  signalHead(L, lit, f, -0.28, 3.25, 0, on);
  if (!arm) return;
  tbox(L.of(mix(DARK, POLE, 0.5)), f, -0.06, 0.06, 5.95, 6.1, -arm, 0);
  signalHead(L, lit, f, -0.25, 6.3, -arm + 0.3, on);
}

/** An American mast arm: a tall post on the far corner, its arm over the lanes with a head to each. */
export function mastArm(L: Bags, lit: Bags, f: Frame, reach: number, heads: number[], on: 'red' | 'green'): void {
  const S = L.of(P.aluminium);
  tbox(S, f, -0.14, 0.14, -0.4, 6.6, -0.14, 0.14);
  tbox(L.of(CONCRETE), f, -0.35, 0.35, -0.4, 0.25, -0.35, 0.35);
  tbox(S, f, -0.09, 0.09, 6.0, 6.18, -reach, 0);
  for (const z of heads) signalHead(L, lit, f, -0.3, 6.45, -z, on, { yellow: true });
}

/** An emergency telephone on its post, orange. */
export function phone(L: Bags, f: Frame): void {
  tbox(L.of(0xd9772b), f, -0.16, 0.16, -0.2, 1.45, -0.2, 0.2);
  tbox(L.of(SIGNS.blue), f, -0.05, 0.05, 1.45, 2.05, -0.3, 0.3);
}

/** A marker post with its reflector. */
export function delineator(L: Bags, f: Frame): void {
  tbox(L.of(0xeeede8), f, -0.03, 0.03, -0.2, 0.95, -0.06, 0.06, true, false);
  tbox(L.of(DARK), f, -0.035, 0.035, 0.66, 0.82, -0.065, 0.065, true, false);
}

/** A mast of an electric railway with its bracket over one track, `off` metres to its left. */
export function railMast(L: Bags, f: Frame, off: number, h = 7.4): void {
  const S = L.of(POLE);
  tbox(S, f, -0.12, 0.12, -0.5, h, -0.12, 0.12);
  tbox(S, f, -0.04, 0.04, h - 0.9, h - 0.8, -off - 0.3, 0);
  S.quad(f(0, h - 2.1, 0), f(0, h - 2.0, 0), f(0, h - 0.85, -off), f(0, h - 0.95, -off));
  S.quad(f(0, h - 2.0, 0), f(0, h - 2.1, 0), f(0, h - 0.95, -off), f(0, h - 0.85, -off));
  tbox(S, f, -0.03, 0.03, 5.75, h - 0.85, -off - 0.04, -off + 0.04);
}

export const WHITE = PAINT;
