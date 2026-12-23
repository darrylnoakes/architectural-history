import { P, car, lamp, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { boat } from '../lineages/bridge/shared';
import { mulberryRow } from '../lineages/farm/shared';
import { bicycleRow, track } from '../lineages/station/shared';
import { CANAL, GATE, GRAND, OUT, RING, STREET, WALL } from './plan';

/*
 * The things in the landscape that are not plots, by age: the railway and the high-speed line, boats
 * on every water, mulberry rows, wells, the memorial archways, trees along the canals and the new
 * streets, lamps, bicycles, cars and signs. (The fields and gardens of the open ground inside the
 * walls are in fields.ts.) All cheap: boxes merged by material, a few hundred trees, no more than a
 * few dozen cars.
 *
 * Nothing here may lie across a plot, a street or a canal: `tools/site-audit.ts` in apps/town draws
 * the plan of any year and lists what does. It cannot see a thin post, though, and it expects street
 * furniture on streets, so the lamps, poles, cars and bicycles are placed by these rules: nothing
 * stands along a street before that street is laid (roads.ts has the years) or after it has gone;
 * posts stand on the pavement and boards behind it; nothing is parked across the mouth of a side
 * street or the line of a crossing.
 */

type XZ = [number, number];
const prop = (id: string, since: number | undefined, until: number | undefined, build: (b: Builder) => void): SiteProp => {
  const p: SiteProp = { id, build: (b) => build(b) };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};

// ================================================================== the railway (1906) and the high-speed line (2011)

/** The station plot draws its own tracks over its width (x -78 to -32); the rail bridge crosses the Grand Canal. */
const RAIL_GAPS: XZ[] = [
  [GRAND.west[0] - 2, GRAND.west[1] + 2],
  [-78, -32],
];
function railRuns(x0: number, x1: number, gaps: XZ[]): XZ[] {
  let runs: XZ[] = [[x0, x1]];
  for (const [a, b] of gaps) {
    const next: XZ[] = [];
    for (const [c, d] of runs) {
      if (b <= c || a >= d) next.push([c, d]);
      else {
        if (a > c) next.push([c, a]);
        if (b < d) next.push([b, d]);
      }
    }
    runs = next;
  }
  return runs;
}

/** Sleepers are drawn near the station only; out on the line, where they cannot be told apart, ballast and rails. */
const SLEEPERS: XZ = [-260, 160];
function plainTrack(b: Builder, z: number, x0: number, x1: number): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.24, 2.3, mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25), { at: [xc, 0, z], jitter: false });
  for (const s of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, 0.24, z + (s * 1.435) / 2], jitter: false });
}
const railway = prop('railway', 1906, undefined, (b) => {
  for (const [a, c] of railRuns(-900, 900, RAIL_GAPS)) {
    for (const z of OUT.railZ) {
      const near: XZ = [Math.max(a, SLEEPERS[0]), Math.min(c, SLEEPERS[1])];
      if (near[0] < near[1]) track(b, z, near[0], near[1]);
      if (a < near[0] || near[0] >= near[1]) plainTrack(b, z, a, Math.min(c, near[0] < near[1] ? near[0] : c));
      if (near[0] < near[1] && c > near[1]) plainTrack(b, z, near[1], c);
    }
  }
  // telegraph poles along the line, north side
  for (let x = -880; x <= 880; x += 45) {
    if (x > -82 && x < -28) continue;
    b.cyl(0.11, 7.5, P.oakDark, { at: [x, 0, OUT.railZ[1] - 4.5], segs: 5, rTop: 0.08, jitter: false });
    b.box(1.4, 0.1, 0.1, P.oakDark, { at: [x, 7.0, OUT.railZ[1] - 4.5], jitter: false });
  }
});

/**
 * The level crossing where the north road of 1953 crosses the two tracks: a deck of concrete slabs
 * level with the rail heads, ramped at each side, a boom on each approach (drawn raised) and the
 * crossing keeper's hut.
 */
