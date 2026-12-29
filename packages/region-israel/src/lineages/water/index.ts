import { P, mix, type Lineage } from '@ah/kit';
import { springPool } from './01-spring-pool';
import { waterTunnel } from './02-water-tunnel';
import { streetFountain } from './03-street-fountain';
import { archedCistern } from './04-arched-cistern';
import { groveWell } from './05-grove-well';
import { colonyTower } from './06-colony-tower';
import { pumpingStation } from './07-pumping-station';

const lineage: Lineage = {
  id: 'water',
  kind: 'work',
  name: 'Spring, Cistern and Water Tower',
  role: 'How a town without a river has found, carried and stored its water.',
  plotSize: [28, 36],
  ground: mix(P.winterGrass, P.summerGrass, 0.45),
  stages: [
    { from: -3300, builtUntil: 1900, def: springPool },
    { from: -1600, builtUntil: -1500, def: waterTunnel },
    {
      from: 130,
      builtUntil: 400,
      end: {
        year: 660,
        fate: 'ruin',
        note: 'Aqueducts need a town council to clean and mend them. In the sixth and seventh centuries the councils faded, channels filled with lime and silt, and people went back to wells and to the cisterns under their yards. No event is recorded and the year is a convention.',
      },
      def: streetFountain,
    },
    // stands alone, 30 x 30
    { from: 789, builtUntil: 800, def: archedCistern },
    // stands alone, 34 x 34
    { from: 1882, builtUntil: 1935, def: groveWell },
    // stands alone, 20 x 20
    { from: 1925, builtUntil: 1950, def: colonyTower },
    // stands alone, 50 x 40
    { from: 1964, def: pumpingStation },
  ],
};

export default lineage;
