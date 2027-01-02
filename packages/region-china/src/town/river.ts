import { riverField, type Site, type WindingRiver } from '@ah/kit';

/*
 * The river of the plain and the canal taken off it.
 *
 * The river comes down from the lake side in the west, round the south of the town and away to the east, in the slow
 * bends of a river with almost no fall: mud and reeds at its edges, no gravel. The main canal of the city leaves it west
 * of the town at a stop-log sluice, runs dead straight through the walls along z = 0 (16 m wide: the bridge plots stand
 * on it) and comes back to the river downstream. West to east is the way the water of Suzhou ran until the 1980s.
 */
export const INTAKE: [number, number] = [-748, -12];
export const river: WindingRiver = {
  path: [
    [-1400, -190, 14], [-1180, -262, 14], [-1010, -292, 13], [-890, -232, 14], [-806, -120, 13], [-748, -12, 14], [-738, 98, 13], [-722, 214, 14], [-660, 330, 14],
    [-556, 408, 15], [-452, 420, 14], [-380, 380, 14], [-300, 398, 16], [-170, 392, 14], [-60, 423, 15], [45, 402, 13], [170, 392, 14], [300, 408, 17], [430, 443, 15], [600, 405, 14], [760, 398, 14], [930, 436, 15], [1120, 400, 15], [1400, 440, 15],
  ],
  streams: [
    // the city canal
    { path: [INTAKE.concat(8) as [number, number, number], [-690, -2, 8], [-620, 0, 8], [-440, 0, 8], [-200, 0, 8], [0, 0, 8], [200, 0, 8], [440, 0, 8], [640, 0, 8], [740, 30, 8], [830, 130, 8], [890, 270, 8], [930, 436, 8]], depth: 2.4, fall: 1.2, still: true },
    // a brook from the hills
    { path: [[-960, 400, 0.7], [-850, 368, 1], [-750, 300, 1.3], [-722, 214, 1.8]], depth: 1.3 },
    // a bend the river cut off long ago
    { path: [[-560, 470, 5], [-500, 486, 7], [-420, 482, 7], [-372, 452, 5]], depth: 1.6, still: true },
  ],
  islands: [{ at: [300, 408], length: 52, width: 9 }],
  banks: { slip: 0.5, mud: 1.5 },
};
export const rivers = riverField(river);
/** Metres to the nearest natural water (negative in it). */
export const toWater = (x: number, z: number): number => rivers.edge(x, z);

export const hills: Site['relief'] = (x, z) => {
  // low hills far to the south-west, toward Lake Tai
  const d = Math.hypot(x + 1010, z - 610);
  if (d >= 520) return 0;
  const k = d / 520;
  return 46 * (1 - k * k * (3 - 2 * k));
};
