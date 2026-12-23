import { P, car, lamp, smoothstep, tint, type Road, type Site, type SiteProp } from '@ah/kit';
import { WALL, wallClearings, wallDetail, wallEndProps, wallProps } from './town-walls';

/**
 * The ground the Italian city stands on. +x east, +z south. Two Roman streets cross at the origin:
 * the cardo north-south along x = 0 and the decumanus east-west along z = 0. The river flows west
 * to east along z = 96, twenty-four metres wide. North of the decumanus, Piazza Grande opens off the
 * east side of the cardo and the cathedral square off the west; the market square lies to the
 * south-west. A wall runs round the city on three sides, between three gates (`town-walls.ts`); the
 * river closes the fourth. The quarters of united Italy, the station and the railway are south of
 * the river.
 *
 * Outside the walls the city grows on a plain that the hills only close in on far out (nearer on
 * the north): from 1885 the viale runs on east of the boulevard bridge through a grid of apartment
 * houses to the factories where the river bends north; from 1905 a street of villini leaves the
 * consular road north of the gate; from 1926 the housing institute lays out streets west of the
 * west gate, and in the 1950s an INA-Casa loop between the western road and the river; from 1954 a
 * level crossing west of the station leads to a grid of boom streets beyond the railway (Viale
 * Europa and the streets behind it); and in 1972 the tangenziale, a dual carriageway, swings round
 * the south of it all. East of the road south, just over the level crossing, a lane leads from 1906
 * to an engineering works by the tracks; from 1970 it runs on through an artisans' zone and down
 * via dell'Artigianato to the ring road, and from 1985 via dei Tigli is carried on east of the road
 * south and via dei Ciliegi laid out beside it for the cooperative flats and villette of the edge.
 * No new street crosses the river: each new quarter keeps to its own bank.
 * The plots that line these streets are in `plots.ts`.
 */

export const RIVER_Z = 96;
/** The two tracks run just behind the station building; these match the track the station plot lays. */
const TRACKS = [192.5, 194.75];
const RAIL_Z = 193.6;
const CENTRE: [number, number] = [0, 20];
/** A hill to the north-east with a keep on it. */
const ROCCA = { x: 255, z: -235, r: 120, h: 30 };

export const PIAZZA = { x0: 6, x1: 58, z0: -50, z1: -6 };
export const DUOMO_SQUARE = { x0: -78, x1: -30, z0: -30, z1: -5.5, since: 313 };
export const MARKET_SQUARE = { x0: -66, x1: -26, z0: 36, z1: 74 };
export const STATION_SQUARE = { x0: -26, x1: 26, z0: 156, z1: 172, since: 1864 };

/** Centre line of the river: straight through the city, swinging away in broad bends beyond it. */
function riverZ(x: number): number {
  if (x > 190) return RIVER_Z - 110 * smoothstep(0, 560, x - 190) - 0.03 * (x - 190);
  if (x < -180) {
    // (it swings south and then runs on beside the railway, never under it)
    const u = Math.min(-180 - x, 300);
    return RIVER_Z + 80 * smoothstep(0, 480, u) + 0.02 * u;
  }
  return RIVER_Z;
}

