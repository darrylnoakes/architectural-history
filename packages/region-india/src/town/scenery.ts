import { P, banyan, bullockCart, charpoy, cow, datePalm, handPump, kosMinar, mix, neem, tint, type Builder, type SiteProp } from '@ah/kit';
import { wire } from '../lineages/bazaar/shared';
import { boat as bigBoat, person } from '../lineages/bridge/shared';
import { bitaura, bullockWell, buffalo, mirror, stack, tractor } from '../lineages/farm/shared';
import { boat, umbrella } from '../lineages/tank/shared';
import { TOLL, WATER, X, Z, abreast, ground, relief, sandy, shore } from './plan';
import { BYPASS, EXPRESS_EAST, EXPRESS_WEST } from './highway';
import { lampProps } from './lamps';
import { moundProps } from './mound';
import { qasbaProps } from './qasba';
import './outskirts';
import { roadside } from './roadside';
import { sandProps } from './sands';
import { Layers } from './small';
import { HALF, free, freeOfPlots, openYears, rng } from './taken';
import { mover, trafficProps, type Mover } from './traffic';

/*
 * The things in the landscape that are not plots, water, rails or fields, by age: the trees of the
 * plain, the earth and lumber of the town's back ground, boats, carts, beasts, wells, the mile towers
 * of the emperors' road, the burning ground and the washing stones over the river, then poles and
 * wires, pumps, rickshaws, cars and hoardings.
 *
 * Nothing here has a place written down if it can help it. Trees and yard things are strewn at random
 * from a fixed seed and kept only where taken.ts says the ground is free in those years; street things
 * are set out along the roads by `roadside`, which leaves out the mouths of other roads. So nothing
 * here has to be moved when a plot is. Add new props at the end of a list. The open ground of the
 * sultans' town is in qasba.ts and the first town's mound after 1500 in mound.ts: both reserve their
 * ground in taken.ts when they load, before the trees are planted here.
 */
type P2 = [number, number];
const flat = { jitter: false } as const;
const NOW = 2026;
const prop = (id: string, since: number | undefined, until: number | undefined, build: (b: Builder) => void): SiteProp => {
  const p: SiteProp = { id, build: (b) => build(b) };
  if (since !== undefined && since > -600) p.since = since;
  if (until !== undefined && until < NOW) p.until = until;
  return p;
};

// ------------------------------------------------------------------ along the roads

const TOWN_LANES = [/^lane-/, /^old-mosque-lane/, /^madrasa-lane/, /^weavers/, /^fort-/, /^mansion/, /^red-temple/];

// ------------------------------------------------------------------ trees

/** A round-headed tree for the distance, at half the triangles of the kit's. */
function tree(b: Builder, h: number, at: [number, number, number], color: number, k = 0): void {
  b.cyl(h * 0.04, h * 0.5, P.bark, { at, segs: 4, ...flat });
  const w = h * (0.3 + (k % 5) * 0.018);
  b.lathe([[w * 0.35, 0], [w, h * 0.2], [w * 0.92, h * 0.42], [w * 0.45, h * 0.62], [0.01, h * 0.66]], color, { at: [at[0], at[1] + h * 0.34, at[2]], segs: 7, rotY: k });
}

const YEARS = [-600, -300, -100, 100, 400, 700, 1040, 1210, 1400, 1560, 1640, 1720, 1806, 1875, 1900, 1949, 1976, 1995, 2012, NOW];
/** The trees of the plain: each stands for as long as its ground is free, and the plain has fewer of them as time goes on. */
function plainTrees(): SiteProp[] {
  const groups = new Map<string, { a: number; z: number; list: [number, number, number, number][] }>();
  const r = rng(77);
  for (let i = 0; i < 1500; i++) {
    const x = -650 + r() * 1340;
    const z = -720 + r() * 1190;
    const [size, kind, luck] = [r(), r(), r()];
    if (sandy(x, z) > 0 || shore(x, z) < 5) continue;
    if (relief(x, z) > 0.1 && relief(x, z) < 2.3) continue;
    const last = luck < 0.42 ? 100 : luck < 0.62 ? 700 : luck < 0.76 ? 1560 : luck < 0.86 ? 1875 : NOW;
    for (const [p, q] of openYears(x, z, 2.2, -600, last)) {
      const a = YEARS.find((y) => y >= p)!;
      const e = [...YEARS].reverse().find((y) => y <= q)!;
      if (e - a < 25 && e !== NOW) continue;
      if (e <= a) continue;
      const key = `${a}/${e}`;
      const g = groups.get(key) ?? { a, z: e, list: [] };
      g.list.push([x, z, size, kind]);
      groups.set(key, g);
    }
  }
  return [...groups.values()].map((g) =>
    prop(`woods-${g.a}-${g.z}`, g.a, g.z, (b) => {
      for (const [x, z, size, kind] of g.list) {
        const y = ground(x, z);
        if (kind < 0.12) datePalm(b, 5 + size * 4, [x, y, z]);
        else if (kind < 0.3) b.tree(1.6 + size * 1.4, { kind: 'bush', at: [x, y, z], color: mix(P.leafDark, P.grassDry, 0.35) });
        else tree(b, 5.5 + size * 5.5, [x, y, z], kind < 0.6 ? mix(P.leafDark, P.leaf, 0.4) : kind < 0.8 ? mix(P.leaf, P.grassDry, 0.3) : P.leaf, Math.floor(size * 90));
      }
    }),
  );
}
const avenue = (id: string, ids: (string | RegExp)[], step: number, off: number, since: number, until: number, h: number, color: number) =>
  prop(`trees-${id}`, since, until, (b) => roadside(ids, step, off, since, until, { m: 0 }).forEach((p, i) => tree(b, h * (0.85 + ((i * 7) % 10) / 33), [p.x, ground(p.x, p.z), p.z], tint(color, ((i * 3) % 5) * 0.012), i)));
