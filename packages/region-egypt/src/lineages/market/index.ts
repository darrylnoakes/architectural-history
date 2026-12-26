import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { riverMarket } from './01-river-market';
import { colonnade } from './02-colonnade';
import { coveredSuq } from './03-covered-suq';
import { wikala } from './04-wikala';
import { shopStreet } from './05-shop-street';
import { touristBazaar } from './06-tourist-bazaar';

const lineage: Lineage = {
  id: 'market',
  kind: 'market',
  name: 'Market and Wikala',
  role: 'Where goods change hands: mats on the river bank, a Roman colonnade, a street roofed with matting, a merchants’ warehouse round a court, a row of shops by the station, a bazaar for the temple’s visitors.',
  plotSize: [34, 40],
  ground: P.desertSand,
  stages: [
    { from: -2400, end: renewedBy(130), def: riverMarket },
    {
      from: 130,
      builtUntil: 250,
      end: {
        year: 700,
        fate: 'ruin',
        note:
          'By about 700 the street had gone out of use as a street. The town had shrunk, lanes and mud-brick houses had grown over the paving, and columns were taken for churches and mosques or burnt for lime. The date is approximate. For the next four centuries the town made do with a weekly market on open ground.',
      },
      def: colonnade,
    },
    { from: 1100, builtUntil: 1350, end: renewedBy(1760), def: coveredSuq },
    { from: 1760, builtUntil: 1850, def: wikala },
    // stands alone on 40 x 26, front to the station street
    { from: 1905, builtUntil: 1935, def: shopStreet },
    // stands alone on 40 x 36, the coach park at +Z and the temple beyond -Z
    { from: 1992, def: touristBazaar },
  ],
};

export default lineage;
