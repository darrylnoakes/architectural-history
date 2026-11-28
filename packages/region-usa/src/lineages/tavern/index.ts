import type { Lineage } from '@ah/kit';
import { colonialTavern } from './01-colonial-tavern';
import { turnpikeInn } from './02-turnpike-inn';
import { railroadHotel } from './03-railroad-hotel';
import { cornerSaloon } from './04-corner-saloon';
import { diner } from './05-diner';
import { brewpub } from './08-brewpub';

const lineage: Lineage = {
  id: 'tavern',
  name: 'The Tavern',
  kind: 'hospitality',
  role: 'Food, drink and a bed for the traveller, by stagecoach, by train and by car.',
  plotSize: [24, 24],
  stages: [
    { from: 1758, builtUntil: 1800, def: colonialTavern },
    { from: 1815, builtUntil: 1850, def: turnpikeInn },
    { from: 1873, builtUntil: 1895, def: railroadHotel },
    { from: 1895, builtUntil: 1916, def: cornerSaloon },
    { from: 1941, builtUntil: 1965, def: diner },
    { from: 2013, def: brewpub },
  ],
};

export default lineage;
