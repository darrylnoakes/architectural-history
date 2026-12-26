import { P, type Lineage } from '@ah/kit';
import { oldKingdom2160, renewedBy } from '../../ends';
import { postHall } from './01-post-hall';
import { stepPyramid } from './02-step-pyramid';
import { governorsPalace } from './03-governors-palace';
import { mayorsHall } from './04-mayors-hall';
import { councilHouse } from './05-council-house';
import { diwan } from './06-diwan';
import { mudiriya } from './07-mudiriya';
import { governorate } from './08-governorate';

const lineage: Lineage = {
  id: 'hall',
  kind: 'power',
  name: 'Governor’s Seat',
  role: 'Where power sits: a chief’s hall of posts, a king’s small pyramid, the palace of a provincial governor, a Roman council, a Turkish officer’s court, a concrete slab with a flag.',
  plotSize: [40, 44],
  ground: P.desertSand,
  stages: [
    { from: -3400, end: renewedBy(-2250), def: postHall },
    { from: -2600, def: stepPyramid },
    { from: -2250, end: oldKingdom2160, def: governorsPalace },
    {
      from: -1800,
      end: {
        year: -1000,
        fate: 'ruin',
        note: 'By about 1000 BC the New Kingdom had broken up, and the high priests and generals of Thebes ruled the south. What became of the mayors’ offices of the provincial towns is mostly unknown; the year is a convention.',
      },
      def: mayorsHall,
    },
    {
      from: 150,
      end: {
        year: 750,
        fate: 'ruin',
        note: 'In the first half of the 700s the governors at Fustat replaced the old landowning tax collectors with officials of their own, and records in Arabic took the place of Greek. The seat of the town’s council had lost its purpose; the year is a convention.',
      },
      def: councilHouse,
    },
    { from: 1620, end: renewedBy(1835), def: diwan },
    { from: 1835, builtUntil: 1890, def: mudiriya },
    { from: 1966, builtUntil: 1980, def: governorate },
  ],
};

export default lineage;
