import { P, allotments, carPark, mix, plantings, tint, type SiteProp, type SmallTree } from '@ah/kit';
import { flat, samples, type Sample } from './centre';
import './gardens';
import { STREETS, beside, streetLength, type P2 } from './plan';
import { Layers, crown, frame, lowCar, rng, roof, type Fr } from './small';
import { freeIn, freeUntil, reserve, reserveLine } from './taken';

/*
 * What lies between the backs of the terraces. The by-laws that followed the Public Health Act of 1875 wanted a lane
 * behind every row, for the coal and the night soil; where the builder had ground left over the tenants dug it: a bed
 * of vegetables, a hen house or a pigeon loft, a washing line. From the 1950s one piece after another became a garage.
 */
type Lie = (x: number, z: number) => number;
const r = rng(1875);
const between = (a: number, b: number) => a + (b - a) * r();
const BRICK = tint(P.brickRed, -0.07);

interface Lane { id: string; pts: P2[]; since: number; half: number; units?: [number, number] }
const LANES: Lane[] = [
  // between Station Road and Albert Street, west and east of London Road
  { id: 'albert-west', pts: [[-136.6, 127], [-31.5, 127], [-31.5, 152.4]], since: 1874, half: 1.9, units: [3, 103] },
  { id: 'albert-east', pts: [[133.4, 127.5], [48, 127.5]], since: 1876, half: 1.9 },
  // south of Albert Street, under the viaduct
  { id: 'viaduct-west', pts: [[-124, 157.6], [-124, 182.5], [-35, 182.5]], since: 1877, half: 1.9, units: [28, 200] },
  { id: 'west-street', pts: [[-83, -102], [-79, -88], [-28, -88]], since: 1880, half: 1.8, units: [17, 90] },
  { id: 'mill-end', pts: [[134, 34.4], [134, 19.5], [79, 19.5]], since: 1884, half: 1.5, units: [18, 90] },
];

interface Unit { x: number; z: number; rotY: number; w: number; d: number; k: number; garage: number }
const units = new Map<string, Unit[]>();
for (const l of LANES) reserveLine(l.pts, l.half, l.since - 2);
for (const l of LANES) {
  const own: Unit[] = [];
  const [s0, s1] = l.units ?? [3, 1e9];
  for (const side of [1, -1])
    for (let s = s0; s < Math.min(s1, streetLength(l.pts) - 2); s += 0.8) {
      const w = between(5, 6.4);
      const p = beside(l.pts, s + w / 2, side * (l.half + 0.15));
      const [sx, cx] = [Math.sin(p.rotY), Math.cos(p.rotY)];
      const d = [13, 10, 8, 6.4, 5, 4, 3].find((v) => freeUntil(p.x - sx * (v / 2 + 0.1), p.z - cx * (v / 2 + 0.1), w, v - 0.2, p.rotY, l.since) === Infinity);
      if (!d) continue;
      reserve(p.x - (sx * d) / 2, p.z - (cx * d) / 2, w, d, p.rotY, l.since);
      const k = r();
      own.push({ ...p, w, d, k, garage: d >= 4 && k < 0.5 ? 1957 + Math.floor(k * 8) * 7 : Infinity });
      s += w - 0.8;
    }
  units.set(l.id, own);
}

/** Ground of one colour laid over the lie of the land in a unit's frame. */
function drape(L: Layers, lie: Lie, f: Fr, color: number, x0: number, x1: number, z0: number, z1: number, up = 0.07): void {
  const at = (u: number, v: number): [number, number, number] => { const p = f(u, 0, v); return [p[0], lie(p[0], p[2]) + up, p[2]]; };
  const n = Math.max(1, Math.round((z1 - z0) / 3));
  for (let i = 0; i < n; i++) {
    const [a, c] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
    flat(L, color, at(x0, a), at(x1, a), at(x1, c), at(x0, c));
  }
}
const GREEN = [0x6d8f46, 0x7f9a4a, 0x8aa356, 0x5f7f45, 0x96a15c];

