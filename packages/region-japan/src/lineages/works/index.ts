import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { bronzeYard } from './01-bronze-yard';
import { kilnAndFurnace } from './02-kiln-and-furnace';
import { gunsmith } from './03-gunsmith';
import { brewery } from './04-brewery';
import { brickMill } from './05-brick-mill';
import { rayonWorks } from './06-rayon-works';

const lineage: Lineage = {
  id: 'works',
  name: 'Workshop and Mill',
  kind: 'work',
  role: 'Where the town makes things: bronze bells, iron and stoneware, guns, sake, then cotton in a brick mill, rayon, and refrigerators in a factory among the paddies.',
  plotSize: [40, 28],
  stages: [
    { from: 50, end: { year: 220, fate: 'cleared', note: 'x' }, def: bronzeYard },
    { from: 700, end: { year: 850, fate: 'cleared', note: 'x' }, def: kilnAndFurnace },
    { from: 1560, builtUntil: 1720, end: renewedBy(1870), def: gunsmith },
    { from: 1740, builtUntil: 1890, def: brewery },
    { from: 1896, builtUntil: 1920, def: brickMill },
    { from: 1927, builtUntil: 1938, end: { year: 1995, fate: 'cleared', note: 'x' }, def: rayonWorks },
  ],
};

export default lineage;
