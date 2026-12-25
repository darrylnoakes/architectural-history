import type { Lineage } from '@ah/kit';
import { renewedBy, sekigahara1600 } from '../../ends';
import { palisadeFort } from './01-palisade-fort';
import { mountainCastle } from './02-mountain-castle';
import { stoneCastle } from './03-stone-castle';
import { castleKeep } from './04-castle-keep';
import { castlePark } from './05-castle-park';
import { castleMuseum } from './06-castle-museum';

const lineage: Lineage = {
  id: 'castle',
  name: 'Castle',
  kind: 'castle',
  role: 'The stronghold on the hill by the lake: earth and palisades, then stone walls and a tower, then the keep that outlived its lords and became a park.',
  plotSize: [84, 96],
  stages: [
    { from: 1340, def: palisadeFort, end: renewedBy(1530) },
    { from: 1525, def: mountainCastle, end: renewedBy(1585) },
    // cleared, not left a ruin: its stone and timber go into the next castle
    { from: 1578, def: stoneCastle, end: { ...sekigahara1600, fate: 'cleared' } },
    // the last three are one castle, built by site.ts
    { from: 1606, def: castleKeep },
    { from: 1874, def: castlePark },
    { from: 1987, def: castleMuseum },
  ],
};

export default lineage;
