// Notes for the town plan
//
// +Z is the west front of every church and the apse is at -Z. The apse must point east: the door faces west, rotY -90.
// Every church is free-standing, with a metre or two of open ground all round. Nothing here is dug below ground.
// Sizes are width x depth x height in metres. In the cutaway the south side (+X) is open: leave that side clear.
//
// martyr-basilica    from 470   45 x 116 x 22 (the plot is 22 x 34: THIS STAGE STANDS ALONE). Needs its own flat ground of
//                    46 x 124 on the strip between the sea and the harbour basins, away from the walled town. The court
//                    (the last 37 m to the west) is added in 520; until then that ground is open and must stay empty.
//                    End quake551: it falls, and no later church stands on the site. Leave it a ruin, then a field.
// cemetery-basilica  from 500   21 x 32 x 12, middle of the plot. Outside or just inside a town gate, on a road, among tombs.
//                    Graves lie on both long sides, within the plot. End quake551: a ruin until 600.
// chapel-in-the-ruin from 600   21 x 29 x 7, the same building as cemetery-basilica in ruins, on the same numbers: IT MUST
//                    FOLLOW cemetery-basilica ON THE SAME PLOT and stand nowhere else. The chapel itself is 5 x 9.
//                    Ends in 1000 (renewed). It suits the plot to go on as cross-in-square, or to be left as a field.
// cross-in-square    from 1000  10 x 13 x 11. In the old forum among workshops and houses. No end: keeps its plot for good.
// cloisonne-church   from 1130  12 x 14 x 13. In a village or at the edge of the town, in open ground. No end.
// moerbeke-church    from 1285  11 x 15 x 13. In a village on the plain, ancient ruins within reach. No end.
// low-church         from 1600  11 x 16 x 5 with its tree (the church is 6 x 13). In a lane of the lower town or on the rock.
//                    End war1822: roofless. The plot may stay a ruin; the cathedral belongs elsewhere.
// cathedral          from 1870  17 x 32 x 17. In the new town on the shore, on a square, its front to the open side. On new
//                    ground with no church before it. End quake1928: it falls.
// concrete-cathedral from 1934  22 x 32 x 23. ON THE SAME PLOT as cathedral, after six years of ruin or cleared ground.
//                    The tower stands apart at the north-west corner. No end.
//
// Must not share a plot: martyr-basilica with anything; cross-in-square, cloisonne-church and moerbeke-church with each
// other or with a later stage; low-church with cathedral. No mosque on any of these plots: each faith keeps its own plot.
import type { Lineage } from '@ah/kit';
import { quake1928, quake551, renewedBy, war1822 } from '../../ends';
import { martyrBasilica } from './01-martyr-basilica';
import { cemeteryBasilica } from './02-cemetery-basilica';
import { chapelInTheRuin } from './03-chapel-in-the-ruin';
import { crossInSquare } from './04-cross-in-square';
import { cloisonneChurch } from './05-cloisonne-church';
import { moerbekeChurch } from './06-moerbeke-church';
import { lowChurch } from './07-low-church';
import { cathedral } from './08-cathedral';
import { concreteCathedral } from './09-concrete-cathedral';

const lineage: Lineage = {
  id: 'church',
  kind: 'worship',
  name: 'Church',
  role: 'Where the town’s Christians have prayed, from a martyr’s basilica by the harbour to small domed churches and the cathedral of the new town.',
  plotSize: [22, 34],
  stages: [
    { from: 470, builtUntil: 490, end: quake551, def: martyrBasilica },
    { from: 500, builtUntil: 540, end: quake551, def: cemeteryBasilica },
    { from: 600, builtUntil: 700, end: renewedBy(1000), def: chapelInTheRuin },
    { from: 1000, builtUntil: 1120, def: crossInSquare },
    { from: 1130, builtUntil: 1200, def: cloisonneChurch },
    { from: 1285, builtUntil: 1310, def: moerbekeChurch },
    { from: 1600, builtUntil: 1800, end: war1822, def: lowChurch },
    { from: 1870, builtUntil: 1900, end: quake1928, def: cathedral },
    { from: 1934, def: concreteCathedral },
  ],
};

export default lineage;
