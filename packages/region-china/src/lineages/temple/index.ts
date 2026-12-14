import type { Lineage } from '@ah/kit';
import { renewedBy, taipingWar } from '../../ends';
import { sheAltar } from './01-she-altar';
import { houseTemple } from './02-house-temple';
import { liangTemple } from './03-liang-temple';
import { tangHall } from './04-tang-hall';
import { songHall } from './05-song-hall';
import { mingTemple } from './06-ming-temple';
import { rebuiltTemple } from './07-rebuilt-temple';
import { newTemple } from './08-new-temple';

const lineage: Lineage = {
  id: 'temple',
  name: 'Buddhist Temple',
  kind: 'worship',
  role: 'A sacred site rebuilt again and again on its axis: an earth altar, a house given to the Buddha, Tang and Song halls, the Ming temple burnt in 1860 and rebuilt, shut in 1966 and reopened.',
  plotSize: [40, 64],
  stages: [
    { from: -200, def: sheAltar, end: renewedBy(330) },
    { from: 330, def: houseTemple, end: renewedBy(520) },
    { from: 520, def: liangTemple, end: renewedBy(780) },
    // the planner may strike a plot in 845 (`huichang`); no plot keeps a Tang timber hall into the Song
    { from: 780, builtUntil: 900, def: tangHall, end: renewedBy(1100) },
    { from: 1013, def: songHall },
    { from: 1420, def: mingTemple, end: taipingWar },
    { from: 1880, builtUntil: 1910, def: rebuiltTemple },
    // stands alone: a 60 x 80 m plot on new ground (by the lake, east of town), road and coach park at +Z
    { from: 2007, def: newTemple },
  ],
};

export default lineage;