function relief(x: number, z: number): number {
  const r = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  // steeper, more broken country than the English vale: rounded clay hills on every side, beyond the
  // plain the modern city spreads over, and nearer on the north, where the villas climb towards them
  const start = 500 - 230 * (1 - smoothstep(-330, -190, z));
  const hills = smoothstep(start, start + 300, r);
  const n = 0.5 + 0.5 * Math.sin(x * 0.012 + 0.4) * Math.cos(z * 0.01 + 1.1);
  const n2 = 0.5 + 0.5 * Math.sin(x * 0.027 - z * 0.019 + 0.7);
  const valley = smoothstep(20, 190, Math.abs(z - riverZ(x)));
  // the railway keeps to a side valley
  const cutting = smoothstep(10, 70, Math.abs(z - RAIL_Z));
  // and so does the ring road, on a shelf cut across the feet of the southern hills
  let off = Infinity;
  for (let i = 0; i < TANGENZIALE.length - 1; i++) {
    const [ax, az] = TANGENZIALE[i];
    const [bx, bz] = TANGENZIALE[i + 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    off = Math.min(off, Math.hypot(x - (ax + t * (bx - ax)), z - (az + t * (bz - az))));
  }
  const shelf = smoothstep(14, 90, off);
  let h = hills * (10 + 50 * n + 16 * n2) * valley * cutting * shelf;
  const k = Math.hypot(x - ROCCA.x, z - ROCCA.z);
  h += ROCCA.h * (1 - smoothstep(0, ROCCA.r, k));
  return h;
}

/** The ring road of the 1970s, round the south of the city beyond the last estates. */
const TANGENZIALE: [number, number][] = [[-700, 282], [-480, 352], [-260, 393], [-60, 407], [120, 399], [300, 368], [460, 320], [600, 264], [700, 230]];

const roads: Road[] = [
  // the consular road: in from the north, through the city, over the bridge
  { id: 'cardo-north', kind: 'main', pts: [[60, -480], [40, -340], [10, -240], [8.7, -228]] },
  // (through the kept north gate it is only a narrow street once the ring road takes the traffic)
  { id: 'cardo-gate', kind: 'main', pts: [[8.7, -228], [0, -150], [0, -112]], until: 1880 },
  { id: 'cardo-gate-street', kind: 'lane', pts: [[8.7, -228], [0, -150], [0, -112]], since: 1880 },
  { id: 'cardo', kind: 'main', pts: [[0, -112], [0, 79]] },
  { id: 'via-roma', kind: 'main', pts: [[0, 113], [0, 156]] },
  { id: 'old-south-road', kind: 'main', pts: [[0, 156], [0, 190], [-14, 260], [-50, 360], [-80, 480]], until: 1864 },
  { id: 'decumanus-west', kind: 'main', pts: [[0, 0], [-128, 0]] },
  // (through the kept west gate tower it is a narrow street in the motor age)
  { id: 'decumanus-gate', kind: 'main', pts: [[-128, 0], [-172, 0]], until: 1880 },
  { id: 'decumanus-gate-street', kind: 'lane', pts: [[-128, 0], [-172, 0]], since: 1880 },
  { id: 'decumanus-west-road', kind: 'main', pts: [[-172, 0], [-250, 16], [-340, 30], [-480, 70]] },
  { id: 'decumanus-east', kind: 'main', pts: [[0, 0], [130, 0]] },
  // (through the old east gate, kept as a monument on the boulevard, it is a narrow street)
  { id: 'decumanus-east-gate', kind: 'main', pts: [[130, 0], [160, 0]], until: 1880 },
  { id: 'decumanus-east-gate-street', kind: 'lane', pts: [[130, 0], [160, 0]], since: 1880 },
  { id: 'decumanus-east-road', kind: 'main', pts: [[160, 0], [230, 0], [290, 12], [350, -18], [480, -30]] },
  // the lane to the workshops by the river is as old as the town: a path from the market ground past
  // the huts to the potters' yard, carried on east when the Roman town fills out
  { id: 'via-dei-mulini', kind: 'lane', pts: [[-26, 55], [78, 55]] },
  { id: 'via-dei-mulini-2', kind: 'lane', pts: [[78, 55], [104, 55]], since: -200 },
  { id: 'via-del-mercato', kind: 'lane', pts: [[-64, 0], [-64, 36]], since: -250 },
  // the way up to the sacred enclosure, and to the temples after it, until the cathedral square opens
  { id: 'via-sacra', kind: 'lane', pts: [[-54, 0], [-54, -30]], until: DUOMO_SQUARE.since },
  // united Italy: an avenue to the station, a boulevard where the east wall stood, a second bridge
  { id: 'viale', kind: 'main', pts: [[-150, 136], [146, 136]], since: 1864 },
  { id: 'viale-west', kind: 'main', pts: [[-200, 136], [-150, 136]], since: 2002 },
  { id: 'new-south-road', kind: 'main', pts: [[146, 136], [149, 200], [126, 300], [92, 380], [70, 480]], since: 1864 },
  // (it runs on the line of the east wall, pulled down after 1870, and passes in front of the old
  // gate: there it swings out onto the filled ditch and narrows to the carriageway that the gate's
  // little square leaves between its kerbs, under the plane trees of the outer walk)
  { id: 'boulevard-north', kind: 'main', pts: [[146, -128], [146, -26]], since: 1880 },
  { id: 'boulevard-gate', kind: 'lane', pts: [[146, -26], [149.5, -17], [149.5, 17], [146, 26]], since: 1880 },
  { id: 'boulevard-east', kind: 'main', pts: [[146, 26], [146, 79]], since: 1880 },
  { id: 'via-dei-mulini-east', kind: 'lane', pts: [[104, 55], [146, 55]], since: 1880 },
  // ...and round the north-east corner, then clear of the kept north gate's ditch and glacis and
  // behind the villas, to join the old road well north of the gate
  { id: 'boulevard-ring', kind: 'main', pts: [[146, -128], [132, -142], [52, -142], [42, -152], [42, -212], [8.7, -228]], since: 1880 },
  { id: 'boulevard-south', kind: 'main', pts: [[146, 113], [146, 136]], since: 1880 },
  { id: 'footbridge-path-north', kind: 'path', pts: [[-36, 74], [-36, 79]], since: 2008 },
  { id: 'footbridge-path-south', kind: 'path', pts: [[-36, 113], [-36, 136]], since: 2008 },

  // --- the quarter by the station east of the boulevard bridge: the viale carried on east, two cross
  // streets and a street along the tracks; then on to the factories down the river
  { id: 'viale-east', kind: 'main', pts: [[146, 136], [300, 136]], since: 1885 },
  { id: 'via-cavour', kind: 'lane', pts: [[222, 136], [222, 182]], since: 1885 },
  { id: 'via-mazzini', kind: 'lane', pts: [[298, 136], [298, 182]], since: 1890 },
  // (laid out the year the first of the railwaymen's tenements goes up on it)
  { id: 'via-della-ferrovia', kind: 'lane', pts: [[148.2, 182], [298, 182]], since: 1889 },
  { id: 'viale-east-2', kind: 'main', pts: [[300, 136], [372, 136]], since: 1926 },
  { id: 'via-dell-industria', kind: 'main', pts: [[372, 136], [393, 105], [522, 64]], since: 1926 },
  // --- the villini outside the north gate, and a lane from them down to the western road
  { id: 'viale-dei-villini', kind: 'lane', pts: [[3.6, -205], [-235, -205]], since: 1905 },
  { id: 'via-delle-mura', kind: 'lane', pts: [[-235, -205], [-235, 12.9]], since: 1905 },
  // --- the housing institute's suburb west of the west gate, and the INA-Casa loop south of the road
  { id: 'via-della-borgata', kind: 'lane', pts: [[-235, -60], [-405, -60]], since: 1926 },
  { id: 'via-della-borgata-1', kind: 'lane', pts: [[-310, -60], [-310, 25.3]], since: 1926 },
  { id: 'via-della-borgata-2', kind: 'lane', pts: [[-405, -60], [-405, 48.6]], since: 1926 },
  { id: 'via-ina-casa', kind: 'lane', pts: [[-262, 17.9], [-262, 64], [-340, 78], [-410, 96], [-410, 50]], since: 1954 },
  // --- beyond the railway: a level crossing west of the station, a street along the tracks, Viale
  // Europa and the streets behind it, and the tangenziale round the south of the city
  { id: 'via-del-passaggio', kind: 'lane', pts: [[-57.5, 136], [-57.5, 262]], since: 1954 },
  { id: 'via-dei-binari', kind: 'lane', pts: [[-262, 210], [146.7, 210]], since: 1954 },
  { id: 'via-ovest-sud', kind: 'lane', pts: [[-262, 210], [-262, 262]], since: 1954 },
  { id: 'viale-europa', kind: 'main', pts: [[-262, 262], [134.7, 262]], since: 1956 },
  { id: 'via-dei-pini', kind: 'lane', pts: [[50, 210], [50, 262]], since: 1960 },
  { id: 'via-dei-pini-2', kind: 'lane', pts: [[50, 262], [50, 322]], since: 1965 },
  { id: 'via-del-passaggio-2', kind: 'lane', pts: [[-57.5, 262], [-57.5, 322]], since: 1965 },
  { id: 'via-dei-gelsi', kind: 'lane', pts: [[-164, 262], [-164, 322]], since: 1965 },
  { id: 'via-dei-tigli', kind: 'lane', pts: [[-164, 322], [116.7, 322]], since: 1965 },
  { id: 'via-dei-gelsi-2', kind: 'lane', pts: [[-164, 322], [-164, 358]], since: 1976 },
  { id: 'via-del-passaggio-3', kind: 'lane', pts: [[-57.5, 322], [-57.5, 358]], since: 1976 },
  { id: 'via-dei-campi', kind: 'lane', pts: [[-164, 358], [101.4, 358]], since: 1976 },
  { id: 'tangenziale', kind: 'highway', pts: TANGENZIALE, since: 1972 },
  // --- the south-east edge, east of the road south: a lane from just over the level crossing to the
  // engineering works by the tracks (it bends round the corner the petrol station later takes), carried
  // on through the artisans' zone and down via dell'Artigianato to the ring road; then the streets
  // of the PEEP zone and the villette, via dei Tigli carried on east of the road south
  { id: 'via-delle-officine', kind: 'lane', pts: [[145.3, 216], [172, 216], [172, 229.5], [228, 229.5]], since: 1906 },
  { id: 'via-delle-officine-2', kind: 'lane', pts: [[228, 229.5], [330, 229.5]], since: 1970 },
  { id: 'via-dell-artigianato', kind: 'main', pts: [[330, 229.5], [330, 359]], since: 1970 },
  { id: 'via-dei-ciliegi', kind: 'lane', pts: [[133.6, 267], [288, 267]], since: 1985 },
  { id: 'via-dei-tigli-est', kind: 'main', pts: [[116.65, 322], [330, 322]], since: 1986 },
];

// ---------------------------------------------------------------- street furniture

const lampSpots: [number, number, number][] = [];
for (const z of [-118, -96, -70, -42, -16, 14, 40, 68, 122, 146]) lampSpots.push([4.7, z, -Math.PI / 2]);
for (const z of [-106, -84, -56, -28, 26, 50, 72, 132, 150]) lampSpots.push([-4.7, z, Math.PI / 2]);
for (const x of [-138, -112, -86, -60, -34, 24, 52, 80, 106]) lampSpots.push([x, 4.7, Math.PI]);
for (const x of [-124, -98, -72, -46, -20, 38, 66, 94, 118]) lampSpots.push([x, -4.7, 0]);
for (const x of [-120, -80, -40, 40, 80, 116]) lampSpots.push([x, 140.7, Math.PI]);
for (const q of [PIAZZA, MARKET_SQUARE]) {
  const cx = (q.x0 + q.x1) / 2;
  const cz = (q.z0 + q.z1) / 2;
  for (const [x, z] of [[q.x0 + 2, q.z0 + 2], [q.x1 - 2, q.z0 + 2], [q.x0 + 2, q.z1 - 2], [q.x1 - 2, q.z1 - 2]]) {
    lampSpots.push([x, z, Math.atan2(cx - x, cz - z)]);
  }
}

const carSpots: [number, number, number][] = [
  [2.5, -64, 0], [-2.5, -90, Math.PI], [2.5, 46, 0], [-2.5, 20, Math.PI], [2.5, 128, 0], [-2.5, 146, Math.PI],
  [44, 2.5, Math.PI / 2], [-48, -2.5, -Math.PI / 2], [92, -2.5, -Math.PI / 2], [-104, 2.5, Math.PI / 2],
  [PIAZZA.x1 - 4, -14, Math.PI], [PIAZZA.x1 - 4, -19, Math.PI], [PIAZZA.x1 - 4, -24, Math.PI], [PIAZZA.x0 + 16, -9, Math.PI / 2],
  [MARKET_SQUARE.x0 + 4, 42, 0], [MARKET_SQUARE.x0 + 4, 47, 0], [MARKET_SQUARE.x1 - 4, 66, Math.PI],
  [30, 57.4, Math.PI / 2], [78, 52.6, -Math.PI / 2], [-70, 133.6, -Math.PI / 2], [60, 138.4, Math.PI / 2], [100, 133.6, -Math.PI / 2],
  [-18, 160, 0], [18, 164, Math.PI], [143.6, 44, Math.PI], [148.4, 64, 0],
];

/**
 * Spots every `step` metres along a street, `off` metres to the right of its direction of travel
 * (negative: to the left), each with two angles: the one that turns a lamp to face the street, and
 * the one that sets a parked car along it.
 */
function streetSpots(pts: [number, number][], off: number, step: number, start = step / 2): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  let carry = start;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / len;
    const uz = (bz - az) / len;
    const s = Math.sign(off);
    for (let d = carry; d < len; d += step) {
      out.push([ax + ux * d - uz * off, az + uz * d + ux * off, Math.atan2(s * uz, -s * ux), Math.atan2(ux, uz) + (off > 0 ? 0 : Math.PI)]);
      carry = d + step - len;
    }
    if (carry >= len) carry -= len;
  }
  return out;
}