const planted: SiteProp[] = [
  ...plainTrees(),
  avenue('mall-young', ['mall', 'civil-road', 'company-road', 'cantonment-road', 'bridge-road-old'], 15, 4.5, 1822, 1875, 5.5, P.leaf),
  avenue('mall', ['mall', 'civil-road', 'company-road', 'cantonment-road'], 15, 4.55, 1875, 1995, 9, mix(P.leafDark, P.leaf, 0.4)),
  avenue('mall-late', ['mall', 'civil-road', 'company-road', 'cantonment-road'], 21, 4.55, 1995, NOW, 9.5, mix(P.leafDark, P.leaf, 0.3)),
  // (the emperors' avenue is described in 1631 and no longer in 1663; the closed one of the 1880s is British planting)
  avenue('imperial', ['imperial-road'], 23, 4.6, 1545, 1663, 8.5, mix(P.leafDark, P.leaf, 0.5)),
  avenue('imperial-new', ['imperial-road'], 25, 4.6, 1840, 1988, 8.5, mix(P.leafDark, P.leaf, 0.4)),
  avenue('station', ['station-road', 'bank-road'], 17, 4.5, 1890, 1960, 7, P.leaf),
];

// ------------------------------------------------------------------ things lying about

type Draw = (b: Builder, at: [number, number, number], a: number, k: number) => void;
const moved = (kind: Mover): Draw => (b, at, a, k) => {
  const L = new Layers();
  mover(L, kind, at, a, k);
  L.add(b);
};
const thing: Record<string, [number, Draw]> = {
  cow: [1.6, (b, at, a, k) => cow(b, at, a, { lying: k % 3 === 0 })],
  buffalo: [1.7, (b, at, a, k) => buffalo(b, at, a, k % 2 === 0)],
  cart: [2.4, (b, at, a) => bullockCart(b, at, a, { team: false })],
  team: [3.2, moved('bullocks')],
  bed: [1.4, (b, at, a) => charpoy(b, at, a)],
  stack: [2.2, (b, at, _a, k) => stack(b, at, 1.5 + (k % 3) * 0.2, 2.4, mix(P.thatch, P.grassDry, 0.3))],
  cakes: [2, (b, at, a) => b.group({ at, rotY: a }, () => bitaura(b, mirror(b), 0, 0, 2.6))],
  heap: [1.6, (b, at, a, k) => b.blob(1.1, mix(P.earth, P.gravel, (k % 3) * 0.2), { at: [at[0], at[1] + 0.05, at[2]], stretch: [1.3, 0.5, 1], rotY: a, detail: 1 })],
  bricks: [1.4, (b, at, a) => b.box(2, 0.9, 1, P.rajBrick, { at, rotY: a })],
  pots: [1.2, (b, at) => { for (const [x, z, r] of [[0, 0, 0.32], [0.6, 0.2, 0.26], [-0.4, 0.5, 0.28], [0.2, -0.6, 0.24]]) b.blob(r, P.terracotta, { at: [at[0] + x, at[1] + r * 0.8, at[2] + z], ...flat }); }],
  neem: [2.6, (b, at, _a, k) => neem(b, 6.5 + (k % 4) * 0.8, at, { detail: 0, seed: k })],
  tree: [2.2, (b, at, _a, k) => tree(b, 5 + (k % 5) * 0.7, at, mix(P.leaf, P.leafDark, (k % 4) * 0.2), k)],
  scrub: [1.2, (b, at, _a, k) => { b.tree(1.3 + (k % 4) * 0.35, { kind: 'bush', at, color: mix(P.leafDark, P.grassDry, 0.4) }); }],
  sherds: [1.8, (b, at, a, k) => { const r = rng(k + 3); for (let i = 0; i < 6; i++) b.box(0.25 + r() * 0.3, 0.12, 0.2 + r() * 0.25, i % 2 ? P.terracotta : P.rajBrick, { at: [at[0] + (r() - 0.5) * 3, at[1], at[2] + (r() - 0.5) * 3], rotY: a + i, ...flat }); }],
  stub: [2.2, (b, at, a, k) => { b.box(3 + (k % 3), 0.5 + (k % 2) * 0.35, 0.5, mix(P.rajBrick, P.earth, 0.55), { at, rotY: a }); }],
  pump: [1.4, (b, at, a) => handPump(b, at, a)],
  well: [2.2, (b, at) => { b.cyl(1.25, 0.8, P.lakhauri, { at, segs: 12 }); b.cyl(0.9, 0.06, P.windowDark, { at: [at[0], at[1] + 0.78, at[2]], segs: 12, ...flat }); for (const s of [-1, 1]) b.box(0.16, 2, 0.16, P.oak, { at: [at[0] + s * 1.1, at[1], at[2]], ...flat }); b.box(2.5, 0.14, 0.14, P.oak, { at: [at[0], at[1] + 2, at[2]], ...flat }); }],
  rickshaw: [1.4, moved('rickshaw')],
  auto: [1.5, moved('auto')],
  car: [2.3, (b, at, a, k) => moved(k % 5 ? 'hatch' : 'ambassador')(b, at, a, k)],
  bike: [1.2, moved('motorbike')],
  rubbish: [1.8, (b, at, a, k) => { b.blob(1, P.dungFloor, { at, stretch: [1.4, 0.3, 1.1], rotY: a, ...flat }); const r = rng(k); for (let i = 0; i < 6; i++) b.box(0.3, 0.12, 0.22, [P.white, P.tarpBlue, P.hoardingYellow, P.sindoor][i % 4], { at: [at[0] + (r() - 0.5) * 2, at[1] + 0.18, at[2] + (r() - 0.5) * 1.6], rotY: r() * 6, ...flat }); }],
  shed: [3, (b, at, a, k) => b.group({ at, rotY: a }, () => { b.box(3.6, 2.2, 2.8, k % 2 ? P.rajBrick : P.mudWall); b.box(4.1, 0.12, 3.3, k % 2 ? P.steel : P.thatch, { at: [0, 2.2, 0], ...flat }); b.box(0.9, 1.7, 0.08, P.oakDark, { at: [0.4, 0, 1.42], ...flat }); })],
  hutch: [3, (b, at, a) => b.group({ at, rotY: a }, () => { b.box(3.6, 2.1, 2.8, P.mudWall); b.box(4.1, 0.2, 3.3, P.thatch, { at: [0, 2.1, 0], ...flat }); b.box(0.9, 1.7, 0.08, P.oakDark, { at: [0.4, 0, 1.42], ...flat }); })],
  tarp: [2.4, (b, at, a, k) => b.group({ at, rotY: a }, () => { for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) b.box(0.08, 1.9 + z * 0.2, 0.08, P.bamboo, { at: [x, 0, z], ...flat }); b.box(3.2, 0.06, 2.5, k % 2 ? P.tarpBlue : P.hoardingYellow, { at: [0, 2, 0], rotX: -0.18, ...flat } as never); b.box(2.6, 0.7, 0.8, P.pine, { at: [0, 0, 0.4], ...flat }); })],
  tractor: [2.6, (b, at, a, k) => tractor(b, at, a, k % 2 ? P.sindoor : P.distemperBlue)],
};
/** Strews things over a rectangle, on ground that is free for all of these years. */
function strew(id: string, from: number, to: number, seed: number, rects: [number, number, number, number, number][], kinds: string[]): SiteProp {
  return prop(`yard-${id}`, from, to, (b) => {
    const r = rng(seed);
    const put: [number, number, number][] = [];
    for (const [x0, x1, z0, z1, n] of rects) {
      for (let i = 0, k = 0; i < n * 14 && k < n; i++) {
        const [x, z, a] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), r() * Math.PI * 2];
        const [m, draw] = thing[kinds[k % kinds.length]];
        if (!free(x, z, m, from, to) || shore(x, z) < 8 || put.some(([p, q, s]) => Math.hypot(p - x, q - z) < s + m + 0.3)) continue;
        if (Math.abs(ground(x + m, z) - ground(x - m, z)) + Math.abs(ground(x, z + m) - ground(x, z - m)) > 0.45) continue;
        put.push([x, z, m]);
        draw(b, [x, ground(x, z), z], a, Math.floor(r() * 1000));
        k++;
      }
    }
  });
}
const OLD: [number, number, number, number] = [-420, -212, -204, -34];
const NEW: [number, number, number, number] = [-110, 206, -322, -34];
const yards: SiteProp[] = [
  strew('huts', -600, -300, 11, [[-420, -215, -130, -34, 42], [-230, -150, -160, -40, 8]], ['cow', 'scrub', 'heap', 'cow', 'pots', 'tree', 'buffalo', 'stack', 'cow', 'tree']),
  strew('ancient-1', -300, 90, 12, [[...OLD, 40], [-180, -110, -320, -60, 14]], ['cow', 'pots', 'tree', 'cart', 'heap', 'stack', 'tree', 'buffalo', 'hutch']),
  strew('ancient-2', 90, 400, 13, [[...OLD, 44], [-180, -110, -320, -60, 18]], ['cow', 'pots', 'tree', 'cart', 'bricks', 'heap', 'hutch', 'tree', 'well', 'cart']),
  strew('shrunk-1', 400, 1030, 14, [[...OLD, 70], [-180, -110, -320, -60, 10]], ['scrub', 'sherds', 'stub', 'tree', 'scrub', 'heap', 'cow', 'sherds', 'stub', 'scrub']),
  strew('shrunk-2', 1030, 1560, 15, [[...OLD, 80]], ['scrub', 'sherds', 'scrub', 'tree', 'stub', 'scrub', 'heap', 'sherds', 'buffalo']),
  strew('garrison', 1210, 1560, 16, [[-110, 60, -310, -45, 40]], ['cow', 'tree', 'cart', 'bed', 'well', 'stack', 'neem', 'heap', 'buffalo', 'pots', 'hutch']),
  strew('mound-late', 1560, 1949, 17, [[...OLD, 46]], ['scrub', 'sherds', 'tree', 'scrub', 'heap', 'scrub', 'tree', 'cow', 'stub']),
  strew('town-1', 1560, 1760, 18, [[...NEW, 72]], ['cow', 'tree', 'cart', 'bed', 'neem', 'stack', 'bricks', 'buffalo', 'pots', 'well', 'tree', 'heap']),
  strew('town-2', 1760, 1875, 19, [[...NEW, 62]], ['cow', 'tree', 'cart', 'bed', 'neem', 'bricks', 'buffalo', 'pots', 'well', 'tree', 'heap']),
  strew('town-3', 1875, 1949, 20, [[...NEW, 55], [-150, 50, -416, -340, 16]], ['cow', 'tree', 'cart', 'bed', 'neem', 'pump', 'bricks', 'buffalo', 'tree', 'well', 'shed']),
  strew('town-4', 1949, 1991, 21, [[...NEW, 55], [-355, 50, -466, -340, 40], [60, 205, -436, -340, 10]], ['cow', 'tree', 'pump', 'bed', 'rickshaw', 'neem', 'bricks', 'buffalo', 'tree', 'shed', 'heap']),
  strew('town-5', 1991, NOW, 22, [[...NEW, 50], [-355, 50, -466, -340, 34], [60, 205, -436, -340, 12], [-112, 50, -574, -490, 20]], ['car', 'tree', 'rubbish', 'cow', 'auto', 'tarp', 'tree', 'bricks', 'bike', 'tree', 'shed', 'car', 'rubbish', 'bike', 'neem']),
  strew('mound-now', 1949, NOW, 23, [[...OLD, 40]], ['scrub', 'sherds', 'tree', 'scrub', 'heap', 'scrub', 'tree', 'rubbish', 'stub']),
  strew('civil', 1822, 1947, 24, [[220, 246, -320, -40, 10], [256, 600, -100, -30, 10], [324, 380, -285, -210, 6], [446, 505, -322, -210, 18]], ['tree', 'neem', 'tree', 'cow', 'tree', 'cart']),
  strew('civil-now', 1964, NOW, 25, [[220, 246, -320, -40, 12], [446, 640, -322, -210, 26], [384, 640, -480, -410, 16]], ['tree', 'tree', 'neem', 'car', 'tree', 'scrub', 'shed']),
  strew('villages', 700, 1949, 26, [[-240, -120, 130, 220, 12], [50, 145, 130, 215, 12], [-500, -230, -716, -668, 16], [-110, 170, -716, -668, 14], [-560, -480, -215, -100, 10], [410, 510, 130, 215, 10], [-420, -330, 160, 215, 8]], ['tree', 'cart', 'stack', 'cakes', 'buffalo', 'neem', 'cow', 'well']),
  strew('villages-now', 1949, NOW, 27, [[-240, -120, 130, 220, 12], [50, 145, 130, 215, 12], [-500, -230, -716, -668, 16], [100, 170, -716, -668, 8], [-560, -480, -215, -100, 10], [410, 510, 130, 215, 10], [-420, -330, 160, 215, 8]], ['tree', 'tractor', 'stack', 'cakes', 'buffalo', 'neem', 'cow', 'pump']),
  strew('groves-1', 100, 1210, 31, [[-110, 206, -320, -40, 60], [215, 640, -320, -40, 60]], ['tree', 'scrub', 'tree']),
  strew('groves-2', 1210, 1560, 32, [[66, 206, -320, -40, 40], [215, 640, -320, -40, 40]], ['tree', 'scrub', 'neem', 'tree']),
  strew('estate', 1970, NOW, 28, [[390, 650, -620, -512, 18], [384, 650, -500, -486, 8]], ['heap', 'shed', 'tree', 'bricks', 'scrub', 'car']),
];

