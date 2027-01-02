import { P, bus, coach, currantFloor, donkey, lamp, mix, oliveTree, tent, threshingFloor, tint, tractor, type SiteProp } from '@ah/kit';
import { plots } from '../plots';
import { AVENUES, BLUFF, ROCK, X, Z, ground, inland, knoll, relief, rock, terrace, type P2 } from './plan';
import { JOIN_Z, SLIPS, TUNNEL_Z, motorwayY, southY } from './railway';
import { E1, E2, E3 } from './roads';
import { Layers, awning, cart, frame, goat, jars, lorry, lowCar, lowPear, lowTree, oven, pen, rng, rubble, stones, straw, wood, type LowTree } from './small';
import { freeIn, nearIn, reserve } from './taken';

/*
 * What stands about in each age: olives and vines, currants from about 1830 to 1930, citrus and apricots after 1950,
 * yards between the houses, threshing floors, flocks, the bare crags of the rock, trees in the squares, traffic.
 *
 * Everything asks taken.ts for free ground over the whole of its years, so it moves aside for whatever is built.
 * What grows when: olives, vines, figs, almonds, oaks, pines and planes in every age; prickly pear and agave from about
 * 1600; gum trees after 1870; groves of citrus after 1950. Props draw their chances from their place in the list in
 * site.ts: add new ones at the end.
 */
const END = 2026;
const prop = (id: string, since: number, until: number, build: SiteProp['build']): SiteProp => {
  const p: SiteProp = { id, build };
  if (since > -2700) p.since = since;
  if (until < END) p.until = until;
  return p;
};
const share = (a: number, c: number, from: number, to: number) => (Math.min(c, to) - Math.max(a, from)) / (c - a);
/** The stretches of years in which the country is planted afresh. */
const AGES: P2[] = [[-2700, -2000], [-2000, -1400], [-1400, -1050], [-1050, -650], [-650, -400], [-400, -146], [-146, 20], [20, 200], [200, 410], [410, 600], [600, 960], [960, 1210], [1210, 1458], [1458, 1690], [1690, 1822], [1822, 1858], [1858, 1898], [1898, 1928], [1928, 1955], [1955, 1969], [1969, 1985], [1985, 2005], [2005, END]];

// ------------------------------------------------------------------ groves

