import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { ganlanHouse } from './01-ganlan-house';
import { hanHouse } from './02-han-house';
import { wardHouse } from './03-ward-house';
import { canalHouse } from './04-canal-house';
import { skywellHouse } from './05-skywell-house';
import { courtyardHouse } from './06-courtyard-house';
import { rebuiltHouse } from './07-rebuilt-house';
import { walkUp } from './08-walk-up';
import { tower } from './09-tower';

const lineage: Lineage = {
  id: 'home',
  name: 'Courtyard House',
  kind: 'home',
  role: 'One ordinary townsman’s household, from a house on piles among the paddies to the whitewashed house round its skywells, shared by many families after 1949, and a flat in a tower.',
  plotSize: [14, 32],
  stages: [
    { from: -600, end: renewedBy(-100), def: ganlanHouse },
    { from: -150, end: renewedBy(650, 110), def: hanHouse },
    { from: 700, end: renewedBy(1100, 130), def: wardHouse },
    { from: 1135, builtUntil: 1270, end: renewedBy(1480, 70), def: canalHouse },
    { from: 1450, def: skywellHouse },
    { from: 1742, def: courtyardHouse },
    { from: 1870, builtUntil: 1895, def: rebuiltHouse },
    { from: 1996, def: walkUp },
    { from: 2012, def: tower },
  ],
};

export default lineage;
