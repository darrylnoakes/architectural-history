import { riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The land the French city stands on. +x east, +z south; the crossing of the two Roman streets is the origin.
 *
 * The river comes in from the west in wide bends through water meadows, passes under the castle hill, divides round
 * the mill island (the bras des Moulins runs along the foot of the town), goes under the old bridge and leaves for the
 * east. The late Roman town sits on a low terrace on the north bank. Behind it the ground dips, where the outer wall and
 * its ditch ran, and then the side of the valley rises to the open plateau. The castle stands on a spur of it. The
 * railway runs along the flat ground south of the river, and the land rises again, more gently, beyond the faubourg.
 */
export type P2 = [number, number];

export const CENTRE: P2 = [0, 30];
export const RADIUS = 720;

// ------------------------------------------------------------------ water

/** The mill channel, which both leaves and rejoins the river; then the brook that comes down west of the castle. */
export const MILL_ARM: [number, number, number][] = [[-192, 141, 4], [-166, 119, 4.2], [-132, 105, 4.5], [-85, 101, 4.5], [-46, 106, 4.5], [-14, 124, 4]];
export const BROOK: [number, number, number][] = [[-392, -215, 0.9], [-384, -130, 1.2], [-386, -45, 1.6], [-368, 20, 1.9], [-350, 84, 2.2]];
/** An old bend of the river, cut off long ago. */
export const OXBOW: [number, number, number][] = [[-560, 30, 6], [-510, 8, 7], [-462, 18, 6.5], [-446, 40, 5]];

/**
 * The banks are green outside the town. Inside it the port below the old bridge had its stone quay in the 1760s, when the
 * engineers of the Ponts et Chaussées were at work on every navigable river; the canal trade and the railway brought the rest.
 */
export const RIVER: WindingRiver = {
  path: [[-860, -60, 9], [-745, 0, 9.5], [-650, 84, 10.5], [-565, 112, 12], [-485, 84, 11], [-410, 66, 11], [-335, 74, 11.5], [-268, 100, 13], [-196, 142, 12.5], [-125, 158, 13], [-58, 140, 12.5], [10, 112, 12], [66, 105, 12], [128, 108, 12], [195, 112, 12.5], [255, 128, 14], [318, 122, 13], [378, 88, 12.5], [442, 58, 13], [512, 72, 14], [558, 130, 13], [580, 212, 12], [628, 290, 13], [720, 322, 12], [860, 300, 12]],
  streams: [{ path: MILL_ARM, depth: 1.5, fall: 1.1 }, { path: BROOK }, { path: OXBOW, still: true, depth: 1 }],
  islands: [
    { at: [262, 130], length: 46, width: 8 },
    { at: [-540, 102], length: 30, width: 7, kind: 'bar' },
    { at: [520, 88], length: 26, width: 6, kind: 'bar' },
  ],
  // (each at its mill: the head of the arm is held up for the wheels)
  weirs: [{ at: [-150, 155], drop: 0.5 }],
  quays: [
    { from: [19, 95], to: [74, 95], side: 'left', since: 1764, style: 'stone', width: 3.4 },
    { from: [82, 95], to: [120, 95], side: 'left', since: 1845, style: 'stone', width: 3.4 },
    { from: [26, 124], to: [118, 120], side: 'right', since: 1852, style: 'stone', width: 3.4 },
    { from: [142, 122], to: [208, 126], side: 'right', since: 1872, style: 'brick', width: 3 },
    { from: [300, 112], to: [400, 66], side: 'left', since: 1956, style: 'concrete', width: 5 },
    { from: [-120, 96], to: [-60, 96], side: 'left', since: 1780, style: 'rubble', width: 1.6, stream: 0 },
  ],
  // (turf runs down to the water; the bare earth under it is narrow and damp)
  banks: { slip: 0.6, mud: 0.5, earth: 0x7f8450, bar: 0xa3a272, mudTone: 0x6f6d50 },
};
export const field = riverField(RIVER);

/** The bridges: the old one on the Grande Rue, the suspension bridge, the footbridge to the mill island. */
export const bridgeAt = (x: number, z: number) => {
  const a = field.beside(field.along(x, z), -1, 0);
  const b = field.beside(field.along(x, z), 1, 0);
  // (the plot runs from bank to bank: its front looks to the south bank)
  return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, rotY: Math.atan2(b.x - a.x, b.z - a.z) };
};
export const PONT = bridgeAt(10, 112);
export const PONT_SUSPENDU = bridgeAt(128, 108);
export const PASSERELLE = bridgeAt(-58, 140);
/** A point `along` metres beyond the middle of a bridge, towards the south bank. */
export const over = (p: { x: number; z: number; rotY: number }, along: number): P2 => [p.x + Math.sin(p.rotY) * along, p.z + Math.cos(p.rotY) * along];

