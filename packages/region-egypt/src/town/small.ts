import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';
import { Bag, fr, type Fr } from '../lineages/gate/shared';

/*
 * Small cheap things for the yards, the threshing floors and the streets. Everything of one colour in a prop is
 * gathered into one piece by `Layers`; no item is more than some forty triangles.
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
  /** A round heap: rings of [radius, height], its top a point if the last radius is 0. */
  heap(color: number, f: Fr, x: number, z: number, rings: [number, number][], n = 7, squash = 1): void {
    const T = this.of(color);
    const p = (r: number, y: number, i: number): Vec3 => {
      const a = (i / n) * Math.PI * 2;
      return f(x + Math.cos(a) * r, y, z - Math.sin(a) * r * squash);
    };
    for (let k = 0; k + 1 < rings.length; k++)
      for (let i = 0; i < n; i++) {
        const [[r0, y0], [r1, y1]] = [rings[k], rings[k + 1]];
        if (r1 === 0) T.tri(p(r0, y0, i), p(r0, y0, i + 1), f(x, y1, z));
        else T.quad(p(r0, y0, i), p(r0, y0, i + 1), p(r1, y1, i + 1), p(r1, y1, i));
      }
  }
  add(b: Builder): void {
    for (const [color, t] of this.bags) t.add(b, color);
  }
}
export const frame = (x: number, y: number, z: number, rotY = 0): Fr => fr([x, y, z], rotY);

const MUD = mix(P.mudPlasterNile, P.nileMud, 0.35);
const STRAW = mix(P.wheatStubble, P.wheatRipe, 0.4);
const DUNG = mix(P.nileMud, P.desertGravel, 0.25);
const WOOD = P.palmLog;

