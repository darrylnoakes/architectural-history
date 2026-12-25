import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { ringWells } from './01-ring-wells';
import { kushanTank } from './02-kushan-tank';
import { templeKund } from './03-temple-kund';
import { stepwell } from './04-stepwell';
import { riverGhat } from './05-river-ghat';
import { cenotaphTank } from './06-cenotaph-tank';
import { waterworks } from './07-waterworks';

const lineage: Lineage = {
  id: 'tank',
  name: 'Tank, Stepwell and Ghat',
  kind: 'culture',
  role: 'Water made into architecture: ring wells, brick and stepped tanks, a stepwell, the bathing steps on the river, the great tank with a raja’s cenotaph, and the municipal water tower.',
  plotSize: [40, 40],
  stages: [
    { from: -250, end: renewedBy(90), def: ringWells },
    {
      from: 80,
      builtUntil: 300,
      end: {
        year: 600,
        fate: 'ruin',
        note: 'After the Gupta centuries the town shrank and nobody cleaned the tank. Xuanzang, about 635, still counted monasteries here, but many quarters lay empty; silt filled the basin and the bricks were carried off for other walls.',
      },
      def: kushanTank,
    },
    { from: 900, builtUntil: 1150, def: templeKund },
    { from: 1505, builtUntil: 1660, def: stepwell },
    { from: 1610, def: riverGhat },
    { from: 1768, builtUntil: 1830, def: cenotaphTank },
    { from: 1916, def: waterworks },
  ],
};

export default lineage;