/** A back plot: a wall to the lane with a door in it, and behind it beds and a shed. In the unit's frame the lane is at z 0, the plot behind. */
function garden(L: Layers, ground: Lie, u: Unit): void {
  const q = rng(Math.floor(u.k * 1e6));
  const f0 = frame(u.x, 0, u.z, u.rotY);
  const at = (x: number, z: number) => { const p = f0(x, 0, z); return frame(p[0], ground(p[0], p[2]), p[2], u.rotY); };
  const a = u.w / 2;
  const f = at(0, 0);
  const door = (q() < 0.5 ? -1 : 1) * (a - 1);
  const wood = [0x6f6252, 0x7a6650, 0x5d5a50][Math.floor(q() * 3)];
  const wall = u.k > 0.3 ? BRICK : wood;
  const h = u.k > 0.3 ? 1.75 : 1.5;
  for (const [x0, x1] of [[-a, door - 0.5], [door + 0.5, a]]) if (x1 - x0 > 0.1) L.box(wall, f, x0, x1, -0.3, h, -0.2, 0);
  L.box([P.doorGreen, 0x7c6b55, P.doorBlue, 0x5f3a2c][Math.floor(q() * 4)], f, door - 0.5, door + 0.5, 0, h + 0.05, -0.13, -0.06);
  // the fence to the neighbour, and the end
  const post = at(-a, -u.d / 2);
  L.box(wood, post, -0.03, 0.03, -0.2, 1.1, -u.d / 2 + 0.2, u.d / 2 - 0.2);
  const end = at(0, -u.d);
  L.box(wood, end, -a, a, -0.2, 1.2, 0.05, 0.11);
  drape(L, ground, f0, q() < 0.5 ? 0x86835f : 0x7d8c55, -a, a, -u.d + 0.1, -0.2, 0.05);
  if (u.d < 3.6) return;
  const back = u.d > 6 ? 2.4 : 0;
  // the beds
  for (let z = -1.5; z > -u.d + back + 1.4; z -= 2.6) {
    const z1 = Math.max(z - 2.2, -u.d + back + 0.5);
    drape(L, ground, f0, 0x6b5138, -a + 0.5, a - 1.2, z1, z, 0.08);
    const green = GREEN[Math.floor(q() * 5)];
    for (let x = -a + 0.8; x < a - 1.6; x += 0.9) {
      const g = at(x + 0.2, (z + z1) / 2);
      const e = (z - z1) / 2 - 0.2;
      const t = 0.22 + q() * 0.3;
      L.of(green).quad(g(-0.18, 0.08, e), g(0, t, e), g(0, t, -e), g(-0.18, 0.08, -e));
      L.of(green).quad(g(0, t, e), g(0.18, 0.08, e), g(0.18, 0.08, -e), g(0, t, -e));
    }
  }
  if (back) {
    // a shed, a hen house or a loft for the pigeons
    const s = at(q() < 0.5 ? -a + 1.4 : a - 1.4, -u.d + 1.3);
    const c = [0x6a5f4e, 0x54604f, 0x8d8a7a][Math.floor(q() * 3)];
    const loft = q() < 0.25;
    L.box(c, s, -1.1, 1.1, -0.2, loft ? 2.4 : 1.8, -0.9, 0.9);
    roof(L, s, -1.1, 1.1, loft ? 2.4 : 1.8, -0.9, 0.9, 0.5, 0x4d4a46, c, { over: 0.12, thick: 0.06 });
    L.face(loft ? P.white : 0x3a342c, s, -0.4, 0.4, loft ? 1.3 : 0, loft ? 2 : 1.6, 0.92);
  }
  if (u.d > 7.5 && q() < 0.6) {
    // the washing
    for (const z of [-1.3, -u.d + 3.2]) L.box(0x6b6558, at(a - 0.6, z), -0.04, 0.04, 0, 2.1, -0.04, 0.04, false);
    for (let z = -2, i = 0; z > -u.d + 4.4; z -= 1.2, i++) {
      const g = at(a - 0.6, z);
      const [t, s] = [g(0, 1.95, 0), 0.45];
      const C = L.of([P.white, 0xd8dfe4, 0xb8c6d0, 0xd9c7b0][(i + Math.floor(u.k * 9)) % 4]);
      const w = [g(0, 1.0, s), g(0, 1.0, -s), g(0, 1.95, -s), g(0, 1.95, s)];
      if (t) { C.quad(w[0], w[1], w[2], w[3]); C.quad(w[3], w[2], w[1], w[0]); }
    }
  }
}
function garage(L: Layers, ground: Lie, u: Unit): void {
  const q = rng(Math.floor(u.k * 1e6) + 1);
  const f = frame(u.x, ground(u.x, u.z), u.z, u.rotY);
  const a = u.w / 2;
  const d = Math.min(u.d, 5.4);
  drape(L, ground, frame(u.x, 0, u.z, u.rotY), 0x9a978e, -a, a, -u.d + 0.1, 0, 0.06);
  if (d < 5) {
    // (too short for one: a place to stand the car)
    lowCar(L, frame(f(0, 0, -1.1)[0], f(0, 0, 0)[1] + 0.06, f(0, 0, -1.1)[2], u.rotY + Math.PI / 2), [0xa33a34, 0x7fa3b8, 0xd9d4c6, 0x34495e][Math.floor(q() * 4)], 'sixties');
    L.box(BRICK, f, -a, a, -0.3, 1.6, -u.d, -u.d + 0.2);
    return;
  }
  const wall = [BRICK, 0xa9a69c, P.brickBuff][Math.floor(q() * 3)];
  const two = u.w > 5.7;
  const b = two ? a - 0.1 : a - 1.2;
  L.box(wall, f, -b, b, -0.3, 2.35, -d, -0.5);
  L.box(0x5f6064, f, -b - 0.1, b + 0.1, 2.35, 2.5, -d - 0.1, -0.35);
  for (const x of two ? [-b / 2, b / 2] : [0]) L.face([P.doorGreen, 0x4a6d8c, P.white, 0x8c3a32, 0xb9b2a0][Math.floor(q() * 5)], f, x - 1.15, x + 1.15, 0.08, 2.1, -0.47);
  if (u.d > 7.5) {
    // what is left of the garden behind it
    const g = frame(f(0, 0, -(u.d + d) / 2)[0], f(0, 0, 0)[1], f(0, 0, -(u.d + d) / 2)[2], u.rotY);
    L.box(0x6a8a45, g, -a + 0.3, a - 0.3, 0, 0.12, -(u.d - d) / 2 + 0.3, (u.d - d) / 2 - 0.3);
    L.box(0x5f7f45, g, -a + 0.3, a - 0.3, 0, 1.3, -(u.d - d) / 2 + 0.2, -(u.d - d) / 2 + 0.8);
  }
}
/** The lane itself, with its gutter down the middle. */
function surface(L: Layers, lie: Lie, l: Lane, tar: boolean): void {
  const line = samples(l.pts, 3);
  const y = crown(lie, 1.4);
  const at = (p: Sample, off: number, up: number): [number, number, number] => { const [x, z] = [p.x + p.nx * off, p.z + p.nz * off]; return [x, y(x, z) + up, z]; };
  const base = tar ? 0x67686a : 0x77736b;
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]];
    const c = tint(base, ((i * 7) % 5) * 0.004 - 0.008);
    for (const [a, e, k] of [[-l.half - 0.24, -0.25, c], [-0.25, 0.25, mix(base, 0x45443f, 0.4)], [0.25, l.half + 0.24, c]] as const) flat(L, k, at(p, a, 0.09), at(q, a, 0.09), at(q, e, 0.09), at(p, e, 0.09));
  }
  // the corner the two straight pieces leave open
  for (const [x, z] of l.pts.slice(1, -1)) {
    const h = l.half + 0.24;
    flat(L, base, [x - h, y(x, z) + 0.085, z - h], [x + h, y(x, z) + 0.085, z - h], [x + h, y(x, z) + 0.085, z + h], [x - h, y(x, z) + 0.085, z + h]);
  }
}

