import { P, car, lamp, mix, smoothstep, tint, type Builder, type Road, type Site, type SiteProp } from '@ah/kit';

/**
 * The ground the American town stands on. +x east, +z south. Center Square is at the origin with the
 * courthouse in the middle of it; Main Street runs north-south along x = 0, on the line of the Lenape
 * path to the ford, and Market Street east-west along z = 0. The other streets make a grid about a
 * hundred metres square. The river flows west to east along z = 116, twenty-four metres wide; Front
 * Street follows the old path along its north bank.
 *
 * From 1829 a canal comes in along the north bank from a dam upstream and locks down into the river
 * west of the bridge. From 1855 the railroad runs along the south bank, with Third Street, the
 * furnaces and the workers' rows beside it; from 1903 a branch crosses the river on a bridge of its
 * own to the west. College Avenue and the streetcar streets are on the rising ground to the north,
 * the subdivisions of the 1950s beyond them, and Market Street runs out east as the highway strip to
 * the bypass of 1958. South of everything is the long wooded ridge of South Mountain.
 * The plots that line these streets are in `plots.ts`.
 */

export const RIVER_Z = 116;
export const FRONT_Z = 72.5;
export const THIRD_Z = 164;
/** The two tracks of the main line: these match the track the depot plot lays. */
const TRACKS = [199, 201.25];
const RAIL_Z = 200.125;
/** The depot's plot lays its own forty metres of track. */
const DEPOT = { x0: 20, x1: 60 };
const BRANCH_X = -250;
export const BYPASS_X = 345;
const CENTRE: [number, number] = [0, 40];

export const SQUARE = { x0: -36, x1: 36, z0: -36, z1: 36, since: 1741 };

/** The canal above the lock: its centre line, and where it leaves the river and reaches the lock plot. */
const CANAL = { z: 93.5, half: 6, x0: -330, x1: -130, water: -0.3, depth: 1.8 };
/** The dam that turns the river above it into slack water for the boats. */
const DAM_X = -346;

/** Centre line of the river: straight past the town, bending away beyond it. */
function riverZ(x: number): number {
  if (x > 470) return RIVER_Z + 60 * smoothstep(0, 500, x - 470) + 0.03 * (x - 470);
  if (x < -430) return RIVER_Z - 50 * smoothstep(0, 480, -430 - x) - 0.02 * (-430 - x);
  return RIVER_Z;
}

function relief(x: number, z: number): number {
  // South Mountain: one long ridge beyond the railroad and the last rows of houses
  const ridge = 48 * smoothstep(318, 540, z) * (0.78 + 0.22 * Math.sin(x * 0.011 + 0.7));
  // rolling farmland far out to the north, east and west
  const r = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  const n = 0.5 + 0.5 * Math.sin(x * 0.008 + 1.3) * Math.cos(z * 0.009 - 0.4);
  const far = smoothstep(520, 800, r) * (6 + 22 * n) * smoothstep(-200, 100, -z + 200);
  return ridge + far;
}