/** How far a point is from the middle of a line of water. */
const waterline = (path: readonly (readonly [number, number, number])[], x: number, z: number): number => {
  let d = Infinity;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const [ux, uz] = [path[i][0] - ax, path[i][1] - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
    d = Math.min(d, Math.hypot(x - ax - t * ux, z - az - t * uz));
  }
  return d;
};
/**
 * Where the plough goes: not in the meadows, which the river floods in winter, nor on the steep sides of the castle hill,
 * nor right up to the walls and the back doors of the faubourg, where the beasts of the town had their common.
 */
export function fertile(x: number, z: number): number {
  const wide = 84 + 16 * Math.sin(x / 63 + 1) + 9 * Math.sin(z / 29 + x / 41);
  const meadow = Math.min(waterline(RIVER.path, x, z) - wide, waterline(OXBOW, x, z) - wide * 0.6, waterline(BROOK, x, z) - wide * 0.3);
  const hill = Math.hypot(x - CASTLE_HILL.x, z - CASTLE_HILL.z) - 104 - 7 * Math.sin(x / 17) * Math.sin(z / 23);
  const common = Math.hypot(Math.max(0, -150 - x, x - 190), Math.max(0, -150 - z, z - 210)) - 52 - 9 * Math.sin(x / 37 + z / 51);
  return smoothstep(-5, 7, Math.min(meadow, hill, common));
}

// ------------------------------------------------------------------ the railway and the canal

