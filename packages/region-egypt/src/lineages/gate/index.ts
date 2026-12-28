import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { palisadeGate } from './01-palisade-gate';
import { bastionGate } from './02-bastion-gate';
import { romanGate } from './03-roman-gate';
import { bab } from './04-bab';
import { laneGate } from './05-lane-gate';
import { policePost } from './06-police-post';

const lineage: Lineage = {
  id: 'gate',
  kind: 'defence',
  name: 'Town Wall, Gate and Guard',
  role: 'The town’s edge and the people who watch it, from a fence of thorns and a bastioned mud wall to the police post by the railway.',
  plotSize: [28, 24],
  ground: P.desertSand,
  stages: [
    { from: -3300, end: renewedBy(-2650), def: palisadeGate },
    {
      from: -2650,
      end: {
        year: -2050,
        fate: 'ruin',
        note: 'After the country was reunited, about 2050 BC, the walls of many provincial towns were probably no longer kept up. The logs and doors went first, houses spread over the line, and wind and rain rounded the brick into a long mound. The year is a convention.',
      },
      def: bastionGate,
    },
    {
      from: 300,
      end: {
        year: 750,
        fate: 'ruin',
        note: 'After the Arab conquest the town shrank on its mound and its trade moved elsewhere. Nobody mended the gate, and its fired brick and sandstone were carried off for other buildings. The year is a convention: no source dates the end of such a gate here.',
      },
      def: romanGate,
    },
    {
      from: 1100,
      builtUntil: 1200,
      end: {
        year: 1500,
        fate: 'ruin',
        note: 'Plague from 1348 onward and the loss of the Red Sea trade left much of the town empty by the early 1400s. By about 1500, a convention, the wall no longer enclosed a living city, and people took its brick for their own houses.',
      },
      def: bab,
    },
    { from: 1650, builtUntil: 1880, def: laneGate },
    { from: 1896, def: policePost },
  ],
};

export default lineage;
