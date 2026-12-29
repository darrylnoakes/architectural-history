// Notes for the town plan
//
// Two plots. KNOLL: first-citadel, great-citadel. ROCK: all the others. Never put a rock stage on the knoll plot or the
// other way round. On each plot the stages replace one another, so no two stages of one plot may stand at once.
// All stages are free-standing on every side; no wall-to-wall neighbours. Front is local +Z. Nothing is dug (b.dig is not
// used): each stage carries its own raised ground, at y = 0 on all four edges of the plot, so set it on level ground.
//
// id               from   footprint w x d x h (m)  notes
// first-citadel    -1380  42 x 35 x 7.3   Face the plain, and the road. The ramp comes in at the front right corner (x 20, z 13).
// great-citadel    -1250  42 x 40 x 9.6   Same place and same turn as first-citadel: sides and back are the same wall. The ramp meets
//                                         the front edge at x = 0.75. The stair to the water opens in the left (-X) wall at z = -0.6: the
//                                         `water` stage with the underground stair belongs beside this plot on that side.
// acropolis-wall   -480   46 x 40 x 13.9  (14.5 from -330). All rock stages: the way up starts at the middle of the front edge,
// rock-refuge      550    46 x 40 x 10.8  3 m wide. The real gates face WEST: rotY -90 puts the front to the west, the keep on the
// theme-castle     960    46 x 40 x 17.1  south-west peak and the apse and the temple front to the east.
// frankish-keep    1250   46 x 40 x 21.1  Put the rock at the back of the town, on the highest ground there is, with rough ground and
// three-gates      1480   46 x 40 x 21.2  no fields at its sides and back, which are drawn as cliffs. From 1700 on (also
// castle-monument  1840   46 x 40 x 21.2  castle-monument) the road reaches the bridge along the front edge: from the left corner
//                                         (x -17, z 19) up to the middle. A road to the middle of the edge would meet a bank 2 m high.
// Avoid any neighbour within about 6 m of the front of a rock stage; houses of the town stay at the foot.
//
// Ends: great-citadel falls at palaces1190 and stays a ruin for good (people lived among such ruins to about 1100 BC). From then
// to -480 there is no citadel. acropolis-wall ends at mummius146: the walls are broken up, the temple may stand; nothing until
// 550. rock-refuge, theme-castle and frankish-keep are each renewed by the next. three-gates ends at war1822: houses roofless,
// walls whole; castle-monument is the same walls and has no end.

import type { Lineage } from '@ah/kit';
import { mummius146, palaces1190, renewedBy, war1822 } from '../../ends';
import { firstCitadel } from './01-first-citadel';
import { greatCitadel } from './02-great-citadel';
import { acropolisWall } from './03-acropolis-wall';
import { rockRefuge } from './04-rock-refuge';
import { themeCastle } from './05-theme-castle';
import { frankishKeep } from './06-frankish-keep';
import { threeGates } from './07-three-gates';
import { castleMonument } from './08-castle-monument';

const lineage: Lineage = {
  id: 'citadel',
  kind: 'castle',
  name: 'Citadel and Castle',
  role: 'The strong place of the town, from the cyclopean walls of a Mycenaean king to three gates on the great rock.',
  plotSize: [46, 40],
  stages: [
    // on the knoll
    { from: -1380, end: renewedBy(-1250), def: firstCitadel },
    { from: -1250, builtUntil: -1200, end: palaces1190, def: greatCitadel },
    // on the rock
    { from: -480, builtUntil: -200, end: mummius146, def: acropolisWall },
    { from: 550, builtUntil: 700, end: renewedBy(960), def: rockRefuge },
    { from: 960, builtUntil: 1200, end: renewedBy(1250), def: themeCastle },
    { from: 1250, builtUntil: 1450, end: renewedBy(1480), def: frankishKeep },
    { from: 1480, builtUntil: 1800, end: war1822, def: threeGates },
    { from: 1840, def: castleMonument },
  ],
};

export default lineage;
