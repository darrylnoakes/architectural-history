// Notes for the town plan
//
// A walled house in the hills behind the town, on level ground, a good walk from the last houses. +Z is the west front of
// every church and the apse or east wall is at -Z. The apse must point east: the gate and the church door face west,
// rotY -90. Every stage is free-standing. Nothing is dug below ground. Sizes are width x depth x height in metres.
// In the cutaway the south side (+X) is open: leave that side clear. A path should reach the gate from the west.
//
// founder-monastery  from 1149  38 x 43 x 12.5. The gate is in the middle of the west side and the spring basin stands
//                    outside it, 8 m to the south, within the plot. Fields and olives near, no houses. No end.
// latin-cloister     from 1230  40 x 42 x 15.7. THIS STAGE STANDS ALONE, on its own plot, best on flat ground by a marsh or
//                    lake with ancient ruins in reach (Zaraka is nearly 40 km west of Corinth, not in its hills). The gate
//                    tower is at the north end of the west side, 9 m off the middle. Ends 1312: a ruin, then a field with stones.
// walled-monastery   from 1620  38 x 43 x 12.5. The same church on the same numbers: IT MUST FOLLOW founder-monastery ON THE
//                    SAME PLOT and stand nowhere else. The enclosure is now 7 m high and the only door is on the west.
//                    One wing loses its roof in 1822. No end.
// closed-monastery   from 1835  38 x 43 x 12.5. IT MUST FOLLOW walled-monastery ON THE SAME PLOT. Rebuilt in 1965; from 1985
//                    two cars stand along the wall north of the gate, within the plot, so a road must reach it. No end.
//
// Must not share a plot: latin-cloister with any other stage. No mosque and no parish church on either plot.
import type { Lineage, StageEnd } from '@ah/kit';
import { catalans1312 } from '../../ends';
import { founderMonastery } from './01-founder-monastery';
import { latinCloister } from './02-latin-cloister';
import { walledMonastery } from './03-walled-monastery';
import { closedMonastery } from './04-closed-monastery';

/** The monks of Zaraka had gone by about 1276, so the end of the Frankish quarter is only the latest date for the ruin. */
const monksGone: StageEnd = {
  ...catalans1312,
  note: 'The monks of Zaraka had left in the 1260s or by 1276, and other people lived among the buildings later. How the house fell into ruin is not known. About 1312 the Frankish quarter of Corinth was badly damaged too, and the excavators there connect this with a raid by the Catalan Company.',
};

const lineage: Lineage = {
  id: 'monastery',
  kind: 'monastery',
  name: 'Monastery',
  role: 'A walled community in the hills above the town: its church, its cells, its fields, and the state that closed most of them.',
  plotSize: [40, 44],
  stages: [
    { from: 1149, builtUntil: 1200, def: founderMonastery },
    // Stands alone: 40 x 42 m over the whole precinct, the church 35 x 16 m.
    { from: 1230, builtUntil: 1240, end: monksGone, def: latinCloister },
    { from: 1620, builtUntil: 1700, def: walledMonastery },
    { from: 1835, def: closedMonastery },
  ],
};

export default lineage;