const roads: Road[] = [
  // --- the Lenape paths, older than the town: north to the mountain gap, south over the ford, and along the river
  { id: 'north-road', kind: 'main', pts: [[-60, -520], [-30, -410], [0, -330], [0, -36]] },
  { id: 'path-across-the-square', kind: 'main', pts: [[0, -36], [0, 36]], until: 1741 },
  { id: 'main-street-south', kind: 'main', pts: [[0, 36], [0, 99]] },
  { id: 'south-main', kind: 'main', pts: [[0, 133], [0, 300], [20, 380], [60, 520]] },
  { id: 'front-street-west', kind: 'main', pts: [[0, FRONT_Z], [-216, FRONT_Z], [-300, 66], [-400, 52], [-520, 44]] },
  { id: 'front-street-east', kind: 'main', pts: [[0, FRONT_Z], [216, FRONT_Z], [BYPASS_X, FRONT_Z], [430, 76], [520, 96]] },
  // --- the town of 1741: Market Street, crossing Main Street at the square
  { id: 'market-street-west', kind: 'main', pts: [[-36, 0], [-216, 0], [-300, 5], [-400, -10], [-520, -30]], since: 1741 },
  { id: 'market-street-east', kind: 'main', pts: [[36, 0], [216, 0], [BYPASS_X, 0], [430, 0], [520, 10]], since: 1741 },
  // --- the grid fills in
  { id: 'second-street', kind: 'lane', pts: [[108, -108], [108, FRONT_Z]], since: 1770 },
  { id: 'west-street', kind: 'lane', pts: [[-108, -108], [-108, FRONT_Z]], since: 1770 },
  { id: 'walnut-street', kind: 'lane', pts: [[-108, -108], [108, -108]], since: 1770 },
  { id: 'walnut-street-west', kind: 'lane', pts: [[-216, -108], [-108, -108]], since: 1855 },
  { id: 'walnut-street-east', kind: 'lane', pts: [[108, -108], [216, -108]], since: 1855 },
  { id: 'third-street-north', kind: 'lane', pts: [[216, -216], [216, FRONT_Z]], since: 1855 },
  { id: 'race-street', kind: 'lane', pts: [[-216, -216], [-216, FRONT_Z]], since: 1855 },
  { id: 'second-street-north', kind: 'lane', pts: [[108, -216], [108, -108]], since: 1865 },
  { id: 'west-street-north', kind: 'lane', pts: [[-108, -216], [-108, -108]], since: 1865 },
  { id: 'college-avenue', kind: 'main', pts: [[-216, -216], [216, -216]], since: 1865 },
  // --- the south side, with the railroad
  { id: 'third-street', kind: 'main', pts: [[-260, THIRD_Z], [250, THIRD_Z]], since: 1855 },
  { id: 'polk-street', kind: 'lane', pts: [[-108, 134], [-108, 262]], since: 1888 },
  { id: 'fourth-street', kind: 'lane', pts: [[-200, 262], [200, 262]], since: 1888 },
  { id: 'works-street', kind: 'lane', pts: [[96, THIRD_Z], [96, 262]], since: 1900 },
  // back alleys behind the streetcar lots, for the garages
  { id: 'alley-east', kind: 'lane', pts: [[29, -222], [29, -314]], since: 1911 },
  { id: 'alley-west', kind: 'lane', pts: [[-29, -254], [-29, -298]], since: 1911 },
  // --- the motor age: the strip, the bypass, the subdivisions
  { id: 'drive-in-lane', kind: 'lane', pts: [[268, 0], [268, -38]], since: 1948 },
  { id: 'airport-road', kind: 'lane', pts: [[440, 0], [440, -175]], since: 1950 },
  { id: 'sycamore-lane', kind: 'lane', pts: [[0, -340], [200, -340]], since: 1952 },
  { id: 'third-street-east', kind: 'main', pts: [[250, THIRD_Z], [BYPASS_X, THIRD_Z]], since: 1955 },
  { id: 'bypass-north', kind: 'highway', pts: [[BYPASS_X, -520], [BYPASS_X, 99]], since: 1958 },
  { id: 'bypass-south', kind: 'highway', pts: [[BYPASS_X, 133], [BYPASS_X, THIRD_Z]], since: 1958 },
  { id: 'cherry-lane', kind: 'lane', pts: [[-25, -402], [110, -402]], since: 1964 },
  { id: 'walnut-street-far-east', kind: 'lane', pts: [[216, -108], [300, -108]], since: 1970 },
  { id: 'tower-drive', kind: 'lane', pts: [[-290, 4], [-290, -40]], since: 1972 },
  { id: 'orchard-lane', kind: 'lane', pts: [[-9, -362], [-200, -362]], since: 1937 },
  { id: 'warehouse-road', kind: 'lane', pts: [[-390, -9], [-390, -36]], since: 2016 },
  // --- the branch railroad, lifted, as a trail (the bridge is a plot)
  { id: 'rail-trail-north', kind: 'lane', pts: [[BRANCH_X, -520], [BRANCH_X, 86.5]], since: 2013 },
  { id: 'rail-trail-south', kind: 'lane', pts: [[BRANCH_X, 133], [BRANCH_X, THIRD_Z]], since: 2013 },
];

type B = Builder;
type Ground = (x: number, z: number) => number;

// ---------------------------------------------------------------- railroads

/** Ballast, sleepers and rails for one track along X, the same section the depot lays. */
function trackX(b: B, x0: number, x1: number, sleepers: [number, number] | null) {
  const mid = (x0 + x1) / 2;
  const len = Math.abs(x1 - x0);
  b.box(len, 0.12, 6.4, 0x8d8778, { at: [mid, -0.02, RAIL_Z], jitter: false });
  for (const z of TRACKS) {
    b.box(len, 0.18, 2.3, 0x8a8377, { at: [mid, 0, z], jitter: false });
    for (const s of [-1, 1]) b.box(len, 0.15, 0.08, P.steel, { at: [mid, 0.28, z + s * 0.7175], jitter: false });
    if (sleepers) for (let x = sleepers[0]; x <= sleepers[1]; x += 2.4) b.box(0.24, 0.1, 2.2, 0x5a4c40, { at: [x, 0.18, z], jitter: false });
  }
}

/** A single track along Z at x. */
function trackZ(b: B, x: number, z0: number, z1: number, o: { sleepers?: boolean; y?: number } = {}) {
  const mid = (z0 + z1) / 2;
  const len = Math.abs(z1 - z0);
  const y = o.y ?? 0;
  b.box(2.3, 0.18, len, 0x8a8377, { at: [x, y, mid], jitter: false });
  for (const s of [-1, 1]) b.box(0.08, 0.15, len, P.steel, { at: [x + s * 0.7175, y + 0.28, mid], jitter: false });
  if (o.sleepers) for (let z = Math.min(z0, z1) + 1.2; z < Math.max(z0, z1); z += 2.4) b.box(2.2, 0.1, 0.24, 0x5a4c40, { at: [x, y + 0.18, z], jitter: false });
}

