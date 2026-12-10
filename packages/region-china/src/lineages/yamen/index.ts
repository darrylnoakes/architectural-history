import type { Lineage } from '@ah/kit';
import { jinSack, renewedBy } from '../../ends';
import { wuHall } from './01-wu-hall';
import { commanderyOffice } from './02-commandery-office';
import { innerCityGate } from './03-inner-city-gate';
import { songYamen } from './04-song-yamen';
import { mingYamen } from './05-ming-yamen';
import { taipingPalace } from './06-taiping-palace';
import { revivalOffice } from './07-revival-office';
import { peoplesCommittee } from './08-peoples-committee';
import { civicCentre } from './09-civic-centre';

const lineage: Lineage = {
  id: 'yamen',
  name: 'Yamen',
  kind: 'power',
  role: 'Where the state governs the town from, always facing south on its axis: a Wu king’s hall, the commandery and the Song prefecture in the inner city, the Ming county yamen, a Taiping prince’s palace, and the offices of the Republic and the People’s Republic.',
  plotSize: [44, 60],
  stages: [
    { from: -514, end: renewedBy(-200), def: wuHall },
    { from: -221, end: renewedBy(600), def: commanderyOffice },
    { from: 620, end: jinSack, def: innerCityGate },
    {
      from: 1135,
      end: {
        year: 1367,
        fate: 'ruin',
        note:
          'From 1356 the rebel Zhang Shicheng ruled from the prefecture as his palace. In 1367, after a siege of about ten months, Zhu Yuanzhang’s army took the city; Zhang’s wife is recorded as having burnt herself and his household in the palace rather than be captured, and the buildings were left in ruins. ' +
          'When the Ming prefect rebuilt the office on the old site a few years later, the emperor took it for disloyalty, and the prefect, Wei Guan, was executed in 1374.',
      },
      def: songYamen,
    },
    { from: 1370, def: mingYamen },
    { from: 1860, builtUntil: 1863, def: taipingPalace },
    { from: 1930, builtUntil: 1937, def: revivalOffice },
    { from: 1955, builtUntil: 1957, def: peoplesCommittee },
    { from: 2008, builtUntil: 2010, def: civicCentre },
  ],
};

export default lineage;