/** The lamps and parked cars of a street laid out in `since`: [x, z, lamp angle, car angle]. */
interface NewStreet {
  since: number;
  lamps: [number, number, number, number][];
  cars: [number, number, number, number][];
}

/**
 * Lamp posts are set out at even steps along a street, and now and then a step falls in the mouth of a
 * side street or against the front of a house built later. Such a post is put up a few metres along
 * instead, as the men who set them out would: clear of the corner, or between two houses. Each line is
 * the post's place by the even steps, and where it stands. (A post keeps its turn in the row, so the
 * street lights of 1958, which take every second post of the gas lamps, are not shuffled.)
 */
const LAMP_MOVES: [from: [number, number], to: [number, number]][] = [
  // viale della stazione: the mouth of via Cavour
  [[220, 140.7], [213.5, 140.7]],
  // the western road: the mouths of the borgata's street and of via INA-Casa
  [[-309.47, 20.49], [-317.37, 21.72]],
  [[-263.56, 22.87], [-270.48, 23.95]],
  // via del Passaggio: the carriageway of via dei Binari, which it crosses
  [[-53.8, 212], [-53.8, 204.5]],
  // via dei Binari: the door of the palazzina of 1964
  [[31, 213.7], [22, 213.7]],
  // via dei Tigli: the fronts of the palazzine of 1979 and of the flats of 2017, and the mouth of via del Passaggio
  [[-126, 318.3], [-117, 318.3]],
  [[-58, 318.3], [-50, 318.3]],
  [[78, 318.3], [71, 318.3]],
  [[61, 325.7], [53, 325.7]],
];

