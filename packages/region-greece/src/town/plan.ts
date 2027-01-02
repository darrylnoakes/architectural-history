import { P, mix, riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the plan: where things lie, and the lie of the land. +x is east, +z is south, metres.
 *
 * North to south: the gulf (its water's edge at z -344), the low coastal plain with the harbour, the lip of the terrace
 * (8 m, z -2 to 26), the terrace of the old city to z 252, the torrent, and the citadel rock (70 m to its flat top, some
 * 91 m with the castle; the real rock is 575 m high). East of the terrace stands the knoll with the first citadel, 18 m.
 * At the north-east a neck of land with water on both sides stands for the Isthmus. The hills in the south and
 * north-east are a background. The three kilometres of plain between the old city and its harbour are three hundred
 * metres here, so that one look takes in the harbour, the city and the rock.
 *
 * The torrent comes down from the south-east, runs close under the terrace, goes round its west end and winds over the
 * western plain to a marshy mouth. It is straight and 12 m wide where a bridge stands (`BRIDGES`), and wider between.
 */
export type P2 = [number, number];
export type P3 = [number, number, number];
/** Quarter turns: which way a front looks. */
export const [S, E, N, W] = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
/** The turn that every mosque and the older graveyard have. */
export const QIBLA = (-134 * Math.PI) / 180;

/** The land's edge: from here the ground falls into the sea. */
export const SHORE = -340;
export const PLAIN = 0.7;
export const TERRACE = 8;
export const X = { harbour: 0, south: -145, west: -252, mid: 170, east: 226, station: 177 };
export const Z = { torrent: 290, quay: -311, coast: -264, inland: -217, rail: -170, suburban: -138.1, isthmus: -62, west: 158, forum: 163 };
/** Streets of the new town that run to the sea. */
export const AVENUES = [59, 118, 177, 236, 295, 354, 413];
/** Where roads cross the torrent: the middle of each bridge, and the way the road runs over it (0 north and south). */
export const BRIDGES = {
  main: { x: X.south, z: Z.torrent, turn: 0 },
  country: { x: 330, z: Z.torrent, turn: 0 },
  west: { x: -440, z: 155.5, turn: E },
  coast: { x: -385, z: -242, turn: E },
  motorway: { x: -600, z: -48, turn: E },
};
export const river: WindingRiver = {
  grain: 1.5,
  path: [
    [1010, 640, 8], [860, 548, 9], [730, 520, 11], [640, 446, 9], [556, 404, 12], [470, 372, 10], [420, 306, 10], [368, 290, 7], [330, 290, 6], [292, 290, 7],
    [238, 300, 11], [176, 293, 10], [110, 285, 9], [40, 296, 11], [-40, 297, 11], [-104, 290, 7], [-145, 290, 6], [-186, 290, 7],
    [-250, 302, 11], [-322, 312, 12], [-392, 282, 13], [-434, 222, 10], [-440, 180, 6.6], [-440, 155, 6], [-440, 128, 6.8],
    [-452, 84, 11], [-500, 64, 12], [-562, 44, 11], [-600, -8, 8], [-600, -48, 7], [-600, -84, 8], [-562, -112, 12], [-484, -106, 12], [-420, -130, 10], [-387, -168, 9], [-385, -214, 6.8], [-385, -242, 6], [-385, -266, 7], [-392, -300, 13], [-402, -338, 20], [-410, -380, 28],
  ],
  banks: { slip: 0.9, mud: 0, bar: P.wadiGravel, earth: mix(P.rendzinaSoil, P.wadiGravel, 0.4), bed: mix(P.wadiGravel, P.mud, 0.25), mudTone: mix(P.wadiGravel, P.mud, 0.3), deep: mix(P.water, P.algaeGreen, 0.2), shallow: mix(P.water, P.wadiGravel, 0.45) },
};
export const field = riverField(river);
/** Metres from the edge of the torrent's bed, less than 0 in it. */
export const shore = (x: number, z: number): number => field.edge(x, z);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const line = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
/** A bank, mostly straight and a little rounded at its head and foot. */
const bank = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t);

// ------------------------------------------------------------------ the shore

/** The bay south of the neck: the other sea of the Isthmus. */
export const BAY = { x0: 455, north: -304, south: -215 };
/** Metres inland from the edge of the land (less than 0 in the sea). */
export function inland(x: number, z: number): number {
  const wave = 5 * Math.sin(x / 61 + 0.6) + 3 * Math.sin(x / 27);
  // straight where quays, the beach of the ship sheds and the canal need it, and bent north toward the hills in the east
  const calm = Math.min(line(-112, -160, x) + line(215, 260, x), 1) * (1 - line(430, 462, x)) + line(612, 660, x);
  const gulf = z - (SHORE + wave * calm - 260 * smoothstep(640, 1000, x) - 60 * smoothstep(-560, -900, x));
  if (x < 380 || z > -170) return gulf;
  const top = lerp(-277, BAY.north, smoothstep(500, 524, x));
  const [a, b, c] = [x - BAY.x0, z - top, BAY.south - z];
  // the south-western corner is rounded
  const corner = a < 30 && c < 30 ? 30 - Math.hypot(30 - a, 30 - c) : Infinity;
  return Math.min(gulf, -Math.min(a, b, c, corner));
}
/** Ground that must lie at the level of the quays to their back edge. */
const apron = (x: number): number => (x > -98 && x < -38) || (x > 6 && x < 54) || (x > 146 && x < 208) ? 26 : x > 464 && x < 610 ? 60 : 3;
function coast(x: number, z: number): number {
  const d = inland(x, z);
  if (d < 0) return Math.max(-9, d * 0.3);
  const a = apron(x);
  return 0.012 * Math.min(d, 15) + (PLAIN - 0.18) * smoothstep(a, a + 9, d);
}
/** The bluff over the beach at the west, where the hotel of 1961 stands. */
export const BLUFF = { x: -505, z: -307, h: 6.5 };

// ------------------------------------------------------------------ level shelves and ways cut into the slopes

export interface Shelf {
  x: number;
  z: number;
  /** Half sizes, height, and the slope beside it. */
  w: number;
  d: number;
  h: number;
  k: number;
}
export const SPRING = { x: 50, z: 8, h: 3.4 };
export const THEATRE = { x: -200, z: 32, h: 3 };
export const CASTLE = { x: -75, z: 430 };
export const ROCK = { x0: -108, x1: 60, z0: 394, z1: 470, h: 70 };
export const KNOLL = { x0: 372, x1: 486, z0: 77, z1: 150, h: 18 };
export const CITADEL = { x: 398, z: 120 };

/** The harbour road up the lip of the terrace. */
const HARBOUR_RAMP: P3[] = [[0, -38, PLAIN], [0, 36, TERRACE]];
/** The way up to the knoll, slantwise across its west side. */
export const KNOLL_WAY: P3[] = [[326, 186, PLAIN], [338, 176, 3], [366, 134, 16.6], [374, 121, 18]];
/** Heights along a line of points, rising evenly from `y0` to `y1`. */
const rising = (pts: P2[], y0: number, y1: number): P3[] => {
  const at = pts.map((_, i) => pts.slice(1, i + 1).reduce((s, [x, z], k) => s + Math.hypot(x - pts[k][0], z - pts[k][1]), 0));
  return pts.map(([x, z], i) => [x, z, y0 + ((y1 - y0) * at[i]) / at[at.length - 1]]);
};
/** The way up the rock: four long bends on its west side, some three hundred metres at a slope of less than one in four. */
export const CASTLE_WAY: P3[] = rising([[-236, 396], [-224, 397], [-218, 401], [-196, 459], [-189, 463], [-183, 459], [-169, 405], [-163, 400], [-157, 404], [-143, 459], [-137, 463], [-131, 459], [-121, 408], [-110, 405]], 1, PLAIN + ROCK.h);
/** The south road down from the terrace to the bridge. */
const SOUTH_RAMP: P3[] = [[-145, 251, TERRACE], [-145, 273, 0.9]];
interface Way {
  pts: P3[];
  half: number;
  k: number;
  /** Metres from its edge beyond which the bank under it falls steeply, so that it does not bury the cliffs. */
  fill?: number;
}
const WAYS: Way[] = [
  { pts: HARBOUR_RAMP, half: 9, k: 0.55 },
  { pts: SOUTH_RAMP, half: 5.5, k: 0.8 },
  { pts: KNOLL_WAY, half: 3, k: 0.8 },
  { pts: CASTLE_WAY, half: 3, k: 0.95, fill: 4 },
];
const BOXES = WAYS.map((w) => {
  const m = 30;
  const [xs, zs] = [w.pts.map((p) => p[0]), w.pts.map((p) => p[1])];
  return [Math.min(...xs) - m, Math.max(...xs) + m, Math.min(...zs) - m, Math.max(...zs) + m];
});

// ------------------------------------------------------------------ the land

/** 0 on the plain, 1 on the terrace. */
export function terrace(x: number, z: number): number {
  if (z < -4 || x < -330 || x > 256) return 0;
  // (its north-western corner lies back from the plain)
  const north = line(-2, 26, z + 2.5 * Math.sin(x / 31) * line(66, 100, Math.abs(x)) - 28 * line(-246, -268, x));
  return bank(Math.min(north, line(-322, -292, x), line(256, 230, x), line(283, 254, z)));
}
export const HILL = { x: -72, z: 96, h: 3 };
const templeHill = (x: number, z: number) => HILL.h * (1 - bank(Math.min(1, Math.hypot(Math.max(0, Math.abs(x - HILL.x) - 34), Math.max(0, Math.abs(z - HILL.z) - 18)) / 12)));
/** Metres outside a rectangle. */
const off = (x: number, z: number, r: { x0: number; x1: number; z0: number; z1: number }): P2 => [Math.max(r.x0 - x, x - r.x1, 0) * (x < r.x0 ? -1 : 1), Math.max(r.z0 - z, z - r.z1, 0) * (z < r.z0 ? -1 : 1)];
export function rock(x: number, z: number): number {
  if (x < -235 || x > 112 || z < 336 || z > 560) return 0;
  const wave = 5 * Math.sin(x / 17 + 1) + 4 * Math.sin(x / 8.3 + z / 19) + 3 * Math.sin(z / 11);
  // the flat top, the west ridge falling away from it, and cliffs on the other sides
  const west = line(-222, ROCK.x0, x);
  const [, dz] = off(x, z, ROCK);
  const [dx] = off(x, z, ROCK);
  const wide = dz < 0 ? 44 : 70;
  const t = Math.min(1, Math.max(0, Math.hypot(Math.max(0, dx) / 42, dz / wide) + (dx > 0 || dz ? wave * 0.004 : 0)));
  // (a cliff: steep in its upper half, a slope of fallen stone under it)
  const side = t < 0.45 ? 1 - (t / 0.45) * 0.62 : 0.38 * (1 - (t - 0.45) / 0.55) ** 1.4;
  return ROCK.h * Math.min(side, x < ROCK.x0 ? west * (0.35 + 0.65 * side) + 0.001 : 1);
}
export function knoll(x: number, z: number): number {
  if (x < 338 || x > 540 || z < 34 || z > 205) return 0;
  const [dx, dz] = off(x, z, KNOLL);
  return KNOLL.h * (1 - bank(Math.min(1, Math.hypot(dx / (dx < 0 ? 31 : 48), dz / (dz < 0 ? 40 : 50)))));
}
/** Hills beyond the rock and behind the Isthmus. */
function hills(x: number, z: number): number {
  let h = 0;
  if (z > 480) {
    const u = z - 560 - 34 * Math.sin(x / 120 + 1.2) - 16 * Math.sin(x / 47) + 60 * smoothstep(-330, -430, x) + 30 * smoothstep(300, 420, x);
    if (u > 0) h += (u < 260 ? u * 0.26 : 67.6 + (u - 260) * 0.1) * (0.85 + 0.2 * Math.sin(x / 83 + z / 140));
  }
  if (x > 690) h += Math.min(90, (x - 690) * 0.2) * smoothstep(-200, -290, z) * line(0, 120, inland(x, z));
  return h;
}
export function relief(x: number, z: number): number {
  if (z < -200) {
    const c = coast(x, z);
    let h = c + hills(x, z);
    if (x < -430 && x > -580) {
      // a level top behind the shore, its north side a low cliff, falling off gently inland
      const d = Math.max(Math.abs(x - BLUFF.x) - 36, 0) / 26;
      const s = Math.max(BLUFF.z - 14.5 - z, 0) / 8;
      const b = Math.max(z - BLUFF.z - 18, 0) / 60;
      h = Math.max(h, Math.min(h, 0) + BLUFF.h * (1 - bank(Math.min(1, Math.hypot(d, s, b)))));
    }
    return h;
  }
  let h = PLAIN;
  if (z < 285) {
    const t = terrace(x, z);
    h += (TERRACE - PLAIN) * t;
    if (x > -120 && x < -20 && z > 60 && z < 130) h += templeHill(x, z);
    // the notch in the terrace's lip where the great spring comes out
    const sx = Math.max(0, Math.abs(x - SPRING.x) - 15.6);
    if (sx < 12 && z > -24 && z < 34) {
      const north = SPRING.h - Math.max(0, SPRING.z - 17 - z) * 0.2;
      const lim = sx * 1.6 + Math.max(0, z - (SPRING.z + 14.5)) * 1.9;
      h = Math.max(Math.min(h, north + lim), Math.min(north - sx * 0.7, h + 4));
    }
    // the hollow of the theatre: level to the round floor, then rising under the seats
    const tx = Math.max(0, Math.abs(x - THEATRE.x) - 46);
    if (tx < 16 && z > -34 && z < 92) {
      const floor = THEATRE.h - Math.max(0, 0 - z) * 0.11 + Math.max(0, z - (THEATRE.z + 19)) * 0.2;
      const lim = tx * 0.9 + Math.max(0, z - (THEATRE.z + 41)) * 0.9;
      h = Math.max(Math.min(h, floor + lim), Math.min(floor - tx * 0.4, h + 3));
    }
  }
  h += rock(x, z) + knoll(x, z) + hills(x, z);
  for (let k = 0; k < WAYS.length; k++) {
    const [x0, x1, z0, z1] = BOXES[k];
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    const w = WAYS[k];
    let [best, y] = [Infinity, 0];
    for (let i = 0; i + 1 < w.pts.length; i++) {
      const [ax, az, ay] = w.pts[i];
      const [bx, bz, by] = w.pts[i + 1];
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      const d = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
      if (d < best) [best, y] = [d, ay + (by - ay) * t];
    }
    const lim = Math.max(0, best - w.half) * w.k;
    const under = w.fill === undefined ? lim : lim + Math.max(0, best - w.half - w.fill) * 1.9;
    h = Math.min(Math.max(h, y - under), y + lim);
  }
  return h;
}
field.on(relief);
/** The ground as it lies, with the torrent cut into it (as the engine does it). */
export const ground = (x: number, z: number): number => field.carve(x, z, relief(x, z));
/** How good the soil is: none on the rock, its cliffs, the shingle and the bed of the torrent; thin on slopes and hills. */
export function fertile(x: number, z: number, year?: number): number {
  if (year === undefined) return soil(x, z);
  // it is never turf: dry scrub shows between the fields, more of it beyond the gardens and in the empty centuries
  const wild = (year > -1190 && year < -760) || (year > -146 && year < 20) || (year > 600 && year < 1050);
  const out = Math.hypot(x, z - 60) + 40 * Math.sin(x / 70) * Math.sin(z / 55);
  const land = soil(x, z) * (wild ? 0.42 : 0.74) * (1 - 0.66 * smoothstep(430, 640, out));
  if (year < 1960) return land;
  // the railway's and the fast road's own land; in the last age all that lies between the roads of the junction
  const line = Math.abs(z - (x > -14 ? -93 : x > -156 ? -94 + (46 * (-14 - x)) / 142 : -48));
  const room = year < 1980 ? 17 : x > -575 && x < -150 ? 78 : x > 500 && x < 740 ? 42 : 30;
  const rail = year < 1980 ? 99 : Math.abs(z + 138) - 22;
  return land * Math.min(smoothstep(room - 3, room + 3, line), smoothstep(0, 5, rail), year < 1980 ? 1 : 1 - (z < -60 && z > -150 && x > -330 && x < 60 ? 1 : 0));
}
function soil(x: number, z: number): number {
  const w = shore(x, z) - 2 - 2.5 * Math.sin((x + z) / 23) - 1.5 * Math.sin((x - z) / 9);
  let f = smoothstep(-1, 6, w);
  if (z < -250 || (x > 380 && z < -170)) f = Math.min(f, smoothstep(4, 14, inland(x, z)));
  const r = rock(x, z);
  if (r > 0) f = Math.min(f, 1 - 0.94 * smoothstep(0.5, 9, r + 2 * Math.sin(x / 7 + z / 13)));
  const k = knoll(x, z);
  if (k > 0) f = Math.min(f, 1 - 0.6 * smoothstep(1, 7, k));
  // rough grass about the old temple, the forum and the theatre, never ploughed after the city
  const [u, v] = [Math.max(0, Math.abs(x + 4) - 96, 0), Math.max(0, Math.abs(z - 144) - 78, 0)];
  f = Math.min(f, 0.2 + 0.8 * smoothstep(0, 14, Math.min(Math.hypot(u, v), Math.max(0, Math.hypot((x + 200) / 1.15, z - 36) - 46)) + 3 * Math.sin(x / 11) * Math.sin(z / 9)));
  const h = hills(x, z);
  if (h > 0) f = Math.min(f, 1 - smoothstep(2, 26, h) * (0.62 + 0.3 * Math.sin(x / 29 + 1.3 * Math.sin(z / 41)) * Math.sin(z / 33 + 0.7)));
  if (z < 40 && z > -6) f = Math.min(f, 1 - 0.45 * Math.sin(Math.PI * Math.min(1, terrace(x, z))));
  return f;
}
