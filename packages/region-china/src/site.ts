import { P, mix, type Site, type SiteProp } from '@ah/kit';
import bridgeLineage from './lineages/bridge';
import farm from './lineages/farm';
import home from './lineages/home';
import inn from './lineages/inn';
import lane from './lineages/lane';
import mansion from './lineages/mansion';
import market from './lineages/market';
import pagoda from './lineages/pagoda';
import school from './lineages/school';
import silk from './lineages/silk';
import stage from './lineages/stage';
import station from './lineages/station';
import temple from './lineages/temple';
import wall from './lineages/wall';
import yamen from './lineages/yamen';
import { plots } from './plots';
import { bridgeProps } from './town/bridges';
import { builtGround, fieldProps, firstBuilt } from './town/fields';
import { DETAIL, PATCHES } from './town/ground';
import { CANAL, GRAND, MOAT, RING, STREET, WATER, WALL } from './town/plan';
import { CENTRE } from './town/grid';
import { river } from './town/river';
import { streetFlags, streetSlabs } from './town/paving';
import { roads } from './town/roads';
import { shoreProps } from './town/shore';
import { highwayProps, relief } from './town/highway';
import { countryProps, fertile, woodFloor } from './town/country';
import { takePlots } from './town/taken';
import { sceneryProps } from './town/scenery';
import { wardProps } from './town/wards';
import { riverQuays, waterProps } from './town/water';
import { wallProps } from './town-walls';

/*
 * The ground the town stands on: the flat, watery plain of Jiangnan. World axes: +x east, +z south.
 *
 * The site's one river is the main canal through the middle of the walled city, flowing east along
 * z = 0, 16 m wide; the bridge plots stand on it. The city is a rectangle 400 m east to west and
 * 467 m north to south between the lines of its wall (x -200 to 200, z -243.5 to 223.5), with a moat
 * 30 m wide all round. The Grand Canal comes down the west side 54 m outside the moat (x -328 to
 * -298) and turns east along the south side, where it is the moat (z 237.5 to 267.5). Inside the
 * walls a canal runs just inside the east and west walls and along the north and south ones, and
 * lesser canals run east-west behind the rows of houses: every channel but the river is dug by a prop
 * (town/water.ts). Streets run between the rows, with bridge props where they cross a canal
 * (town/bridges.ts). The plan's numbers are in town/plan.ts; the streets, with their years, in
 * town/roads.ts; the wall circuit in town-walls.ts; the fields and gardens on the ground not yet
 * built on in town/fields.ts; the rest of the scenery of each age in town/scenery.ts.
 *
 * The ground is level at y = 0 everywhere the town reaches (all water stands at y = -1.2, the river's
 * level); the only relief is a range of low hills far to the south-west, towards Lake Tai.
 */

/** Plots that dig a canal strip at their back edge, where the bank's stone facing is left off. */
const STRIPS = ['market', 'inn', 'lane', 'station', 'silk', 'wall', 'farm'];
const sizes: Record<string, [number, number]> = Object.fromEntries(
  [market, inn, lane, station, silk, wall, farm, bridgeLineage].map((l) => [l.id, l.plotSize]),
);

/** The ground each plot takes and from when, for the fields that are farmed until then (the museum is wider than its plot). */
const LINEAGES = [home, lane, mansion, temple, pagoda, yamen, market, silk, bridgeLineage, school, inn, stage, wall, station, farm];
const BUILT = builtGround(plots, LINEAGES, 2025, { 'school-museum': [50, 50] });

takePlots(plots, LINEAGES, (p, l) => [firstBuilt(p, l, 2025), p.until ?? Infinity]);

/** The main canal's stone quays inside the walls (and in the west suburb), from 1050, broken at the bridge plots. */
const BRIDGES_X = plots.filter((p) => p.lineage === 'bridge').map((p) => p.x);
function quaySpans(x0: number, x1: number): [number, number][] {
  let spans: [number, number][] = [[x0, x1]];
  for (const bx of BRIDGES_X) {
    const next: [number, number][] = [];
    for (const [a, c] of spans) {
      if (bx + 8 <= a || bx - 8 >= c) next.push([a, c]);
      else {
        if (bx - 8 > a) next.push([a, bx - 8]);
        if (bx + 8 < c) next.push([bx + 8, c]);
      }
    }
    spans = next;
  }
  return spans;
}

/** The lake of the new district, 2007, with the new temple to its west and villas along its south. */
const LAKE = { x0: 470, x1: 620, z0: 85, z1: 185 };
const lake: SiteProp = {
  id: 'district-lake',
  since: 2007,
  build(b) {
    const { x0, x1, z0, z1 } = LAKE;
    b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 2.4, { slope: 3, color: mix(P.mud, P.paddyWater, 0.4) });
    b.box(x1 - x0 - 3.2, 0.04, z1 - z0 - 3.2, P.water, { at: [(x0 + x1) / 2, WATER - 0.04, (z0 + z1) / 2], mat: 'glass', jitter: false });
    // a promenade along the north shore, in front of the arts centre
    b.box(x1 - x0, 0.08, 4, P.paving, { at: [(x0 + x1) / 2, 0, z0 - 2.4], jitter: false });
    for (let x = x0 + 6; x < x1; x += 14) b.tree(b.range(5, 7), { kind: 'round', at: [x, 0, z0 - 6] });
  },
};

export const site: Site = {
  centre: CENTRE,
  radius: 600,
  river,
  relief,
  fertile,
  // leaf mould and moss under the copses
  woodFloor: { color: 0x788150, at: woodFloor },
  roads,
  squares: [
    { x0: 430, x1: 510, z0: -71, z1: -25, since: 2008 }, // the civic square
  ],
  // (every tree is planted by the site itself, as its own cheap woods)
  trees: [],
  // the walled city, its moat, the west suburb and the Grand Canal beside it, the farms east of the moat
  detail: DETAIL,
  detailPatches: PATCHES,
  props: [
    ...waterProps(plots, sizes, STRIPS),
    riverQuays(quaySpans(RING.west[1], RING.east[0]), 1050, 'quays-city'),
    riverQuays(quaySpans(MOAT.west[0] - 54 + 0.5, MOAT.west[0]), 1429, 'quays-suburb'),
    riverQuays(quaySpans(MOAT.east[1], 640), 2007, 'quays-district'),
    lake,
    ...wallProps,
    ...bridgeProps,
    ...fieldProps(BUILT),
    ...sceneryProps,
    ...highwayProps,
    ...countryProps(),
    // (last, so that the props above keep their places in the list, and with them their seeds)
    ...wardProps,
    streetFlags,
    streetSlabs,
    ...shoreProps,
  ],
  view: { target: [-60, 0, 40], distance: 620, azimuth: -0.5, polar: 0.95 },
};

// the frame's numbers, for anyone reading the site
export const PLAN = { WALL, CANAL, GRAND, MOAT, RING, STREET };
