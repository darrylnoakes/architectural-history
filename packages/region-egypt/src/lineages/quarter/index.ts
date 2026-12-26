import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { stateTerrace } from './01-state-terrace';
import { walledVillage } from './02-walled-village';
import { ezba } from './03-ezba';
import { companyRows } from './04-company-rows';
import { newGourna } from './05-new-gourna';
import { walkUps } from './06-walk-ups';
import { fieldBlocks } from './07-field-blocks';
import { desertTown } from './08-desert-town';

const lineage: Lineage = {
  id: 'quarter',
  kind: 'workers',
  name: 'Workers’ Village and Housing',
  role: 'Housing built in straight rows by one master, usually the state: for a king’s builders, a cotton estate, a sugar company, or whoever is on the governorate’s list.',
  plotSize: [28, 26],
  ground: P.desertSand,
  stages: [
    { from: -1870, builtUntil: -1650, end: renewedBy(-1290), def: stateTerrace },
    {
      from: -1290,
      end: {
        year: -1050,
        fate: 'cleared',
        note: 'After about 1070 BC the kings were no longer buried at Thebes, and the state stopped paying the men who had cut their tombs. The village at Deir el-Medina had emptied by about then. Nobody is known to have built houses in rows here again for some three thousand years; labourers lived in the town like everyone else.',
      },
      def: walledVillage,
    },
    // stands alone, 34 x 34: on its own bank in the fields, the way in at +Z
    {
      from: 1845,
      builtUntil: 1950,
      end: {
        year: 1964,
        fate: 'cleared',
        note: 'The land reform of 1952 broke up the largest estates, and labourers who received land could build for themselves. Many ezbas grew into ordinary villages. This one was given up when the flood ended and there was no longer any need to live on a bank.',
      },
      def: ezba,
    },
    // stands alone, 40 x 36: beside the sugar factory, the road along +Z
    { from: 1896, builtUntil: 1930, def: companyRows },
    // stands alone, 44 x 40: the prayer wall of its mosque is at -Z
    { from: 1946, builtUntil: 1949, def: newGourna },
    // stands alone, 44 x 40: open ground by the railway, the road along +Z
    { from: 1960, builtUntil: 1980, def: walkUps },
    // stands alone, 40 x 40: on former fields, a street or canal road along +Z
    { from: 1990, builtUntil: 2015, def: fieldBlocks },
    // stands alone, 46 x 40: in the desert town, the road along +Z
    { from: 2005, def: desertTown },
  ],
};

export default lineage;