function newStreet(since: number, pts: [number, number][], o: { main?: boolean; lamps?: 'both' | 'right' | 'left'; step?: number; cars?: boolean; carStep?: number }): NewStreet {
  const lo = o.main ? 4.7 : 3.7;
  const co = o.main ? 2.5 : 1.6;
  const step = o.step ?? 28;
  const sides = o.lamps === 'right' ? [1] : o.lamps === 'left' ? [-1] : [1, -1];
  const lamps = sides
    .flatMap((s) => streetSpots(pts, s * lo, step, s > 0 ? step / 2 : step))
    .map((spot): [number, number, number, number] => {
      const move = LAMP_MOVES.find(([from]) => Math.hypot(from[0] - spot[0], from[1] - spot[1]) < 0.3);
      return move ? [move[1][0], move[1][1], spot[2], spot[3]] : spot;
    });
  const cars = o.cars === false ? [] : [...streetSpots(pts, co, o.carStep ?? 23, 9), ...streetSpots(pts, -co, o.carStep ?? 23, 20)];
  return { since, lamps, cars };
}

const newStreets: NewStreet[] = [
  // the quarter by the station
  newStreet(1885, [[150, 136], [300, 136]], { main: true }),
  newStreet(1890, [[152, 182], [296, 182]], { lamps: 'right', step: 36 }),
  newStreet(1926, [[300, 136], [370, 136], [393, 105], [518, 65.3]], { main: true, step: 34, carStep: 37 }),
  // the villini
  newStreet(1905, [[0, -205], [-232, -205]], { step: 32, carStep: 41 }),
  // the western road and the housing institute's streets
  newStreet(1926, [[-176, 0.8], [-250, 16], [-340, 30], [-410, 50]], { main: true, step: 30, carStep: 29 }),
  newStreet(1926, [[-238, -60], [-402, -60]], { step: 30, carStep: 41 }),
  newStreet(1954, [[-262, 22], [-262, 64], [-340, 78], [-410, 96], [-410, 55]], { lamps: 'left', step: 34, carStep: 37 }),
  // the eastern road, built up in the boom
  newStreet(1962, [[164, 0], [230, 0], [290, 12], [350, -18], [420, -24.5]], { main: true, step: 32, carStep: 31 }),
  // beyond the railway
  newStreet(1954, [[-258, 210], [143, 210]], { lamps: 'right', step: 34, carStep: 29 }),
  newStreet(1954, [[-57.5, 140], [-57.5, 258]], { lamps: 'left', step: 36, cars: false }),
  newStreet(1956, [[-258, 262], [131, 262]], { main: true, step: 30 }),
  newStreet(1965, [[-160, 322], [113, 322]], { step: 34, carStep: 31 }),
  newStreet(1976, [[-160, 358], [98, 358]], { lamps: 'right', step: 40, carStep: 37 }),
  // the south-east edge: the lane to the works, the artisans' zone, the PEEP zone and the villette
  newStreet(1906, [[148.5, 216], [172, 216], [172, 229.5], [226, 229.5]], { lamps: 'right', step: 36, carStep: 31 }),
  newStreet(1970, [[230, 229.5], [326, 229.5]], { lamps: 'right', step: 34, carStep: 29 }),
  newStreet(1970, [[330, 234], [330, 352]], { main: true, step: 34, carStep: 29 }),
  newStreet(1985, [[138, 267], [286, 267]], { step: 30, carStep: 27 }),
  newStreet(1986, [[122, 322], [326, 322]], { main: true, step: 32, carStep: 29 }),
];

/** Gas lamps until 1958 and street lights after, and the cars of each age, for the streets laid out since 1880. */
function newStreetProps(): SiteProp[] {
  const out: SiteProp[] = [];
  const years = [...new Set(newStreets.map((s) => s.since))].sort((a, b) => a - b);
  for (const since of years) {
    const lamps = newStreets.filter((s) => s.since === since).flatMap((s) => s.lamps);
    const cars = newStreets.filter((s) => s.since === since).flatMap((s) => s.cars);
    if (since < 1958) {
      out.push({ id: `gas-lamps-${since}`, since, until: 1958, build: (b, ground) => lamps.forEach(([x, z, r]) => lamp(b, 'gas', [x, ground(x, z), z], r)) });
    }
    out.push({
      id: `street-lights-${since}`,
      since: Math.max(1958, since),
      build: (b, ground) => lamps.filter((_, i) => i % 2 === 0).forEach(([x, z, r]) => lamp(b, 'modern', [x, ground(x, z), z], r)),
    });
    if (since < 1957) {
      out.push({
        id: `cars-thirties-${since}`,
        since: Math.max(1932, since),
        until: 1957,
        build: (a, ground) => cars.filter((_, i) => i % 5 === 0).forEach(([x, z, , r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a]), [x, ground(x, z) + 0.05, z], r)),
      });
    }
    out.push({
      id: `cars-sixties-${since}`,
      since: Math.max(1957, since),
      until: 1988,
      build: (c, ground) =>
        cars.filter((_, i) => i % 3 !== 2).forEach(([x, z, , r]) => car(c, 'sixties', c.pick([0xd9d4c6, 0x9fc0cf, P.cream, 0xb7453a, 0x5d7a52, 0xe0c060, 0x34495e]), [x, ground(x, z) + 0.05, z], r)),
    });
    out.push({
      id: `cars-modern-${since}`,
      since: Math.max(1988, since),
      build: (m, ground) => cars.forEach(([x, z, , r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, ground(x, z) + 0.05, z], r)),
    });
  }
  return out;
}

/** One stretch of aqueduct: a row of tall round arches carrying a covered channel. */
function arcade(b: Parameters<SiteProp['build']>[0], ground: (x: number, z: number) => number, from: [number, number], to: [number, number], top: number) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const rotY = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const mx = (from[0] + to[0]) / 2;
  const mz = (from[1] + to[1]) / 2;
  // stand it on the lowest ground along its length, so no pier stops in mid-air
  let low = Infinity;
  for (let i = 0; i <= 10; i++) low = Math.min(low, ground(from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10));
  const base = low - 0.5;
  const h = top - base;
  const n = Math.max(1, Math.round(len / 7.2));
  b.group({ at: [mx, base, mz], rotY }, () => {
    b.archWall(len, h - 1.6, 2.4, tint(P.travertine, -0.06), { openings: n, openW: 5, openH: h - 5, shape: 'round' });
    // the water channel (specus) and its cover slabs
    b.box(len, 1.3, 2, tint(P.travertine, -0.03), { at: [0, h - 1.6, 0] });
    b.box(len + 0.4, 0.3, 2.5, P.travertine, { at: [0, h - 0.3, 0] });
    b.box(len + 0.3, 0.35, 2.7, P.travertine, { at: [0, h - 1.9, 0] });
  });
}