// ------------------------------------------------------------------ open ground

/** Young trees and bushes on ground that nobody mows, planted or let go in the year named. */
const THICKETS: [string, number, number, number, number, number, number, SmallTree[]][] = [
  // the foot of the viaduct's slope, the strip along the river by the works, and the belt between the trading estate and the houses
  ['thicket-riverside', 140, 176, 106, 200, 1999, 15, ['alder', 'willow', 'birch', 'alder', 'bush']],
  ['thicket-estate', 214, 262, 8, 60, 1986, 34, ['birch', 'alder', 'round', 'bush', 'bush']],
  ['thicket-west', -126, -66, -46, -24, 1990, 12, ['round', 'birch', 'tall', 'bush']],
];
const thickets: SiteProp[] = THICKETS.map(([id, x0, x1, z0, z1, since, n, kinds]) => {
  const free = freeIn(since, 2030);
  const list: [number, number, number, SmallTree][] = [];
  for (let i = 0; i < n * 8 && list.length < n; i++) {
    const [x, z] = [between(x0, x1), between(z0, z1)];
    const kind = kinds[Math.floor(r() * kinds.length)];
    if (!free(x, z, 2.2) || list.some(([a, b]) => Math.hypot(a - x, b - z) < 4)) continue;
    list.push([x, z, kind === 'bush' ? between(1, 2) : between(5, 9.5), kind]);
  }
  for (const [x, z] of list) reserve(x, z, 4, 4, 0, since);
  return { id: `${id}-trees`, since, build: (b, ground) => plantings(b, ground, list, { seed: since }) };
});

