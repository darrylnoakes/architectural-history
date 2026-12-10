import type { Lineage } from '@ah/kit';
import { officineMeccaniche } from './01-officine-meccaniche';
import { capannone } from './02-capannone';
import { logisticsHub } from './03-logistics-hub';

const lineage: Lineage = {
  id: 'officina',
  name: 'The Factory Shed',
  kind: 'work',
  role: 'Industry that never needed the river, built where trains and then lorries could reach it: an engineering works by the station, a small firm’s concrete shed, a warehouse by the ring road.',
  plotSize: [40, 28],
  stages: [
    { from: 1898, builtUntil: 1925, def: officineMeccaniche },
    { from: 1968, builtUntil: 2000, def: capannone },
    { from: 2006, def: logisticsHub },
  ],
};

export default lineage;