/** The American warning at a grade crossing: a white X on a post. */
function crossbuck(b: B, x: number, z: number, rotY: number) {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.cyl(0.07, 3.4, P.white, { segs: 6 });
    for (const a of [0.6, -0.6]) b.box(1.5, 0.2, 0.04, P.white, { at: [0, 2.9, 0.08], rot: [0, 0, a], jitter: false });
  });
}

// ---------------------------------------------------------------- street furniture

/** A wooden utility pole with a crossarm. */
function pole(b: B, x: number, z: number, alongX: boolean) {
  b.cyl(0.13, 8.6, 0x5e4a3a, { at: [x, 0, z], segs: 5, rTop: 0.09 });
  b.box(alongX ? 0.1 : 2, 0.1, alongX ? 2 : 0.1, 0x5e4a3a, { at: [x, 7.7, z], jitter: false });
}

/** Poles every 36 m from a to b along a street line, with three wires strung over them. */
function poleLine(b: B, fixed: number, a: number, c: number, alongX: boolean, skip: (t: number) => boolean = () => false) {
  for (let t = a; t <= c; t += 36) if (!skip(t)) pole(b, alongX ? t : fixed, alongX ? fixed : t, alongX);
  const len = c - a;
  const mid = (a + c) / 2;
  for (const off of [-0.8, 0, 0.8]) {
    if (alongX) b.box(len, 0.03, 0.03, 0x2a2a2c, { at: [mid, 7.84, fixed + off], jitter: false });
    else b.box(0.03, 0.03, len, 0x2a2a2c, { at: [fixed + off, 7.84, mid], jitter: false });
  }
}

const lampSpots: [number, number, number][] = [];
for (const z of [-196, -164, -132, -100, -68, -44, 44, 64, 90, 146]) lampSpots.push([4.8, z, -Math.PI / 2]);
for (const z of [-180, -148, -116, -84, -52, 54, 80, 140, 158]) lampSpots.push([-4.8, z, Math.PI / 2]);
for (const x of [-196, -164, -132, -100, -68, -44, 44, 76, 108, 140, 172, 204]) lampSpots.push([x, 4.8, Math.PI]);
for (const x of [-180, -148, -116, -84, -52, 56, 92, 124, 156, 188]) lampSpots.push([x, -4.8, 0]);
for (const [x, z] of [[-34, -34], [34, -34], [-34, 34], [34, 34]]) lampSpots.push([x, z, Math.atan2(-x, -z)]);

/** Cars parked along the kerbs: [x, z, heading]. */
const kerbCars: [number, number, number][] = [
  [2.6, -52, 0], [2.6, -90, 0], [-2.6, -66, Math.PI], [-2.6, -124, Math.PI], [2.6, -150, 0], [-2.6, -176, Math.PI], [2.6, -236, 0], [-2.6, -262, Math.PI],
  [2.6, 46, 0], [-2.6, 58, Math.PI], [2.6, 142, 0], [-2.6, 152, Math.PI],
  [48, 2.6, Math.PI / 2], [78, -2.6, -Math.PI / 2], [96, 2.6, Math.PI / 2], [128, -2.6, -Math.PI / 2], [150, 2.6, Math.PI / 2], [182, -2.6, -Math.PI / 2],
  [-50, -2.6, -Math.PI / 2], [-74, 2.6, Math.PI / 2], [-96, -2.6, -Math.PI / 2], [-132, 2.6, Math.PI / 2], [-160, -2.6, -Math.PI / 2], [-190, 2.6, Math.PI / 2],
  [-33.6, 6, 0], [33.6, -6, Math.PI], [-6, -33.6, Math.PI / 2], [6, 33.6, -Math.PI / 2],
  [-40, THIRD_Z + 2.6, Math.PI / 2], [30, THIRD_Z - 2.6, -Math.PI / 2], [-90, THIRD_Z + 2.6, Math.PI / 2], [70, THIRD_Z + 2.6, Math.PI / 2],
  [40, FRONT_Z + 2.2, Math.PI / 2], [-40, FRONT_Z - 2.2, -Math.PI / 2], [80, -218.4, -Math.PI / 2], [-70, -213.6, Math.PI / 2],
  [60, -342.2, -Math.PI / 2], [120, -337.8, Math.PI / 2],
];

