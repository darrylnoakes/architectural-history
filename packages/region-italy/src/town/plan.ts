import { P, riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The land the city stands on. +x east, +z south, and the river runs from west to east.
 *
 * It comes down out of the hills in the north-west, swings about between banks of gravel in the western plain, passes
 * the town in one long even bend with the walls on its left bank, and leaves to the south-east. The town is flat. The
 * hills close in on the north, near enough for the villas and the convent to look down on the roofs, and only far off on
 * the south, so that the railway, the modern suburbs and the motorways lie in the plain.
 */
export type P2 = [number, number];
export const CENTRE: P2 = [0, 20];
export const RADIUS = 650;

/** [x, z, half width of the water] */
const PATH: [number, number, number][] = [
  [-900, -250, 13], [-800, -215, 14], [-700, -190, 14], [-652, -150, 15], [-628, -95, 16], [-600, -46, 17], [-555, -18, 17], [-510, -4, 16], [-476, 30, 17], [-455, 78, 18],
  [-425, 126, 20], [-376, 148, 20], [-325, 142, 19], [-280, 119, 16], [-235, 95, 14], [-190, 82, 12.5], [-150, 81, 12], [-112, 88, 12], [-76, 93, 12], [-36, 96, 12], [0, 96.5, 12], [36, 96, 12],
  [75, 93.6, 12], [112, 89, 12], [146, 81.5, 12], [182, 75, 12], [221, 76, 12], [261, 88, 12], [310, 91, 12], [345, 94.5, 12], [376, 111, 12], [402, 146, 12], [414, 190, 13], [417, 220, 13], [414, 257, 13],
  [402, 312, 14], [404, 372, 15], [422, 432, 16], [446, 496, 16], [500, 560, 17], [590, 610, 17], [700, 640, 17],
];
/** The mills' weir (pescaia), laid slantwise across the river to send the water to the mill race. */
export const WEIR: P2 = [47, 95.4];
/** The brook that comes down past the convent hill to the western meadows, and the ditch of the eastern fields. */
const BROOK: [number, number, number][] = [
  [-372, -470, 0.8], [-352, -400, 1], [-366, -330, 1.2], [-350, -262, 1.3], [-420, -196, 1.5], [-446, -130, 1.6], [-430, -96, 1.7], [-452, -66, 1.8], [-490, -46, 1.9], [-514, -6, 2],
];
const DITCH: [number, number, number][] = [[420, -330, 0.8], [396, -240, 1], [372, -150, 1.1], [357, -70, 1.3], [357, -18, 1.4], [359, 40, 1.5], [363, 80, 1.6], [364, 104, 1.8]];

export const river: WindingRiver = {
  path: PATH,
  depth: 2.5,
  streams: [{ path: BROOK }, { path: DITCH }],
  islands: [
    { at: [-424, 122], length: 46, width: 13, kind: 'bar' },
    { at: [-340, 147], length: 40, width: 11, kind: 'bar' },
    { at: [-606, -52], length: 34, width: 9, kind: 'bar' },
    { at: [403, 352], length: 34, width: 8, kind: 'bar' },
  ],
  weirs: [{ at: WEIR, drop: 0.35 }],
  // the stone embankments (lungofiume) of united Italy, between the two bridges
  quays: [
    { from: [-104, 74], to: [30, 84], side: 'left', since: 1888, style: 'stone', width: 3 },
    { from: [-22, 108], to: [140, 95], side: 'right', since: 1892, style: 'stone', width: 3 },
  ],
  banks: { slip: 1.25, mud: 0.3, bar: 0xcdbf9f, earth: 0x9a8057, bed: 0x8c8266, deep: 0x5f7d6e, shallow: 0x93a082 },
};
export const field = riverField(river);

/** A place beside the river: abreast of x, `off` metres out from the water on a side (+1 the right bank, south), and the turn of a building whose back is to the water. */
export function bank(x: number, side: 1 | -1, off: number): { x: number; z: number; rotY: number } {
  const c = field.courses[0];
  let best = 0;
  for (let i = 0; i < c.n; i++) if (Math.abs(c.z[i] - 96) < 110 && Math.abs(c.x[i] - x) < Math.abs(c.x[best] - x)) best = i;
  const [nx, nz] = [-c.dz[best] * side, c.dx[best] * side];
  const d = c.half[best] + off;
  return { x: Math.round((c.x[best] + nx * d) * 100) / 100, z: Math.round((c.z[best] + nz * d) * 100) / 100, rotY: Math.round(Math.atan2(nx, nz) * 1000) / 1000 };
}
/** The middle of a bridge square across the river at x, and its two ends `reach` metres from there: [north, south]. */
export function crossing(x: number, reach = 20): { x: number; z: number; rotY: number; ends: [P2, P2] } {
  const a = bank(x, 1, 0);
  const s = [Math.sin(a.rotY), Math.cos(a.rotY)];
  const q = field.courses[0];
  let i = 0;
  for (let k = 0; k < q.n; k++) if (Math.abs(q.z[k] - 96) < 110 && Math.abs(q.x[k] - x) < Math.abs(q.x[i] - x)) i = k;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const [cx, cz] = [r2(q.x[i]), r2(q.z[i])];
  return { x: cx, z: cz, rotY: a.rotY, ends: [[r2(cx - s[0] * reach), r2(cz - s[1] * reach)], [r2(cx + s[0] * reach), r2(cz + s[1] * reach)]] };
}

// ------------------------------------------------------------------ the hills

/** The hill of the lord's keep, the convent's, and the villa's spur: [x, z, radius, height]. */
export const ROCCA = { x: 255, z: -238, r: 120, h: 30 };
export const CONVENT = { x: -232, z: -338, r: 118, h: 30 };
export const SPUR = { x: 130, z: -338, r: 110, h: 20 };
/** Where the motorway goes into the northern hills. */
export const PORTAL = { x: -552, z: -262, y: 15 };

const bump = (x: number, z: number, h: { x: number; z: number; r: number; h: number }, top = 0.16): number => h.h * (1 - smoothstep(h.r * top, h.r, Math.hypot(x - h.x, z - h.z)));
/** Where the hills begin on the north and on the south. */
export const northEdge = (x: number): number => -246 + 16 * Math.sin(x / 96 + 0.7) + 9 * Math.sin(x / 41) + 60 * smoothstep(300, 560, x);
const southEdge = (x: number): number => 560 + 34 * Math.sin(x / 150 + 2) + 14 * Math.sin(x / 57) + 520 * (1 - smoothstep(-640, -330, x));

/** The land without the river's own banks (the engine digs those). */
export function relief(x: number, z: number): number {
  const north = smoothstep(0, 330, northEdge(x) - z);
  const south = smoothstep(0, 420, z - southEdge(x));
  // (the plain runs on to the south-west, where the motorway goes)
  const far = smoothstep(720, 1500, Math.hypot(x, z - 150)) * smoothstep(0, 700, z < 300 ? 700 : Math.abs(x + 740 + (z - 600) * 0.3));
  const n = 0.5 + 0.5 * Math.sin(x * 0.0125 + 0.4) * Math.cos(z * 0.0105 + 1.1);
  const n2 = 0.5 + 0.5 * Math.sin(x * 0.027 - z * 0.019 + 0.7);
  const n3 = Math.sin(x * 0.051 + z * 0.033) * Math.cos(z * 0.047 - x * 0.012);
  let h = north * (20 + 42 * n + 17 * n2 + 3 * n3) + south * (12 + 34 * n + 15 * n2) + far * (18 + 42 * n);
  // a low swell in the plain, out of sight of the level town
  h += 1.1 * smoothstep(430, 700, Math.hypot(x, (z - 90) * 1.15)) * (1 + n3);
  h += bump(x, z, ROCCA) + bump(x, z, CONVENT) + bump(x, z, SPUR, 0.25);
  // the hill the motorway's tunnel goes into, steep above the portal
  const t = (PORTAL.z - 6 - z) / 46;
  h += (15 * smoothstep(-150, PORTAL.z + 4, z) + 22 * smoothstep(0, 1, t)) * (1 - smoothstep(50, 120, Math.abs(x - PORTAL.x)));
  // the Etruscans levelled the ground for their tombs, and the villas' builders theirs
  h *= smoothstep(30, 74, Math.hypot(x - 46, z + 258)) * smoothstep(14, 40, Math.hypot(Math.max(0, Math.abs(x + 110) - 102), Math.max(0, Math.abs(z + 206) - 28)));
  if (h <= 0) return 0;
  const s = field.at(x, z);
  return h * (s.course === 0 ? smoothstep(16, 130, s.e) : 1);
}

// ------------------------------------------------------------------ streets that bend

/** The Viale Europa and the streets beside it bow southward with the old field lanes they were laid over. */
export function south(x: number, z: number, rotY = 0): { x: number; z: number; rotY: number } {
  const k = smoothstep(221, 252, z);
  const B = 12.5 * (1 + Math.cos((x + 52) / 52)) * (1 - 0.55 * smoothstep(120, 260, x));
  const d = (12.5 * -Math.sin((x + 52) / 52)) / 52;
  const r = (v: number) => Math.round(v * 100) / 100;
  return { x: r(x), z: r(z + k * B), rotY: Math.round((rotY - Math.atan(d * k)) * 1000) / 1000 };
}
/** The housing institute's suburb curves round the foot of the rise west of the gate. */
export function west(x: number, z: number, rotY = 0): { x: number; z: number; rotY: number } {
  const k = 1 - smoothstep(-40, -4, z);
  const t = (-235 - x) / 170;
  const B = -26 * Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
  const d = (26 * Math.PI * Math.cos(Math.max(0, Math.min(1, t)) * Math.PI)) / 170;
  const r = (v: number) => Math.round(v * 100) / 100;
  return { x: r(x), z: r(z + k * B), rotY: Math.round((rotY - Math.atan(d * k)) * 1000) / 1000 };
}
export const line = (f: (x: number, z: number) => { x: number; z: number }, pts: P2[], step = 16): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const n = Math.max(1, Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / step));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const q = f(pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * j) / n, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * j) / n);
      out.push([q.x, q.z]);
    }
  }
  return out;
};

// ------------------------------------------------------------------ squares

export const PIAZZA = { x0: 6, x1: 58, z0: -50, z1: -6 };
export const DUOMO_SQUARE = { x0: -78, x1: -30, z0: -30, z1: -5.5, since: 313 };
export const MARKET_SQUARE = { x0: -66, x1: -26, z0: 36, z1: 74 };
export const STATION_SQUARE = { x0: -26, x1: 26, z0: 156, z1: 172, since: 1864 };
export const GRASS = P.meadow;
