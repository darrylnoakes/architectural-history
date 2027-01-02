// Notes for the town plan
//
// The front (+Z) faces OUT, away from the town. The gate on the harbour road looks north to Lechaion: rotY 180 degrees
// if north is -Z. The road runs along the plot's Z axis at x = 0, 3 to 3.4 m wide, and reaches both edges.
//
// Stages 1, 2, 4 and 5 are lengths of a town wall, wall to wall: the wall runs along X and is cut clean at x = -22 and
// x = 22, where the planner's own wall carries on. At those two edges (local z, height of the wall walk, of the top):
//   mud-brick-wall   z -1.2 to 1.2    walk 4.6, breast wall 5.65, tiles to 6.0
//   gate-court       z -0.5 to 2.5    walk 6.2, breast wall 7.1, battlements to 8.1; stone foot 2.0, plastered brick above
//   late-wall-gate   z  0.0 to 3.0    walk 6.4, breast wall 7.3, battlements to 8.15
//   land-gate        z -6.4 to -1.6   cord 3.7 (grass walk 3.76), parapet to 5.3; on the right-hand side the bastion ends at x 21.9
// Opened (cutaway), the right-hand end (land-gate: the left-hand end) is taken down to show the inside of the wall.
//
// mud-brick-wall, from -640. 44 x 22 x 6 m with the yard. Best at the western edge of the town, over a slope, beside the
//   potters: it holds a kiln, a shed and a waste heap behind it. Nothing dug. Avoid fine houses against its back.
//   End -400: pulled down, and the classical gate stands on its ground.
// gate-court, from -400. 44 x 22 x 11.6 m, from -300 14.6 m tall. Towers to 9.5 m in front, inner gate to z -2.8. Nothing dug.
//   End -146: ruined. Gaps were pulled in the wall where roads passed and most of it was left standing, so broken
//   lengths of it can stay in the fields. The ground of the gate itself is empty in Roman times.
// forum-arch, from 15. STANDS ALONE, 17.6 x 8.9 x 10.2 m; from 117 21.6 x 8.9 x 18.3 m: keep a plot of 22 x 9 free.
//   It must NOT share a plot with the wall stages. It stands at the south end of the road from Lechaion, on the north
//   side of the forum, front (+Z) north to the road. The road should meet the plot at 7 m wide or more. It has a platform
//   0.9 m high with steps on both sides, because the ground is flat here; the real forum lies higher than the road.
//   Good neighbours: the fountain of Peirene to the east, shops and a basilica to the west. Nothing dug. Leave the sky above it free.
//   End 396: ruined. Stumps of the piers may stay for some centuries; by the tenth a ramp lay over the steps.
// late-wall-gate, from 410. 44 x 22 x 9.8 m, towers to z 6.7. Nothing dug. It should stand nearer the forum than gate-court:
//   the later wall encloses less. If both must share this plot, that is acceptable. The amphitheatre and the churches stay outside.
//   End 585: ruined and robbed for stone. No gate stands here from then to 1708; the rock is the defence.
// land-gate, from 1708. 44 x 22 x 11.8 m above ground. DIGS a dry ditch: local x -20.8 to 20.8, z -4 to 9.6, 2.4 m deep,
//   slopes 1.1 m wide, its ends closed inside the plot, so the planner need not carry it on. The strip z -4 to -1.6 is
//   covered by the wall. The road crosses on a timber bridge from z -0.6 to 9.8. Nothing may stand in front of it.
//   Its wall may also end at the plot: it is a sample of a port's wall, not of Corinth's own.
//   End 1895: cleared. The town takes down its wall and fills the ditch; leave the ground open as a street or a square.
//
// No two stages stand at the same time, except that ruins of an earlier one may lie about.

import type { Lineage } from '@ah/kit';
import { alaric396, mummius146, renewedBy, slavs585 } from '../../ends';
import { mudBrickWall } from './01-mud-brick-wall';
import { gateCourt } from './02-gate-court';
import { forumArch } from './03-forum-arch';
import { lateWallGate } from './04-late-wall-gate';
import { landGate } from './05-land-gate';

const lineage: Lineage = {
  id: 'gate',
  kind: 'defence',
  name: 'Town Wall and Gate',
  role: 'The wall of the lower town and the gate on the harbour road, built, pulled down and shown off.',
  plotSize: [44, 22],
  stages: [
    { from: -640, builtUntil: -600, end: renewedBy(-400), def: mudBrickWall },
    { from: -400, builtUntil: -300, end: mummius146, def: gateCourt },
    // stands alone: 22 x 9 m
    { from: 15, builtUntil: 117, end: alaric396, def: forumArch },
    { from: 410, builtUntil: 450, end: slavs585, def: lateWallGate },
    { from: 1708, builtUntil: 1714, end: { year: 1895, fate: 'cleared', note: 'About 1895 the port takes down its wall and fills the ditch. At Nafplio the Land Gate went in stages between 1894 and 1897.' }, def: landGate },
  ],
};

export default lineage;
