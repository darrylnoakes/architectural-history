import type { Site } from '@ah/kit';
import { plots } from '../plots';
import { SIZES } from './sizes';
import { bypass } from './bypass';
import { CENTRE, GOODS, natural } from './plan';

/*
 * The land as the town has made it: each plot is levelled, at the height of the land in its middle, and the new road
 * has had the bumps taken out from under it.
 */
interface Pad {
  x: number;
  z: number;
  w: number;
  d: number;
  cos: number;
  sin: number;
  y: number;
}
/** The height a plot stands at: the engine puts anything lower than 0.3 m on the level of the river's banks. */
const level = (y: number) => (y < 0.35 ? 0 : y);
const smoothed = bypass.level(natural);

const pads: Pad[] = plots
  .filter((p) => p.lineage !== 'crossing')
  .map((p) => {
    const [w, d] = SIZES[p.id] ?? SIZES[p.lineage];
    return { x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY), y: level(smoothed(p.x, p.z)) };
  });
/** Other ground that was levelled: [x0, z0, x1, z1]. */
export const LEVELLED: [number, number, number, number][] = [
  [-27, -39, 26, 7], // the market place
  [-12, 5, 14, 25], // and its foot
  [-470, 212, -300, 262], // the goods yard
  [-258, -28, -156, 11], // the park
  [-326, -74, -274, -22], // the cemetery
  [-122, 27, -78, 57], // the recreation ground
  [-176, 578, -96, 640], // the park and ride
];
for (const [x0, z0, x1, z1] of LEVELLED) {
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  pads.push({ x, z, w: (x1 - x0) / 2, d: (z1 - z0) / 2, cos: 1, sin: 0, y: x0 === GOODS.x0 ? GOODS.h : level(smoothed(x, z)) });
}

const CELL = 24;
const REACH = 9;
const cells = new Map<number, Pad[]>();
const key = (i: number, j: number) => (i + 500) * 1000 + j + 500;
for (const p of pads) {
  const r = Math.hypot(p.w, p.d) + REACH;
  for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++)
    for (let j = Math.floor((p.z - r) / CELL); j <= Math.floor((p.z + r) / CELL); j++) {
      const k = key(i, j);
      const c = cells.get(k);
      if (c) c.push(p);
      else cells.set(k, [p]);
    }
}

export function relief(x: number, z: number): number {
  const y = smoothed(x, z);
  const near = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
  if (!near) return y;
  let [sum, all] = [y * 0.03, 0.03];
  for (const p of near) {
    const [dx, dz] = [x - p.x, z - p.z];
    const d = Math.hypot(Math.max(0, Math.abs(dx * p.cos - dz * p.sin) - p.w), Math.max(0, Math.abs(dx * p.sin + dz * p.cos) - p.d));
    if (d >= REACH) continue;
    const k = ((REACH - d) / (REACH * (d + 0.12))) ** 2;
    sum += p.y * k;
    all += k;
  }
  return sum / all;
}

// ------------------------------------------------------------------ where the ground is drawn fine

/** The old town, with the castle's ditches and the priory. */
export const DETAIL = { x0: -96, z0: -72, x1: 108, z1: 98 };

function lines(centre: number, a: number, b: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / 1.5));
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = 1.5;
    while (Math.abs(x - centre) < 1700) {
      step = Math.min(80, step * 1.05);
      x += dir * step;
      out.push(x);
    }
  }
  return out.sort((p, q) => p - q);
}
const xs = lines(CENTRE[0], DETAIL.x0, DETAIL.x1);
const zs = lines(CENTRE[1], DETAIL.z0, DETAIL.z1);
const snap = (l: number[], v: number) => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
/** A patch, on the grid lines of the main sheet (as gridLines in apps/town/src/world/terrain.ts draws them), so that it meets its neighbours. */
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: snap(xs, x0) + 0.06, x1: snap(xs, x1) - 0.06, z0: snap(zs, z0) + 0.06, z1: snap(zs, z1) - 0.06, step });

export const PATCHES = [
  patch(-204, -98, 30, 100, 1.5), // the lock cut round the weir
  patch(-200, -72, 555, 665, 4), // the park and ride on its bank
  patch(62, 136, 240, 284, 2), // Lower Farm and its pond
  patch(10, 150, -545, -395, 4), // the junction on the North Road
  patch(300, 478, -140, 400, 4), // the by-pass on its bank, and the end of the viaduct
  patch(-330, -250, 150, 268, 3), // the hill at the end of the viaduct
  patch(-640, -330, 150, 268, 6), // the goods yard, and the railway in its cutting
  patch(478, 740, 140, 250, 6), // and where it goes on to the east
];
