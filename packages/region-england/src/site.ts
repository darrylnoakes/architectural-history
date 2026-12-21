import { P, car, lamp, smoothstep, tint, type Builder, type Road, type Site, type SiteProp } from '@ah/kit';

/**
 * The ground the English town stands on. +x east, +z south. The market square is at the origin, the
 * High Street runs north-south along x = 0, Cross Street east-west along z = 0, and the river flows
 * west to east along z = 78. The plots that line these streets are in `plots.ts`.
 *
 * The old town is the square, the High Street, Cross Street and the lanes behind them. From the
 * middle of the nineteenth century the town spreads in the way of its kind:
 *  - the railway age (1850 to 1914): Mill End, a quarter of back-to-backs and terraces along Mill
 *    Lane east of the works, with a second mill on the bank; the railway quarter on the south bank
 *    between Station Road and the viaduct (Albert Street, East Street and West Street, and a
 *    gasworks); villas along the North Road, the better road out;
 *  - between the wars: the council's Haig Avenue off the North Road, and semis strung out along
 *    every main road (Cross Street West, the North Road, London Road beyond the viaduct, Cross Street
 *    East), with a roadhouse pub on the road east and an Art Deco factory on the river;
 *  - after the war: private estates of the 1960s (Beech Drive and Larch Close, Rowan Way), the
 *    council's estate road with its tower, parade of shops and pub, the riverside industrial estate,
 *    and in 1972 the by-pass, four lanes in an arc round the north of the town from Cross Street
 *    West to Cross Street East, clear of the knoll and its stone circle;
 *  - since 2000: low-energy houses in Orchard Close, Willow Close and Meadow Way, and flats where a
 *    tower and a car park were.
 * Later streets fill in between: Farm Lane (1790), the track to Lower Farm, whose first stretch from
 * London Road became the east end of Station Road; Victory Road and Ashfield
 * Road on the south bank west of the railway quarter (1946, 1949), Coronation Avenue (1954), Kestrel,
 * Heron and Wren Closes (1978), Northfield Road inside the by-pass and Northgate outside it (1982,
 * 1984), Foundry Close (1999) and Depot Road (2004).
 * The railway is the viaduct and its station. The viaduct is a prop in two lengths that stop at the
 * ends of the station plot (`VIADUCT.station`), whose stages lay the three bays between them, the
 * joins hidden inside two stouter piers; the station is reached by Station Approach from Albert
 * Street.
 * The hills stand back from the town on every side but the south, where the viaduct still crosses
 * the valley from one hillside to the other.
 */

const RIVER_Z = 78;
/** Half the width of the river channel. */
export const RIVER_HALF = 8;
const CENTRE: [number, number] = [0, 25];
const KNOLL = { x: -205, z: -150, r: 62, h: 11 };
const SQUARE = { x0: -27, x1: 27, z0: -23, z1: 23 };
const BRIDGE = { z0: 65, z1: 91 };
/** Half the width of a lane at its widest (tarmac): how far a lane runs on to fill a corner with another. */
const CORNER = 2.5;
/** z of the corner where Foundry Close leaves East Street (the line of the close and half its width). */
const FOUNDRY_CORNER = 178 + CORNER;
/** The west end of Northfield Road, at the far side of the last industrial unit's yard. */
const NORTHFIELD_WEST_END = -128;
/** Where Mill Lane stopped, at the east side of the works' yard, until Mill End was laid out in 1850. */
const MILL_LANE_END = 76;

/** Centre line of the river: straight through the town, bending away beyond it. */
export function riverZ(x: number): number {
  if (x > 115) return RIVER_Z + 90 * smoothstep(0, 520, x - 115) + 0.02 * (x - 115);
  if (x < -100) return RIVER_Z - 70 * smoothstep(0, 460, -100 - x) - 0.03 * (-100 - x);
  return RIVER_Z;
}

/**
 * Ground at the foot of the hills that the town has had to level: [x0, z0, x1, z1] each, flat inside
 * and rising back to the hills over `LEVEL_EDGE` metres. The engineering works and Foundry Close by
 * the viaduct; the superstore and the retail park outside the by-pass on the North Road.
 */
const LEVELLED: [number, number, number, number][] = [
  [140, 150, 196, 204],
  [-10, -342, 150, -262],
];
const LEVEL_EDGE = 40;

function levelled(x: number, z: number): number {
  let m = 0;
  for (const [x0, z0, x1, z1] of LEVELLED) {
    const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    m = Math.max(m, 1 - smoothstep(0, LEVEL_EDGE, d));
  }
  return m;
}

function relief(x: number, z: number): number {
  const r = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  // the hills begin 215 m out to the south, where the viaduct crosses the valley between them, and
  // stand 140 m further back everywhere else, leaving room for the town of the last 150 years
  const back = 140 * (1 - smoothstep(110, 200, z));
  const hills = smoothstep(215 + back, 560, r) * (1 - levelled(x, z));
  const n = 0.5 + 0.5 * Math.sin(x * 0.009 + 1.7) * Math.cos(z * 0.011 - 0.6);
  const n2 = 0.5 + 0.5 * Math.sin(x * 0.021 + z * 0.017 + 2.1);
  const d = Math.abs(z - riverZ(x));
  let h = hills * (8 + 42 * n + 11 * n2) * smoothstep(16, 170, d);
  const k = Math.hypot(x - KNOLL.x, z - KNOLL.z);
  h += KNOLL.h * (1 - smoothstep(0, KNOLL.r, k));
  return h;
}

