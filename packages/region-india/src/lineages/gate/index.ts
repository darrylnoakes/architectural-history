import type { Lineage } from '@ah/kit';
import { mudRampart } from './01-mud-rampart';
import { sultanateGate } from './02-sultanate-gate';
import { mughalGate } from './03-mughal-gate';
import { civicGate } from './04-civic-gate';
import { kotwali } from './05-kotwali';
import { policeStation } from './06-police-station';
import { renewedBy } from '../../ends';

const lineage: Lineage = {
  id: 'gate',
  name: 'Rampart, Gate and Police Post',
  kind: 'defence',
  role: 'What kept the town safe, and marked where it ended: a mud rampart with a timber gate, the gates of Sultans and Mughals, a civic arch put up when no wall was left, and the police station.',
  plotSize: [36, 28],
  stages: [
    {
      from: -300,
      end: {
        year: 400,
        fate: 'ruin',
        note: 'After the Kushan centuries the rampart was no longer kept up, though no excavation has fixed the year: about 400 is a convention. The timber went, the rains cut the bank into hillocks, and people dug it for earth. Long stretches still stood high in the 1880s, and parts stand today.',
      },
      def: mudRampart,
    },
    { from: 1290, builtUntil: 1500, end: renewedBy(1650), def: sultanateGate },
    {
      from: 1620,
      builtUntil: 1700,
      end: {
        year: 1868,
        fate: 'cleared',
        note: 'The old gate was pulled down in the 1860s to widen the street, with its fallen stone going into road and drains. This is the story of the model town: what became of the gates of Mathura is not recorded, only that nothing but their names was left by the 1880s.',
      },
      def: mughalGate,
    },
    { from: 1875, def: civicGate },
    { from: 1905, builtUntil: 1945, def: kotwali },
    { from: 1964, def: policeStation },
  ],
};

export default lineage;
