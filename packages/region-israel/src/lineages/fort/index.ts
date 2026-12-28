import type { Lineage } from '@ah/kit';
import { babylon586 } from '../../ends';
import { casemateFort } from './01-casemate-fort';
import { crusaderKeep } from './02-crusader-keep';
import { roadFort } from './03-road-fort';
import { roadTower } from './04-road-tower';
import { policeFort } from './05-police-fort';

const lineage: Lineage = {
  id: 'fort',
  kind: 'castle',
  name: 'Fort and Police Post',
  role: 'The strong place from which each government watched the road: a border fort, a Crusader keep, an Ottoman road fort, a guard tower, a police station.',
  plotSize: [48, 48],
  // every stage watched a different road, and stands alone on its own plot: see the planner's note
  stages: [
    { from: -680, builtUntil: -600, def: casemateFort, end: babylon586 },
    // no `end`: the demolition of 1191 is a revision that builds the ruin, so that a plot can keep it to today
    { from: 1140, builtUntil: 1185, def: crusaderKeep },
    {
      from: 1573,
      builtUntil: 1580,
      def: roadFort,
      end: {
        year: 1750,
        fate: 'ruin',
        note: 'By the eighteenth century the road forts had few soldiers or none, and local sheikhs and tax farmers held the country round them. The fort at Ras al-Ayn was left to stand empty. Its walls are so thick that they still stand, without roofs. The year is a convention.',
      },
    },
    {
      from: 1860,
      builtUntil: 1861,
      def: roadTower,
      end: {
        year: 1890,
        fate: 'ruin',
        note: 'Travellers went by carriage from 1869 and by train from 1892, and the guard posts were not kept up: a guidebook of 1894 calls them abandoned. Four of the seventeen are reported to survive. The year is a convention.',
      },
    },
    { from: 1941, builtUntil: 1943, def: policeFort },
  ],
};

export default lineage;
