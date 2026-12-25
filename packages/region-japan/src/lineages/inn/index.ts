import type { Lineage } from '@ah/kit';
import { postStation } from './01-post-station';

const lineage: Lineage = {
  id: 'inn',
  name: 'Inn, Tea-house and Hotel',
  kind: 'hospitality',
  role: 'A bed and a meal on the great road between Kyoto and the east: post station, the inn of lords and the inn of everyone else, then hotels for the railway and the lake.',
  plotSize: [24, 30],
  stages: [
    { from: 720, end: { year: 1000, fate: 'cleared' }, def: postStation },
  ],
};

export default lineage;