type Pt = [number, number];

/**
 * The streets the plots of `plots.ts` are laid out along: each is a polyline, and a plot is placed
 * so many metres along it and so far to one side.
 */
export const STREETS = {
  /** The High Street north of the square, which becomes the North Road. */
  north: [[0, -23], [0, -150], [-12, -230], [-40, -330], [-60, -470]] as Pt[],
  london: [[0, BRIDGE.z1], [0, 170], [14, 250], [50, 350], [80, 480]] as Pt[],
  crossWest: [[-27, 0], [-150, 0], [-240, -18], [-340, -30], [-470, -80]] as Pt[],
  crossEast: [[27, 0], [150, 0], [240, -14], [340, 20], [470, 10]] as Pt[],
  /** Mill Lane as it runs on east of the works into Mill End. */
  millEnd: [[96, 43], [150, 43], [200, 49]] as Pt[],
  /** On along the bank to the industrial estate and the by-pass. */
  riverside: [[200, 49], [250, 60.5], [290, 69], [318, 55], [330, 16.6]] as Pt[],
  albert: [[-140, 158], [140, 158]] as Pt[],
  station: [[-140, 98], [140, 98]] as Pt[],
  haig: [[0, -125], [175, -125]] as Pt[],
  estate: [[205, -8.6], [205, -125], [175, -125]] as Pt[],
  beech: [[-5.25, -185], [160, -185]] as Pt[],
  larch: [[160, -185], [160, -228]] as Pt[],
  rowan: [[-1.5, -160], [-125, -160]] as Pt[],
  willow: [[-125, -160], [-125, -205]] as Pt[],
  orchard: [[-125, 0], [-125, 60]] as Pt[],
  meadow: [[205, -125], [205, -192]] as Pt[],
  /** The by-pass of 1972, round the north of the town from Cross Street West to Cross Street East. */
  bypass: [[-330, -28.8], [-322, -90], [-300, -165], [-250, -232], [-150, -262], [-21, -262], [100, -262], [230, -212], [300, -120], [325, -40], [330, 16.6]] as Pt[],
  // --- the railway
  /**
   * Down from Albert Street to the station yard. Until Albert Street was laid out in 1865 the way to
   * the station ran along its line from London Road (`stationWay`).
   */
  stationApproach: [[33, 158], [33, 182]] as Pt[],
  stationWay: [[0, 158], [33, 158]] as Pt[],
  /** East Street carried on to the engineering works by the viaduct. */
  eastStreetSouth: [[140, 158], [140, 197]] as Pt[],
  /** Town houses on the ground of the engineering works, from the end of the 1990s. */
  foundry: [[140, 178], [193, 178]] as Pt[],
  /** The track out along the south bank to the farm, older than the railway quarter it now runs past. */
  farmLane: [[140, 98], [180, 103], [200, 108.5], [252, 109.5]] as Pt[],
  // --- after the war
  /** The council's prefab site of 1946, and on from 1990 to meet Ashfield Road. */
  victory: [[-140, 135], [-200, 135], [-290, 135], [-290, 98]] as Pt[],
  /** The council estate of 1949 to 1961, west of the railway quarter. */
  ashfield: [[-140, 98], [-290, 98]] as Pt[],
  /** Private bungalows of the 1950s: Row Lane carried on west behind the town hall. */
  coronation: [[-62, -84], [-150, -84]] as Pt[],
  /** Cul-de-sacs of the 1980s north of Cross Street West: Kestrel Close and its two arms. */
  kestrel: [[-240.7, -18.1], [-243, -68]] as Pt[],
  heron: [[-243, -68], [-300, -68]] as Pt[],
  wren: [[-243, -68], [-184, -68]] as Pt[],
  /** Small industrial units on a service road along the inside of the by-pass, either side of the North Road. */
  northfield: [[-150, -248], [-17.5, -248], [98, -248]] as Pt[],
  /** Out past the by-pass on the North Road: the superstore and the retail park. */
  northgate: [[-26.6, -282], [148, -282]] as Pt[],
  /** Into the distribution centre inside the by-pass, off Cross Street East by the junction. */
  depot: [[246.5, -11.8], [246.5, -104]] as Pt[],
};

