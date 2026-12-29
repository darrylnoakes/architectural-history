import type { Lineage } from '@ah/kit';
import { assyria733, canaan1550, earlyBronze2500, renewedBy } from '../../ends';
import { firstWall } from './01-first-wall';
import { rampartGate } from './02-rampart-gate';
import { sixChamberGate } from './03-six-chamber-gate';
import { fourChamberGate } from './04-four-chamber-gate';
import { hasmoneanGate } from './05-hasmonean-gate';
import { dugGate } from './06-dug-gate';

const lineage: Lineage = {
  id: 'gate',
  kind: 'defence',
  name: 'Town Wall and Gate',
  role: 'The defences of the town on the mound and the one way in through them, from a wall of field stone to the ruin that archaeologists dug out.',
  plotSize: [40, 30],
  stages: [
    { from: -2900, end: earlyBronze2500, def: firstWall },
    { from: -1650, end: canaan1550, def: rampartGate },
    { from: -960, end: renewedBy(-920), def: sixChamberGate },
    { from: -920, end: assyria733, def: fourChamberGate },
    {
      from: -145,
      end: {
        year: -50,
        fate: 'ruin',
        note: 'In the first century BC the people left the mound for the crossroads on the plain, where the roads, the market and the water were. No siege is recorded. The empty wall was robbed for its stone, and vines and threshing floors spread over it. The year is a convention.',
      },
      def: hasmoneanGate,
    },
    { from: 1970, def: dugGate },
  ],
};

export default lineage;
