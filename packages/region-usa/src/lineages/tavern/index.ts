import type { Lineage } from '@ah/kit';
import { colonialTavern } from './01-colonial-tavern';
import { turnpikeInn } from './02-turnpike-inn';
import { railroadHotel } from './03-railroad-hotel';
import { cornerSaloon } from './04-corner-saloon';
import { diner } from './05-diner';
import { motel } from './06-motel';
import { hamburgerStand } from './07-hamburger-stand';
import { brewpub } from './08-brewpub';

const lineage: Lineage = {
  id: 'tavern',
  name: 'The Tavern',
  kind: 'hospitality',
  role: 'Food, drink and a bed for the traveller: a stone inn on the King’s road, a turnpike wagon stand, a hotel by the depot, a corner saloon that becomes a brewpub, and out on the highway strip a diner, a motel and a hamburger stand.',
  plotSize: [24, 24],
  stages: [
    { from: 1758, builtUntil: 1800, def: colonialTavern },
    { from: 1815, builtUntil: 1850, def: turnpikeInn },
    { from: 1873, builtUntil: 1895, def: railroadHotel },
    { from: 1895, builtUntil: 1916, def: cornerSaloon },
    { from: 1941, builtUntil: 1965, def: diner },
    { from: 1956, builtUntil: 1972, def: motel },
    {
      from: 1962,
      builtUntil: 1968,
      end: {
        year: 1984,
        fate: 'cleared',
        note: 'From the late 1960s the chain moved to brick restaurants with dining rooms under a mansard roof, and nearly every red-and-white stand was rebuilt or pulled down; this one went in the early 1980s.',
      },
      def: hamburgerStand,
    },
    { from: 2013, def: brewpub },
  ],
};

export default lineage;
