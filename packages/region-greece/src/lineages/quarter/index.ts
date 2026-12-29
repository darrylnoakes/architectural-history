// Notes for the town plan
//
// Plot 24 x 18, front to the street on +Z. Sizes are width x depth x height in metres, as built with eaves and
// the ground each stage lays. Nothing is dug: the cistern mouths of rock-lane are closed stone rings at the
// surface. Every stage is mirrored left to right on about half the plots by its seed.
//
//  id               from   size                 stands
//  lane-rooms       1100   22.8 x 17.6 x 5.0    free-standing against its own Roman wall
//  rock-lane        1400   23.4 x 17.8 x 8.0    free-standing, only on the rock, inside the castle wall
//  suburb-houses    1829   23.4 x 17.6 x 6.0    row: its row end is blank, its other end is a street corner
//  refugee-houses   1925   23.6 x 17.8 x 5.5    row of plots; windows in the outer ends (9.1 high from 1975)
//  polykatoikia     1965   23.6 x 17.9 x 22.0   detached or in a row; side walls nearly blank
//
// lane-rooms: the rooms (20.8 x 5) stand at z -3.3 to 1.8, the Roman wall 5 m high at z -4.7 to -3.3 across the
//   whole plot, its ruin behind to z -8.8. A lane 3 m wide runs along the front inside the plot (z 4.7 to 7.7):
//   let a town lane meet its ends, or let two plots face each other over it. Belongs in the lower town, close to
//   the old market place and its ruins, not on the rock. Any facing.
// rock-lane: rises 2 m from front to back in three terraces, each 1 m, with a stepped lane 2.8 m wide up the
//   middle from (0, 0, 8.8) to the back at y 2.0. Set it with its back uphill; on a gentle slope sink the back
//   edge into the hill, which hides the 2 m rock face there. Facing: down the slope. A path should start at the
//   middle of the front. Best in groups of two or three plots. It needs the citadel wall above or around it.
// suburb-houses: the row (x -11.6 to 3.4) has a blank end wall at its left and is made to touch a neighbour there;
//   the larger house stands at x 4 to 10, with a strip of side street and the pump at x 10.4 to 11.7. Mirrored
//   plots turn this round, so put the corner side to a cross street, or place pairs. House fronts are at z 4.2 and
//   the street is inside the plot (z 4.2 to 8.8). Behind, open pegged ground: another plot may stand back to back.
//   Wants a straight street, flat ground and the same stage on the plots around it, outside the old town.
//   On about half the later plots the larger house has two storeys (9 m to the chimney).
// refugee-houses: house fronts at z 5, garden walls at z 7.8, back fence at z -8.7. Wants a straight street with
//   equal plots on both sides, at the edge of the town, several plots together. Low and light: keep away from
//   temples and the harbour front. From 1975 the outer half on one side is two storeys, x 6.1 to 11.5.
// polykatoikia: the block is 18 x 13.6 (x -9 to 9, z -7.6 to 6) with balconies to z 7.5 and z -8.8; a planted
//   strip 2.8 m wide on one side, a drive on the other. Shops need a real street in front. The commonest building
//   of the present town: many plots, on both sides of the main streets, taller than everything near it. Keep it
//   away from the citadel, the old market place and Ancient Corinth, where building is restricted.
//
// Do not share a plot: rock-lane (the rock only) with any stage below; lane-rooms (old town) with suburb-houses,
// refugee-houses or polykatoikia (new town) unless the town stays on one spot. suburb-houses, refugee-houses and
// polykatoikia may follow one another on one plot.
//
// Ends: lane-rooms falls with catalans1312 and leaves a ruin until 1400, when nothing follows on that ground.
// rock-lane falls with war1822 and stays a ruin: on the rock no later stage should follow, so give those plots
// `end: war1822` and no successor. suburb-houses gives way in 1925. refugee-houses has no end, since many still
// stand; where flats are to replace it end it with `flats1965`. polykatoikia has no end and is the plot's keeper.
// On plots in the new town of Corinth, `struck` quake1928 or fire1933 does not touch refugee-houses here, and
// quake1981 may be used as a note on polykatoikia.

import type { Lineage } from '@ah/kit';
import { catalans1312, renewedBy, war1822 } from '../../ends';
import { laneRooms } from './01-lane-rooms';
import { rockLane } from './02-rock-lane';
import { suburbHouses } from './03-suburb-houses';
import { refugeeHouses } from './04-refugee-houses';
import { polykatoikia } from './05-polykatoikia';

const lineage: Lineage = {
  id: 'quarter',
  kind: 'workers',
  name: 'Workers’ and Refugees’ Housing',
  role: 'Homes put up in rows or stacks for people who had little, from rooms among ruins to refugee streets and flats built on shares.',
  plotSize: [24, 18],
  stages: [
    { from: 1100, builtUntil: 1290, end: catalans1312, def: laneRooms },
    { from: 1400, builtUntil: 1790, end: war1822, def: rockLane },
    { from: 1829, builtUntil: 1840, end: renewedBy(1925), def: suburbHouses },
    { from: 1925, builtUntil: 1935, def: refugeeHouses },
    { from: 1965, builtUntil: 2008, def: polykatoikia },
  ],
};

export default lineage;
