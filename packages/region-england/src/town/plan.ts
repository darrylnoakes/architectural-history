import { smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the plan: where things lie, and the lie of the land. World axes: +x east, +z south, metres.
 *
 *   the river       comes in from the west in loops, runs straight under the town from x -40 to 110 at z 78,
 *                   turns south past the foot of the town and goes off east across the water meadows
 *   the old road    the Roman line over the bridge at x 0: High Street, North Road; London Road south of the river
 *   the market      a wedge that widens north from the High Street to z -38, the castle on its west side, the church
 *                   on a rise behind its east side
 *   the south bank  the railway quarter between the river and the viaduct (z 205); the goods yard on the hill west of it
 *   the by-pass     down the east side of the town, over the road east, under the railway and over the river
 */
export type P2 = [number, number];

/** Plot turns: which way a front faces. */
export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;

export const CENTRE: P2 = [20, 10];
export const RADIUS = 620;

// ------------------------------------------------------------------ the river

/** Half the width of the water where the bridge and the mill stand. */
export const RIVER_HALF = 8;
export const RIVER_Z = 78;
/** The weir above the town that gives the priory's mill and the town mill their head of water. */
export const WEIR: P2 = [-150, 56];

/** The cut round the weir, with a lock in it, by which barges have passed it since 1768. */
export const LOCK_CUT: P2[] = [[-198, 43], [-184, 63], [-164, 74], [-136, 81], [-108, 86]];

export const RIVER: WindingRiver = {
  path: [
    [-900, 190, 7], [-760, 160, 7], [-660, 70, 7], [-560, 30, 7], [-480, 75, 7], [-420, 118, 7.5], [-360, 112, 7.5], [-315, 64, 7.5], [-262, 22, 8],
    [-205, 28, 9], [-165, 50, 9], [-120, 77, 8.5], [-75, 83, 8], [-35, 80, 8], [0, 78, 8], [35, 78, 8], [75, 78, 8], [112, 79, 8], [148, 88, 8.5], [178, 114, 9],
    [195, 152, 9], [200, 200, 9], [194, 246, 9], [196, 292, 9.5], [230, 330, 10], [285, 346, 10], [340, 336, 10], [400, 344, 10], [470, 390, 10], [560, 436, 10], [690, 462, 10], [900, 520, 10],
  ],
  weirs: [{ at: WEIR, drop: 0.6 }],
  islands: [{ at: [285, 346], length: 46, width: 7, kind: 'eyot' }],
  streams: [
    // the brook from the hills north-west of the town, along the west side of the park
    { path: [[-640, -330, 1], [-540, -250, 1.1], [-474, -198, 1.2], [-447, -179, 1.2], [-438.6, -166, 1.2], [-450.4, -139.2, 1.2], [-443, -124, 1.3], [-420, -106, 1.3], [-380, -40, 1.5], [-330, 10, 1.6], [-300, 48, 1.8]] },
    // a bend the river left behind in the meadows
    { path: [[84, 344, 4], [98, 366, 4.8], [126, 374, 5], [150, 360, 4.8], [156, 336, 3.6]], still: true },
  ],
  quays: [
    // the town quay below the bridge: a few piles in the Middle Ages, a wharf in stone since the river was made navigable
    { from: [16, 86], to: [104, 87], side: 'right', since: 1768, style: 'brick', width: 4 },
  ],
};

/** Metres to the middle of the river, by its corners. */
export function riverDist(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < RIVER.path.length; i++) {
    const [ax, az] = RIVER.path[i];
    const [bx, bz] = RIVER.path[i + 1];
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, (x - ax - (bx - ax) * t) ** 2 + (z - az - (bz - az) * t) ** 2);
  }
  return Math.sqrt(best);
}

// ------------------------------------------------------------------ the railway

