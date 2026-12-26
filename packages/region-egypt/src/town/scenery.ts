import { P, buffalo, camel, car, donkey, mix, nileBoat, saqiya, shaduf, sphinx, sycamoreFig, tint, tukTuk, waterJars, type Builder, type NileBoatKind, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { MOUND, QIBLA, RIVER_HALF, SPUR, TOP, WATER, X, Z, cliffFoot, ground, mound, riverZ } from './plan';
import { free, freeIn, near, reserve, rng, soft } from './taken';
import { Layers, awning, bricks, cart, dungCakes, frame, goat, jars, kiosk, lorry, microbus, oven, pen, reedPen, rubbish, straw, threshing } from './small';

/*
 * What stands about in each age: trees along the bank, the canal and the roads; the open ground between the
 * houses (ovens, straw and dung fuel, pens, jars, donkeys, later bricks and cars); threshing floors and rubbish
 * mounds at the edge of the town; boats; water lifted from the river by pole, by ox and by engine; the
 * temple's sphinxes; graves on the desert edge; traffic.
 *
 * Everything asks taken.ts for free ground over the whole of its years, so it moves aside for whatever is
 * built. Props draw their chances from their place in the list in site.ts: add new ones at the end.
 */
const END = 2026;
type P2 = [number, number];
const flat = { jitter: false } as const;
const prop = (id: string, since: number, until: number, build: SiteProp['build']): SiteProp => {
  const p: SiteProp = { id, build };
  if (since > -3500) p.since = since;
  if (until < END) p.until = until;
  return p;
};

// ------------------------------------------------------------------ trees

type Tree = 'palm' | 'acacia' | 'round' | 'bush' | 'fig';
const plant = (b: Builder, kind: Tree, x: number, z: number, h: number) => {
  const at: [number, number, number] = [x, ground(x, z) - 0.1, z];
  if (kind === 'fig') sycamoreFig(b, h, at, { seed: Math.round(x + z) });
  else b.tree(h, { kind, at, ...(kind === 'bush' ? { color: mix(P.papyrusGreen, P.desertGravel, 0.35) } : {}) });
};
/** Groves: [x, z, how many, spread along x, spread along z, kind]. */
const GROVES: [number, number, number, number, number, Tree][] = [
  // the south bank
  [-250, -276, 9, 26, 9, 'palm'], [-172, -274, 6, 14, 9, 'palm'], [-82, -272, 6, 10, 10, 'palm'], [-34, -272, 7, 13, 9, 'palm'], [170, -274, 9, 24, 9, 'palm'], [225, -274, 6, 18, 9, 'palm'], [292, -276, 7, 18, 8, 'palm'], [400, -276, 9, 26, 8, 'palm'], [530, -276, 8, 26, 8, 'palm'], [-560, -278, 9, 30, 8, 'palm'], [-420, -278, 5, 14, 8, 'palm'],
  // the far bank and its village
  [-160, -442, 9, 26, 10, 'palm'], [-60, -500, 7, 22, 24, 'palm'], [-150, -520, 7, 16, 18, 'palm'], [30, -422, 7, 40, 5, 'palm'], [180, -424, 8, 40, 5, 'palm'], [340, -424, 8, 44, 5, 'palm'], [-330, -424, 7, 40, 5, 'palm'], [140, -520, 6, 40, 14, 'acacia'], [-300, -520, 6, 50, 14, 'acacia'],
  // the edge of the desert
  [-380, 146, 7, 60, 5, 'bush'], [-60, 151, 7, 80, 4, 'bush'], [130, 151, 7, 70, 4, 'bush'], [380, 151, 8, 80, 5, 'bush'], [-250, 133, 5, 40, 6, 'acacia'], [330, 133, 5, 50, 6, 'acacia'], [-540, 120, 6, 40, 12, 'palm'],
  // under the mound, north and east
  [-20, -146, 6, 16, 6, 'palm'], [-130, -132, 6, 18, 9, 'palm'], [230, -130, 6, 14, 22, 'palm'], [-188, -120, 5, 10, 24, 'palm'], [-186, 60, 5, 6, 26, 'palm'], [222, 30, 5, 8, 40, 'palm'], [20, 112, 7, 60, 7, 'palm'], [150, 112, 6, 40, 7, 'palm'], [-90, 112, 6, 40, 7, 'palm'],
];
const TREE_AGES: [number, number, number][] = [[-3500, -1550, 0.6], [-1550, 100, 0.75], [100, 1100, 0.8], [1100, 1700, 0.8], [1700, 1890, 1], [1890, 1964, 1], [1964, 1990, 0.9], [1990, END, 0.9]];
const groves = TREE_AGES.map(([a, c, share], n) => {
  const r = rng(300);
  const open = freeIn(a, c);
  const trees: [Tree, number, number, number][] = [];
  const add = (kind: Tree, x: number, z: number, h: number) => {
    trees.push([kind, x, z, h]);
    soft(x, z, 0.8, a, c);
  };
  for (const [x, z, count, w, d, kind] of GROVES)
    for (let i = 0; i < count; i++) {
      const [px, pz, h, k] = [x + (r() * 2 - 1) * w, z + (r() * 2 - 1) * d, 0.75 + r() * 0.5, r()];
      // (the same places in every age: a grove thins or thickens, it does not jump)
      if (k > share || !open(px, pz, 2) || Math.abs(pz - riverZ(px)) < RIVER_HALF + 3) continue;
      add(kind, px, pz, (kind === 'palm' ? 11 : kind === 'acacia' ? 7.5 : 3) * h);
    }
  // along the canal: acacias and tamarisks, in later times broad-leaved trees too
  for (let x = -640; x < 620; x += 23) {
    const [px, k, h] = [x + r() * 12, r(), 0.8 + r() * 0.5];
    if (a < -2900 || k > 0.62) continue;
    const pz = Z.canal + 8.6;
    if (open(px, pz, 1.6)) add(k < 0.25 ? 'acacia' : k < 0.42 ? 'bush' : k < 0.52 && n > 4 ? 'round' : 'palm', px, pz, (k < 0.25 ? 7 : k < 0.42 ? 3 : 10) * h);
  }
  return prop(`trees-grove-${a}`, a, c, (b) => trees.forEach(([kind, x, z, h]) => plant(b, kind, x, z, h)));
});
/** Trees set out by the state along its new streets. */
const streetTrees = (a: number, c: number): SiteProp =>
  prop(`trees-street-${a}`, a, c, (b) => {
    const r = rng(77);
    const open = freeIn(a, c);
    const line = (x0: number, z0: number, x1: number, z1: number, step: number, off: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      const [ux, uz] = [(x1 - x0) / L, (z1 - z0) / L];
      for (let t = step / 2; t < L; t += step)
        for (const s of [-1, 1]) {
          const [x, z, h] = [x0 + ux * t - uz * off * s, z0 + uz * t + ux * off * s, 5 + r() * 2.5];
          if (!open(x, z, 0.7)) continue;
          b.tree(h, { kind: 'round', at: [x, ground(x, z), z], color: mix(P.leafDark, P.leaf, 0.3) });
        }
    };
    line(X.avenue, -248, X.avenue, 92, 21, 7.2);
    if (a >= 1890) {
      line(-90, Z.corniche, 450, Z.corniche, 24, 7.2);
      line(X.second, -160, X.second, 92, 24, 7.2);
      line(80, Z.railStreet, 450, Z.railStreet, 26, 7.4);
    }
  });

// ------------------------------------------------------------------ yards

interface Age {
  since: number;
  until: number;
  /** 0 mud town, 1 town of cars. */
  late: boolean;
  camels: boolean;
}
const AGES: Age[] = [
  { since: -3500, until: -2900, late: false, camels: false },
  { since: -2900, until: -2050, late: false, camels: false },
  { since: -2050, until: -1400, late: false, camels: false },
  { since: -1400, until: -600, late: false, camels: false },
  { since: -600, until: 100, late: false, camels: false },
  { since: 100, until: 640, late: false, camels: true },
  { since: 640, until: 1090, late: false, camels: true },
  { since: 1090, until: 1440, late: false, camels: true },
  { since: 1440, until: 1690, late: false, camels: true },
  { since: 1690, until: 1840, late: false, camels: true },
  { since: 1840, until: 1930, late: false, camels: true },
  { since: 1930, until: 1955, late: true, camels: true },
  { since: 1955, until: 1975, late: true, camels: false },
  { since: 1975, until: 2000, late: true, camels: false },
  { since: 2000, until: END, late: true, camels: false },
];
const HIDE = [mix(P.nileMud, P.linenSail, 0.55), mix(P.nileMud, P.oakDark, 0.4), P.linenSail];
const EARTH = [mix(P.mudBrickPale, P.nileMud, 0.35), mix(P.mudBrickEgypt, P.desertGravel, 0.4)];

const yards = (g: Age): SiteProp =>
  prop(`yards-${g.since}`, g.since, g.until, (b) => {
    const L = new Layers();
    const r = rng(1200 + (g.since + 3500) * 3);
    const open = freeIn(g.since, g.until);
    const taken: [number, number, number][] = [];
    const place = (x: number, z: number, m: number) => {
      if (!open(x, z, m) || taken.some(([u, v, s]) => Math.hypot(u - x, v - z) < s + m)) return false;
      taken.push([x, z, m]);
      return true;
    };
    let beasts = 0;
    const spots: P2[] = [];
    for (const R of [TOP, SPUR]) for (let x = R.x0 + 3; x < R.x1 - 2; x += 6.4) for (let z = R.z0 + (R === SPUR ? 2 : 3); z < (R === SPUR ? TOP.z0 : R.z1 - 2); z += 6.4) spots.push([x + (r() - 0.5) * 4, z + (r() - 0.5) * 4]);
    for (const [x, z] of spots) {
      const [k, rot] = [r(), r() * 6.28];
      if (mound(x, z) < 0.97 || !near(x, z, 16, g.since, g.until)) continue;
      const f = frame(x, MOUND + 0.02, z, rot);
      if (!g.late) {
        if (k < 0.1) place(x, z, 1.2) && oven(L, f);
        else if (k < 0.2) place(x, z, 2) && straw(L, f, 0.8 + r() * 0.4);
        else if (k < 0.3) place(x, z, 1.2) && dungCakes(L, f);
        else if (k < 0.4) place(x, z, 1.4) && jars(L, f, 4 + Math.floor(r() * 5));
        else if (k < 0.5) {
          if (!place(x, z, 3.4)) continue;
          if (g.since < -2900) reedPen(L, f, 5, 4);
          else pen(L, f, 5, 4);
          for (let i = 0; i < 2; i++) goat(L, frame(x + (r() - 0.5) * 2, MOUND, z + (r() - 0.5) * 2, r() * 6), HIDE[Math.floor(r() * 3)]);
        } else if (k < 0.56) place(x, z, 1.8) && awning(L, f, 3, 2.4, P.reedMat);
        else if (k < 0.62) place(x, z, 1.7) && bricks(L, f, P.mudBrickPale);
        else if (k < 0.69) {
          if (!place(x, z, 1.4) || beasts++ > 13) continue;
          donkey(b, [x, MOUND, z], rot, { panniers: r() < 0.5 });
        } else if (k < 0.72 && g.camels) {
          if (!place(x, z, 1.8) || beasts++ > 13) continue;
          camel(b, [x, MOUND, z], rot, { kneeling: r() < 0.6, load: r() < 0.5 });
        } else if (k < 0.78) place(x, z, 3) && plant(b, r() < 0.3 ? 'fig' : 'palm', x, z, 8 + r() * 3);
        else if (k < 0.84) place(x, z, 2.4) && rubbish(L, f, 0.8, EARTH[Math.floor(r() * 2)]);
        else if (k < 0.88) for (let i = 0; i < 3; i++) goat(L, frame(x + (r() - 0.5) * 3, MOUND, z + (r() - 0.5) * 3, r() * 6), HIDE[Math.floor(r() * 3)]);
      } else {
        const red = P.redBrickInfill;
        if (k < 0.12) place(x, z, 1.7) && bricks(L, f, red);
        else if (k < 0.2) place(x, z, 2.2) && rubbish(L, f, 0.75, mix(P.desertSand, P.concreteRaw, 0.4));
        else if (k < 0.3) {
          // (few had a car before the 1950s)
          if ((g.since < 1955 && k > 0.215) || !place(x, z, 2.4)) continue;
          car(b, g.since < 1955 ? 'thirties' : g.since < 1975 ? 'sixties' : 'modern', b.pick([P.white, 0xb7bbb8, 0x3c4a5c, 0x8c2f2a, P.white]), [x, MOUND, z], rot);
        } else if (k < 0.38 && g.since >= 2000) place(x, z, 1.7) && tukTuk(b, [x, MOUND, z], rot);
        else if (k < 0.45) place(x, z, 1.4) && jars(L, f, 5);
        else if (k < 0.52) place(x, z, 1.8) && awning(L, f, 3.2, 2.4, b.pick([P.linenSail, P.hajjBlue, P.reedMat]));
        else if (k < 0.62) place(x, z, 3) && plant(b, r() < 0.7 ? 'palm' : 'round', x, z, 7 + r() * 3);
        else if (k < 0.7) place(x, z, 1.9) && straw(L, f, 0.8);
        else if (k < 0.76) {
          if (!place(x, z, 1.4) || beasts++ > 8) continue;
          donkey(b, [x, MOUND, z], rot, { panniers: true });
        } else if (k < 0.82) for (let i = 0; i < 3; i++) goat(L, frame(x + (r() - 0.5) * 3, MOUND, z + (r() - 0.5) * 3, r() * 6), HIDE[Math.floor(r() * 3)]);
        else if (k < 0.86) place(x, z, 3.4) && pen(L, f, 5, 4, red, 1.3);
      }
    }
    L.add(b);
  });

/** Threshing floors on the plain at the foot of the mound, with an ox and a sledge's worth of straw; kept out of the way of what is built. */
const FLOORS: P2[] = [[-196, -78], [-198, -100], [-60, 106], [60, 110], [104, 112], [-120, 108], [214, 66], [212, 84], [-84, -478], [-140, -536], [226, -84]];
const floors = ([[-3500, -1500], [-1500, 100], [100, 900], [900, 1690], [1690, 1826], [1826, 1890], [1890, 1964]] as P2[]).map(([a, c]) => {
  for (const [x, z] of FLOORS) if (free(x, z, 7, a, c)) soft(x, z, 7.4, a, c);
  return prop(`field-floors-${a}`, a, c, (b) => {
    const L = new Layers();
    const open = freeIn(a, c);
    FLOORS.forEach(([x, z], i) => {
      if (!open(x, z, 7)) return;
      threshing(L, frame(x, ground(x, z), z, i));
      if (i % 2) donkey(b, [x + 2, ground(x, z) + 0.12, z + 2.4], 2.2);
      else if (a >= 900) buffalo(b, [x + 2, ground(x, z) + 0.12, z + 2.4], 2.2);
    });
    L.add(b);
  });
});
/** The rubbish mounds that every such town had at its edge: brick dust, sherds and ash. */
const TIPS: [number, number, number][] = [[-176, 98, 2.6], [-150, 104, 2], [196, 96, 2.4], [160, 106, 2.2], [206, -112, 2], [204, -142, 1.8], [-182, -118, 1.8], [10, 106, 1.8]];
const tips = ([[-600, 640], [640, 1690], [1690, 1890]] as P2[]).map(([a, c]) => {
  for (const [x, z, s] of TIPS) if (free(x, z, 3 * s, a, c)) soft(x, z, 2.8 * s, a, c);
  return prop(`rubbish-mounds-${a}`, a, c, (b) => {
    const L = new Layers();
    const open = freeIn(a, c);
    for (const [i, [x, z, s]] of TIPS.entries())
      if (open(x, z, 3 * s)) rubbish(L, frame(x, ground(x, z) - 0.6, z, i * 0.7), s, EARTH[i % 2]);
    L.add(b);
  });
});

// ------------------------------------------------------------------ the river

/** Boats of an age: kind, x, how far from the middle of the river (+ is the town's side), heading (0 downstream, 1 upstream), sail. */
type Boat = [NileBoatKind, number, number, 0 | 1, boolean?, number?];
const fleet = (id: string, a: number, c: number, l: Boat[]): SiteProp =>
  prop(`boats-${id}`, a, c, (b) => {
    for (const [kind, x, off, up, sail, masts] of l) nileBoat(b, kind, [x, WATER, riverZ(x) + off], up ? Math.PI / 2 : -Math.PI / 2, { sail: sail !== false, ...(masts === 2 ? { masts: 2, len: 18 } : {}), ...(kind === 'wooden' ? { cabin: true } : {}) });
  });
const boats: SiteProp[] = [
  fleet('reed', -3500, -2700, [['papyrus', -170, 34, 0], ['papyrus', -30, 28, 1], ['papyrus', 60, 40, 0], ['papyrus', -260, 12, 1], ['papyrus', 190, 20, 1]]),
  fleet('old', -2700, -1450, [['wooden', 60, 8, 1], ['wooden', -230, -8, 0, false], ['papyrus', -30, 40, 0], ['papyrus', 170, 38, 1], ['papyrus', -190, 42, 1], ['wooden', 330, 2, 0, false]]),
  fleet('new', -1450, -30, [['wooden', 50, 4, 1], ['wooden', 190, 16, 1], ['wooden', -230, -6, 0, false], ['papyrus', -30, 42, 0], ['papyrus', 110, 41, 1], ['wooden', 370, -4, 0, false], ['papyrus', -300, 40, 0]]),
  fleet('roman', -30, 800, [['wooden', 60, 8, 1], ['wooden', 170, 20, 1], ['wooden', -220, -6, 0, false], ['wooden', 250, -10, 0, false], ['papyrus', -40, 42, 0], ['wooden', -330, 10, 1], ['wooden', 400, 6, 1]]),
  fleet('arab', 800, 1826, [['lateen', 40, 6, 1], ['lateen', 180, 14, 1, true, 2], ['lateen', -220, -8, 0], ['lateen', 260, -10, 0], ['lateen', -40, 38, 1, false], ['lateen', -330, 8, 1, true, 2], ['lateen', 400, 4, 0]]),
  fleet('khedive', 1826, 1930, [['lateen', 40, 4, 1], ['lateen', 210, 18, 1, true, 2], ['dahabiya', 100, -16, 0], ['lateen', -190, -8, 0], ['lateen', 330, -8, 0, true, 2], ['lateen', -260, 10, 1]]),
  fleet('steamer', 1870, 1930, [['steamer', 290, 34, 1]]),
  fleet('late', 1930, 1985, [['lateen', 40, 6, 1], ['lateen', 210, 14, 1], ['lateen', -200, -8, 0], ['lateen', 330, -8, 0, true, 2]]),
  fleet('today', 1985, END, [['cruise', 230, 0, 1], ['lateen', 60, 26, 0], ['lateen', 120, 6, 1], ['lateen', -40, 30, 0], ['lateen', -210, -6, 0], ['cruise', -250, 22, 0]]),
];

/** Water lifted from the river to the fields. */
const LIFTS: number[] = [-600, -390, -290, -30, 178, 246, 300, 420, 560];
const lifts: SiteProp[] = [
  prop('pump-shaduf-1', -1450, -200, (b) => shadufs(b, -1450, -200)),
  prop('pump-shaduf-2', -200, 1896, (b) => shadufs(b, -200, 1896)),
  prop('pump-saqiya', -200, 1896, (b) => oxen(b, -200, 1896, false)),
  prop('pump-saqiya-iron', 1896, 1960, (b) => {
    oxen(b, 1896, 1960, true);
    shadufs(b, 1896, 1960);
  }),
  prop('pump-diesel', 1960, END, (b) => {
    const L = new Layers();
    for (const x of LIFTS) {
      const z = riverZ(x) + RIVER_HALF + 5;
      if (!free(x, z, 2.4, 1960, END)) continue;
      const f = frame(x, 0, z);
      L.box(P.redBrickInfill, f, -1.3, 1.3, 0, 2.1, -0.4, 2);
      L.box(P.concreteRaw, f, -1.5, 1.5, 2.1, 2.3, -0.6, 2.2);
      L.box(P.steel, f, -0.15, 0.15, 0.3, 0.6, -7.5, -0.4);
      L.box(P.steel, f, -0.15, 0.15, -1.7, 0.4, -7.7, -7.4);
    }
    L.add(b);
  }),
];
function shadufs(b: Builder, a: number, c: number): void {
  for (const x of LIFTS.filter((_, i) => i % 3 !== 1)) {
    const z = riverZ(x) + RIVER_HALF + 3.6;
    if (free(x, z, 1.6, a, c)) shaduf(b, [x, 0, z], Math.PI, { drop: 2.4 });
  }
}
function oxen(b: Builder, a: number, c: number, iron: boolean): void {
  for (const x of LIFTS.filter((_, i) => i % 3 === 1)) {
    const z = riverZ(x) + RIVER_HALF + 9;
    if (free(x, z, 5, a, c)) saqiya(b, [x, 0.02, z], Math.PI, { iron });
  }
}

// ------------------------------------------------------------------ the temple's way

const way = (id: string, a: number, c: number, sphinxes: boolean): SiteProp =>
  prop(id, a, c, (b) => {
    const T = new Bag();
    const slab = mix(P.silsilaSandstone, P.desertSand, 0.35);
    const run = (z0: number, z1: number) => {
      const n = Math.max(1, Math.round((z1 - z0) / 3));
      for (let i = 0; i < n; i++) {
        const [p, q] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
        const y = (z: number) => Math.max(ground(X.temple - 2.7, z), ground(X.temple + 2.7, z)) + 0.14;
        T.quad([X.temple - 2.7, y(q), q], [X.temple + 2.7, y(q), q], [X.temple + 2.7, y(p), p], [X.temple - 2.7, y(p), p]);
        for (const s of [-1, 1]) {
          const x = X.temple + s * 2.7;
          const e: [number, number, number][] = [[x, y(q) - 0.25, q], [x, y(p) - 0.25, p], [x, y(p), p], [x, y(q), q]];
          if (s > 0) T.quad(e[0], e[1], e[2], e[3]);
          else T.quad(e[3], e[2], e[1], e[0]);
        }
      }
    };
    run(-274, Z.canal - 7);
    run(Z.canal + 7, -30.4);
    T.add(b, slab);
    if (!sphinxes) return;
    for (let z = -262; z < -36; z += 7.6) {
      if (Math.abs(z - Z.canal) < 9 || [Z.bank, Z.canalRoad, Z.gov, -104, -207.5].some((k) => Math.abs(z - k) < 3)) continue;
      for (const s of [-1, 1]) {
        const x = X.temple + s * 3.75;
        sphinx(b, 2.4, [x, ground(x, z), z], (-s * Math.PI) / 2, { color: P.silsilaSandstone, plinthColor: P.silsilaSandstoneDark, head: 'ram' });
      }
    }
  });

// ------------------------------------------------------------------ the desert edge

/** Graves about the dug and built ones: low heaps of gravel, a stone at the head of some. */
const graves = (id: string, a: number, c: number, area: [number, number, number, number], count: number, turn: number, stones: boolean): SiteProp =>
  prop(id, a, c, (b) => {
    const [L, r] = [new Layers(), rng(count * 7 + Math.abs(a))];
    const open = freeIn(a, c);
    const [x0, x1, z0, z1] = area;
    for (let i = 0; i < count; i++) {
      const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)];
      if (!open(x, z, 2)) continue;
      const f = frame(x, ground(x, z) - 0.04, z, turn + (r() - 0.5) * 0.2);
      L.heap(r() < 0.5 ? P.desertGravel : tint(P.desertSand, -0.05), f, 0, 0, [[1.15, 0], [0.7, 0.32], [0, 0.42]], 6, 0.5);
      if (stones && r() < 0.6) L.box(P.limewashNile, f, 0.95, 1.12, 0, 0.75, -0.28, 0.28);
    }
    L.add(b);
  });
