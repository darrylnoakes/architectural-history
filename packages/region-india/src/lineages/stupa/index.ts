import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { brickMound } from './01-brick-mound';
import { railedStupa } from './02-railed-stupa';
import { kushanMonastery } from './03-kushan-monastery';
import { guptaMonastery } from './04-gupta-monastery';
import { grassMound } from './05-grass-mound';
import { vaishnavaHermitage } from './06-vaishnava-hermitage';
import { widowsAshram } from './07-widows-ashram';
import { worldAshram } from './08-world-ashram';

/*
 * The first five stages are one place (shared.ts): a stupa encased twice, the monastery behind it,
 * and the mound they leave. That plot keeps `grass-mound`. The last three are different buildings,
 * each on a plot of its own size (30 x 36, 34 x 40, 56 x 64).
 */
const lineage: Lineage = {
  id: 'stupa',
  name: 'Stupa, Monastery and Ashram',
  kind: 'monastery',
  role: 'Religious communities and what they built: a mound over relics that grows for four centuries, the monastery beside it, their ruin, and from the sixteenth century the ashrams of Krishna’s followers.',
  plotSize: [60, 72],
  stages: [
    { from: -240, def: brickMound, end: renewedBy(-80) },
    { from: -100, def: railedStupa, end: renewedBy(140) },
    { from: 130, builtUntil: 300, def: kushanMonastery, end: renewedBy(470) },
    {
      from: 440,
      builtUntil: 550,
      def: guptaMonastery,
      end: {
        year: 850,
        fate: 'ruin',
        note:
          'No attack on the monasteries is recorded. Buddhist sculpture made here after about 600 is rare, gifts of land went to the temples of the gods, and the monks grew fewer. By about 850 the last cells stand empty and people have begun to carry away the bricks.',
      },
    },
    { from: 1030, def: grassMound },
    { from: 1560, def: vaishnavaHermitage },
    { from: 1916, def: widowsAshram },
    { from: 1975, def: worldAshram },
  ],
};

export default lineage;
