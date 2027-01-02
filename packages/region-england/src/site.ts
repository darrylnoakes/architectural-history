import type { Site } from '@ah/kit';
import { bypass } from './town/bypass';
import { DETAIL, PATCHES, relief } from './town/ground';
import { gardenProps } from './town/gardens';
import { groundProps } from './town/grounds';
import { houseProps } from './town/houses';
import { railwayProps } from './town/railway';
import { streetProps } from './town/street';
import { waterProps } from './town/water';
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
  props: [bypass.prop('bypass-bridge', 1972), ...railwayProps, ...waterProps, ...streetProps, ...houseProps, ...gardenProps, ...groundProps, ...woodProps],
  turbines: { since: 2001, at: [[330, -700], [420, -640], [500, -720]] },
  view: { target: [10, 0, 20], distance: 360, azimuth: 0.4, polar: 0.98 },
};
