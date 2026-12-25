import type { Lineage, StageEnd } from '@ah/kit';
import { renewedBy } from '../../ends';
import { hakuhoTemple } from './01-hakuho-temple';
import { tangHall } from './02-tang-hall';
import { hillHall } from './03-hill-hall';
import { wayoHall } from './04-wayo-hall';
import { zenTemple } from './05-zen-temple';
import { parishTemple } from './06-parish-temple';
import { kindergartenTemple } from './07-kindergarten-temple';

/** The temples of the plain fail with the provincial state. */
const tangEnd: StageEnd = {
  year: 990,
  fate: 'ruin',
  note:
    'By the tenth century the state and the local families that had founded the tiled temples of the plain could no longer keep them up. Many burnt or fell down and were not rebuilt; as at most of the early temple sites of Omi, only platforms, footing stones and broken tiles are left. ' +
    'New foundations went to the hills.',
};

const lineage: Lineage = {
  id: 'temple',
  name: 'Buddhist Temple',
  kind: 'monastery',
  role: 'Buddhism comes with tiled roofs and red columns from the continent and is made Japanese in timber and bark: from a cloister with a pagoda to the great tiled hall of a parish.',
  plotSize: [48, 64],
  stages: [
    { from: 675, builtUntil: 710, def: hakuhoTemple, end: renewedBy(790) },
    { from: 760, builtUntil: 800, def: tangHall, end: tangEnd },
    { from: 1096, builtUntil: 1200, def: hillHall, end: renewedBy(1290) },
    { from: 1250, builtUntil: 1390, def: wayoHall },
    { from: 1400, builtUntil: 1520, def: zenTemple },
    { from: 1652, builtUntil: 1800, def: parishTemple },
    { from: 1968, def: kindergartenTemple },
  ],
};

export default lineage;
