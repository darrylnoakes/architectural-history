import type { Lineage } from '@ah/kit';
import { palisadeFort } from './01-palisade-fort';
import { mountainCastle } from './02-mountain-castle';
import { castleKeep, castlePark, castleMuseum } from './04-castle-keep';

const lineage: Lineage = {
  id: 'castle',
  name: 'Castle',
  kind: 'castle',
  role: 'The stronghold on the hill by the lake: earth and palisades, then stone walls and a tower, then the keep that outlived its lords and became a park.',
  plotSize: [84, 96],
  stages: [{ from: 1340, def: palisadeFort }, { from: 1525, def: mountainCastle }, { from: 1606, def: castleKeep }, { from: 1874, def: castlePark }, { from: 1987, def: castleMuseum }],
};

export default lineage;
