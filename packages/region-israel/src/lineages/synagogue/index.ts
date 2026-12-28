import type { Lineage } from '@ah/kit';
import { crusade1099, quake749, revolt135 } from '../../ends';
import { benchedHall } from './01-benched-hall';
import { mosaicSynagogue } from './02-mosaic-synagogue';
import { laneSynagogue } from './03-lane-synagogue';
import { colonySynagogue } from './04-colony-synagogue';
import { estateSynagogues } from './05-estate-synagogues';
import { concreteSynagogue } from './06-concrete-synagogue';

/*
 * Long gaps are part of the story: 135 to 520, 749 to 1030 and 1099 to 1889 have no building here.
 * The last three stand alone, each on its own ground (24 x 32, 36 x 26, 34 x 34).
 */
const lineage: Lineage = {
  id: 'synagogue',
  kind: 'worship',
  name: 'Synagogue',
  role: 'Where the town’s Jews gathered to read, pray and decide, in the ages when there was a community here.',
  plotSize: [20, 28],
  stages: [
    { from: -20, builtUntil: 60, def: benchedHall, end: revolt135 },
    { from: 520, builtUntil: 560, def: mosaicSynagogue, end: quake749 },
    { from: 1030, builtUntil: 1032, def: laneSynagogue, end: crusade1099 },
    { from: 1889, builtUntil: 1914, def: colonySynagogue },
    { from: 1955, builtUntil: 1965, def: estateSynagogues },
    { from: 1968, builtUntil: 1980, def: concreteSynagogue },
  ],
};

export default lineage;
