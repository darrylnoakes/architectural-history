import type { Lineage } from '@ah/kit';
import { ghurid1194, renewedBy, rising1857 } from '../../ends';
import { kushanCitadel } from './01-kushan-citadel';
import { chiefsFort } from './02-chiefs-fort';
import { qila } from './03-qila';
import { riverFort } from './04-river-fort';
import { mudFort } from './05-mud-fort';
import { cantonment } from './06-cantonment';
import { barracks } from './07-barracks';

const lineage: Lineage = {
  id: 'fort',
  name: 'Fort and Cantonment',
  kind: 'castle',
  role: 'Where the soldiers are: a chief’s fort on the old mound, the garrison of the Sultans, a Mughal river palace, the mud walls of the Jats, and the barracks the British set far outside the town.',
  plotSize: [76, 66],
  stages: [
    {
      from: 90,
      def: kushanCitadel,
      end: {
        year: 500,
        fate: 'ruin',
        note: 'No record says when the citadel fell out of use. By about 500 the town had shrunk and the kingdoms that kept garrisons here were gone. The rains wash the mud brick down, and the old rampart becomes a long low mound.',
      },
    },
    { from: 970, def: chiefsFort, end: ghurid1194 },
    { from: 1240, builtUntil: 1400, def: qila, end: renewedBy(1600) },
    { from: 1590, def: riverFort },
    {
      from: 1760,
      def: mudFort,
      end: {
        year: 1830,
        fate: 'ruin',
        note: 'Under the rule of the East India Company a landholder no longer needs a fort, and is not trusted with one. Nobody plasters the walls after the rains, and within a few years the mud slides back into the ditch it was dug from.',
      },
    },
    { from: 1808, def: cantonment, end: rising1857 },
    { from: 1862, def: barracks },
  ],
};

export default lineage;
