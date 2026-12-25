import type { Site } from '@ah/kit';
import bank from './lineages/bank';
import bridge from './lineages/bridge';
import castle from './lineages/castle';
import farm from './lineages/farm';
import gate from './lineages/gate';
import home from './lineages/home';
import inn from './lineages/inn';
import market from './lineages/market';
import nagaya from './lineages/nagaya';
import office from './lineages/office';
import residence from './lineages/residence';
import school from './lineages/school';
import shrine from './lineages/shrine';
import station from './lineages/station';
import temple from './lineages/temple';
import theatre from './lineages/theatre';
import works from './lineages/works';
import { plots } from './plots';
import { builtGround, fieldClearings, fieldProps } from './town/fields';
import { CENTRE, DETAIL, PATCHES } from './town/ground';
import { RIVER_HALF, relief, riverZ } from './town/plan';
import { railClearings, railProps } from './town/railway';
import { roads } from './town/roads';
import { sceneryClearings, sceneryProps } from './town/scenery';
import { waterProps } from './town/water';
import { yardProps } from './town/yards';

/*
 * The ground the town stands on: the plain of eastern Omi, on the shore of Lake Biwa. World axes:
 * +x east, +z south.
 *
 * The lake lies along the west side: its sheet of water is a rectangle that ends at x = -230, and the
 * shore wanders just west of that line, except at the quays, where the ground drops at x -227. Every
 * plot on the water has its back edge on x = -230. The one river comes down from the eastern hills
 * and flows west along z = 0, 16 m wide, into the lake. The castle stands on a level hill top of 4 m
 * by the shore, north of the river; the plain is level at y = 0; wooded hills rise to the north-east
 * and the east, and mountains stand across the lake.
 *
 * The frame and the relief are in town/plan.ts, the streets in roads.ts, the moats and their bridges
 * in water.ts, the finely drawn ground in ground.ts, the paddies in fields.ts, the lines and viaducts
 * in railway.ts the gardens, car parks and yards between the plots in yards.ts, and the rest of
 * each age's scenery in scenery.ts. The plan of the plots is plots.ts.
 */
const LINEAGES = [bank, bridge, castle, farm, gate, home, inn, market, nagaya, office, residence, school, shrine, station, temple, theatre, works];

export const site: Site = {
  centre: CENTRE,
  radius: 620,
  river: { z: riverZ, half: RIVER_HALF },
  lake: { x0: -1310, z0: -1500, x1: -230, z1: 1500 },
  relief,
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: [],
  trees: [
    { kind: 'conifer', share: 5 },
    { kind: 'round', share: 3 },
    { kind: 'pine', share: 2 },
    { kind: 'bush', share: 1 },
  ],
  clearings: [...fieldClearings, ...railClearings, ...sceneryClearings],
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...railProps, ...sceneryProps, ...fieldProps(builtGround(plots, LINEAGES, 2025, roads)), ...yardProps],
  // (the castle, the lake and the town; and in the first centuries the houses and fields south of the river)
  view: { target: [-20, 0, -80], distance: 390, azimuth: 0.45, polar: 1.02 },
};