const roads: Road[] = [
  { id: 'high-street-north', kind: 'main', pts: STREETS.north },
  { id: 'high-street-south', kind: 'main', pts: [[0, 23], [0, BRIDGE.z0]] },
  { id: 'london-road', kind: 'main', pts: STREETS.london },
  { id: 'cross-street-west', kind: 'main', pts: STREETS.crossWest },
  { id: 'cross-street-east', kind: 'main', pts: STREETS.crossEast },
  // Mill Lane ran as far as the works' yard and no further until Mill End was laid out beyond it
  { id: 'mill-lane', kind: 'lane', pts: [[0, 43], [MILL_LANE_END, 43]] },
  // the way to the shrine, the temple and then the church, as old as they are
  { id: 'church-lane', kind: 'lane', pts: [[0, -53], [31, -53]] },
  { id: 'castle-lane', kind: 'lane', pts: [[-62, 0], [-62, -36]] },
  // the cart track from Cross Street to the longhouse, ploughed out when the holding was given up
  { id: 'farm-track', kind: 'path', pts: [[-128, 0], [-128, 34]], since: 1150, until: 1400 },
  // Row Lane passes the north end of the Row and round the back of the castle's ground: it was laid
  // along the outside of the moat once that was filled in, when the castle came down for the manor
  { id: 'row-lane', kind: 'lane', pts: [[-5, -92], [-34, -92], [-62, -84]], since: 1575 },
  // Station Road began as the first stretch of the track to Lower Farm, east of London Road; the
  // stretch west of it was laid out for the back-to-backs of 1852, and carried on for the terraces
  // of the 1860s
  { id: 'station-road', kind: 'lane', pts: [[0, 98], [110, 98]], since: 1790 },
  { id: 'station-road-town', kind: 'lane', pts: [[0, 98], [-72, 98]], since: 1850 },
  { id: 'station-road-terraces', kind: 'lane', pts: [[-72, 98], [-110, 98]], since: 1863 },
  { id: 'farm-lane', kind: 'path', pts: STREETS.farmLane, since: 1790 },
  // --- the railway age
  { id: 'station-approach', kind: 'lane', pts: STREETS.stationApproach, since: 1848 },
  { id: 'station-way', kind: 'lane', pts: STREETS.stationWay, since: 1848, until: 1865 },
  // (East Street ran on to the gate of the engineering works; since the works came down it has
  // stopped at the corner of Foundry Close)
  { id: 'east-street-south', kind: 'lane', pts: [[140, 158], [140, FOUNDRY_CORNER]], since: 1878 },
  { id: 'east-street-works-gate', kind: 'lane', pts: [[140, FOUNDRY_CORNER], STREETS.eastStreetSouth[1]], since: 1878, until: 1998 },
  { id: 'mill-lane-east', kind: 'lane', pts: [[MILL_LANE_END, 43], [96, 43]], since: 1850 },
  // (Mill End went as far as the bend at first, and on to its end when the gas was laid along it)
  { id: 'mill-end', kind: 'lane', pts: STREETS.millEnd.slice(0, 2), since: 1850 },
  { id: 'mill-end-east', kind: 'lane', pts: STREETS.millEnd.slice(1), since: 1866 },
  { id: 'station-road-west', kind: 'lane', pts: [[-110, 98], [-140, 98]], since: 1865 },
  // (the first stretch of the farm track before it was a street of the railway quarter)
  { id: 'station-road-east', kind: 'lane', pts: [[110, 98], [140, 98]], since: 1790 },
  // (West Street and East Street each run half a lane's width past the streets they meet end to
  // end, so that the corner is whole)
  { id: 'west-street', kind: 'lane', pts: [[-140, 98 - CORNER], [-140, 158 + CORNER]], since: 1865 },
  { id: 'east-street', kind: 'lane', pts: [[140, 98], [140, 158 + CORNER]], since: 1865 },
  { id: 'albert-street', kind: 'lane', pts: STREETS.albert, since: 1865 },
  // the gasworks' own lane, from the corner of West Street and Albert Street to the foot of the holder
  { id: 'gasworks-lane', kind: 'lane', pts: [[-140, 158], [-159, 171]], since: 1865, until: 2016 },
  // --- between the wars
  { id: 'haig-avenue', kind: 'lane', pts: STREETS.haig, since: 1921 },
  // --- after the war
  { id: 'victory-road', kind: 'lane', pts: STREETS.victory.slice(0, 2), since: 1946 },
  { id: 'ashfield-road', kind: 'lane', pts: STREETS.ashfield, since: 1949 },
  { id: 'coronation-avenue', kind: 'lane', pts: STREETS.coronation, since: 1954 },
  { id: 'beech-drive', kind: 'lane', pts: STREETS.beech, since: 1962 },
  { id: 'larch-close', kind: 'lane', pts: STREETS.larch, since: 1962 },
  { id: 'rowan-way', kind: 'lane', pts: STREETS.rowan, since: 1963 },
  { id: 'riverside-way', kind: 'lane', pts: STREETS.riverside, since: 1965 },
  { id: 'estate-road', kind: 'lane', pts: STREETS.estate, since: 1966 },
  { id: 'bypass', kind: 'highway', pts: STREETS.bypass, since: 1972 },
  // --- the 1980s and 1990s
  { id: 'kestrel-close', kind: 'lane', pts: STREETS.kestrel, since: 1978 },
  { id: 'heron-close', kind: 'lane', pts: STREETS.heron, since: 1978 },
  { id: 'wren-close', kind: 'lane', pts: STREETS.wren, since: 1983 },
  // (it stops at the end of the last unit's yard: the line it is laid out along runs on a little further)
  { id: 'northfield-road', kind: 'lane', pts: [[NORTHFIELD_WEST_END, -248], ...STREETS.northfield.slice(1)], since: 1982 },
  { id: 'northgate', kind: 'main', pts: STREETS.northgate, since: 1984 },
  { id: 'victory-road-west', kind: 'lane', pts: STREETS.victory.slice(1), since: 1990 },
  // --- since 2000
  { id: 'foundry-close', kind: 'lane', pts: STREETS.foundry, since: 1999 },
  { id: 'depot-road', kind: 'lane', pts: STREETS.depot, since: 2004 },
  { id: 'orchard-close', kind: 'lane', pts: STREETS.orchard, since: 2012 },
  { id: 'willow-close', kind: 'lane', pts: STREETS.willow, since: 2012 },
  { id: 'meadow-way', kind: 'lane', pts: STREETS.meadow, since: 2014 },
];