// ------------------------------------------------------------------ big trees, wells and towers

const landmarks: SiteProp[] = [
  prop('banyan-old-town', -450, 1100, (b) => banyan(b, 11, [-318, ground(-318, -64), -64], { seed: 3 })),
  prop('banyan-road', -200, 1995, (b) => banyan(b, 13, [-90, 0, -350], { seed: 5, platform: 'round' })),
  prop('banyan-ghat', 1640, undefined, (b) => banyan(b, 11, [-86.5, 0, -39], { seed: 8, platform: 'square' })),
  prop('banyan-civil', 1830, undefined, (b) => banyan(b, 13, [232, 0, -262], { seed: 12 })),
  prop('banyan-village', 900, undefined, (b) => banyan(b, 12, [-245, ground(-245, 152), 152], { seed: 21, platform: 'round' })),
  prop('kos-minar-west', 1575, undefined, (b) => kosMinar(b, [-640, 0, -342])),
  prop('kos-minar-east', 1575, undefined, (b) => kosMinar(b, [226, 0, -342.5])),
  ...[[-566, -140, 90], [-240, 205, 160], [330, 150, 1300], [540, -420, 1330], [-560, 140, 1350], [-330, -540, 1320]].flatMap(([x, z, since], i) => [
    prop(`well-bullock-${i}`, since, 1966, (b) => {
      if (free(x + 4, z + 4, 9, since, 1966)) b.group({ at: [x, ground(x, z), z] }, () => bullockWell(b, { ...mirror(b), s: 1 }, i % 2 === 0));
    }),
  ]),
];