/** Tombs of lesser men in the cliff either side of the great one: a dark door in a dressed face, a heap of chips below. */
const cliffTombs = (a: number, l: P2[]): SiteProp =>
  prop(`tomb-doors-${Math.abs(a)}`, a, END, (b) => {
    const L = new Layers();
    for (const [x, w] of l) {
      const z = cliffFoot(x) + 0.9;
      const f = frame(x, ground(x, z - 3), z, Math.PI);
      const c = tint(P.cliffLimestone, 0.03);
      L.box(c, f, -w, w, -0.5, 3.3, -7, 0);
      L.box(tint(c, -0.42), f, -0.65, 0.65, 0.1, 2.2, 0, 0.05);
      if (w > 3) for (const s of [-2.2, 2.2]) L.box(tint(c, -0.4), f, s - 0.45, s + 0.4, 0.7, 2, 0, 0.05);
      L.heap(P.desertGravel, f, 0.6, 4.4, [[4.2, -0.4], [2.4, 0.3], [0, 0.55]], 8, 0.6);
    }
    L.add(b);
  });
/** The caravans of the desert road. */
const caravan = (id: string, a: number, c: number, beast: 'donkey' | 'camel'): SiteProp =>
  prop(`carts-caravan-${id}`, a, c, (b) => {
    for (const [x0, n] of [[318, 6], [466, 5]] as P2[])
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 5.2;
        const z = x < 430 ? 176 + ((x - 280) / 150) * 5 : 181 + ((x - 430) / 86) * 33;
        const rot = x < 430 ? Math.PI / 2 - 0.03 : Math.PI / 2 - 0.37;
        const at: [number, number, number] = [x, ground(x, z), z + (i % 2) * 0.5];
        if (beast === 'camel') camel(b, at, rot, { load: true });
        else donkey(b, at, rot, { panniers: true });
      }
  });
