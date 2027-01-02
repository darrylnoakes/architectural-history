import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { boat } from '../lineages/bridge/shared';
import { mulberryRow } from '../lineages/farm/shared';
import { bicycleRow } from '../lineages/station/shared';
import { LampRow, type LampAge } from './lamps';
import { railwayProps } from './railway';
import { waterworks } from './works';
import { Layers, between, frame, parked, rng, tree, type CarAge, type TreeSort } from './small';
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
  prop('boats-moat-barges', 1958, 1986, (b) => {
    boats(b, MOAT_BOATS.slice(0, 5), ['sampan', 'barge']);
    boats(b, GRAND_BOATS.slice(5), ['barge', 'sampan']);
  }),
  prop('boats-barges', 1958, 2000, (b) => {
    boats(b, GRAND_BOATS.slice(0, 5), ['barge', 'barge', 'sampan']);
    boats(b, CANAL_BOATS.slice(0, 5), ['sampan']);
  }),
  prop('boats-tourist', 2000, undefined, (b) => {
    boats(b, MOAT_BOATS.slice(0, 6), ['covered']);
    boats(b, GRAND_BOATS.slice(0, 4), ['barge']);
    boats(b, GRAND_BOATS.slice(6, 9), ['covered']);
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

// ================================================================== trees

/** Trees: [x, z, sort, height], each a little taller or shorter. */
type Spot = [number, number, TreeSort, number];
function plant(b: Builder, spots: Spot[]): void {
  const L = new Layers();
  for (const [x, z, sort, h] of spots) {
    const r = rng(Math.round(x * 31 + z * 17));
    tree(L, r, sort, x, 0, z, h * between(r, 0.82, 1.15));
  }
  L.add(b);
}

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
  plant(b, spots.map(([x, z], i) => [x, z, Math.abs(x) > 180 ? 'willow' : i % 3 ? 'willow' : 'camphor', Math.abs(x) > 180 ? 5.4 : 7.6]));
});

/** Plane trees along the boulevards on the line of the wall, planted street by street as the wall comes down. */
const boulevardTrees: SiteProp[] = [
  prop('trees-boulevards', 1959, undefined, (b) => {
    const spots: Spot[] = [];
    for (let x = -190; x <= 190; x += 15) if (Math.abs(x - 45) >= 10 && Math.abs(x + 55) >= 10) spots.push([x, WALL.north - 6, 'camphor', 8.5], [x, WALL.south + 6, 'camphor', 8.5]);
    plant(b, spots);
  }),
  prop('trees-boulevards-sides', 1961, undefined, (b) => {
    const spots: Spot[] = [];
    for (let z = -230; z <= 210; z += 15) {
      if (Math.abs(z) < 24 || Math.abs(z - STREET.S2) < 10) continue;
      if (z < -200 || z > -30) spots.push([WALL.east + 6, z, 'camphor', 8.5]);
      if (z < -176 || z > 24) spots.push([WALL.west - 6, z, 'camphor', 8.5]);
    }
    plant(b, spots);
  }),
];

