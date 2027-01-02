import { P, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { waysOf } from './highways';
import { CORNICHE, ISLAND, X, Z, ground, wet } from './plan';
import { block } from './fronts';
import { Layers, awning, bricks, frame, goat, jars, pen, straw } from './small';
import { free, reserve, rng } from './taken';
import { tree } from './trees';

/*
 * Places that are made of no plots: the huts and the landings of the island, the market place, the promenade of 1956, the round
 * place on the avenue, the traffic lights, the town's gate on the main road, and the new town in the desert.
 */
const END = 2026;
const prop = (id: string, since: number | undefined, until: number | undefined, build: (L: Layers) => void): SiteProp => {
  const p: SiteProp = { id, build(b) { const L = new Layers(); build(L); L.add(b); } };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};

// ------------------------------------------------------------------ the island
const HUTS: [number, number, number][] = [[-52, 3, 0.3], [-40, -6, 1.2], [48, 4, -0.4]];
const FARMS: [number, number, number][] = [[-48, 0, 0.1], [46, 2, 3]];
for (const [u, v] of HUTS) reserve(ISLAND.x + u, ISLAND.z + v, 11, 9, 0, -3500, 1905);
for (const [u, v] of FARMS) reserve(ISLAND.x + u, ISLAND.z + v, 16, 15, 0, 1984, END);
const landings = (L: Layers): void => {
  // a few planks on posts at both sides of the island, and a flat boat drawn up
  for (const [x, side] of [[ISLAND.x - 70, 1], [ISLAND.x + 62, -1]] as const) {
    let z = ISLAND.z;
    while (wet(x, z) > 1.5 && Math.abs(z - ISLAND.z) < 40) z += side * 0.5;
    const f = frame(x, 0, z, side > 0 ? 0 : Math.PI);
    L.box(P.palmLog, f, -0.9, 0.9, -0.5, -0.38, -2.5, 6);
    for (const q of [-0.8, 0.8]) for (const s of [2.5, 5.7]) L.box(P.palmLog, f, q - 0.1, q + 0.1, -2.6, -0.3, s - 0.1, s + 0.1);
  }
};
const island: SiteProp[] = [
  prop('huts-island', undefined, 1905, (L) => {
    landings(L);
    for (const [u, v, rot] of HUTS) {
      const [x, z] = [ISLAND.x + u, ISLAND.z + v];
      const f = frame(x, ground(x, z) - 0.05, z, rot);
      L.box(P.reedMat, f, -2, 2, 0, 1.9, -1.6, 1.6);
      const T = L.of(mix(P.reedMat, P.palmLog, 0.35));
      for (const s of [-1, 1]) {
        const e: Vec3[] = [f(-2.3, 1.7, s * 2), f(2.3, 1.7, s * 2), f(2.3, 2.9, 0), f(-2.3, 2.9, 0)];
        if (s > 0) T.quad(e[0], e[1], e[2], e[3]);
        else T.quad(e[3], e[2], e[1], e[0]);
      }
      for (const s of [-1, 1]) L.of(P.reedMat).tri(f(s * 2, 1.9, s * 1.6), f(s * 2, 1.9, -s * 1.6), f(s * 2, 2.85, 0));
      L.of(P.windowDark).quad(f(-0.5, 0, 1.64), f(0.4, 0, 1.64), f(0.4, 1.6, 1.64), f(-0.5, 1.6, 1.64));
      pen(L, frame(x + 5.2, ground(x + 5, z) - 0.05, z, rot), 3.4, 3.2, P.reedMat, 1);
    }
  }),
  // (two brick houses since the river no longer floods the island: a typical choice)
  prop('huts-island-late', 1984, undefined, (L) => {
    landings(L);
    const r = rng(77);
    for (const [u, v, rot] of FARMS) {
      const [x, z] = [ISLAND.x + u, ISLAND.z + v];
      const f = frame(x, ground(x, z) - 0.05, z, rot);
      L.box(mix(0xa85a44, P.desertSand, 0.12), f, -4, 4, -0.5, 3.2, -4, 3);
      L.box(P.concreteRaw, f, -4.2, 4.2, 3.2, 3.42, -4.2, 3.2);
      for (const q of [-2.4, 0, 2.4]) L.box(q ? P.windowDark : P.hajjBlue, f, q - 0.5, q + 0.5, q ? 1 : 0, 2.2, 3, 3.05);
      bricks(L, frame(x + 6, ground(x + 6, z), z + 2, rot), 0xa85a44);
      tree(L, frame(x - 6, ground(x - 6, z), z + 1), 0, 0, 9, 'palm', r());
    }
  }),
];

// ------------------------------------------------------------------ the market place by the mosque
const market = prop('stalls-market', 690, undefined, (L) => {
  const r = rng(641);
  for (let i = 0; i < 9; i++) {
    const [x, z] = [25 + (i % 3) * 5.6 + r(), -59.4 + Math.floor(i / 3) * 4.3 + r() * 0.5];
    if (!free(x, z, 1.2, 1840, 1841)) continue;
    const f = frame(x, ground(x, z), z, r() * 0.3);
    awning(L, f, 3.6, 2.4, [P.linenSail, P.reedMat, P.khedivalOchre, mix(P.linenSail, P.reliefRed, 0.5)][i % 4], 2.1);
    L.box(P.palmLog, f, -1.4, 1.4, 0, 0.7, -0.5, 0.5);
    for (let k = 0; k < 3; k++) L.heap([P.wheatRipe, P.terracotta, P.berseemGreen, P.khedivalOchre][(i + k) % 4], f, -0.9 + k * 0.9, 0, [[0.4, 0.7], [0, 1.1]], 5);
    if (i % 3 === 0) jars(L, frame(x + 2.3, ground(x + 2.3, z), z), 4);
  }
});

/*
 * The square where the governors' halls stood lies open twice: from about 700 BC until the Romans' council house, and from
 * about 1050 until the Ottoman officer's court. It is used as such ground is: pens, straw and bins, then the weekly market (typical choices).
 */
const SQUARE = { x0: -60, x1: -24, z0: -53, z1: -26 };
const square = (id: string, since: number, until: number, stalls: boolean): SiteProp => prop(id, since, until, (L) => {
  const r = rng(since + 9000);
  const at = (x: number, z: number, rot = 0) => frame(x, ground(x, z) + 0.02, z, rot);
  let i = 0;
  for (let x = SQUARE.x0 + 3; x < SQUARE.x1 - 2; x += stalls ? 5.4 : 7) for (let z = SQUARE.z0 + 3; z < SQUARE.z1 - 2; z += stalls ? 5.6 : 6.6) {
    i++;
    const [u, v, k] = [x + (r() - 0.5) * 1.2, z + (r() - 0.5), r()];
    if (k < (stalls ? 0.24 : 0.36)) continue;
    const f = at(u, v, (r() - 0.5) * 0.3);
    if (stalls && k < 0.72) {
      awning(L, f, 3.4, 2.3, [P.linenSail, P.reedMat, mix(P.linenSail, P.hajjBlue, 0.45), P.khedivalOchre][i % 4], 2.1);
      for (let q = 0; q < 3; q++) L.heap([P.wheatRipe, P.terracotta, P.berseemGreen, P.caneGreen][(i + q) % 4], f, -1 + q, 0.1, [[0.45, 0], [0.3, 0.3], [0, 0.45]], 5);
    } else if (k < 0.8) { pen(L, f, 4.6, 3.6); goat(L, at(u - 0.7, v + 0.4, k * 30), P.linenSail); goat(L, at(u + 0.8, v - 0.3, k * 50), mix(P.nileMud, P.oakDark, 0.4)); }
    else if (k < 0.9) jars(L, f, 7);
    else straw(L, f, 1);
  }
  for (const [x, z] of [[-27, -50], [-57, -30], [-29, -29]]) tree(L, at(x, z), 0, 0, 8, stalls && x < -50 ? 'fig' : 'palm', r());
});

// ------------------------------------------------------------------ the promenade
const TILE = mix(P.stuccoIvory, P.terracotta, 0.3);
const promenade = prop('paving-promenade', 1956, undefined, (L) => {
  const pts = CORNICHE.filter(([x]) => x > -225 && x < 452);
  let run = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const d = Math.hypot(bx - ax, bz - az);
    // (on the river's side: to the left of the way toward +x)
    const [nx, nz] = [(bz - az) / d, -(bx - ax) / d];
    const mid: [number, number] = [(ax + bx) / 2 + nx * 8, (az + bz) / 2 + nz * 8];
    if (!free(mid[0], mid[1], 2.1, 1956, END) || !free(ax + nx * 8, az + nz * 8, 2, 1956, END) || !free(bx + nx * 8, bz + nz * 8, 2, 1956, END)) continue;
    const q = (x: number, z: number, o: number, y: number): Vec3 => [x + nx * o, ground(x + nx * o, z + nz * o) + y, z + nz * o];
    L.of(TILE).quad(q(ax, az, 5.5, 0.17), q(bx, bz, 5.5, 0.17), q(bx, bz, 9.4, 0.17), q(ax, az, 9.4, 0.17));
    L.of(tint(TILE, -0.06)).quad(q(bx, bz, 9.4, 0.17), q(bx, bz, 9.4, -0.5), q(ax, az, 9.4, -0.5), q(ax, az, 9.4, 0.17));
    const R = L.of(P.hajjBlue);
    for (const y of [0.55, 1.05]) {
      const e = [q(ax, az, 9.25, y), q(bx, bz, 9.25, y), q(bx, bz, 9.25, y + 0.09), q(ax, az, 9.25, y + 0.09)] as const;
      R.quad(e[0], e[1], e[2], e[3]);
      R.quad(e[3], e[2], e[1], e[0]);
    }
    L.box(P.limewashNile, frame(ax + nx * 9.25, ground(ax + nx * 9.25, az + nz * 9.25), az + nz * 9.25), -0.18, 0.18, 0, 1.25, -0.18, 0.18);
    if (run++ % 3 === 0) {
      const g = frame(mid[0], ground(...mid) + 0.17, mid[1], Math.atan2(nx, nz));
      L.box(P.limewashNile, g, -0.9, 0.9, 0.3, 0.42, -0.2, 0.25);
      for (const s of [-0.7, 0.7]) L.box(P.concreteRaw, g, s - 0.1, s + 0.1, 0, 0.3, -0.18, 0.22);
    }
  }
});

