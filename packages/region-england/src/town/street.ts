import { P, busStop, carPark, type Builder, type SiteProp } from '@ah/kit';
import { bypass } from './bypass';
import { E, N, S, STREETS, W, beside, part, streetLength, type P2 } from './plan';
import { onCarriageway, onPlot } from './taken';
import { ELECTRIC_LIGHT, GAS, Layers, cart, frame, horse, lowCar, rng, stall } from './small';

/*
 * What stands in the streets: lamps, carts and cars, the market's stalls, and the things the turnpike, the Post Office and two
 * wars left. Every street's own things come after the street does.
 */
const T = STREETS;
type Spot = { x: number; z: number; rotY: number };
const r = rng(55);

/** The gas company's first works and its lamps came together. */
const GASWORKS = 1836;
/** The streets with their lamps and cars: when they were first lit, and how far along. Main roads are wider. */
const LIT: { pts: P2[]; since: number; main?: true; s0?: number; s1?: number; busy?: number }[] = [
  { pts: [[0, 65], [-2, 48], [0, 24]], since: GASWORKS, main: true, busy: 0.7 },
  { pts: T.west, since: GASWORKS, main: true, s0: 8, s1: 90, busy: 0.7 },
  { pts: T.north, since: GASWORKS, main: true, s0: 8, s1: 100, busy: 0.7 },
  { pts: T.east, since: GASWORKS, main: true, s0: 16, s1: 110, busy: 0.7 },
  { pts: T.london, since: 1838, main: true, s0: 8, s1: 110, busy: 0.6 },
  { pts: T.mill, since: 1852, s0: 6, busy: 0.4 },
  { pts: T.millEnd, since: 1868, busy: 0.4 },
  { pts: part(T.station, 68, 250), since: 1866, busy: 0.6 },
  { pts: part(T.station, 4, 68), since: 1868, busy: 0.8 },
  { pts: T.albert, since: 1868, busy: 0.8 },
  { pts: T.eastStreet, since: 1868, busy: 0.5 },
  { pts: T.row, since: 1880, busy: 0.3 },
  { pts: part(T.east, 110, 250), since: 1890, main: true, busy: 0.5 },
  { pts: part(T.north, 100, 190), since: 1890, main: true, busy: 0.4 },
  { pts: part(T.west, 90, 300), since: 1905, main: true, busy: 0.4 },
  { pts: T.haig, since: 1925, busy: 0.5 },
  { pts: part(T.north, 190, 320), since: 1936, main: true, busy: 0.3 },
  { pts: part(T.victory, 2, 60), since: 1948, busy: 0.5 },
  { pts: part(T.victory, 64, 150), since: 1991, busy: 0.5 },
  { pts: T.ashfield, since: 1951, busy: 0.5 },
  { pts: T.coronation, since: 1955, busy: 0.5 },
  { pts: T.beech, since: 1964, busy: 0.5 },
  { pts: T.rowan, since: 1965, busy: 0.5 },
  { pts: T.larch, since: 1968, busy: 0.4 },
  { pts: T.estate, since: 1968, busy: 0.6 },
  { pts: T.riverside, since: 1965, busy: 0.3 },
  { pts: T.kestrel, since: 1980, busy: 0.4 },
  { pts: T.heron, since: 1981, busy: 0.4 },
  { pts: T.wren, since: 1985, busy: 0.4 },
  { pts: T.depot, since: 1984, busy: 0.3 },
  { pts: T.northgate, since: 1986, main: true, s1: 180 },
  { pts: T.foundry, since: 2000, busy: 0.6 },
  { pts: T.mallard, since: 2005, s0: 8, s1: 290, busy: 0.4 },
  { pts: T.teal, since: 2006, busy: 0.4 },
  { pts: T.coot, since: 2006, busy: 0.4 },
  { pts: T.orchard, since: 2013, busy: 0.5 },
  { pts: T.willow, since: 2013, busy: 0.5 },
  { pts: T.meadow, since: 2015, busy: 0.5 },
];

