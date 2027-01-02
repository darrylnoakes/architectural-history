import type { Lineage } from '@ah/kit';
import { alaric396 } from '../../ends';
import { postingStation } from './01-posting-station';
import { railwayStation } from './02-railway-station';
import { busStation } from './03-bus-station';
import { suburbanStation } from './04-suburban-station';

// Notes for the town plan
//
// Sizes are width (x) x depth (z) x height in metres, with everything that belongs to the stage. The front is +Z.
//
// id               | from | w x d x h                                  | standing      | front                        | dug  | neighbours                                             | end
// posting-station  |  125 | building 24 x 18 x 6.3; 32 x 23 with the    | free-standing | gate and paved verge along   | none | needs a main road along +Z, just outside a gate of the | alaric396, a ruin
//                  |      | verge (z 6.3 to 10.2) and the woodpile     |               | the main road                |      | town; olive trees overhang to x = 19.9                 |
// railway-station  | 1885 | house 26 x 9.4 x 11.2; 44 x 26 with tracks, | free-standing | a square or a street end     | none | needs the line at its back; the coach waits at z = 9.4 | none; it stays, shut from 2011
//                  |      | goods shed and platform                    |               |                              |      | so keep the square open; no house nearer than z = 14   |
// bus-station      | 1958 | building 30 x 16.7 x 5.4; 44 x 28 all paved | free-standing | a wide street, buses come in | none | needs open street along the whole front; houses may    | none known
//                  |      |                                            |               | and back out along +Z        |      | stand close at the back and sides                      |
// suburban-station | 2005 | 60 x 26 x 7.6 (8.1 with the masts, 2010)    | free-standing | an access road from the      | none | needs the new line through both ends; open land; no    | none
//                  |      |                                            |               | motorway                     |      | houses before 2005                                     |
//
// Plots: railway-station keeps its plot from 1885 on, so posting-station, bus-station and suburban-station each need
// another. posting-station and bus-station could share one, as there are more than 1,500 years between them. The real
// suburban station lies nearly 3 km east of the middle of the town, beside the motorway.
//
// Named ends, where the plan must carry on:
//   railway-station   the running line leaves the plot at both sides, x = -22 and 22, at z = -10: gauge 1.0, top of the
//                     rails 0.45 above the ground, stone bed 3.1 wide at the foot. It rusts from 2011 (P.rust), and
//                     any line drawn by the plan should do the same. The siding at z = -12.75 joins the line inside the
//                     plot and ends at a buffer at x = 20.8, so nothing joins it. The platform is 0.7 high.
//   suburban-station  two tracks leave at both sides, x = -30 and 30, at z = -3.8 and -8: gauge 1.435, top of the rails
//                     0.45, stone bed 3.4 wide at the foot. Contact wires at y = 5.95 on the same lines from 2010.
//                     The platforms (1.0 high) and the asphalt, z 1.7 to 13, are cut straight off at the sides.
//   posting-station   the verge ends at x = -16 and 16; the road itself is the plan's, from z = 10.2 outward.
//   bus-station       the tarmac ends at the plot line, z = 13.7, level with a street 0.06 above the ground.
//
// Between about 400 and 1885 there is no station: travellers stopped at a khan (see `inn`).
const lineage: Lineage = {
  id: 'station',
  kind: 'transport',
  name: 'Road Station and Railway Station',
  role: 'The town’s place on the roads and rails, from a Roman posting station to a suburban line beside the motorway.',
  plotSize: [44, 28],
  stages: [
    { from: 125, builtUntil: 300, end: alaric396, def: postingStation },
    { from: 1885, builtUntil: 1902, def: railwayStation },
    { from: 1958, builtUntil: 1975, def: busStation },
    { from: 2005, def: suburbanStation }, // stands alone: 60 x 26
  ],
};

export default lineage;