/** The viaduct: its line, bays of 14 m, and the two piers between which the station plot lays three bays of its own. */
export const VIADUCT = { z: 205, bay: 14, west: -280, east: 434, station: [14, 56] as P2, h: 15 };
/** The four bays taken out in 1972 for the by-pass. */
export const BRIDGE_BAYS: P2 = [364, 420];
/** Where the railway runs beyond the viaduct, both ways. */
export const RAIL_WEST: P2[] = [[-280, 205], [-420, 205], [-620, 190], [-900, 120]];
export const RAIL_EAST: P2[] = [[434, 205], [560, 205], [720, 190], [900, 150]];
/** The level ground of the goods yard on the hill. */
export const GOODS = { x0: -470, x1: -300, z0: 208, z1: 262, h: 15 };

// ------------------------------------------------------------------ the lie of the land

/** The height of the market place. */
export const MARKET_H = 1.5;
export const KNOLL = { x: -262, z: -222, r: 62, h: 10 };
const bump = (x: number, z: number, cx: number, cz: number, r: number) => 1 - smoothstep(0, r, Math.hypot(x - cx, z - cz));

function beyond(x: number, pts: P2[]): number {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    if (i === 0 && x > 405 && x < ax) return az;
    if ((x - ax) * (x - bx) <= 0) return az + ((bz - az) * (x - ax)) / (bx - ax);
  }
  return NaN;
}

/** The country before anything was levelled in it. */
export function natural(x: number, z: number): number {
  const d = riverDist(x, z);
  const r = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  const n = 0.5 + 0.5 * Math.sin(x * 0.009 + 1.7) * Math.cos(z * 0.011 - 0.6);
  const n2 = 0.5 + 0.5 * Math.sin(x * 0.021 + z * 0.017 + 2.1);
  // the valley side north of the river: a slope the old town climbs, easier further up
  const up = Math.max(0, 40 - z);
  const open = 1 - smoothstep(330, 480, x);
  let h = (Math.min(up, 105) * 0.027 + Math.max(0, up - 105) * 0.013) * open;
  // the church stands on a rise, the castle on a lower one by the market
  h += 1.5 * bump(x, z, 78, -47, 75) + 0.5 * bump(x, z, -52, -8, 70);
  // the market place was dug level, a shelf in the slope with the High Street climbing to it from the bridge
  const m = Math.hypot(Math.max(0, -28 - x, x - 27), Math.max(0, -40 - z, z - 25));
  h += (MARKET_H - h) * (1 - smoothstep(0, 30, m));
  // the far side: meadows, then a long rise to the south
  h += Math.max(0, z - 250) * 0.009 * smoothstep(40, 200, d);
  // the hills stand round it all, but for the two gaps the old road goes through
  const gap = (1 - smoothstep(90, 330, Math.abs(x - 50))) * (1 - smoothstep(850, 1300, Math.abs(z)));
  h += smoothstep(430, 860, r) * (12 + 46 * n + 12 * n2) * smoothstep(40, 260, d) * (1 - 0.93 * gap);
  // a dry hollow across the North Road, where the by-pass runs under its roundabout without a deep cutting
  h -= 6 * bump(x, z, 74, -505, 240);
  // the ridge west of the town, with the stone circle on a knoll of it
  h += 15 * smoothstep(240, 420, -x) * smoothstep(90, 330, -z);
  h += KNOLL.h * bump(x, z, KNOLL.x, KNOLL.z, KNOLL.r);
  // the hill the railway comes out of, with the goods yard cut into it, and the one it goes into
  const g = Math.hypot(Math.max(0, GOODS.x0 - x, x + 292), Math.max(0, (200 - z) * 1.75, z - 290));
  const west = smoothstep(0, 70, g);
  h = h * west + (GOODS.h + Math.max(0, z - 268) * 0.05) * (1 - west);
  h += 24 * bump(x, z, 670, 180, 210);
  // the railway's cuttings and banks beyond the viaduct
  const rz = x < 0 ? beyond(x, RAIL_WEST) : beyond(x, RAIL_EAST);
  if (!Number.isNaN(rz) && (x < -284 || x > 405)) {
    const s = Math.hypot(z - rz, x < 0 ? 0 : Math.max(0, 437 - x));
    const lim = Math.max(0, s - 4.5) / 1.8;
    h = Math.min(Math.max(h, 15 - lim), 15 + lim);
  }
  return h;
}

