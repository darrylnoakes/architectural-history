import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { smithsYard } from './01-smiths-yard';
import { sculptorsYard } from './02-sculptors-yard';
import { limeAndStoneYard } from './03-lime-and-stone-yard';
import { indigoVats } from './04-indigo-vats';
import { ginMill } from './05-gin-mill';
import { industrialEstate } from './06-industrial-estate';
import { refinery } from './07-refinery';

const lineage: Lineage = {
  id: 'works',
  name: 'Workshop and Mill',
  kind: 'work',
  role: 'What the town makes: iron and pots, images in red spotted stone for half of northern India, lime, indigo, baled cotton, brass taps and, since 1982, petrol.',
  plotSize: [38, 34],
  stages: [
    { from: -550, end: renewedBy(100), def: smithsYard },
    {
      from: 60,
      builtUntil: 550,
      end: {
        year: 700,
        fate: 'cleared',
        note: 'The great days of the Mathura workshops were over by the end of the sixth century: fewer monasteries were ordering, and other towns had carvers of their own. The last blocks are carted off for walls and thresholds, and the yard goes back to field.',
      },
      def: sculptorsYard,
    },
    { from: 1400, builtUntil: 1850, end: renewedBy(1890), def: limeAndStoneYard },
    // stands alone, in a village outside the town
    {
      from: 1605,
      builtUntil: 1800,
      end: {
        year: 1890,
        fate: 'ruin',
        note: 'From the later seventeenth century indigo from other countries undercut that of Bayana and the Doab, and in the nineteenth Bengal and Bihar led the trade. Planting revived in the Doab for a time, but in newer factories. These old vats crack, fill with silt and are ploughed round.',
      },
      def: indigoVats,
    },
    // stands alone, 62 x 50, its back to the railway
    { from: 1886, def: ginMill },
    // stands alone, 60 x 46, its gate to the south
    { from: 1968, def: industrialEstate },
    // stands alone at the edge of the map, 130 x 100
    { from: 1982, def: refinery },
  ],
};

export default lineage;
