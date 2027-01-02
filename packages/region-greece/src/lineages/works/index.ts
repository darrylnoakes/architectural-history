// Notes for the town plan
//
// Every stage faces +Z and has its front on the public way there. All fit one plot of 30 x 26 m. They follow one
// another in time with long gaps, so any two could share a plot, but they belong to different places: the first five
// lie inland, near clay and running water; the last three want the coast road, the railway or the harbour. Smoke and
// fire: keep all of them at the edge of the town, down wind of the houses.
//
// Dug: only the first two stages lower the ground, by `cutPits`. Leave the ground under them flat and free of roads.
// Each paved margin hides the slope round the pits.
//
// berbati-kiln | from -1420 | 24 x 18.4 x 4 m high (house 12 x 8 at the back left, the rest a yard) | free-standing;
//   a low wall at the front and right, open at the left and back | front to a track | two pits at x -8.4 and -5.6,
//   z 4.6: together 5 x 1.5 m, 0.6 m deep, with a margin to x -11.3 to -2.9 and z 2 to 7.2 | outside the citadel, in
//   a side valley or on a slope near water | palaces1190: ruin. The plot stays empty until -650.
// potters-quarter | from -650 | 30 x 24 x 4.6 m high | the whole back edge is a stretch of defence wall 2.4 m thick
//   and 4.4 m high, cut off square at both ends: carry a wall on from it, or let a slope or trees meet it | front to
//   a road | clay pit at x -10.4, z 8.2: 3.2 x 2.4 m, 1.1 m deep, margin to x -14 to -6.9 and z 5.1 to 11.3; the water
//   channel is laid on the ground, not dug, and runs off the right edge at z 3.3 | western edge of the city | from
//   -550 two standing slabs in a small enclosure | renewedBy(-500).
// tile-works | from -500 | 28 x 22 x 5.5 m high | free-standing, open yard | front to the road from the plain or the
//   harbour | nothing dug | outside the centre, on the way down to the coast | mummius146: ruin; empty until 150.
// lamp-and-dye-works | from 150 | 26.8 x 20.6 x 5.5 m high | walls on all four sides, may stand wall to wall at the
//   left, the right and the back (few and small windows there) | front to a street, with a shop counter on it |
//   nothing dug, the vats stand in a raised floor | in the Roman town, near a spring | alaric396: ruin; empty until 1080.
// glass-and-silk-yard | from 1080 | 24.3 x 18.3 x 6.1 m high | plain wall at the back; open at the left and right |
//   front to a street, the shop with its porch at the right | nothing dug | over the old forum, beside `workshop-lane`
//   (lineage market) and ruins | catalans1312: ruin; empty until 1870.
// currant-store | from 1870 | 29 x 25.5 x 11.2 m high (store 28 x 16 at the back, the rest a drying ground and cart
//   yard) | free-standing; windows on all sides | front to the road to the quay | nothing dug | new town, near
//   `currant-quay` and the railway; not in the lower town | from 1925 a blank sign plate | quake1928: ruin.
// cannery | from 1930 | 30 x 22.3 x 27.3 m high with its smoke (hall 7.7 m, chimney 24 m) | free-standing; windows on
//   all sides | front to a road for lorries, dock at the right | nothing dug | edge of the new town, among fields; the
//   chimney is seen from far off | renewedBy(1985).
// edge-of-town-works | from 1985 | 30 x 26 x 16.2 m high (shed 7.7 m, flare 16.2 m) | free-standing | front to a main
//   road, asphalt to the front edge | nothing dug | outside the new town, near the main road; no house within 10 m of
//   the tanks at the back right | from 2011 solar panels | no end.

import type { Lineage } from '@ah/kit';
import { alaric396, catalans1312, mummius146, palaces1190, quake1928, renewedBy } from '../../ends';
import { berbatiKiln } from './01-berbati-kiln';
import { pottersQuarter } from './02-potters-quarter';
import { tileWorks } from './03-tile-works';
import { lampAndDyeWorks } from './04-lamp-and-dye-works';
import { glassAndSilkYard } from './05-glass-and-silk-yard';
import { currantStore } from './06-currant-store';
import { cannery } from './07-cannery';
import { edgeOfTownWorks } from './08-edge-of-town-works';

const lineage: Lineage = {
  id: 'works',
  kind: 'work',
  name: 'Workshop and Factory',
  role: 'What the town made to sell, from painted jars for Cyprus to dried currants, tinned tomatoes and refined oil.',
  plotSize: [30, 26],
  stages: [
    { from: -1420, builtUntil: -1300, end: palaces1190, def: berbatiKiln },
    { from: -650, builtUntil: -560, end: renewedBy(-500), def: pottersQuarter },
    { from: -500, builtUntil: -330, end: mummius146, def: tileWorks },
    { from: 150, builtUntil: 300, end: alaric396, def: lampAndDyeWorks },
    { from: 1080, builtUntil: 1200, end: catalans1312, def: glassAndSilkYard },
    { from: 1870, builtUntil: 1893, end: quake1928, def: currantStore },
    { from: 1930, builtUntil: 1960, end: renewedBy(1985), def: cannery },
    { from: 1985, def: edgeOfTownWorks },
  ],
};

export default lineage;
