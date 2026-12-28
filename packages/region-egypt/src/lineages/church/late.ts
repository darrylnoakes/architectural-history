import { P, tint, type Builder } from '@ah/kit';
import { BT, CX, H, HS, HW, IW, STONE, Tri, Z0, Z1, ZS, smallDome } from './shared';

/* What the ruin of about 1400 keeps of its small church, and the revived monastery keeps of the ruin. */

/** The blank wall between the court and the church: mud, one low door. */
export function mudFront(b: Builder, color: number): void {
  b.box(IW * 2, HS + 0.5, 0.9, color, { at: [CX, 0, ZS + 0.45], jitter: false });
  b.panel(1.9, 2.7, tint(color, 0.06), { at: [CX, 0, ZS + 0.9], depth: 0.1 });
  b.panel(1.05, 1.95, P.mashrabiyaWood, { at: [CX, 0, ZS + 0.9], depth: 0.15 });
}

export const LOW_DOMES: [number, number, number][] = [[-5.7, -22, 2.5], [0, -20.6, 2.7], [5.7, -22, 2.5], [0, -26.2, 2.4]];
/** Four low domes on a flat mud roof. */
export function lowDomes(b: Builder, color: number): void {
  b.box(IW * 2 + 1.4, 0.35, 12.4, tint(color, -0.05), { at: [CX, HS, (ZS - 29.6) / 2], jitter: false });
  for (const [x, z, r] of LOW_DOMES) {
    b.cyl(r * 1.1, 0.55, color, { at: [CX + x, HS + 0.35, z], segs: 8, rotY: Math.PI / 8, jitter: false });
    smallDome(b, r, r * 0.78, color, [CX + x, HS + 0.9, z], 14, 4);
    b.cyl(0.13, 0.3, tint(color, -0.1), { at: [CX + x, HS + 0.85 + r * 0.78, z], segs: 5, jitter: false });
  }
}

/** Places where the facing had gone, filled flush with other masonry: courses with ragged ends. */
export function patches(b: Builder, color: number): void {
  const T = new Tri();
  const q = (f: (u: number, y: number) => [number, number, number], u0: number, u1: number, y0: number, y1: number) => T.quad(f(u0, y0), f(u1, y0), f(u1, y1), f(u0, y1));
  const front = (u: number, y: number): [number, number, number] => [CX + u, y, Z1 + 0.035 - BT * y];
  const right = (u: number, y: number): [number, number, number] => [CX + HW + 0.035 - BT * y, y, u];
  const left = (u: number, y: number): [number, number, number] => [CX - HW - 0.035 + BT * y, y, u];
  const back = (u: number, y: number): [number, number, number] => [CX + u, y, Z0 - 0.035 + BT * y];
  const steps = (f: typeof front, u: number, w: number, y0: number, n: number, grow: number) => {
    for (let i = 0; i < n; i++) q(f, u - w / 2 - grow * i + (i % 2) * 0.35, u + w / 2 + grow * i - (i % 3) * 0.3, y0 + i * 0.55, y0 + (i + 1) * 0.55);
  };
  steps(front, -7.6, 1.2, 6.5, 7, 0.32);
  steps(left, 10.5, 0.8, 6.4, 7, 0.3);
  steps(left, -10.7, 0.6, 9, 3, 0.35);
  steps(right, -3, 0.7, 8.4, 4, 0.5);
  steps(right, 4.4, 1.6, 0.2, 3, -0.15);
  steps(back, 2.6, 0.8, 9, 3, 0.4);
  T.put(b, color);
}

/** The lengths of cornice missing from the ruin, put back as a plain hollow moulding in new stone. */
export function mendCornice(b: Builder): void {
  const e = HW - BT * H, z0 = Z0 + BT * H, z1 = Z1 - BT * H, s = tint(STONE, 0.06), n = (z1 - z0) / 9;
  const run = (len: number, at: [number, number, number], rotY: number) => b.extrude([[0, 0], [0.15, 0.08], [0.17, 0.2], [0.04, 0.3], [0.09, 0.62], [0.3, 0.95], [0.72, 1.17], [0.72, 1.45], [-1.2, 1.45], [-1.2, 0]], len, s, { at, rotY, jitter: false });
  // extrude looks along Z with x outward: turn it for each side
  run((e * 4) / 5 + 0.6, [CX - e + (e * 2) / 5 - 0.3, H, z1], -Math.PI / 2);
  run(n * 2 + 0.6, [CX - e, H, z1 - n + 0.3], Math.PI);
  run(n, [CX - e, H, z0 + n * 3.5], Math.PI);
  run(n * 2, [CX + e, H, z0 + n * 5], 0);
  run((e * 2) / 5, [CX - e + ((e * 2) / 5) * 3.5, H, z0], Math.PI / 2);
}
