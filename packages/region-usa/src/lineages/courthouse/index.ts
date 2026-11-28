import type { Lineage } from '@ah/kit';
import { frontierStockade } from './01-frontier-stockade';
import { colonialCourthouse } from './02-colonial-courthouse';
import { greekRevivalCourthouse } from './03-greek-revival-courthouse';
import { victorianCourthouse } from './04-victorian-courthouse';
import { cityHall } from './05-city-hall';
import { federalBuilding } from './06-federal-building';
import { civicCenter } from './07-civic-center';

const lineage: Lineage = {
  id: 'courthouse',
  name: 'The Courthouse',
  kind: 'power',
  role: 'Where the county and the city are governed from: a stockade, a courthouse on the square, a federal building, a civic plaza.',
  plotSize: [44, 44],
  stages: [
    { from: 1756, builtUntil: 1758, def: frontierStockade },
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
    { from: 1839, def: greekRevivalCourthouse },
    { from: 1871, builtUntil: 1890, def: victorianCourthouse },
    { from: 1908, builtUntil: 1920, def: cityHall },
    { from: 1934, builtUntil: 1942, def: federalBuilding },
    { from: 1967, builtUntil: 1975, def: civicCenter },
  ],
};

export default lineage;