interface Orchard {
  kind: LowTree;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  since: number;
  until: number;
  step: number;
  share: number;
}
const orchard = (kind: LowTree, x0: number, x1: number, z0: number, z1: number, since: number, until: number, step = 11, part = 0.85): Orchard => ({ kind, x0, x1, z0, z1, since, until, step, share: part });
export const ORCHARDS: Orchard[] = [
  // olives of the plain, of the strip under the terrace, and beyond the torrent
  orchard('olive', -420, -330, 40, 130, -1400, 2008), orchard('olive', -640, -470, 190, 250, -650, END, 12), orchard('olive', -110, -20, -150, -86, -650, 1969, 11, 0.8),
  orchard('olive', 110, 205, 322, 420, -1400, 600, 11.5), orchard('olive', 80, 205, 322, 430, 960, END, 11.5, 0.8), orchard('olive', 380, 470, 318, 372, -1400, END, 12, 0.8),
  orchard('olive', 480, 620, -40, 30, -650, 1100, 12), orchard('olive', 480, 570, -40, 20, 1300, END, 12), orchard('olive', 520, 640, 240, 330, -480, END, 12, 0.75),
  orchard('olive', -420, -300, 196, 256, -2000, 2008, 11, 0.7), orchard('almond', -420, -330, -10, 32, -480, 1955, 10, 0.75),
  orchard('olive', -190, -164, 90, 142, 960, END, 11, 0.7), orchard('olive', 126, 222, -8, 24, -300, 1829, 11, 0.55), orchard('olive', -240, -160, -44, -14, -100, END, 11, 0.7),
  // on the empty ground of the old city
  orchard('olive', -248, -160, 88, 150, 640, 1922, 11.5, 0.75), orchard('olive', -248, -156, -16, 78, 760, 1922, 12, 0.55), orchard('fig', 124, 226, 206, 236, 620, 1720, 11, 0.5), orchard('olive', -132, -30, 200, 236, 640, 1896, 11, 0.7),
  // groves of oranges, lemons and apricots after 1950
  orchard('citrus', -640, -590, -360, -314, 1950, END, 7), orchard('citrus', -392, -210, -352, -312, 1952, END, 7), orchard('citrus', 210, 330, -186, -140, 1955, 1985, 7), orchard('citrus', -320, -30, -186, -144, 1952, END, 7.4, 0.9),
  orchard('almond', -330, -230, -96, -64, 1955, END, 8, 0.9), orchard('citrus', 420, 560, -290, -226, 1958, END, 7.4), orchard('almond', -230, -40, -290, -262, 1955, 2005, 8, 0.85),
];
const orchards = AGES.map(([a, c], n): SiteProp => {
  const open = freeIn(a, c);
  const here = ORCHARDS.filter((o) => share(a, c, o.since, o.until) > 0.6);
  return prop(`fields-orchard-${n + 1}`, a, c, (b) => {
    const L = new Layers();
    for (const o of here) {
      const r = rng(Math.round(Math.abs(o.x0 * 7 + o.z0 * 13) + 9000));
      for (let x = o.x0; x <= o.x1; x += o.step)
        for (let z = o.z0; z <= o.z1; z += o.step) {
          const [px, pz, h, k, s] = [x + (r() - 0.5) * o.step * 0.24, z + (r() - 0.5) * o.step * 0.24, r(), r(), r()];
          if (s > o.share || !open(px, pz, o.kind === 'citrus' ? 2 : 2.8)) continue;
          lowTree(L, o.kind, px, ground(px, pz), pz, { olive: 4.6, citrus: 3.2, almond: 4, fig: 4.4 }[o.kind as 'olive'] * (0.8 + h * 0.45), k);
        }
    }
    L.add(b);
  });
});
for (const [a, c] of AGES) for (const o of ORCHARDS) if (share(a, c, o.since, o.until) > 0.6) reserve((o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2, o.x1 - o.x0 + 4, o.z1 - o.z0 + 4, 0, a, c, true);

// ------------------------------------------------------------------ vines and currants

const VINE = mix(P.vineLeaf, P.oliveLeaf, 0.3);
interface Vines {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  since: number;
  until: number;
  gap: number;
}
const vines = (x0: number, x1: number, z0: number, z1: number, since: number, until: number, gap = 3): Vines => ({ x0, x1, z0, z1, since, until, gap });
export const VINES: Vines[] = [
  vines(40, 100, -120, -90, -1400, 1830), vines(-250, -150, -130, -90, -650, 1830), vines(230, 290, 250, 274, -1000, 1900), vines(380, 460, 200, 256, -1400, 1960), vines(-60, 60, 322, 336, -400, 1958),
  vines(120, 200, -110, -74, -480, 1829), vines(-560, -470, 0, 34, -320, 200), vines(540, 610, 214, 240, -320, 300),
  vines(-118, -88, 192, 234, 640, 1896), vines(20, 104, 196, 232, 640, 1090), vines(140, 224, -44, 24, 640, 1300), vines(184, 220, 60, 80, 640, 1100),
  // currants on the whole plain by the sea
  vines(-330, -200, -280, -224, 1826, 1935, 3.2), vines(-190, -20, -284, -222, 1840, 1932, 3.2), vines(20, 110, -284, -232, 1836, 1930, 3.2), vines(190, 330, -286, -226, 1840, 1938, 3.2), vines(340, 440, -286, -226, 1846, 1934, 3.2),
  vines(-320, -170, -182, -140, 1832, 1940, 3.2), vines(-160, -20, -190, -140, 1838, 1938, 3.2), vines(300, 420, -190, -110, 1840, 1938, 3.2), vines(-560, -420, -300, -240, 1836, 1934, 3.2), vines(-420, -300, -360, -316, 1850, 1930, 3.2),
  // and vineyards of today
  vines(-600, -480, -120, -60, 1935, END, 3), vines(470, 610, 60, 150, 1700, END, 3.4), vines(340, 440, -180, -120, 1965, END, 3),
];
const vineyards = AGES.map(([a, c], n): SiteProp => {
  const open = freeIn(a, c);
  const here = VINES.filter((v) => share(a, c, v.since, v.until) > 0.5);
  for (const v of here) reserve((v.x0 + v.x1) / 2, (v.z0 + v.z1) / 2, v.x1 - v.x0, v.z1 - v.z0, 0, a, c, true);
  return prop(`fields-vines-${n + 1}`, a, c, (b) => {
    const L = new Layers();
    for (const v of here) {
      const r = rng(Math.round(Math.abs(v.x0 * 3 + v.z0 * 5) + 7000));
      for (let z = v.z0; z < v.z1; z += v.gap)
        for (let x = v.x0; x < v.x1; x += 7) {
          const [k, h] = [r(), 0.7 + r() * 0.35];
          if (k < 0.05 || !open(x + 3.4, z, 3.6)) continue;
          const [ya, yb] = [ground(x, z), ground(x + 6.7, z)];
          const T = L.of(k < 0.5 ? VINE : tint(VINE, 0.04));
          const p = (e: number, y: number, s: number): [number, number, number] => [x + e * 6.7, (e ? yb : ya) + y, z + s];
          T.quad(p(0, 0.05, 0.5), p(1, 0.05, 0.5), p(1, h, 0), p(0, h, 0));
          T.quad(p(1, 0.05, -0.5), p(0, 0.05, -0.5), p(0, h, 0), p(1, h, 0));
        }
    }
    L.add(b);
  });
});
/** Trays and floors of drying currants beside the vineyards, in the August of every year. */
const drying = prop('fields-currant-floors', 1850, 1935, (b) => {
  const open = freeIn(1850, 1935);
  for (const [x, z] of [[-196, -262], [-196, -240], [14, -262], [116, -270], [184, -272], [184, -250], [336, -250], [-14, -160], [-330, -160], [84, -196], [160, -196]] as P2[]) if (open(x, z, 4.5)) currantFloor(b, 7, 5, [x, ground(x, z), z], 0, { covers: x % 4 === 0 });
});

// ------------------------------------------------------------------ rock, knoll and hills

/** Crags in the cliffs of the rock, and scrub, thyme and a few pines and cypresses on its slopes. */
const crags = prop('slopes-rock', -2700, END, (b) => {
  const [L, r] = [new Layers(), rng(52)];
  const open = freeIn(-2700, END, { slopes: true });
  const COLS = [mix(P.limestone, P.fieldStone, 0.55), mix(P.limestone, P.fieldStone, 0.8), tint(mix(P.limestone, P.fieldStone, 0.6), -0.06), mix(P.limestone, P.rendzinaSoil, 0.45)];
  for (let i = 0; i < 1500; i++) {
    const [x, z, k, h, q] = [-225 + r() * 330, 340 + r() * 215, r(), r(), r()];
    const y = rock(x, z);
    if (y < 1.5 || y > ROCK.h - 0.6) continue;
    const cliff = Math.hypot(rock(x + 2, z) - rock(x - 2, z), rock(x, z + 2) - rock(x, z - 2)) / 4;
    if (!open(x, z, 3.4)) continue;
    // (the sides of the western ridge are less steep, and are as bare)
    const face = x < ROCK.x0 && Math.abs(rock(x, z + 2) - rock(x, z - 2)) / 4 > 0.5;
    if ((cliff > 0.95 || face) && k < 0.46) {
      // a ledge along the cliff: blocks side by side whose tops run back level into the slope
      const out = Math.atan2(rock(x - 2, z) - rock(x + 2, z), rock(x, z - 2) - rock(x, z + 2));
      let at = -4 - h * 3;
      for (let n = 0; n < 4; n++) {
        const [w, t, turn] = [2.2 + r() * 3.6, 0.9 + r() * 1.9, (r() - 0.5) * 0.4];
        const [px, pz] = [x + Math.cos(out) * (at + w / 2), z - Math.sin(out) * (at + w / 2)];
        at += w * 0.93;
        const [cut, dip] = [r() * 0.9, (r() - 0.5) * 0.9];
        if (!open(px, pz, 4)) continue;
        // four sides that lean back unevenly, and a top that dips to one hand
        const g = frame(px, relief(px, pz), pz, out + turn);
        const [T, back, front] = [L.of(COLS[Math.floor(q * 3 + n) % 4]), -(t + 0.6) / cliff - 0.8, 0.5 + t * 0.35];
        const low = [g(-w / 2 - 0.3, -4.5, front + 1.6), g(w / 2 + 0.2, -4.5, front + 1.6), g(w / 2 + 0.2, -4.5, back), g(-w / 2 - 0.3, -4.5, back)];
        const top = [g(-w / 2 + cut * 0.5, t - dip, front - cut * 0.8), g(w / 2 - 0.2, t + dip, front - 0.9 + cut), g(w / 2, t + dip, back), g(-w / 2, t - dip, back)];
        for (let e = 0; e < 4; e++) if (e !== 2) T.quad(low[e], low[(e + 1) % 4], top[(e + 1) % 4], top[e]);
        T.quad(top[0], top[1], top[2], top[3]);
      }
    } else if (k < 0.72) lowTree(L, 'bush', x, relief(x, z), z, 0.7 + h * 1.1, h);
    else if (k < 0.78 && cliff < 0.8) lowTree(L, q < 0.6 ? 'pine' : 'cypress', x, relief(x, z), z, 5 + h * 4, h);
    else if (k < 0.9) stones(L, frame(x, relief(x, z), z, k * 9), 0.9, COLS[Math.floor(q * 4)]);
  }
  L.add(b);
});
const knollScrub = ([[-2700, -1190, 0.3], [-1190, END, 0.75]] as const).map(([a, c, part]) =>
  prop(`slopes-knoll-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(53)];
    const open = freeIn(a, c, { slopes: true });
    for (let i = 0; i < 430; i++) {
      const [x, z, k, h, q] = [334 + r() * 200, 38 + r() * 162, r(), r(), r()];
      if (k > part || knoll(x, z) < 0.6 || !open(x, z, 2.4)) continue;
      if (q < 0.62) lowTree(L, 'bush', x, ground(x, z), z, 0.7 + h, h);
      else if (q < 0.76) lowTree(L, h < 0.7 ? 'olive' : 'pine', x, ground(x, z), z, 4 + h * 2.4, h);
      else stones(L, frame(x, ground(x, z), z, k * 19), 0.8, P.limestone);
    }
    L.add(b);
  }));
/** Pines and oaks on the hills in the south, thinner while the country is full. */
const hillTrees = ([[-2700, -1400, 0.5], [-1400, 600, 0.28], [600, 1650, 0.42], [1650, 1935, 0.22], [1935, END, 0.36]] as const).map(([a, c, part]) => {
  const open = freeIn(a, c);
  return prop(`slopes-wood-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(54)];
    for (let x = -640; x < 720; x += 15)
      for (let z = 560; z < 700; z += 15) {
        const [px, pz, k, q, h] = [x + (r() - 0.5) * 12, z + (r() - 0.5) * 12, r(), r(), r()];
        if (k > part || !open(px, pz, 3)) continue;
        const kind: LowTree = q < 0.45 ? 'pine' : q < 0.7 ? 'oak' : q < 0.8 ? 'cypress' : 'bush';
        lowTree(L, kind, px, ground(px, pz), pz, { pine: 8, oak: 6, cypress: 8, bush: 2 }[kind as 'pine'] * (0.8 + h * 0.5), q);
      }
    L.add(b);
  });
});
/** In the lower ward of the rock: scrub, cisterns' mouths, heaps of stone. */
const ward = ([[-480, 550], [550, 1400], [1400, 1822], [1822, END]] as P2[]).map(([a, c]) =>
  prop(`yards-ward-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(55)];
    const open = freeIn(a, c);
    for (let i = 0; i < 90; i++) {
      const [x, z, k, h] = [-46 + r() * 98, 402 + r() * 60, r(), r()];
      if (!open(x, z, 2)) continue;
      if (k < 0.45) lowTree(L, 'bush', x, ground(x, z), z, 0.6 + h, h);
      else if (k < 0.7) stones(L, frame(x, ground(x, z), z, k * 9), 1, P.limestone);
      else if (k < 0.78 && a < 1822) jars(L, frame(x, ground(x, z), z), 4);
      else if (k < 0.9) rubble(L, frame(x, ground(x, z), z, h * 6), 0.8, mix(P.rubble, P.rendzinaSoil, 0.3));
      else if (k < 0.94) lowTree(L, 'fig', x, ground(x, z), z, 3.6 + h, h);
    }
    L.add(b);
  }));

// ------------------------------------------------------------------ yards

const HIDE = [mix(P.rendzinaSoil, P.linenSail, 0.55), P.linenSail, P.linenSail, 0x4a3f38];
type Area = readonly [number, number, number, number];
const KNOLL_AREA: Area = [246, 340, 36, 210];
const CITY_AREA: Area = [-276, 236, -40, 246];
const EAST_AREA: Area = [40, 236, 30, 246];
const TOWN_AREA: Area = [-56, 420, -436, -306];
const YARDS: [number, number, Area, number][] = [
  [-2700, -2200, KNOLL_AREA, 1], [-2200, -1950, KNOLL_AREA, 1], [-1950, -1400, KNOLL_AREA, 1], [-1400, -1190, KNOLL_AREA, 1], [-1190, -1050, KNOLL_AREA, 0.7],
  [-950, -760, CITY_AREA, 1], [-760, -650, CITY_AREA, 0.9], [-650, -480, CITY_AREA, 0.8], [-480, -320, CITY_AREA, 0.6], [-320, -146, CITY_AREA, 0.6], [-146, 20, CITY_AREA, 0.25],
  [20, 200, CITY_AREA, 0.6], [200, 410, CITY_AREA, 0.6], [410, 542, CITY_AREA, 0.6], [542, 700, CITY_AREA, 0.4],
  [1050, 1210, CITY_AREA, 0.85], [1210, 1312, CITY_AREA, 0.85], [1340, 1580, CITY_AREA, 0.8], [1580, 1690, CITY_AREA, 0.8], [1690, 1760, CITY_AREA, 0.9], [1760, 1822, CITY_AREA, 0.9], [1822, 1858, CITY_AREA, 0.7],
  [1858, 1898, EAST_AREA, 0.8], [1898, 1930, EAST_AREA, 0.8], [1930, 1965, EAST_AREA, 0.75], [1965, END, EAST_AREA, 0.5],
  [1862, 1900, TOWN_AREA, 0.6], [1900, 1928, TOWN_AREA, 0.6], [1931, 1965, TOWN_AREA, 0.5],
];
const yards = YARDS.map(([a, c, [x0, x1, z0, z1], full], n) =>
  prop(`yards-${n + 1}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(1200 + n * 17)];
    const open = freeIn(a, c);
    const near = nearIn(a, c);
    const got: [number, number, number][] = [];
    const place = (x: number, z: number, m: number) => {
      if (!open(x, z, m) || got.some(([u, v, s]) => Math.hypot(u - x, v - z) < s + m)) return false;
      got.push([x, z, m]);
      return true;
    };
    let beasts = 0;
    for (let gx = x0; gx < x1; gx += 6)
      for (let gz = z0; gz < z1; gz += 6) {
        const [x, z, k, rot, s] = [gx + (r() - 0.5) * 4.5, gz + (r() - 0.5) * 4.5, r() / full, r() * 6.28, r()];
        if (k > 1 || !near(x, z, 9)) continue;
        // (and the two threshing floors at the ends of the first village's lanes)
        if (FLOORS.slice(-2).some(([u, v]) => Math.hypot(u - x, v - z) < 9.5)) continue;
        // (the ground of the refugees' tents of 1922 is kept clear in those years)
        if (a < 1925 && c > 1922 && x > -60 && x < -2 && z > -384 && z < -342) continue;
        const y = ground(x, z);
        const f = frame(x, y + 0.01, z, rot);
        if (k < 0.08) place(x, z, 1) && oven(L, f);
        else if (k < 0.15) place(x, z, 1.8) && straw(L, f, 0.7 + s * 0.4);
        else if (k < 0.25) place(x, z, 1.2) && wood(L, f);
        else if (k < 0.36) place(x, z, 1.3) && jars(L, f, 4 + Math.floor(s * 5));
        else if (k < 0.43) {
          if (!place(x, z, 3.2)) continue;
          pen(L, f, 5, 4);
          for (let i = 0; i < 3; i++) goat(L, frame(x + (r() - 0.5) * 2, y, z + (r() - 0.5) * 2, r() * 6), HIDE[Math.floor(r() * 4)]);
        } else if (k < 0.49) place(x, z, 1.8) && awning(L, f, 3, 2.4, s < 0.6 ? P.reedMat : P.linenSail);
        else if (k < 0.54) {
          if (!place(x, z, 1.4) || beasts++ > 8) continue;
          donkey(b, [x, y, z], rot, { panniers: s < 0.6 });
        } else if (k < 0.74) place(x, z, 2.4) && lowTree(L, s < 0.35 ? 'fig' : s < 0.75 ? 'olive' : s < 0.85 ? 'cypress' : 'almond', x, y, z, s >= 0.75 && s < 0.85 ? 7 : 3.8 + s * 1.4, s);
        else if (k < 0.81) place(x, z, 1.6) && stones(L, f, 0.9, P.fieldStone);
        else if (k < 0.87) {
          for (let i = 0; i < 4; i++) {
            const [u, v] = [x + (r() - 0.5) * 3, z + (r() - 0.5) * 3];
            if (open(u, v, 0.6)) goat(L, frame(u, ground(u, v), v, r() * 6), HIDE[Math.floor(r() * 4)]);
          }
        } else if (k < 0.93) place(x, z, 1.9) && rubble(L, f, 0.6, mix(P.rendzinaSoil, P.fieldStone, 0.4));
        else if (a >= 1600) place(x, z, 1.2) && lowPear(L, x, y, z, s);
      }
    L.add(b);
  }));
