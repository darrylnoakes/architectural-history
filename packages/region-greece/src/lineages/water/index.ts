// Notes for the town plan
//
// THE GREAT SPRING IS ONE PLOT, 30 x 32 m, for four stages: `spring-caves` (-560), `peirene-court` (-20), `peirene-triconch` (370)
// and `fountain-dig` (1934). They must all stand on the same spot, for the rock, chambers, basins and tanks are the same pieces in
// each. Front (+Z) to the north and down the slope, so that the water comes out of the hill; +X is then west. The back 11.6 m is a mass of
// rock 4.6 m high, flat on top: set the plot where the terrace of the upper town ends, with ground of about that height behind it
// if it can be had. On level ground the back is a plain rock scarp. The plot itself must be level. None of the four has an end.
// `citadel-cistern`, `aqueduct` and `hadji-fountain` stand elsewhere, each on its own plot, and must never share this one.
//
// citadel-cistern | from -1220 | 20 x 12 (12.5 with the bulge of the stones) x 6 m high | stands alone | the inside of the citadel is to +X, the
//   slope outside to -X; the citadel wall is the strip x 1.5 to 6.5 and should run on beyond both ends of the plot (+Z and -Z) |
//   dug: x -9 to 3, z -4.7 to 5, 2.65 m deep, all covered by the model | on the north or north-east side of the citadel hill, joined
//   to its wall (lineage citadel, `great-citadel`), nothing built on the 10 m to -X | palaces1190: ruin.
// spring-caves | from -560 | 30 x 30 x 4.6 m (trees to 9.8) | free-standing, the yard open to the north | front to a road or open square |
//   dug: x -9 to 9, z -15 to -5.5, 2.05 m deep, and x -4.8 to 4.8, z -4.8 to 9.6, 1.4 m deep; both covered by the model | near the
//   agora and below the temple hill; no wall to wall neighbour on the north | from -330 six chambers, from -180 small Ionic columns |
//   no end: stood, neglected, after mummius146 and was mended by the colony.
// peirene-court | from -20 | 30 x 28 x 6.5 m (trees to 8) | open yard at first; from 50 a closed court with blank outer walls, x -8.1 to
//   8.1, z -4.4 to 12.8, so other buildings may stand within a metre of its sides | two doors on the north, wanting a street there |
//   dug as `spring-caves`; the second hollow is open from 50 (sunk basin, floor at -1.2) | beside the main street to the harbour
//   and the forum | from 100 marble | no end.
// aqueduct | from 125 | 60 x 6 x 9 m (tank 9.4 to 10.3) | stands alone, free-standing | runs along X; the water comes from +X (south or south-west,
//   the mountains) and goes to -X; both faces are finished | nothing dug | outside the houses, across a dip or on the way to the
//   baths; needs level ground under its whole length and must not cross a road except through its arches, 4.3 m wide |
//   from 300 props against three piers | its own end, 450: ruin.
// peirene-triconch | from 370 | 30 x 31.6 x 6.5 m | curved blank outer walls, free-standing, wants a metre or two all round | two narrow ways
//   in on the north, wanting a street there | dug as `peirene-court` | as before | from 475 columns and round pool, from 600 graves,
//   from 950 a small church inside the court (x 1.4 to 6.6, z -3.4 to -0.4), its apse to the east: do not place another church in it |
//   no end, so that the later revisions show.
// hadji-fountain | from 1515 | wall 7 x 3 x 4.6 m, with trough, bank and plane tree 22 x 13 m, road 29 m long at z 3 to 7.4 | free-standing |
//   front to the road that climbs to the castle, whose line should join the strip at both ends (+X and -X) | nothing dug; the low
//   bank behind (to z -9.2) comes down to y = 0 | at the foot of the castle hill, outside the thick of the houses | from 1960 a tap |
//   no end: it stood through 1822 and 1858.
// fountain-dig | from 1934 | 30 x 31.6 x 4.6 to 6 m (trees to 11) | fenced ruin, no building against it (the excavators bought a garden plot
//   over it; that houses stood there is not confirmed), so keep 5 m clear all round | gates in the two ways in on the north, path along the back of the terrace | dug as
//   `peirene-court` | beside the other excavated ruins (`seven-columns`, the forum) | no end.
//

import type { Lineage } from '@ah/kit';
import { palaces1190 } from '../../ends';
import { citadelCistern } from './01-citadel-cistern';
import { springCaves } from './02-spring-caves';
import { peireneCourt } from './03-peirene-court';
import { aqueduct } from './04-aqueduct';
import { peireneTriconch } from './05-peirene-triconch';
import { hadjiFountain } from './06-hadji-fountain';
import { fountainDig } from './07-fountain-dig';

const lineage: Lineage = {
  id: 'water',
  kind: 'work',
  name: 'Spring, Fountain and Aqueduct',
  role: 'How a dry town has found, led and stored water, from a stair under a citadel to a great spring, an aqueduct and a fountain by the road.',
  plotSize: [30, 32],
  stages: [
    { from: -1220, builtUntil: -1200, end: palaces1190, def: citadelCistern }, // stands alone: 20 x 12 m
    { from: -560, builtUntil: -500, def: springCaves },
    { from: -20, builtUntil: 0, def: peireneCourt },
    {
      from: 125, builtUntil: 130,
      end: { year: 450, fate: 'ruin', note: 'The aqueduct probably stopped working during the fifth century, as the city shrank and nobody mended the line. No one event is known: the year is a convention.' },
      def: aqueduct,
    }, // stands alone: 60 x 6 m
    { from: 370, builtUntil: 390, def: peireneTriconch },
    { from: 1515, builtUntil: 1530, def: hadjiFountain },
    { from: 1934, def: fountainDig },
  ],
};

export default lineage;
