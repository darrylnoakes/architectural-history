import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { mansion } from './01-mansion';
import { gardenVilla } from './02-garden-villa';
import { paintedHouse } from './03-painted-house';
import { merchantHouse } from './04-merchant-house';
import { sheikhHouse } from './05-sheikh-house';
import { palace } from './06-palace';

const lineage: Lineage = {
  id: 'villa',
  kind: 'elite',
  name: 'Great House',
  role: 'The house of a rich family with many servants. Until the last one it turns inward to a garden or a court, and its best room is open to the cool north wind.',
  plotSize: [30, 40],
  ground: P.desertSand,
  stages: [
    { from: -1850, builtUntil: -1650, end: renewedBy(-1340), def: mansion },
    {
      from: -1340, builtUntil: -1100, def: gardenVilla,
      end: {
        year: -1050, fate: 'cleared',
        note: 'By about 1050 BC the kings had lost control of the south, which the high priests of Amun ruled from Thebes. Towns drew in behind walls, and the well-off built tall narrow houses instead of spreading over a garden. The villa’s bricks went back to the fields as soil, and the walled plot was sown like the land round it.',
      },
    },
    {
      from: 320, builtUntil: 550, def: paintedHouse,
      end: {
        year: 700, fate: 'ruin',
        note: 'After the conquest of 639 to 642 the town councils and the great Greek-speaking households faded away over two or three generations, and the town shrank. The house was left empty about 700 (the year is a convention). Its rooms filled with sand and rubbish, and later the ground served as stable yards.',
      },
    },
    {
      from: 1320, builtUntil: 1370, def: merchantHouse,
      end: {
        year: 1400, fate: 'ruin',
        note: 'Plague came up the river in 1348 and returned again and again. In the later fourteenth century the spice trade moved from the road through Qus to ports further north. The house stood empty by about 1400 (the year is a convention), and its stone was carried off for other buildings.',
      },
    },
    { from: 1740, builtUntil: 1860, def: sheikhHouse },
    { from: 1908, builtUntil: 1925, def: palace },
  ],
};

export default lineage;
