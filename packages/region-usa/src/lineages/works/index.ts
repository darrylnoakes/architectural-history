import type { Lineage } from '@ah/kit';
import { dispossession, renewedBy } from '../../ends';
import { fishWeir } from './01-fish-weir';
import { gristMill } from './02-grist-mill';
import { waterworks } from './03-waterworks';
import { ironFurnace } from './04-iron-furnace';
import { silkMill } from './05-silk-mill';
import { blastFurnaces } from './06-blast-furnaces';
import { daylightFactory } from './07-daylight-factory';
import { steelStacks } from './08-steel-stacks';
import { fulfilmentCenter } from './09-fulfilment-center';

const lineage: Lineage = {
  id: 'works',
  name: 'The Works',
  kind: 'work',
  role: 'What the town makes, and what makes the town: fish, flour, iron, silk and steel, and at last parcels.',
  plotSize: [40, 26],
  river: [-29, -13],
  stages: [
    { from: 1000, end: dispossession, def: fishWeir },
    { from: 1743, end: renewedBy(1765), def: gristMill },
    { from: 1762, def: waterworks },
    {
      from: 1840,
      builtUntil: 1875,
      end: {
        year: 1921,
        fate: 'ruin',
        note:
          'By the 1890s the coke-fired steel works, with far bigger furnaces, could undersell the old anthracite stacks, and one by one they were blown out. ' +
          'Lock Ridge, at Alburtis, reputedly the last anthracite furnace at work in the country, made its last iron in 1921; its stone furnace base and casting house still stand in a park.',
      },
      def: ironFurnace,
    },
    { from: 1886, builtUntil: 1925, def: silkMill },
    { from: 1907, builtUntil: 1955, def: blastFurnaces },
    { from: 1917, builtUntil: 1930, def: daylightFactory },
    { from: 2011, def: steelStacks },
    { from: 2016, def: fulfilmentCenter },
  ],
};

export default lineage;
