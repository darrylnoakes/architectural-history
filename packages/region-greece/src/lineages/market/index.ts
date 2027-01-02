// Notes for the town plan
//
// Every stage faces +Z and has its front on the public way there. The ordinary plot is 40 x 22 m. Two stages are
// larger and need plots of their own: `south-stoa` (82 x 26) and `supermarket` (40 x 34). Nothing is dug below
// ground in any stage; the wells of the stoa are heads only.
//
// Sharing: `stalls-by-the-spring`, `forum-shops`, `workshop-lane`, `bazaar` and `market-hall` follow one another and
// can share one 40 x 22 plot in time, but the last two belong to other places: `bazaar` to the lower town of about
// 1620 to 1822, `market-hall` to the new town on the shore after 1858. `south-stoa` stands from -300 to 396 and
// overlaps `forum-shops` (from 20) by nearly four centuries, so the two must never share a plot. `supermarket` must
// not share with `market-hall`, which has no end and stands on.
//
// stalls-by-the-spring | from -560 | 39.2 x 21.4 x 4.5 m high, no solid sides: booths on open earth, a porch 16 x 6 m
//   at the back left, a spring wall 7 m long at the back right | free-standing | front to an open square or road; can
//   be walked into from every side | nothing dug; the spring wants a rock or slope behind it | near the spring
//   (lineage water) and the temple hill; not wall to wall with houses | from -480 the curved starting line lies along
//   the front right edge, and a running track should lead off to the right (+X) | renewedBy(-300): cleared for the
//   square in front of the stoa.
// south-stoa | from -300 | 82 x 25.9 x 12.2 m high (building 80 x 24, the rest a strip of the square in front) |
//   free-standing, plain wall and small windows at the back | front to the agora, which should lie open for at least
//   40 m before it; in fact it looked north to the temple hill | nothing dug | wants the square, `forum-shops` on
//   another side of it and the temple in view; no house within 5 m of the ends | from -146 a gap of 11 m in the middle
//   of the front, cart ruts along the strip in front that may go on across the square; from 20 mended, strip paved |
//   alaric396: ruin.
// forum-shops | from 20 | 40 x 22 x 9.9 m high (building 39.4 x 12.7 at the back, 9.4 m of paved square before it) |
//   may stand wall to wall at both ends, since the ends are plain | front to the forum; the paving should run on |
//   nothing dug | on the side of the square away from the stoa, below the temple hill | from 150 marble facing and a
//   statue in the square at the left | alaric396: ruin.
// workshop-lane | from 1080 | 36 x 18 x 4.6 m high, eight small buildings with a crooked lane 2 to 3 m wide between
//   them along X | rough walls on every side, may stand close to others | front to a street; the lane opens at both
//   ends (+X and -X) and wants a path there | nothing dug | over the ruins of the forum, with old stones about |
//   from 1147 two shops at the front left are burnt out and stay so | catalans1312: ruin.
// bazaar | from 1620 | 36 x 16 x 7.5 m high | low booths of boards on both sides of a cobbled lane along X, and a
//   coffee house at the back right | free-standing; plank backs | front to a road or open ground; the lane opens at
//   both ends | nothing dug | the middle of the lower town, near the mosque; gardens round it | war1822: ruin.
// market-hall | from 1889 | 40 x 21.5 x 8.1 m high (building 39.4 x 16.6 at the back, 5 m of pavement before it) |
//   free-standing on all four sides: a gate in the middle of each side, so a street is wanted all round, or at least
//   a path at the back and both ends | front to the market square of the new town | nothing dug | near town hall and
//   church; not beside the shore | from 1989 repainted | no end.
// supermarket | from 1992 | 40 x 34 x 7.6 m high (shed 39 x 18 at the back, car park before it) | free-standing; a
//   loading door in the back right wall wants a lane or yard | front to a main road, with a way in for cars |
//   nothing dug | edge of the new town, away from old streets | from 2012 solar panels | no end.

import type { Lineage } from '@ah/kit';
import { alaric396, catalans1312, renewedBy, war1822 } from '../../ends';
import { stallsByTheSpring } from './01-stalls-by-the-spring';
import { southStoa } from './02-south-stoa';
import { forumShops } from './03-forum-shops';
import { workshopLane } from './04-workshop-lane';
import { bazaar } from './05-bazaar';
import { marketHall } from './06-market-hall';
import { supermarket } from './07-supermarket';

const lineage: Lineage = {
  id: 'market',
  kind: 'market',
  name: 'Agora and Market',
  role: 'Where the town buys and sells, from a long porch on the agora to a hall with iron gates and a supermarket.',
  plotSize: [40, 22],
  stages: [
    { from: -560, builtUntil: -350, end: renewedBy(-300), def: stallsByTheSpring },
    { from: -300, builtUntil: -280, end: alaric396, def: southStoa }, // stands alone: 82 x 26 m
    { from: 20, builtUntil: 200, end: alaric396, def: forumShops },
    { from: 1080, builtUntil: 1250, end: catalans1312, def: workshopLane },
    { from: 1620, builtUntil: 1780, end: war1822, def: bazaar },
    { from: 1889, builtUntil: 1915, def: marketHall },
    { from: 1992, def: supermarket }, // stands alone: 40 x 34 m
  ],
};

export default lineage;