/** Trees chosen beforehand, so that whatever is strewn about later keeps off their ground. */
type Planted = [kind: LowTree, x: number, z: number, h: number, k: number];
const planted = (id: string, a: number, c: number, got: Planted[]): SiteProp => {
  for (const [, x, z, h] of got) reserve(x, z, 2 + h * 0.2, 2 + h * 0.2, 0, a, c, true);
  return prop(id, a, c, (b) => {
    const L = new Layers();
    for (const [kind, x, z, h, k] of got) lowTree(L, kind, x, ground(x, z), z, h, k);
    L.add(b);
  });
};
/** Gardens inside the walls of the Ottoman town: cypresses, figs, oranges beside the houses. */
const oldGardens = ([[1500, 1690], [1690, 1822], [1822, 1896]] as P2[]).map(([a, c]) => {
  const got: Planted[] = [];
  const r = rng(66);
  const open = freeIn(a, c);
    for (let x = -240; x < 236; x += 13) for (let z = 34; z < 244; z += 13) {
      const [px, pz, k, h] = [x + (r() - 0.5) * 9, z + (r() - 0.5) * 9, r(), r()];
      if (k > (a === 1500 ? 0.3 : 0.42) || (px > -150 && px < 40 && k > 0.16) || !open(px, pz, 2.4)) continue;
      const kind: LowTree = k < 0.08 ? 'cypress' : k < 0.16 ? 'fig' : k < 0.24 ? 'almond' : k < 0.3 ? 'citrus' : 'olive';
      got.push([kind, px, pz, { cypress: 10, citrus: 3, fig: 4.2, almond: 4, olive: 4.6 }[kind as 'fig'] * (0.8 + h * 0.4), h]);
    }
  return planted(`gardens-old-${a}`, a, c, got);
});

