import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { reedShrine } from './01-reed-shrine';
import { brickShrine } from './02-brick-shrine';
import { pillarTemple } from './03-pillar-temple';
import { pylonTemple } from './04-pylon-temple';
import { walledTemple } from './05-walled-temple';
import { greatTempleDef } from './06-great-temple';
import { closedTemple } from './07-closed-temple';
import { buriedEnd, buriedTemple } from './08-buried-temple';
import { clearedTemple } from './09-cleared-temple';

/*
 * One place, one axis (shared.ts). `walled-temple` is `pylon-temple` inside a new wall and with a birth
 * house. The last four stages are one building in four states; the wall, the lake and the first birth
 * house of `walled-temple` stand on into them.
 */
const lineage: Lineage = {
  id: 'temple',
  kind: 'worship',
  name: 'Temple',
  role: 'The house of the town’s god, rebuilt by king after king on one spot, then closed, buried to its capitals under a village, and dug out again.',
  plotSize: [72, 96],
  ground: P.desertSand,
  stages: [
    { from: -3300, def: reedShrine, end: renewedBy(-2900) },
    { from: -2900, def: brickShrine, end: renewedBy(-1950) },
    { from: -1950, def: pillarTemple, end: renewedBy(-1450) },
    { from: -1450, def: pylonTemple, end: renewedBy(-370) },
    { from: -370, def: walledTemple, end: renewedBy(-100) },
    { from: -100, def: greatTempleDef },
    { from: 400, def: closedTemple },
    { from: 900, def: buriedTemple, end: buriedEnd },
    { from: 1860, def: clearedTemple },
  ],
};

export default lineage;