/** A sheikh's tomb by the field road, a dome on a cube under a fig tree, with a stand of water jars for whoever passes. */
const SHEIKH: P2 = [-300, 152];
reserve(SHEIKH[0], SHEIKH[1], 18, 11, 0, 1150, END);
const sheikh = prop('sheikhs-tomb', 1150, END, (b) => {
  const [x, z] = SHEIKH;
  const y = ground(x, z);
  const w = P.limewashNile;
  b.box(4.6, 3, 4.6, w, { at: [x, y - 0.3, z + 1], ...flat });
  b.mudDome(4, 2.4, w, { at: [x, y + 2.7, z + 1] });
  b.box(1, 1.9, 0.1, P.doorTurquoise, { at: [x, y, z - 1.33], ...flat });
  sycamoreFig(b, 7.5, [x + 6, y - 0.1, z + 1.4], { seed: 4 });
  waterJars(b, [x - 5.6, y, z], Math.PI, { kind: 'zir', n: 3, roof: true });
});
const JARS: P2[] = [[-103, -160], [57, -160], [268, 137], [-226, -24]];
JARS.forEach(([x, z]) => reserve(x, z, 4, 3, 0, 1000, 1940));
const wayside = prop('stalls-water-jars', 1000, 1940, (b) => {
  for (const [x, z] of JARS) waterJars(b, [x, ground(x, z), z], x < 0 ? 0 : Math.PI, { kind: 'zir', n: 3, roof: true });
});