// ------------------------------------------------------------------ the open country

const FLOORS: P2[] = [[336, 210], [354, 262], [240, 60], [246, 40], [-300, 200], [-316, 210], [130, 6], [150, -4], [-120, 214], [-40, 222], [100, 222], [246, 150], [250, 170], [-330, 226], [560, 150], [-470, 60], [-560, -150], [560, 60], [266, 197], [266, 38]];
const floors = ([[-2700, -1190], [-1190, -480], [-480, 20], [20, 600], [600, 1050], [1050, 1312], [1312, 1690], [1690, 1858], [1858, 1950]] as P2[]).map(([a, c]) =>
  prop(`fields-threshing-${a}`, a, c, (b) => {
    const open = freeIn(a, c);
    const L = new Layers();
    FLOORS.forEach(([x, z], i) => {
      if (!open(x, z, 6.4)) return;
      const y = ground(x, z);
      threshingFloor(b, 5.4, [x, y, z], { heap: i % 2 === 0, seed: i + 1 });
      if (open(x + 8.4, z + 3, 1.6)) straw(L, frame(x + 8.4, ground(x + 8.4, z + 3), z + 3), 0.9);
      if (i % 3 === 0) donkey(b, [x + 2, y + 0.1, z + 2.4], 2.2);
    });
    L.add(b);
  }));