/** The line of 1849. It is straight through the station, whose plot lays its own two tracks. */
export const STATION = { x: 16, z: 200 };
export const RAIL_Z = STATION.z + 9.6;
export const TRACKS = [STATION.z + 8.5, STATION.z + 10.75];
export const TGV = { x: 330, since: 2007 };
export const RAIL: P2[] = [[-900, 330], [-760, 300], [-640, 262], [-540, 234], [-450, 217.5], [-360, 210.4], [-300, RAIL_Z], [900, RAIL_Z]];
export function railZ(x: number): number {
  for (let i = 1; i < RAIL.length; i++) {
    const [a, b] = [RAIL[i - 1], RAIL[i]];
    if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return RAIL_Z;
}
/** The line climbs onto a bank to cross the river on its viaduct. */
export const VIADUCT = { x0: 538, x1: 626, h: 5 };
export const railY = (x: number): number => VIADUCT.h * smoothstep(400, 520, x) * (1 - smoothstep(660, 800, x));

/**
 * The lateral canal: most were dug under the Becquey plan of 1820 and after. It keeps to the south side of the valley and
 * comes down by a lock into the river above the town.
 */
export const CANAL = { since: 1841, half: 6.5, depth: 1.7, water: -0.55, pts: [[-760, 196], [-650, 194], [-560, 176], [-470, 158], [-380, 152], [-300, 158], [-262, 161]] as P2[] };

// ------------------------------------------------------------------ relief

/** The late Roman wall's box: the terrace is level inside it. */
export const CASTRUM_BOX = { west: -58.5, east: 95, north: -98.5, south: 34 };
export const TERRACE = 4.4;
const MARKET = { x0: -75, x1: -27, z0: 43, z1: 86, h: 2.4 };
export const CASTLE_HILL = { x: -272, z: -66, top: 37, foot: 96, h: 14 };

/** Where the north side of the valley begins to rise, and the south side. */
const northFoot = (x: number) => -196 + 22 * Math.sin(x / 190 + 0.9) + 0.00022 * x * x;
const southFoot = (x: number) => 318 + 24 * Math.sin(x / 170 + 2.2);

export const SHELF: P2 = [-24, -430];
const ease = (t: number) => {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return 0.45 * k + 0.55 * k * k * (3 - 2 * k);
};

function land(x: number, z: number): number {
  // the plateau: long low swells of chalk, with nothing steep
  const n = Math.sin(x * 0.0072 + 1.1) * Math.cos(z * 0.0081 + 0.3) + 0.35 * Math.sin(x * 0.017 + z * 0.011 + 1.9);
  const north = northFoot(x) - z;
  const south = z - southFoot(x);
  let h = (30 + 5 * n) * smoothstep(0, 430, north) + (15 + 5 * n) * smoothstep(0, 360, south);
  // a shelf on the slope, where the road to Flanders crosses it
  h += (15.5 - h) * (1 - smoothstep(60, 210, Math.hypot((x - SHELF[0]) * 0.72, z - SHELF[1])));
  // the spur with the castle at its end
  const c = CASTLE_HILL;
  const [dx, dz] = [-74, -280];
  const t = Math.max(0, Math.min(1, ((x - c.x) * dx + (z - c.z) * dz) / (dx * dx + dz * dz)));
  const ridge = (10 + 8 * t) * (1 - smoothstep(16, 92, Math.hypot(x - c.x - t * dx, z - c.z - t * dz)));
  const hill = c.h * (1 - smoothstep(c.top, c.foot, Math.hypot(x - c.x, z - c.z)));
  h = Math.max(h + ridge * (1 - smoothstep(4, 22, h)), hill, hill * 0.5 + h * 0.5);
  // the old town's terrace, falling away on all four sides
  const b = CASTRUM_BOX;
  const [w, e, no, so] = [(b.west - 5 - x) / 48, (x - b.east - 4) / 44, (b.north - 4 - z) / 34, (z - b.south - 3) / 48];
  const out = Math.hypot(Math.max(0, w, e), Math.max(0, no, so));
  h += TERRACE * (1 - ease(out));
  // the market place is a level shelf cut and filled on the terrace's south-west slope
  const k = MARKET;
  const shelf = Math.hypot(Math.max(0, (k.x0 - x) / 14, (x - k.x1) / 14), Math.max(0, (k.z0 - z) / 8, (z - k.z1) / 13));
  h += (k.h - h) * (1 - smoothstep(0, 1, shelf));
  // the line runs on the flat, or is cut into the foot of the slope
  const off = Math.abs(z - railZ(x));
  h *= smoothstep(9, 60, off);
  const v = VIADUCT;
  // (the bank ends at the viaduct's abutments)
  const bank = railY(x) * (x < v.x0 || x > v.x1 ? 1 : 0);
  if (bank > 0) h = Math.max(h, bank - Math.max(0, off - 4.6) / 1.6);
  return h;
}

/** The land before anything was built on it. */
export const natural = land;

/** Level ground under the larger buildings, with a short bank round it where the land slopes (set by `plots.ts`). */
export interface Pad {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  h?: number;
}
const pads: (Required<Pad> & { c: number; s: number })[] = [];
const cells = new Map<number, number[]>();
const CELL = 24;
const SKIRT = 5;
const key = (i: number, j: number) => (i + 500) * 1000 + j + 500;
export function addPads(list: Pad[]): void {
  for (const p of list) {
    const i = pads.length;
    pads.push({ ...p, h: p.h ?? land(p.x, p.z), c: Math.cos(p.rotY), s: Math.sin(p.rotY) });
    const r = Math.hypot(p.w, p.d) / 2 + SKIRT;
    for (let a = Math.floor((p.x - r) / CELL); a <= Math.floor((p.x + r) / CELL); a++)
      for (let b = Math.floor((p.z - r) / CELL); b <= Math.floor((p.z + r) / CELL); b++) {
        const k = key(a, b);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k)!.push(i);
      }
  }
}

