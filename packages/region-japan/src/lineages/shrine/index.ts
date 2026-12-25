import type { Lineage } from '@ah/kit';
import { hieizanBurnt, renewedBy } from '../../ends';
import { sacredRock } from './01-sacred-rock';
import { raisedShrine } from './02-raised-shrine';

const lineage: Lineage = {
  id: 'shrine',
  name: 'Shinto Shrine',
  kind: 'worship',
  role: 'The home of the local gods, renewed again and again on the same wooded ground: a rock and a rope, a hall like a granary, a bark-roofed sanctuary shared with the buddhas until they are parted in 1868.',
  plotSize: [40, 60],
  stages: [
    { from: -100, def: sacredRock, end: renewedBy(720) },
    { from: 690, def: raisedShrine, end: renewedBy(1110) },
  ],
};

export default lineage;
