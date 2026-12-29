import type { Lineage } from '@ah/kit';
import { mummius146, palaces1190, quake551, renewedBy, war1822 } from '../../ends';
import { graveMound } from './01-grave-mound';
import { chamberTomb } from './02-chamber-tomb';
import { greatTholos } from './03-great-tholos';
import { cistGraves } from './04-cist-graves';
import { sarcophagusField } from './05-sarcophagus-field';
import { paintedTomb } from './06-painted-tomb';
import { turbanedStones } from './07-turbaned-stones';
import { marbleCemetery } from './08-marble-cemetery';

// Notes for the town plan
//
// Sizes are width x depth x height in metres, trees included. All stages are free-standing with the front (+Z) to a path or
// down the slope, and none is wall to wall. Every dig keeps its place in all states of its building, whether opened or not.
//
// grave-mound (-1950). 21 x 20 x 5; the ring itself is 14 across and 1.6 high. Flat open ground near the citadel knoll. Any
//   direction. Dug: about 5.8 x 5 in the front half of the ring (x +-2.9, z 0.5 to 5.5), to -1.9, always covered in the town.
// chamber-tomb (-1450). 21 x 22 x 7 with a cypress; the rise of rock is 19 x 8 x 2.5 at the back. North slope of the knoll, front down
//   the slope, but the plot itself must be level. Dug: to -3.0, a passage x +-2.8 from z = 10.9 back, and a room x +-4.4, z -1.7 to -9.5.
//   Good in groups of two or three. The passage is open all the time: keep roads and trees off it.
// great-tholos (-1300). STANDS ALONE: 26 x 52 x 12, centred on its own origin; the mound is at the back, the passage opens at +Z. Nothing dug,
//   but it wants a hillside behind and beside it. The real passage opens to the east. Must not share a plot with any other stage of this
//   lineage: give it a plot of its own that keeps it for good (it has no end) and `skip`s all the rest. Keep it 10 m from walls.
//   Its revisions show it silted up from -1190, stripped in 1810 and cleared, with a fence for visitors, from 1878.
// cist-graves (-780). 21 x 19 x 5. By a path outside the hamlets on the terrace, not at the knoll. Any direction. Dug: x -6.8 to 4.5, z -3.9 to 3.7,
//   to -1.5, covered in the town.
// sarcophagus-field (-560). 23 x 22 x 8. On the road north out of the terrace town, outside the wall; a strip of the road is drawn along its
//   front edge (z 10 to 11.8). Good beside a second plot of its kind. Dug: x +-6.6, z -5.2 to 4.8, to -1.9, covered in the town.
// painted-tomb (60). 23 x 20 x 8; the tomb is 8.5 x 7.9 x 5.2. Front to a road out of town; nothing dug. A row of two or three along the road is right.
// turbaned-stones (1500). 22 x 22 x 9. -Z must point to Mecca, bearing about 134 degrees (`rotY` -134); a graveyard may be a few degrees out.
//   Outside the Ottoman town by a road, never on the plot of a church. Nothing dug.
// marble-cemetery (1840). 23.7 x 23.9 x 9, walled on all sides, gate in the middle of +Z. The altar of its chapel is at -Z and should point east
//   (`rotY` -90). At least 100 m outside the town of its time if there is room, on a road, not beside houses. Nothing dug. Durable.
//
// Plots: the first two stages belong to the knoll; cist-graves to painted-tomb to the roads of the terrace town; the last two each need ground of
// their own. A Muslim graveyard was not turned into a Christian one here: do not let marble-cemetery follow turbaned-stones on one plot.
// Named ends: chamber-tomb is left open and falling in from palaces1190. sarcophagus-field from mummius146: the coffins lie robbed, as Strabo
// tells of the settlers of 44 BC. painted-tomb is a ruin from quake551. turbaned-stones is a ruin from war1822 and should stay one or be cleared.

const lineage: Lineage = {
  id: 'tomb',
  kind: 'culture',
  name: 'Tomb and Cemetery',
  role: 'How the town has buried and remembered its dead, from a mound of jars to rows of marble crosses.',
  plotSize: [24, 24],
  stages: [
    { from: -1950, builtUntil: -1700, end: renewedBy(-1450), def: graveMound },
    { from: -1450, builtUntil: -1310, end: palaces1190, def: chamberTomb },
    { from: -1300, builtUntil: -1250, def: greatTholos }, // stands alone, 26 x 52 m
    { from: -780, builtUntil: -700, end: renewedBy(-560), def: cistGraves },
    { from: -560, builtUntil: -200, end: mummius146, def: sarcophagusField },
    { from: 60, builtUntil: 250, end: quake551, def: paintedTomb },
    { from: 1500, builtUntil: 1800, end: war1822, def: turbanedStones },
    { from: 1840, def: marbleCemetery },
  ],
};

export default lineage;