const flocks = ([[-2700, -1190], [-1190, -650], [-650, -146], [-146, 20], [20, 600], [600, 960], [960, 1458], [1458, 1858], [1858, 1955]] as P2[]).map(([a, c], n) =>
  prop(`flocks-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(300 + n)];
    const open = freeIn(a, c);
    const wild = n === 1 || n === 3 || n === 5;
    for (const [x0, z0] of [[250, 220], [500, 180], [-60, 350], [-400, 330], [-330, -210], [220, -300], [40, 170], [440, 330], [-560, -40], [450, 120]] as P2[])
      for (let i = 0; i < (wild ? 18 : 10); i++) {
        const [x, z] = [x0 + (r() + r() - 1) * 16, z0 + (r() + r() - 1) * 11];
        if (open(x, z, 0.8)) goat(L, frame(x, ground(x, z), z, r() * 6.28), HIDE[Math.floor(r() * 4)]);
      }
    L.add(b);
  }));
// ------------------------------------------------------------------ the bank over the torrent, and the thin centuries

/** Where the bank under the terrace's south side is `h` metres high. */
const bankAt = (x: number, h: number): number => {
  let z = 256;
  while (z < 284 && ground(x, z) > h) z += 0.25;
  return z;
};
/** Walls of field stone that hold the bank in steps, olives and figs between them, and rock showing here and there. */
const southBank = ([[-650, 600, 0.6], [600, 1150, 0.28], [1150, 1690, 0.45], [1690, 1922, 0.7], [1922, END, 0.55]] as const).flatMap(([a, c, part], n): SiteProp[] => {
  const r = rng(700);
  const open = freeIn(a, c, { slopes: true });
  const got: Planted[] = [];
  const runs: [P2, P2, number][] = [];
  const rocks: [number, number, number][] = [];
  for (let x = -286; x < 246; x += 6)
    [5.6, 3.2, 1.3].forEach((h, k) => {
      const [u, s, v, q] = [r(), r(), r(), r()];
      if (terrace(x, 240) < 0.99 || terrace(x + 6, 240) < 0.99) return;
      const [z0, z1] = [bankAt(x, h), bankAt(x + 6, h)];
      const [mx, mz] = [x + 3, (z0 + z1) / 2];
      const stretch = 0.5 + 0.5 * Math.sin(x / 23 + k * 2.4);
      if (stretch < part && open(mx, mz, 3.4)) runs.push([[x, z0], [x + 5.95, z1], u]);
      else if (s < 0.16 && open(mx, mz, 2.4)) rocks.push([mx, mz, v]);
      const tz = mz - 3.1;
      if (v < part * 0.6 && open(mx, tz, 2.4) && Math.abs(mz - tz) > 2.6) got.push([q < 0.78 ? 'olive' : q < 0.9 ? 'fig' : 'almond', mx, tz, 3.6 + s * 1.2, u]);
    });
  // (no crown over a wall)
  const clear = got.filter(([, x, z, h]) => runs.every(([[x0, z0], [x1, z1]]) => [0, 0.25, 0.5, 0.75, 1].every((t) => Math.hypot(x0 + (x1 - x0) * t - x, z0 + (z1 - z0) * t - z) > h * 0.95)));
  return [planted(`bank-trees-${n + 1}`, a, c, clear), prop(`bank-walls-${n + 1}`, a, c, (b) => {
    const L = new Layers();
    const t = rng(701);
    for (const [[x0, z0], [x1, z1], u] of runs) {
      const y = Math.min(ground(x0, z0), ground(x1, z1));
      L.box(tint(P.fieldStone, (u - 0.5) * 0.07), frame(x0, y, z0, Math.atan2(-(z1 - z0), x1 - x0)), 0, Math.hypot(x1 - x0, z1 - z0), -0.7, 0.62 + u * 0.24, -0.3, 0.3);
    }
    for (const [x, z, v] of rocks) for (let i = 0; i < 3; i++) L.box(tint(mix(P.limestone, P.fieldStone, 0.6), (t() - 0.5) * 0.06), frame(x + (t() - 0.5) * 3, ground(x, z), z + (t() - 0.5) * 1.6, v * 3 + i), -0.9 - t(), 0.9 + t(), -1.2, 0.35 + t() * 0.6, -0.8, 0.7);
    L.add(b);
  })];
});
/** The footings of houses given up: low broken lines of stone where their rooms were. */
const footings = (id: string, a: number, c: number, ends: string, part: number): SiteProp => {
  const open = freeIn(a, c);
  const r = rng(710);
  const at = plots.filter((p) => p.lineage === 'home' && p.id.endsWith(ends)).filter((p) => r() < part && open(p.x, p.z, 6));
  for (const p of at) reserve(p.x, p.z, 11, 13, p.rotY, a, c, true);
  return prop(id, a, c, (b) => {
    const L = new Layers();
    const q = rng(711);
    for (const p of at) {
      const f = frame(p.x, ground(p.x, p.z), p.z, p.rotY);
      for (const [x0, x1, z0, z1] of [[-5, 5, -6, -5.5], [-5, 5, 0, 0.5], [-5, -1, 5.5, 6], [1, 5, 5.5, 6], [-5, -4.5, -5.5, 6], [4.5, 5, -5.5, 6], [0, 0.5, -5.5, 0]] as const)
        for (let i = 0; i < 3; i++) {
          const k = q();
          if (k < 0.3) continue;
          const [u, v] = [i / 3, (i + 0.96) / 3];
          const long = x1 - x0 > z1 - z0;
          L.box(tint(P.fieldStone, (k - 0.6) * 0.09), f, long ? x0 + (x1 - x0) * u : x0, long ? x0 + (x1 - x0) * v : x1, -0.2, 0.1 + k * k * 0.75, long ? z0 : z0 + (z1 - z0) * u, long ? z1 : z0 + (z1 - z0) * v);
        }
      if (q() < 0.5) lowTree(L, 'bush', ...f(-2 + q() * 4, 0, -3), 0.8 + q(), q());
    }
    L.add(b);
  });
};
/** Folds of field stone with their flocks, dry walls along the fields, and graves lined with slabs. */
const folds = (id: string, a: number, c: number, at: P2[], lines: [P2, P2][], graves: P2[] = []): SiteProp => {
  const open = freeIn(a, c);
  return prop(id, a, c, (b) => {
    const L = new Layers();
    const r = rng(720);
    for (const [x, z] of at) {
      if (!open(x, z, 6)) continue;
      const rot = r() * 3;
      pen(L, frame(x, ground(x, z), z, rot), 9, 7);
      for (let i = 0; i < 7; i++) goat(L, frame(x + (r() - 0.5) * 4, ground(x, z), z + (r() - 0.5) * 3, r() * 6), HIDE[Math.floor(r() * 4)]);
    }
    for (const [[x0, z0], [x1, z1]] of lines) {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 4);
      for (let i = 0; i < n; i++) {
        const [k, t] = [r(), (i + 0.5) / n];
        const [x, z] = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
        if (k < 0.18 || !open(x, z, 2.2)) continue;
        L.box(tint(P.fieldStone, (k - 0.5) * 0.08), frame(x, ground(x, z), z, Math.atan2(-(z1 - z0), x1 - x0)), -2, 1.96, -0.4, 0.4 + k * 0.45, -0.28, 0.28);
      }
    }
    for (const [x, z] of graves) for (let i = 0; i < 8; i++) {
      const [gx, gz, rot] = [x + (i % 4) * 3.4 + (r() - 0.5), z + Math.floor(i / 4) * 4 + (r() - 0.5), 0.2 + r() * 0.3];
      if (!open(gx, gz, 1.6)) continue;
      const f = frame(gx, ground(gx, gz), gz, rot);
      L.box(P.limestone, f, -0.55, 0.55, -0.1, 0.2, -1.05, 1.05);
      if (r() < 0.5) L.heap(P.fieldStone, f, 0, 1.6, [[0.45, 0], [0.3, 0.4], [0, 0.55]], 6);
    }
    L.add(b);
  });
};
/** Tents: herders in the empty centuries, the people driven from their houses in 1858 and 1928, refugees from 1922. */
const camp = (id: string, a: number, c: number, at: P2[], kind: 'goat-hair' | 'ridge'): SiteProp =>
  prop(`tents-${id}`, a, c, (b) => {
    const open = freeIn(a, c);
    const L = new Layers();
    at.forEach(([x, z], i) => {
      if (!open(x, z, 4)) return;
      tent(b, [x, ground(x, z), z], kind === 'ridge' ? 0 : 0.2 + i * 0.25, kind === 'ridge' ? { kind, w: 4, d: 5, h: 2.4 } : { kind, w: 7.5, d: 4, h: 2.1 });
      if (i % 2 === 0) jars(L, frame(x + 3.4, ground(x + 3.4, z + 4), z + 4), 3);
    });
    L.add(b);
  });
const field = (x: number, z: number, nx: number, nz: number, s: number): P2[] => Array.from({ length: nx * nz }, (_, i) => [x + (i % nx) * s, z + Math.floor(i / nx) * s]);
/** Straight old trees at the great spring and the fountain, and some very old olives. */
const LONE: [number, number, LowTree | 'old', number, number, number][] = [
  [28, -28, 'street', 11, -2700, END], [74, -26, 'street', 12, -2700, END], [-214, 352, 'street', 11, 1540, END], [-176, 350, 'street', 9, 1540, END], [-20, 148, 'street', 9, 1010, 1800], [-10, 178, 'street', 8, 1340, 1896],
  [-128, 128, 'old', 5.4, 600, END], [-112, 128, 'old', 5, 600, END], [226, 180, 'old', 5.4, 600, END], [-262, 30, 'old', 5.6, 600, END], [-262, 200, 'old', 5, 600, END],
];
const lone = ([-2700, 600, 1010, 1340, 1540, 1896] as number[]).map((a, i, l) => {
  const c = l[i + 1] ?? END;
  return prop(`groves-old-${a}`, a, c, (b) => {
    const open = freeIn(a, c);
    const L = new Layers();
    LONE.forEach(([x, z, kind, h, from, to], k) => {
      if (from > a || to < c || !open(x, z, 3.4)) return;
      if (kind === 'old') oliveTree(b, h, [x, ground(x, z) - 0.1, z], { ancient: true, seed: k + 3 });
      else lowTree(L, kind, x, ground(x, z), z, h, (k * 0.37) % 1);
    });
    L.add(b);
  });
});

// ------------------------------------------------------------------ paved ground

/** Slabs of a square: a sheet a little over the ground, with darker courses. */
const paved = (id: string, a: number, c: number, x0: number, x1: number, z0: number, z1: number, color: number): SiteProp =>
  prop(`paving-${id}`, a, c, (b) => {
    const L = new Layers();
    const y = Math.max(ground(x0, z0), ground(x1, z1), ground((x0 + x1) / 2, (z0 + z1) / 2));
    L.box(color, frame(0, y, 0), x0, x1, -0.3, 0.07, z0, z1);
    for (let x = x0 + 4; x < x1; x += 4) L.box(tint(color, -0.05), frame(0, y, 0), x - 0.06, x + 0.06, 0.07, 0.075, z0, z1);
    for (let z = z0 + 4; z < z1; z += 4) L.box(tint(color, -0.05), frame(0, y, 0), x0, x1, 0.07, 0.076, z - 0.06, z + 0.06);
    L.add(b);
  });
const [SQ0, SQ1, SZ0, SZ1] = [127, 170, -386.5, -354.5];
const square = ([[1862, 1890], [1890, 1931], [1931, 1965], [1965, END]] as P2[]).map(([a, c]) =>
  prop(`square-${a}`, a, c, (b) => {
    const L = new Layers();
    const g = ground(148, -370) + 0.07;
    const grown = Math.min(1, 0.45 + (a - 1862) / 90);
    for (let x = SQ0 + 5; x < SQ1 - 2; x += 8.2) for (const z of [SZ0 + 4, SZ1 - 4]) lowTree(L, 'street', x, g, z, 8 * grown, (x * 0.13) % 1);
    for (const x of [SQ0 + 4, SQ1 - 4]) for (const z of [-376, -365]) lowTree(L, a < 1931 ? 'cypress' : 'street', x, g, z, 7 * grown, 0.4);
    // a round basin in the middle, benches, lamps
    L.heap(P.limestone, frame(148.5, g, -370.5), 0, 0, [[3, 0], [3, 0.6], [2.6, 0.6], [2.6, 0.3]], 14);
    L.heap(P.water, frame(148.5, g, -370.5), 0, 0, [[2.6, 0.42], [0, 0.42]], 14);
    L.heap(P.marble, frame(148.5, g, -370.5), 0, 0, [[0.35, 0.3], [0.25, 1.3], [0.9, 1.6], [0, 1.6]], 8);
    for (const [x, z] of [[140, -375], [157, -375], [140, -366], [157, -366]] as P2[]) L.box(P.oakDark, frame(x, g, z), -0.9, 0.9, 0.35, 0.45, -0.25, 0.25);
    for (const x of [136, 161]) lamp(b, a < 1931 ? 'gas' : 'modern', [x, g, -370.5], 0);
    if (a >= 1890) {
      // the kiosk for newspapers and tobacco
      const f = frame(131.5, g, -381.5);
      L.box(P.limewash, f, -1.1, 1.1, 0, 2.3, -1.1, 1.1);
      L.box(P.windowDark, f, -0.8, 0.8, 1, 1.9, 1.1, 1.13);
      L.box(P.linenSail, f, -1.8, 1.8, 2.3, 2.42, -1.8, 1.8);
    }
    L.add(b);
  }));

// ------------------------------------------------------------------ streets

const AVENUE: [number, number, number, number, number, LowTree, number, number][] = [
  [X.station, -346, X.station, -330, 1886, 'street', 8, 7], [X.harbour, -330, X.harbour, -90, 1875, 'cypress', 14, 7.6], [4, Z.quay, 410, Z.quay, 1925, 'street', 17, 6.4], [6, Z.coast, 408, Z.coast, 1935, 'street', 21, 5.9], [-640, -372, -130, -372, 1890, 'gum', 26, 8], [440, Z.isthmus, 640, Z.isthmus, 1935, 'pine', 24, 7.6],
];
const streetTrees = ([[1875, 1890], [1890, 1928], [1928, 1950], [1950, 1965], [1965, 1985], [1985, END]] as P2[]).map(([a, c]) =>
  prop(`trees-street-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(77)];
    const open = freeIn(a, c);
    for (const [x0, z0, x1, z1, since, kind, step, off] of AVENUE) {
      const D = Math.hypot(x1 - x0, z1 - z0);
      const [ux, uz] = [(x1 - x0) / D, (z1 - z0) / D];
      for (let t = step / 2; t < D; t += step)
        for (const s of [-1, 1]) {
          const [x, z, h, k] = [x0 + ux * t - uz * off * s, z0 + uz * t + ux * off * s, r(), r()];
          if (since > a + 1 || !open(x, z, 0.9)) continue;
          const young = Math.min(1, 0.4 + (a - since + 8) / 45);
          lowTree(L, kind, x, ground(x, z), z, { street: 5.4, cypress: 9, gum: 14, pine: 8 }[kind as 'gum'] * (0.85 + h * 0.3) * young, k);
        }
    }
    L.add(b);
  }));
