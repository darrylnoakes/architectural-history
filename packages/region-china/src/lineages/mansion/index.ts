import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { hanManor } from './01-han-manor';
import { aristocratVilla } from './02-aristocrat-villa';
import { scholarRetreat } from './03-scholar-retreat';
import { mingGarden1530 } from './04-ming-garden';
import { merchantMansion } from './05-merchant-mansion';
import { westernWing } from './06-western-wing';
import { gardenVilla } from './07-garden-villa';
import { newChineseVilla } from './08-new-chinese-villa';

const lineage: Lineage = {
  id: 'mansion',
  name: 'Mansion and Garden',
  kind: 'elite',
  role: 'The richest household in town and the garden behind its blank white walls, from a Han manor to the Ming scholar’s garden that became a public park, a merchant’s Western wing and a new-Chinese-style villa.',
  plotSize: [44, 50],
  stages: [
    { from: 100, end: renewedBy(350), def: hanManor },
    { from: 380, end: renewedBy(700), def: aristocratVilla },
    { from: 1045, def: scholarRetreat },
    { from: 1530, def: mingGarden1530 },
    { from: 1770, builtUntil: 1850, def: merchantMansion },
    { from: 1899, def: westernWing },
    { from: 1930, def: gardenVilla },
    { from: 2010, def: newChineseVilla },
  ],
};

export default lineage;