const AQ_FROM: [number, number] = [392, -436];
const AQ_TO: [number, number] = [92, -176];
const aqAt = (t: number): [number, number] => [AQ_FROM[0] + (AQ_TO[0] - AQ_FROM[0]) * t, AQ_FROM[1] + (AQ_TO[1] - AQ_FROM[1]) * t];
const AQ_TOP = 16.5;

const props: SiteProp[] = [
  {
    // the aqueduct strides in from the hills on arches to a distribution tank outside the north gate
    id: 'aqueduct',
    since: 40,
    until: 537,
    build(b, ground) {
      arcade(b, ground, AQ_FROM, AQ_TO, AQ_TOP);
      b.box(7, 8, 7, tint(P.travertine, -0.06), { at: [AQ_TO[0] - 3, 0, AQ_TO[1] + 3], rotY: 0.72 });
    },
  },
  {
    // cut in the siege of 537 and never mended: the arches stand on in broken lengths
    id: 'aqueduct-broken',
    since: 537,
    build(b, ground) {
      for (const [t0, t1] of [[0, 0.24], [0.31, 0.52], [0.6, 0.66], [0.78, 0.93]] as [number, number][]) arcade(b, ground, aqAt(t0), aqAt(t1), AQ_TOP);
    },
  },
  {
    // a lord's keep on the hill, from the age when every height in central Italy got one
    id: 'rocca',
    since: 1080,
    build(b, ground) {
      const y = ground(ROCCA.x, ROCCA.z) - 0.4;
      b.group({ at: [ROCCA.x, y, ROCCA.z], rotY: 0.5 }, () => {
        const stone = tint(P.pietraForte, -0.03);
        b.box(26, 6.5, 0.9, stone, { at: [0, 0, -11] });
        b.box(26, 6.5, 0.9, stone, { at: [0, 0, 11] });
        b.box(0.9, 6.5, 22, stone, { at: [-13, 0, 0] });
        b.box(0.9, 6.5, 22, stone, { at: [13, 0, 0] });
        b.crenel(26.9, 22.9, stone, { at: [0, 6.5, 0], merlonH: 0.9, t: 0.9 });
        b.box(7.5, 21, 7.5, stone, { at: [-6, 0, -3] });
        b.crenel(8.7, 8.7, stone, { at: [-6, 21, -3], merlonH: 1.1, t: 0.6 });
        b.box(10, 5, 6, tint(P.pietraForte, 0.03), { at: [5.5, 0, 6] });
        b.shed(10, 6, 1.6, P.coppi, { at: [5.5, 5, 6], high: '+z' });
      });
    },
  },
  {
    // cypresses planted two by two along the road to the villas
    id: 'cypress-avenue',
    since: 1560,
    build(b, ground) {
      const pts: [number, number][] = [[0, -150], [10, -240], [40, -340]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const nx = -(bz - az) / len;
        const nz = (bx - ax) / len;
        for (let d = i === 0 ? 34 : 0; d < len; d += 9.5) {
          for (const s of [-1, 1]) {
            // (the one that stood where the street of villas comes in is drawn below, until it is felled)
            if (i === 0 && d === 53 && s === -1) continue;
            const x = ax + ((bx - ax) * d) / len + nx * s * 6.5;
            const z = az + ((bz - az) * d) / len + nz * s * 6.5;
            b.tree(b.range(10, 13.5), { at: [x, ground(x, z) - 0.1, z], kind: 'cypress' });
          }
        }
      }
    },
  },
  {
    id: 'cypress-at-the-corner',
    since: 1560,
    until: 1905,
    build(b, ground) {
      const [x, z] = [-0.6, -203.4];
      b.tree(b.range(10, 13.5), { at: [x, ground(x, z) - 0.1, z], kind: 'cypress' });
    },
  },
  {
    // straw stacked round a pole, the haystack of the sharecropping farms
    id: 'pagliai',
    since: 850,
    until: 1960,
    build(b, ground) {
      for (const [x, z] of [[170, -120], [-190, -110], [215, 265], [-330, 240], [240, 30], [-300, -130]] as [number, number][]) {
        b.group({ at: [x, ground(x, z), z] }, () => {
          b.cyl(2, 1.6, P.thatch, { segs: 9, rTop: 2.3 });
          b.cone(2.4, 3.4, P.thatchOld, { at: [0, 1.6, 0], segs: 9 });
          b.cyl(0.07, 6, P.oak, { segs: 5 });
        });
      }
    },
  },
  {
    // the railway reaches the town in 1864: a double track on a low bank south of the new quarter
    id: 'railway',
    since: 1864,
    build(b) {
      // the station plot lays its own track: the line runs up to it from either side and matches it
      for (const side of [-1, 1]) {
        const x0 = side * 20;
        const x1 = side * 760;
        const mid = (x0 + x1) / 2;
        const len = Math.abs(x1 - x0);
        b.box(len, 0.12, 6.4, 0x8d8778, { at: [mid, -0.02, RAIL_Z], jitter: false });
        for (const z of TRACKS) {
          b.box(len, 0.18, 2.3, 0x8a8377, { at: [mid, 0, z], jitter: false });
          for (const s of [-1, 1]) b.box(len, 0.15, 0.08, P.steel, { at: [mid, 0.28, z + s * 0.7175], jitter: false });
          // (sleepers all the way: the line does not turn into a bare bank where the town ends)
          for (let x = 21.2; x <= 759; x += 2.4) b.box(0.24, 0.1, 2.2, 0x5a4c40, { at: [side * x, 0.18, z], jitter: false });
        }
      }
    },
  },
  {
    // electrified between the wars: masts and wires over the tracks
    id: 'catenary',
    since: 1935,
    build(b) {
      for (let x = -330; x <= 330; x += 44) {
        if (Math.abs(x) < 30) continue;
        b.cyl(0.13, 7.2, P.steel, { at: [x, 0, RAIL_Z - 3.6], segs: 6 });
        b.box(0.12, 0.12, 6.4, P.steel, { at: [x, 6.6, RAIL_Z - 0.6] });
      }
      for (const z of TRACKS) b.box(1520, 0.04, 0.04, P.iron, { at: [0, 6.1, z], jitter: false });
      // (the whole line is electrified, not only the stretch through the town)
      for (let x = 374; x <= 760; x += 44) {
        for (const side of [-1, 1]) {
          b.cyl(0.13, 7.2, P.steel, { at: [side * x, 0, RAIL_Z - 3.6], segs: 6 });
          b.box(0.12, 0.12, 6.4, P.steel, { at: [side * x, 6.6, RAIL_Z - 0.6] });
        }
      }
    },
  },
  {
    id: 'gas-lamps',
    since: 1846,
    until: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots) {
        if (z > 105) continue; // the quarter beyond the river is not built yet
        lamp(b, 'gas', [x, 0, z], r);
      }
    },
  },
  {
    id: 'gas-lamps-south',
    since: 1885,
    until: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots) if (z > 105) lamp(b, 'gas', [x, 0, z], r);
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
    // the war memorial in the station square: a bronze soldier on a travertine pier
    id: 'war-memorial',
    since: 1924,
    build(b) {
      b.group({ at: [STATION_SQUARE.x0 + 9, 0, STATION_SQUARE.z0 + 8] }, () => {
        b.box(4.2, 0.3, 4.2, P.travertine);
        b.box(3.2, 0.3, 3.2, P.travertine, { at: [0, 0.3, 0] });
        b.box(1.5, 3.4, 1.5, P.travertine, { at: [0, 0.6, 0] });
        b.box(1.8, 0.25, 1.8, P.travertine, { at: [0, 4, 0] });
        b.figure({ at: [0, 4.25, 0], color: P.bronze });
      });
    },
  },
  {
    // a newspaper kiosk: the edicola
    id: 'edicola',
    since: 1905,
    build(b) {
      b.group({ at: [PIAZZA.x0 + 5, 0, PIAZZA.z1 - 5], rotY: 0.3 }, () => {
        b.cyl(1.25, 2.5, 0x2f5d50, { segs: 8 });
        b.cone(1.75, 0.9, 0x2a4f45, { at: [0, 2.5, 0], segs: 8 });
        b.panel(1.1, 1.0, P.cream, { at: [0, 1.1, 1.16], facing: '+z' });
      });
    },
  },
  {
    id: 'cars-thirties',
    since: 1932,
    until: 1957,
    build(a) {
      carSpots.filter((_, i) => i % 5 === 0).forEach(([x, z, r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a]), [x, 0.05, z], r));
    },
  },
  {
    // the years of the Fiat 600 and 500: suddenly every street is a car park
    id: 'cars-sixties',
    since: 1957,
    until: 1988,
    build(c) {
      carSpots
        .filter((_, i) => i % 3 !== 2)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([0xd9d4c6, 0x9fc0cf, P.cream, 0xb7453a, 0x5d7a52, 0xe0c060, 0x34495e]), [x, 0.05, z], r));
    },
  },
  {
    // the tangenziale is lit by tall masts on its verges, beyond the hard shoulder: the two carriageways
    // are parted only by a painted line, where nothing can stand. The masts of the two sides alternate
    // (set out so that the road south passes between two of them where it crosses), and each reaches an
    // arm out over its own carriageway.
    id: 'tangenziale-lights',
    since: 1972,
    build(b, ground) {
      for (const [x, z, , r] of [...streetSpots(TANGENZIALE, 9.7, 64, 20), ...streetSpots(TANGENZIALE, -9.7, 64, 52)]) {
        if (Math.abs(x) > 640) continue;
        // turned as a parked car on that side would be, which puts +X towards the road
        b.group({ at: [x, ground(x, z), z], rotY: r }, () => {
          b.cyl(0.14, 11, P.steel, { segs: 6 });
          b.box(3.4, 0.12, 0.12, P.steel, { at: [1.7, 10.8, 0] });
          b.box(0.9, 0.18, 0.5, 0xd9dcd6, { at: [3.3, 10.62, 0] });
        });
      }
    },
  },
  // the boom: tower cranes over lots about to be built on (each stands until its block goes up)
  ...(
    [
      [-132, 247.5, 1966, 1972, 0.6],
      [98, 247.5, 1967, 1972, 2.2],
      [344, 121.5, 1969, 1974, 1.2],
      [-210, 276.5, 1970, 1975, 5.1],
      [-349.1, 49.2, 1971, 1976, 4.0],
      // (and the cooperatives' flats on via dei Tigli, twenty years on)
      [237, 308.5, 1991, 1994, 0.9],
      [230, 335.5, 1998, 2001, 2.6],
    ] as [number, number, number, number, number][]
  ).map(
    ([x, z, since, until, turn], i): SiteProp => ({
      id: `crane-${i + 1}`,
      since,
      until,
      build(b, ground) {
        b.group({ at: [x, ground(x, z), z], rotY: turn }, () => {
          const steel = 0xd7a32a;
          b.box(2, 0.6, 2, P.concrete);
          for (const [u, v] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.box(0.14, 30, 0.14, steel, { at: [u, 0.6, v], jitter: false });
          for (let y = 3; y < 30; y += 3) b.box(1.5, 0.1, 1.5, steel, { at: [0, y, 0], jitter: false });
          b.box(1.7, 2.2, 1.6, 0x3a3f44, { at: [0, 29, 1.3] });
          b.box(1.1, 1, 26, steel, { at: [0, 30.6, 8], jitter: false });
          b.box(1.1, 1, 8, steel, { at: [0, 30.6, -6], jitter: false });
          b.box(1.6, 1.8, 2.4, P.concrete, { at: [0, 29.8, -8.6] });
          b.box(0.06, 12, 0.06, P.steel, { at: [0, 18.6, 15] });
        });
      },
    }),
  ),
  {
    // a water tower on its concrete stem, the landmark of the estates beyond the railway
    id: 'water-tower',
    since: 1962,
    solid: true,
    build(b, ground) {
      const [x, z] = [-106, 299];
      b.group({ at: [x, ground(x, z), z] }, () => {
        b.cyl(1.8, 24, P.concrete, { segs: 12 });
        b.cyl(2.2, 6, P.concrete, { at: [0, 22, 0], rTop: 7.5, segs: 16 });
        b.cyl(7.5, 3, P.concreteWhite, { at: [0, 28, 0], segs: 16 });
        b.cone(7.8, 1.2, P.concrete, { at: [0, 31, 0], segs: 16 });
      });
      b.collider(4, 4, { at: [x, 0, z] });
    },
  },
  {
    // a petrol station on the road south, just over the level crossing
    id: 'distributore',
    since: 1960,
    build(b, ground) {
      const [x, z] = [158, 236];
      b.group({ at: [x, ground(x, z), z], rotY: -0.23 }, () => {
        b.box(9, 0.15, 5, P.concrete);
        for (const u of [-2.5, 2.5]) b.box(0.3, 4.2, 0.3, P.concreteWhite, { at: [u, 0.15, 0] });
        b.box(10, 0.6, 6, 0xe8e4da, { at: [0, 4.3, 0] });
        b.box(10.1, 0.25, 6.1, 0xb8352e, { at: [0, 4.5, 0] });
        for (const u of [-1, 1]) b.box(0.6, 1.4, 0.4, 0xb8352e, { at: [u, 0.15, 0] });
        b.box(4, 3, 3.5, P.cladWhite, { at: [0, 0, -5] });
        b.cyl(0.08, 6, P.steel, { at: [-5.5, 0, 2.5], segs: 6 });
        b.cyl(0.9, 0.2, 0xe8c840, { at: [-5.5, 6, 2.5], segs: 12 });
      });
    },
  },
  {
    // the squares in the centre are closed to traffic at the end of the century
    id: 'cars-modern',
    since: 1988,
    build(m) {
      carSpots
        .filter(([x, z]) => !(x > PIAZZA.x0 && x < PIAZZA.x1 && z > PIAZZA.z0 && z < PIAZZA.z1))
        .forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, 0.05, z], r));
    },
  },
];

