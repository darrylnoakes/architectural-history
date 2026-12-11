import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { goulan } from './01-goulan';
import { templeStage } from './02-temple-stage';
import { kunquPavilion } from './03-kunqu-pavilion';
import { guildTheatre } from './04-guild-theatre';
import { newStage } from './05-new-stage';
import { artDecoCinema } from './06-art-deco-cinema';
import { workersClub } from './07-workers-club';
import { artsCentre } from './08-arts-centre';

const lineage: Lineage = {
  id: 'stage',
  name: 'Stage and Theatre',
  kind: 'culture',
  role: 'Performance from the Song pleasure ground and the Yuan temple stage to Kunqu by the water, the guild-hall theatre, the proscenium stage, the Art Deco cinema, the workers’ club and the arts centre.',
  plotSize: [36, 36],
  stages: [
    { from: 1140, def: goulan, end: renewedBy(1300) },
    { from: 1300, def: templeStage },
    { from: 1580, def: kunquPavilion },
    { from: 1765, def: guildTheatre },
    { from: 1915, def: newStage },
    { from: 1932, def: artDecoCinema },
    // stands alone: 40 x 36 to the north of the old town, its front (+Z) on a road
    { from: 1953, def: workersClub },
    // stands alone: 60 x 50 by the lake in the new district, glass front and plaza to +Z (the lake side), service yard and car park at -Z
    { from: 2007, def: artsCentre },
  ],
};

export default lineage;