/**
 * A point `off` metres to the left of a street (to the right if negative), `s` metres along it, and
 * the turn that faces something standing there toward the street. Plots, lamps and parked cars are
 * all placed with it.
 */
export function beside(pts: Pt[], s: number, off: number): { x: number; z: number; rotY: number } {
  let left = s;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (left > len && i < pts.length - 2) {
      left -= len;
      continue;
    }
    const tx = (bx - ax) / len;
    const tz = (bz - az) / len;
    // the left-hand normal, looking along the street
    const nx = tz;
    const nz = -tx;
    const x = ax + tx * left + nx * off;
    const z = az + tz * left + nz * off;
    const sgn = off >= 0 ? 1 : -1;
    const rotY = Math.atan2(-nx * sgn, -nz * sgn);
    return { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, rotY: Math.round(rotY * 1000) / 1000 };
  }
  throw new Error('empty street');
}

const lampSpots: [number, number, number][] = [];
// (the last one short of the mouth of Albert Street)
for (const z of [-130, -100, -70, -42, 36, 56, 104, 130, 150]) lampSpots.push([4.6, z, -Math.PI / 2]);
for (const z of [-115, -85, -56, 30, 50, 116, 142]) lampSpots.push([-4.6, z, Math.PI / 2]);
for (const x of [-120, -92, -64, -40, 42, 68, 96, 124]) lampSpots.push([x, 4.6, Math.PI]);
for (const x of [-106, -78, -52, 34, 56, 82, 110]) lampSpots.push([x, -4.6, 0]);
for (const [x, z] of [[SQUARE.x0 + 2, SQUARE.z0 + 2], [SQUARE.x1 - 2, SQUARE.z0 + 2], [SQUARE.x0 + 2, SQUARE.z1 - 2], [SQUARE.x1 - 2, SQUARE.z1 - 2]]) {
  lampSpots.push([x, z, Math.atan2(-x, -z)]);
}

const carSpots: [number, number, number][] = [
  [2.4, -38, 0], [2.4, 48, 0], [-2.4, -66, Math.PI], [-2.4, 112, Math.PI], [2.4, 134, 0],
  [48, 2.4, Math.PI / 2], [-48, -2.4, -Math.PI / 2], [96, -2.4, -Math.PI / 2], [-96, 2.4, Math.PI / 2],
  [SQUARE.x0 + 4, -14, 0], [SQUARE.x0 + 4, -9, 0], [SQUARE.x1 - 4, 12, Math.PI], [SQUARE.x1 - 4, 6, Math.PI],
  [30, 45.5, Math.PI / 2], [70, 40.6, -Math.PI / 2], [-2.4, 150, Math.PI], [-70, 95.6, -Math.PI / 2], [60, 100.4, Math.PI / 2],
];

// ---------------------------------------------------------------- the streets of the growing town

function streetLength(pts: Pt[]): number {
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++) n += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return n;
}

/** Lamp posts every `every` metres from s0 to s1, on alternate sides, `off` metres from the middle. */
function lampsAlong(pts: Pt[], every: number, off: number, s0 = every / 2, s1 = streetLength(pts) - 4): [number, number, number][] {
  const out: [number, number, number][] = [];
  let side = 1;
  for (let s = s0; s <= s1; s += every, side = -side) {
    const p = beside(pts, s, side * off);
    out.push([p.x, p.z, p.rotY]);
  }
  return out;
}

/** Cars parked at the kerb, nose first along the street, on alternate sides. */
function carsAlong(pts: Pt[], at: number[], off: number): [number, number, number][] {
  return at.map((s, i) => {
    const p = beside(pts, s, i % 2 ? -off : off);
    return [p.x, p.z, p.rotY + Math.PI / 2];
  });
}

