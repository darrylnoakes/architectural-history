import type { Lineage } from '@ah/kit';
import { babylon586, bronze1150, quake1068, revolt66 } from '../../ends';
import { patricianHouse } from './01-patrician-house';
import { stewardHouse } from './02-steward-house';
import { paintedMansion } from './03-painted-mansion';
import { mosaicHouse } from './04-mosaic-house';
import { receptionHouse } from './05-reception-house';
import { notableHouse } from './06-notable-house';
import { groveMansion } from './07-grove-mansion';
import { gardenVilla } from './08-garden-villa';

const lineage: Lineage = {
  id: 'villa',
  kind: 'elite',
  name: 'Great House',
  role: 'The house of the richest family in town, and what each age thought a fine room should look like.',
  plotSize: [26, 32],
  stages: [
    { from: -1400, builtUntil: -1250, end: bronze1150, def: patricianHouse },
    { from: -750, builtUntil: -620, end: babylon586, def: stewardHouse },
    { from: 20, builtUntil: 50, end: revolt66, def: paintedMansion },
    {
      from: 300, builtUntil: 340, def: mosaicHouse,
      end: {
        year: 640, fate: 'ruin',
        note: 'The house went out of use by degrees. A house of the fifth and sixth centuries kept to its lines. Under the first caliphs a thick layer of earth was spread over the mosaics, which is why they survived, and stone paving was laid on top. Many walls were taken out for their stone, at dates not known. No event is recorded: the year is a convention.',
      },
    },
    { from: 760, builtUntil: 1030, end: quake1068, def: receptionHouse },
    { from: 1790, builtUntil: 1870, def: notableHouse },
    { from: 1890, builtUntil: 1925, def: groveMansion },
    { from: 1936, builtUntil: 1948, def: gardenVilla },
  ],
};

export default lineage;
