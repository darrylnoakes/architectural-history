import { P, type Lineage } from '@ah/kit';
import { conquest641 } from '../../ends';
import { royalEnclosure } from './01-royal-enclosure';
import { desertStation } from './02-desert-station';
import { legionFort } from './03-legion-fort';
import { citadel } from './04-citadel';
import { redoubt } from './05-redoubt';
import { barracks } from './06-barracks';

const lineage: Lineage = {
  id: 'fort',
  kind: 'castle',
  name: 'Fort and Barracks',
  role: 'Where the state keeps its soldiers, nearly always outsiders: a king’s enclosure, a desert road station, a Roman fort, an emir’s citadel, a French redoubt, the Pasha’s barracks.',
  plotSize: [64, 60],
  ground: P.desertSand,
  stages: [
    {
      from: -2700,
      builtUntil: -2650,
      def: royalEnclosure,
      end: {
        year: -2600,
        fate: 'ruin',
        note: 'The enclosure served one king and was not kept up after him. By about 2600 BC the kings were building pyramids of stone near Memphis. The wall is so thick that it stands for ages, a brick shell with sand drifting in at the gate.',
      },
    },
    {
      from: 100,
      builtUntil: 200,
      def: desertStation,
      end: {
        year: 260,
        fate: 'ruin',
        note: 'Most of the stations on the road to Myos Hormos were empty by the middle of the third century, as trade on this road shrank and the empire was short of men and money. The well fills with sand; the letters stay in the rubbish heap. The year is a convention.',
      },
    },
    { from: 295, def: legionFort, end: conquest641 },
    {
      from: 1290,
      builtUntil: 1350,
      def: citadel,
      end: {
        year: 1420,
        fate: 'ruin',
        note: 'After the plagues of the later fourteenth century and a famine in the first years of the fifteenth, Qus lost its trade and many of its people. Power in the south passed to governors further north and to the chiefs of the Hawwara. Nothing records what became of the citadel: the year is a convention.',
      },
    },
    {
      from: 1799,
      builtUntil: 1800,
      def: redoubt,
      end: {
        year: 1802,
        fate: 'cleared',
        note: 'The French gave up most of Upper Egypt in 1800 and left the country in 1801. Earth banks are soon dug away for bricks and fields, and a flood or two does the rest.',
      },
    },
    { from: 1826, def: barracks },
  ],
};

export default lineage;
