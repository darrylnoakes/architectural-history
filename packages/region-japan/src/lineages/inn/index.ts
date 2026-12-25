import type { Lineage } from '@ah/kit';
import { postStation } from './01-post-station';
import { honjin } from './02-honjin';
import { hatago } from './03-hatago';
import { teaHouse } from './04-tea-house';
import { stationRyokan } from './05-station-ryokan';
import { lakeHotel } from './06-lake-hotel';
import { resortTower } from './07-resort-tower';

const lineage: Lineage = {
  id: 'inn',
  name: 'Inn, Tea-house and Hotel',
  kind: 'hospitality',
  role: 'A bed and a meal on the great road between Kyoto and the east: post station, the inn of lords and the inn of everyone else, then hotels for the railway and the lake.',
  plotSize: [24, 30],
  stages: [
    // the state road and its stations decline from the tenth century; nothing follows on this plot before 1635
    { from: 720, end: { year: 1000, fate: 'cleared' }, def: postStation },
    // stands alone, 28 x 56, its short side on the highway
    { from: 1635, def: honjin },
    { from: 1700, builtUntil: 1870, def: hatago },
    // needs water along its back (-Z) edge: a shore or moat plot
    { from: 1790, def: teaHouse },
    { from: 1890, builtUntil: 1930, end: { year: 1996, fate: 'cleared' }, def: stationRyokan },
    // stands alone, 66 x 38: drive on +Z, the lake along -Z
    { from: 1934, def: lakeHotel },
    // stands alone, 62 x 46: approach on +Z, the lake along -Z
    { from: 1989, def: resortTower },
  ],
};

export default lineage;