// ------------------------------------------------------------------ the round place, the lights, the gate
const KERB = P.limewashNile;
/** A round place with a small monument (typical choice: no source for the year or the form). */
const circle = prop('paving-circle', 1960, undefined, (L) => {
  const f = frame(X.avenue, 0.02, Z.railStreet);
  L.heap(0x4c4e52, f, 0, 0, [[12.4, 0.07], [12.2, 0.1], [0, 0.11]], 28);
  L.heap(KERB, f, 0, 0, [[4.3, 0.1], [4.3, 0.32], [4, 0.32]], 20);
  L.heap(P.berseemGreen, f, 0, 0, [[4, 0.3], [2.6, 0.5], [0, 0.55]], 16);
  L.box(P.cliffLimestone, f, -1.1, 1.1, 0.4, 1.5, -1.1, 1.1);
  L.heap(P.cliffLimestone, f, 0, 0, [[0.75, 1.5], [0.45, 8], [0, 8.8]], 4);
});
/** Traffic lights where the barrage's road meets the canal road (1985: typical choice). */
const lights = prop('poles-lights', 1985, undefined, (L) => {
  for (const [sx, sz, rot] of [[-1, -1, 0], [1, 1, Math.PI], [1, -1, -Math.PI / 2], [-1, 1, Math.PI / 2]] as const) {
    const [x, z] = [X.barrage + sx * 7.1, Z.canalRoad + sz * 5.4];
    const f = frame(x, ground(x, z), z, rot);
    L.box(P.steel, f, -0.07, 0.07, 0, 3.4, -0.07, 0.07);
    L.box(P.castIron, f, -0.2, 0.2, 2.5, 3.5, 0.07, 0.3);
    for (const [y, c] of [[3.25, 0xc8352b], [2.95, 0xd9a92e], [2.65, 0x2fae6a]] as const) L.of(c).quad(f(-0.11, y - 0.11, 0.32), f(0.11, y - 0.11, 0.32), f(0.11, y + 0.11, 0.32), f(-0.11, y + 0.11, 0.32));
  }
});
/** The gate over the main road at the town's edge, in the manner of a temple's; built over in pale stone in 2019 (both years typical choices). */
const gate = (id: string, since: number, until: number | undefined, c: number): SiteProp => prop(id, since, until, (L) => {
  const w = waysOf(1985).find((q) => q.id === 'agri')!;
  const s = w.line.beside(556, -143).s;
  const p = w.line.at(s);
  const f = frame(p.x, 0, p.z, Math.atan2(p.tx, p.tz));
  const half = w.outer(1, s) + 1;
  for (const k of [-1, 1]) {
    L.box(c, f, k * (half + 1.3) - 1.3, k * (half + 1.3) + 1.3, -0.5, 8.6, -1, 1);
    L.box(tint(c, 0.05), f, k * (half + 1.3) - 1.6, k * (half + 1.3) + 1.6, 8.6, 9.2, -1.3, 1.3);
    for (const q of [-1.03, 1.03]) L.box(P.egyptianBlue, f, k * (half + 1.3) - 0.5, k * (half + 1.3) + 0.5, 2, 6.8, q - 0.03, q + 0.03);
  }
  L.box(c, f, -half - 0.1, half + 0.1, 6.6, 8.2, -0.8, 0.8);
  L.box(P.khedivalOchre, f, -half * 0.7, half * 0.7, 6.9, 7.9, -0.84, 0.84);
});

