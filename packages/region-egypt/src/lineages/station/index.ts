import { P, type Lineage } from '@ah/kit';
import { aydhab1370, renewedBy } from '../../ends';
import { donkeyYard } from './01-donkey-yard';
import { camelYard } from './02-camel-yard';
import { pilgrimYard } from './03-pilgrim-yard';
import { railwayStation } from './04-railway-station';
import { taxiRank } from './05-taxi-rank';
import { microbusYard } from './06-microbus-yard';

const lineage: Lineage = {
  id: 'station',
  kind: 'transport',
  name: 'Caravan Yard and Station',
  role: 'Everything that leaves by land: donkeys for the quarries, camels for the Red Sea, then the railway, the shared taxi and the tuk-tuk.',
  plotSize: [40, 34],
  ground: P.desertSand,
  stages: [
    { from: -1950, end: renewedBy(90), def: donkeyYard },
    { from: 90, builtUntil: 300, end: { year: 700, fate: 'ruin' }, def: camelYard },
    { from: 1200, builtUntil: 1300, end: aydhab1370, def: pilgrimYard },
    // stands alone on 54 x 30, with its own track behind it; it is still in use, so it has no end
    { from: 1897, builtUntil: 1930, def: railwayStation },
    // these two stand alone on one plot of 44 x 36: the second keeps the canopy of the first
    { from: 1965, builtUntil: 1990, end: renewedBy(1998), def: taxiRank },
    { from: 1998, def: microbusYard },
  ],
};

export default lineage;
