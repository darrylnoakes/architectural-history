import { P, type Lineage } from '@ah/kit';
import { aydhab1370 } from '../../ends';
import { wellShrine } from './01-well-shrine';
import { funduq } from './02-funduq';
import { consulHouse } from './03-consul-house';
import { grandHotel } from './04-grand-hotel';
import { slabHotel } from './05-slab-hotel';
import { domeHotel } from './06-dome-hotel';

const lineage: Lineage = {
  id: 'inn',
  kind: 'hospitality',
  name: 'Rest House, Khan and Hotel',
  role: 'A roof for strangers: quarrymen at a desert well, pilgrims for Mecca, merchants with pepper, and since the 1840s visitors who come for the temples.',
  plotSize: [34, 44],
  ground: P.desertSand,
  stages: [
    { from: -1285, def: wellShrine },
    { from: 1270, builtUntil: 1350, end: aydhab1370, def: funduq },
    { from: 1840, builtUntil: 1880, end: { year: 1905, fate: 'cleared' }, def: consulHouse },
    { from: 1898, def: grandHotel },
    { from: 1974, def: slabHotel },
    { from: 2006, def: domeHotel },
  ],
};

export default lineage;