// ------------------------------------------------------------------ traffic

type Lane = [ax: number, az: number, bx: number, bz: number, off: number];
const LANES: Lane[] = [
  [-90, Z.corniche, 250, Z.corniche, 1.8], [272, Z.corniche, 455, Z.corniche, 1.8], [X.avenue, -240, X.avenue, 88, 1.8], [X.second, -155, X.second, 88, 1.8], [-140, Z.railStreet, 255, Z.railStreet, 1.8], [272, Z.railStreet, 455, Z.railStreet, 1.8],
  [-420, Z.canalRoad, 600, Z.canalRoad, 1.3], [X.barrage, -270, X.barrage, 110, 1.8], [-640, Z.westRoad, -165, Z.westRoad, 1.3], [X.main, -240, X.main, 88, 1.3],
];
const traffic = (id: string, a: number, c: number, step: number, lanes: number, kind: (r: () => number) => 'car' | 'bus' | 'lorry' | 'cart' | 'tuk' | 'camel' | 'donkey'): SiteProp =>
  prop(`cars-${id}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(step * 13 + Math.abs(a))];
    for (const [ax, az, bx, bz, off] of LANES.slice(0, lanes)) {
      const D = Math.hypot(bx - ax, bz - az);
      const [ux, uz] = [(bx - ax) / D, (bz - az) / D];
      for (let t = 6 + r() * step; t < D; t += step * (0.55 + r() * 0.9)) {
        const s = r() < 0.5 ? 1 : -1; // they drive on the right
        const [x, z] = [ax + ux * t - uz * off * s, az + uz * t + ux * off * s];
        // clear of the culverts, whose decks stand a little higher, and of crossings
        if (Math.abs(z - Z.canal) < 8) continue;
        const rot = Math.atan2(ux * s, uz * s);
        const y = ground(x, z) + 0.09;
        const f = frame(x, y, z, rot);
        const k = kind(r);
        if (k === 'car') car(b, a < 1955 ? 'thirties' : a < 1985 ? 'sixties' : 'modern', b.pick(a < 1955 ? [P.castIron, 0x5a2c26, 0x2f3f33] : [P.white, 0xaeb4b4, 0x7d2a24, 0x34506e, P.white]), [x, y, z], rot);
        else if (k === 'bus') microbus(L, f, b.pick([P.hajjBlue, P.white, P.khedivalOchre]));
        else if (k === 'lorry') lorry(L, f, b.pick([P.hajjBlue, 0x9c3a2c, P.khedivalOchre]), b.pick([P.caneGreen, P.redBrickInfill, P.desertSand]), 4);
        else if (k === 'tuk') tukTuk(b, [x, y, z], rot);
        else if (k === 'camel') camel(b, [x, y, z], rot, { load: P.caneGreen });
        else if (k === 'donkey') donkey(b, [x, y, z], rot, { panniers: true });
        else {
          cart(L, f, r() < 0.6 ? b.pick([P.berseemGreen, P.linenSail, P.wheatRipe]) : null);
          donkey(b, [x + Math.sin(rot) * 2.1, y, z + Math.cos(rot) * 2.1], rot);
        }
      }
    }
    L.add(b);
  });
const roads: SiteProp[] = [
  traffic('carts', 1897, 1930, 62, 6, (r) => (r() < 0.6 ? 'cart' : r() < 0.5 ? 'donkey' : 'camel')),
  traffic('thirties', 1930, 1955, 60, 9, (r) => (r() < 0.35 ? 'car' : r() < 0.6 ? 'cart' : 'camel')),
  traffic('sixties', 1955, 1985, 54, 10, (r) => { const k = r(); return k < 0.4 ? 'car' : k < 0.55 ? 'bus' : k < 0.7 ? 'lorry' : 'cart'; }),
  traffic('nineties', 1985, 2002, 42, 10, (r) => { const k = r(); return k < 0.48 ? 'car' : k < 0.72 ? 'bus' : k < 0.84 ? 'lorry' : 'cart'; }),
  traffic('today', 2002, END, 34, 10, (r) => { const k = r(); return k < 0.44 ? 'car' : k < 0.66 ? 'bus' : k < 0.76 ? 'lorry' : k < 0.93 ? 'tuk' : 'cart'; }),
];

/** By the roads of today: kiosks, hoardings without a word on them, and the masts of the telephone companies. */
const kiosks = prop('stalls-kiosks', 1960, END, (b) => {
  const L = new Layers();
  const r = rng(5);
  for (const [x, z, rot] of [[198, 107.5, Math.PI], [190, 107.5, Math.PI], [254, 92.6, 0], [-101, -246, Math.PI], [70, 107.5, Math.PI], [380, 107.5, Math.PI], [254, -246.6, Math.PI], [60, -259.6, 0], [-140, 107.5, Math.PI]] as [number, number, number][]) if (free(x, z, 1.3, 1960, END)) kiosk(L, frame(x, ground(x, z), z, rot), [P.hajjBlue, P.khedivalOchre, P.stuccoIvory][Math.floor(r() * 3)], [P.reliefRed, P.linenSail, P.berseemGreen][Math.floor(r() * 3)]);
  L.add(b);
});
const hoardings = prop('hoardings', 1992, END, (b) => {
  for (const [x, z, rot] of [[180, 111, Math.PI], [420, 109, Math.PI], [-70, 109, Math.PI], [440, -262, 0], [492, 150, -0.6], [-180, -262, 0]] as [number, number, number][]) {
    const y = ground(x, z);
    b.group({ at: [x, y, z], rotY: rot }, () => {
      for (const s of [-2.6, 2.6]) b.box(0.25, 8, 0.25, P.steel, { at: [s, 0, 0], ...flat });
      b.box(8, 3.6, 0.2, P.white, { at: [0, 4.4, 0.05], ...flat });
      const [p, q] = [b.pick([P.reliefRed, P.hajjBlue, P.khedivalOchre]), b.pick([P.berseemGreen, P.linenSail, P.egyptianBlue])];
      b.box(4.6, 3.2, 0.06, p, { at: [-1.5, 4.6, 0.18], ...flat });
      b.box(2.6, 3.2, 0.06, q, { at: [2.4, 4.6, 0.18], ...flat });
    });
  }
});
const masts = prop('poles-mobile', 1998, END, (b) => {
  for (const [x, z, h] of [[312, 116, 32], [-216, -140, 30], [226, 224, 34], [-10, -452, 30]] as [number, number, number][]) {
    const y = ground(x, z);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.beam([x + Math.cos(a) * 1.5, y, z + Math.sin(a) * 1.5], [x + Math.cos(a) * 0.35, y + h, z + Math.sin(a) * 0.35], 0.14, 0.14, i % 2 ? P.white : P.reliefRed, flat);
      b.box(0.3, 1.9, 0.18, P.white, { at: [x + Math.cos(a) * 0.9, y + h - 2.4, z + Math.sin(a) * 0.9], ...flat });
    }
    for (let k = 1; k < 8; k++) b.box(3 - k * 0.28, 0.1, 0.1, P.steel, { at: [x, y + (h * k) / 8, z], ...flat });
    b.box(2.6, 2.2, 2, P.stuccoIvory, { at: [x + 3.4, y, z], ...flat });
  }
});
/** Between the line and the desert road: the goods yard, stacks of brick and pipe, sheds. */
const goods = prop('goods-yard', 1925, END, (b) => {
  const L = new Layers();
  const open = freeIn(1925, END);
  const r = rng(61);
  for (let x = -130; x < 455; x += 17) {
    const z = 135.4 + r() * 1.4;
    if (!open(x, z, 3.4) || r() < 0.28) continue;
    const k = r();
    const f = frame(x, ground(x, z), z, 0);
    if (k < 0.35) {
      L.box(k < 0.18 ? P.redBrickInfill : P.stuccoIvory, f, -4, 4, 0, 2.8, -2, 2);
      L.box(P.steel, f, -4.3, 4.3, 2.8, 2.95, -2.3, 2.3);
      L.box(P.oakDark, f, -1, 1, 0, 2.2, -2.05, -2);
    } else if (k < 0.65) for (let i = 0; i < 3; i++) bricks(L, frame(x - 3 + i * 3, ground(x, z), z, 0), i === 1 ? P.redBrickInfill : P.concreteRaw);
    else plant(b, k < 0.85 ? 'bush' : 'acacia', x, z, k < 0.85 ? 3 : 6);
  }
  L.add(b);
});

export const sceneryProps: SiteProp[] = [
  ...groves,
  streetTrees(1835, 1896),
  streetTrees(1900, END),
  way('temple-way-sphinxes', -1400, 640, true),
  way('temple-way-paving', 640, 1100, false),
  ...AGES.map((g) => yards(g)),
  ...floors,
  ...tips,
  ...boats,
  ...lifts,
  graves('graves-early', -3400, -2600, [-150, -80, 182, 216], 60, 0.4, false),
  graves('graves-east', -2300, 1880, [-160, -4, 216, 238], 70, Math.PI / 2, false),
  graves('graves-christian', 420, 1700, [-40, 6, 218, 250], 40, 0, true),
  graves('graves-muslim', 800, END, [160, 226, 184, 250], 110, QIBLA, true),
  cliffTombs(-2150, [[-112, 2.2], [-130, 3.6], [-20, 2.4]]),
  cliffTombs(-1900, [[-94, 3.6], [-30, 3.8], [4, 2.2], [22, 3.6], [-150, 2.2]]),
  caravan('donkeys', -1950, 90, 'donkey'),
  caravan('camels', 90, 1880, 'camel'),
  sheikh,
  wayside,
  ...roads,
  kiosks,
  hoardings,
  masts,
  goods,
];
