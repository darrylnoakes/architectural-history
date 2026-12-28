import type { Lineage } from '@ah/kit';
import { assyria733, war1948 } from '../../ends';
import { wallHouses } from './01-wall-houses';
import { fellahYard } from './02-fellah-yard';
import { colonyStreet } from './03-colony-street';
import { railwayBungalows } from './04-railway-bungalows';
import { transitCamp } from './05-transit-camp';
import { walkupEstate } from './06-walkup-estate';
import { slabEstate } from './07-slab-estate';
import { renewalTower } from './08-renewal-tower';

const lineage: Lineage = {
  id: 'quarter',
  kind: 'workers',
  name: 'Village Quarter and Housing Estate',
  role: 'Homes put up in rows by a town, a company or the state, and the quarter of those with least.',
  plotSize: [30, 30],
  stages: [
    { from: -900, end: assyria733, def: wallHouses },
    { from: 1300, builtUntil: 1935, end: war1948, def: fellahYard },
    // stands alone, 44 x 34: in the colony, its broad street along +Z
    { from: 1883, builtUntil: 1910, def: colonyStreet },
    // stands alone, 44 x 30: by the junction; its own road runs through it and out at +Z
    { from: 1941, builtUntil: 1947, def: railwayBungalows },
    // stands alone, 60 x 44: open ground north of the wadi
    {
      from: 1950,
      builtUntil: 1954,
      end: {
        year: 1960,
        fate: 'cleared',
        note: 'The last families of the camp moved to the new estates about 1960, and the huts were sold for boards and tin or broken up. Nobody had meant people to live in such camps for as long as ten years. The last in the country are usually said to have closed in 1963.',
      },
      def: transitCamp,
    },
    // stands alone, 60 x 46: the front looks south. No end: the planner clears the plot that becomes the tower
    { from: 1957, builtUntil: 1972, def: walkupEstate },
    // stands alone, 56 x 40
    { from: 1972, builtUntil: 1985, def: slabEstate },
    // stands alone, 50 x 44: on the site of an estate
    { from: 2018, def: renewalTower },
  ],
};

export default lineage;