/** Street trees of the new district, each row planted with its street: the park road, the temple road, the avenue. */
const row = (n: number, at: (i: number) => XZ | null, h = 7): Spot[] => Array.from({ length: n }, (_, i) => at(i)).filter((p): p is XZ => !!p).map(([x, z]): Spot => [x, z, 'round', h]);
const districtTrees: SiteProp[] = [
  // (gaps where the avenue and the street east of the civic centre come in)
  prop('trees-district', 2000, undefined, (b) => plant(b, row(23, (i) => (Math.abs(270 + i * 18 - 520) > 9 && Math.abs(270 + i * 18 - 320) > 22 ? [270 + i * 18, -239] : null)))),
  prop('trees-temple-road', 2007, undefined, (b) => plant(b, row(11, (i) => [270 + i * 18, 178]))),
  prop('trees-avenue', 2008, undefined, (b) => plant(b, [...row(17, (i) => [342 + i * 18, -69]), ...row(9, (i) => [526, -235 + i * 18])])),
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
 * Street lamps (lamps.ts). In the old town the houses come right up to the street, so the posts stand at its very edge.
 * `skip`: places where a house's eaves come out to the kerb.
 */
function alongX(R: LampRow, z: number, x0: number, x1: number, step: number, side: number, skip: number[] = []): void {
  for (let x = x0; x <= x1; x += step) {
    if (STREET.x.some((s) => Math.abs(s - x) < 6) || skip.includes(x)) continue;
    R.add(frame(x, 0, z + side, side > 0 ? Math.PI : 0));
  }
}
/** Not on the main canal's banks, in the mouth of a cross street or over a canal that the street bridges. */
const CROSS_STREETS = [STREET.bankN, STREET.bankS, STREET.N2, STREET.N4, STREET.S2, STREET.S4];
const CROSS_CANALS = [CANAL.N1, CANAL.N3, CANAL.N5, CANAL.S1, CANAL.S3, CANAL.S5];
function alongZ(R: LampRow, x: number, z0: number, z1: number, step: number, side: number): void {
  for (let z = z0; z <= z1; z += step) {
    if (Math.abs(z) < 22) continue;
    if (CROSS_STREETS.some((s) => Math.abs(s - z) < 7) || CROSS_CANALS.some(([a, c]) => z > a - 1.5 && z < c + 1.5)) continue;
    R.add(frame(x + side, 0, z, side > 0 ? -Math.PI / 2 : Math.PI / 2));
  }
}
/** The lamps of a street, renewed from age to age: each street in its own years. */
const lampRows = (id: string, ages: [number, LampAge][], lay: (R: LampRow) => void): SiteProp[] =>
  ages.map(([since, age], i) =>
    prop(`lamps-${id}-${age}`, since, ages[i + 1]?.[0], (b) => {
      const R = new LampRow(b, age);
      lay(R);
      R.done();
    }),
  );
const lamps: SiteProp[] = [
  // (none in front of the yamen's gate, x -5)
  ...lampRows('banks', [[1912, 'bulb'], [1963, 'concrete'], [1988, 'sodium'], [2013, 'led']], (R) => {
    alongX(R, STREET.bankN, -170, -26, 24, -3.8);
    alongX(R, STREET.bankN, 22, 170, 24, -3.8, [118]);
    alongX(R, STREET.bankS, -170, 170, 24, 3.8);
  }),
  ...lampRows('streets', [[1914, 'bulb'], [1965, 'concrete'], [1990, 'sodium'], [2014, 'led']], (R) => {
    alongX(R, STREET.S2, -170, 170, 26, -3.8);
    alongX(R, STREET.N2, -170, 70, 26, 3.8, [64]);
    alongZ(R, -55, -216, 195, 26, 3.8);
    alongZ(R, 45, -216, 205, 26, -3.8);
  }),
  ...lampRows('station', [[1913, 'bulb'], [1958, 'concrete'], [1986, 'sodium'], [2012, 'led']], (R) => alongX(R, OUT.stationRoad, -290, 250, 30, 4.8)),
  ...lampRows('boulevards', [[1962, 'concrete'], [1985, 'sodium'], [2015, 'led']], (R) => {
    alongX(R, WALL.north, -195, 195, 32, 4.8);
    alongX(R, WALL.south, -195, 195, 32, -4.8);
  }),
  // the street of the workers' villages, north of the railway
  ...lampRows('villages', [[1957, 'concrete'], [1987, 'sodium'], [2016, 'led']], (R) => alongZ(R, OUT.northRoad, -460, -384, 34, -4.8)),
  ...lampRows('suburb', [[1920, 'bulb'], [1966, 'concrete'], [1991, 'sodium'], [2016, 'led']], (R) => {
    for (let z = -225; z <= 225; z += 30) if (Math.abs(z) > 30 && Math.abs(z - STREET.N2) > 8) R.add(frame(OUT.suburbX + 4.2, 0, z, -Math.PI / 2));
  }),
  ...lampRows('district', [[2000, 'sodium'], [2017, 'led']], (R) => {
    for (let x = 265; x <= 650; x += 30) if (Math.abs(x - 320) > 22 && Math.abs(x - 520) > 6) R.add(frame(x, 0, -245 + 4.8, Math.PI));
  }),
  ...lampRows('temple-road', [[2007, 'sodium'], [2018, 'led']], (R) => alongX(R, 184, 265, 455, 30, -4.8)),
  ...lampRows('avenue', [[2008, 'sodium'], [2018, 'led']], (R) => {
    // not in the mouth of the street east of the civic centre (x 520)
    alongX(R, -75, 340, 490, 30, -4.8);
    alongX(R, -75, 550, 670, 30, -4.8);
  }),
  ...lampRows('high-speed', [[2011, 'led']], (R) => {
    alongZ(R, OUT.northRoad, -550, -482, 34, -4.8);
    // along the station's two roads, clear of its front (x -45 to 45)
    alongX(R, -570, -190, -60, 34, 4.8);
    alongX(R, -570, 77, 190, 34, 4.8);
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
  for (const z of [-385, -418, -451]) {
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
function cars(b: Builder, spots: [number, number, number][], age: CarAge, fill = 1): void {
  const L = new Layers();
  for (const [x, z, rotY] of spots) {
    const r = rng(Math.round(x * 13 + z * 7));
    if (r() < fill) parked(L, frame(x, 0, z, rotY), age, r);
  }
  L.add(b);
}
const rowX = (x0: number, x1: number, z: number, rotY: number, step = 3): [number, number, number][] => Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i) => [x0 + i * step, z, rotY]);
/** `mouths`: the z of side streets on this kerb, whose mouths are kept clear. */
const rowZ = (x: number, z0: number, z1: number, rotY: number, step = 3, mouths: number[] = []): [number, number, number][] =>
  Array.from({ length: Math.floor((z1 - z0) / step) + 1 }, (_, i): [number, number, number] => [x, z0 + i * step, rotY]).filter(([, z]) => mouths.every((m) => Math.abs(m - z) >= 7.5));
const carProps: SiteProp[] = [
  // at the kerb of the station road, of the road east of the moat and of the suburb's street; the committee's car on its paving
  prop('cars-early', 1990, 2005, (b) => cars(b, [[-100, -330.6, Math.PI / 2], [12, -57.4, Math.PI / 2], [OUT.eastRoad - 2.5, -200, 0], [OUT.suburbX + 2.5, -40, 0]], 'seventies')),
  prop('cars-kerbs', 2003, undefined, (b) => {
    // along the station road and the south boulevard, clear of the lamps on the verge
    cars(b, [...rowX(-200, -150, OUT.stationRoad + 2.5, Math.PI / 2, 5.5), ...rowX(-20, 36, OUT.stationRoad + 2.5, Math.PI / 2, 5.5), ...rowX(-180, -70, WALL.south - 2.5, -Math.PI / 2, 6)], 'modern', 0.5);
  }),
  prop('cars-east-road', 2005, undefined, (b) => {
    // along the east moat, clear of the streets that leave the road
    cars(b, [...rowZ(OUT.eastRoad + 2.5, -320, -40, 0, 8, [-245, -211, -150, -75]), ...rowZ(OUT.eastRoad - 2.5, 30, 230, Math.PI, 8, [STREET.S2])], 'modern', 0.35);
  }),
  // the arts centre's car park, north of it, 2007
  prop('cars-arts-centre', 2007, undefined, (b) => cars(b, rowX(486, 534, 32.7, 0, 2.8), 'modern', 0.7)),
  // the square of the civic centre, 2008
  prop('cars-civic-square', 2008, undefined, (b) => {
    cars(b, [...rowX(434, 506, -30, 0, 2.8), ...rowX(434, 506, -36, Math.PI, 2.8)], 'modern', 0.45);
  }),
  // the forecourt of the high-speed station, 2011: bays behind the pavement of its two roads
  prop('cars-high-speed', 2011, undefined, (b) => {
    cars(b, [...rowX(-150, -60, -562.4, 0, 2.8), ...rowX(60, 150, -562.4, 0, 2.8)], 'modern', 0.5);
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
  plant(b, row(6, (i) => [436 + i * 12, -42], 5.5));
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
  plant(b, [-9, 9].flatMap((s) => [-40.5, -34.5].map((z): Spot => [x + s, z, 'camphor', 7])));
});

export const sceneryProps: SiteProp[] = [
  ...railwayProps,
  ...waterworks,
  ...boatProps,
  mulberries,
  canalTrees,
  ...boulevardTrees,
  ...districtTrees,
  wells,
  ...archways,
  ...lamps,
  poles,
  polesNorthRoad,
  bicycles,
  ...carProps,
  ...signs,
  civicSquare,
  committeeApproach,
];

