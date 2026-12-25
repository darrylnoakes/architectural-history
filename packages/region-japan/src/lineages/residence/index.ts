import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { chiefsHall } from './01-chiefs-hall';
import { moatedHall } from './02-moated-hall';
import { shindenHall } from './03-shinden-hall';
import { warriorHouse } from './04-warrior-house';
import { shoinHouse1490 } from './05-shoin-house';
import { retainerHouse } from './06-retainer-house';
import { strollGarden } from './07-stroll-garden';
import { voriesHouse } from './08-vories-house';

const lineage: Lineage = {
  id: 'residence',
  name: 'Residence and Garden',
  kind: 'elite',
  role: 'The greatest household in the place and the three classic ways of building its house, shinden, shoin and sukiya, with the garden they look on to.',
  plotSize: [44, 50],
  stages: [
    { from: 100, end: renewedBy(480), def: chiefsHall },
    {
      from: 450,
      end: {
        year: 600,
        fate: 'cleared',
        note:
          'Around 600 the age of the great chiefs and their tombs was closing, and the moated compound was given up. Power moved to the court in Yamato, and then to the district office with its halls round a court. ' +
          'The moat silted up and the ground went back to fields.',
      },
      def: moatedHall,
    },
    { from: 1020, end: renewedBy(1290), def: shindenHall },
    { from: 1260, end: renewedBy(1510), def: warriorHouse },
    { from: 1490, end: renewedBy(1620), def: shoinHouse1490 },
    {
      from: 1615,
      end: {
        year: 1880,
        fate: 'cleared',
        note:
          'The domain was abolished in 1871 and the warriors’ hereditary stipends were ended in 1876. Families who had lived on them for two and a half centuries could not keep great houses, and most were sold and pulled down for their timber and tiles. ' +
          'Large plots by the moats stood empty or went to schools, offices and mulberry.',
      },
      def: retainerHouse,
    },
    { from: 1679, def: strollGarden },
    { from: 1931, def: voriesHouse },
  ],
};

export default lineage;
