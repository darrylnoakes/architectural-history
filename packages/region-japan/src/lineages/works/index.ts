import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { bronzeYard } from './01-bronze-yard';
import { kilnAndFurnace } from './02-kiln-and-furnace';
import { gunsmith } from './03-gunsmith';
import { brewery } from './04-brewery';
import { brickMill } from './05-brick-mill';
import { rayonWorks } from './06-rayon-works';
import { paddyFactory } from './07-paddy-factory';
import { cleanPlant } from './08-clean-plant';

const lineage: Lineage = {
  id: 'works',
  name: 'Workshop and Mill',
  kind: 'work',
  role: 'Where the town makes things: bronze bells, iron and stoneware, guns, sake, then cotton in a brick mill, rayon, refrigerators in a factory among the paddies, and electronic parts in a box without windows.',
  plotSize: [40, 28],
  stages: [
    {
      from: 50,
      end: {
        year: 220,
        fate: 'cleared',
        note: 'About AD 200 the making of bronze bells stopped, and the bells were buried or broken up. New chiefs were honoured with mirrors, iron swords and great mounds instead. The caster’s yard went back to grass.',
      },
      def: bronzeYard,
    },
    {
      from: 700,
      end: {
        year: 850,
        fate: 'cleared',
        note: 'With the woods round it burnt for charcoal and the state’s great building works over, the hill works was given up. Iron came more and more from the iron sands of the west of Honshu, and the kilns were left to the trees.',
      },
      def: kilnAndFurnace,
    },
    { from: 1560, builtUntil: 1700, end: renewedBy(1870), def: gunsmith },
    { from: 1740, builtUntil: 1890, def: brewery },
    // stands alone: 72 x 46, east of the railway
    { from: 1896, builtUntil: 1920, def: brickMill },
    // stands alone: 92 x 62
    {
      from: 1927,
      builtUntil: 1938,
      end: {
        year: 1995,
        fate: 'cleared',
        note: 'In the 1990s spinning moved to other parts of Asia. The halls and chimneys came down and the ground was cleaned and offered for sale.',
      },
      def: rayonWorks,
    },
    // stands alone: 92 x 62, beside the expressway
    { from: 1962, builtUntil: 1985, def: paddyFactory },
    // stands alone: 84 x 60, by the interchange
    { from: 1991, def: cleanPlant },
  ],
};

export default lineage;
