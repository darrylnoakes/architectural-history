import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';
import { Bag, fr, type Fr } from '../lineages/gate/shared';

/*
 * Small cheap things shared by the yards of the sultans' qasba (qasba.ts) and the first town's mound
 * (mound.ts): beds of crops, thorn hedges, posts and rails, goats. Everything of one colour is gathered
 * into one piece by `Layers`.
 */
export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.of(color).box(f, x0, x1, y0, y1, z0, z1);
  }
  add(b: Builder): void {
    for (const [color, t] of this.bags) t.add(b, color);
  }
}
/** A frame standing at (x, y, z), turned by `rotY`. */
export const frame = (x: number, y: number, z: number, rotY = 0): Fr => fr([x, y, z], rotY);

export type Bed = 'wheat' | 'gram' | 'mustard' | 'stubble' | 'plough' | 'greens' | 'aubergine' | 'cane';
const BED: Record<Bed, [number, number]> = {
  wheat: [P.wheatGreen, 0.3], gram: [tint(P.leaf, -0.03), 0.35], mustard: [P.mustardField, 0.8], stubble: [mix(P.wheatRipe, P.earth, 0.45), 0.06], plough: [mix(P.soil, P.earth, 0.55), 0.05],
  greens: [mix(P.leaf, P.wheatGreen, 0.5), 0.22], aubergine: [mix(P.leafDark, P.leaf, 0.35), 0.5], cane: [mix(P.leaf, P.grassDry, 0.45), 1.9],
};
const BUND = mix(P.earth, P.grassDry, 0.45);
/** A bed or a small field: the crop on its low bank of earth, twenty triangles or a little more. */
export function bed(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, kind: Bed): void {
  const [color, h] = BED[kind];
  L.box(BUND, f, x0, x1, -0.03, 0.12, z0, z1);
  if (h < 0.7) return L.box(color, f, x0 + 0.4, x1 - 0.4, 0.1, 0.12 + h, z0 + 0.4, z1 - 0.4);
  // (a tall crop stands in rows)
  const n = Math.max(2, Math.round((z1 - z0) / 3.2));
  for (let i = 0; i < n; i++) L.box(color, f, x0 + 0.4, x1 - 0.4, 0.1, 0.12 + h * (1 - (i % 2) * 0.1), z0 + 0.4 + ((z1 - z0 - 0.8) * i) / n, z0 + 0.4 + ((z1 - z0 - 0.8) * (i + 0.72)) / n);
}
const THORN = mix(P.bark, P.grassDry, 0.5);
/** A hedge of cut thorn round a rectangle, with a gap in the front (+z). */
export function hedge(L: Layers, f: Fr, w: number, d: number, h = 0.8): void {
  const [a, c, t] = [w / 2, d / 2, 0.45];
  L.box(THORN, f, -a, a, 0, h, -c, -c + t);
  L.box(THORN, f, -a, -a + t, 0, h * 0.9, -c + t, c);
  L.box(THORN, f, a - t, a, 0, h, -c + t, c);
  L.box(THORN, f, -a + t, a - 2.4, 0, h * 0.85, c - t, c);
}
/** A line of posts from a to c with `rails` bars between them, on the level. */
export function fence(L: Layers, a: [number, number], c: [number, number], y: number, o: { step: number; h: number; t: number; rails: number[]; r: number; post: number; rail: number }): void {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const n = Math.max(1, Math.round(len / o.step));
  const f = frame(a[0], y, a[1], Math.atan2(-(c[1] - a[1]), c[0] - a[0]));
  for (let i = 0; i <= n; i++) L.box(o.post, f, (len * i) / n - o.t / 2, (len * i) / n + o.t / 2, 0, o.h, -o.t / 2, o.t / 2);
  for (const h of o.rails) L.box(o.rail, f, 0, len, h - o.r, h + o.r, -o.r, o.r);
}
/** A goat, nose toward local +Z: forty triangles. */
export function goat(L: Layers, x: number, y: number, z: number, rotY: number, color: number): void {
  const f = frame(x, y, z, rotY);
  L.box(color, f, -0.14, 0.14, 0.34, 0.68, -0.42, 0.34);
  L.box(color, f, -0.08, 0.08, 0.6, 0.98, 0.3, 0.58);
  for (const s of [-0.3, 0.24]) L.box(tint(color, -0.08), f, -0.12, 0.12, 0, 0.36, s - 0.05, s + 0.05);
}
/** Rows of pots set out to dry or for sale, each a small eight-sided pyramid stump cut short: ten triangles. */
export function pots(L: Layers, f: Fr, x0: number, z0: number, cols: number, rows: number, step = 0.62, color: number = P.terracotta): void {
  for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) {
    const [x, z, r] = [x0 + i * step, z0 + k * step, 0.17 + ((i * 3 + k * 5) % 4) * 0.025];
    L.box((i + k) % 3 ? color : tint(color, 0.05), f, x - r, x + r, 0, r * 1.7, z - r, z + r);
  }
}
/** An awning of cloth or matting on four poles, falling to the front. */
export function awning(L: Layers, f: Fr, w: number, d: number, color: number): void {
  const [a, c] = [w / 2, d / 2];
  for (const x of [-a, a]) for (const z of [-c, c]) L.box(P.bamboo, f, x - 0.05, x + 0.05, 0, z > 0 ? 1.8 : 2.25, z - 0.05, z + 0.05);
  const T = L.of(color);
  const q: Vec3[] = [f(-a - 0.2, 1.75, c + 0.25), f(a + 0.2, 1.75, c + 0.25), f(a + 0.2, 2.3, -c - 0.15), f(-a - 0.2, 2.3, -c - 0.15)];
  T.quad(q[0], q[1], q[2], q[3]);
  T.quad(q[3], q[2], q[1], q[0]);
}