export const oven = (L: Layers, f: Fr): void => {
  L.heap(MUD, f, 0, 0, [[0.8, 0], [0.72, 0.6], [0.4, 1], [0.16, 1.1]], 7);
  L.box(tint(P.nileMud, -0.12), f, -0.2, 0.2, 0.05, 0.4, 0.6, 0.8);
};
export const straw = (L: Layers, f: Fr, s = 1): void => L.heap(STRAW, f, 0, 0, [[1.7 * s, 0], [1.45 * s, 0.9 * s], [0, 2.1 * s]], 8);
/** Cakes of dung and straw, dried for fuel, stacked in a drum. */
export const dungCakes = (L: Layers, f: Fr): void => L.heap(DUNG, f, 0, 0, [[0.9, 0], [0.95, 1], [0.6, 1.5], [0, 1.7]], 7);
export const jars = (L: Layers, f: Fr, n: number): void => {
  for (let i = 0; i < n; i++) L.heap(i % 3 ? P.terracotta : tint(P.terracotta, 0.06), f, (i % 3) * 0.6 - 0.6, Math.floor(i / 3) * 0.55, [[0.12, 0], [0.26, 0.32], [0.12, 0.62]], 5);
};
export const bricks = (L: Layers, f: Fr, color: number): void => {
  for (let i = 0; i < 4; i++) L.box(i % 2 ? color : tint(color, -0.05), f, -1.4 + i * 0.72, -0.8 + i * 0.72, 0, 0.9 - (i === 3 ? 0.4 : 0), -0.45, 0.45);
};
export const rubbish = (L: Layers, f: Fr, s: number, color: number): void => {
  L.heap(color, f, 0, 0, [[2.6 * s, 0], [1.7 * s, 0.5 * s], [0.6 * s, 0.8 * s], [0, 0.85 * s]], 8, 0.7);
};
/** An awning of matting or cloth on four poles. */
export function awning(L: Layers, f: Fr, w: number, d: number, color: number, h = 2.2): void {
  const [a, c] = [w / 2, d / 2];
  for (const x of [-a, a]) for (const z of [-c, c]) L.box(WOOD, f, x - 0.06, x + 0.06, 0, z > 0 ? h - 0.25 : h + 0.1, z - 0.06, z + 0.06);
  const T = L.of(color);
  const q: Vec3[] = [f(-a - 0.25, h - 0.3, c + 0.3), f(a + 0.25, h - 0.3, c + 0.3), f(a + 0.25, h + 0.15, -c - 0.2), f(-a - 0.25, h + 0.15, -c - 0.2)];
  T.quad(q[0], q[1], q[2], q[3]);
  T.quad(q[3], q[2], q[1], q[0]);
}
/** A pen of low mud walls, open in front. */
export function pen(L: Layers, f: Fr, w: number, d: number, color: number = MUD, h = 1.1): void {
  const [a, c] = [w / 2, d / 2];
  L.box(color, f, -a, a, 0, h, -c, -c + 0.35);
  L.box(color, f, -a, -a + 0.35, 0, h * 0.92, -c, c);
  L.box(color, f, a - 0.35, a, 0, h * 0.85, -c, c);
  L.box(color, f, -a, a - 1.6, 0, h * 0.8, c - 0.35, c);
}
/** A pen or fence of reed matting and stakes. */
export function reedPen(L: Layers, f: Fr, w: number, d: number): void {
  const [a, c] = [w / 2, d / 2];
  const R = P.reedMat;
  L.box(R, f, -a, a, 0, 1.3, -c, -c + 0.1);
  L.box(tint(R, -0.04), f, -a, -a + 0.1, 0, 1.2, -c, c);
  L.box(tint(R, 0.03), f, a - 0.1, a, 0, 1.25, -c, c * 0.4);
}
/** A goat or sheep, nose toward local +Z: thirty triangles. */
export function goat(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.14, 0.14, 0.34, 0.68, -0.42, 0.34);
  L.box(color, f, -0.08, 0.08, 0.6, 0.98, 0.3, 0.58);
  for (const s of [-0.3, 0.24]) L.box(tint(color, -0.08), f, -0.12, 0.12, 0, 0.36, s - 0.05, s + 0.05);
}
/** A threshing floor: a round of beaten earth with straw on it, and the heaps of grain and chaff beside it. */
export function threshing(L: Layers, f: Fr): void {
  L.heap(mix(MUD, STRAW, 0.45), f, 0, 0, [[5.6, 0.02], [5.4, 0.1], [0, 0.12]], 14);
  L.heap(STRAW, f, 0.4, 0.2, [[3.4, 0.1], [2.8, 0.34], [0, 0.4]], 10);
  L.heap(P.wheatRipe, f, 4.6, -3.6, [[1.3, 0.05], [0, 1]], 7);
  L.heap(STRAW, f, -5, -4, [[2.2, 0], [1.9, 1.2], [0, 2.7]], 8);
}
/** A flat bed of crop on its bank. */
export function bed(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, color: number, h: number): void {
  L.box(color, f, x0, x1, -0.05, h, z0, z1);
}
/** A minibus, 4.8 m, nose toward local +Z. */
export function microbus(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.9, 0.9, 0.35, 1.05, -2.4, 2.4);
  L.box(P.windowDark, f, -0.88, 0.88, 1.05, 1.6, -2.3, 1.8);
  L.box(P.white, f, -0.86, 0.86, 1.6, 2.05, -2.3, 1.6);
  for (const x of [-0.75, 0.75]) for (const z of [-1.5, 1.5]) L.box(P.black, f, x - 0.13, x + 0.13, 0, 0.62, z - 0.31, z + 0.31);
}
/** A lorry or pick-up with a load. */
export function lorry(L: Layers, f: Fr, cab: number, load: number, long = 3.4): void {
  L.box(cab, f, -0.95, 0.95, 0.5, 2.1, long / 2, long / 2 + 1.6);
  L.box(P.windowDark, f, -0.85, 0.85, 1.35, 1.9, long / 2 + 1.6, long / 2 + 1.63);
  L.box(P.castIron, f, -0.9, 0.9, 0.45, 0.8, -long / 2 - 0.4, long / 2);
  L.box(load, f, -0.95, 0.95, 0.8, 1.9, -long / 2 - 0.4, long / 2 - 0.1);
  for (const x of [-0.8, 0.8]) for (const z of [-long / 2 + 0.3, long / 2 + 0.7]) L.box(P.black, f, x - 0.15, x + 0.15, 0, 0.8, z - 0.4, z + 0.4);
}
/** A flat cart on two wheels, its shafts forward (+z). */
export function cart(L: Layers, f: Fr, load: number | null): void {
  L.box(WOOD, f, -0.65, 0.65, 0.65, 0.78, -1.2, 1.1);
  for (const x of [-0.75, 0.75]) L.box(tint(WOOD, -0.08), f, x - 0.05, x + 0.05, 0.05, 1.15, -0.6, 0.5);
  for (const x of [-0.45, 0.45]) L.box(WOOD, f, x - 0.04, x + 0.04, 0.68, 0.76, 1.1, 2.6);
  if (load !== null) L.box(load, f, -0.6, 0.6, 0.78, 1.45, -1.1, 0.8);
}
/** A kiosk with a shutter and an awning. */
export function kiosk(L: Layers, f: Fr, color: number, cloth: number): void {
  L.box(color, f, -1.2, 1.2, 0, 2.3, -0.9, 0.7);
  L.box(P.windowDark, f, -1, 1, 1, 1.9, 0.7, 0.74);
  L.box(cloth, f, -1.3, 1.3, 2.05, 2.15, 0.7, 1.9);
}
