import { P, mix, type Site, type SiteProp, type StreetSurface } from '@ah/kit';
import { laid } from './town/bend';
import { CENTRE, DETAIL, PATCHES, RADIUS } from './town/ground';
import { highwayProps, relief } from './town/highway';
import { fertile, river } from './town/plan';
import { railProps } from './town/railway';
import { corners, roads } from './town/roads';
import { southProps } from './town/southside';
import { sceneryProps } from './town/scenery';
import { wallProps } from './town/walls';
import { waterProps } from './town/water';
import { countryProps } from './town/country'; // (last: it takes the ground that the others have left)

/** The roads for carriages and the colony's streets: made with broken stone from the first. */
const CARRIAGE = /^(trunk|jaffa|jerusalem)-road|^(avenue|colony-street|station-street)/;
/** The roads of broken stone are tarred about 1930 (the year is a guess), the rest of the streets after 1948. */
const surface = (id: string, year: number): StreetSurface | undefined =>
  year < 1856 || year >= 1948 ? undefined : CARRIAGE.test(id) ? (year >= 1930 ? 'tarmac' : undefined) : year < 1926 ? 'mud' : undefined;

/** Faces that lie against other solids are left out of the props too. */
const light = (p: SiteProp): SiteProp => ({ ...p, build: (b, at) => p.build(b.skipHidden(), at) });

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river,
  relief,
  fertile,
  grass: mix(P.summerGrass, mix(P.rendzinaSoil, P.bathaScrub, 0.5), 0.5),
  barren: [P.rendzinaSoil, P.bathaScrub, P.mizziLimestone],
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  roadStep: 10,
  // the soil is chalky, and so is the dust of the roads; the lanes of the old town had none but earth till the 1920s
  streets: { earth: mix(P.rendzinaSoil, mix(P.mudPlasterLevant, P.nariChalk, 0.4), 0.45), stone: mix(P.rendzinaSoil, P.mizziLimestone, 0.3), surface },
  squares: corners,
  trees: [],
  // props draw their chances from their place in this list: add new ones at the end of their own list, not in between
  props: [...waterProps, ...wallProps, ...railProps, ...highwayProps, ...southProps, ...sceneryProps.map(laid), ...countryProps.map(laid)].map(light),
  view: { target: [50, 4, -60], distance: 370, azimuth: -2.6, polar: 1 },
};
