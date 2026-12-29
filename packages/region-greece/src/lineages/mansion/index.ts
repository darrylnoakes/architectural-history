// Notes for the town plan
//
// One plot of 24 x 26 m, front to the street at +Z. No stage digs into the ground: the stores of the first
// house stand above ground on a built terrace, and pools and wells are raised kerbs on a level floor.
// All seven stages may follow one another on one plot. No two need to be kept off the same plot, but
// each is a one-off building: use it on one or two plots at a time, not in rows.
//
// oil-merchant-house    from -1270. 20 x 14 m house, 20.5 x 23 m with the earth behind it, 7 m high.
//   Free-standing. Best set across a slope below the citadel, the front (+Z) downhill and facing west or
//   south-west as at Mycenae: the model brings its own bank of earth 2.9 m high at the back, which should
//   meet the rising ground. Wants the citadel in sight and the road to it in front. At `palaces1190` it
//   burns with the rest of the lower town; the real house had burnt about 1250 BC.
// peristyle-house       from -330. 23.9 x 22.5 m, 8.1 m high. Wall to wall on both sides and at the back; the
//   side walls are blank but for slits high up. The deep porch looks to +Z, so the street front must face
//   SOUTH (or near it). Needs a paved or gravel street. At `mummius146` it is stripped and left in ruins.
// roman-domus           from 70. 23.5 x 25.9 m, 6.7 m high. Wall to wall on both sides. Any direction. Near
//   the forum on the south-east side if there is a choice. Changes at 300 (second court in place of the
//   garden; the back then rises to 4.6 m). At `alaric396` it is a burnt ruin.
// archon-house          from 1090. 22.2 x 20.6 m, 8.4 m high, all inside its own wall. The chapel's apse is at
//   the right-hand side (+X) and must point EAST, so the street front must face SOUTH. Neighbours may stand
//   against the wall on both sides. Do not set it with the apse towards a taller building.
// bey-serai             from 1740. 23.9 x 22 m with its garden, 11 m high. Free-standing: the eaves come to the
//   side lines, and the windows look out over them. Belongs on the edge of the terrace above the spring, with the
//   back (-Z, the gallery) to the drop and the view over the gulf, that is to the NORTH, and the garden gate
//   to the town. The stair behind it comes down to z -11.2. At `war1822` it is a ruin, and nothing should be built
//   on the plot before about 1840.
// neoclassical-mansion  from 1840. House 16 x 14 m, 23.5 x 25.1 m with its garden, 11.7 m high. Free-standing in
//   its railings, on a square or a wide new street, any direction. It is durable and has no end; in the old town
//   strike it with `quake1858`. In the new town by the shore it can stand from 1860, and be struck by
//   `quake1928` or `flats1965`.
// currant-villa         from 1890. House 15 x 15 m, 23.7 x 25.8 m with garden and stable, 15.1 m high. Free-standing,
//   any direction; near the shore, the station or the currant stores. It keeps its plot to the present:
//   revisions 1943, 1950, 1995. A new building beside it should leave the garden side open.
//
// Gaps in which no great house is modelled: 1190 to 330 BC, 146 BC to AD 70, 396 to 1090, 1210 to 1740.

import type { Lineage } from '@ah/kit';
import { alaric396, mummius146, palaces1190, sgouros1210, war1822 } from '../../ends';
import { oilMerchantHouse } from './01-oil-merchant-house';
import { peristyleHouse } from './02-peristyle-house';
import { romanDomus } from './03-roman-domus';
import { archonHouse } from './04-archon-house';
import { beySerai } from './05-bey-serai';
import { neoclassicalMansion } from './06-neoclassical-mansion';
import { currantVilla } from './07-currant-villa';

const lineage: Lineage = {
  id: 'mansion',
  kind: 'elite',
  name: 'Great House',
  role: 'The house of the richest family in town, from an oil dealer’s store under a Mycenaean citadel to a currant merchant’s villa.',
  plotSize: [24, 26],
  stages: [
    { from: -1270, builtUntil: -1200, end: palaces1190, def: oilMerchantHouse },
    { from: -330, builtUntil: -160, end: mummius146, def: peristyleHouse },
    { from: 70, builtUntil: 380, end: alaric396, def: romanDomus },
    { from: 1090, builtUntil: 1200, end: sgouros1210, def: archonHouse },
    { from: 1740, builtUntil: 1815, end: war1822, def: beySerai },
    { from: 1840, builtUntil: 1885, def: neoclassicalMansion },
    { from: 1890, builtUntil: 1912, def: currantVilla },
  ],
};

export default lineage;