/** Trees and shrubs in the yards of the new town and round the villas and hotels by the shore. */
const gardens = ([[1862, 1928], [1931, 1965], [1965, 1985], [1985, END]] as P2[]).map(([a, c]) => {
    const got: Planted[] = [];
    const r = rng(67);
    const open = freeIn(a, c);
    const zones: [number, number, number, number, number, number][] = [[4, 412, -436, -308, 1862, 7], [-56, -4, -436, -308, 1922, 8], [-420, -110, -458, -432, 1979, 9], [-548, -462, -424, -408, 1961, 8], [300, 410, -290, -262, 2005, 10], [120, 224, 40, 236, 1862, 10]];
    for (const [x0, x1, z0, z1, since, step] of zones) for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const [px, pz, k, h] = [x + (r() - 0.5) * 5, z + (r() - 0.5) * 5, r(), r()];
      if (since > a + 20 || k > 0.6 || (px > SQ0 - 4 && px < SQ1 + 4 && pz > SZ0 - 3 && pz < SZ1 + 3) || !open(px, pz, 2)) continue;
      const kind: LowTree = k < 0.12 ? 'cypress' : k < 0.3 ? 'citrus' : k < 0.38 ? 'palm' : k < 0.46 ? 'olive' : 'bush';
      got.push([kind, px, pz, { cypress: 7.5, citrus: 3.2, palm: 7, olive: 4, bush: 1.4 }[kind as 'palm'] * (0.8 + h * 0.4), h]);
    }
    return planted(`gardens-${a}`, a, c, got);
});

