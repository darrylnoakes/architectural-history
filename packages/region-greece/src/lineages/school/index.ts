import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { mutualSchool } from './01-mutual-school';
import { syngrosSchool } from './02-syngros-school';
import { interwarSchool } from './03-interwar-school';
import { frameSchool } from './04-frame-school';

// Notes for the town plan
//
// Sizes are width x depth x height of the building itself. Every stage fills the plot of 30 x 26 with its walled yard, is
// free-standing, fronts +Z with its gate on the street, digs nothing and is a one-off (no variants). All four may share one
// plot, in order; each clears the one before. Before 1830 the plot must be empty: no schoolroom of an earlier date is known.
//
// mutual-school, from 1830. 20 x 9 x 7.8 m, gate in the middle of the front. Any facing. In the town of the time, near the
//   barracks or the mosque that served as a school. A revision of 1881 divides the hall. End renewedBy(1905). If its plot lies
//   in the old town below the rock, use quake1858 as the plot's `struck` date; it then never shows the revision of 1881.
// syngros-school, from 1905. 26 x 11 x 8.3 m (13.3 m deep with the steps), gate in the middle. Any facing, on a street with room in front to see
//   the two gables. No end is given: these schools often still stand. On a plot of the new town that fell in 1928, use
//   quake1928 as its `struck` date and follow with interwar-school.
// interwar-school, from 1932. 28 x 11.5 x 9.3 m. FRONT TO THE SOUTH (rotY 0, or within some 30 degrees): the window bands and
//   the text need the sun. No tall building within 12 m in front. Gate at the right of the front (x = 11.2). No end.
//   Revisions 1941 (used by troops) and 1946 (lessons again).
// frame-school, from 1976. An L of 29.2 x 20.1 m, 10.6 m high at the back and 7.4 m along the left side, court at the right and front.
//   Any facing. Gate left of the middle (x = -3.3). Its back and left walls stand close to the plot's edge: leave 3 m to
//   the neighbours. No end. Revisions 1982 and 2010. It may follow interwar-school or, better, stand on a plot of its own
//   at the edge of the town beside the flats, since a school of 1932 would still be in use.

const lineage: Lineage = {
  id: 'school',
  kind: 'culture',
  name: 'School',
  role: 'Where the state has taught the town’s children, in one standard plan after another since 1829.',
  plotSize: [30, 26],
  stages: [
    { from: 1830, builtUntil: 1860, end: renewedBy(1905), def: mutualSchool },
    { from: 1905, builtUntil: 1911, def: syngrosSchool },
    { from: 1932, builtUntil: 1940, def: interwarSchool },
    { from: 1976, builtUntil: 1990, def: frameSchool },
  ],
};

export default lineage;
