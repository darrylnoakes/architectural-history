import type { Lineage } from '@ah/kit';
import { georgianChapel } from './georgian-chapel';
import { longhouse } from './longhouse';
import { enclosureFarm } from './enclosure-farm';
import { modelFarm } from './model-farm';
import { modernFarm } from './modern-farm';

/** One-off buildings that appear at a point in the story and stay. */
export const chapel: Lineage = {
  id: 'chapel',
  kind: 'worship',
  name: 'The Chapel',
  role: 'The meeting house of those who would not worship in the parish church.',
  plotSize: [12, 18],
  stages: [{ from: 1790, def: georgianChapel }],
};

/**
 * A farm beyond the last houses: the rural building the town plots never had. The medieval longhouse
 * is cleared after the Black Death; the later farmstead stands alone on a plot of its own out in the
 * enclosed fields (46 by 38 m, hence the plot size), and keeps its house and barn through every change.
 */
export const farm: Lineage = {
  id: 'farm',
  kind: 'farm',
  name: 'The Farm',
  role:
    'Farming at the edge of the town: a longhouse shared by a family and its cattle, then a farmstead out in the enclosed fields, ' +
    'improved by the Victorians and mechanised after the Second World War.',
  plotSize: [46, 38],
  stages: [
    {
      from: 1150,
      builtUntil: 1300,
      end: {
        year: 1400,
        fate: 'cleared',
        note:
          'After the Black Death of 1348 to 1349 there were far fewer people to work the land. Small holdings like this were given up ' +
          'or merged into larger farms, and a house of mud and thatch, once the roof was off, slumped back into the ground within a few years.',
      },
      def: longhouse,
    },
    { from: 1790, builtUntil: 1840, def: enclosureFarm },
    { from: 1862, builtUntil: 1878, def: modelFarm },
    { from: 1968, def: modernFarm },
  ],
};