// ------------------------------------------------------------------ the river

const boats = (id: string, from: number, to: number, list: [number, number, number][], big: [number, number, number][] = [], o: { awning?: boolean; paint?: boolean } = {}) =>
  prop(`boats-${id}`, from, to, (b) => {
    list.forEach(([x, z, a], i) => boat(b, 6.5 + (i % 3) * 0.8, [x, WATER + (o.paint && from > 1950 ? 0.18 : 0.02), z], a, o.paint ? [P.distemperBlue, P.saffron, P.distemperGreen][i % 3] : P.oakDark, o.awning && i % 2 === 0 ? { awning: [P.saffron, P.cream, P.sindoor][i % 3] } : {}));
    for (const [x, z, a] of big) bigBoat(b, [x, WATER, z], a, { L: 13, W: 3.4, H: 1.3, color: P.oak, mast: true } as never);
  });
const river: SiteProp[] = [
  boats('early', -580, 140, [[-292, -14, 0.2], [-326, -6, 2.8], [-240, 8, 0.4], [-380, -10, 0.1]]),
  boats('landing', 140, 1200, [[-285, -16, 0.1], [-330, -8, 2.9], [-240, 2, 0.4], [-372, -13, 0.1], [-200, 9, 0.5], [-420, -4, 0.2]]),
  boats('garrison', 1200, 1570, [[-285, -16, 0.1], [-330, -8, 2.9], [-80, -16, 0.1], [-120, -10, 0.2]]),
  boats('bridge', 1570, 1884, [[-64, -15, 0.1], [-84, -13, 0.3], [-16, -6, 0.3], [52, -14, 0.1], [70, -12, -0.2], [100, -14, 0], [150, -8, 0.4], [-150, -6, 0.2]], [], { awning: true }),
  boats('late', 1884, 1993, [[-64, -15, 0.1], [-84, -13, 0.3], [-16, -5, 0.3], [52, -14, 0.1], [84, -14, -0.1], [112, -13, 0]], [], { awning: true, paint: true }),
  boats('now', 1993, NOW, [[-64, -15, 0.1], [-84, -14, 0.3], [-8, -7, 0.3], [2, -9, 0.1], [52, -15, 0.1], [60, -13, -0.1], [84, -15, -0.1], [92, -13, 0.1], [112, -14, 0], [-36, -8, 0.2]], [], { awning: true, paint: true }),
  prop('burning-ground', 1000, undefined, (b) => {
    // platforms, one pyre alight and one laid, and the stacked wood
    for (const [x, z] of [[120, 38], [129, 39], [138, 37.5]]) b.box(4.6, 0.7, 3, P.lakhauri, { at: [x, ground(x, z), z] });
    for (const x of [120, 129]) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) i % 2 ? b.log(0.1, 2.4, P.oak, { at: [x, 0.8 + i * 0.2, 37.6 + k * 0.5], axis: 'x', segs: 4, ...flat }) : b.log(0.1, 1.6, P.oakDark, { at: [x - 0.9 + k * 0.6, 0.8 + i * 0.2, 38.3], axis: 'z', segs: 4, ...flat });
    b.cone(0.6, 1.4, P.saffron, { at: [120, 1.4, 38.2], segs: 5, glow: true });
    b.light([120, 0.1, 40], 9, 0xffa050);
    for (const [x, z, w] of [[112, 46, 5], [146, 47, 6]]) for (let i = 0; i < 3; i++) b.box(w - i * 0.8, 0.5, 1.6, i % 2 ? P.oak : P.oakDark, { at: [x, ground(x, z) + i * 0.5, z] });
    for (const [x, z] of [[124, 44], [126, 45], [127.4, 44.2], [116, 41]]) person(b, [x, ground(x, z), z], 2.6, { cloth: P.white, top: P.white });
  }),
  prop('washing-stones', 300, undefined, (b) => {
    for (let i = 0; i < 9; i++) b.box(1.3, 0.55, 0.8, P.ghatStone, { at: [54 + i * 4.4, -0.1, 27.6 + (i % 2) * 0.7], rotY: 0.2 * (i % 3) });
    for (const [x, z, c] of [[56, 36, P.white], [68, 38, P.saffron], [80, 36, P.sindoor], [62, 43, P.distemperBlue], [75, 43.5, P.white], [88, 41, P.white]] as [number, number, number][]) {
      for (const s of [-1, 1]) b.box(0.08, 1.8, 0.08, P.bamboo, { at: [x + s * 4.5, ground(x, z), z], ...flat });
      for (let k = 0; k < 4; k++) b.box(1.7, 1.1, 0.04, k % 2 ? c : tint(P.white, -0.04), { at: [x - 3.2 + k * 2.1, ground(x, z) + 0.65, z], ...flat });
    }
    for (const x of [58, 71, 84]) person(b, [x, -0.05, 29.2], Math.PI, { cloth: P.white });
  }),
  prop('buffalo-river', 700, 1995, (b) => [[-200, 26, 0.4], [-196, 28.6, 1.2], [-205, 29.4, 2.2], [-190, 31.5, 0.2], [300, 28.5, 1], [306, 30.5, 2]].forEach(([x, z, a], i) => buffalo(b, [x, ground(x, z), z], a, i % 2 === 0))),
];

