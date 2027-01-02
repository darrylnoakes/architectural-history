import type { Lineage } from '@ah/kit';
import { palaces1190, renewedBy, temples391 } from '../../ends';
import citadelShrine from './01-citadel-shrine';
import apsidalTemple from './02-apsidal-temple';
import tiledHouse from './03-tiled-house-of-hera';
import doricTemple from './04-doric-temple';
import templeRestored from './05-temple-restored';
import podiumTemple from './06-podium-temple';
import templeQuarry from './07-temple-quarry';
import sevenColumns from './08-seven-columns';

// Notes for the town plan
//
// Real footprints, width x depth x height in metres. Every building is free-standing with its front on +Z, and
// is meant to face east (rotY 90). Turned so, the +X side of the model is the north and the -X side the south.
// Nothing here is dug: everything stands on level ground at y = 0.
//
// citadel-shrine, -1300: 14 x 12 x 4. Inside the citadel wall, on the slope below the great houses, among other
//   small buildings; blank at the back (-Z) and sides, so it can stand against a terrace or a neighbour. At -1190 it
//   stays a ruin or is built over by others. Not on the temple's ground: no worship links the two.
// apsidal-temple, -810: 8 x 8.4 house, 8 x 13 with its ash altar, 7 high. The temple terrace, open ground round it.
// tiled-house-of-hera, -670: 12 x 34 x 7, 12 x 39 with its altar. Same ground. No outer columns, no court.
// doric-temple, -550: 23.9 x 56.2 x 15 on the ground, 23.9 x 61 with its altar. Same ground. Wants open space in
//   front and long views from the south, where the market and later the forum lie below. A terrace or a stair up
//   from there is for the plan to make.
// temple-restored, -30: the same building. With one side of its court (on -X, the south) it fills 27 x 61.
//   In 50 its inner columns leave it: the row they made stood at the WEST END OF THE UPPER FORUM, not on a road.
//   It is not modelled here; a row of about seven plain columns 5.2 m high (b.orderColumn, archaic, r 0.62) would do.
// podium-temple, 20: 23.5 x 44 x 14 until 90, then 18.2 x 42.7 x 17, with a covered walk behind: 28 x 60 in all.
//   Its own ground at the west end of the forum, facing east over it. NEVER on the temple's plot: both stand at the
//   same time, from 20 to 391. After 391 it is robbed to a stump; nothing succeeds it on this ground.
// temple-quarry, 391: the same building as doric-temple, and must stand on exactly the same spot. Houses may come
//   close to it from 1500 on all sides.
// seven-columns, 1898: the same spot again. Houses within about 30 m to the east and south go in 1898.
//
// One plot for apsidal-temple, tiled-house-of-hera, doric-temple, temple-restored, temple-quarry, seven-columns, in
// that order, without setbacks or lag: one holy place. Two more plots, for citadel-shrine and podium-temple.
// The plot never becomes a church or a mosque. It stands empty from 1190 to 810 BC if the citadel is elsewhere.
// Named events: -146 damages doric-temple but does not end it (a revision). 77 is a repair (revision 80), not an end.
// 391 empties temple-restored and podium-temple.

const lineage: Lineage = {
  id: 'temple',
  kind: 'worship',
  name: 'Temple of the Old Gods',
  role: 'The house of the city’s chief god, from a room with an idol to a Doric temple and the seven columns left of it.',
  plotSize: [30, 62],
  stages: [
    { from: -1300, builtUntil: -1230, end: palaces1190, def: citadelShrine }, // stands alone, 14 x 12 m
    { from: -810, builtUntil: -750, end: renewedBy(-670), def: apsidalTemple }, // 8 x 13 m with its altar
    { from: -670, builtUntil: -640, end: renewedBy(-560), def: tiledHouse }, // 12 x 39 m with its altar
    // Damaged in 146 BC (revision), and without a city until the colony; it has no end of its own.
    { from: -550, builtUntil: -530, def: doricTemple }, // 23.9 x 56.2 m, 61 with its altar
    { from: -30, builtUntil: 20, end: temples391, def: templeRestored }, // the same building
    { from: 20, builtUntil: 120, end: temples391, def: podiumTemple }, // stands alone, 23.5 x 44 m, then 18.2 x 42.7 m; 28 x 60 m with the walk behind
    { from: 391, builtUntil: 1700, def: templeQuarry }, // the same building
    { from: 1898, def: sevenColumns }, // the same building
  ],
};
export default lineage;
