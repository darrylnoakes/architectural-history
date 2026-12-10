import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { canalWharf } from './01-canal-wharf';

const lineage: Lineage = {
  id: 'station',
  name: 'Wharf and Station',
  kind: 'transport',
  role: 'How the town reaches the world: the Grand Canal wharf and granary, the Ming customs barrier, the steam-launch wharf of the treaty port, the railway of 1906, the coach station and the high-speed line.',
  plotSize: [40, 24],
  stages: [
    { from: 610, end: renewedBy(1100), def: canalWharf },
  ],
};

export default lineage;