// ------------------------------------------------------------------ the streets

/** A concrete pole with one crossarm and, on some, the grey box that feeds the row: a tenth of the kit's. */
function pole(b: Builder, at: [number, number, number], a: number, box: boolean): void {
  b.cyl(0.15, 7.2, P.concrete, { at, rTop: 0.09, segs: 4, ...flat });
  b.box(1.5, 0.1, 0.1, P.steel, { at: [at[0], at[1] + 6.6, at[2]], rotY: a, ...flat });
  if (box) b.box(0.7, 0.9, 0.5, P.cladGrey, { at: [at[0], at[1] + 4.6, at[2]], rotY: a, ...flat });
}
const at0 = (p: { x: number; z: number }): [number, number, number] => [p.x, ground(p.x, p.z), p.z];
const facing = (p: { a: number; side: number }) => p.a + (p.side > 0 ? 0 : Math.PI);
/** Things moving or standing along streets: every `step` metres or so, one of a list, at `off` metres from the middle. */
const busy = (L: Layers, ids: (string | RegExp)[], step: number, off: number, from: number, to: number, seed: number, kinds: Mover[]) =>
  roadside(ids, step, off, from, to, { shake: 0.8, seed, m: 1.6 }).forEach((p, i) => mover(L, kinds[(i * 7 + seed) % kinds.length], at0(p), facing(p), i * 5 + seed));
