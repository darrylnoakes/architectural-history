import type { Lineage } from '@ah/kit';
import { durrani1757, renewedBy } from '../../ends';
import { grandeesHouse } from './01-grandees-house';
import { chiefsHouse } from './02-chiefs-house';
import { dalanHouse } from './03-dalan-house';
import { mughalHaveli } from './04-mughal-haveli';
import { jatHaveli } from './05-jat-haveli';
import { sethHaveli } from './06-seth-haveli';

const lineage: Lineage = {
  id: 'haveli',
  name: 'Mansion and Garden',
  kind: 'elite',
  role: 'The greatest household of the old town, always built round its courts: brick mansions known from excavation and carved reliefs, a Mughal noble’s house and garden, and the banker’s haveli with its front of pierced stone.',
  plotSize: [36, 48],
  stages: [
    {
      from: 120, builtUntil: 350, def: grandeesHouse,
      end: { year: 600, fate: 'ruin', note: 'Between about 350 and 600 the town seems to have shrunk, as trade and royal patronage moved elsewhere. Excavated quarters of brick houses were left empty in these centuries, fell in and were dug over for their bricks. Xuanzang, who came about 635, still found a living town here with some twenty monasteries.' },
    },
    { from: 960, end: renewedBy(1430), def: chiefsHouse },
    { from: 1390, end: renewedBy(1610), def: dalanHouse },
    { from: 1600, builtUntil: 1700, end: durrani1757, def: mughalHaveli },
    { from: 1765, builtUntil: 1803, end: renewedBy(1850), def: jatHaveli },
    { from: 1845, def: sethHaveli },
  ],
};
export default lineage;
