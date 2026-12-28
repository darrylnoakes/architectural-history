import type { Lineage } from '@ah/kit';
import { bronze1150, canaan1550, earlyBronze2500, temples391 } from '../../ends';
import { broadRoomTemple } from './01-broad-room-temple';
import { standingStones } from './02-standing-stones';
import { raisedTemple } from './03-raised-temple';
import { altarShrine, shrineEnd } from './04-altar-shrine';
import { podiumTemple } from './05-podium-temple';
import { dugHighPlace } from './06-dug-high-place';

/*
 * Five stages on one plot on the mound, all opening east, and `podium-temple`, which stands alone on new
 * ground at the crossroads. The ten stones (shared.ts) stand in `standing-stones`, `raised-temple` and
 * `dug-high-place`.
 */
const lineage: Lineage = {
  id: 'temple',
  kind: 'worship',
  name: 'High Place and Temple',
  role: 'The holy place of the old gods on the mound, a shrine of the kingdoms, and the temple of the Roman city.',
  plotSize: [30, 34],
  stages: [
    { from: -2950, def: broadRoomTemple, end: earlyBronze2500 },
    { from: -1600, def: standingStones, end: canaan1550 },
    { from: -1350, def: raisedTemple, end: bronze1150 },
    { from: -800, def: altarShrine, end: shrineEnd },
    { from: 205, builtUntil: 250, def: podiumTemple, end: temples391 },
    { from: 1905, def: dugHighPlace },
  ],
};

export default lineage;