/** Streets of the railway age: gas lamps until 1958. */
const victorianLamps = [
  ...lampsAlong(STREETS.albert, 34, 3.4),
  ...lampsAlong(STREETS.millEnd, 30, 3.4),
  ...lampsAlong(STREETS.north, 30, 4.6, 112, 200),
  ...lampsAlong(STREETS.crossEast, 30, 4.6, 132, 215),
  ...lampsAlong(STREETS.crossWest, 30, 4.6, 125, 185),
];
/** Streets laid out or built up between the wars. */
const interwarLamps = [
  ...lampsAlong(STREETS.haig, 32, 3.4),
  ...lampsAlong(STREETS.north, 30, 4.6, 212, 240),
  ...lampsAlong(STREETS.crossWest, 30, 4.6, 205, 270),
  ...lampsAlong(STREETS.london, 30, 4.6, 120, 190),
  ...lampsAlong(STREETS.crossEast, 30, 4.6, 230, 290),
];
/** The estates of the 1960s. */
const estateLamps = [
  ...lampsAlong(STREETS.beech, 32, 3.4),
  ...lampsAlong(STREETS.larch, 30, 3.4),
  ...lampsAlong(STREETS.rowan, 32, 3.4),
  ...lampsAlong(STREETS.estate, 30, 3.4),
  ...lampsAlong(STREETS.riverside, 36, 3.4),
];
/** The station approach and East Street's run down to the works: gas, like the rest of the railway quarter. */
const stationLamps = lampsAlong(STREETS.stationApproach, 12, 3.4, 8);
const worksGateLamps = lampsAlong(STREETS.eastStreetSouth, 30, 3.4, 14);
const railwayLamps = [...stationLamps, ...worksGateLamps];
/** The council's estate of the late 1940s. */
const postwarLamps = [...lampsAlong(STREETS.victory.slice(0, 2), 30, 3.4, 15), ...lampsAlong(STREETS.ashfield, 32, 3.4)];
/** The bungalows of the 1950s: lit when Coronation Avenue was made, four years after the estate. */
const coronationLamps = lampsAlong(STREETS.coronation, 30, 3.4);
/** The closes, the service roads and the shops of the 1980s. */
const eightiesLamps = [
  ...lampsAlong(STREETS.kestrel, 24, 3.4),
  ...lampsAlong(STREETS.heron, 28, 3.4),
  ...lampsAlong(STREETS.wren, 28, 3.4),
  ...lampsAlong(STREETS.northfield, 36, 3.4, 54),
  ...lampsAlong(STREETS.northgate, 36, 4.6),
];
/** Housing association homes, town houses and the depot. */
const laterLamps = [
  ...lampsAlong(STREETS.victory.slice(1), 32, 3.4),
  ...lampsAlong(STREETS.foundry, 26, 3.4),
  ...lampsAlong(STREETS.depot, 30, 3.4),
];
const postwarCars = [
  ...carsAlong(STREETS.ashfield, [40, 100], 1.5),
  // (both on the first stretch of Victory Road: the rest was not made until 1990)
  ...carsAlong(STREETS.victory.slice(0, 2), [30, 52], 1.5),
  ...carsAlong(STREETS.coronation, [35, 70], 1.5),
];
const laterCars = [
  ...carsAlong(STREETS.heron, [25], 1.5),
  ...carsAlong(STREETS.wren, [30], 1.5),
  ...carsAlong(STREETS.foundry, [20, 40], 1.5),
  ...carsAlong(STREETS.stationApproach, [12], 1.5),
  ...carsAlong(STREETS.victory.slice(1), [60], 1.5),
];

const olderStreetCars = [
  ...carsAlong(STREETS.albert, [40, 95, 150, 200, 250], 1.5),
  ...carsAlong(STREETS.millEnd, [30, 80], 1.5),
  ...carsAlong(STREETS.north, [120, 180, 215], 2.4),
  ...carsAlong(STREETS.crossWest, [140, 200, 250], 2.4),
  ...carsAlong(STREETS.crossEast, [150, 200], 2.4),
  ...carsAlong(STREETS.london, [140, 170], 2.4),
  ...carsAlong(STREETS.haig, [40, 100, 150], 1.5),
];
const estateCars = [
  ...carsAlong(STREETS.beech, [30, 70, 110, 150], 1.5),
  ...carsAlong(STREETS.rowan, [45, 90], 1.5),
  ...carsAlong(STREETS.estate, [40, 90], 1.5),
  ...carsAlong(STREETS.riverside, [30, 80], 1.5),
];

/**
 * The railway viaduct: its centre line, and the two piers (x) between which the station plot lays
 * its own three bays. The station plot stands with its track (local z = -9.4) on z, facing north.
 */
export const VIADUCT = { z: 205, station: [14, 56] as [number, number] };

/** The gasworks by the railway: one column-guided holder, its bell rising and falling inside the frame. */
const GASHOLDER = { x: -172, z: 180, r: 12.5 };
/** Where the last of Mill End's back-to-backs stood: a car park from 1965 until the flats. */
export const MILL_END_CAR_PARK = 73;
const CAR_PARK = beside(STREETS.millEnd, MILL_END_CAR_PARK, 12);

