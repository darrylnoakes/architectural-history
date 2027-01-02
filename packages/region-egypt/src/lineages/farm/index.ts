import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { estateFarm } from './01-estate-farm';
import { dovecoteFarm } from './02-dovecote-farm';
import { pigeonFarm } from './03-pigeon-farm';
import { canalFarm } from './04-canal-farm';
import { reformFarm } from './05-reform-farm';
import { brickFarm } from './06-brick-farm';

const lineage: Lineage = {
  id: 'farm',
  kind: 'farm',
  name: 'Village Farm',
  role: 'The farmsteads of the flood plain that feed the town and the tax collector, on their low mounds above the flood: silos, dovecotes and pigeon towers, then cane on the canals, and at last a house of four storeys on the field itself.',
  plotSize: [34, 34],
  ground: P.desertSand,
  stages: [
    { from: -2400, end: renewedBy(150, 150), def: estateFarm },
    { from: 150, end: renewedBy(1600, 140), def: dovecoteFarm },
    { from: 1600, builtUntil: 1930, def: pigeonFarm },
    { from: 1905, end: renewedBy(1960), def: canalFarm },
    { from: 1960, end: renewedBy(2005), def: reformFarm },
    { from: 2005, def: brickFarm },
  ],
};

export default lineage;