/**
 * The streets are benched into the slopes they run along: level from side to side, or the ground between two sides would
 * stand above the carriageway. (Set by `roads.ts`.)
 */
const benches = new Map<number, [number, number, number, number, number, number][]>();
let streets = 0;
const BANK = 5;
/** The level strip beyond the pavement: the ground is drawn in triangles some metres long, and they must not lift its edge. */
const SHOULDER = 2;
export function benchStreet(pts: P2[], half: number): void {
  const r = half + BANK;
  const n = streets++;
  pts.slice(1).forEach((q, i) => {
    const p = pts[i];
    for (let a = Math.floor((Math.min(p[0], q[0]) - r) / CELL); a <= Math.floor((Math.max(p[0], q[0]) + r) / CELL); a++)
      for (let b = Math.floor((Math.min(p[1], q[1]) - r) / CELL); b <= Math.floor((Math.max(p[1], q[1]) + r) / CELL); b++) {
        const k = key(a, b);
        if (!benches.has(k)) benches.set(k, []);
        benches.get(k)!.push([p[0], p[1], q[0], q[1], half, n]);
      }
  });
}
/**
 * The level of the street no further than `far` beyond its edge, how near it is (1 on it, 0 at the limit) and how far off
 * its edge. Where two meet, the one benched first keeps its level from side to side and the other comes to it: a mean of
 * the two would twist both carriageways.
 */
export function streetAt(x: number, z: number, far = BANK): { h: number; k: number; off: number } | null {
  const near = new Map<number, { d: number; half: number; x: number; z: number }>();
  for (const [ax, az, bx, bz, half, n] of benches.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
    const [ux, uz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
    const q = { d: Math.hypot(x - ax - t * ux, z - az - t * uz), half, x: ax + t * ux, z: az + t * uz };
    if (q.d < half + far && q.d < (near.get(n)?.d ?? Infinity)) near.set(n, q);
  }
  let [sum, left, off] = [0, 1, Infinity];
  for (const [, q] of [...near].sort((p, q) => p[0] - q[0])) {
    const k = 1 - smoothstep(q.half + Math.min(SHOULDER, far / 2), q.half + far, q.d);
    sum += land(q.x, q.z) * k * left;
    left *= 1 - k;
    off = Math.min(off, q.d - q.half);
  }
  return left < 1 ? { h: sum / (1 - left), k: 1 - left, off } : null;
}

export function relief(x: number, z: number): number {
  const [h, off] = levelled(x, z);
  const s = streetAt(x, z);
  // (a plot keeps its own level up to its edge, and a street up to the edge of its pavement)
  return s ? h + (s.h - h) * s.k * Math.max(smoothstep(0, 0.9, off), 1 - smoothstep(0, 0.35, s.off)) : h;
}
/** The land with the yards levelled into it, and how far off the nearest yard is. */
function levelled(x: number, z: number): [number, number] {
  const h = land(x, z);
  const near = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
  if (!near) return [h, SKIRT];
  let [sum, weight, most] = [0, 0, 0];
  let least = SKIRT;
  for (const i of near) {
    const p = pads[i];
    const [dx, dz] = [x - p.x, z - p.z];
    const [u, v] = [Math.abs(dx * p.c - dz * p.s) - p.w / 2, Math.abs(dx * p.s + dz * p.c) - p.d / 2];
    const d = Math.hypot(Math.max(0, u), Math.max(0, v));
    if (d >= SKIRT) continue;
    least = Math.min(least, d);
    const k = (1 - d / SKIRT) ** 2 / (d + 0.03);
    sum += p.h * k;
    weight += k;
    most = Math.max(most, 1 - smoothstep(0, SKIRT, d));
  }
  return [weight ? h + (sum / weight - h) * most : h, least];
}
