import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { dancePlatform } from './01-dance-platform';
import { nohStage } from './02-noh-stage';

const lineage: Lineage = {
  id: 'theatre',
  name: 'Stage, Playhouse and Cinema',
  kind: 'culture',
  role: 'Performance for the gods, the lord and the paying public: a dance platform, a Noh stage, a festival float in its store, a kabuki playhouse, a cinema, a pachinko parlour and a culture hall.',
  plotSize: [30, 30],
  stages: [
    { from: 1350, def: dancePlatform, end: renewedBy(1620) },
    { from: 1610, def: nohStage },
  ],
};

export default lineage;
