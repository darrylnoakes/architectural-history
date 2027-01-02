// Notes for the town plan
//
// The road runs along the plot's Z axis at x = 0. The torrent crosses along X, z -6 to 6, and flows to -X: rotY 0 (+Z south, -X west)
// is right for the site's torrent. Nothing on the models shows the direction of the stream, so 180 will do as well.
// All stages stand free, with open ground on both sides, and reach both ends of the road:
// at z = ±17.8 the roadway is at y = 0. No stage calls b.dig: the bed is the site's river (half-width 6, water at -1.2), which the
// models cover with gravel from z -9 to 9 over the plot's whole width. No trees or houses within the plot; nothing in the bed.
// Between the bridges there is a ford at the same place: the road should simply go through the bed.
//
// corbelled-bridge, from -1250. 16 x 36 x 3.2 m (the bridge 5.6 x 22, roadway at 1.35, chariot on it). On the road from the citadel knoll to the
//   south and east. NO END, because the real one still stands and is used: a second plot out on an old road may `keep` it to
//   today. On the main plot give it `struck` in -1190, ruin (or -1100), so that the ford takes over until 120; a note that fits:
//   "After the palaces fell nobody is known to have looked after the roads. That this bridge failed is supposed; its neighbours at
//   Arkadiko still stand." Fields and a few tombs are good neighbours.
// roman-arch-bridge, from 120. 16 x 36 x 3.5 m (masonry 5.3 wide, roadway 2.2 in the middle). On the paved road south from the forum.
//   Tombs and a milestone along the road suit it. End 551: ruin. The ford again until 1640.
// pack-bridge, from 1640. 16 x 36 x 5.8 m (masonry 2.8 wide, crown of the road at 4.1). For a mule road: a `path` or a narrow lane meets it. No end,
//   so a second plot on a lane upstream may `keep` it. It must not stand in the same place as motorway-viaduct, which has its own copy.
// iron-bridge, from 1886. 16 x 36 x 2.5 m (deck 4.4 wide at 0.95; girders to 1.75). End 1955: rebuilt as the next.
// concrete-bridge, from 1955. 16 x 36 x 4.1 m (deck 9 wide at 1.35). The old national road. No end: the main plot should `keep` it, and never
//   take motorway-viaduct.
// motorway-viaduct, from 2008. STANDS ALONE, 32 x 60 x 18.2 m with its lamps (decks 28 wide, roadway at 8.2 m; 11.3 m with the screens).
//   It needs its own plot along the torrent, 40 m or more from the main bridge, on a motorway that crosses the torrent. Its ends are cut
//   sheer at z = ±30, 8.2 m up: carry the motorway on along banks of that height, or let it stand as a sample at the edge of
//   the map with its ends hidden by relief or trees. A trodden path leaves the plot at x 15.6, z 19 and at x -15.6, z -19.
//
// At the named ends: palaces1190 and quake551 as above. war1822, quake1858 and quake1928 leave these bridges standing.

import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { GROUND } from './shared';
import { corbelledBridge } from './01-corbelled-bridge';
import { romanArchBridge } from './02-roman-arch-bridge';
import { packBridge } from './03-pack-bridge';
import { ironBridge } from './04-iron-bridge';
import { concreteBridge } from './05-concrete-bridge';
import { motorwayViaduct } from './06-motorway-viaduct';

const lineage: Lineage = {
  id: 'bridge',
  kind: 'crossing',
  name: 'Bridge',
  role: 'Where the road south crosses the torrent, from a bridge of boulders for chariots to a motorway viaduct.',
  plotSize: [16, 36],
  river: [-6, 6],
  ground: GROUND,
  stages: [
    { from: -1250, builtUntil: -1200, def: corbelledBridge },
    {
      from: 120, builtUntil: 200,
      end: {
        year: 551, fate: 'ruin',
        note:
          'By the middle of the sixth century the Roman bridge is down, and the road goes through the bed again. This is supposed: no source tells of a bridge here. An earthquake in the Gulf of Corinth in 551 or 552 ruined eight cities by Procopius’ account.',
      },
      def: romanArchBridge,
    },
    { from: 1640, builtUntil: 1850, def: packBridge },
    { from: 1886, builtUntil: 1910, end: renewedBy(1955), def: ironBridge },
    { from: 1955, builtUntil: 1975, def: concreteBridge },
    // stands alone: 32 x 60 m
    { from: 2008, builtUntil: 2017, def: motorwayViaduct },
  ],
};

export default lineage;
