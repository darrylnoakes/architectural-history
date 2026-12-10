import type { Lineage } from '@ah/kit';
import { viaductStation } from './01-viaduct-station';
import { victorianStation } from './02-victorian-station';
import { payTrainHalt } from './03-pay-train-halt';
import { stationToday } from './04-station-today';

const lineage: Lineage = {
  id: 'station',
  name: 'The Station',
  kind: 'transport',
  role: 'Where the railway meets the town, high on the viaduct: from a Tudor booking office and a timber stair to a glass lift tower.',
  plotSize: [42, 24],
  stages: [
    { from: 1848, builtUntil: 1865, def: viaductStation },
    { from: 1885, builtUntil: 1910, def: victorianStation },
    { from: 1971, builtUntil: 1985, def: payTrainHalt },
    { from: 2012, def: stationToday },
  ],
};

export default lineage;