const RAIL_TOP = 0.43;
const levelCrossing = prop('level-crossing-north-road', 1953, undefined, (b) => {
  const x = OUT.northRoad;
  const [zs, zn] = OUT.railZ; // the south track and the north one
  const slab = mix(P.concrete, P.concreteDark, 0.45);
  const W = 10.4; // the carriageway and both pavements
  const z0 = zn - 1.5;
  const z1 = zs + 1.5;
  b.box(W, RAIL_TOP, z1 - z0, slab, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (const s of [-1, 1]) {
    const edge = s > 0 ? z1 : z0;
    b.box(W, RAIL_TOP * 0.66, 0.7, slab, { at: [x, 0, edge + s * 0.35], jitter: false });
    b.box(W, RAIL_TOP * 0.33, 0.7, slab, { at: [x, 0, edge + s * 1.05], jitter: false });
  }
  // the rails run through the deck in their grooves
  for (const z of OUT.railZ) for (const t of [-1, 1]) b.box(W, 0.02, 0.1, P.steel, { at: [x, RAIL_TOP, z + t * 0.7175], jitter: false });
  // a boom on the left of each approach, raised, striped red and white
  for (const s of [-1, 1]) {
    const px = x - s * 4.6;
    const pz = (s > 0 ? z1 : z0) + s * 2.2;
    b.box(0.5, 1.1, 0.5, P.concreteWhite, { at: [px, 0, pz], jitter: false });
    for (let i = 0; i < 6; i++) {
      const a = [px + s * (0.25 + i * 0.35), 1.0 + i * 1.1, pz] as [number, number, number];
      const c = [px + s * (0.25 + (i + 1) * 0.35), 1.0 + (i + 1) * 1.1, pz] as [number, number, number];
      b.beam(a, c, 0.12, 0.12, i % 2 ? P.white : P.sloganRed);
    }
  }
  // the keeper's hut, east of the road on the town side
  const hx = x + 8.2;
  const hz = z1 + 4.2;
  b.box(2.8, 2.5, 2.6, P.cementRender, { at: [hx, 0, hz], jitter: false });
  b.box(3.3, 0.14, 3.1, P.greyTile, { at: [hx, 2.5, hz], jitter: false });
  b.panel(0.8, 1.9, mix(P.doorRed, P.castIron, 0.5), { at: [hx - 1.41, 0, hz + 0.5], facing: '-x' });
  b.panel(0.9, 0.8, P.windowDark, { at: [hx - 1.41, 1.2, hz - 0.6], facing: '-x' });
  b.panel(1.2, 0.8, P.windowDark, { at: [hx, 1.2, hz - 1.31], facing: '-z' });
  b.collider(2.8, 2.6, { at: [hx, 0, hz] });
});

/** Keep the woods off the line: the engine's trees know the roads and the plots, not the tracks or the viaduct. */
export const railClearings: { x: number; z: number; r: number }[] = [];
for (let x = -560; x <= 680; x += 5) railClearings.push({ x, z: (OUT.railZ[0] + OUT.railZ[1]) / 2, r: 4.6 });
for (let x = -330; x <= 450; x += 9) railClearings.push({ x, z: -607.3, r: 9.2 });

const HSR = { z: -590, slab: 4.6, z0: -614.3, z1: -600.25, tracks: [-602, -607] };
const viaduct = prop('high-speed-viaduct', 2011, undefined, (b) => {
  const concrete = mix(P.concrete, P.concreteWhite, 0.3);
  for (const s of [-1, 1]) {
    const x0 = s * 45;
    const x1 = s * 900;
    const L = Math.abs(x1 - x0);
    const xc = (x0 + x1) / 2;
    b.box(L, HSR.slab - 3.0, HSR.z1 - HSR.z0, concrete, { at: [xc, 3.0, (HSR.z0 + HSR.z1) / 2], jitter: false });
    b.box(L, 0.9, 0.35, concrete, { at: [xc, HSR.slab, HSR.z0 + 0.18], jitter: false });
    for (const z of HSR.tracks) {
      b.box(L, 0.2, 2.8, mix(P.concrete, P.concreteDark, 0.3), { at: [xc, HSR.slab, z], jitter: false });
      for (const t of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, HSR.slab + 0.2, z + t * 0.7175], jitter: false });
      b.box(L, 0.04, 0.04, P.black, { at: [xc, HSR.slab + 5.7, z], jitter: false });
    }
    for (let x = x0 + s * 16; Math.abs(x) < 900; x += s * 32) {
      b.box(2.4, 3.0, 9.0, tint(concrete, -0.06), { at: [x, 0, -607], jitter: false });
      b.collider(2.4, 9.0, { at: [x, 0, -607] });
    }
    for (let x = x0 + s * 24; Math.abs(x) < 900; x += s * 48) b.box(0.3, 7.0, 0.3, P.steel, { at: [x, HSR.slab, HSR.z0 + 0.25], jitter: false });
  }
});
viaduct.solid = true;

