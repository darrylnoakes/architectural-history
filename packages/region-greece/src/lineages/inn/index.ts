// Notes for the town plan
//
// The plot is [34, 28]. Two stages are larger and have to stand alone: `sanctuary-guest-house` and
// `xenia-hotel`. All six face +Z. Nothing is dug: every floor is at or above the ground. The colliders of
// the courts leave their gates open.
//
//   id                     from   real size, w x d x h     walls and neighbours
//   sanctuary-guest-house  -320   39 x 39 x 8.7 m          Stands alone, ten minutes or more outside any
//                                                          town, beside a sanctuary: healing or games. It is
//                                                          one quarter of a building of 76 x 76 m. If a second
//                                                          quarter is wanted, join them wall to wall.
//   roman-tavern             60   18.4 x 15.1 x 7.5        May stand wall to wall on both sides; its back and
//                                                          right walls have only small windows. On a street
//                                                          that carts use, best near the theatre or a gate.
//   courtyard-khan         1600   30.9 x 27.7 x 8.4        Fills the plot. May have neighbours at the sides
//                                                          and back, where there are no windows but small
//                                                          vents. The gate wants a road or open ground of
//                                                          8 m: by the bazaar or the road out of town.
//   kafeneio-hotel         1887   18.4 x 20.4 x 14.6       House 16 x 13, z -8.5 to 4.5; the rest is its
//                                                          pavement with a plane tree (z to 11). A corner of
//                                                          a square, or the street from the station. It has
//                                                          windows on all sides, so leave 3 m at each side.
//   xenia-hotel            1961   61 x 27.4 x 14.5         Stands alone (63 x 29 with the grown pines). The block is 54 x 14.6; terrace,
//                                                          entrance steps and service wing make up the rest.
//                                                          The front (+Z) is the sea side: put the terrace
//                                                          wall at the edge of a cliff or steep slope, with
//                                                          the drive and entrance on the -Z side. Not beside
//                                                          the castle's own walls: it would hide them.
//   rooms-to-let           1979   26 x 23.1 x 11           House 16 x 12; the rest is its walled yard with a
//                                                          pool or olive trees, and a parked car. Free-
//                                                          standing, near the beach. The only stage meant to
//                                                          repeat: `variant` changes the colours, the hand of
//                                                          the plan and the pool.
//
// May not share a plot, as they need larger ground: the two that stand alone. The other four can follow one
// another on one plot, but a town would hardly have kept its inn in one place from AD 60 to 1979, and nothing
// says so. A khan and a hotel side by side is right for the 1890s in a small town, without an earthquake.
//
// Gaps are real: no inn is modelled between 146 BC and AD 60, or between about 400 and 1600.
//
// Ends. 146 BC: the guest house goes with the town, though Epidauros itself was repaired and used into Roman
// times; if the sanctuary is not the town's, let it stand longer. AD 396: the tavern falls into ruin with
// other houses of the town; the note of `alaric396` keeps the doubt.
// 1822: the khan is lost in the war. 1928: the earthquake of 22 April takes the hotel. The Xenia has no end:
// from 2000 it stands shut, which is its revision. The rooms are still let.
//
import type { Lineage } from '@ah/kit';
import { alaric396, mummius146, quake1928, war1822 } from '../../ends';
import { sanctuaryGuestHouse } from './01-sanctuary-guest-house';
import { romanTavern } from './02-roman-tavern';
import { courtyardKhan } from './03-courtyard-khan';
import { kafeneioHotel } from './04-kafeneio-hotel';
import { xeniaHotel } from './05-xenia-hotel';
import { roomsToLet } from './06-rooms-to-let';

const lineage: Lineage = {
  id: 'inn',
  kind: 'hospitality',
  name: 'Inn and Hotel',
  role: 'A bed for the night, from a sanctuary’s guest house to a khan, a station hotel and rooms by the sea.',
  plotSize: [34, 28],
  stages: [
    // 39 x 39 m: larger than the plot, stands alone
    { from: -320, builtUntil: -250, end: mummius146, def: sanctuaryGuestHouse },
    { from: 60, builtUntil: 350, end: alaric396, def: romanTavern },
    { from: 1600, builtUntil: 1815, end: war1822, def: courtyardKhan },
    { from: 1887, builtUntil: 1925, end: quake1928, def: kafeneioHotel },
    // 61 x 27.4 m: larger than the plot, stands alone
    { from: 1961, builtUntil: 1961, def: xeniaHotel },
    { from: 1979, def: roomsToLet },
  ],
};

export default lineage;
