import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { paddyFarm } from './01-paddy-farm';
import { gridFarm } from './02-grid-farm';
import { villageFarm } from './03-village-farm';
import { thatchFarm } from './04-thatch-farm';
import { gateFarm } from './05-gate-farm';
import { sheetFarm } from './06-sheet-farm';
import { tileFarm } from './07-tile-farm';

const lineage: Lineage = {
  id: 'farm',
  name: 'Rice Farm',
  kind: 'farm',
  role: 'The households that grew the rice, on the same wet plain for twenty-three centuries: from a pit house beside the first paddies to the great reed-thatched farmhouse, the thatch cased in sheet metal, and the new tiled house of a farmer with a factory job.',
  plotSize: [34, 32],
  stages: [
    { from: -300, end: renewedBy(780), def: paddyFarm },
    { from: 750, end: renewedBy(1370), def: gridFarm },
    { from: 1350, end: renewedBy(1700), def: villageFarm },
    { from: 1680, def: thatchFarm },
    { from: 1830, builtUntil: 1890, def: gateFarm },
    { from: 1967, builtUntil: 1980, def: sheetFarm },
    { from: 1982, builtUntil: 2000, def: tileFarm },
  ],
};

export default lineage;