// ================================================================== boats

type Kind = 'dugout' | 'covered' | 'sampan' | 'barge';
/** Boats moored or under way: [x, z, along x?]. */
const MOAT_BOATS: [number, number, boolean][] = [
  [-229, -200, false], [-226, -40, false], [-231, 70, false], [-228, 170, false],
  [229, -150, false], [226, 40, false], [-120, -272, true], [80, -270, true], [160, -275, true],
];
const GRAND_BOATS: [number, number, boolean][] = [
  [-313, -420, false], [-318, -230, false], [-309, -120, false], [-314, -30, false], [-311, 60, false], [-316, 160, false],
  [-260, 252, true], [-120, 255, true], [-10, 248, true], [120, 256, true], [300, 250, true], [480, 254, true], [640, 249, true],
];
const CANAL_BOATS: [number, number, boolean][] = [
  [-120, (CANAL.N1[0] + CANAL.N1[1]) / 2 + 2, true], [60, (CANAL.N1[0] + CANAL.N1[1]) / 2 - 2, true],
  [-100, (CANAL.S1[0] + CANAL.S1[1]) / 2, true], [100, (CANAL.S1[0] + CANAL.S1[1]) / 2, true],
  [-60, (CANAL.N5[0] + CANAL.N5[1]) / 2, true], [20, (CANAL.S5[0] + CANAL.S5[1]) / 2, true],
  [(RING.west[0] + RING.west[1]) / 2, -150, false], [(RING.east[0] + RING.east[1]) / 2, 140, false],
];

function boats(b: Builder, list: [number, number, boolean][], kinds: Kind[]): void {
  list.forEach(([x, z, alongX], i) => {
    const kind = kinds[i % kinds.length];
    if (alongX) boat(b, kind, [x, 0, z], i % 2 === 1);
    else b.group({ at: [x, 0, z], rotY: Math.PI / 2 }, () => boat(b, kind, [0, 0, 0], i % 2 === 1));
  });
}

/**
 * The ferry over the main canal east of the moat, where the path along the moat's bank comes down to
 * the water on each side: a timber staging on each bank and a sampan to scull across. It plies from
 * the Han, when farms stand on both banks, until the road bridge of 1966.
 */
const FERRY_TIMBER = mix(P.oak, P.tungOilWood, 0.4);
const ferry = prop('boats-ferry-east', 100, 1966, (b) => {
  const x = OUT.eastRoad;
  for (const s of [-1, 1]) {
    b.box(2.2, 0.12, 4.6, FERRY_TIMBER, { at: [x, -0.75, s * 9.2], jitter: false });
    for (const px of [-0.9, 0.9]) for (const pz of [7.3, 9.2, 11.1]) b.cyl(0.1, 1.7, tint(FERRY_TIMBER, -0.12), { at: [x + px, -2.4, s * pz], segs: 5, jitter: false });
    // plank steps up the bank to the path
    b.box(1.4, 0.1, 0.9, FERRY_TIMBER, { at: [x, -0.5, s * 11.9], jitter: false });
    b.box(1.4, 0.1, 0.9, FERRY_TIMBER, { at: [x, -0.25, s * 12.7], jitter: false });
  }
  b.group({ at: [x + 2.1, 0, -4.2], rotY: Math.PI / 2 }, () => boat(b, 'sampan', [0, 0, 0]));
});

const boatProps: SiteProp[] = [
  ferry,
  prop('boats-village', -600, -514, (b) => boats(b, [[-150, 0, true], [-30, -2, true], [80, 2, true]], ['dugout'])),
  prop('boats-early', -514, 610, (b) => {
    boats(b, MOAT_BOATS, ['dugout', 'sampan']);
    boats(b, CANAL_BOATS.slice(0, 4), ['dugout', 'sampan']);
  }),
  prop('boats-imperial', 610, 1958, (b) => {
    boats(b, MOAT_BOATS, ['sampan', 'covered']);
    boats(b, GRAND_BOATS, ['covered', 'sampan', 'covered']);
    boats(b, CANAL_BOATS, ['covered', 'sampan']);
  }),
  prop('boats-barges', 1958, 2000, (b) => {
    boats(b, MOAT_BOATS.slice(0, 5), ['sampan', 'barge']);
    boats(b, GRAND_BOATS, ['barge', 'barge', 'sampan']);
    boats(b, CANAL_BOATS.slice(0, 5), ['sampan']);
  }),
  prop('boats-tourist', 2000, undefined, (b) => {
    boats(b, MOAT_BOATS.slice(0, 6), ['covered']);
    boats(b, GRAND_BOATS, ['barge', 'barge', 'barge', 'covered']);
    boats(b, CANAL_BOATS, ['covered']);
  }),
];