type Lane = [ax: number, az: number, bx: number, bz: number, off: number, since: number, until?: number];
const LANES: Lane[] = [
  [X.harbour, Z.quay + 8, X.harbour, 110, 1.7, -760, 1898], [X.harbour, Z.quay + 8, X.harbour, -90, 1.7, 1898], [48, Z.isthmus, 640, Z.isthmus, 1.7, -700], [-640, 151.2, -310, 160, 1.7, -700], [X.south, 70, X.south, 262, 1.7, -700], [X.south, 320, X.south, 314, 1.7, -700],
  [314, -40, 314, 150, 0.6, -2700, -760], [330, 330, 330, 256, 0.6, -2700, 1900],
  [-640, -372, -120, -372, 1.7, -1400], [6, Z.coast, 408, Z.coast, 1.7, 1862], [6, Z.quay, 408, Z.quay, 1.7, 1862], [6, Z.inland, 408, Z.inland, 1.1, 1950], [E1, 46, E1, 200, 0.5, -650, 1858], [E2, 46, E2, 200, 0.5, -650, 1858], [E3, 46, E3, 200, 0.5, -480, 1858],
];
type Ride = 'car' | 'bus' | 'lorry' | 'cart' | 'donkey' | 'coach' | 'tractor';
const PAINT = { old: [P.castIron, 0x5a2c26, 0x2f3f33, 0x6a624e], mid: [P.white, 0x9fb4bd, 0x7c8d6b, 0xc9bfa4, 0x9a3f31], now: [P.white, 0xb9bdbd, 0x4b4f54, 0x34506e, 0x8f2f2a, P.white, 0xd8d8d4] };
const traffic = (id: string, a: number, c: number, step: number, kind: (k: number) => Ride): SiteProp =>
  prop(`carts-${id}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(step * 13 + Math.abs(a))];
    const paint = a < 1950 ? PAINT.old : a < 1985 ? PAINT.mid : PAINT.now;
    for (const [ax, az, bx, bz, off, since, until = END] of LANES) {
      if (since > a + 6 || until < c) continue;
      const D = Math.hypot(bx - ax, bz - az);
      const [ux, uz] = [(bx - ax) / D, (bz - az) / D];
      for (let t = 10 + r() * step; t < D - 4; t += step * (0.55 + r() * 0.9)) {
        const s = r() < 0.5 ? 1 : -1; // they drive on the right
        const [x, z] = [ax + ux * t - uz * off * s, az + uz * t + ux * off * s];
        // clear of the gate, the level crossing and the arch
        if (uz && (Math.abs(z + 55) < 22 || Math.abs(z - Z.rail) < 9 || Math.abs(z - 249) < 8) || (a >= -480 && a < 760 && Math.abs(x - 241) < 7)) continue;
        const rot = Math.atan2(ux * s, uz * s);
        const y = ground(x, z) + 0.08;
        const f = frame(x, y, z, rot);
        const [k, q] = [kind(r()), r()];
        const color = paint[Math.floor(q * paint.length)];
        if (k === 'car') lowCar(L, f, color);
        else if (k === 'bus') bus(b, [x, y, z], rot, { modern: a >= 1985 });
        else if (k === 'lorry') lorry(L, f, color, [P.terracotta, P.concrete, mix(P.leaf, P.oliveLeaf, 0.4), P.white][Math.floor(q * 4)], a >= 1985 ? 6 : 3.6);
        else if (k === 'donkey') donkey(b, [x, y, z], rot, { panniers: true });
        else if (k === 'coach') coach(b, [x, y, z], rot, { horses: true });
        else if (k === 'tractor') tractor(b, [x, y, z], rot);
        else {
          cart(L, f, q < 0.6 ? [P.wheatRipe, P.linenSail, P.reedMat][Math.floor(q * 5)] : null);
          donkey(b, [x + Math.sin(rot) * 2.1, y, z + Math.cos(rot) * 2.1], rot);
        }
      }
    }
    L.add(b);
  });
/** Sets down a car, or on the slow lane now and then a lorry. */
const vehicle = (L: Layers, r: () => number, paint: number[]) => (x: number, y: number, z: number, rot: number, slow: boolean): void => {
  const f = frame(x, y + 0.06, z, rot);
  if (slow && r() < 0.4) lorry(L, f, paint[Math.floor(r() * paint.length)], [P.white, 0x3d6a8a, P.terracotta][Math.floor(r() * 3)], 7);
  else lowCar(L, f, paint[Math.floor(r() * paint.length)]);
};
/** On the motorway, on both its carriageways, and on the road to the south. */
const motorTraffic = (a: number, c: number, step: number): SiteProp =>
  prop(`cars-motorway-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(step)];
    const put = vehicle(L, r, a < 1985 ? PAINT.mid : PAINT.now);
    for (const s of [-1, 1])
      for (const lane of [3.8, 7.2, 10.7]) {
        for (let x = -640 + r() * step; x < 640; x += step * (0.4 + r() * 1.2)) put(x, Math.abs(x) < 170 ? motorwayY(x) : ground(x, Z.motorway) + 0.1, Z.motorway + s * lane, s > 0 ? Math.PI / 2 : -Math.PI / 2, lane > 10);
        if (a < 2008) continue;
        for (let z = JOIN_Z + 6 + r() * step; z < TUNNEL_Z - 6; z += step * (0.4 + r() * 1.2)) if (Math.abs(z - Z.torrent) > 34) put(X.viaduct + s * lane, southY(z), z, s > 0 ? Math.PI : 0, lane > 10);
      }
    L.add(b);
  });
