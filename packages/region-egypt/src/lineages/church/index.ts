import { P, type Lineage } from '@ah/kit';
import { churches1321, renewedBy } from '../../ends';
import { ruleMonastery } from './01-rule-monastery';
import { greatBasilica } from './02-great-basilica';
import { domedMonastery } from './03-domed-monastery';
import { smallChurch } from './04-small-church';
import { hiddenChurch } from './05-hidden-church';
import { cathedral } from './06-cathedral';
import { revivedMonastery } from './07-revived-monastery';

/*
 * One monastery on one plot, 330 to today: from 460 it is a single building in four states (shared.ts,
 * late.ts). The hidden church (20 x 26) and the cathedral (26 x 44) stand alone, each on its own ground
 * in the town, so a monastery plot skips both.
 */

const lineage: Lineage = {
  id: 'church',
  kind: 'monastery',
  name: 'Monastery and Church',
  role: 'From the walled villages of the first monks and a great basilica of reused stone to the hidden church of the Coptic quarter and a cathedral with two towers.',
  plotSize: [44, 64],
  ground: P.desertSand,
  stages: [
    { from: 330, def: ruleMonastery, end: renewedBy(460) },
    { from: 460, def: greatBasilica },
    { from: 1170, def: domedMonastery, end: churches1321 },
    { from: 1400, builtUntil: 1450, def: smallChurch, end: renewedBy(1985) },
    { from: 1780, builtUntil: 1850, def: hiddenChurch },
    { from: 1905, builtUntil: 1940, def: cathedral },
    { from: 1985, def: revivedMonastery },
  ],
};

export default lineage;
