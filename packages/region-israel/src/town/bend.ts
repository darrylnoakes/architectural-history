import type { Builder, SiteProp } from '@ah/kit';
import { ground as land, type P2 } from './plan';

/*
 * The bends of the streets. The plan of the town is drawn on straight lines (plan.ts): roads, plots, blocks, trees and
 * carts. `bend` takes a place of the plan to the place in the world where it lies: the trunk road goes round the foot of
 * the mound, the road from the coast sways, the lanes of the old town turn a little at every crossing. All that stands
 * along a street goes with it, so nothing has to be drawn on a curve.
 *
 * It moves nothing on the mound, on the hills, on the colony's rise and among the estates, which were laid out straight,
 * nor at the railways, the motorway and the bridges over the wadi. Two rules for the tables below: a table may stretch the plan but
 * hardly press it together where rows of houses stand back to back (the houses would run into each other), and a street
 * may turn sharply only at a crossing, where no house stands.
 */
const XS = [-720, -610, -592, -568, -500, -462, -350, -255, -190, -110, -40, 22, 76, 100, 190, 290, 378, 480];
/** How far south things are moved: a line of the plan (its z), and the metres at each place along it. */
const SOUTH: [number, number[]][] = [
  [-720, [-60, -14, 0, 0, 0, 0, -52, -30, 0, -6, 0, -30, -48, -48, -24, 0, 0, 0]],
  [-340, [-60, -14, 0, 0, 0, 0, -52, -30, 0, -6, 0, -30, -48, -48, -24, 0, 0, 0]],
  [-318, [-30, -4, 0, 0, 0, 0, -12, -8, 0, 0, 0, -6, -10, -10, -6, 0, 0, 0]],
  [-285, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -2, -2, 0, 0]],
  [-235, [-20, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, -3, -10, -10, 0, 0]],
  [-160, [-52, -3, 0, 0, 0, 0, 22, 12, 6, -5, 1, 5, -1, -4, -13, -12, 0, 0]],
  [-109, [-30, 0, 0, 0, 0, 0, 16, 11, 6, -5, 1, 5, 0, 0, 0, 0, 0, 0]],
  [-64, [-10, 0, 0, 0, 0, 0, 6, 6, 6, -5, 1.5, 3, 0, 0, 0, 0, 0, 0]],
  [12, [0, 0, 0, 0, 0, 0, 0, 2, 6, -4, 1.5, 3, 0, 0, 0, 0, 0, 0]],
  [84, [0, 0, 0, 0, 0, 0, 0, 0, 6, -3, 2, 3, 0, 0, 0, 0, 0, 0]],
  [140, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  [205, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  [236, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, -5, 0, 0]],
  [270, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, -5, 0, 0]],
  [330, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  [720, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
];
/** How far east things are moved along the trunk road, and the share of it at each place across. */
const EAST: P2[] = [[-720, -78], [-460, -22], [-345, 0], [-255, 0], [-160, -5], [-109, -13], [-64, -21], [12, -21], [84, -9], [134, 0], [352, 0], [470, 16], [720, 78]];
const SHARE: P2[] = [[-720, 0], [-462, 0], [-420, 0], [-262, 1], [76, 1], [104, 0], [720, 0]];
const FAR_SHARE: P2[] = [[-720, 0], [-462, 0], [-200, 1], [60, 1], [378, 0], [720, 0]];

const along = (l: readonly P2[], v: number): number => {
  if (v <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (v <= l[i][0]) return l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * (v - l[i - 1][0])) / (l[i][0] - l[i - 1][0]);
  return l[l.length - 1][1];
};

const [STEP, X0, Z0, NX, NZ] = [2.5, -720, -720, 577, 577];
/** Evens out the corners of a table over `r` cells to each side, along x (stride 1) and along z. */
function smooth(a: Float32Array, r: number): Float32Array {
  let from = a;
  for (const [stride, n, m] of [[1, NX, NX], [NX, NZ, 1]] as const) {
    const to = new Float32Array(a.length);
    for (let j = 0; j < (stride === 1 ? NZ : NX); j++)
      for (let i = 0; i < n; i++) {
        let [s, w] = [0, 0];
        for (let k = -r; k <= r; k++) {
          const q = Math.min(n - 1, Math.max(0, i + k));
          const f = r + 1 - Math.abs(k);
          s += from[j * m + q * stride] * f;
          w += f;
        }
        to[j * m + i * stride] = s / w;
      }
    from = to;
  }
  return from;
}
const TABLES = (() => {
  const [u, v] = [new Float32Array(NX * NZ), new Float32Array(NX * NZ)];
  for (let j = 0; j < NZ; j++) {
    const z = Z0 + j * STEP;
    const k = Math.max(1, SOUTH.findIndex(([at]) => at >= z));
    const [[za, a], [zb, b]] = [SOUTH[k - 1], SOUTH[k]];
    const t = (z - za) / (zb - za);
    const row = XS.map((x, i): P2 => [x, a[i] * (1 - t) + b[i] * t]);
    const east = along(EAST, z);
    const share = z < -345 || z > 352 ? FAR_SHARE : SHARE;
    for (let i = 0; i < NX; i++) {
      const x = X0 + i * STEP;
      u[j * NX + i] = east * along(share, x);
      v[j * NX + i] = along(row, x);
    }
  }
  return { u: smooth(u, 6), v: smooth(v, 5) };
})();

/** Where a place of the plan lies in the world. */
export function bend(x: number, z: number): P2 {
  const [p, q] = [(x - X0) / STEP, (z - Z0) / STEP];
  const [i, j] = [Math.min(NX - 2, Math.max(0, Math.floor(p))), Math.min(NZ - 2, Math.max(0, Math.floor(q)))];
  const [s, t] = [Math.min(1, Math.max(0, p - i)), Math.min(1, Math.max(0, q - j))];
  const k = j * NX + i;
  const at = (a: Float32Array) => (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + NX] * (1 - s) + a[k + NX + 1] * s) * t;
  return [x + at(TABLES.u), z + at(TABLES.v)];
}
/** The place of the plan that lies at a place in the world. */
export function unbend(x: number, z: number): P2 {
  let [a, b] = [x, z];
  for (let i = 0; i < 8; i++) {
    const [u, v] = bend(a, b);
    [a, b] = [a + x - u, b + z - v];
  }
  return [a, b];
}
/** The height of the ground at a place of the plan. */
export const ground = (x: number, z: number): number => land(...bend(x, z));

