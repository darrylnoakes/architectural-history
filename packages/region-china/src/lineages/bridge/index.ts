import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { pileBridge } from './01-pile-bridge';
import { redRailedBridge } from './02-red-railed-bridge';
import { stoneBeamBridge } from './03-stone-beam-bridge';
import { songArchBridge } from './04-song-arch-bridge';
import { threeArchBridge } from './05-three-arch-bridge';
import { graniteArchBridge } from './06-granite-arch-bridge';
import { concreteBridge } from './07-concrete-bridge';
import { doubleCurvedArch } from './08-double-curved-arch';
import { heritageArch } from './09-heritage-arch';

const lineage: Lineage = {
  id: 'bridge',
  name: 'Canal Bridge',
  kind: 'crossing',
  role: 'Where a street crosses the main canal: log beams on piles, Tang red railings, stone beams and steep stone arches in three stones over a thousand years, then concrete for rickshaws and lorries, and an old-style arch again.',
  plotSize: [16, 40],
  river: [-8, 8],
  stages: [
    { from: -500, end: renewedBy(620), def: pileBridge },
    { from: 620, end: renewedBy(1100), def: redRailedBridge },
    { from: 1050, def: stoneBeamBridge },
    { from: 1250, def: songArchBridge },
    { from: 1500, def: threeArchBridge },
    { from: 1750, def: graniteArchBridge },
    { from: 1930, def: concreteBridge },
    { from: 1966, def: doubleCurvedArch },
    { from: 2008, def: heritageArch },
  ],
};

export default lineage;
