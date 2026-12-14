import type { Lineage } from '@ah/kit';
import { earthWall } from './01-earth-wall';
import { hanGate } from './02-han-gate';
import { brickWall } from './03-brick-wall';
import { yuanGate } from './04-yuan-gate';
import { qingGate } from './05-qing-gate';
import { cutGate } from './06-cut-gate';
import { rebuiltGate } from './07-rebuilt-gate';
import { yuanRazing } from '../../ends';

const lineage: Lineage = {
  id: 'wall',
  name: 'Walls and Gates',
  kind: 'defence',
  role: 'A gate by land and a gate by water through the town wall: rammed earth, Wuyue brick, slighted by the Mongols, rebuilt with a barbican, pulled down in 1958 and, at one gate, built again.',
  plotSize: [40, 28],
  stages: [
    { from: -514, def: earthWall },
    { from: -200, def: hanGate },
    { from: 922, end: yuanRazing, def: brickWall },
    { from: 1351, def: yuanGate },
    { from: 1662, def: qingGate },
    { from: 1931, def: cutGate },
    { from: 2012, def: rebuiltGate },
  ],
};

export default lineage;
