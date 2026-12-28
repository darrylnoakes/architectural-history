import type { Lineage } from '@ah/kit';

const lineage: Lineage = {
  id: 'bridge',
  kind: 'crossing',
  name: 'Ford and Bridge',
  role: 'Where the road between Egypt and Damascus crosses the wadi, dry for most of the year and a torrent for a few days.',
  plotSize: [18, 44],
  // the wadi crosses the plot; the town's side is at +Z
  river: [-6, 6],
  stages: [],
};

export default lineage;