const lampProp = (id: string, since: number, until: number | undefined, spots: Spot[], electric: boolean): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    for (const s of spots) {
      const f = frame(s.x, ground(s.x, s.z), s.z, s.rotY);
      if (electric) {
        L.box(0x8f979b, f, -0.07, 0.07, 0, 6.4, -0.07, 0.07, false);
        L.box(0x8f979b, f, -0.05, 0.05, 6.3, 6.4, 0, 1.5);
        L.box(P.castIron, f, -0.12, 0.12, 6.3, 6.4, 0.85, 1.65);
        L.box(ELECTRIC_LIGHT, f, -0.1, 0.1, 6.18, 6.3, 0.9, 1.6);
        const q = f(0, 0, 1.9);
        b.light([q[0], ground(q[0], q[2]) + 0.1, q[2]], 9.5, 0xffe0b0);
      } else {
        L.box(P.castIron, f, -0.09, 0.09, 0, 2.9, -0.09, 0.09, false);
        L.box(P.castIron, f, -0.35, 0.35, 2.55, 2.62, -0.03, 0.03);
        b.light([s.x, ground(s.x, s.z) + 0.1, s.z], 5.5, 0xffb867);
        L.box(GAS, f, -0.17, 0.17, 2.9, 3.4, -0.17, 0.17, false);
        L.box(P.castIron, f, -0.22, 0.22, 3.4, 3.5, -0.22, 0.22);
      }
    }
    L.add(b);
  },
});

const gas = new Map<number, Spot[]>();
const electric = new Map<number, Spot[]>();
const put = (m: Map<number, Spot[]>, k: number, s: Spot) => {
  if (!onCarriageway(s.x, s.z, 0.35) && !onPlot(s.x, s.z, 0.3)) m.get(k)?.push(s) ?? m.set(k, [s]);
};
const ELECTRIC = 1958;
LIT.forEach((l) => {
  const [s0, s1] = [l.s0 ?? 6, Math.min(l.s1 ?? 1e9, streetLength(l.pts) - 5)];
  const off = l.main ? 4.5 : 3.6;
  let side = 1;
  for (let s = s0 + 3; s < s1; s += l.since < ELECTRIC ? 17 : 27) {
    const p = beside(l.pts, s, side * off);
    if (l.since < ELECTRIC) put(gas, l.since, p);
    side = -side;
  }
  side = 1;
  for (let s = s0 + 5; s < s1; s += 29) {
    put(electric, Math.max(l.since, ELECTRIC), beside(l.pts, s, side * off));
    side = -side;
  }
});

// (the market place has its lamps along the kerb)
const KERBSIDE: [number, number, number][] = [[-22.9, -22, E], [-22.9, -6, E], [-12, 6.4, N], [-5.6, 20, E], [6.2, 22, W], [17.2, 0.5, W], [20, -16, W], [22.8, -33, W], [-15, -36.3, S], [2, -36.3, S]];
for (const [x, z, rotY] of KERBSIDE) {
  gas.get(GASWORKS)!.push({ x, z, rotY });
  electric.get(ELECTRIC)!.push({ x, z, rotY });
}

// ------------------------------------------------------------------ cars, parked and driving on the left

