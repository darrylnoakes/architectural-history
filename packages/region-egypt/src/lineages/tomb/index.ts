import { P, type Lineage } from '@ah/kit';
import { oldKingdom2160, renewedBy } from '../../ends';
import { pitGraves } from './01-pit-graves';
import { nichedMastaba } from './02-niched-mastaba';
import { falseDoorMastaba } from './03-false-door-mastaba';
import { rockTomb } from './04-rock-tomb';
import { pyramidChapel } from './05-pyramid-chapel';
import { domedChapels } from './06-domed-chapels';
import { domedTombs } from './07-domed-tombs';
import { digHouse } from './08-dig-house';

/*
 * `niched-mastaba` (62 x 36), `rock-tomb` (26 x 36) and `dig-house` (36 x 34) stand alone on plots of
 * their own; the others share cemetery plots, each age digging into the ruin of the last.
 */
const lineage: Lineage = {
  id: 'tomb',
  kind: 'culture',
  name: 'Tomb and Cemetery',
  role: 'The town of the dead on the desert edge, where every age digs beside the last: pits, niched brick, rock-cut porches, small pyramids, Christian chapels and Muslim domes, and last the archaeologists.',
  plotSize: [34, 36],
  ground: P.desertSand,
  stages: [
    { from: -3400, builtUntil: -3000, def: pitGraves, end: renewedBy(-2300) },
    {
      from: -3050,
      builtUntil: -2900,
      def: nichedMastaba,
      end: {
        year: -2700,
        fate: 'ruin',
        note:
          'The tomb was robbed in ancient times, as most great tombs of the first dynasties were. Nobody kept up the plaster, the roof fell in and the brick wore down to a low mound. ' +
          'It was opened by Jacques de Morgan in 1896 to 1897, and little of it has been left to see since.',
      },
    },
    { from: -2300, builtUntil: -2180, def: falseDoorMastaba, end: oldKingdom2160 },
    { from: -1950, builtUntil: -1850, def: rockTomb },
    {
      from: -1250,
      builtUntil: -1070,
      def: pyramidChapel,
      end: {
        year: -1000,
        fate: 'ruin',
        note:
          'Court records on papyrus from Thebes, from about 1110 BC on, tell of gangs who broke into tombs for gold and copper, and of officials accused of looking away. By 1000 BC new chapels were rarely built. ' +
          'For the next fourteen centuries most people here were buried in older tombs, cleared out and used again.',
      },
    },
    {
      from: 420,
      builtUntil: 700,
      def: domedChapels,
      end: {
        year: 800,
        fate: 'ruin',
        note:
          'By about 800 no new chapels were built over graves here. Christians went on burying their dead near the churches and monasteries, more simply, and unplastered domes do not last long. ' +
          'In the valley almost all such chapels are gone; those at Kharga survive because the oasis is dry and nobody needed the ground.',
      },
    },
    { from: 1090, builtUntil: 1200, def: domedTombs },
    { from: 1894, builtUntil: 1935, def: digHouse },
  ],
};

export default lineage;
