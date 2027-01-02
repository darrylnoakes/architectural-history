// Notes for the town plan
//
// +Z is the entrance front of every building. Sizes are width x depth x height in metres. Nothing here is dug below ground.
// All stand free, but only the furnace end of the baths needs open ground. In the cutaway the front and the right side (+X)
// are open: leave them clear.
//
// palaestra    from -330  31.7 x 32 x 6. One closed block with its door in the middle of the front. At the edge of the town, near a
//              spring or an aqueduct, close to the stadium or the temple if possible. Walls may touch a neighbour at the back
//              and the left. End mummius146: ruined walls, then a field or the great bath 350 years later.
// stadium      from -320  44 x 200 x 5.2 (12 with trees; the plot is 32 x 34: THIS STAGE STANDS ALONE). Track 600 ancient feet, 178 m,
//              along Z; +Z is the open end, -Z the round closed end. The tunnel comes out at x -22, z -30: keep a path and
//              4 m of clear ground outside it, on the -X side. Needs level ground outside the walls, best by a sanctuary,
//              with the closed end against a slope. The games leave in the revision of -270. End renewedBy(-100): the banks
//              slump and become fields. Nothing else of this lineage ever stands there.
// great-bath   from 200   32 x 33.5 x 11.2, chimneys 9. In the centre of the Roman town, its front court open to the main street (+Z).
//              It is part of a larger block, so walls may touch on the left and the right; the furnace yard at -Z has its gate to
//              a back lane at x -11. May follow palaestra on the same plot. End quake375, a convention: the real bath was
//              altered later and used longer. Then a ruin.
// late-bath    from 540   16.1 x 14.4 x 6 (the building is 14.2 x 14). A small plot of its own among houses or on the edge of the old forum.
//              Leave 3 m free at +X for the furnace and the wood. It may stand in the ruins of great-bath, not on it. End slavs585.
// byzantine-bath from 1095 10.3 x 15.9 x 4.7 (the building is 9.8 x 13.6). In the old forum among the workshops and houses, close to the
//              archon-house, the workshop-lane and the cross-in-square church, on a lane at +Z. The left side (-X) may touch a wall or a
//              road. Leave 2 m free at -Z for the furnace. The end in 1150 is our own (no named event fits): a ruin that stood into the
//              fourteenth century. Nothing follows it on the plot in this lineage; it may stay a ruin, then a field.
// hammam       from 1500  20.6 x 13.2 x 7.3. In the lower town by a lane, near the mosque and the bazaar and near water. Leave 2 m
//              free at +X and in front of the furnace. End war1822: a roofless ruin, and no later bath on the plot.
// sports-hall  from 1984  32 x 34 x 9.3, fenced, its gate to a street at +Z. At the edge of the new town by the shore, near the school.
//              No end. In the revision of 2008 the pitch at the right front has a 4 m fence and lamps.
//
// Real gaps: 100 BC to AD 200 (earlier Roman baths are known at Corinth and Isthmia and are not modelled), 585 to 1095 (no bath of
// these years is known here), 1150 to 1500 and 1822 to 1984. Do not fill them with another stage.
// Must not share a plot: stadium with anything; hammam with sports-hall; byzantine-bath with hammam. palaestra and stadium should be seen together.
import type { Lineage } from '@ah/kit';
import { mummius146, quake375, renewedBy, slavs585, war1822 } from '../../ends';
import { palaestra } from './01-palaestra';
import { stadium } from './02-stadium';
import { greatBath } from './03-great-bath';
import { lateBath } from './04-late-bath';
import { byzantineBath } from './05-byzantine-bath';
import { hammam } from './06-hammam';
import { sportsHall } from './07-sports-hall';

const lineage: Lineage = {
  id: 'bath',
  kind: 'culture',
  name: 'Gymnasium, Stadium and Bath',
  role: 'Where the town exercised and washed, from a wrestling ground with cold tubs to a Roman bath, a hammam and a sports hall.',
  plotSize: [32, 34],
  stages: [
    { from: -330, builtUntil: -200, end: mummius146, def: palaestra },
    // 44 x 200 m: stands alone, not on the lineage's plot
    { from: -320, end: renewedBy(-100), def: stadium },
    { from: 200, builtUntil: 230, end: quake375, def: greatBath },
    { from: 540, end: slavs585, def: lateBath },
    {
      from: 1095,
      builtUntil: 1110,
      end: { year: 1150, fate: 'ruin', note: 'The bath was destroyed by about the middle of the twelfth century, or a little later, as the pottery shows. The report names no cause. A tower was built against its furnace wall, and the ruin stood open into the fourteenth century.' },
      def: byzantineBath,
    },
    { from: 1500, builtUntil: 1600, end: war1822, def: hammam },
    { from: 1984, def: sportsHall },
  ],
};

export default lineage;
