import { P, type Site } from '@ah/kit';
import { CENTRE, DETAIL, PATCHES, RADIUS } from './town/ground';
import { RIVER_HALF, X, fertile, relief, riverZ } from './town/plan';
import { railProps } from './town/railway';
import { corners, roads } from './town/roads';
import { AVENUE_LINES, HEDGES, HILL_WOOD, ORCHARDS, VINES, sceneryProps } from './town/scenery';
import { PLANTED, PLOT_GROUND } from './town/taken';
import { WALL_ROUNDS } from './town/wallground';
import { wallProps } from './town/walls';
import { waterProps } from './town/water';

const FAR = 700;
/** Rounds of ground without the engine's woodland: the groves and vineyards, the roads and lines of today, the estates, the big plots apart. */
const over = (x0: number, x1: number, z0: number, z1: number): { x: number; z: number; r: number }[] => {
  const [w, d] = [x1 - x0, z1 - z0];
  const s = Math.max(16, Math.min(w, d));
  const [n, m] = [Math.ceil(w / s), Math.ceil(d / s)];
  return Array.from({ length: n * m }, (_, k) => ({ x: x0 + ((k % n) + 0.5) * (w / n), z: z0 + (Math.floor(k / n) + 0.5) * (d / m), r: Math.hypot(w / n, d / m) / 2 + 3 }));
};
type Round = { x: number; z: number; r: number };
/** The crown of the largest tree of the engine's woodland: 11 m high, 4.6 m from its trunk. */
const CROWN = 4.6;
/** Rounds along a line, `half` metres to each side. */
const beside = (x0: number, z0: number, x1: number, z1: number, half: number): Round[] => {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(L / (half * 1.2)));
  return Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * (i + 0.5)) / n, z: z0 + ((z1 - z0) * (i + 0.5)) / n, r: Math.hypot(half, L / n / 2) }));
};
/** The whole ground of a building, turned as it is (the engine itself keeps clear only a round for the common size of its lineage). */
const ground = PLOT_GROUND.flatMap(({ x, z, w, d, cos, sin }): Round[] => {
  const s = Math.min(w, d) * 2;
  const [n, m] = [Math.ceil((w * 2) / s - 0.6), Math.ceil((d * 2) / s - 0.6)];
  return Array.from({ length: n * m }, (_, k) => {
    const [u, v] = [(((k % n) + 0.5) / n) * 2 * w - w, ((Math.floor(k / n) + 0.5) / m) * 2 * d - d];
    return { x: x + u * cos + v * sin, z: z - u * sin + v * cos, r: Math.hypot(w / n, d / m) + CROWN - 1 };
  });
});
const all: Round[] = [
  ...WALL_ROUNDS,
  ...[...ORCHARDS, ...VINES].flatMap((o) => over(o.x0, o.x1, o.z0, o.z1)),
  ...over(X.motorway - 20, X.motorway + 20, -FAR, FAR), ...over(X.rail - 12, X.rail + 12, -FAR, FAR), ...over(X.fast - 16, X.fast + 16, -FAR, FAR),
  ...over(-600, -480, -255, -190), ...over(-440, -360, -255, -190), ...over(300, 395, -240, -160), ...over(-460, -210, 180, 350), ...over(-250, 95, 90, 350), ...over(255, 345, 165, 245),
  ...over(-615, -535, 60, 156), ...over(-265, -198, -462, -340), ...over(-40, 104, -505, -435), ...over(165, 290, -465, -395), ...over(-234, -190, 95, 142), ...over(430, 488, -210, -165), ...over(-20, 135, -395, -345), ...over(-95, -44, -415, -350),
  ...ground,
  ...AVENUE_LINES.flatMap(([x0, z0, x1, z1]) => beside(x0, z0, x1, z1, 8 + CROWN)),
  ...HEDGES.flatMap(([x0, z0, x1, z1]) => beside(x0, z0, x1, z1, 1 + CROWN)),
  ...[...HILL_WOOD, ...PLANTED.map((t) => [t.x, t.z, t.r])].map(([x, z, r]) => ({ x, z, r: r + 3.6 })),
];
/** (without those that lie wholly inside a larger one: the engine tries every place for a tree against each of them) */
const clearings: Round[] = [];
for (const c of all.sort((a, b) => b.r - a.r)) if (!clearings.some((k) => Math.hypot(k.x - c.x, k.z - c.z) + c.r < k.r + 0.8)) clearings.push(c);

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: { z: riverZ, half: RIVER_HALF },
  relief,
  fertile,
  barren: [P.rendzinaSoil, P.bathaScrub, P.mizziLimestone],
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: corners,
  trees: [{ kind: 'olive', share: 1 }],
  clearings,
  // props draw their chances from their place in this list: add new ones at the end of their own list, not in between
  props: [...waterProps, ...wallProps, ...railProps, ...sceneryProps],
  view: { target: [50, 4, -60], distance: 370, azimuth: -2.6, polar: 1 },
};
