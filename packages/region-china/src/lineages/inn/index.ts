import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { hanLodge } from './01-han-lodge';
import { wineShop } from './02-wine-shop';

const lineage: Lineage = {
  id: 'inn',
  name: 'Wine Shop, Teahouse and Hotel',
  kind: 'hospitality',
  role: 'Drink, talk and a bed: a Han lodging, the Tang wine shop under its flag, the Song wine tower, the teahouse with its storyteller, the Republican hotel, the state guesthouse and the old houses that became a hotel again.',
  plotSize: [24, 22],
  stages: [
    { from: -100, end: renewedBy(700), def: hanLodge },
    { from: 780, end: renewedBy(1100), def: wineShop },
  ],
};

export default lineage;