// ================================================================== mulberries

/** Mulberry rows in the farmland, from the Ming boom in silk until the communes. */
const MULBERRY = {
  // south of the Grand Canal: between the farms that back on it, and beyond the farms across the road
  near: { z: [277, 287], spans: [[-330, -252], [-209, -181], [-139, -111], [-69, -41], [1, 38], [52, 89], [131, 159], [201, 250]] as XZ[] },
  far: { z: [339, 347], spans: [[-180, -70], [-40, 38], [52, 130]] as XZ[] },
  // east of the moat, behind the farms on the road: clear of the east gate's road and the mission college
  east: { x: [296, 304, 312], spans: [[-180, -128], [40, 82], [94, 175]] as XZ[] },
};
const mulberries = prop('mulberries', 1550, 1958, (b) => {
  for (const rows of [MULBERRY.near, MULBERRY.far]) for (const z of rows.z) for (const [x0, x1] of rows.spans) mulberryRow(b, [x0, z], [x1, z], 3.0, { s: 0.9 });
  for (const x of MULBERRY.east.x) for (const [z0, z1] of MULBERRY.east.spans) mulberryRow(b, [x, z0], [x, z1], 3.2, { s: 0.9 });
});

/** Keep the woods out of the mulberry rows (the ground is the growers', before the rows and after). */
export const mulberryClearings: { x: number; z: number; r: number }[] = [];
for (const rows of [MULBERRY.near, MULBERRY.far]) {
  const zc = (rows.z[0] + rows.z[1]) / 2;
  const r = (rows.z[1] - rows.z[0]) / 2 + 4;
  for (const [x0, x1] of rows.spans) for (let x = x0; x <= x1 + 3; x += 6) mulberryClearings.push({ x: Math.min(x, x1), z: zc, r });
}
for (const [z0, z1] of MULBERRY.east.spans) for (let z = z0; z <= z1 + 4; z += 8) mulberryClearings.push({ x: MULBERRY.east.x[1], z: Math.min(z, z1), r: 12.5 });

// ================================================================== trees

/** Willows and camphors along the canals inside the walls (kept clear of the plots). */
const canalTrees = prop('trees-canals', -514, undefined, (b) => {
  const spots: XZ[] = [];
  // along the main canal, between the quays and the bank streets
  for (let x = -170; x <= 170; x += 23) if (![-145, -55, 45, 135].some((s) => Math.abs(s - x) < 12)) spots.push([x, -15.5], [x + 11, 15.5]);
  // along the ring canals, at the foot of the wall, but not in the gateways
  const clear = (z: number, gates: number[]) => Math.abs(z) > 24 && gates.every((g) => Math.abs(z - g) > 24);
  for (let z = -210; z <= 195; z += 26) {
    if (clear(z, [GATE.west.z])) spots.push([-188.6, z]);
    if (clear(z + 13, [GATE.east.z, GATE.rebuilt.z])) spots.push([188.6, z + 13]);
  }
  for (const [x, z] of spots) b.tree(Math.abs(x) > 180 ? b.range(4.5, 6) : b.range(6, 9), { kind: 'round', at: [x, 0, z] });
});

/** Plane trees along the boulevards on the line of the wall, 1958. */
const boulevardTrees = prop('trees-boulevards', 1958, undefined, (b) => {
  for (let x = -190; x <= 190; x += 16) {
    if (Math.abs(x - 45) < 10 || Math.abs(x + 55) < 10) continue;
    b.tree(b.range(7, 10), { kind: 'round', at: [x, 0, WALL.north - 6] });
    b.tree(b.range(7, 10), { kind: 'round', at: [x, 0, WALL.south + 6] });
  }
  for (let z = -230; z <= 210; z += 16) {
    if (Math.abs(z) < 24 || Math.abs(z - STREET.S2) < 10) continue;
    if (z < -200 || z > -30) b.tree(b.range(7, 10), { kind: 'round', at: [WALL.east + 6, 0, z] });
    if (z < -176 || z > 24) b.tree(b.range(7, 10), { kind: 'round', at: [WALL.west - 6, 0, z] });
  }
});