const CAR_PARK: P2 = [87.5, 188.5];
reserve(CAR_PARK[0], CAR_PARK[1], 56, 18, 0, 1881);
/** The gas company's yard: cinders and a wall while gas was made there, a fence round the holder after that, and then a garden. */
const YARD = [-206, -155.5, 158.6, 196.5] as const;
const gasYard = (until: number): ((b: Parameters<SiteProp['build']>[0], ground: Lie) => void) => (b, ground) => {
  const L = new Layers();
  const [x0, x1, z0, z1] = YARD;
  const made = until === 1962;
  const lie = crown(ground, 2);
  const at = (x: number, z: number): [number, number, number] => [x, lie(x, z) + 0.05, z];
  for (let x = x0; x < x1 - 0.1; x += (x1 - x0) / 12) for (let z = z0; z < z1 - 0.1; z += (z1 - z0) / 10) {
    const [u, v] = [(x1 - x0) / 12, (z1 - z0) / 10];
    const n = Math.abs(Math.sin(x * 3.1 + z * 7.7));
    flat(L, tint(made ? 0x67625a : until ? 0x8b8a7c : 0x7f9f55, (n - 0.5) * 0.02), at(x, z), at(x + u, z), at(x + u, z + v), at(x, z + v));
  }
  L.add(b, true);
};
const gasWall = (height: number, color: number, thick: number) => (b: Parameters<SiteProp['build']>[0], ground: Lie): void => {
  const L = new Layers();
  const [x0, x1, z0, z1] = YARD;
  // (open where the lane comes in)
  for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x1, z0, x1, 165.4], [x1, 176.6, x1, z1], [x0, z1, x1, z1], [x0, z0, x0, z1]]) {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(len / 7));
    for (let i = 0; i < n; i++) {
      const [x, z] = [ax + ((bx - ax) * (i + 0.5)) / n, az + ((bz - az) * (i + 0.5)) / n];
      const f = frame(x, ground(x, z), z, Math.atan2(-(bz - az), bx - ax));
      L.box(color, f, -len / n / 2, len / n / 2, -0.6, height, -thick, thick);
    }
  }
  L.add(b);
};

