import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { haat } from './01-haat';
import { kushanShops } from './02-kushan-shops';
import { ganj } from './03-ganj';
import { chowk } from './04-chowk';
import { carvedBazaar } from './05-carved-bazaar';
import { cinema } from './06-cinema';
import { mall } from './07-mall';

const lineage: Lineage = {
  id: 'bazaar',
  name: 'Bazaar',
  kind: 'market',
  role: 'Where things are sold: a weekly market under a tree, a street of brick shops, a walled grain market, the arcaded square of the Mughals, carved shopfronts for pilgrims, a cinema and a mall.',
  plotSize: [32, 28],
  stages: [
    { from: -400, end: renewedBy(120), def: haat },
    {
      from: 100,
      builtUntil: 350,
      end: {
        year: 600,
        fate: 'ruin',
        note:
          'After the fourth century the town shrank. Brick rooms were patched with broken brick, then left, and by about 600 much of the old street had gone back to mounds and scrub. The date is approximate.',
      },
      def: kushanShops,
    },
    { from: 1310, end: renewedBy(1620), def: ganj },
    // (the sack of 1757 is given to single plots by the town plan: most squares were patched up and traded on)
    { from: 1600, builtUntil: 1780, end: renewedBy(1840), def: chowk },
    { from: 1815, builtUntil: 1910, def: carvedBazaar },
    // stands alone: 30 x 40, on the station road
    { from: 1938, builtUntil: 1960, def: cinema },
    // stands alone: 74 x 58, on the highway
    { from: 2015, def: mall },
  ],
};

export default lineage;
