import type { Lineage } from '@ah/kit';
import { pillaredMosque } from './01-pillared-mosque';
import { tughluqMosque } from './02-tughluq-mosque';
import { lodiTomb } from './03-lodi-tomb';
import { akbariMosque } from './04-akbari-mosque';
import { fridayMosque } from './05-friday-mosque';
import { dargah } from './06-dargah';
import { colonyMosque } from './07-colony-mosque';

const lineage: Lineage = {
  id: 'mosque',
  name: 'Mosque, Tomb and Shrine',
  kind: 'worship',
  role: 'The buildings of Islam in the town: a prayer hall of reused columns, the first true arches and domes, the tombs of the Lodi years, the great Friday mosque of 1661, a saint’s shrine and a concrete mosque in a new colony.',
  plotSize: [40, 46],
  stages: [
    { from: 1210, builtUntil: 1300, def: pillaredMosque },
    { from: 1340, def: tughluqMosque },
    { from: 1505, builtUntil: 1560, def: lodiTomb },
    { from: 1580, builtUntil: 1650, def: akbariMosque },
    { from: 1661, def: fridayMosque },
    { from: 1760, def: dargah },
    { from: 1986, def: colonyMosque },
  ],
};

export default lineage;
