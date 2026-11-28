import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { frontierStockade } from './01-frontier-stockade';
import { colonialCourthouse } from './02-colonial-courthouse';
import { greekRevivalCourthouse } from './03-greek-revival-courthouse';
import { victorianCourthouse } from './04-victorian-courthouse';
import { cityHall } from './05-city-hall';
import { federalBuilding } from './06-federal-building';
import { civicCenter } from './07-civic-center';

/*
 * The stockade and the colonial courthouse stand in the middle of Center Square (plot
 * 'courthouse-square'), seen from all sides. The courthouse of 1839 and its enlargement of 1871 are
 * one building on Main Street (the hero plot): both stages build the temple and its portico from
 * `courthouseCore` in helpers.ts, so in the town only the wings and the clock tower grow.
 * City hall, the federal building and the civic center each stand alone on a plot of their own.
 */

const lineage: Lineage = {
  id: 'courthouse',
  name: 'The Courthouse',
  kind: 'power',
  role: 'Who governs, and from where: a stockade round the square, the county courthouse in the middle of it and its temple-fronted successor on Main Street, City Hall, the federal building and the civic plaza of urban renewal.',
  plotSize: [44, 44],
  stages: [
    // thrown up for the war and left to rot once the frontier moved west
    { from: 1756, builtUntil: 1758, end: renewedBy(1766), def: frontierStockade },
    // the square's courthouse outlived its use: pulled down once the county moved out
    {
      from: 1766,
      builtUntil: 1790,
      end: {
        year: 1862,
        fate: 'cleared',
        note:
          'The county had long since moved its courts to the new courthouse on Main Street, and in 1862 the old courthouse in the square was pulled down, over the protests of people who held that a building from whose steps the Declaration had been read should be kept. ' +
          'The middle of the square was left open, and after the Civil War the county raised a monument there to its soldiers.',
      },
      def: colonialCourthouse,
    },
    { from: 1839, builtUntil: 1855, def: greekRevivalCourthouse },
    { from: 1871, builtUntil: 1890, def: victorianCourthouse },
    { from: 1908, builtUntil: 1920, def: cityHall },
    { from: 1934, builtUntil: 1942, def: federalBuilding },
    { from: 1967, builtUntil: 1975, def: civicCenter },
  ],
};

export default lineage;
