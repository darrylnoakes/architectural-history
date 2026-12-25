import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { pitHouse } from './01-pit-house';
import { postHouse } from './02-post-house';
import { scrollHouse } from './03-scroll-house';
import { boardMachiya } from './04-board-machiya';

const lineage: Lineage = {
  id: 'home',
  name: 'Town House',
  kind: 'home',
  role: 'One ordinary household, farmers at first and then townspeople: from a house sunk in the ground to the deep, narrow machiya on the street, and a small detached house on a former paddy.',
  plotSize: [8, 28],
  stages: [
    { from: -300, end: renewedBy(780), def: pitHouse },
    { from: 750, end: renewedBy(1230), def: postHouse },
    { from: 1180, end: renewedBy(1560), def: scrollHouse },
    { from: 1530, builtUntil: 1600, end: renewedBy(1650), def: boardMachiya },
  ],
};

export default lineage;
