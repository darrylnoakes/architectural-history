import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { pottersLane } from './01-potters-lane';
import { millLines } from './02-mill-lines';
import { refugeeColony } from './03-refugee-colony';
import { boardFlats } from './04-board-flats';
import { unauthorisedColony } from './05-unauthorised-colony';
import { gatedTowers } from './06-gated-towers';
import { puccaRow } from './07-pucca-row';

const lineage: Lineage = {
  id: 'basti',
  name: 'Lane, Lines and Colony',
  kind: 'workers',
  role: 'Homes built in rows for people with little choice: the potters’ lane at the edge of the town, the lines of the mill, the refugee colony of 1950, housing-board flats, the unauthorised colony and the gated tower.',
  plotSize: [28, 24],
  stages: [{ from: 1660, builtUntil: 1920, end: renewedBy(2018), def: pottersLane }, { from: 1885, def: millLines }, { from: 1950, def: refugeeColony }, { from: 1976, def: boardFlats }, { from: 1995, def: unauthorisedColony }, { from: 2014, def: gatedTowers }, { from: 2018, def: puccaRow }],
};

export default lineage;
