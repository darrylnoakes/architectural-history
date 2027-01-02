import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { naqadaHut } from './01-naqada-hut';
import { brickHouse } from './02-brick-house';
import { columnHouse } from './03-column-house';
import { towerHouse } from './04-tower-house';
import { romanHouse } from './05-roman-house';
import { portHouse } from './06-port-house';
import { saidiHouse } from './07-saidi-house';
import { frameHouse } from './08-frame-house';

const lineage: Lineage = {
  id: 'home',
  kind: 'home',
  name: 'Town House',
  role: 'What an ordinary family lives in on the town’s mound: a reed hut, rooms of mud brick round a yard, a tower of three floors, and at last a concrete frame that grows a storey at a time.',
  plotSize: [9, 16],
  ground: P.desertSand,
  stages: [
    { from: -3500, end: renewedBy(-2900), def: naqadaHut },
    { from: -2900, end: renewedBy(-1400, 170), def: brickHouse },
    { from: -1400, end: renewedBy(-600, 170), def: columnHouse },
    { from: -600, end: renewedBy(100, 190), def: towerHouse },
    { from: 100, builtUntil: 900, end: renewedBy(1250, 92), def: romanHouse },
    { from: 1250, builtUntil: 1400, end: renewedBy(1700, 190), def: portHouse },
    { from: 1700, builtUntil: 1955, def: saidiHouse },
    { from: 1965, def: frameHouse },
  ],
};

export default lineage;
