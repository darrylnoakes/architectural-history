// Notes for the town plan
//
// Every stage looks to the water, which lies at +Z. The ordinary plot is 44 x 30 m: the back edge (-Z) is on the land,
// the quay's edge is at z = 8 and the last 7 m (z = 8 to 15) are water. Three stages need plots of their own:
// `dragway` (60 x 12), `ship-sheds` (30 x 40) and `canal` (60 x 40).
//
// Water: these stages dig their own bed, 2.8 m deep, and lay their own sheet of water at y = -1.15 in the colour of the
// town's sea (whose sheet is at -1.2), so nothing flickers where the two meet. The dug strip is open at both ends and in
// front; if the plot stands where the town's own sea begins, the shore should run along z = 8. The gallery's grass in
// front of the plot is sea in the town.
//
// Sharing: `roman-harbour`, `landing-stage` and `venetian-quay` follow one another and can share one 44 x 30 plot in
// time. `venetian-quay` has no end and stands on, so `currant-quay` and `ferry-quay` must have another plot; those two
// can share, as the first ends in 1928. The Venetian store is Nafplio's building and really stands on a square, so it
// should lie a little away from the new town's shore.
//
// dragway | from -590 | 60 x 11.4 x 4.9 m high | open ground, no sides; the paved road runs along X in the middle and is
//   cut off straight at both ends, so an earth track may carry on at +X and -X | seen from +Z | nothing dug | outside
//   the town on the isthmus, level ground, scrub and olives about; no houses | renewedBy(-100): the end of its use is
//   not known. Must not lie where the canal will be cut.
// ship-sheds | from -480 | 28.8 x 39.8 x 9.2 m high (to the ridge) | free-standing, plain walls at the sides and back |
//   the open front looks to the sea at +Z | dug: x -14.4 to 14.4, z -6 to 20, falling to 3.1 m; water from about z = 10,
//   so the shore should pass at z = 10 to 20 | on the beach, away from the temple; open sea in front for a hauled ship |
//   mummius146: ruin.
// roman-harbour | from 45 | 44 x 30 x 14.6 m high | quay runs from side to side, so it can join another quay or a beach;
//   the stores are free-standing | front to the sea | dug: the whole width, z 8 to 15 | wants a road at the back to the
//   town; no houses in front | from 500 patched, a breakwater added in the water at the right | quake551: ruin.
// landing-stage | from 1080 | 44 x 29 x 7.4 m high (store 10 x 6) | open beach, free-standing | front to the sea | dug: a
//   beach falling from z = 0 to 2.8 m at z = 13, waterline at about z = 5.5 | bare shore on both sides, marsh or fields
//   behind; no quay beside it | catalans1312: ruin.
// venetian-quay | from 1713 | 44 x 30 x 16.1 m high (building 33.5 x 13.7 at the back) | free-standing on four sides, quay from side to
//   side | front to the sea | dug: the whole width, z 8 to 15 | nothing tall beside it; a square behind would suit it |
//   no end.
// currant-quay | from 1862 | 44 x 30 x 11.2 m high (masts; custom house 14 x 10 at the back left) | free-standing, quay
//   from side to side | front to the sea | dug: the whole width, z 8 to 15 | beside the new town on the shore, near the
//   station and the currant stores | from 1893 rails along X at z = 2.4, cut off at both plot edges: a siding may join
//   there | quake1928: ruin.
// canal | from 1893 | 60 x 40 x 25.5 m high | free-standing hill, falls to the ground on all four sides | the cut runs
//   along Z and is open at both ends, so it is seen into from +Z and from -Z | dug: x -7 to 7, z -20 to 20, 2.8 m deep;
//   water may carry on at both ends in a channel 14 m wide | outside the town with open ground round it, not in the
//   way of a view, not on the line of the dragway | from 1944 blocked, bridge down; from 1948 clear, new bridge | no end.
// ferry-quay | from 1968 | 44 x 30 x 12.7 m high (mast) | free-standing, quay from side to side | front to the sea | dug:
//   the whole width, z 8 to 15 | shore road behind, tavernas or flats beyond it | no end.

import type { Lineage } from '@ah/kit';
import { catalans1312, mummius146, quake1928, quake551, renewedBy } from '../../ends';
import { dragway } from './01-dragway';
import { shipSheds } from './02-ship-sheds';
import { romanHarbour } from './03-roman-harbour';
import { landingStage } from './04-landing-stage';
import { venetianQuay } from './05-venetian-quay';
import { currantQuay } from './06-currant-quay';
import { canal } from './07-canal';
import { ferryQuay } from './08-ferry-quay';

const lineage: Lineage = {
  id: 'harbour',
  kind: 'transport',
  name: 'Harbour',
  role: 'The shore and what ties up there, from warship sheds and a stone mole to currant steamers, a canal and a ferry quay.',
  plotSize: [44, 30],
  stages: [
    { from: -590, builtUntil: -500, end: renewedBy(-100), def: dragway }, // stands alone: 60 x 12 m
    { from: -480, builtUntil: -350, end: mummius146, def: shipSheds }, // stands alone: 30 x 40 m
    { from: 45, builtUntil: 150, end: quake551, def: romanHarbour },
    { from: 1080, builtUntil: 1250, end: catalans1312, def: landingStage },
    { from: 1713, builtUntil: 1715, def: venetianQuay },
    { from: 1862, builtUntil: 1910, end: quake1928, def: currantQuay },
    { from: 1893, def: canal }, // stands alone: 60 x 40 m
    { from: 1968, builtUntil: 1985, def: ferryQuay },
  ],
};

export default lineage;