type Age = Parameters<typeof lowCar>[3];
const COLORS: Record<Age, number[]> = {
  thirties: [0x1c1c1e, 0x2a2420, 0x3a2a26, 0x26303a, 0x1f3326],
  sixties: [P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e],
  modern: [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086],
};
const AGES: [Age, number, number, number][] = [['thirties', 1926, 1957, 0.16], ['sixties', 1957, 1988, 0.55], ['modern', 1988, Infinity, 1]];
const cars = new Map<string, { age: Age; since: number; until: number; at: [Spot, number][] }>();
LIT.forEach((l) => {
  const end = Math.min(l.s1 ?? 1e9, streetLength(l.pts) - 8);
  for (const side of [1, -1])
    for (let s = (l.s0 ?? 6) + 6 + r() * 12; s < end; s += 7 + r() * 16) {
      const u = r();
      const moving = !!l.main && r() < 0.5;
      // (the side that is to the left of the way the car goes, which is the way it faces)
      const p = beside(l.pts, s, side * (l.main ? (moving ? 1.75 : 2.5) : 1.5));
      const spot = { x: p.x, z: p.z, rotY: p.rotY + Math.PI / 2 };
      for (const [age, from, to, share] of AGES) {
        if (u > share * (l.busy ?? 0.3) || to <= l.since + 2) continue;
        const since = Math.max(from, l.since + 2);
        const key = `${age}:${Math.ceil(since / 6)}`;
        const g = cars.get(key) ?? { age, since, until: to, at: [] };
        g.since = Math.max(g.since, since);
        g.at.push([spot, r()]);
        cars.set(key, g);
      }
    }
});
const carProps: SiteProp[] = [...cars.values()].map((g, i) => ({
  id: `cars-${g.age}-${i + 1}`,
  since: g.since,
  ...(g.until === Infinity ? {} : { until: g.until }),
  build(b, ground) {
    const L = new Layers();
    for (const [s, u] of g.at) lowCar(L, frame(s.x, ground(s.x, s.z) + 0.1, s.z, s.rotY), COLORS[g.age][Math.floor(u * COLORS[g.age].length)], g.age);
    L.add(b);
  },
}));

// ------------------------------------------------------------------ carts on the roads, the market on its day

const ways: [P2[], number, 1 | -1][] = [[T.north, 130, 1], [T.north, 260, -1], [T.west, 40, 1], [T.west, 210, -1], [T.east, 130, 1], [T.london, 55, 1], [T.london, 200, -1], [[[0, 65], [-2, 48], [0, 24]], 18, -1]];
const cartProp = (id: string, since: number, until: number, list: number[], wagon: boolean): SiteProp => ({
  id,
  since,
  until,
  build(b, ground) {
    const L = new Layers();
    for (const i of list) {
      const [pts, s, side] = ways[i];
      const p = beside(pts, s, side * 1.7);
      const f = frame(p.x, ground(p.x, p.z) + 0.1, p.z, p.rotY + Math.PI / 2);
      const load = [0xd8c07a, 0x8a6b48, null, 0xcfc3a0][i % 4];
      cart(L, f, load, wagon && i % 2 === 0);
      const at = (z: number) => { const q = f(0, 0, z); return frame(q[0], q[1], q[2], p.rotY + Math.PI / 2); };
      horse(L, at(2.6), [0x6b4a33, 0x8a6a4a, 0x3a2c25][i % 3]);
      if (wagon && i % 2 === 0) horse(L, at(5.2), 0x7a5a3e);
    }
    L.add(b);
  },
});

/** Where stalls stand: rows in the wedge of the market, clear of the market house and the ways through. */
const STALLS: [number, number, number][] = [];
for (const [z, x0, x1] of [[-7, -12, 6], [-1.5, -9.4, 6], [3.4, -4, 2]] as const) for (let x = x0; x <= x1; x += 3.7) STALLS.push([x, z, z === -7 ? 0 : Math.PI]);
const stallProp = (id: string, since: number, until: number | undefined, cloths: number[], share: number): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    const q = rng(since);
    for (const [x, z, t] of STALLS) {
      if (q() > share) continue;
      stall(L, frame(x + q() * 0.5, ground(x, z) + 0.1, z, t), cloths[Math.floor(q() * cloths.length)], [0x7f9a4a, 0xc8763a, 0xb8a27a, 0xa33a34][Math.floor(q() * 4)]);
    }
    L.add(b);
  },
});

const at = (pts: P2[], s: number, off: number) => beside(pts, s, off);
const TOLL = at(T.north, 176, 7.4);
const milestone: Spot[] = [at(T.north, 352, 5), at(T.west, 404, 5), at(T.east, 372, -5.4), at(T.london, 318, 5)];

const pillarBox = (p: Builder, ground: (x: number, z: number) => number, paint: number): void => {
  p.group({ at: [7, ground(7, 17.6) + 0.2, 17.6] }, () => {
    p.cyl(0.25, 1.35, paint, { segs: 10 });
    p.cyl(0.29, 0.14, paint, { at: [0, 1.35, 0], rTop: 0.12, segs: 10 });
    p.cyl(0.27, 0.16, 0x1b1b1d, { segs: 10 });
  });
};

