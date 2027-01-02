// Notes for the town plan
//
// The plot is 34 x 34 m, front to the track at +Z, out in the fields and never in a street. Nothing is dug: jars
// are drawn sunk by their necks alone, tanks and channels have raised kerbs. The farms that repeat (all but
// `villa-farm`) vary by the seed, and half of them are built mirror-wise.
//
// tower-farm          from -320. House 18 x 16 m, tower 6 x 6 m and 9 m high (10.6 with its roof), with vines, barley and
//   olives to 33 x 33 m. Free-standing. The gate and porch look to +Z, which must be SOUTH, or near it. On a low rise
//   or a valley side, with a view, at least 100 m from other houses. At `mummius146` it is a ruin; the tower stands on.
// villa-farm          from 160. STANDS ALONE: 60 x 50 m, 8.6 m high. Free-standing, any direction; the gate of the working yard is at the
//   front right (+X). One only. Wants a road in front, a stream or an aqueduct near, and no neighbour within
//   30 m. Do not put it on the plot of a tower-farm. At `alaric396` it is a ruin; craftsmen and then a church
//   used parts of the real one, so other buildings may stand in it from the fifth century.
// press-in-the-tower  from 580. House 20 x 14 m, 6.4 m high, with fields to 33 x 33 m. Free-standing. MUST take the plot of
//   an earlier tower-farm, facing the same way: its stump is that tower, in the same place on the plot (the mirror
//   follows the plot's seed). It burns in 620, not at `slavs585`, and stays a ruin.
// long-house-farm     from 1150. House 13.8 x 5.1 m and 3.5 m high, a small store beside it or across the yard, with threshing floor
//   and fields to 33 x 33 m. Free-standing. The doors look to +Z, best SOUTH. Two to five, 100 m or more apart, on
//   the edges of the plain and up the side valleys, near water and good soil; most are built between 1150
//   and 1250. Not on the plot of a tower-farm or of press-in-the-tower, whose stump still stands, nor on
//   villa-farm. A plot that was fields before, or one the chiftlik takes in 1720, will do. In 1300 it is a ruin.
// chiftlik            from 1720. Walled yard 32 x 28 m, tower 7 x 7 m and 12.4 m high. Free-standing, any direction; one gate, at
//   +Z. In the open plain by a stream or a good well, not in the town. One or two. Not on the plot of
//   press-in-the-tower, whose ruin may stay beside it. It may take the plot of a long-house-farm, or lie on
//   fields among two or three of their ruins. At `war1822` it is a ruin; the land is sold in lots from 1871.
// currant-farm        from 1850. House 11 x 7 m, 7.5 m high, with vines and drying floors to 33.6 x 33 m. Free-standing. The row of
//   cypresses is at the back and must be on the NORTH, so the front looks SOUTH. In the coastal plain, two to
//   six together with only a track between, near the road to the currant store. Changes in 1900 and
//   1960. No end: it keeps its plot, and no orange-farm should replace it.
// orange-farm         from 1955. 33.6 x 30 m, house 6.7 m high, the wind machine 11.5 m (from 1978). Free-standing, any
//   direction. Low ground near the sea; best three or more together, so that the rows of trees run on.
//   Needs a plot of its own that was fields before. No end.
//
// Gaps in which no farm is modelled: before 320 BC, 146 BC to AD 160, 396 to 580, 620 to 1150, 1300 to 1720.
// People farmed all the time, but the plans of single farms are not known. Leave fields, olives and flocks there.
// Between about 700 and 1100 the surveys find very little. After 1300 they find people gathered in villages, at
// Nemea on a fortified hill; at Berbati some valley sites go on to about 1400.

import type { Lineage, StageEnd } from '@ah/kit';
import { alaric396, mummius146, war1822 } from '../../ends';
import { towerFarm } from './01-tower-farm';
import { villaFarm } from './02-villa-farm';
import { pressInTheTower } from './03-press-in-the-tower';
import { longHouseFarm } from './04-long-house-farm';
import { chiftlik } from './05-chiftlik';
import { currantFarm } from './06-currant-farm';
import { orangeFarm } from './07-orange-farm';

/**
 * The tower at Pyrgouthi burnt in the seventh century. The excavators do not tie the fire to the Slavs, so the
 * stage has an end of its own and not `slavs585`. The year is a round one inside their dates.
 */
const towerFire620: StageEnd = {
  year: 620, fate: 'ruin',
  note: 'About 620 the roof of the tower catches fire and falls in on the press and the jars. Such a fire is known at Pyrgouthi, probably in the first half of the seventh century. Only the tower burnt there, and the excavators do not think that it shows an invasion.',
};

/**
 * The small farms round Nemea fall silent in the late thirteenth century. This is neither the fall of Acrocorinth
 * in 1210, which they outlived, nor the raid of 1312 on the town, so the stage has an end of its own.
 */
const farmsLeft1300: StageEnd = {
  year: 1300, fate: 'ruin',
  note: 'By about 1300 most of the small farms round Nemea are empty. They had outlived the Frankish conquest by two generations or more. Then war went on year after year, and people gathered in villages beside a castle or tower, such as Polyphengi on its steep hill above Nemea. This is how Effie Athanassopoulos explains the finds. The year is a round one.',
};

const lineage: Lineage = {
  id: 'farm',
  kind: 'farm',
  name: 'Farmstead',
  role: 'Those who worked the plain, from a tower among vines and a medieval long house to a currant farm and an orange grove.',
  plotSize: [34, 34],
  stages: [
    { from: -320, builtUntil: -220, end: mummius146, def: towerFarm }, // the house is 18 x 16 m, on a plot of 34 x 34
    { from: 160, builtUntil: 200, end: alaric396, def: villaFarm }, // stands alone: 60 x 50 m
    { from: 580, builtUntil: 600, end: towerFire620, def: pressInTheTower }, // the house is 20 x 14 m
    { from: 1150, builtUntil: 1250, end: farmsLeft1300, def: longHouseFarm }, // the house is 14 x 5 m, with yard and fields 33 x 33 m
    { from: 1720, builtUntil: 1810, end: war1822, def: chiftlik }, // the walled yard is 32 x 28 m
    { from: 1850, builtUntil: 1890, def: currantFarm }, // no end: it keeps the plot
    { from: 1955, builtUntil: 1980, def: orangeFarm }, // 34 x 30 m
  ],
};

export default lineage;
