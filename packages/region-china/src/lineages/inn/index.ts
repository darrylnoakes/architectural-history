import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { hanLodge } from './01-han-lodge';
import { wineShop } from './02-wine-shop';
import { wineTower } from './03-wine-tower';
import { teahouse } from './04-teahouse';
import { hotel } from './05-hotel';
import { guesthouse } from './06-guesthouse';
import { hotelTower } from './07-hotel-tower';
import { boutiqueHotel } from './08-boutique-hotel';

const lineage: Lineage = {
  id: 'inn',
  name: 'Wine Shop, Teahouse and Hotel',
  kind: 'hospitality',
  role: 'Drink, talk and a bed: a Han lodging, the Tang wine shop under its flag, the Song wine tower, the teahouse with its storyteller, the Republican hotel, the state guesthouse and the old houses that became a hotel again.',
  plotSize: [24, 22],
  stages: [
    { from: -100, end: renewedBy(700), def: hanLodge },
    { from: 780, end: renewedBy(1100), def: wineShop },
    { from: 1140, end: renewedBy(1500), def: wineTower },
    { from: 1700, def: teahouse },
    // the hotel carries no `end`: the planner may strike a plot with `bombing1937`
    { from: 1925, def: hotel },
    { from: 1956, def: guesthouse },
    // stands alone: 36 x 36 outside the walls, front on the main road, car park on the east side
    { from: 1996, def: hotelTower },
    // old houses inside the walls, on a canal plot other than the 1925 hotel's
    { from: 2014, def: boutiqueHotel },
  ],
};

export default lineage;
