import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { bronzeYard } from './01-bronze-yard';
import { kilnAndFurnace } from './02-kiln-and-furnace';

const lineage: Lineage = {
  id: 'works',
  name: 'Workshop and Mill',
  kind: 'work',
  role: 'Where the town makes things: bronze bells, iron and stoneware, guns, sake, then cotton in a brick mill, rayon, and refrigerators in a factory among the paddies.',
  plotSize: [40, 28],
  stages: [
    { from: 50, end: { year: 220, fate: 'cleared', note: 'x' }, def: bronzeYard },
    { from: 700, end: { year: 850, fate: 'cleared', note: 'x' }, def: kilnAndFurnace },
  ],
};
void renewedBy;

export default lineage;
