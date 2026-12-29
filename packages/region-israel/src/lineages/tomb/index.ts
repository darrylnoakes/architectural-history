import type { Lineage } from '@ah/kit';
import { villageCave } from './01-village-cave';
import { shaftTombs } from './02-shaft-tombs';
import { familyChamber } from './03-family-chamber';
import { benchTomb } from './04-bench-tomb';
import { rollingStoneTomb } from './05-rolling-stone-tomb';
import { romanMausoleum } from './06-roman-mausoleum';
import { domedShrine } from './07-domed-shrine';
import { warCemetery } from './08-war-cemetery';
import { soldiersCemetery } from './09-soldiers-cemetery';

const lineage: Lineage = {
  id: 'tomb',
  kind: 'culture',
  name: 'Tomb, Shrine and Cemetery',
  role: 'How the town has buried and remembered its dead, from village caves to rows of white headstones.',
  plotSize: [24, 24],
  stages: [
    { from: -3300, builtUntil: -2800, def: villageCave },
    { from: -2300, builtUntil: -2000, def: shaftTombs },
    { from: -1550, builtUntil: -1200, def: familyChamber },
    { from: -750, builtUntil: -586, def: benchTomb },
    { from: 20, builtUntil: 135, def: rollingStoneTomb },
    { from: 300, def: romanMausoleum },
    { from: 1274, def: domedShrine },
    { from: 1918, def: warCemetery },
    { from: 1950, def: soldiersCemetery },
  ],
};

export default lineage;