// ---------------------------------------------------------------- the level crossings

/**
 * Where a street crosses the two tracks on the level, at x (the street runs north-south there): the
 * roadway carried across between and beside the rails, level with their heads, and a short ramp up
 * to it from either side. `w` is the width of the street, pavements and all.
 */
function crossingDeck(b: Parameters<SiteProp['build']>[0], x: number, w: number, color: number) {
  const top = 0.42; // just under the heads of the rails, which show as two bright lines in each track
  const z0 = RAIL_Z - 3.2;
  const z1 = RAIL_Z + 3.2;
  const slabs: [number, number][] = [[z0, TRACKS[0] - 0.83]];
  TRACKS.forEach((z, i) => {
    slabs.push([z - 0.61, z + 0.61]);
    slabs.push([z + 0.83, i + 1 < TRACKS.length ? TRACKS[i + 1] - 0.83 : z1]);
  });
  for (const [a, c] of slabs) b.box(w, top, c - a, color, { at: [x, 0, (a + c) / 2], jitter: false });
  b.shed(w, 1.8, top, color, { at: [x, 0, z0 - 0.9], high: '+z', jitter: false });
  b.shed(w, 1.8, top, color, { at: [x, 0, z1 + 0.9], high: '-z', jitter: false });
}

/** The gates of a crossing of the first railway age: white timber leaves, standing open along the street. */
function crossingGates(b: Parameters<SiteProp['build']>[0], x: number, w: number) {
  const white = 0xe9e6dc;
  for (const sz of [-1, 1]) {
    const z = RAIL_Z + sz * 4.6;
    for (const sx of [-1, 1]) {
      const px = x + sx * (w / 2 + 0.25);
      b.box(0.26, 1.7, 0.26, white, { at: [px, 0, z], jitter: false });
      b.pyramid(0.3, 0.3, 0.18, P.castIron, { at: [px, 1.7, z], jitter: false });
      // the leaf, swung back from the track
      const len = w / 2 - 0.2;
      const zm = z + sz * (len / 2 + 0.13);
      for (const y of [0.35, 0.85, 1.35]) b.box(0.07, 0.11, len, white, { at: [px, y, zm], jitter: false });
      for (const t of [0.02, 0.5, 0.98]) b.box(0.08, 1.2, 0.1, white, { at: [px, 0.3, z + sz * (0.13 + len * t)], jitter: false });
      b.beam([px, 0.4, z + sz * 0.2], [px, 1.35, z + sz * (len + 0.05)], 0.07, 0.09, white, { jitter: false });
      // a red disc in the middle of each leaf, to be seen by the driver when the gates are shut
      b.cyl(0.28, 0.05, 0xb8352e, { at: [px + sx * 0.07, 0.95, zm], segs: 10, rot: [0, 0, Math.PI / 2], jitter: false });
    }
  }
}