/** A parking lot: asphalt, painted bays in rows along X, and some cars. */
function parkingLot(b: B, x0: number, z0: number, x1: number, z1: number, style: 'sixties' | 'modern', fill: number) {
  const w = x1 - x0;
  const d = z1 - z0;
  b.box(w, 0.06, d, P.tarmac, { at: [(x0 + x1) / 2, 0.01, (z0 + z1) / 2], jitter: false });
  const colours = style === 'sixties' ? [0xd9d4c6, 0x8fa9b8, P.cream, 0xa33a34, 0x5d7a52, 0x34495e, 0x1c1c1e, 0xc9a23a] : [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086];
  // double rows of bays 5 m deep with a 7 m aisle between pairs
  for (let z = z0 + 3; z + 5 <= z1 - 0.5; z += 12) {
    for (const row of [0, 1]) {
      const cz = z + row * 5 + (row ? 2.5 : 2.5);
      if (cz + 2.5 > z1) continue;
      for (let x = x0 + 2; x + 2.6 <= x1 - 1; x += 2.8) {
        b.box(0.1, 0.012, 4.6, P.white, { at: [x - 1.4, 0.075, cz], jitter: false });
        if (b.chance(fill)) car(b, style, b.pick(colours), [x, 0.07, cz], row ? Math.PI : 0);
      }
    }
  }
}

/** A billboard on the strip, facing along the road. */
function billboard(b: B, x: number, z: number, rotY: number, colour: number) {
  b.group({ at: [x, 0, z], rotY }, () => {
    for (const s of [-2.6, 2.6]) b.box(0.22, 6.4, 0.22, 0x4a4036, { at: [s, 0, -0.2] });
    b.box(7.4, 3.2, 0.18, P.white, { at: [0, 4.2, 0] });
    b.panel(6.9, 2.7, colour, { at: [0, 4.45, 0.09], facing: '+z' });
    b.panel(2.4, 1.6, tint(colour, 0.22), { at: [-1.7, 5, 0.1], facing: '+z', shape: 'circle', depth: 0.09 });
    b.box(7.4, 0.12, 0.7, 0x4a4036, { at: [0, 4.05, 0.35] });
  });
}