function gasholder(b: Builder, ground: (x: number, z: number) => number) {
  const { x, z, r } = GASHOLDER;
  const y = ground(x, z);
  const frame = 0x5d6b58;
  b.group({ at: [x, y, z] }, () => {
    b.cyl(r + 0.6, 0.6, P.concreteDark, { segs: 16 });
    b.cyl(r, 9, frame, { at: [0, 0.6, 0], segs: 16 });
    b.cyl(r, 0.5, tint(frame, -0.04), { at: [0, 9.6, 0], rTop: r - 2.5, segs: 16 });
    const n = 10;
    const R = r + 1.1;
    const h = 17;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const a2 = ((i + 1) / n) * Math.PI * 2;
      const px = Math.cos(a) * R;
      const pz = Math.sin(a) * R;
      b.box(0.7, h, 0.7, frame, { at: [px, 0, pz], rotY: -a, jitter: false });
      for (const gy of [h * 0.5, h - 0.4]) b.beam([px, gy, pz], [Math.cos(a2) * R, gy, Math.sin(a2) * R], 0.35, 0.6, frame);
    }
  });
  b.collider(2 * r + 3, 2 * r + 3, { at: [x, 0, z] });
}

function carPark(b: Builder, ground: (x: number, z: number) => number, style: 'sixties' | 'modern') {
  const { x, z, rotY } = CAR_PARK;
  const y = ground(x, z);
  b.group({ at: [x, y, z], rotY }, () => {
    b.box(25, 0.06, 13, P.tarmac, { jitter: false });
    for (const px of [-9, -4.5, 0, 4.5, 9]) b.box(0.12, 0.07, 4.6, P.white, { at: [px + 2.25, 0, -3.5], jitter: false });
  });
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  for (const [px, pz] of [[-6.75, -3.5], [2.25, -3.5], [6.75, -3.5], [-2.25, 3.5]]) {
    const colours = style === 'sixties' ? [P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52] : [0xc9ced2, 0x30343a, 0x3f6f9c, 0xa33a34];
    car(b, style, b.pick(colours), [x + px * c + pz * s, y + 0.05, z - px * s + pz * c], rotY);
  }
}

