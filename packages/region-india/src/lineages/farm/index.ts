import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { herdersHuts } from './01-herders-huts';
import { farmstead } from './02-farmstead';
import { wellFarm } from './03-well-farm';
import { canalFarm } from './04-canal-farm';
import { tubeWellFarm } from './05-tube-well-farm';
import { edgeFarm } from './06-edge-farm';

const lineage: Lineage = {
  id: 'farm',
  name: 'Village Farm',
  kind: 'farm',
  role: 'A farm on the plain outside the town, and where its water comes from: herders’ huts by the forest, a clay ring well, a brick well worked by bullocks, the canal, the tube well, and at last a concrete house with its land marked out for sale.',
  plotSize: [34, 34],
  stages: [
    { from: -580, end: renewedBy(120), def: herdersHuts },
    { from: 90, builtUntil: 1200, end: renewedBy(1360), def: farmstead },
    { from: 1300, builtUntil: 1880, end: renewedBy(1965), def: wellFarm },
    { from: 1880, builtUntil: 1955, end: renewedBy(1985), def: canalFarm },
    { from: 1968, def: tubeWellFarm },
    { from: 2012, def: edgeFarm },
  ],
};

export default lineage;