// ------------------------------------------------------------------ the streets the plots are laid out along

/** Each is a polyline; a plot is placed so many metres along it and so far to one side. */
export const STREETS = {
  /** Out of the top of the market, on the Roman line: the North Road. */
  north: [[10, -38], [13, -62], [17, -92], [24, -150], [32, -215], [42, -300], [54, -380], [63, -440]] as P2[],
  london: [[0, 91], [-1, 112], [-4, 150], [-7, 190], [-7, 220], [-11, 262], [-24, 330], [-36, 410], [-46, 490], [-50, 540]] as P2[],
  west: [[-23, -36], [-60, -44], [-110, -52], [-170, -60], [-250, -72], [-330, -98], [-420, -142], [-520, -186], [-700, -262]] as P2[],
  east: [[13, 8], [40, 7], [66, 0], [100, -6], [140, -11], [190, -18], [245, -30], [320, -34], [405, -30], [500, -14], [620, 10], [760, 30]] as P2[],
  church: [[11, -42], [34, -41], [53, -46]] as P2[],
  priory: [[-1, 38], [-22, 36.5], [-71, 36]] as P2[],
  mill: [[-1, 42], [30, 42.5], [60, 42], [96, 41]] as P2[],
  /** Mill Lane as it runs on past the works into Mill End, and on to the industrial estate. */
  millEnd: [[96, 41], [128, 39], [158, 42], [184, 58], [206, 78]] as P2[],
  riverside: [[206, 78], [226, 104], [236, 136], [242, 190], [240, 252]] as P2[],
  row: [[18.4, -109.4], [-20, -109.2], [-62, -106], [-98, -103]] as P2[],
  albert: [[-140, 152], [-80, 155], [-5, 156.5], [70, 156.5], [137.5, 152]] as P2[],
  station: [[-140, 104], [-100, 100], [-50, 98], [0, 98], [60, 99], [105, 103], [134, 110.5]] as P2[],
  // --- the railway
  stationApproach: [[33, 156.5], [33, 182]] as P2[],
  eastStreet: [[134, 110.5], [137.5, 152]] as P2[],
  eastStreetSouth: [[137.5, 152], [137.5, 197]] as P2[],
  foundry: [[137.5, 177], [181, 177]] as P2[],
  goodsLane: [[-17, 296], [-90, 300], [-170, 292], [-250, 276], [-330, 262], [-376, 252]] as P2[],
  /** From Foundry Close to the footbridge. */
  foundryPath: [[181, 177], [187, 180], [187.4, 194.6]] as P2[],
  farmLane: [[-17, 296], [40, 297], [100, 290], [150, 279]] as P2[],
  // --- between the wars
  /** The arterial road of the 1930s, from the North Road round to the road east. */
  kingsway: [[29.4, -194], [90, -194], [160, -180], [212, -140], [238, -88], [245, -30]] as P2[],
  /** The council's first estate, in a crescent. */
  haig: [[20.5, -120], [70, -113], [130, -108], [172, -94], [196, -62], [200, -20.5]] as P2[],
  // --- after the war
  victory: [[-140, 139], [-200, 139], [-290, 136], [-290, 99]] as P2[],
  ashfield: [[-140, 104], [-210, 102], [-290, 99]] as P2[],
  coronation: [[-98, -103], [-140, -106], [-184, -112]] as P2[],
  beech: [[35.6, -246], [80, -252], [130, -250], [165, -238]] as P2[],
  larch: [[165, -238], [190, -212], [189, -160]] as P2[],
  rowan: [[26.4, -170], [-30, -170], [-84, -178], [-128, -202]] as P2[],
  willow: [[-128, -202], [-150, -246]] as P2[],
  /** The council's estate of the 1960s: a tower, a parade and a pub. */
  estate: [[38.4, -270], [-20, -268], [-76, -262], [-108, -243]] as P2[],
  meadow: [[-108, -243], [-128, -294]] as P2[],
  orchard: [[-128, -54.5], [-131, 4]] as P2[],
  kestrel: [[-238, -70], [-240, -122]] as P2[],
  heron: [[-240, -122], [-298, -129]] as P2[],
  wren: [[-240, -122], [-184, -128]] as P2[],
  hill: [[-318, -94], [-322, -140], [-342, -186], [-350, -240]] as P2[],
  northgate: [[-150, -344], [-60, -338], [46.8, -332]] as P2[],
  // --- the estate of the 2000s, between London Road and the railway's hill
  mallard: [[-28.6, 356], [-70, 352], [-112, 362], [-132, 392], [-116, 428], [-70, 438], [-39.8, 436]] as P2[],
  teal: [[-112, 362], [-128, 334], [-154, 322]] as P2[],
  coot: [[-132, 392], [-172, 398]] as P2[],
  heather: [[-82, 353.5], [-84, 392]] as P2[],
  depot: [[296, -32.5], [298, 30], [286, 84], [226, 104]] as P2[],
};