const props: SiteProp[] = [
  {
    // the stone circle on the knoll: older than everything else in the story
    id: 'stone-circle',
    build(b, ground) {
      const y = ground(KNOLL.x, KNOLL.z);
      const n = 13;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = 13 + b.range(-0.6, 0.6);
        const x = KNOLL.x + Math.cos(a) * r;
        const z = KNOLL.z + Math.sin(a) * r;
        const fallen = i === 4 || i === 9;
        const h = b.range(2.4, 3.8);
        b.box(b.range(1.1, 1.7), fallen ? 0.8 : h, b.range(0.6, 0.9), tint(P.gritstone, b.range(-0.04, 0.04)), {
          at: [x, ground(x, z) - 0.2, z],
          rotY: -a + (fallen ? 0.6 : 0),
          rot: fallen ? [0, 0, 0] : [b.range(-0.06, 0.06), 0, b.range(-0.06, 0.06)],
        });
      }
      b.box(2.4, 0.5, 1.1, P.gritstone, { at: [KNOLL.x, y - 0.1, KNOLL.z], rotY: 0.4 });
    },
  },
  {
    // the railway crosses the valley south of the town, 40 bays of 14 m from hillside to hillside.
    // Three of them, between the piers at x = 14 and x = 56, belong to the station plot, which lays
    // them itself with the same numbers; the viaduct here is the two lengths either side of it, each
    // ending on the middle of a pier, so the arches keep their spacing and the piers meet whole.
    id: 'viaduct',
    since: 1848,
    build(b) {
      const z = VIADUCT.z;
      const half = 280;
      const h = 15;
      const brick = P.brickDark;
      const Q = { jitter: false } as const;
      for (const [x0, x1] of [[-half, VIADUCT.station[0]], [VIADUCT.station[1], half]]) {
        const len = x1 - x0;
        const cx = (x0 + x1) / 2;
        b.archWall(len, h, 5.2, brick, { at: [cx, 0, z], openings: Math.round(len / 14), openW: 10.4, openH: 12.6, shape: 'round', ...Q });
        // the deck runs a metre past each abutment, but stops dead at the station
        const d0 = x0 === -half ? x0 - 1 : x0;
        const d1 = x1 === half ? x1 + 1 : x1;
        b.box(d1 - d0, 0.5, 6, P.sandstone, { at: [(d0 + d1) / 2, h, z], ...Q });
        b.box(len, 0.9, 0.3, brick, { at: [cx, h + 0.5, z - 2.8], ...Q });
        b.box(len, 0.9, 0.3, brick, { at: [cx, h + 0.5, z + 2.8], ...Q });
        b.box(len, 0.12, 0.14, P.iron, { at: [cx, h + 0.5, z - 0.75], ...Q });
        b.box(len, 0.12, 0.14, P.iron, { at: [cx, h + 0.5, z + 0.75], ...Q });
      }
      // The station plot's bays are another mesh, and where two meshes butt a hairline shows. So the
      // two piers at the ends of the station are stouter than the rest: a pilaster up each face, a
      // stone band across the deck and a capped pier in each parapet, with the joins inside them.
      for (const x of VIADUCT.station) {
        b.box(1.6, h, 5.6, brick, { at: [x, 0, z], ...Q });
        b.box(1.6, 0.54, 6.2, P.sandstone, { at: [x, h, z], ...Q });
        for (const s of [-1, 1]) {
          b.box(1.6, 1.0, 0.5, brick, { at: [x, h + 0.54, z + s * 2.8], ...Q });
          b.box(1.8, 0.12, 0.7, P.gritstone, { at: [x, h + 1.54, z + s * 2.8], ...Q });
        }
      }
      for (const s of [-1, 1]) {
        b.extrude([[0, 0], [90, 0], [0, h + 0.5]], 7, P.grass, { at: [s * half, 0, z], rotY: s > 0 ? 0 : Math.PI });
      }
    },
  },
  {
    id: 'gas-lamps',
    since: 1825,
    until: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots) lamp(b, 'gas', [x, 0, z], r);
    },
  },
  {
    id: 'street-lights',
    since: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots.filter((_, i) => i % 2 === 0)) lamp(b, 'modern', [x, 0, z], r);
    },
  },
  {
    // a stone cross on an octagonal stepped base
    id: 'war-memorial',
    since: 1920,
    build(b) {
      b.group({ at: [SQUARE.x0 + 7, 0, SQUARE.z1 - 6] }, () => {
        b.cyl(1.9, 0.3, P.portland, { segs: 8 });
        b.cyl(1.4, 0.3, P.portland, { at: [0, 0.3, 0], segs: 8 });
        b.box(0.9, 1.3, 0.9, P.portland, { at: [0, 0.6, 0] });
        b.box(0.34, 3.2, 0.34, P.portland, { at: [0, 1.9, 0] });
        b.box(1.3, 0.3, 0.3, P.portland, { at: [0, 4.2, 0] });
      });
    },
  },
  {
    // K6 telephone kiosk
    id: 'telephone-kiosk',
    since: 1936,
    build(k) {
      k.group({ at: [SQUARE.x1 - 4, 0, SQUARE.z1 - 3], rotY: -0.5 }, () => {
        k.box(0.92, 2.3, 0.92, P.postRed);
        k.dome(0.52, P.postRed, { at: [0, 2.3, 0], squash: 0.45, segs: 8 });
        for (const f of ['+z', '-z', '+x', '-x'] as const) {
          const v: [number, number, number] = f === '+z' ? [0, 0.35, 0.46] : f === '-z' ? [0, 0.35, -0.46] : f === '+x' ? [0.46, 0.35, 0] : [-0.46, 0.35, 0];
          k.window(0.7, 1.6, { at: v, facing: f, frame: P.postRed, bars: [3, 6], border: 0.07 });
        }
      });
    },
  },
  {
    id: 'pillar-box',
    since: 1859,
    build(p) {
      p.group({ at: [SQUARE.x1 - 6.5, 0, SQUARE.z1 - 2.6] }, () => {
        p.cyl(0.25, 1.35, P.postRed, { segs: 10 });
        p.cyl(0.29, 0.14, P.postRed, { at: [0, 1.35, 0], rTop: 0.12, segs: 10 });
        p.cyl(0.27, 0.16, 0x1b1b1d, { segs: 10 });
      });
    },
  },
  {
    id: 'cars-thirties',
    since: 1928,
    until: 1957,
    build(a) {
      carSpots.filter((_, i) => i % 4 === 0).forEach(([x, z, r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x3a2a26, 0x26303a]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-sixties',
    since: 1957,
    until: 1988,
    build(c) {
      carSpots
        .filter((_, i) => i % 2 === 0)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-modern',
    since: 1988,
    build(m) {
      carSpots.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, 0.05, z], r));
    },
  },
  // --- the growing town: lamps and cars along its new streets
  {
    id: 'gas-lamps-suburbs',
    since: 1866,
    until: 1958,
    build(b, ground) {
      for (const [x, z, r] of victorianLamps) lamp(b, 'gas', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'gas-lamps-interwar',
    since: 1925,
    until: 1958,
    build(b, ground) {
      for (const [x, z, r] of interwarLamps) lamp(b, 'gas', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-suburbs',
    since: 1958,
    build(b, ground) {
      for (const [x, z, r] of [...victorianLamps, ...interwarLamps].filter((_, i) => i % 2 === 0)) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-estates',
    since: 1966,
    build(b, ground) {
      for (const [x, z, r] of estateLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'cars-suburbs-thirties',
    since: 1930,
    until: 1957,
    build(a, ground) {
      olderStreetCars.filter((_, i) => i % 4 === 1).forEach(([x, z, r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x26303a]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    id: 'cars-suburbs-sixties',
    since: 1962,
    until: 1988,
    build(c, ground) {
      olderStreetCars
        .filter((_, i) => i % 2 === 0)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    id: 'cars-estates-sixties',
    since: 1968,
    until: 1988,
    build(c, ground) {
      estateCars
        .filter((_, i) => i % 2 === 0)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    id: 'cars-suburbs-modern',
    since: 1988,
    build(m, ground) {
      [...olderStreetCars, ...estateCars].forEach(([x, z, r]) =>
        car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, ground(x, z) + 0.05, z], r),
      );
    },
  },
  // --- lamps and cars along the streets of the station, the post-war estates and the edge of town
  {
    id: 'gas-lamps-railway',
    since: 1866,
    until: 1958,
    build(b, ground) {
      // (the lamp on the way to the works' gate came with that street, twelve years later: see the end of the list)
      for (const [x, z, r] of stationLamps) lamp(b, 'gas', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-railway',
    since: 1958,
    build(b, ground) {
      for (const [x, z, r] of railwayLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-postwar',
    since: 1950,
    build(b, ground) {
      for (const [x, z, r] of postwarLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-eighties',
    since: 1984,
    build(b, ground) {
      for (const [x, z, r] of eightiesLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-later',
    since: 2004,
    build(b, ground) {
      for (const [x, z, r] of laterLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'cars-postwar-sixties',
    since: 1960,
    until: 1988,
    build(c, ground) {
      postwarCars.forEach(([x, z, r]) => car(c, 'sixties', c.pick([P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    id: 'cars-new-streets-modern',
    since: 1988,
    build(m, ground) {
      postwarCars.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    id: 'cars-later-streets',
    since: 2005,
    build(m, ground) {
      laterCars.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, ground(x, z) + 0.05, z], r));
    },
  },
  {
    // the town gasworks, by the railway on the south bank, built with the streets of the railway
    // quarter and reached by a lane from the corner of two of them; the frames came down across the
    // country in the 2010s
    id: 'gasholder',
    since: 1865,
    until: 2016,
    solid: true,
    build: gasholder,
  },
  // the cleared back-to-backs of Mill End, tarmacked for cars until the flats were built on them
  { id: 'mill-end-car-park', since: 1965, until: 1988, build: (b, ground) => carPark(b, ground, 'sixties') },
  { id: 'mill-end-car-park-later', since: 1988, until: 2018, build: (b, ground) => carPark(b, ground, 'modern') },
  {
    // haystacks give the farmland some scale
    id: 'haystacks',
    since: 900,
    until: 1935,
    build(b, ground) {
      // (all in fields the town had not reached by 1935; the first stands by Lower Farm's hedge)
      for (const [x, z] of [[178, 130], [-170, 120], [185, -110], [-130, -190], [230, 60]] as [number, number][]) {
        b.group({ at: [x, ground(x, z), z], rotY: b.range(0, 3) }, () => {
          b.cyl(2.2, 2.2, P.thatch, { segs: 9 });
          b.cone(2.5, 2.2, P.thatchOld, { at: [0, 2.2, 0], segs: 9 });
        });
      }
    },
  },
  // --- lamps that came with their streets, later than the rest of their kind (added at the end of
  // the list, so that everything above keeps its place in it)
  {
    id: 'gas-lamps-works-gate',
    since: 1878,
    until: 1958,
    build(b, ground) {
      for (const [x, z, r] of worksGateLamps) lamp(b, 'gas', [x, ground(x, z), z], r);
    },
  },
  {
    id: 'street-lights-coronation',
    since: 1954,
    build(b, ground) {
      for (const [x, z, r] of coronationLamps) lamp(b, 'modern', [x, ground(x, z), z], r);
    },
  },
];

/**
 * Where no woodland grows. The engine keeps trees off the streets, the river and the middle of every
 * plot, but knows nothing of the props, nor of how far the three big sheds at the edge of the town
 * reach beyond the plot their lineage is given.
 */
const CLEARINGS: { x: number; z: number; r: number }[] = [
  { x: KNOLL.x, z: KNOLL.z, r: 26 },
  { x: GASHOLDER.x, z: GASHOLDER.z, r: GASHOLDER.r + 5 },
  // the superstore and the retail park with their car parks, and the distribution centre and its yard
  { x: 42, z: -313, r: 42 },
  { x: 112, z: -310, r: 40 },
  { x: 252, z: -70, r: 41 },
];
// the line of the viaduct and of the embankments at its ends: a chain of rounds, each overlapping the next
for (let x = -372; x <= 372; x += 8) CLEARINGS.push({ x, z: VIADUCT.z, r: 6 });

export const site: Site = {
  centre: CENTRE,
  radius: 480,
  river: { z: riverZ, half: 8 },
  relief,
  roads,
  squares: [SQUARE],
  // the town, finely enough meshed for the castle's ditches and moat to be dug
  detail: { x0: -110, z0: -100, x1: 110, z1: 100 },
  // and Lower Farm's pond by the lane, which lies out beyond it; and the North Road where it climbs
  // out of the hollow at the edge of the ground levelled for the superstore, which the coarse land
  // out there would otherwise close over
  detailPatches: [
    { x0: 197, z0: 110, x1: 213, z1: 125 },
    { x0: -85, z0: -480, x1: -15, z1: -314, step: 3 },
  ],
  trees: [
    { kind: 'round', share: 0.88 },
    { kind: 'conifer', share: 0.12 },
  ],
  clearings: CLEARINGS,
  props,
  turbines: { since: 2001, at: [[330, -300], [395, -240], [300, -370]] },
  view: { target: [0, 4, 18], distance: 215, azimuth: 0.62, polar: 0.98 },
};
