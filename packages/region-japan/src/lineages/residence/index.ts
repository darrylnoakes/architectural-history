import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { chiefsHall } from './01-chiefs-hall';

const lineage: Lineage = {
  id: 'residence',
  name: 'Residence and Garden',
  kind: 'elite',
  role: 'The greatest household in the place and the three classic ways of building its house, shinden, shoin and sukiya, with the garden they look on to.',
  plotSize: [44, 50],
  stages: [
    { from: 100, end: renewedBy(480), def: chiefsHall },
  ],
};

export default lineage;
