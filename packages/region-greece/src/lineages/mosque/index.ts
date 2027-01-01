import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { garrisonMosque } from './01-garrison-mosque';
import { domedMosqueStage } from './02-domed-mosque';
import { courtyardMosque } from './03-courtyard-mosque';
import { mosqueSchool } from './04-mosque-school';
import { mosqueCinema } from './05-mosque-cinema';

// Notes for the town plan
//
// Sizes are width x depth x height of what is drawn; the plot is 20 x 24. Every stage is free-standing, finished on all
// four sides, meant for one plot only, and digs nothing. EVERY stage must face 314 degrees (rotY -134): its back wall is
// the prayer wall and looks to Mecca. Do not turn or mirror one to suit a street; let the street come at an angle.
//
// garrison-mosque, from 1460. Hall 10.4 x 8.2 m, with porch and tower 12.6 x 11; ground 17.1 x 15.4 x 8.1 high. On the rock,
//   or just inside the first houses of the town. End renewedBy(1580): the domed mosque may take the same plot.
// domed-mosque, from 1580. Hall 11 x 11 m, with porch and minaret 12.9 x 15; yard 19.1 x 23.1; dome 10.6 m, minaret 20 m high
//   (21 m from 1715). The main mosque, by the market. Keep 2 m free on the left and the back, and nothing over 8 m within
//   10 m of the minaret. Revisions 1687 (church), 1715 (mosque), 1822 (out of use). End renewedBy(1831).
// courtyard-mosque, from 1760. STANDS ALONE: 19.9 x 23.7 x 16.7 m with its walled court and cells, and a minaret 24 m high in the
//   court (cut down in 1825, gone by 1834); hall 13 x 13 m. It fills its
//   plot to the lines, so leave a lane of 3 m all round. It needs a plot of its own: it stands at the same time as
//   domed-mosque, mosque-school and mosque-cinema. Best on the edge of the town, away from the market. No end.
// mosque-school, from 1831, and mosque-cinema, from 1937. THE SAME BUILDING as domed-mosque: only on its plot, same place and
//   same facing, so that walls, dome, porch and minaret base line up. mosque-school 19.5 x 23.2 x 11.4 m,
//   mosque-cinema 19.7 x 23.7 x 11.4 m with a paved strip in front, which wants a square or street there. No ends.
//   The model is at Nafplio. If the plot lies in old Corinth, the earthquake of 1858 would be the honest end of the
//   school (quake1858 as the plot's `struck`), and the cinema should then not appear.
// The plot must stay out of the ground of the church lineage: no church and mosque share a place in this plan.

const lineage: Lineage = {
  id: 'mosque',
  kind: 'worship',
  name: 'Mosque',
  role: 'The mosque of the Ottoman town, and what became of it after 1821.',
  plotSize: [20, 24],
  stages: [
    { from: 1460, builtUntil: 1550, end: renewedBy(1580), def: garrisonMosque },
    { from: 1580, builtUntil: 1680, end: renewedBy(1831), def: domedMosqueStage },
    { from: 1760, builtUntil: 1820, def: courtyardMosque }, // stands alone: 20 x 24 m, free on all four sides
    { from: 1831, builtUntil: 1860, def: mosqueSchool }, // the building of domed-mosque
    { from: 1937, def: mosqueCinema }, // the building of domed-mosque
  ],
};
export default lineage;
