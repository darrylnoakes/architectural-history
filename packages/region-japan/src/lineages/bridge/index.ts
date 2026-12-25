import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { ford } from './01-ford';
import { stateBridge } from './02-state-bridge';
import { plankBridge } from './03-plank-bridge';
import { giboshiBridge } from './04-giboshi-bridge';
import { concreteBridge } from './05-concrete-bridge';
import { girderBridge } from './06-girder-bridge';

const lineage: Lineage = {
  id: 'bridge',
  name: 'River Bridge',
  kind: 'crossing',
  role: 'Where the highway crosses the river: a ford, a state bridge on great timber footings, planks and piles, the railed bridge of the castle town, and its concrete and steel successors that keep the bronze finials.',
  plotSize: [16, 40],
  river: [-8, 8],
  stages: [
    { from: -300, end: renewedBy(700), def: ford },
    // timber over water was always being rebuilt, so none of the timber bridges can be kept
    { from: 680, end: renewedBy(1150), def: stateBridge },
    { from: 1100, end: renewedBy(1615), def: plankBridge },
    // a crossing first bridged late still gets a timber bridge until concrete arrives; the 1895 rebuilding is a revision
    { from: 1610, builtUntil: 1910, end: renewedBy(1930), def: giboshiBridge },
    { from: 1924, builtUntil: 1940, end: renewedBy(1975), def: concreteBridge },
    { from: 1974, def: girderBridge },
  ],
};

export default lineage;
