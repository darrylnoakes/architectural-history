import { P, mix, smoothstep, type Site, type SiteProp } from '@ah/kit';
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
import { builtGround, fieldClearings, fieldProps } from './town/fields';
import { DETAIL, PATCHES } from './town/ground';
import { CANAL, GRAND, MOAT, RING, STREET, WATER, WALL } from './town/plan';
import { roads } from './town/roads';
import { mulberryClearings, railClearings, sceneryProps } from './town/scenery';
import { wardProps } from './town/wards';
import { CHANNELS, riverQuays, waterProps } from './town/water';
import { wallClearings, wallProps } from './town-walls';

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

/** Keep the woods out of the water: circles along every dug channel. */
function channelClearings(): { x: number; z: number; r: number }[] {
  const out: { x: number; z: number; r: number }[] = [];
  for (const c of CHANNELS) {
    const { x0, x1, z0, z1 } = c.dig;
    const w = x1 - x0;
    const d = z1 - z0;
    const r = Math.min(w, d) / 2 + 2;
    const step = Math.max(4, r);
    if (w >= d) for (let x = x0; x <= x1; x += step) out.push({ x, z: (z0 + z1) / 2, r });
    else for (let z = z0; z <= z1; z += step) out.push({ x: (x0 + x1) / 2, z, r });
  }
  for (let x = LAKE.x0 + 20; x < LAKE.x1; x += 30) for (let z = LAKE.z0 + 20; z < LAKE.z1; z += 30) out.push({ x, z, r: 26 });
  return out;
}

/**
 * The engine keeps its trees out of a circle round each plot that just covers the lineage's plot.
 * These buildings are larger than that (a tower is 30 m square on a house plot, the high-speed
 * station 90 m wide on a wharf's), so their real ground is cleared here: half the width and half the
 * depth of each, in the plot's own frame, by the start of the plot's id.
 */
const OVERSIZE: [string, number, number][] = [
  ['home-tower', 15, 15],
  ['station-coach', 23, 15],
  ['station-high-speed', 45, 26],
  ['market-mall', 35, 30],
  ['temple-new', 30, 40.5],
  ['stage-arts', 28, 25.5],
  ['yamen-civic', 40, 30],
  ['silk-filature', 25, 18.6],
  ['silk-state', 25, 20.3],
  ['silk-park', 30.3, 20.5],
  ['lane-unit', 22, 7],
  ['lane-estate', 22, 15],
  ['lane-village', 22.1, 12.2],
  ['farm-commune', 22, 18],
  ['inn-tower', 18, 18],
];
function oversizeClearings(): { x: number; z: number; r: number }[] {
  const out: { x: number; z: number; r: number }[] = [];
  for (const p of plots) {
    const big = OVERSIZE.find(([id]) => p.id.startsWith(id));
    if (!big) continue;
    const [, hw, hd] = big;
    // a row of circles along the longer side
    const turned = Math.abs(Math.sin(p.rotY)) > 0.5;
    const [hx, hz] = turned ? [hd, hw] : [hw, hd];
    const n = Math.max(1, Math.round(Math.max(hx, hz) / Math.min(hx, hz)));
    const long = Math.max(hx, hz);
    const r = Math.hypot(Math.min(hx, hz), long / n) + 2;
    for (let i = 0; i < n; i++) {
      const t = -long + ((2 * i + 1) * long) / n;
      out.push(hx >= hz ? { x: p.x + t, z: p.z, r } : { x: p.x, z: p.z + t, r });
    }
  }
  return out;
}

export const site: Site = {
  centre: [60, -60],
  radius: 600,
  river: { z: () => 0, half: 8 },
  relief: (x, z) => {
    // low hills far to the south-west, toward Lake Tai
    const d = Math.hypot(x + 950, z - 520);
    return 46 * (1 - smoothstep(0, 520, d));
  },
  roads,
  squares: [
    { x0: 430, x1: 510, z0: -71, z1: -25, since: 2008 }, // the civic square
  ],
  trees: [
    { kind: 'round', share: 4 },
    { kind: 'bush', share: 2 },
    { kind: 'pine', share: 1 },
    { kind: 'poplar', share: 1 },
  ],
  // the walled city, its moat, the west suburb and the Grand Canal beside it, the farms east of the moat
  detail: DETAIL,
  detailPatches: PATCHES,
  clearings: [...wallClearings, ...channelClearings(), ...fieldClearings(), ...railClearings, ...mulberryClearings, ...oversizeClearings()],
  props: [
    ...waterProps(plots, sizes, STRIPS),
    riverQuays(quaySpans(RING.west[1], RING.east[0]), 1050, 'quays-city'),
    riverQuays(quaySpans(MOAT.west[0] - 54 + 0.5, MOAT.west[0]), 1429, 'quays-suburb'),
    lake,
    ...wallProps,
    ...bridgeProps,
    ...fieldProps(BUILT),
    ...sceneryProps,
    // (last, so that the props above keep their places in the list, and with them their seeds)
    ...wardProps,
  ],
  view: { target: [-10, 0, -20], distance: 560, azimuth: 0.55, polar: 0.92 },
};

// the frame's numbers, for anyone reading the site
export const PLAN = { WALL, CANAL, GRAND, MOAT, RING, STREET };