/** Street trees of the new district, each row planted with its street: the park road, the temple road, the avenue. */
const districtTrees: SiteProp[] = [
  prop('trees-district', 2000, undefined, (b) => {
    // (a gap where the street east of the civic centre comes in, x 520)
    for (let x = 270; x <= 640; x += 18) if (Math.abs(x - 520) > 7) b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, -245 + 6] });
  }),
  prop('trees-temple-road', 2007, undefined, (b) => {
    for (let x = 270; x < 455; x += 18) b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, 184 - 6] });
  }),
  prop('trees-avenue', 2008, undefined, (b) => {
    for (let x = 342; x <= 640; x += 18) b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, -75 + 6] });
    for (let z = -235; z <= -85; z += 18) b.tree(b.range(6, 8), { kind: 'round', at: [526, 0, z] });
  }),
];

// ================================================================== the street furniture of each age

/**
 * Wells at the street corners inside the walls, from the Tang: each in the corner of a crossing, on
 * the street, as public wells stood while the streets were for walkers and the freight went by
 * boat. They are filled and metalled over when the streets are widened for wheels in 1912 (the
 * corner houses leave no room for them beside the carriageway).
 */
const [sx1, sx2, sx3, sx4] = STREET.x;
const WELLS: XZ[] = [
  [sx1, STREET.N2], [sx2, STREET.N2], [sx3, STREET.N2], [sx4, STREET.N2],
  [sx1, STREET.S2], [sx2, STREET.S2], [sx3, STREET.S2], [sx4, STREET.S2],
  [sx2, STREET.S4], [sx3, STREET.S4],
];
// (from the Song: while the wards were walled a crossing was a blank corner of two ward walls, and each house had its own well)
const wells = prop('wells', 907, 1912, (b) => {
  for (const [cx, cz] of WELLS) {
    // the south-west corner of the crossing (the lanes are narrower)
    const x = cx - 2.6;
    const z = cz + (cz === STREET.S4 ? 1.6 : 2.6);
    b.cyl(0.55, 0.6, P.jinshanGranite, { at: [x, 0, z], segs: 8, jitter: false });
    b.cyl(0.38, 0.62, P.black, { at: [x, 0, z], segs: 8, jitter: false });
    b.box(1.6, 0.05, 1.6, tint(P.jinshanGranite, 0.05), { at: [x, 0, z], jitter: false });
  }
});

/** A memorial archway (paifang) of granite over a street: four posts, beams and a little tiled roof. */
function paifang(b: Builder, at: XZ, rotY: number, w = 9): void {
  b.group({ at: [at[0], 0, at[1]], rotY }, () => {
    const stone = mix(P.jinshanGranite, P.qingLimestone, 0.2);
    for (const x of [-w / 2, -w / 6, w / 6, w / 2]) {
      const h = Math.abs(x) > w / 3 ? 5.2 : 6.4;
      b.box(0.5, h, 0.5, stone, { at: [x, 0, 0], jitter: false });
      b.box(0.9, 0.7, 1.4, tint(stone, -0.05), { at: [x, 0, 0], jitter: false });
    }
    b.box(w + 0.8, 0.5, 0.45, stone, { at: [0, 4.4, 0], jitter: false });
    b.box(w / 3 + 0.8, 0.6, 0.45, stone, { at: [0, 5.6, 0], jitter: false });
    b.box(w / 3 - 0.4, 0.9, 0.2, tint(stone, 0.06), { at: [0, 4.9, 0], jitter: false });
    b.box(w / 3 + 1.6, 0.35, 1.3, P.greyTile, { at: [0, 6.4, 0], jitter: false });
    b.box(w / 3 + 1.0, 0.25, 0.8, P.greyTile, { at: [0, 6.75, 0], jitter: false });
  });
}
const archways: SiteProp[] = [
  // on the west gate road by the temple, on the market street, and at the foot of the crossing bridge
  prop('archway-temple', 1450, 1966, (b) => paifang(b, [-121, STREET.N2], 0)),
  prop('archway-market', 1520, undefined, (b) => paifang(b, [-55, STREET.S2], Math.PI / 2)),
  prop('archway-school', 1474, 1966, (b) => paifang(b, [68, STREET.S4], 0, 7)),
];