const props: SiteProp[] = [
  // ============================================================ the canal (1829)
  {
    // the canal leaves the river above a dam, runs along the north bank past the shallows of the old
    // ford, and comes back to the river through the lock (a plot)
    id: 'canal',
    since: 1829,
    build(b) {
      const { z, half, x0, x1, water, depth } = CANAL;
      const bank = mix(P.earth, P.grassDry, 0.4);
      // the cut: from the river to the lock plot, open at the plot's edge where its own cut takes over
      b.dig([[x0 - 22, z - half + 2], [x0, z - half], [x0, z + half], [x0 - 8, z + half + 9], [x0 - 22, z + half + 9]], depth, { slope: 2, color: bank, open: [1] });
      b.trench(x0, x1, z - half, z + half, depth, { slope: 2, color: bank });
      b.box(x1 - x0 + 24, 0.04, half * 2 - 0.7, P.water, { at: [(x0 + x1) / 2 - 12, water - 0.04, z], mat: 'glass', jitter: false });
      b.box(15, 0.04, 9, P.water, { at: [x0 - 14, water - 0.04, z + half + 3.5], mat: 'glass', jitter: false });
      // the towpath on the river side
      b.box(x1 - x0, 0.06, 2.2, P.gravel, { at: [(x0 + x1) / 2, 0.01, z + half + 1.4], jitter: false });
      // below the lock the tail of the canal swings into the river
      b.dig([[-90, z - half], [-74, z - half + 1], [-56, 104], [-56, 112], [-80, 112], [-90, z + half]], 2.4, { slope: 2, color: bank, open: [5] });
      b.box(17, 0.04, half * 2 - 0.9, P.water, { at: [-82, -1.24, z], mat: 'glass', jitter: false });
      b.box(20, 0.04, 14, P.water, { at: [-68, -1.24, 101], rotY: -0.55, mat: 'glass', jitter: false });
    },
  },
  {
    // the dam: a timber crib filled with stone, and the pool it holds back for the boats
    id: 'canal-dam',
    since: 1829,
    build(b) {
      b.box(3.2, 2.2, 27, P.fieldstone, { at: [DAM_X, -2.5, RIVER_Z] });
      b.box(3.6, 0.2, 27, P.oakSilver, { at: [DAM_X, -0.5, RIVER_Z] });
      b.box(1.2, 0.06, 26, P.white, { at: [DAM_X + 2.4, -1.16, RIVER_Z], jitter: false });
      for (let x = DAM_X - 10; x > -1100; x -= 20) {
        b.box(20.4, 0.04, 30, P.water, { at: [x, CANAL.water - 0.04, riverZ(x)], mat: 'glass', jitter: false });
      }
      // a guard gate where the canal leaves the pool
      for (const s of [-1, 1]) b.box(2.2, 2.4, 1.4, P.fieldstone, { at: [CANAL.x0 - 15, -1.8, CANAL.z + CANAL.half + 4 + s * 5.2] });
    },
  },

  // ============================================================ the railroad (1855)
  {
    id: 'railroad',
    since: 1855,
    build(b) {
      trackX(b, -820, DEPOT.x0, [-420, DEPOT.x0 - 1.2]);
      trackX(b, DEPOT.x1, 820, [DEPOT.x1 + 1.2, 420]);
      // planked crossings and crossbucks where the streets cross at grade
      b.box(7, 0.12, 6.6, 0x6a5a48, { at: [0, 0.3, RAIL_Z], jitter: false });
      crossbuck(b, 5.2, RAIL_Z - 5, 0);
      crossbuck(b, -5.2, RAIL_Z + 5, Math.PI);
    },
  },
  ...([[-108, 1888], [96, 1900]] as [number, number][]).map(
    ([x, since]): SiteProp => ({
      id: `railroad-crossing-${since}`,
      since,
      build(b) {
        b.box(5.2, 0.12, 6.6, 0x6a5a48, { at: [x, 0.3, RAIL_Z], jitter: false });
        crossbuck(b, x + 4.2, RAIL_Z - 5, 0);
        crossbuck(b, x - 4.2, RAIL_Z + 5, Math.PI);
      },
    }),
  ),
  {
    // telegraph poles follow the line from the start
    id: 'telegraph',
    since: 1855,
    build(b) {
      poleLine(b, RAIL_Z + 5.2, -420, 420, true);
    },
  },
  {
    // the branch to the slate and cement country: north across the river on its own bridge (a plot)
    id: 'branch-line',
    since: 1903,
    until: 2013,
    build(b) {
      trackZ(b, BRANCH_X, -540, 86.5, { sleepers: false });
      trackZ(b, BRANCH_X, -330, 86.5, { sleepers: true });
      trackZ(b, BRANCH_X, 100.5, 99, { sleepers: true });
      trackZ(b, BRANCH_X, 133, TRACKS[0], { sleepers: true });
      // rails over the canal
      for (const s of [-1, 1]) b.box(0.08, 0.15, 14, P.steel, { at: [BRANCH_X + s * 0.7175, 0.28, CANAL.z], jitter: false });
      for (let z = CANAL.z - 6.6; z <= CANAL.z + 6.6; z += 1.2) b.box(2.4, 0.16, 0.24, 0x5a4c40, { at: [BRANCH_X, 0.12, z], jitter: false });
      for (const z of [0, FRONT_Z]) {
        b.box(2.8, 0.1, 7, 0x6a5a48, { at: [BRANCH_X, 0.3, z], jitter: false });
        crossbuck(b, BRANCH_X + 3.4, z + 5, Math.PI / 2);
        crossbuck(b, BRANCH_X - 3.4, z - 5, -Math.PI / 2);
      }
    },
  },
  {
    // the girders that carry the branch, and later the trail, over the canal
    id: 'branch-canal-bridge',
    since: 1903,
    build(b) {
      for (const s of [-1, 1]) {
        b.box(0.3, 0.9, 16, P.rustDark, { at: [BRANCH_X + s * 1.5, -0.86, CANAL.z] });
        b.box(4.2, 2.2, 1.2, P.fieldstone, { at: [BRANCH_X, -2.1, CANAL.z + s * 7.6] });
      }
      b.box(3.2, 0.14, 16, 0x6a5a48, { at: [BRANCH_X, -0.06, CANAL.z], jitter: false });
    },
  },
  {
    // railings and a plank deck once the line is a trail
    id: 'trail-canal-bridge',
    since: 2013,
    build(b) {
      b.box(3.4, 0.08, 16, P.larch, { at: [BRANCH_X, 0.08, CANAL.z], jitter: false });
      for (const s of [-1, 1]) {
        b.box(0.06, 0.06, 16, P.steel, { at: [BRANCH_X + s * 1.6, 1.15, CANAL.z], jitter: false });
        for (let z = CANAL.z - 8; z <= CANAL.z + 8; z += 2) b.box(0.06, 1.1, 0.06, P.steel, { at: [BRANCH_X + s * 1.6, 0.1, z], jitter: false });
      }
    },
  },

  // ============================================================ the square
  {
    // the town pump, where the square's water came from until the pipes were laid
    id: 'town-pump',
    since: 1745,
    until: 1880,
    build(b) {
      b.group({ at: [24, 0, 22] }, () => {
        b.box(1.6, 0.25, 1.6, P.fieldstone);
        b.box(0.34, 1.7, 0.34, P.oakSilver, { at: [0, 0.25, 0] });
        b.beam([0, 1.7, 0], [0.2, 1.2, 1.1], 0.08, 0.08, P.iron);
        b.box(0.12, 0.12, 0.5, P.iron, { at: [0, 1.2, -0.35] });
        b.box(1.5, 0.4, 0.6, P.oak, { at: [0, 0.25, -1] });
      });
    },
  },
  {
    // the courthouse came down in 1862; a monument to the county's Civil War dead took its place
    id: 'soldiers-monument',
    since: 1874,
    build(b) {
      const g = P.granite;
      b.cyl(7.5, 0.3, P.paving, { segs: 16 });
      b.box(7, 0.5, 7, g, { at: [0, 0.3, 0] });
      b.box(5.4, 0.5, 5.4, g, { at: [0, 0.8, 0] });
      b.box(3.6, 3, 3.6, tint(g, 0.04), { at: [0, 1.3, 0] });
      b.box(4.2, 0.4, 4.2, g, { at: [0, 4.3, 0] });
      b.cyl(0.85, 11, tint(g, 0.05), { at: [0, 4.7, 0], rTop: 0.68, segs: 10 });
      b.box(2, 0.5, 2, g, { at: [0, 15.7, 0] });
      b.figure({ at: [0, 16.2, 0], color: P.bronze });
      for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b.figure({ at: [dx * 2.7, 1.3, dz * 2.7], color: P.bronze, rotY: Math.atan2(dx, dz) });
      // an iron railing round it
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        b.cyl(0.05, 1, P.castIron, { at: [Math.cos(a) * 7.2, 0.3, Math.sin(a) * 7.2], segs: 4 });
      }
    },
  },
  {
    // with the courthouse gone the square is planted: four lawns with shade trees, paths between them to the monument
    id: 'square-green',
    since: 1874,
    build(b) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          b.box(19, 0.14, 19, tint(P.grass, 0.02), { at: [sx * 19.5, 0.02, sz * 19.5], jitter: false });
          b.box(19.6, 0.1, 19.6, P.granite, { at: [sx * 19.5, 0, sz * 19.5], jitter: false });
          b.tree(b.range(10, 13), { at: [sx * 23, 0.1, sz * 23] });
          b.tree(b.range(8, 11), { at: [sx * 15, 0.1, sz * 24.5] });
          // a bench facing the monument
          b.group({ at: [sx * 11.2, 0.16, sz * 11.2], rotY: Math.atan2(-sx, -sz) }, () => {
            b.box(1.8, 0.08, 0.5, P.oak, { at: [0, 0.4, 0] });
            b.box(1.8, 0.5, 0.06, P.oak, { at: [0, 0.45, -0.26] });
            for (const s of [-0.8, 0.8]) b.box(0.08, 0.4, 0.5, P.castIron, { at: [s, 0, 0] });
          });
        }
      }
    },
  },
  {
    id: 'flagpole',
    since: 1777,
    build(b) {
      b.group({ at: [-7, 0, 9] }, () => {
        b.cyl(0.09, 13, P.white, { segs: 6, rTop: 0.05 });
        b.sphere(0.14, P.gold, { at: [0, 13, 0], segs: 6 });
        b.box(2.6, 1.5, 0.04, 0xb5403a, { at: [1.35, 11.3, 0], jitter: false });
        b.box(1.1, 0.8, 0.05, 0x34466e, { at: [0.6, 12, 0], jitter: false });
        for (let i = 0; i < 3; i++) b.box(1.5, 0.11, 0.05, P.white, { at: [1.9, 12.1 + i * 0.23 - 0.12, 0], jitter: false });
        for (let i = 0; i < 3; i++) b.box(2.6, 0.11, 0.05, P.white, { at: [1.35, 11.42 + i * 0.23, 0], jitter: false });
      });
    },
  },

  // ============================================================ wires, lamps, trolleys, cars
  {
    // telephone and electric wires arrive in the 1880s and never leave
    id: 'utility-poles',
    since: 1886,
    build(b) {
      poleLine(b, -5.9, -320, -44, false);
      poleLine(b, 5.9, 44, 97, false);
      poleLine(b, -5.9, 44, 208, true);
      poleLine(b, 5.9, -208, -44, true);
      poleLine(b, THIRD_Z - 5.9, -250, 240, true, (t) => Math.abs(t) < 12);
    },
  },
  {
    id: 'utility-poles-strip',
    since: 1930,
    build(b) {
      poleLine(b, 5.9, 222, 480, true, (t) => Math.abs(t - BYPASS_X) < 20);
      poleLine(b, -216 + 5.9, -210, 210, true);
    },
  },
  {
    id: 'gas-lamps',
    since: 1856,
    until: 1955,
    build(b) {
      for (const [x, z, r] of lampSpots) {
        if (z > 105) continue;
        lamp(b, 'gas', [x, 0, z], r);
      }
    },
  },
  {
    id: 'gas-lamps-south',
    since: 1880,
    until: 1955,
    build(b) {
      for (const [x, z, r] of lampSpots) if (z > 105) lamp(b, 'gas', [x, 0, z], r);
    },
  },
  {
    id: 'street-lights',
    since: 1955,
    build(b) {
      for (const [x, z, r] of lampSpots.filter((_, i) => i % 2 === 0)) lamp(b, 'modern', [x, 0, z], r);
      for (const x of [240, 290, 330, 380, 430]) lamp(b, 'modern', [x, 0, -5.4], 0);
      for (const z of [-160, -80, 40, 150]) lamp(b, 'modern', [BYPASS_X + 9.3, 0, z], -Math.PI / 2);
    },
  },
  {
    // electric streetcars, from the bridge up Main Street to College Avenue and out along Market Street
    id: 'trolley',
    since: 1893,
    until: 1953,
    build(b) {
      const rail = 0x3a3c40;
      for (const s of [-0.72, 0.72]) {
        b.box(0.09, 0.03, 294, rail, { at: [s, 0.13, -183], jitter: false });
        b.box(0.09, 0.03, 63, rail, { at: [s, 0.13, 67.5], jitter: false });
        b.box(0.09, 0.03, 31, rail, { at: [s, 0.13, 148.5], jitter: false });
        b.box(180, 0.03, 0.09, rail, { at: [126, 0.13, s], jitter: false });
      }
      // the wire, on span wires from poles each side
      b.box(0.04, 0.04, 294, 0x2a2a2c, { at: [0, 5.6, -183], jitter: false });
      b.box(0.04, 0.04, 63, 0x2a2a2c, { at: [0, 5.6, 67.5], jitter: false });
      b.box(180, 0.04, 0.04, 0x2a2a2c, { at: [126, 5.6, 0], jitter: false });
      for (let z = -320; z <= -44; z += 46) {
        b.box(11.4, 0.03, 0.03, 0x2a2a2c, { at: [0, 5.75, z], jitter: false });
        b.cyl(0.08, 6, P.castIron, { at: [5.7, 0, z], segs: 5 });
      }
      // one car on the line: a wooden body on a single truck, a pole on the roof
      b.group({ at: [0, 0, -150] }, () => {
        b.box(2.3, 0.5, 8.6, 0x2a2a2c, { at: [0, 0.3, 0] });
        b.box(2.4, 1.9, 8.4, 0xc9a23a, { at: [0, 0.8, 0] });
        b.box(2.5, 0.25, 9, P.cream, { at: [0, 2.7, 0] });
        b.vault(2.3, 7.4, P.cream, { at: [0, 2.95, 0], squash: 0.3 });
        for (const s of [-1, 1]) b.panel(7.2, 0.9, P.windowDark, { at: [s * 1.2, 1.55, 0], facing: s > 0 ? '+x' : '-x' });
        b.beam([0, 3.3, 0.5], [0, 5.6, -2.6], 0.05, 0.05, P.iron);
      });
    },
  },
  {
    id: 'cars-early',
    since: 1916,
    until: 1948,
    build(a) {
      kerbCars.filter((_, i) => i % 4 === 0).forEach(([x, z, r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-postwar',
    since: 1948,
    until: 1985,
    build(c) {
      kerbCars
        .filter((_, i) => i % 5 !== 4)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([0xd9d4c6, 0x8fa9b8, P.cream, 0xa33a34, 0x5d7a52, 0x9aa3a8, 0x34495e, 0xc9a23a, 0x7fb5a0]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-modern',
    since: 1985,
    build(m) {
      kerbCars.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, 0.05, z], r));
    },
  },

  // ============================================================ urban renewal: blocks cleared for parking
  {
    // the block behind City Hall, cleared in 1966 and a parking lot until the arena was built on it
    id: 'parking-lot-walnut',
    since: 1966,
    until: 2014,
    build(b) {
      parkingLot(b, 140, -102, 200, -56, 'sixties', 0.55);
    },
  },
  {
    id: 'parking-lot-front',
    since: 1966,
    until: 2019,
    build(b) {
      parkingLot(b, -100, 48, -60, 67, 'sixties', 0.5);
    },
  },
  {
    id: 'parking-lot-market',
    since: 1966,
    until: 2015,
    build(b) {
      parkingLot(b, -203, -26.5, -167, -6, 'sixties', 0.6);
    },
  },

  // ============================================================ the strip and the suburbs
  {
    id: 'billboards',
    since: 1950,
    build(b) {
      billboard(b, 226, 12, -Math.PI / 2, 0xc9483a);
      billboard(b, 330, -12, Math.PI / 2, 0x3f6f9c);
      billboard(b, 470, 16, -Math.PI / 2, 0xd9a43a);
    },
  },
  {
    // green signs on a gantry where the bypass meets the strip
    id: 'highway-signs',
    since: 1958,
    build(b) {
      for (const [z, r] of [[-30, 0], [30, Math.PI]] as [number, number][]) {
        b.group({ at: [BYPASS_X, 0, z], rotY: r }, () => {
          for (const s of [-1, 1]) b.cyl(0.16, 6.6, P.steel, { at: [s * 9.4, 0, 0], segs: 6 });
          b.box(19, 0.3, 0.3, P.steel, { at: [0, 6.3, 0] });
          b.box(4.6, 1.8, 0.1, 0x2f6a4a, { at: [-2.6, 4.5, 0.12] });
          b.box(3.2, 1.8, 0.1, 0x2f6a4a, { at: [3.2, 4.5, 0.12] });
        });
      }
    },
  },
  {
    // a water tower for the subdivisions: a steel ball on a stalk
    id: 'water-tower',
    since: 1956,
    build(b, ground) {
      const x = 226;
      const z = -372;
      b.group({ at: [x, ground(x, z), z] }, () => {
        b.cyl(1.9, 24, 0xbfd3dc, { segs: 10, rTop: 1.3 });
        b.cyl(1.3, 3, 0xbfd3dc, { at: [0, 24, 0], rTop: 4.4, segs: 12 });
        b.sphere(6.6, 0xc9dbe2, { at: [0, 31.6, 0], segs: 12 });
      });
    },
  },
  {
    // shade trees along the streetcar streets, planted when the lots were sold
    id: 'street-trees',
    since: 1895,
    build(b, ground) {
      for (let x = -204; x <= 204; x += 17) {
        if (Math.abs(x) < 12 || Math.abs(Math.abs(x) - 108) < 8) continue;
        for (const s of [-1, 1]) b.tree(b.range(9, 12), { at: [x, ground(x, -216 + s * 6.3) - 0.1, -216 + s * 6.3] });
      }
      for (let z = -226; z >= -322; z -= 16) for (const s of [-1, 1]) b.tree(b.range(9, 12), { at: [s * 6.3, ground(s * 6.3, z) - 0.1, z] });
    },
  },
  {
    // young trees on the lawns of the subdivisions
    id: 'subdivision-trees',
    since: 1960,
    build(b, ground) {
      for (let x = 30; x <= 196; x += 22) for (const s of [-1, 1]) b.tree(b.range(5, 8), { at: [x + 9, ground(x, -340 + s * 6) - 0.1, -340 + s * 6] });
    },
  },
  {
    // the Star on South Mountain: a steel star set up on the ridge in the 1930s and lit every night
    id: 'mountain-star',
    since: 1937,
    build(b, ground) {
      const x = 40;
      const z = 452;
      const y = ground(x, z);
      b.group({ at: [x, y, z], rotY: Math.PI }, () => {
        for (const s of [-1, 1]) {
          b.beam([s * 7, 0, 0], [s * 3, 20, 0], 0.5, 0.5, P.steel);
          b.beam([s * 7, 0, 0], [-s * 3, 12, 0], 0.25, 0.25, P.steel);
        }
        b.box(6.4, 0.4, 0.4, P.steel, { at: [0, 19.8, 0] });
        const R = 12;
        const pts: [number, number][] = [];
        for (let i = 0; i < 10; i++) {
          const a = Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 ? R * 0.42 : R;
          pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        for (let i = 0; i < 10; i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[(i + 1) % 10];
          b.beam([ax, 22 + ay, 0.4], [bx, 22 + by, 0.4], 0.5, 0.5, P.windowLit, { jitter: false });
        }
      });
    },
  },
  {
    // shocks of corn standing in the fields after harvest
    id: 'corn-shocks',
    since: 1750,
    until: 1945,
    build(b, ground) {
      const spots: [number, number][] = [];
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) spots.push([-420 + i * 9 + (j % 2) * 4, -150 + j * 9]);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) spots.push([250 + i * 9 + (j % 2) * 4, -300 + j * 9]);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) spots.push([-360 + i * 9, 300 + j * 9]);
      for (const [x, z] of spots) b.cone(0.9, 2.1, tint(P.thatch, b.range(-0.05, 0.03)), { at: [x, ground(x, z), z], segs: 6 });
    },
  },
];

