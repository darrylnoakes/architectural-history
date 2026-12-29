import type { Lineage } from '@ah/kit';
import { roadStation } from './01-road-station';
import { railwayStation } from './02-railway-station';
import { junction } from './03-junction';
import { busStation } from './04-bus-station';
import { fastStation } from './05-fast-station';

/*
 * Five stations that each stand on ground of their own. The types stay in use, so only the Roman road
 * station has an end; `builtUntil` says when a new one of that form was last put up. The railway
 * stations have their track along X behind the building (-Z), rail top 0.45 m above the ground.
 */
const lineage: Lineage = {
  id: 'station',
  kind: 'transport',
  name: 'Road Station, Railway and Bus Station',
  role: 'The town’s place on the roads and railways of the country.',
  plotSize: [44, 30],
  stages: [
    {
      from: 130,
      def: roadStation,
      end: {
        year: 640,
        fate: 'ruin',
        note: 'The empire that paid for the post lost the country in the 630s. Later rulers ran posts of their own, and from this time the old yard is taken to have been left to fall in.',
      },
    },
    { from: 1891, builtUntil: 1920, def: railwayStation },
    { from: 1920, builtUntil: 1948, def: junction },
    { from: 1938, builtUntil: 1965, def: busStation },
    { from: 2018, def: fastStation },
  ],
};

export default lineage;