/** Barriers of the motor age, raised: a red and white boom at each side, a warning cross and twin red lamps. */
function crossingBarriers(b: Parameters<SiteProp['build']>[0], x: number, w: number) {
  const red = 0xc23a30;
  const white = 0xf0eee8;
  for (const sz of [-1, 1]) {
    const z = RAIL_Z + sz * 4.4;
    // each boom stands on the right of the traffic coming up to the tracks, and reaches across the road
    const px = x + sz * (w / 2 + 0.35);
    const lean = -sz * 0.12;
    b.box(0.5, 1.15, 0.5, 0x8b8f92, { at: [px, 0, z], jitter: false });
    const n = 7;
    const len = w - 0.6;
    for (let i = 0; i < n; i++) {
      const a = 1.0 + (len * i) / n;
      const c = 1.0 + (len * (i + 1)) / n;
      b.beam([px + lean * (a - 1), a, z], [px + lean * (c - 1), c, z], 0.12, 0.12, i % 2 ? white : red, { jitter: false });
    }
    b.box(0.9, 0.5, 0.5, 0x55595c, { at: [px - Math.sign(lean) * 0.5, 0.75, z], jitter: false }); // the counterweight
    // the cross of St Andrew and the lamps, on a post beside the boom
    const sxp = px + sz * 0.9;
    b.cyl(0.06, 3.3, 0x8b8f92, { at: [sxp, 0, z + sz * 0.9], segs: 6, jitter: false });
    for (const r of [0.6, -0.6]) b.box(1.5, 0.16, 0.04, white, { at: [sxp, 2.9, z + sz * 0.9], rot: [0, 0, r], jitter: false });
    for (const r of [0.6, -0.6]) b.box(0.5, 0.17, 0.045, red, { at: [sxp, 2.9, z + sz * 0.9], rot: [0, 0, r], jitter: false });
    b.box(0.75, 0.34, 0.1, 0x1d1d1f, { at: [sxp, 2.05, z + sz * 0.9], jitter: false });
    for (const u of [-0.2, 0.2]) b.cyl(0.11, 0.04, red, { at: [sxp + u, 2.22, z + sz * 0.96], segs: 8, rot: [Math.PI / 2, 0, 0], jitter: false });
  }
}

/** x of the road south where it crosses the tracks. */
const SOUTH_ROAD_X = 146 + (3 * (RAIL_Z - 136)) / 64;
const PASSAGGIO_X = -57.5;
/** The crossing keeper's house stands south-east of the road south's crossing, its side to the tracks. */
const CASELLO = { x: 163, z: 203.5 };