export const site: Site = {
  centre: CENTRE,
  radius: 520,
  river: { z: riverZ, half: 12 },
  relief,
  roads,
  squares: [SQUARE],
  trees: [
    { kind: 'round', share: 0.8 },
    { kind: 'conifer', share: 0.2 },
  ],
  // the old town, meshed finely for whatever its buildings dig
  detail: { x0: -140, z0: -120, x1: 140, z1: 112 },
  detailPatches: [
    // the canal, from the dam to its tail below the lock
    { x0: -362, z0: 82, x1: -141, z1: 112 },
    // the stream under the house in the woods
    { x0: -168, z0: -414, x1: -132, z1: -378 },
  ],
  clearings: [
    { x: 0, z: RAIL_Z, r: 70 },
    { x: 130, z: 230, r: 44 },
    { x: 280, z: -68, r: 44 },
    { x: 400, z: 30, r: 44 },
    { x: 395, z: -30, r: 36 },
    { x: 440, z: -195, r: 40 },
    { x: 160, z: -250, r: 42 },
    { x: 170, z: -77, r: 40 },
    { x: -390, z: -58, r: 42 },
    { x: 300, z: 24, r: 32 },
    { x: 250, z: 22, r: 30 },
    { x: -200, z: 93, r: 30 },
    { x: -290, z: 93, r: 30 },
  ],
  props,
  view: { target: [4, 4, 30], distance: 300, azimuth: 0.55, polar: 0.98 },
};