const moving = (id: string, since: number, until: number | undefined, fill: (L: Layers) => void): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    fill(L);
    L.add(b);
  });
const STATION_ROAD = ['station-road', 'station-road-late'];
const streets: SiteProp[] = [
  moving('carts-ancient', -300, 420, (L) => busy(L, ['imperial-road', 'old-street'], 52, 1.5, -300, 420, 3, ['bullocks', 'walker', 'camel', 'bullocks', 'walker', 'herd'])),
  moving('carts-middle', 420, 1560, (L) => busy(L, ['imperial-road'], 110, 1.5, 420, 1560, 4, ['bullocks', 'camel', 'walker', 'camel', 'herd'])),
  moving('carts-mughal', 1575, 1858, (L) => {
    busy(L, ['imperial-road', 'bazaar-street'], 40, 1.8, 1575, 1843, 5, ['bullocks', 'camel', 'walker', 'bullocks', 'walker', 'camel', 'herd']);
    busy(L, TOWN_LANES, 34, 1.3, 1640, 1806, 6, ['walker', 'bullocks', 'walker', 'walker']);
  }),
  moving('carts-company', 1858, 1949, (L) => {
    busy(L, ['imperial-road', 'bazaar-street', 'station-road', 'mall'], 44, 2, 1885, 1949, 7, ['bullocks', 'tonga', 'walker', 'tonga', 'walker', 'bullocks', 'camelcart']);
    busy(L, TOWN_LANES, 32, 1.4, 1875, 1949, 8, ['walker', 'walker', 'bullocks', 'walker']);
  }),
  moving('carts-first-cars', 1912, 1949, (L) => busy(L, ['mall', 'civil-road', 'imperial-road'], 190, 2, 1912, 1949, 2, ['model-t', 'cyclist'])),
  moving('carts-rickshaws', 1949, 1988, (L) => {
    busy(L, ['bazaar-street', 'station-road', 'mall', 'civil-road'], 32, 2.2, 1964, 1988, 9, ['rickshaw', 'cyclist', 'ambassador', 'rickshaw', 'tonga', 'walker', 'motorbike']);
    busy(L, TOWN_LANES, 30, 1.4, 1949, 1988, 10, ['walker', 'cyclist', 'rickshaw', 'walker']);
    busy(L, ['imperial-road', 'estate-road', 'bridge-road'], 64, 1.9, 1964, 1988, 11, ['lorry', 'cyclist', 'bullocks', 'rickshaw', 'bus', 'ambassador', 'tonga', 'trolley']);
  }),
  moving('carts-rickshaws-late', 1988, 2003, (L) => {
    busy(L, ['bazaar-street', 'mall', 'civil-road'], 30, 2.2, 1988, 2003, 9, ['rickshaw', 'motorbike', 'hatch', 'rickshaw', 'auto', 'walker', 'cyclist', 'ambassador']);
    busy(L, TOWN_LANES, 30, 1.4, 1988, 2003, 10, ['walker', 'motorbike', 'rickshaw', 'walker', 'cyclist']);
    busy(L, ['national-highway', 'bridge-road'], 46, 2.1, 1989, 2003, 12, ['lorry', 'hatch', 'trolley', 'auto', 'bus', 'motorbike', 'ambassador', 'rickshaw']);
  }),
  moving('cars-now', 2003, undefined, (L) => {
    busy(L, ['bazaar-street', 'mall', 'bridge-road', 'civil-road', ...STATION_ROAD, 'sarai-lane-south', 'estate-road-late', 'estate-road-south'], 29, 2.2, 2016, NOW, 13, ['auto', 'motorbike', 'hatch', 'rickshaw', 'auto', 'walker', 'motorbike', 'suv']);
    busy(L, TOWN_LANES, 33, 1.4, 2003, NOW, 14, ['motorbike', 'walker', 'auto', 'walker', 'rickshaw', 'motorbike']);
    busy(L, ['national-highway'], 42, 2.2, 2003, NOW, 15, ['hatch', 'auto', 'lorry', 'motorbike', 'suv', 'bus', 'auto', 'trolley', 'hatch', 'motorbike']);
  }),
  prop('poles-telegraph', 1856, 1932, (b) => roadside(['imperial-road'], 48, 5, 1856, 1932, { sides: [1], m: 0 }).forEach((p) => {
    b.cyl(0.09, 6, P.oakDark, { at: at0(p), segs: 5, ...flat });
    b.box(0.1, 0.1, 1.3, P.oakDark, { at: [p.x, 5.4, p.z], ...flat });
  })),
  prop('poles-electric', 1932, undefined, (b) => {
    for (const group of [['bazaar-street'], ['fort-lane'], ['old-mosque-lane'], ['madrasa-lane'], ['lane-1'], ['lane-2'], ['lane-3'], ['lane-4'], ['lane-5'], ['mall'], ['station-road'], ['bank-road']]) {
      const pts = roadside(group, 32, group[0] === 'bazaar-street' || /mall|road/.test(group[0]) ? 4.75 : 3.9, 1932, NOW, { sides: [-1], m: 0 });
      pts.forEach((p, i) => {
        pole(b, at0(p), p.a, i % 4 === 1);
        const q = pts[i + 1];
        if (q && Math.hypot(q.x - p.x, q.z - p.z) < 70) for (const y of [6.1, 6.6]) wire(b, [p.x, y, p.z], [q.x, y, q.z], 0.7);
      });
    }
  }),
  prop('poles-tangle', 1991, undefined, (b) => {
    // service wires slung across the lanes, and the boxes they come from
    const r = rng(3);
    for (const p of roadside(TOWN_LANES, 21, 3.9, 1991, NOW, { sides: [-1], m: 0 })) {
      const [nx, nz] = [Math.cos(p.a) * 8, -Math.sin(p.a) * 8];
      for (let i = 0; i < 3; i++) wire(b, [p.x, 5.4 + r() * 1.1, p.z], [p.x + nx, 4.6 + r() * 1.6, p.z + nz + (r() - 0.5) * 7], 0.5, 0.045);
    }
  }),
  prop('poles-tubewell', 1966, undefined, (b) => {
    const row = (pts: readonly (readonly [number, number])[], off: number, x0: number, x1: number) => {
      for (let x = x0, k = 0; x < x1; x += 52, k++) {
        const z = abreast(pts, x) + off;
        if (free(x, z, 0.5, 1966, NOW)) pole(b, [x, ground(x, z), z], Math.PI / 2, k % 3 === 0);
      }
    };
    row([[-560, Z.canalLane], [360, Z.canalLane], [470, -742], [620, -790]], 3, -480, 600);
    row([[-460, Z.south], [540, Z.south]], -3, -430, 190);
  }),
  prop('hoardings-early', 1964, 1999, (b) => [-90, 60, 330, 410].forEach((x, i) => hoarding(b, x, Z.highway + (i % 2 ? 9.4 : -9.4), i % 2 ? Math.PI : 0, i, 4))),
  prop('hoardings', 1999, undefined, (b) => {
    for (const [i, x] of [-480, -380, -92, 6, 48, 206, 240, 384, 476, 540, 625].entries()) if (free(x, Z.highway - 9.6, 0.4, 1999, NOW)) hoarding(b, x, Z.highway - 9.6, 0, i, 6);
  }),
  // (bought by the drivers' glances: along the by-pass from the four lanes on, along the expressway outside its fence)
  prop('hoardings-bypass', 2003, undefined, (b) => {
    for (const [i, x] of [-500, -250, -40, 130, 300, 470, 560].entries()) {
      const z = abreast(BYPASS, x) + (i % 2 ? 31 : -31);
      if (free(x, z, 1.5, 2003, NOW)) hoarding(b, x, z, i % 2 ? Math.PI : 0, i + 1, 8);
    }
  }),
  prop('hoardings-express', 2014, undefined, (b) => {
    for (const [i, x] of [-760, -330, -250, -60, 110, 300, 450, 540].entries()) {
      const z = abreast(x < TOLL ? EXPRESS_WEST : EXPRESS_EAST, x) + (i % 2 ? 31 : -31);
      if (free(x, z, 1.5, 2014, NOW)) hoarding(b, x, z, i % 2 ? Math.PI : 0, i + 3, 8);
    }
  }),
  // the bazaar laid with flags of stone: after the municipality of 1866 and before 1883, when it is described so
  prop('paving-bazaar', 1875, 1958, (b) => {
    const L = new Layers();
    const r = rng(41);
    // (one worn floor, and on it the flags that differ: nearly one stone in tone, so that it does not look tiled)
    const worn = mix(mix(P.sandstoneRed, P.sandstone, 0.5), P.granite, 0.45);
    const TONES = [tint(worn, 0.03), tint(worn, -0.03), mix(worn, P.sandstoneRed, 0.14), mix(worn, P.limewashOld, 0.16)];
    const flag = (c: number, x0: number, x1: number, y: number, z0: number, z1: number) => L.of(c).quad([X.bazaar + x0, y, z0], [X.bazaar + x1, y, z0], [X.bazaar + x1, y, z1], [X.bazaar + x0, y, z1]);
    const end = Z.highway + 6;
    flag(worn, -3.65, 3.65, 0.086, -31, end);
    for (let z = -31; z - 1.5 > end; z -= 1.5) for (let n = 0; n < 2; n++) {
      const [w, x] = [1.1 + r() * 1.3, -3.6 + n * 3.6 + r() * 1.2];
      flag(TONES[Math.floor(r() * 4)], x, Math.min(3.65, x + w), 0.092, z, z - 1.44);
    }
    L.add(b);
  }),
];
function hoarding(b: Builder, x: number, z: number, rotY: number, k: number, w: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    for (const s of [-1, 1]) b.box(0.2, 7, 0.2, P.steel, { at: [s * w * 0.36, 0, -0.15], ...flat });
    b.box(w, w * 0.55, 0.16, [P.hoardingYellow, P.hoardingRed, P.white, P.distemperBlue][k % 4], { at: [0, 3.6, 0], ...flat });
    b.box(w * 0.7, w * 0.12, 0.05, [P.hoardingRed, P.white, P.hoardingRed, P.hoardingYellow][k % 4], { at: [0, 3.6 + w * 0.34, 0.1], ...flat });
    b.box(w * 0.5, w * 0.07, 0.05, [P.black, P.white, P.distemperBlue, P.white][k % 4], { at: [-w * 0.08, 3.6 + w * 0.16, 0.1], ...flat });
  });
}
void umbrella;
export const sceneryProps: SiteProp[] = [...planted, ...landmarks, ...yards, ...river, ...streets, ...moundProps, ...qasbaProps, ...trafficProps, ...sandProps, ...lampProps];
export { X };
export type { P2 };
