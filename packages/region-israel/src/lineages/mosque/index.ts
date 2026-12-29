import type { Lineage } from '@ah/kit';
import { quake1033, renewedBy } from '../../ends';
import { greatMosqueDef } from './01-great-mosque';
import { patchedMosque } from './02-patched-mosque';
import { sultansMosque } from './03-sultans-mosque';
import { crossroadsMosque } from './04-crossroads-mosque';
import { whiteTowerDef } from './05-white-tower';
import { towerAmongRuins } from './06-tower-among-ruins';

/*
 * Two places share this lineage. The great mosque is one building on one plot in five states (01, 02, 03,
 * 05, 06), drawn from one plan in shared.ts. The mosque beside the church (04) stands alone.
 */
const lineage: Lineage = {
  id: 'mosque',
  kind: 'worship',
  name: 'Mosque, Minaret and Shrine',
  role: 'The great mosque of the caliphs’ new town, the tower that outlived it, and the smaller mosque still in use.',
  plotSize: [60, 64],
  stages: [
    { from: 720, builtUntil: 740, end: quake1033, def: greatMosqueDef },
    { from: 1047, builtUntil: 1100, end: renewedBy(1190), def: patchedMosque },
    { from: 1190, builtUntil: 1200, end: renewedBy(1318), def: sultansMosque },
    { from: 1269, builtUntil: 1300, def: crossroadsMosque },
    { from: 1318, builtUntil: 1330, end: renewedBy(1660), def: whiteTowerDef },
    { from: 1660, def: towerAmongRuins },
  ],
};

export default lineage;