/** A line of the plan, with a point every few metres where the plan bends it. */
export function bent(pts: readonly P2[], step = 7): P2[] {
  const out: P2[] = [];
  const put = (x: number, z: number) => void out.push(bend(x, z).map((v) => Math.round(v * 100) / 100) as P2);
  pts.forEach(([x, z], i) => {
    if (i) {
      const [ax, az] = pts[i - 1];
      const n = Math.ceil(Math.hypot(x - ax, z - az) / step);
      for (let k = 1; k < n; k++) put(ax + ((x - ax) * k) / n, az + ((z - az) * k) / n);
    }
    put(x, z);
  });
  // (points that add nothing go)
  for (let i = out.length - 2; i > 0; i--) {
    const [[ax, az], [x, z], [cx, cz]] = [out[i - 1], out[i], out[i + 1]];
    const l = Math.hypot(cx - ax, cz - az);
    if (l && Math.abs((x - ax) * (cz - az) - (z - az) * (cx - ax)) / l < 0.012 && l < 60) out.splice(i, 1);
  }
  return out;
}
/**
 * A plot or a thing that fronts a street: the middle of its front goes where the plan says, and the whole turns with the
 * street before it. `deep` is how far its front lies before its middle.
 */
export function settle(x: number, z: number, rotY: number, deep: number): { x: number; z: number; rotY: number } {
  const [s, c] = [Math.sin(rotY), Math.cos(rotY)];
  const [fx, fz] = [x + s * deep, z + c * deep];
  const [a, l, r] = [bend(fx, fz), bend(fx - c * 5, fz + s * 5), bend(fx + c * 5, fz - s * 5)];
  const turn = Math.atan2(l[1] - r[1], r[0] - l[0]);
  return Math.abs(turn - rotY) < 1e-4 && Math.hypot(a[0] - fx, a[1] - fz) < 1e-4 ? { x, z, rotY } : { x: a[0] - Math.sin(turn) * deep, z: a[1] - Math.cos(turn) * deep, rotY: turn };
}
/** A prop drawn in the plan, laid out in the world. */
export const laid = (p: SiteProp): SiteProp => ({
  ...p,
  build: (b: Builder, at) => p.build(b.bend(bend), (x, z) => at(...bend(x, z))),
});