export const streetProps: SiteProp[] = [
  // before the town made its own gas the paving commissioners hung out a few oil lamps
  lampProp('oil-lamps', 1786, GASWORKS, gas.get(GASWORKS)!.filter((_, i) => i % 2 === 0), false),
  ...[...gas].map(([y, s]) => lampProp(`gas-lamps-${y}`, y, ELECTRIC, s, false)),
  ...[...electric].map(([y, s]) => lampProp(`street-lights-${y}`, y, undefined, s, true)),
  ...carProps,
  cartProp('carts-old', 1000, 1660, [0, 2, 3, 5, 7], false),
  cartProp('carts-wagons', 1660, 1912, [0, 1, 2, 3, 4, 5, 6, 7], true),
  stallProp('stalls-medieval', 1140, 1560, [P.limewash, 0xcfc3a0, 0xb9a06a], 0.8),
  stallProp('stalls-tudor', 1560, 1837, [P.limewash, 0xcfc3a0, 0xa9573f], 0.75),
  stallProp('stalls-victorian', 1837, 1939, [P.cream, 0x5d7a52, 0xcfc3a0], 0.6),
  stallProp('stalls-postwar', 1951, 1990, [0x3f6f9c, P.cladRed, 0xe7b93a, P.white], 0.6),
  stallProp('stalls-modern', 1998, undefined, [0x3d7a52, P.white, 0x3f6f9c, P.cream], 0.5),
  {
    // the trust that mended the road from about 1760 took its tolls here until the trusts were wound up in the 1870s; a villa took its place
    id: 'toll-house',
    since: 1762,
    until: 1912,
    solid: true,
    build(b, ground) {
      const y = ground(TOLL.x, TOLL.z);
      b.group({ at: [TOLL.x, y, TOLL.z], rotY: TOLL.rotY }, () => {
        b.cyl(2.5, 3.4, P.limewash, { at: [0, -0.4, -0.2], segs: 8, rotY: Math.PI / 8 });
        b.cyl(2.9, 1.7, P.slate, { at: [0, 3, -0.2], segs: 8, rTop: 0.2, rotY: Math.PI / 8 });
        b.box(5, 3.2, 4, P.limewash, { at: [0, -0.4, -3.4] });
        b.gable(5, 4, 1.8, P.slate, { at: [0, 2.8, -3.4], overhang: 0.25, wall: P.limewash });
        b.panel(0.95, 2, P.doorBlack, { at: [0, 0, 2.15], facing: '+z', depth: 0.05 });
        b.panel(1.2, 0.6, P.white, { at: [0, 2.15, 2.15], facing: '+z', depth: 0.05 });
      });
      b.collider(5, 7.4, { at: [TOLL.x - Math.sin(TOLL.rotY) * 1.6, 0, TOLL.z - Math.cos(TOLL.rotY) * 1.6], rotY: TOLL.rotY });
    },
  },
  {
    id: 'turnpike-poles',
    since: 1762,
    until: 1874,
    build(b, ground) {
      // the gate, standing open along the edge of the road, and its posts
      const L = new Layers();
      for (const off of [4.1, -4.1]) {
        const p = at(T.north, 170, off);
        const f = frame(p.x, ground(p.x, p.z), p.z, p.rotY);
        L.box(P.white, f, -0.14, 0.14, 0, 1.7, -0.14, 0.14);
        for (const y of [0.35, 0.75, 1.15]) L.box(P.white, f, 0.14, 3.6, y, y + 0.12, -0.05, 0.05);
      }
      L.add(b);
    },
  },
  {
    id: 'signs-milestones',
    since: 1767,
    build(b, ground) {
      for (const p of milestone) {
        const y = ground(p.x, p.z);
        b.box(0.5, 1, 0.26, P.limestone, { at: [p.x, y - 0.15, p.z], rotY: p.rotY });
        b.box(0.5, 0.12, 0.2, P.limestone, { at: [p.x, y + 0.85, p.z], rotY: p.rotY });
      }
    },
  },
  {
    // a stone cross on an octagonal stepped base
    id: 'war-memorial',
    since: 1920,
    build(b, ground) {
      b.group({ at: [-21.4, ground(-21.4, 5) + 0.1, 5] }, () => {
        b.cyl(3, 0.22, 0xbdb8ac, { at: [0, -0.1, 0], segs: 16 });
        b.cyl(1.9, 0.5, P.portland, { at: [0, -0.1, 0], segs: 8 });
        b.cyl(1.4, 0.3, P.portland, { at: [0, 0.4, 0], segs: 8 });
        b.box(0.9, 1.3, 0.9, P.portland, { at: [0, 0.7, 0] });
        b.box(0.34, 3.2, 0.34, P.portland, { at: [0, 2, 0] });
        b.box(1.3, 0.3, 0.3, P.portland, { at: [0, 4.3, 0] });
      });
    },
  },
  {
    // the telephone kiosk of 1936, the sixth the Post Office tried
    id: 'telephone-kiosk',
    since: 1936,
    build(k, ground) {
      k.group({ at: [6.9, ground(6.9, 20) + 0.2, 20], rotY: -Math.PI / 2 }, () => {
        k.box(0.92, 2.3, 0.92, P.postRed);
        k.dome(0.52, P.postRed, { at: [0, 2.3, 0], squash: 0.45, segs: 8 });
        for (const f of ['+z', '-z', '+x', '-x'] as const) {
          const v: [number, number, number] = f === '+z' ? [0, 0.35, 0.46] : f === '-z' ? [0, 0.35, -0.46] : f === '+x' ? [0.46, 0.35, 0] : [-0.46, 0.35, 0];
          k.window(0.7, 1.6, { at: v, facing: f, frame: P.postRed, bars: [3, 8], border: 0.07 });
        }
      });
    },
  },
  {
    // green when the pattern was first made standard; red was ordered in 1874, and the repainting took about ten years
    id: 'pillar-box-green',
    since: 1859,
    until: 1878,
    build: (p, ground) => pillarBox(p, ground, 0x2f4d36),
  },
  {
    id: 'pillar-box',
    since: 1878,
    build: (p, ground) => pillarBox(p, ground, P.postRed),
  },
  ...([['bus-stops', 1931, 1972, 'timber'], ['bus-stops-later', 1972, 1998, 'concrete'], ['bus-stops-modern', 1998, undefined, 'glass']] as const).map(([id, since, until, style]): SiteProp => ({
    id,
    since,
    ...(until ? { until } : {}),
    build(b, ground) {
      for (const [pts, s, off] of [[T.west, 128, 5.7], [T.north, 118, -5.7], [T.east, 196, 5.7], [T.london, 118, 5.7]] as [P2[], number, number][]) {
        const p = at(pts, s, off);
        busStop(b, ground, [p.x, p.z], p.rotY, { style });
      }
    },
  })),
  // the cleared back-to-backs of Mill End, tarmacked for cars until the flats were built on them
  ...([['mill-end-car-park', 1965, 1988, '1970s'], ['mill-end-car-park-later', 1988, 2018, 'modern']] as const).map(([id, since, until, age]): SiteProp => ({
    id,
    since,
    until,
    build(b, ground) {
      const p = at(T.millEnd, 75.5, 12);
      carPark(b, ground, [p.x, p.z], p.rotY, 25, 13, { age, trees: false, seed: 4 });
    },
  })),
  bypass.trafficProp('bypass-traffic-seventies', 1972, 1986, { age: '1970s', gap: 110, heavy: 0.2, seed: 5 }),
  bypass.trafficProp('bypass-traffic-nineties', 1986, 2004, { age: '1990s', gap: 80, heavy: 0.2, seed: 6 }),
  bypass.trafficProp('bypass-traffic', 2004, undefined, { age: 'modern', gap: 62, heavy: 0.18, seed: 7 }),
];
