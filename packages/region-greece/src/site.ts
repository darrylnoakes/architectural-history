import { P, mix, type Site } from '@ah/kit';
import { dugProps } from './town/dug';
import { CENTRE, DETAIL, PATCHES, RADIUS } from './town/ground';
import { motorway, highwayProps, national } from './town/highway';
import { Z, fertile, relief, river } from './town/plan';
import { railProps } from './town/railway';
import { roads } from './town/roads';
import { ORCHARDS, VINES, sceneryProps } from './town/scenery';
import { WALL_ROUNDS } from './town/wallground';
import { wallProps } from './town/walls';
import { waterProps } from './town/water';

/*
 * The ground the town stands on. The lie of the land is in town/plan.ts, the fine meshes in town/ground.ts, the roads
 * in town/roads.ts, the town walls in town/wallground.ts and walls.ts, the torrent, the old harbour and the boats in
 * town/water.ts, the railways in town/railway.ts, the fast roads in town/highway.ts, the dug foundations of the ancient city in
 * town/dug.ts, everything planted or left lying about in town/scenery.ts.
 *
 * The sea is `lake`: a sheet of water at y -1.2 over the whole north, the bay behind the neck and the old inner
 * harbour, which shows wherever the ground is lower than that.
 */
const FAR = 700;
/** Rounds of ground without the engine's woodland: groves and vineyards, roads and lines of today, the towns. */
const over = (x0: number, x1: number, z0: number, z1: number): { x: number; z: number; r: number }[] => {
  const [w, d] = [x1 - x0, z1 - z0];
  const s = Math.max(16, Math.min(w, d));
  const [n, m] = [Math.ceil(w / s), Math.ceil(d / s)];
  return Array.from({ length: n * m }, (_, k) => ({ x: x0 + ((k % n) + 0.5) * (w / n), z: z0 + (Math.floor(k / n) + 0.5) * (d / m), r: Math.hypot(w / n, d / m) / 2 + 3 }));
};
const clearings = [
  ...[...ORCHARDS, ...VINES].flatMap((o) => over(o.x0, o.x1, o.z0, o.z1)),
  ...WALL_ROUNDS,
  { x: 81, z: 519, r: 12 }, { x: -301, z: 294, r: 12 }, { x: -196, z: 506, r: 8 }, { x: 416, z: 185, r: 8 }, { x: 543, z: -72, r: 12 },
  ...national.clearings(), ...motorway.clearings(), ...over(-FAR, FAR, Z.rail - 9, Z.rail + 9), ...over(-FAR, FAR, Z.suburban - 13, Z.suburban + 13),
  // the terrace, the village by the knoll, the knoll's top, the plateau of the rock, the shore and the new town
  ...over(-290, 246, -60, 256), ...over(244, 344, 30, 214), ...over(368, 492, 72, 154), ...over(326, 492, -30, 36), ...over(-250, 66, 380, 480),
  ...over(-340, 440, -346, -174), ...over(-560, -450, -332, -270), ...over(440, 620, -350, -270), ...over(200, 320, 318, 540), ...over(-40, 40, -180, -60), ...over(140, 212, 470, 532),
  ...over(-300, 260, 254, 284),
  // the street under the rock, a threshing floor
  ...over(-156, 112, 300, 346), { x: 354, z: 262, r: 9 },
  // the cliffs of the rock, which have their own crags, scrub and pines
  ...over(-240, 112, 342, 380), ...over(66, 112, 380, 480), ...over(-240, 112, 480, 544),
  ...over(50, 330, -182, -104), ...over(-26, 26, -170, -60), ...over(-570, -510, -200, -140), ...over(-650, 730, 556, 706), ...over(-222, -194, 516, 540), ...over(370, 396, 178, 202),
];

/** The land with the bumps taken out of it under the fast roads. */
const levelled = motorway.level(relief);

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river,
  lake: { x0: -1700, x1: 1800, z0: -1800, z1: -206 },
  relief: levelled,
  fertile,
  barren: [P.rendzinaSoil, P.bathaScrub, P.limestone],
  groundStyle: { plots: ['yard', 'dust', 'yard'], reach: 9, earth: mix(P.rendzinaSoil, P.earth, 0.3), lawn: mix(P.summerGrass, P.rendzinaSoil, 0.78) },
  fieldStyle: { wander: 0.9, edge: 'wall', edgeWidth: 0.7, furrows: 0.35 },
  roadStep: 12,
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: [],
  trees: [{ kind: 'olive', share: 1 }],
  clearings,
  // props draw their chances from their place in this list: add new ones at the end of their own list, not in between
  props: [...waterProps, ...wallProps, ...railProps, ...highwayProps, ...dugProps, ...sceneryProps],
  // (from over the gulf: the quay in front, then the town, the old city on its terrace, and the rock at the back)
  view: { target: [10, 8, -80], distance: 505, azimuth: 2.72, polar: 1.2 },
};