/**
 * A point `off` metres to the left of a street (to the right if negative), `s` metres along it, and
 * the turn that faces something standing there toward the street. Plots, lamps and parked cars are
 * all placed with it.
 */
export function beside(pts: P2[], s: number, off: number): { x: number; z: number; rotY: number } {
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

export const streetLength = (pts: P2[]): number => {
  let n = 0;
  for (let i = 0; i + 1 < pts.length; i++) n += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return n;
};
/** The part of a street between two of its lengths. */
export function part(pts: P2[], s0: number, s1: number): P2[] {
  const at = (s: number): P2 => {
    const p = beside(pts, s, 0);
    return [p.x, p.z];
  };
  const out: P2[] = [at(s0)];
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s > s0 + 0.5 && s < s1 - 0.5) out.push(pts[i]);
  }
  return [...out, at(s1)];
}

/** Where the road west crosses the brook, which was led square under it. */
export const BROOK_CROSSING: P2 = [-444.5, -152.6];

/** Ground that is kept for what is no plot: [x, z, width, depth, turn, from, until]. */
export const GROUNDS = {
  park: [-207, -8.5, 100, 37, 0, 1887, Infinity],
  cemetery: [-300, -48, 50, 50, 0, 1857, Infinity],
  churchyard: [77, -72, 44, 21, 0, 960, Infinity],
  gasworks: [-172, 180, 29, 29, 0, 1865, 2016],
  retorts: [-196, 168, 15, 26, 0, 1865, 1962],
  allotments: [-76, 246, 54, 32, 0, 1892, Infinity],
  cricket: [-166, 250, 86, 62, 0, 1868, Infinity],
  parkAndRide: [-136, 609, 78, 60, 0, 2003, Infinity],
  playground: [-57, -235, 24, 20, 0, 1969, Infinity],
  school: [-89.5, 6, 34, 30, 0, 1874, Infinity],
  recreation: [-100, 42, 44, 30, 0, 1921, Infinity],
  circle: [KNOLL.x, KNOLL.z, 34, 34, 0, -3000, Infinity],
  meadows: [110, 330, 110, 80, 0, 1100, Infinity],
} as const satisfies Record<string, readonly [number, number, number, number, number, number, number]>;

/** Where ricks stand in the fields: [x, z, length]. */
export const RICKS: [number, number, number][] = [[166, 244, 26], [-170, 150, 20], [262, -90, 24], [-90, -235, 24], [300, 60, 24], [-60, 330, 20], [80, 410, 20]];

/** Fields of corn, where it stood in stooks and later lay in bales. */
export const STOOKS: P2[] = [[330, -230], [-60, 405], [-330, -330]];
export const BALES: P2[] = [[330, -230], [300, 250], [-330, -330]];

/** Where the last of Mill End's back-to-backs stood: a car park from 1965 until the flats. */
export const CAR_PARK_AT = 75.5;
