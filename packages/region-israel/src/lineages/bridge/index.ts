import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { GROUND } from './shared';
import { ford } from './01-ford';
import { romanBridge } from './02-roman-bridge';
import { lionBridge } from './03-lion-bridge';
import { girderBridge } from './04-girder-bridge';
import { motorwayBridge } from './05-motorway-bridge';
import { railViaduct } from './06-rail-viaduct';

/*
 * The brief for this lineage is in docs/LINEAGES-israel.md, "bridge". The first three stages share the
 * plot on the trunk road, which keeps `lion-bridge` for good; the other three stand alone (14 x 48,
 * 34 x 60, 16 x 64), each on its own plot along the wadi, with its road or track above the ground.
 */
const lineage: Lineage = {
  id: 'bridge',
  kind: 'crossing',
  name: 'Ford and Bridge',
  role: 'Where the road between Egypt and Damascus crosses the wadi, dry for most of the year and a torrent for a few days.',
  plotSize: [18, 44],
  // the wadi crosses the plot; the town's side is at +Z
  river: [-6, 6],
  ground: GROUND,
  stages: [
    { from: -3300, end: renewedBy(130), def: ford },
    {
      from: 130, builtUntil: 300,
      end: {
        year: 1190, fate: 'ruin',
        note:
          'By the end of the twelfth century the old bridge is broken and the road goes through the bed again. This is a supposition: no source says when or how a Roman bridge here fell. Earthquakes struck the district in 1033 and 1068, and in 1191 Saladin had the castle of Ramla and the church of Lydda pulled down.',
      },
      def: romanBridge,
    },
    { from: 1273, builtUntil: 1300, def: lionBridge },
    { from: 1892, builtUntil: 1920, def: girderBridge },
    { from: 1978, builtUntil: 2000, def: motorwayBridge },
    { from: 2018, def: railViaduct },
  ],
};

export default lineage;
