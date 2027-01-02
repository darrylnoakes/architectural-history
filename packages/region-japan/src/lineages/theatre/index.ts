import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { dancePlatform } from './01-dance-platform';
import { nohStage } from './02-noh-stage';
import { floatStore } from './03-float-store';
import { playhouse } from './04-playhouse';
import { cinema } from './05-cinema';
import { pachinko } from './06-pachinko';
import { cultureHall } from './07-culture-hall';

const lineage: Lineage = {
  id: 'theatre',
  name: 'Stage, Playhouse and Cinema',
  kind: 'culture',
  role: 'Performance for the gods, the lord and the paying public: a dance platform, a Noh stage, a festival float in its store, a kabuki playhouse, a cinema, a pachinko parlour and a culture hall.',
  plotSize: [30, 30],
  stages: [
    { from: 1350, def: dancePlatform, end: renewedBy(1620) },
    { from: 1610, def: nohStage },
    { from: 1770, def: floatStore },
    { from: 1835, def: playhouse },
    { from: 1936, def: cinema },
    {
      // stands alone: 30 x 32, its car park open to the ring road at +Z
      from: 1979,
      def: pachinko,
      end: { year: 2019, fate: 'cleared', note: 'Closed and pulled down in 2019. Pachinko had been losing players for twenty years, to phones, to an ageing clientele and to tighter rules on machines and payouts, and the small parlours went first.' },
    },
    // stands alone: 66 x 54, the square and its fountain to the road at +Z, the service yard at -Z
    { from: 1988, def: cultureHall },
  ],
};

export default lineage;
