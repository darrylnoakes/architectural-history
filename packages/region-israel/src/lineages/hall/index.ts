import type { Lineage } from '@ah/kit';
import { assyria733, bronze1150, canaan1550, quake1033 } from '../../ends';
import { rulerPalace } from './01-ruler-palace';
import { governorsResidence } from './02-governors-residence';
import { governorsBuilding } from './03-governors-building';
import { assyrianResidency } from './04-assyrian-residency';
import { hasmoneanHouse } from './05-hasmonean-house';
import { basilicaHall } from './06-basilica-hall';
import { governorsPalace } from './07-governors-palace';
import { saraya } from './08-saraya';
import { townHall } from './09-town-hall';

/** The seat of government: five on one plot of the mound beside the gate, then four that stand alone in other quarters. */
const lineage: Lineage = {
  id: 'hall',
  kind: 'power',
  name: 'Ruler’s House and Town Hall',
  role: 'The seat of whoever governed the town: king, governor, council, caliph’s officer or mayor.',
  plotSize: [34, 38],
  stages: [
    { from: -1700, end: canaan1550, def: rulerPalace },
    { from: -1250, end: bronze1150, def: governorsResidence },
    { from: -960, end: assyria733, def: governorsBuilding },
    {
      from: -690,
      end: {
        year: -630,
        fate: 'ruin',
        note: 'Assyria lost its western provinces in the 630s and 620s BC, as the empire broke up. No text describes the end of its officials at Gezer: the year is a convention. For about five hundred years after it, hardly anything official is known on the mound.',
      },
      def: assyrianResidency,
    },
    {
      from: -140,
      end: {
        year: -50,
        fate: 'ruin',
        note: 'In the first century BC most people left the mound for the villages and the road below. No siege or fire is recorded, and none is certain here: the year is a convention.',
      },
      def: hasmoneanHouse,
    },
    {
      from: 215,
      builtUntil: 300,
      end: {
        year: 749,
        fate: 'ruin',
        note: 'How long the town’s hall was used is not known. After Ramla was founded about 715 the government left Lydda, and writers say that people and building stone were taken from the old town to the new one. A great earthquake, usually dated to 749, shook the country; the year is used here for a hall already half empty.',
      },
      def: basilicaHall,
    },
    { from: 720, end: quake1033, def: governorsPalace },
    { from: 1902, builtUntil: 1917, def: saraya },
    { from: 1967, builtUntil: 1980, def: townHall },
  ],
};
export default lineage;
