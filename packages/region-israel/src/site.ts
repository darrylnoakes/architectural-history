import { P, type Site } from '@ah/kit';
import { CENTRE, DETAIL, PATCHES, RADIUS } from './town/ground';
import { RIVER_HALF, X, fertile, relief, riverZ } from './town/plan';
import { railProps } from './town/railway';
import { roads } from './town/roads';
import { ORCHARDS, VINES, sceneryProps } from './town/scenery';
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
const clearings = [
  ...WALL_ROUNDS,
  ...[...ORCHARDS, ...VINES].flatMap((o) => over(o.x0, o.x1, o.z0, o.z1)),
  ...over(X.motorway - 20, X.motorway + 20, -FAR, FAR), ...over(X.rail - 12, X.rail + 12, -FAR, FAR), ...over(X.fast - 16, X.fast + 16, -FAR, FAR),
  ...over(-600, -480, -255, -190), ...over(-440, -360, -255, -190), ...over(300, 395, -240, -160), ...over(-460, -210, 180, 350), ...over(-250, 95, 90, 350), ...over(255, 345, 165, 245),
  ...over(-615, -535, 60, 156), ...over(-265, -198, -462, -340), ...over(-40, 104, -505, -435), ...over(165, 290, -465, -395), ...over(-234, -190, 95, 142), ...over(430, 488, -210, -165), ...over(-20, 135, -395, -345), ...over(-95, -44, -415, -350),
];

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
  squares: [],
  trees: [{ kind: 'olive', share: 1 }],
  clearings,
  // props draw their chances from their place in this list: add new ones at the end of their own list, not in between
  props: [...waterProps, ...wallProps, ...railProps, ...sceneryProps],
  view: { target: [50, 4, -60], distance: 370, azimuth: -2.6, polar: 1 },
};
