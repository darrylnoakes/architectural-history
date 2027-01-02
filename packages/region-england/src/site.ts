import type { Site } from '@ah/kit';
import { backProps } from './town/backs';
import { burgageProps } from './town/burgage';
import { barrier, bypass } from './town/bypass';
import { pavingProps } from './town/centre';
import { DETAIL, PATCHES, relief } from './town/ground';
import { gardenProps } from './town/gardens';
import { groundProps } from './town/grounds';
import { houseProps } from './town/houses';
import { railwayProps } from './town/railway';
import { squareProps } from './town/square';
import { streetProps } from './town/street';
import { waterProps } from './town/water';
import { wharfProps } from './town/wharf';
import { woodProps } from './town/woods';
import { CENTRE, RADIUS, RIVER } from './town/plan';
import { SQUARES, roads } from './town/roads';

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: RIVER,
  relief,
  roads,
  squares: SQUARES,
  detail: DETAIL,
  detailPatches: PATCHES,
  // (the town plants every tree itself: town/woods.ts)
  trees: [],
  clearings: [...bypass.clearings(relief)],
  props: [bypass.prop('bypass-bridge', 1972), barrier, ...railwayProps, ...waterProps, ...wharfProps, ...streetProps, ...squareProps, ...pavingProps, ...burgageProps, ...houseProps, ...gardenProps, ...backProps, ...groundProps, ...woodProps],
  turbines: { since: 2001, at: [[330, -700], [420, -640], [500, -720]] },
  view: { target: [10, 0, 20], distance: 360, azimuth: 0.4, polar: 0.98 },
};