/** Dug earth of the keeper's kitchen garden. */
const GARDEN_EARTH = 0x6b5a44;

const levelCrossings: SiteProp[] = [
  {
    // the road south crosses the new railway on the level: planked between the rails, with gates
    // that the keeper shuts across the road when a train is due
    id: 'level-crossing-south-road',
    since: 1864,
    until: 1958,
    build(b) {
      crossingDeck(b, SOUTH_ROAD_X, 7.2, 0x6a5a48);
      crossingGates(b, SOUTH_ROAD_X, 7.2);
    },
  },
  {
    // ...and from the years of the boom on asphalt, behind automatic barriers
    id: 'level-crossing-south-road-barriers',
    since: 1958,
    build(b) {
      crossingDeck(b, SOUTH_ROAD_X, 10.2, 0x4c4e52);
      crossingBarriers(b, SOUTH_ROAD_X, 7.4);
    },
  },
  {
    // the second crossing, west of the station, made in 1954 for the quarters beyond the railway
    id: 'level-crossing-passaggio',
    since: 1954,
    build(b) {
      crossingDeck(b, PASSAGGIO_X, 8.2, 0x4c4e52);
      crossingBarriers(b, PASSAGGIO_X, 5.4);
    },
  },
  {
    // the keeper's house (casello) of 1864, one to every crossing on the line: two rooms up and two
    // down, plastered in the railway's ochre with the distance from the terminus painted on the gable
    id: 'casello',
    since: 1864,
    solid: true,
    build(b) {
      const wall = 0xd9a45c;
      const stone = P.travertine;
      b.group({ at: [CASELLO.x, 0, CASELLO.z] }, () => {
        b.box(6.6, 0.4, 5.4, tint(stone, -0.08));
        b.box(6.2, 6.0, 5.0, wall, { at: [0, 0.4, 0] });
        b.box(6.3, 0.18, 5.1, stone, { at: [0, 3.3, 0] });
        b.gable(6.2, 5.0, 1.5, P.coppi, { at: [0, 6.4, 0], overhang: 0.35, wall });
        // the door and the windows look north, over the tracks; shutters in the railway's green
        b.panel(1.0, 2.2, P.doorGreen, { at: [0, 0.4, -2.5], facing: '-z' });
        for (const x of [-1.9, 1.9]) b.window(0.9, 1.4, { at: [x, 1.3, -2.5], facing: '-z', frame: stone, bars: [2, 2] });
        for (const x of [-1.9, 0, 1.9]) b.window(0.9, 1.4, { at: [x, 4.2, -2.5], facing: '-z', frame: stone, bars: [2, 2] });
        for (const x of [-1.9, 1.9]) for (const y of [1.3, 4.2]) b.window(0.9, 1.4, { at: [x, y, 2.5], facing: '+z', frame: stone, bars: [2, 2] });
        // the name board on the gable end that faces the road
        b.panel(1.6, 0.5, 0xf0eee8, { at: [-3.1, 4.6, 0], facing: '-x', depth: 0.05 });
        b.panel(1.2, 0.1, P.black, { at: [-3.1, 4.8, 0], facing: '-x', depth: 0.07 });
        b.chimney(0.5, 1.1, 0.5, wall, { at: [1.6, 7.2, 0.4], pots: 1 });
        // a lean-to at the back for the oven and the hens, and a patch of kitchen garden
        b.box(2.6, 2.2, 1.8, wall, { at: [1.6, 0, 3.4] });
        b.shed(2.9, 2.1, 0.7, P.coppi, { at: [1.6, 2.2, 3.4], high: '-z' });
        b.box(5.4, 0.06, 4.2, GARDEN_EARTH, { at: [7.2, 0, 0.2], jitter: false });
        for (const z of [-1.2, 0, 1.2]) b.box(4.6, 0.16, 0.5, 0x5f7a3a, { at: [7.2, 0.04, 0.2 + z], jitter: false });
      });
      b.collider(6.6, 5.4, { at: [CASELLO.x, 0, CASELLO.z] });
      b.collider(2.6, 1.8, { at: [CASELLO.x + 1.6, 0, CASELLO.z + 3.4] });
    },
  },
];

/**
 * Where the woods must keep off the scenery, which they know nothing of: a strip along the tracks and
 * along the aqueduct, the ditches and outworks of the bastioned walls (the wall's own clearings cover
 * only its line), the shopping centre's car park and the keeper's house.
 */
const sceneryClearings: { x: number; z: number; r: number }[] = [];
for (let x = -756; x <= 756; x += 9) if (Math.abs(x) > 50) sceneryClearings.push({ x, z: RAIL_Z, r: 7.5 });
for (let t = 0; t <= 1.0001; t += 1 / 50) sceneryClearings.push({ x: aqAt(t)[0], z: aqAt(t)[1], r: 6.5 });
sceneryClearings.push({ x: AQ_TO[0] - 3, z: AQ_TO[1] + 3, r: 9 });
for (let z = WALL.north - 24; z <= WALL.river; z += 15) sceneryClearings.push({ x: WALL.west - 16, z, r: 17 }, { x: WALL.east + 16, z, r: 17 });
for (let x = WALL.west - 24; x <= WALL.east + 24; x += 15) sceneryClearings.push({ x, z: WALL.north - 16, r: 17 });
sceneryClearings.push({ x: 152, z: 351.5, r: 40 }, { x: CASELLO.x + 3, z: CASELLO.z, r: 11 });

export const site: Site = {
  centre: CENTRE,
  radius: 600,
  river: { z: riverZ, half: 12 },
  relief,
  roads,
  squares: [PIAZZA, DUOMO_SQUARE, MARKET_SQUARE, STATION_SQUARE],
  trees: [
    { kind: 'round', share: 0.4 },
    { kind: 'olive', share: 0.24 },
    { kind: 'cypress', share: 0.2 },
    { kind: 'pine', share: 0.16 },
  ],
  clearings: [
    { x: ROCCA.x, z: ROCCA.z, r: 30 },
    { x: 0, z: RAIL_Z, r: 60 },
    ...wallClearings,
    ...sceneryClearings,
  ],
  // (new scenery goes at the end: a prop's place in the list seeds its colours)
  props: [...wallProps, ...props, ...newStreetProps(), ...levelCrossings, ...wallEndProps],
  detail: wallDetail,
  view: { target: [4, 4, 14], distance: 250, azimuth: 0.55, polar: 0.98 },
};
