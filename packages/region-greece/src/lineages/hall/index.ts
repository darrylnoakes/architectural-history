import type { Lineage } from '@ah/kit';
import { mummius146, palaces1190, quake375, renewedBy, tiles2200, war1822 } from '../../ends';
import { houseOfTiles } from './01-house-of-tiles';
import { megaronPalace } from './02-megaron-palace';
import { narrowMegaron } from './03-narrow-megaron';
import { hypostyleHall } from './04-hypostyle-hall';
import { julianBasilica } from './05-julian-basilica';
import { konakHouse } from './06-konak-house';
import { kapodistriasBarracks } from './07-kapodistrias-barracks';
import { townHall } from './08-town-hall';
import { prefecture } from './09-prefecture';

// Notes for the town plan
//
// Sizes are width x depth x height of the building itself; the ground drawn round it is given after. Every stage is
// free-standing, fronts +Z, digs nothing and is meant for one plot only (one-off buildings, no variants).
//
// house-of-tiles, from -2400. 12.1 x 25.1 x 7.6 m, ground 21 x 31.5. Its long axis runs along Z. At Lerna the entrance looked
//   east, with open ground on the east and south; the left side needs 2 m free for the door of the store. Beside the citadel knoll, not on it.
//   End tiles2200: a revision of the same year turns it into the low stone-ringed mound (19 m across, 1.3 m high). Leave the
//   mound open ground for some generations; nothing should be built on it before about -2000.
// megaron-palace, from -1350. 34 x 36.8 x 6.9 m with its court, ground 35.2 x 39. Top of the citadel knoll, inside the walls, on
//   level ground; the gate looks south at Tiryns. No tall building within 10 m in front. End palaces1190.
// narrow-megaron, from -1180. SAME PLACE, same facing and same plot as megaron-palace: hearth, altar, thresholds and walls line
//   up. Never use it on a plot that did not hold the palace. The new hall itself is 7.5 x 22 x 4.2 m. End renewedBy(-1050); there is
//   no later building on the knoll in this lineage, so the plot should then be open ground, not wait for the council hall.
// hypostyle-hall, from -460. 32.8 x 32.8 x 12.7 m, ground 34.8 x 39. On the agora, on the terrace, front to the open square
//   (east at Argos). A small door in the left side wants 3 m. Must not share a plot with the three stages before it.
//   End mummius146: the hall at Argos stood on for centuries; the end belongs to our town.
// julian-basilica, from 10. 35 x 21.5 x 15.3 m, ground 36 x 39 with porch, stair and paving. Its LONG side faces the forum (it looked
//   west, on the forum's east end). Nine-tenths of the true size. Better not on the plot of the council hall if both are in the
//   plan. End quake375, a convention; then a ruin, robbed for stone; nothing follows until 1720.
// konak-house, from 1720. 28 x 14 x 10.6 m (16 m deep with the projecting rooms), walled yard 35 x 34 in all, gate in the middle of the front. In the
//   Ottoman town, away from the ruins of the forum. End war1822.
// kapodistrias-barracks, from 1829. STANDS ALONE: 56 x 44 x 11.3 m, ground 59.2 x 49.4, needs a plot of 60 x 50 of its own,
//   level, by a road; it must not take the konak's plot. No end: it is still there. The revision of 1935 opens the back of the court.
// town-hall, from 1885. 20 x 15 x 12.7 m, garden 34.8 x 33. In the new town by the shore, on the main square, front to the square.
//   No end is given: by its revision of 1928 it is damaged and mended, so that the town is not without a town hall until 1972.
//   A plot that should fall in 1928 can take quake1928 as its `struck` date, and then never shows the revision of 1941.
// prefecture, from 1972. 34 x 18 x 18 m, ground 35.6 x 34.2. In the new town on a wide street, front to the street, 5 m to the
//   next building at the sides. It may replace the town hall on its plot or stand on another. No end.

const lineage: Lineage = {
  id: 'hall',
  kind: 'power',
  name: 'Seat of Power',
  role: 'Where whoever rules the town lives or governs, from the House of the Tiles to the prefecture.',
  plotSize: [36, 40],
  stages: [
    { from: -2400, builtUntil: -2300, end: tiles2200, def: houseOfTiles },
    { from: -1350, builtUntil: -1250, end: palaces1190, def: megaronPalace },
    { from: -1180, builtUntil: -1150, end: renewedBy(-1050), def: narrowMegaron }, // same place as megaron-palace
    { from: -460, builtUntil: -300, end: mummius146, def: hypostyleHall },
    { from: 10, builtUntil: 100, end: quake375, def: julianBasilica },
    { from: 1720, builtUntil: 1800, end: war1822, def: konakHouse },
    { from: 1829, builtUntil: 1840, def: kapodistriasBarracks }, // stands alone, 60 x 50
    { from: 1885, builtUntil: 1910, def: townHall },
    { from: 1972, def: prefecture },
  ],
};

export default lineage;