/** On the two ways of the junction, each of two lanes; lorries keep to the right. */
const junctionTraffic = prop('cars-junction', 2008, END, (b) => {
  const [L, r] = [new Layers(), rng(47)];
  const [put, step] = [vehicle(L, r, PAINT.now), 46];
  for (const pts of SLIPS) for (const lane of [2.4, 6.1]) {
    let next = r() * step;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      const [ux, uz] = [(q.x - p.x) / d, (q.z - p.z) / d];
      for (; next < d; next += Math.max(13, step * (0.4 + r() * 1.2))) put(p.x + ux * next - uz * lane, p.y + ((q.y - p.y) * next) / d, p.z + uz * next + ux * lane, Math.atan2(ux, uz), lane > 5);
      next -= d;
    }
  }
  L.add(b);
});
/** Cars standing at the kerbs of the new town. */
/** The lamp poles of the streets by the sea stand every 43 m from x 14 (railway.ts). */
const atPole = (x: number) => Math.abs(((((x - 14) % 43) + 64.5) % 43) - 21.5) < 3.6;
const parked = (a: number, c: number, part: number): SiteProp =>
  prop(`cars-parked-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(part * 100)];
    const paint = a < 1985 ? PAINT.mid : PAINT.now;
    for (const [z, off] of [[Z.quay, 4], [Z.coast, 4], [Z.inland, 3.3]] as const)
      for (let x = 8; x < 406; x += 5.8) {
        const [k, s, q] = [r(), r() < 0.5 ? -1 : 1, r()];
        if (k > part || AVENUES.some((v) => Math.abs(v - x) < 9) || atPole(x)) continue;
        lowCar(L, frame(x, 0.06 + ground(x, z), z + s * off, s > 0 ? Math.PI / 2 : -Math.PI / 2), paint[Math.floor(q * paint.length)]);
      }
    L.add(b);
  });
/** Sunshades on the beach under the hotel and before the rooms to let. */
const beach = prop('beach-shades', 1965, END, (b) => {
  const [L, r] = [new Layers(), rng(9)];
  const hues = [P.reedMat, P.white, 0x3d7a96, P.reedMat];
  for (const [x0, x1] of [[-556, -454], [-410, -140]] as P2[])
    for (let x = x0; x < x1; x += 6.2) for (const d of [3.2, 7]) {
      const [k, q] = [r(), r()];
      if (k > 0.62) continue;
      const px = x + q * 2;
      let z = -486;
      while (z < -455 && inland(px, z) < d) z += 0.5;
      const y = ground(px, z);
      if (y > 0.6 || (px > -420 && z > -461) || (px < BLUFF.x + 40 && z > BLUFF.z - 21)) continue;
      const f = frame(px, y, z);
      L.box(P.oak, f, -0.04, 0.04, 0, 2.1, -0.04, 0.04);
      L.heap(hues[Math.floor(q * 4)], f, 0, 0, [[1.35, 1.85], [0, 2.35]], 8);
      L.heap(tint(P.reedMat, -0.08), f, 0, 0, [[0, 2.33], [1.35, 1.84]], 8);
      for (const s of [-0.9, 0.9]) L.box(P.white, f, s - 0.3, s + 0.3, 0.25, 0.33, -0.9, 0.9);
    }
  L.add(b);
});
/** Masts of the telephone companies. */
const masts = prop('poles-mobile', 1998, END, (b) => {
  const L = new Layers();
  for (const [x, z, h] of [[-118, -300 + 24, 28], [600, 250, 30]] as const) {
    const f = frame(x, ground(x, z), z);
    L.box(P.steel, f, -0.35, 0.35, 0, h * 0.5, -0.35, 0.35);
    L.box(P.steel, f, -0.2, 0.2, h * 0.5, h, -0.2, 0.2);
    for (const [u, v] of [[0.7, 0], [-0.7, 0], [0, 0.7]]) L.box(P.white, f, u - 0.15, u + 0.15, h - 2.4, h - 0.4, v - 0.15, v + 0.15);
    L.box(P.concrete, f, 1.6, 4, 0, 2.2, -1, 1);
  }
  L.add(b);
});
export const sceneryProps: SiteProp[] = [
  ...orchards, ...vineyards, drying, crags, ...knollScrub, ...hillTrees, ...ward, ...yards, ...oldGardens, ...floors, ...flocks,
  camp('herders', -1040, -950, [[180, 100], [196, 112], [-200, 190]], 'goat-hair'),
  camp('empty-century', -140, 10, [[-20, 160], [-2, 166], [150, 150]], 'goat-hair'),
  camp('1858', 1858, 1860, field(20, -372, 6, 2, 9), 'ridge'),
  camp('refugees', 1922, 1925, field(-52, -376, 6, 4, 8), 'ridge'),
  camp('1928', 1928, 1931, field(300, -326, 9, 2, 8), 'ridge'),
  ...lone,
  paved('forum', 20, 600, -76, 70, 142.5, 190, tint(P.limestone, -0.02)),
  paved('square', 1862, END, SQ0, SQ1, SZ0, SZ1, P.paving),
  paved('market', 1889, END, 240.5, 290.5, -353.6, -351.8, P.paving),
  ...square, ...streetTrees, ...gardens,
  traffic('first', -2700, -760, 90, () => 'donkey'),
  traffic('ancient', -760, 600, 85, (k) => (k < 0.6 ? 'donkey' : 'cart')),
  traffic('middle', 600, 1858, 110, (k) => (k < 0.85 ? 'donkey' : 'cart')),
  traffic('coaches', 1858, 1922, 75, (k) => (k < 0.3 ? 'coach' : k < 0.7 ? 'cart' : 'donkey')),
  traffic('thirties', 1922, 1950, 62, (k) => (k < 0.3 ? 'car' : k < 0.42 ? 'bus' : k < 0.58 ? 'lorry' : k < 0.8 ? 'cart' : 'donkey')),
  traffic('fifties', 1950, 1969, 56, (k) => (k < 0.45 ? 'car' : k < 0.6 ? 'bus' : k < 0.8 ? 'lorry' : k < 0.9 ? 'tractor' : 'donkey')),
  traffic('seventies', 1969, 1985, 46, (k) => (k < 0.72 ? 'car' : k < 0.8 ? 'bus' : k < 0.93 ? 'lorry' : 'tractor')),
  traffic('today', 1985, END, 34, (k) => (k < 0.84 ? 'car' : k < 0.9 ? 'bus' : 'lorry')),
  motorTraffic(1969, 1990, 80), motorTraffic(1990, 2008, 50), motorTraffic(2008, END, 46),
  parked(1960, 1985, 0.25), parked(1985, END, 0.55),
  beach, masts,
  ...southBank,
  footings('footings-old-town', 660, 1050, '-a', 0.42),
  footings('footings-medieval', 1470, 1680, '-m', 0.7),
  folds('folds-first', -1050, -950, [[250, 128], [236, 66], [206, 176], [150, 118], [-190, 210]], [[[262, 122], [200, 122]], [[200, 122], [200, 180]], [[256, 64], [214, 58]], [[150, 90], [150, 140]]], [[232, 142], [170, 60], [300, 122]]),
  folds('folds-thin', 660, 1050, [[190, 176], [148, 66], [-210, 180], [60, 220], [-90, 214]], [[[126, 150], [214, 150]], [[142, 206], [142, 236]], [[126, 104], [166, 104]], [[-240, 180], [-160, 180]], [[20, 226], [100, 226]]], [[-52, -166], [-60, 108]]),
  folds('folds-late', 1400, 1680, [[196, 104], [148, 216], [-206, 180], [40, 160], [258, 150]], [[[126, 104], [160, 104]], [[182, 62], [218, 62]], [[-240, 182], [-160, 182]], [[128, 180], [160, 180]], [[60, 200], [60, 236]]]),
  camp('knoll', -1050, -950, [[296, 128], [306, 118], [240, 100]], 'goat-hair'),
  junctionTraffic,
];