// ------------------------------------------------------------------ the new town
/*
 * New towns were laid out on the sand beside the old ones so that no more fields need be built on; that of Qena was decreed
 * in 2000. Wide streets, pale blocks of five and six floors, and for years more empty plots than houses. The years
 * of each part are typical choices.
 */
const SITES: [number, number, number][] = [
  [562, 252, 2011], [590, 252, 2011], [616, 252, 2014], [562, 285, 2014], [592, 285, 2017], [617, 285, 2011],
  [658, 216, 2014], [658, 236, 2011], [680, 238, 2017], [658, 284, 2011], [680, 284, 2014], [658, 306, 2017], [596, 214, 2017], [618, 216, 2014],
  [752, 216, 2019], [782, 214, 2022], [812, 218, 2019], [752, 244, 2022], [782, 242, 2019], [812, 246, 2022], [842, 240, 2019], [752, 268, 2022],
];
const CREAM = [0xe3d6b4, 0xd9c594, 0xe8dfc8, 0xcfae7c];
for (const [x, z, y] of SITES) reserve(x, z - 1, 22, 16, 0, y, END);
const blocks = [2011, 2014, 2017, 2019, 2022].map((year) => prop(`new-town-${year}`, year, undefined, (L) => {
  const r = rng(year);
  for (const [x, z, y] of SITES) {
    if (y !== year) continue;
    const g = ground(x, z);
    block(L, frame(x, g, z + 6), 19, 11.5, 5 + (Math.floor(x) % 2), CREAM[Math.floor(r() * 4)], r);
    // sand blown against the walls
    L.heap(P.desertSand, frame(x - 9, g - 0.1, z + 7), 0, 0, [[3.6, 0], [1.6, 0.5], [0, 0.6]], 7, 0.5);
  }
}));
reserve(606, 296, 15, 11, 0, 2014, END);
const services = prop('new-town-services', 2014, undefined, (L) => {
  // a small mosque, and the tank on its shaft that stands over every such town
  const f = frame(606, ground(606, 296), 296);
  const w = P.stuccoIvory;
  L.box(w, f, -5, 5, -0.4, 5, -4, 4);
  L.heap(w, f, 0, 0, [[3, 5], [3, 6], [2.3, 7.8], [0, 9]], 10);
  L.box(w, f, 5.2, 6.8, -0.4, 15, -4, -2.4);
  L.heap(w, f, 6, -3.2, [[0.9, 15], [0.6, 17.5], [0, 20]], 6);
  for (const u of [-3, 0, 3]) L.box(u ? P.windowDark : P.oakDark, f, u - 0.6, u + 0.6, u ? 1.2 : 0, 3.4, 4, 4.05);
  const t = frame(540, ground(540, 250), 250);
  L.heap(P.concreteRaw, t, 0, 0, [[1.7, -0.3], [1.3, 17], [4.4, 20.5], [4.4, 24], [0, 25.4]], 10);
});

export const placeProps: SiteProp[] = [...island, market, square('stalls-square-early', -690, 145, false), square('stalls-square', 1060, 1612, true), promenade, circle, lights, gate('town-gate', 1986, 2019, P.silsilaSandstone), gate('town-gate-late', 2019, undefined, mix(P.cliffLimestone, P.white, 0.3)), ...blocks, services];