/**
 * Street lamps: electric ones on the main streets from 1912, tall modern ones from the 1980s. In the
 * old town the houses come right up to the street, so the posts stand at its very edge.
 */
/** `skip`: places where a house's eaves come out to the kerb. */
function lampsAlongX(b: Builder, z: number, x0: number, x1: number, step: number, style: 'gas' | 'modern', side: number, skip: number[] = []): void {
  for (let x = x0; x <= x1; x += step) {
    if (STREET.x.some((s) => Math.abs(s - x) < 6) || skip.includes(x)) continue;
    lamp(b, style, [x, 0, z + side], side > 0 ? Math.PI : 0);
  }
}
/** Not on the main canal's banks, in the mouth of a cross street or over a canal that the street bridges. */
const CROSS_STREETS = [STREET.bankN, STREET.bankS, STREET.N2, STREET.N4, STREET.S2, STREET.S4];
const CROSS_CANALS = [CANAL.N1, CANAL.N3, CANAL.N5, CANAL.S1, CANAL.S3, CANAL.S5];
function lampsAlongZ(b: Builder, x: number, z0: number, z1: number, step: number, style: 'gas' | 'modern', side: number): void {
  for (let z = z0; z <= z1; z += step) {
    if (Math.abs(z) < 22) continue;
    if (CROSS_STREETS.some((s) => Math.abs(s - z) < 7) || CROSS_CANALS.some(([a, c]) => z > a - 1.5 && z < c + 1.5)) continue;
    lamp(b, style, [x + side, 0, z], side > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
}
const lamps: SiteProp[] = [
  prop('lamps-old-town', 1912, undefined, (b) => {
    // (none in front of the yamen's gate, x -5)
    lampsAlongX(b, STREET.bankN, -170, -26, 24, 'gas', -3.8);
    lampsAlongX(b, STREET.bankN, 22, 170, 24, 'gas', -3.8, [118]);
    lampsAlongX(b, STREET.bankS, -170, 170, 24, 'gas', 3.8);
    lampsAlongX(b, STREET.S2, -170, 170, 26, 'gas', -3.8);
    lampsAlongX(b, STREET.N2, -170, 70, 26, 'gas', 3.8, [64]);
    lampsAlongZ(b, -55, -216, 195, 26, 'gas', 3.8);
    lampsAlongZ(b, 45, -216, 205, 26, 'gas', -3.8);
  }),
  prop('lamps-station', 1912, undefined, (b) => lampsAlongX(b, OUT.stationRoad, -290, 250, 30, 'gas', 4.8)),
  prop('lamps-boulevards', 1980, undefined, (b) => {
    lampsAlongX(b, WALL.north, -195, 195, 32, 'modern', 4.8);
    lampsAlongX(b, WALL.south, -195, 195, 32, 'modern', -4.8);
    // the north road as far as the workers' villages (the old road north from the station went in 1906)
    lampsAlongZ(b, OUT.northRoad, -448, -340, 34, 'modern', -4.8);
  }),
  prop('lamps-district', 2000, undefined, (b) => lampsAlongX(b, -245, 265, 650, 30, 'modern', 4.8)),
  prop('lamps-temple-road', 2007, undefined, (b) => lampsAlongX(b, 184, 265, 455, 30, 'modern', -4.8)),
  prop('lamps-avenue', 2008, undefined, (b) => {
    // not in the mouth of the street east of the civic centre (x 520)
    lampsAlongX(b, -75, 340, 490, 30, 'modern', -4.8);
    lampsAlongX(b, -75, 550, 630, 30, 'modern', -4.8);
  }),
  prop('lamps-high-speed', 2011, undefined, (b) => {
    lampsAlongZ(b, OUT.northRoad, -550, -482, 34, 'modern', -4.8);
    // along the station's two roads, clear of its front (x -45 to 45)
    lampsAlongX(b, -570, -195, -60, 34, 'modern', 4.8);
    lampsAlongX(b, -570, 77, 195, 34, 'modern', 4.8);
  }),
];

/** Wooden electricity poles along the old streets, 1930 to 2000, when the wires went underground. */
const poles = prop('poles', 1930, 2000, (b) => {
  const pole = (x: number, z: number) => {
    b.cyl(0.12, 8.0, mix(P.oakDark, P.concreteDark, 0.3), { at: [x, 0, z], segs: 5, rTop: 0.09, jitter: false });
    b.box(1.6, 0.1, 0.1, P.oakDark, { at: [x, 7.4, z], jitter: false });
  };
  for (let x = -165; x <= 165; x += 30) if (!STREET.x.some((s) => Math.abs(s - x) < 6)) pole(x, STREET.S2 + 3.8);
  // the station road's north side, but not in front of the station (x -78 to -32) or where the north road leaves
  for (let x = -280; x <= 240; x += 40) if ((x < -82 || x > -28) && Math.abs(x - OUT.northRoad) > 6) pole(x, OUT.stationRoad - 4.6);
});
/** And along the north road from 1953, clear of the tracks and the two lanes. */
const polesNorthRoad = prop('poles-north-road', 1953, 2000, (b) => {
  for (const z of [-352, -385, -418, -451]) {
    b.cyl(0.12, 8.0, mix(P.oakDark, P.concreteDark, 0.3), { at: [OUT.northRoad - 4.6, 0, z], segs: 5, rTop: 0.09, jitter: false });
    b.box(0.1, 0.1, 1.6, P.oakDark, { at: [OUT.northRoad - 4.6, 7.4, z], jitter: false });
  }
});

/** Bicycles parked by the station, the market and the factories, 1958 to 2005. */
const bicycles = prop('bicycles', 1958, 2005, (b) => {
  // on the pavement across the road from the station
  bicycleRow(b, -76, -60, OUT.stationRoad + 4.1);
  bicycleRow(b, -48, -34, OUT.stationRoad + 4.1);
  bicycleRow(b, -50, -30, 27.4);
  bicycleRow(b, -24, -6, 83.6);
  bicycleRow(b, -235, -205, -400 + 4);
  // on the pavement in front of the workers' club
  bicycleRow(b, -62, -46, -473.2);
});

/** Cars: a few from the 1990s, crowds of them from 2005. */
const CAR_COLOURS = [P.white, P.black, 0x9a9da0, 0x2f466b, 0xb5443a, 0xd8d2c4, 0x3c3f44];
function parkRow(b: Builder, x0: number, x1: number, z: number, rotY: number, step = 3.0, fill = 0.75): void {
  let i = 0;
  for (let x = x0; x <= x1; x += step) {
    if (b.chance(fill)) car(b, 'modern', CAR_COLOURS[i++ % CAR_COLOURS.length], [x, 0, z], rotY);
  }
}
/** `mouths`: the z of side streets on this kerb, whose mouths are kept clear. */
function parkRowZ(b: Builder, x: number, z0: number, z1: number, rotY: number, step = 3.0, fill = 0.75, mouths: number[] = []): void {
  let i = 0;
  for (let z = z0; z <= z1; z += step) {
    if (mouths.some((m) => Math.abs(m - z) < 7.5)) continue;
    if (b.chance(fill)) car(b, 'modern', CAR_COLOURS[i++ % CAR_COLOURS.length], [x, 0, z], rotY);
  }
}
const cars: SiteProp[] = [
  prop('cars-early', 1990, 2005, (b) => {
    // at the station road's kerb, west of the bicycles
    car(b, 'sixties', 0x2f466b, [-100, 0, -330.6], Math.PI / 2);
    // the committee's car, on the paving in front of its block
    car(b, 'sixties', P.black, [12, 0, -58.2], Math.PI / 2);
    // at the kerb of the road east of the moat (the park road is not laid until 1994) and of the suburb's street
    car(b, 'modern', 0xd8d2c4, [OUT.eastRoad - 2.5, 0, -200], 0);
    car(b, 'modern', P.white, [OUT.suburbX + 2.5, 0, -40], 0);
  }),
  prop('cars-new', 2005, undefined, (b) => {
    // at the kerb along the station road and the south boulevard, clear of the lamps on the verge
    parkRow(b, -200, -150, OUT.stationRoad + 2.5, Math.PI / 2, 5.5, 0.45);
    parkRow(b, -20, 36, OUT.stationRoad + 2.5, Math.PI / 2, 5.5, 0.45);
    parkRow(b, -180, -70, WALL.south - 2.5, -Math.PI / 2, 6, 0.5);
    // at the kerb of the road along the east moat, clear of the streets that leave it
    parkRowZ(b, OUT.eastRoad + 2.5, -320, -40, 0, 8, 0.3, [-245, -211, -150, -75]);
    parkRowZ(b, OUT.eastRoad - 2.5, 30, 230, Math.PI, 8, 0.3, [STREET.S2]);
  }),
  // the arts centre's car park, north of it, 2007
  prop('cars-arts-centre', 2007, undefined, (b) => parkRow(b, 486, 534, 31.5 + 1.8, 0, 2.8, 0.7)),
  // the square of the civic centre, 2008
  prop('cars-civic-square', 2008, undefined, (b) => {
    parkRow(b, 434, 506, -30, 0, 2.8, 0.5);
    parkRow(b, 434, 506, -36, Math.PI, 2.8, 0.4);
  }),
  // the forecourt of the high-speed station, 2011: bays behind the pavement of its two roads
  prop('cars-high-speed', 2011, undefined, (b) => {
    parkRow(b, -150, -60, -570 + 7.6, 0, 2.8, 0.45);
    parkRow(b, 60, 150, -570 + 7.6, 0, 2.8, 0.45);
  }),
];

/** Advertising hoardings and a red slogan board, by age: behind the pavement, facing the road. */
function board(b: Builder, at: XZ, rotY: number, w: number, h: number, color: number, y = 4, glow = false): void {
  b.group({ at: [at[0], 0, at[1]], rotY }, () => {
    for (const x of [-w / 3, w / 3]) b.box(0.25, y, 0.25, P.steel, { at: [x, 0, 0], jitter: false });
    b.box(w, h, 0.25, P.steel, { at: [0, y, 0], jitter: false });
    b.panel(w - 0.3, h - 0.3, color, { at: [0, y + h / 2, 0.14], facing: '+z', glow });
  });
}
const signs: SiteProp[] = [
  prop('slogan-board', 1966, 1979, (b) => board(b, [-30, -328.4], 0, 12, 2.4, P.sloganRed, 3)),
  prop('hoardings', 1995, undefined, (b) => {
    board(b, [262, -290], -Math.PI / 2, 10, 4, P.cladBlue, 6, true);
    board(b, [600, -251], 0, 12, 4, P.cladRed, 7, true);
    board(b, [262, 200], -Math.PI / 2, 10, 4, P.cladYellow, 6, true);
    board(b, [-150, -328.4], 0, 10, 3.5, P.cladGreen, 5, true);
  }),
];

/** The square in front of the civic centre: paving bands, a fountain basin and a flag mast. */
const civicSquare = prop('civic-square', 2008, undefined, (b) => {
  b.box(30, 0.5, 12, P.jinshanGranite, { at: [470, 0, -50], jitter: false });
  b.box(28.6, 0.06, 10.6, P.water, { at: [470, 0.46, -50], mat: 'glass', jitter: false });
  b.cyl(0.12, 16, P.steel, { at: [470, 0, -64], segs: 6, jitter: false });
  b.box(2.4, 1.5, 0.05, P.sloganRed, { at: [471.3, 14, -64], jitter: false });
  for (let x = 436; x <= 504; x += 12) b.tree(5, { kind: 'round', at: [x, 0, -42] });
});

/**
 * The way in to the People's Committee. Its compound of 1955 is half as deep as the old yamen's
 * ground and stands in the middle of it, so its gate is 15 m back from the bank street: a paved
 * approach as wide as the gateway's splay runs from the street's pavement to the gate, between
 * two pairs of plane trees.
 */
const committeeApproach = prop('forecourt-committee', 1955, undefined, (b) => {
  const x = -5; // the centre line of the yamen's plot
  const z0 = -44.5; // the front of the compound
  const z1 = STREET.bankN - 5.1; // the back of the pavement
  b.box(12, 0.06, z1 - z0, P.concrete, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (const s of [-1, 1]) for (const z of [-40.5, -34.5]) b.tree(6.5, { at: [x + s * 9, 0, z] });
});

export const sceneryProps: SiteProp[] = [
  railway,
  levelCrossing,
  viaduct,
  ...boatProps,
  mulberries,
  canalTrees,
  boulevardTrees,
  ...districtTrees,
  wells,
  ...archways,
  ...lamps,
  poles,
  polesNorthRoad,
  bicycles,
  ...cars,
  ...signs,
  civicSquare,
  committeeApproach,
];