const EVER = Infinity;
export const backProps: SiteProp[] = [
  ...LANES.flatMap((l): SiteProp[] => {
    const own = units.get(l.id)!;
    const out: SiteProp[] = [
      { id: `paving-back-${l.id}-setts`, since: l.since, until: 1956, build: (b, ground) => { const L = new Layers(); surface(L, ground, l, false); L.add(b, true); } },
      { id: `paving-back-${l.id}-tar`, since: 1956, build: (b, ground) => { const L = new Layers(); surface(L, ground, l, true); L.add(b, true); } },
    ];
    for (const year of new Set(own.map((u) => u.garage))) {
      const some = own.filter((u) => u.garage === year);
      const draw = (each: typeof garden) => (b: Parameters<SiteProp['build']>[0], ground: Lie) => { const L = new Layers(); for (const u of some) each(L, ground, u); L.add(b); };
      out.push({ id: `gardens-back-${l.id}-${year}`, since: l.since + 2, ...(year === EVER ? {} : { until: year }), build: draw(garden) });
      if (year !== EVER) out.push({ id: `garages-${l.id}-${year}`, since: year, build: draw(garage) });
    }
    return out;
  }),
  ...thickets,
  // the railwaymen's gardens behind the station, and the car park the commuters wanted there
  { id: 'station-gardens', since: 1881, until: 1964, build: (b, ground) => allotments(b, ground, CAR_PARK, 0, 54, 16, { seed: 9, plotW: 7 }) },
  ...([['1970s', 1964, 1992], ['modern', 1992, undefined]] as const).map(([age, since, until]): SiteProp => ({
    id: `cars-station-${age}`, since, ...(until ? { until } : {}), build: (b, ground) => carPark(b, ground, CAR_PARK, 0, 54, 16, { seed: 4, age, fill: age === 'modern' ? 0.85 : 0.5 }),
  })),
  { id: 'paving-gasworks', since: 1865, until: 1962, build: gasYard(1962) },
  { id: 'paving-gasworks-holder', since: 1962, until: 2016, build: gasYard(2016) },
  { id: 'paving-gasworks-garden', since: 2017, build: gasYard(0) },
  { id: 'gasworks-wall', since: 1866, until: 1962, build: gasWall(2.3, BRICK, 0.13) },
  { id: 'gasworks-fence', since: 1962, until: 2016, build: gasWall(1.8, 0x7c858a, 0.03) },
  {
    // a community garden on the cleaned ground
    id: 'gasworks-garden-trees',
    since: 2018,
    build(b, ground) {
      const q = rng(18);
      const list: [number, number, number, SmallTree][] = [];
      for (let i = 0; i < 26; i++) {
        const t = i / 26;
        const side = Math.floor(t * 4);
        const u = (t * 4) % 1;
        const [x0, x1, z0, z1] = YARD;
        const [x, z] = [[x0 + 3 + u * 44, z0 + 3], [x1 - 3, z0 + 22 + u * 17], [x1 - 3 - u * 44, z1 - 3], [x0 + 3, z1 - 3 - u * 36]][side];
        list.push([x, z, 4 + q() * 3, (['apple', 'birch', 'round'] as const)[i % 3]]);
      }
      plantings(b, ground, list, { seed: 3 });
      allotments(b, ground, [-181, 176], 0, 30, 24, { seed: 12, plotW: 6, sheds: 0.25 });
    },
  },
];
reserve((YARD[0] + YARD[1]) / 2, (YARD[2] + YARD[3]) / 2, YARD[1] - YARD[0], YARD[3] - YARD[2], 0, 1865);
