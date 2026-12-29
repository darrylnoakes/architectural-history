// Notes for the town plan
//
// Plot 12 x 16, front to the lane on +Z. Sizes are width x depth x height in metres, as built with eaves.
// Nothing here is dug below ground: jars, wells and basins stop at the surface, so any level plot will do.
// Hands: every house is mirrored on about half the plots by its seed.
//
//  id                     from   size                 stands
//  village-house         -2700    8.6 x 10.8 x 3.1    crowded: may touch neighbours at the sides and back
//  long-house            -2000   10.9 x 14.5 x 5.6    free-standing, may be turned; space all round
//  mycenaean-house       -1400   10.4 x 13.5 x 3.4    close, with a lane of 1 m; blank sides
//  oval-house             -950    9.2 x 11   x 5.6    free-standing, scattered; open ground between
//  small-court-house      -650   10.2 x 12.5 x 3.2    crowded: may touch neighbours on both sides and behind
//  court-and-porch-house  -480   11.5 x 15.5 x 6.7    row: blank side walls at x 5.45, eaves to 5.75
//  colony-house             20   11.4 x 15.4 x 5.2    row: the shop needs a street in front
//  ruin-house              640   11.2 x 14.2 x 4.9    free-standing, inside a ruin; ruins or open ground round it
//  well-court-house       1050   11.4 x 15.1 x 6.3    row, back to back; a narrow lane in front is enough
//  upper-room-house       1340   11.2 x 14.9 x 6.9    separate, close to a lane; blind side at x 5.3, eaves to 5.55
//  ottoman-yard-house     1680   11.6 x 15.6 x 7.0    in its own garden; groups of 10 to 20, fields between
//  neoclassical-house     1850   11.2 x 15.6 x 8.4    row: front at z 6.9, step and balcony reach z 7.8
//  earthquake-house       1930   11.2 x 15.6 x 6.3    detached; windows on all four sides (9.3 high from 1965)
//
// Facing: court-and-porch-house wants its court to the south, so its front (+Z) should face south or near it.
// The others may face any way. The long houses should not line up.
//
// small-court-house may stand in short straight rows: three houses of the 600s BC at Corinth stood in line.
//
// Neighbours: the row houses (-480, 20, 1050, 1850) look best in runs of three or more. Keep earthquake-house
// out of the middle of a row, and do not set neoclassical-house against its side windows.
//
// Plots: village-house, long-house and mycenaean-house belong near the citadel; oval-house to
// ottoman-yard-house on the terrace of the old city; neoclassical-house and earthquake-house there and in the
// new town. Do not give one plot both neoclassical-house and earthquake-house unless the older one is to be
// lost in 1928: neoclassical-house has no end here and stands today. For plots where it fell, end it there
// with `quake1928` and let earthquake-house follow in 1930.
//
// Ends: tiles2200 burnt ruin, bare until 2000 BC; the mycenaean plots empty about 1080 BC (a convention).
// From 950 to 146 BC the plot is never empty: small-court-house replaces the oval house about 650 BC and gives
// way to court-and-porch-house from 480 BC, so houses stand round the temples of the tyrants' city.
// mummius146 ruin, empty until 20; plague542 ruin until 640 on the few plots that take ruin-house,
// and until 1050 on all others. ruin-house ends in 750 (a convention) and leaves a ruin until 1050: very
// little pottery and few coins are known from the forum of Corinth in between, and no house plan. catalans1312 ruin until 1340 on the few plots that
// take upper-room-house, and until 1680 on all others. upper-room-house gives way to ottoman-yard-house in 1680,
// with no ruin between, though a traveller of 1395 found the lower town deserted (the card says so). war1822 ruin until 1850.
//
// ruin-house (640): give it to two to four plots at most, in one or two groups beside a great Roman ruin (the
// baths, the edge of the forum), because its tall back wall is part of a public building and not of the
// colony house before it. Leave the plots round it as ruins. Graves of these centuries lay in the old forum, so
// a burial ground may be near. The back and one side are the high ruined walls: turn them to the north and
// west if there is a choice.
//
// upper-room-house (1340): three to six plots, scattered on the terrace with ruins between them, on plots that
// had well-court-house until 1312. Plots that start late, between 1515 and 1600, come with the gallery and the
// limewash of its revision of 1515, and more may be added then, as the lower town grew again. Not on the rock:
// the houses there are the quarter lineage (rock-lane).

import type { Lineage } from '@ah/kit';
import { catalans1312, mummius146, plague542, renewedBy, tiles2200, war1822 } from '../../ends';
import { villageHouse } from './01-village-house';
import { longHouse } from './02-long-house';
import { mycenaeanHouse } from './03-mycenaean-house';
import { ovalHouse } from './04-oval-house';
import { smallCourtHouse } from './05-small-court-house';
import { courtAndPorchHouse } from './06-court-and-porch-house';
import { colonyHouse } from './07-colony-house';
import { ruinHouse } from './08-ruin-house';
import { wellCourtHouse } from './09-well-court-house';
import { upperRoomHouse } from './10-upper-room-house';
import { ottomanYardHouse } from './11-ottoman-yard-house';
import { neoclassicalHouse } from './12-neoclassical-house';
import { earthquakeHouse } from './13-earthquake-house';

const lineage: Lineage = {
  id: 'home',
  kind: 'home',
  name: 'Town House',
  role: 'What an ordinary family lived in, from a thick-walled house of 2700 BC to a tiled house with a balcony and a concrete one after the earthquake.',
  plotSize: [12, 16],
  stages: [
    { from: -2700, builtUntil: -2300, end: tiles2200, def: villageHouse },
    { from: -2000, builtUntil: -1600, end: renewedBy(-1400), def: longHouse },
    // the town thins out over a century: the year is a convention
    { from: -1400, builtUntil: -1250, end: { year: -1080, fate: 'ruin', note: 'Left empty as the town shrank in the century after the palaces. The year is approximate.' }, def: mycenaeanHouse },
    // houses with square rooms round a court take over by about 650 BC; the year is approximate
    { from: -950, builtUntil: -750, end: renewedBy(-650), def: ovalHouse },
    { from: -650, builtUntil: -500, end: renewedBy(-480), def: smallCourtHouse },
    { from: -480, end: mummius146, def: courtAndPorchHouse },
    { from: 20, end: plague542, def: colonyHouse },
    // rooms in ruins are dated by their pots to the 600s, and perhaps the 700s: the year of the end is a convention
    { from: 640, builtUntil: 700, end: { year: 750, fate: 'ruin', note: 'Shown as left empty in the 700s. Nobody knows when rooms like these were given up, so the year is only a round figure. Very little pottery and few coins of the 700s and 800s have been found in the old forum of Corinth, and no house plan is known there until the 1000s.' }, def: ruinHouse },
    { from: 1050, end: catalans1312, def: wellCourtHouse },
    { from: 1340, builtUntil: 1600, end: renewedBy(1680), def: upperRoomHouse },
    { from: 1680, builtUntil: 1815, end: war1822, def: ottomanYardHouse },
    // the keeper of the plot: some stand today
    { from: 1850, builtUntil: 1915, def: neoclassicalHouse },
    { from: 1930, builtUntil: 1940, def: earthquakeHouse },
  ],
};

export default lineage;
