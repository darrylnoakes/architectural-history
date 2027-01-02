import { P, car, keiTruck, mix, pine, stoneLantern, tint, utilityPole, vendingMachine, type Builder, type SiteProp } from '@ah/kit';
import { bamboo, soup } from '../lineages/farm/shared';
import { bicycles, marukoBune, smallBoat } from '../lineages/station/shared';
import { roads } from './roads';
import { highways, relief } from './highway';
import { dryLand } from './taken';
import { CASTLE, FOUNDED, HIGHWAY, PYLONS, SPIT, WATER, X, Z, highwayX, quay, shore } from './plan';
import { CHANNELS, FILLED, RING } from './water';
import { Layers, frame, type Fr } from './small';
import { parked } from './yards';

/*
 * The things in the landscape that are not plots, water, rails or fields, by age: boats and fish traps
 * on the lake, the shrine's grove and its road, the pines of the
 * highway and the castle hill, the cherry trees of the park, wells and lanterns, then telegraph poles,
 * lamps, wires, bicycles, cars, vending machines and signs.
 *
 * All cheap: boxes and small trees merged by material. Posts are set out along the streets by `along`,
 * which leaves out any spot in the mouth of another street, over water or on the railway, so nothing
 * here has to be moved when a street is.
 */

type P2 = [number, number];
type P3 = [number, number, number];
const prop = (id: string, since: number | undefined, until: number | undefined, build: (b: Builder) => void): SiteProp => {
  const p: SiteProp = { id, build: (b) => build(b) };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};

// ------------------------------------------------------------------ where things may stand

/** Half of what is kept clear: the carriageway, and on a street with pavements most of these too. */
const HALF = { main: 4.6, lane: 2.6, path: 1.5, highway: 8 };
const halfOf = (r: (typeof roads)[number]) => (r.width ? r.width / 2 + 0.1 : r.pavement === false && r.kind === 'main' ? 3.6 : HALF[r.kind]);
function toRoad(x: number, z: number, margin = 0): boolean {
  for (const r of roads) {
    if ((r.until ?? Infinity) <= 1608) continue;
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [ax, az] = r.pts[i];
      const [bx, bz] = r.pts[i + 1];
      const l2 = (bx - ax) ** 2 + (bz - az) ** 2;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
      if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < halfOf(r) + margin) return true;
    }
  }
  return false;
}
/** The land of the national road, the toll road, the expressway and the ring road. */
const bought = highways.get(2004)!.clearings(relief, -2);
const onHighway = (x: number, z: number) => bought.some((c) => Math.hypot(c.x - x, c.z - z) < c.r);
const wet = (x: number, z: number, m = 1.5) => (x < 330 && Math.abs(z) < 21) || !dryLand(x, z, 6) || CHANNELS.some((c) => x > c.dig.x0 - m && x < c.dig.x1 + m && z > c.dig.z0 - m && z < c.dig.z1 + m);
const free = (x: number, z: number, m = 0) => !toRoad(x, z, m) && !wet(x, z) && !(x > 286 && x < 305) && !onHighway(x, z);

/** Points along a street: `axis` is the way it runs, `line` its middle, `side` the offset. */
export function along(axis: 'x' | 'z', line: number, u0: number, u1: number, step: number, side: number, skip: P2[] = []): P2[] {
  const out: P2[] = [];
  for (let u = u0; u <= u1; u += step) {
    const p: P2 = axis === 'x' ? [u, line + side] : [(line === HIGHWAY && u > 350 ? highwayX(u) : line) + side, u];
    if (free(...p) && !skip.some(([a, c]) => u > a && u < c)) out.push(p);
  }
  return out;
}
const facing = (axis: 'x' | 'z', side: number) => (axis === 'x' ? (side > 0 ? Math.PI : 0) : side > 0 ? -Math.PI / 2 : Math.PI / 2);

// ------------------------------------------------------------------ the lake

/** A fish trap (eri): rows of stakes and reed screens standing in shallow water, an arrow pointing out from the shore. */
function eri(b: Builder, x: number, z: number, k: number): void {
  const reed = mix(P.reed, P.wattle, 0.5);
  const run = (ax: number, az: number, bx: number, bz: number) => {
    b.beam([ax, WATER + 0.35, az], [bx, WATER + 0.35, bz], 0.06, 1.1, reed, { jitter: false });
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 4));
    for (let i = 0; i <= n; i++) b.box(0.12, 3.6, 0.12, tint(reed, -0.12), { at: [ax + ((bx - ax) * i) / n, WATER - 2.2, az + ((bz - az) * i) / n], jitter: false });
  };
  run(Math.max(x + 34 * k, shore(z) - 2), z, x, z);
  for (const s of [-1, 1]) {
    run(x + 9 * k, z + s * 13 * k, x - 9 * k, z + s * 1.2);
    run(x + 9 * k, z + s * 13 * k, x + 4 * k, z + s * 8 * k);
    run(x - 7 * k, z + s * 6 * k, x - 16 * k, z + s * 0.8);
  }
}

/** Where a boat can float: out from the shore, and off the spit. */
const afloat = (x: number, z: number): number => (z > 22 && z < 58 && x > -312 ? Math.min(x, -314) : Math.min(x, shore(z) - 15));

/** Beds of reeds in the shallows of the bays, thick in some places, with gaps where boats are drawn up. */
const reedBeds = prop('reeds', undefined, undefined, (b) => {
  const beds: [number[], number][] = [[[], mix(P.reed, P.paddyGreen, 0.5)], [[], mix(P.reed, P.paddyGreen, 0.25)]];
  for (let z = -560; z < 560; z += 1.5) {
    if (quay(z) > 0.02 || Math.sin(z / 31) + Math.sin(z / 13 + 2) < 0) continue;
    if (Math.abs(z) < 26 || (z > -342 && z < -288) || (z > -178 && z < -150) || (z > -82 && z < -58)) continue;
    const rows = 2 + Math.round(1.5 * (Math.sin(z / 31) + Math.sin(z / 13 + 2)));
    for (let i = 0; i < rows; i++) {
      const x = shore(z) - 7.5 - i * 2.3 - b.range(0, 2.2);
      const h = b.range(1.8, 2.8);
      const w = b.range(0.6, 1.15);
      const y = Math.max(relief(x, z), WATER - 0.5) - 0.1;
      const a = b.range(0, Math.PI);
      const [dx, dz] = [Math.cos(a) * w, Math.sin(a) * w];
      beds[i % 2][0].push(x - dx, y, z - dz, x + dx, y, z + dz, x + dx * 0.7, y + h, z + dz * 0.7, x + dx, y, z + dz, x - dx, y, z - dz, x - dx * 0.7, y + h * 0.92, z - dz * 0.7);
    }
  }
  for (const [pos, color] of beds) soup(b, pos, color);
});

/** The edge of the lake: strips laid over the ground, each a distance out from the shore line and a height (null: on the ground). */
function shoreStrips(b: Builder, runs: P2[], rows: [number, number | null, number][]): void {
  const L = new Layers();
  for (const [z0, z1] of runs) {
    const n = Math.max(1, Math.round((z1 - z0) / 2.6));
    const at = (k: number, i: number): P3 => {
      const z = z0 + ((z1 - z0) * k) / n;
      const x = shore(z) - rows[i][0];
      return [x, rows[i][1] ?? relief(x, z) + 0.06, z];
    };
    for (let k = 0; k < n; k++) for (let i = 0; i + 1 < rows.length; i++) L.of(rows[i][2]).quad(at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i));
  }
  L.add(b);
}
const SAND = 0xd8c9a0;
const strand: [number, number | null, number][] = [[-3.5, null, mix(SAND, P.grass, 0.35)], [-0.5, null, SAND], [3, null, tint(SAND, 0.02)], [6.5, null, mix(SAND, P.mud, 0.3)], [10.5, null, SAND]];
/** Dressed stone under the castle and at the harbour; sloping concrete in the 1980s, when a road and a bank were built along the lake. */
const wall = (face: number, top: number, turf: number): [number, number | null, number][] => [[-2, 0.1, turf], [8.2, 0.12, top], [9, 0.12, face], [10, -1.8, face]];
const castleShore: P2[] = [[-292, -172], [-156, -148]];
const banked: P2[] = [[134, 192], [268, 420]];
const shores: SiteProp[] = [
  prop('shore-sand', undefined, undefined, (b) => {
    shoreStrips(b, [[-600, -388], [-286, -286], [36, 56], [420, 560]].filter(([a, c]) => c > a) as P2[], strand);
    // the spit
    const L = new Layers();
    for (let i = 0; i + 1 < SPIT.length; i++) for (let k = 0; k < 3; k++) {
      const p = (t: number, s: number): P3 => {
        const [a, c] = [SPIT[i], SPIT[i + 1]];
        const [x, z] = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t + s * 0.95 * (a[2] + (c[2] - a[2]) * t)];
        return [x, relief(x, z) + 0.07, z];
      };
      for (const [s0, s1] of [[-1, -0.5], [-0.5, 0], [0, 0.5], [0.5, 1]]) L.of(tint(SAND, Math.abs(s0 + s1) > 1 ? -0.04 : 0.01)).quad(p(k / 3, s0), p(k / 3, s1), p((k + 1) / 3, s1), p((k + 1) / 3, s0));
    }
    L.add(b);
  }),
  prop('shore-sand-castle', undefined, FOUNDED + 4, (b) => shoreStrips(b, castleShore, strand)),
  prop('shore-sand-south', undefined, 1986, (b) => shoreStrips(b, banked, strand)),
  prop('shore-edge-castle', FOUNDED + 4, undefined, (b) => shoreStrips(b, castleShore, wall(P.ishigaki, tint(P.ishigaki, 0.04), mix(P.grass, P.moss, 0.35)))),
  prop('shore-edge-concrete', 1986, undefined, (b) => shoreStrips(b, banked, wall(P.concrete, P.concreteWhite, P.grass))),
];

const small = (b: Builder, list: [number, number, number][], load = false) => list.forEach(([x, z, r], i) => smallBoat(b, [x < -235 ? afloat(x, z) : x, WATER - 0.12, z], r, { L: 5.5 + (i % 3) * 0.6, load: load && i % 2 === 0 }));
const lake: SiteProp[] = [
  reedBeds,
  prop('boats-early', undefined, 900, (b) => small(b, [[-252, 40, 0.4], [-262, -96, 1.8], [-300, 10, 2.8], [-330, -210, 0.9], [-280, 170, -0.5]])),
  prop('boats-traps', 700, 1970, (b) => {
    eri(b, -318, 58, 1);
    eri(b, -312, -470, 1.1);
    eri(b, -330, 330, 1.2);
  }),
  prop('boats-traps-late', 1970, undefined, (b) => eri(b, -330, 400, 1.1)),
  prop('boats-landing', 900, FOUNDED + 7, (b) => {
    marukoBune(b, afloat(-262, -60), -60, 2.7, { sail: true, load: true });
    marukoBune(b, -330, 70, 0.4, { sail: true });
    marukoBune(b, -390, -160, -0.5, { sail: true, load: true });
    small(b, [[-256, 30, 0.2], [-300, -250, 1.2]]);
  }),
  prop('boats-harbour', FOUNDED + 7, 1882, (b) => {
    marukoBune(b, afloat(-262, -146), -146, 2.9, { sail: true, load: true });
    marukoBune(b, -300, -50, 0.3, { sail: true });
    marukoBune(b, -352, -190, -0.4, { sail: true, load: true });
    marukoBune(b, -430, 40, 2.4, { sail: true });
    marukoBune(b, -400, -330, 0.9, { sail: true, load: true });
    small(b, [[-258, 34, 0.3], [-290, -260, 1.3], [-251, -20, 1.6], [-280, 140, -0.4]], true);
    // boats of the lord and the farmers on the moats
    small(b, [[-60, -164, 0.05], [20, -70, 0.1], [58, -240, 1.5], [225, -240, 1.6], [150, -329, 0]]);
  }),
  prop('boats-steam', 1882, 1950, (b) => {
    marukoBune(b, -300, -40, 0.4, { sail: true, load: true });
    marukoBune(b, -390, 120, -0.6, { sail: true });
    steamer(b, -330, -300, 0.35, false);
    small(b, [[-258, 34, 0.3], [-251, -20, 1.6], [-280, 150, -0.4], [-286, -230, 0.7]]);
  }),
  prop('boats-tour', 1950, undefined, (b) => {
    steamer(b, -340, -250, 0.5, true);
    small(b, [[-256, 34, 0.3], [-280, 150, -0.4]]);
    // dinghies from the hotel's beach, and rowing boats for the visitors
    for (const [x, z, r] of [[-290, 60, 0.7], [-316, 102, 1.0], [-280, 190, 0.5], [-352, 170, 0.8], [-372, 40, 0.6]]) yacht(b, x, z, r);
    small(b, [[-140, -164, 0.05], [-108, -215, 1.5], [-108, -268, 1.6]]);
  }),
];

function steamer(b: Builder, x: number, z: number, r: number, modern: boolean): void {
  b.group({ at: [x, WATER, z], rotY: r }, () => {
    const hull = modern ? P.white : P.black;
    b.box(20, 1.7, 5, hull, { at: [0, -0.4, 0], jitter: false });
    for (const s of [-1, 1]) b.box(4.6, 1.75, 2.9, hull, { at: [s * 11, -0.4, 0], jitter: false });
    b.box(24, 0.2, 5.3, modern ? P.totanBlue : P.oakDark, { at: [0, 1.3, 0], jitter: false });
    b.box(modern ? 17 : 13, 2.3, 4.2, P.white, { at: [-1, 1.5, 0], jitter: false });
    b.box(modern ? 15.6 : 12, 0.8, 4.3, P.windowDark, { at: [-1, 2.35, 0], mat: 'glass', jitter: false });
    b.box(modern ? 18 : 14, 0.16, 5.0, P.whitewash, { at: [-1, 3.8, 0], jitter: false });
    b.box(3.2, 2.1, 2.8, P.white, { at: [5, 3.9, 0], jitter: false });
    b.box(3.3, 0.8, 2.9, P.windowDark, { at: [5, 4.6, 0], mat: 'glass', jitter: false });
    if (modern) b.box(8, 0.15, 4.6, mix(P.white, P.totanBlue, 0.4), { at: [-4, 5.9, 0], jitter: false });
    else b.cyl(0.55, 4.2, P.black, { at: [-1, 3.9, 0], segs: 9, jitter: false });
  });
}
function yacht(b: Builder, x: number, z: number, r: number): void {
  b.group({ at: [x, WATER, z], rotY: r }, () => {
    b.box(5, 0.6, 1.5, P.white, { jitter: false });
    b.cyl(0.06, 7.5, P.steel, { at: [0.6, 0.5, 0], segs: 4, jitter: false });
    soup(b, [0.5, 1.2, 0, -2.4, 1.2, 0.4, 0.5, 7.6, 0, 0.5, 1.2, 0, 0.5, 7.6, 0, -2.4, 1.2, 0.4, 0.7, 1.0, 0, 2.6, 1.0, -0.2, 0.7, 6.4, 0, 0.7, 1.0, 0, 0.7, 6.4, 0, 2.6, 1.0, -0.2], P.white);
  });
}

// ------------------------------------------------------------------ the first settlement

/** The castle hill before there is a castle: a wooded rise by the water. */
const oldHill = prop('woods-hill', undefined, 1340, (b) => {
  for (let i = 0; i < 54; i++) {
    const x = b.range(-214, -120);
    const z = b.range(-288, -176);
    b.tree(b.range(7, 12), { kind: (['pine', 'round', 'round', 'conifer'] as const)[i % 4], at: [x, relief(x, z), z] });
  }
});

/** Inside the ring ditches: the watchtower, two stores raised on posts, and the bank and fence of the inner ditch. */
const ringVillage = prop('ring-village', -200, 250, (b) => {
  const wood = mix(P.oak, P.bark, 0.4);
  const store = (x: number, z: number, r: number) =>
    b.group({ at: [x, 0, z], rotY: r }, () => {
      for (const sx of [-1.6, 1.6]) for (const sz of [-1, 1]) b.cyl(0.14, 1.9, wood, { at: [sx, 0, sz], segs: 6, jitter: false }).cyl(0.36, 0.06, tint(wood, 0.05), { at: [sx, 1.6, sz], segs: 7, jitter: false });
      b.box(4.2, 1.7, 2.8, tint(wood, 0.04), { at: [0, 1.9, 0] });
      b.gable(4.4, 3.0, 2.0, P.thatch, { at: [0, 3.6, 0], ridge: 'x', overhang: 0.7, wall: wood });
      b.beam([2.2, 1.9, 0], [3.9, 0, 0], 0.5, 0.12, wood);
    });
  store(-4, 100, 0.3);
  store(21, 105, -0.4);
  b.group({ at: [28, 0, 111] }, () => {
    for (const sx of [-1.7, 1.7]) for (const sz of [-1.4, 1.4]) b.cyl(0.18, 8.6, wood, { at: [sx, 0, sz], segs: 6, jitter: false });
    for (const y of [2.6, 5.8]) b.box(4.2, 0.18, 3.6, wood, { at: [0, y, 0] });
    for (const s of [-1, 1]) b.box(4.2, 0.8, 0.08, tint(wood, 0.05), { at: [0, 6.0, s * 1.75] });
    b.gable(4.4, 3.8, 2.0, P.thatch, { at: [0, 8.6, 0], ridge: 'x', overhang: 0.6, wall: wood });
  });
  const r = RING.radii[2] - 3.4;
  const n = 74;
  for (let i = 0; i < n; i++) {
    const a = 0.5 + ((2 * Math.PI - 1.0) * i) / (n - 1);
    b.cyl(0.11, b.range(1.7, 2.1), wood, { at: [RING.x + r * Math.sin(a), 0, RING.z + r * Math.cos(a)], segs: 5, jitter: false });
  }
  for (let i = 0; i < 36; i++) {
    const at = (k: number): P3 => {
      const a = 0.5 + ((2 * Math.PI - 1.0) * k) / 36;
      return [RING.x + r * Math.sin(a), 1.2, RING.z + r * Math.cos(a)];
    };
    b.beam(at(i), at(i + 1), 0.08, 0.1, wood, { jitter: false });
  }
});

/** Round mounds beside the keyhole tomb, for the lord's people. */
const mounds = prop('mounds', 400, undefined, (b) => {
  for (const [x, z, r, h] of [[148, 236, 9, 2.6], [150, 288, 7, 2.0]] as [number, number, number, number][]) {
    b.cyl(r, h, mix(P.grass, P.moss, 0.3), { at: [x, 0, z], rTop: r * 0.45, segs: 16, jitter: false });
    b.tree(6, { kind: 'pine', at: [x + 1, h - 0.1, z] });
  }
});

// ------------------------------------------------------------------ the shrine and the temples in the hills

const grove = prop('grove-shrine', undefined, undefined, (b) => {
  const cedars: P2[] = [];
  for (let x = 170; x <= 386; x += 7.5) cedars.push([x + b.range(-2, 2), -484 + b.range(-5, 5)], [x + 3 + b.range(-2, 2), -498 + b.range(-5, 5)]);
  for (let z = -476; z < -412; z += 8) cedars.push([257 + b.range(-2, 2), z], [268 + b.range(-2, 2), z + 4], [205 + b.range(-1, 1), Math.min(z, -446)]);
  for (let z = -470; z < -414; z += 9) cedars.push([324 + b.range(-3, 0), z], [389 + b.range(-1, 4), z]);
  for (const [x, z] of cedars) b.tree(b.range(11, 18), { kind: 'conifer', color: tint(P.leafDark, b.range(-0.02, 0.03)), at: [x, relief(x, z) - 0.1, z] });
});

const shrineRoad: SiteProp[] = [
  prop('archway-shrine', 1080, undefined, (b) => {
    b.torii(6.6, 6.4, mix(P.shuNuri, P.oak, 0.15), { at: [112, 0, Z.shrine], rotY: Math.PI / 2, style: 'ryobu', cap: P.black });
  }),
  prop('shrine-lanterns', 1690, undefined, (b) => {
    for (const s of [-1, 1]) for (let x = 200; x <= 262; x += 9) if (Math.abs(x - 230) > 6 || s > 0) stoneLantern(b, 'kasuga', [x, 0, Z.shrine + s * 5.2], { h: 2.1 });
  }),
];

// ------------------------------------------------------------------ the castle town

/** Pines on the slopes of the castle hill, thinned after 1878 and joined by cherry trees. */
function hillTrees(b: Builder, n: number, draw: (at: P3, i: number) => void, gap: number): void {
  const at: P2[] = [];
  for (let k = 0; k < 900 && at.length < n; k++) {
    const x = b.range(-224, -117);
    const z = b.range(-291, -173);
    const out = Math.hypot(Math.max(-212 - x, 0, x + 128), Math.max(-280 - z, 0, z + 184));
    if (out < 2.2 || out > 11.5 || x < shore(z) + 5) continue;
    if (Math.abs(x + 165) < 7 && z > -186) continue;
    if (at.some(([ax, az]) => Math.hypot(ax - x, az - z) < gap)) continue;
    at.push([x, z]);
  }
  at.forEach(([x, z], i) => draw([x, relief(x, z) - 0.1, z], i));
}
const castleTrees: SiteProp[] = [
  prop('pines-castle-hill', FOUNDED + 6, undefined, (b) => hillTrees(b, 34, (at, i) => (i % 3 ? b.tree(b.range(6, 10), { kind: 'pine', at }) : void pine(b, b.range(4.5, 6.5), at, { seed: i, pads: 3 })), 6.5)),
  prop('woods-castle-hill', FOUNDED + 12, 1878, (b) => hillTrees(b, 24, (at) => void b.tree(b.range(6, 10), { kind: 'round', at }), 8)),
  prop('woods-fort-hill', 1340, FOUNDED, (b) => hillTrees(b, 30, (at, i) => void b.tree(b.range(6, 10), { kind: i % 2 ? 'pine' : 'round', at }), 7)),
  // the cherry trees along the inner moat and on the slopes of the park
  prop('cherries-castle', 1934, undefined, (b) => {
    const bloom = [0xf2c9d2, 0xf6d9de, 0xeebcc8];
    const list: P2[] = [];
    for (let x = -222; x < -122; x += 9) if (Math.abs(x + 165) > 7) list.push([x, -174.5]);
    for (let z = -286; z < -178; z += 9) list.push([-118.6, z]);
    for (let z = -290; z < -190; z += 11) list.push([-93.5 - 1, z]);
    list.forEach(([x, z], i) => void (x > shore(z) + 3 && b.tree(b.range(4.2, 5.8), { kind: 'round', color: bloom[i % 3], at: [x, Math.max(0, relief(x, z)), z] })));
  }),
];

/** Clipped pines along the highway, inside and outside the town, until the road is widened for motors. */
const highwayPines = (id: string, since: number, until: number | undefined, spots: P2[]) =>
  prop(id, since, until, (b) => spots.forEach(([x, z], i) => void (i % 4 ? b.tree(b.range(7, 11), { kind: 'pine', at: [x, 0, z] }) : pine(b, b.range(6, 8), [x, 0, z], { seed: i, pads: 4 }))));
const farmyard = (z: number) => z < -408 && z > -492;
const pines: SiteProp[] = [
  highwayPines('trees-highway', 1612, 1935, [
    ...along('z', HIGHWAY, 128, 560, 13, 7.2, [[160, 172]]), ...along('z', HIGHWAY, 134, 560, 13, -7.2, [[160, 172], [268, 282]]),
    ...along('z', HIGHWAY, -560, -388, 13, 7.2), ...along('z', HIGHWAY, -560, -388, 13, -7.2).filter(([, z]) => !farmyard(z)),
  ]),
  highwayPines('trees-highway-last', 1935, undefined, [...along('z', HIGHWAY, 128, 262, 26, 7.6, [[160, 172]]), ...along('z', HIGHWAY, -560, -420, 26, 7.6)]),
  // the pines of the beach south of the river (a white shore and green pines, as the poems have it)
  prop('pines-shore', 1000, undefined, (b) => {
    for (let z = 40; z < 540; z += 7) {
      if ((z > 56 && z < 134) || (z > 192 && z < 268)) continue;
      // on the sand and behind it
      const x = shore(z) + b.range(-4, 9);
      if (!toRoad(x, z, 2)) b.tree(b.range(6, 10), { kind: 'pine', at: [x, relief(x, z) - 0.1, z] });
    }
    for (let z = -590; z < -404; z += 8.5) {
      const x = shore(z) + b.range(-4, 8);
      if (!toRoad(x, z, 2) && (z < -490 || z > -450)) b.tree(b.range(6, 10), { kind: 'pine', at: [x, relief(x, z) - 0.1, z] });
    }
    for (const [x, z] of [[-243, 42], [-252, 39], [-266, 38.5]] as P2[]) b.tree(b.range(5, 7.5), { kind: 'pine', at: [x, relief(x, z) - 0.1, z] });
  }),
  // a mound with a hackberry on each side of the road marks every ri (about 3.9 km)
  prop('milestone', 1612, undefined, (b) => {
    for (const s of [-1, 1]) {
      const x = HIGHWAY + s * 10.6;
      b.cyl(3.6, 2.2, mix(P.grass, P.earth, 0.25), { at: [x, 0, 214], rTop: 1.8, segs: 10, jitter: false });
      if (s > 0) b.tree(10, { kind: 'round', at: [x, 2.0, 214] });
    }
  }),
];

/** Trees and bamboo on the open ground of the town: the samurai quarter's gardens, the temples' yards, the river bank. */
const townTrees: SiteProp[] = [
  prop('garden-quarter', FOUNDED + 15, undefined, (b) => {
    const spots: P2[] = [];
    for (let x = -88; x < 48; x += 11) spots.push([x, -318.3]);
    for (const [x, z] of [[-90, -233.6], [-60, -233.4], [-30, -233.6], [6, -248], [16, -240], [30, -247], [42, -238], [47.6, -262], [70, -190], [70, -214], [70, -238], [70, -262], [69, -286], [70, -304]] as P2[]) spots.push([x, z]);
    for (const x of [126, 141, 156, 173, 191, 208]) spots.push([x, -321]);
    spots.forEach(([x, z], i) => void (free(x, z, 1.2) && b.tree(b.range(5, 8.5), { kind: i % 3 === 1 ? 'pine' : 'round', at: [x, 0, z] })));
  }),
  prop('bamboo-river', 1000, undefined, (b) => {
    for (let x = -180; x < 270; x += 17) if (![-60, 88, 268].some((c) => Math.abs(x - c) < 16) && (x < 20 || x > 175)) bamboo(b, [x + b.range(-3, 3), 0, 15.5], b.range(5, 7.5), 3);
  }),
  // when the retainers' houses have gone their ground is let for mulberries and tea, until the girls' school comes
  prop('mulberries-quarter', 1882, 1936, (b) => {
    for (let z = -228; z < -184; z += 4.4) {
      b.box(84, 0.05, 1.8, tint(P.soil, 0.05), { at: [-49, 0, z], jitter: false });
      for (let x = -89; x < -8; x += 4.6) if ((Math.round(x + z) * 7) % 11) b.tree(b.range(1.7, 2.4), { kind: 'bush', at: [x, 0, z] });
    }
  }),
  prop('tea-rows-quarter', 1882, 1930, (b) => {
    for (let z = -302; z < -262; z += 3.2) b.box(38, 0.85, 1.5, tint(P.leafDark, 0.03), { at: [25, 0, z], jitter: false });
  }),
  prop('willows-moat', 1700, undefined, (b) => {
    for (const [x, z] of [...along('x', -64.4, -180, -12, 21, 0), ...along('x', -78.5, 120, 196, 25, 0)]) if (free(x, z, 1)) b.tree(b.range(5, 7), { kind: 'round', color: mix(P.leaf, P.paddyGreen, 0.5), at: [x, 0, z] });
  }),
];

const streetThings: SiteProp[] = [
  prop('wells', FOUNDED + 10, 1930, (b) => {
    for (const [x, z] of [[-24.5, -116.2], [117.2, -125.4], [183, -125.4], [117.4, -179.4], [173.4, -254.4], [-102, -46]] as P2[]) {
      b.box(1.3, 0.75, 1.3, P.ishigaki, { at: [x, 0, z], jitter: false });
      b.box(0.9, 0.77, 0.9, P.black, { at: [x, 0, z], jitter: false });
      for (const s of [-1, 1]) b.box(0.12, 2.3, 0.12, P.oakDark, { at: [x + s * 0.8, 0, z], jitter: false });
      b.gable(2.4, 1.8, 0.6, P.sugiBoard, { at: [x, 2.3, z], ridge: 'x', overhang: 0.1, jitter: false });
    }
  }),
  prop('signs-notice-board', 1612, 1874, (b) => {
    // the lord's notice boards under their little roof, at the bridge
    b.group({ at: [HIGHWAY - 6.4, 0, -26], rotY: Math.PI / 2 }, () => {
      b.box(4.4, 0.7, 1.4, P.ishigaki, { jitter: false });
      for (const s of [-1, 1]) b.box(0.18, 3.2, 0.18, P.oakDark, { at: [s * 1.9, 0.7, 0], jitter: false });
      for (const s of [-1, 0, 1]) b.box(1.1, 0.8, 0.06, P.hinoki, { at: [s * 1.25, 2.0, 0.08], jitter: false });
      b.gable(4.6, 1.6, 0.7, P.sugiBoard, { at: [0, 3.8, 0], ridge: 'x', overhang: 0.2, jitter: false });
    });
  }),
  prop('stone-lanterns', 1740, undefined, (b) => {
    // the tall lantern at the landing and one at the bridge head
    stoneLantern(b, 'kasuga', [-203, 0, -86], { h: 5.2, lit: true });
    b.light([-203, 0, -86], 9);
    stoneLantern(b, 'kasuga', [HIGHWAY + 7, 0, -25], { h: 4.2, lit: true });
    b.light([HIGHWAY + 7, 0, -25], 8);
  }),
];

// ------------------------------------------------------------------ poles, wires and lamps

function poleLine(b: Builder, spots: P2[], style: 'timber' | 'concrete', rotY: number, o: { h: number; reach: number; wires: number; furnished?: boolean }): void {
  const L = new Layers();
  const wire = (p: P3, q: P3) => {
    L.wire(P.black, p, q);
    L.wire(P.black, q, p);
  };
  spots.forEach(([x, z], i) => {
    if (o.furnished) utilityPole(b, style, [x, 0, z], rotY, { h: o.h, wires: 0, transformer: i % 3 === 1, lamp: i % 2 === 0 });
    else {
      b.cyl(0.13, o.h, style === 'timber' ? P.oakDark : P.concrete, { at: [x, 0, z], segs: 5, rTop: 0.09, jitter: false });
      b.box(Math.abs(Math.cos(rotY)) > 0.5 ? 0.1 : 1.5, 0.1, Math.abs(Math.cos(rotY)) > 0.5 ? 1.5 : 0.1, P.oakDark, { at: [x, o.h - 0.6, z], jitter: false });
    }
    const next = spots[i + 1];
    if (!next || Math.hypot(next[0] - x, next[1] - z) > o.reach) return;
    const [mx, mz] = [(x + next[0]) / 2, (z + next[1]) / 2];
    for (let w = 0; w < o.wires; w++) {
      const y = o.h - 0.5 - w * 0.75;
      wire([x, y, z], [mx, y - 0.4, mz]);
      wire([mx, y - 0.4, mz], [next[0], y, next[1]]);
    }
  });
  L.add(b);
}

/** The lines of poles in the streets: [axis, line, from, to, side, since]. */
const STREETS: ['x' | 'z', number, number, number, number, number][] = [
  ['x', Z.s1, -196, -26, -3.55, 1915],
  ['x', Z.s1, 44, 104, -3.55, 1915],
  ['z', X.main, -338, -46, 4.95, 1915],
  ['z', HIGHWAY, 24, 122, 3.1, 1915],
  ['z', X.second, -246, -84, -2.85, 1922],
  ['x', Z.s2e, 118, 210, 2.85, 1915],
  ['x', Z.s2e, 216, 262, 4.95, 1915],
  ['z', X.station, -336, -24, -4.95, 1922],
  ['x', Z.s2, -92, 104, 2.85, 1930],
  ['x', Z.foot, -190, 200, 2.1, 1930],
];
const LATER: typeof STREETS = [
  ['x', Z.east, 316, 636, 4.95, 1966],
  ['z', X.east, -320, -110, 9.6, 1966],
  ['x', -285, 316, 470, 3.95, 1980],
  ['x', -325, 316, 470, 3.95, 1984],
  ['x', 100, 126, 188, 3.95, 1980],
  ['x', Z.shrine, 120, 446, 3.95, 1930],
  ['x', 166, -166, 470, -3.95, 1930],
];
const poles: SiteProp[] = [
  prop('telegraph', 1885, 1915, (b) => {
    for (const s of [along('z', HIGHWAY, 26, 560, 36, 5.6), along('z', X.main, -338, -86, 36, 5.0), along('z', HIGHWAY, -600, -384, 36, 5.6)]) poleLine(b, s, 'timber', Math.PI / 2, { h: 7.5, reach: 45, wires: 1 });
  }),
  prop('poles-timber', 1915, 1965, (b) => {
    for (const [axis, line, u0, u1, side] of STREETS) poleLine(b, along(axis, line, u0, u1, 28, side), 'timber', axis === 'x' ? 0 : Math.PI / 2, { h: 8.2, reach: 40, wires: 2 });
  }),
  prop('poles-concrete', 1965, undefined, (b) => {
    for (const [axis, line, u0, u1, side] of STREETS) poleLine(b, along(axis, line, u0, u1, 30, side), 'concrete', facing(axis, side), { h: 9.6, reach: 42, wires: 3, furnished: true });
  }),
  ...LATER.map(([axis, line, u0, u1, side, since], i) =>
    prop(`poles-later-${i + 1}`, since, undefined, (b) => poleLine(b, along(axis, line, u0, u1, 34, side), since < 1960 ? 'timber' : 'concrete', facing(axis, side), { h: 9, reach: 48, wires: 2 })),
  ),
  // the high-tension line from the hills to the mills
  prop('pylons', 1927, undefined, (b) => {
    const spots = PYLONS;
    spots.forEach(([x, z], i) => {
      const y = Math.max(0, relief(x, z));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.beam([x + sx * 2.4, y, z + sz * 2.4], [x + sx * 0.4, y + 22, z + sz * 0.4], 0.2, 0.2, P.steel, { jitter: false });
      for (const h of [6, 12, 17]) {
        const w = 5.2 - h * 0.18;
        for (const s of [-1, 1]) b.box(w, 0.12, 0.12, P.steel, { at: [x, y + h, z + (s * w) / 2], jitter: false }).box(0.12, 0.12, w, P.steel, { at: [x + (s * w) / 2, y + h, z], jitter: false });
      }
      for (const h of [17, 21]) b.box(8, 0.2, 0.3, P.steel, { at: [x, y + h, z], jitter: false });
      const n = spots[i + 1];
      if (!n) return;
      const y2 = Math.max(0, relief(...n));
      for (const s of [-3.8, 3.8]) for (const h of [16.4, 20.4]) {
        const m: P3 = [(x + n[0]) / 2 + s, (y + y2) / 2 + h - 3.2, (z + n[1]) / 2];
        b.beam([x + s, y + h, z], m, 0.05, 0.05, P.black, { jitter: false });
        b.beam(m, [n[0] + s, y2 + h, n[1]], 0.05, 0.05, P.black, { jitter: false });
      }
    });
  }),
];

/**
 * The lamps of the streets. There was never any gas here: oil burned in lanterns at the crossings until about 1910,
 * then came bare bulbs on posts, clusters of glass bells in the shopping streets (taken for their iron in the war and
 * put up again after it), and from 1965 tall posts with mercury, sodium and, since about 2012, white diode light.
 */
type Line = ['x' | 'z', number, number, number, number, number, P2[]?];
const lampSpots = (list: Line[]) => list.flatMap(([axis, line, u0, u1, step, side, skip]) => along(axis, line, u0, u1, step, side, skip).map(([x, z]) => ({ x, z, r: facing(axis, side) })));
const lampRow = (id: string, since: number, until: number | undefined, list: Line[], draw: (L: Layers, lit: Layers, f: Fr) => void, light: [number, number, number]) =>
  prop(id, since, until, (b) => {
    const [L, lit] = [new Layers(), new Layers()];
    for (const { x, z, r } of lampSpots(list)) {
      const f = frame(x, 0, z, r);
      draw(L, lit, f);
      b.light(f(0, 0, light[0]), light[1], light[2]);
    }
    L.add(b);
    lit.add(b, { glow: true });
  });
const CROSSINGS: Line[] = [['z', X.main, -334, -90, 74, -5.2], ['x', Z.s1, -180, 100, 70, 5.2], ['x', Z.s2e, 124, 210, 60, -4.4]];
const SHOPS: Line[] = [['x', Z.s1, -150, 100, 25, 5.1, [[-32, 26]]], ['x', Z.s1, -138, 100, 25, -5.1, [[-32, 26]]], ['z', X.main, -262, -90, 27, -5.1]];
const BULBS: Line[] = [['z', X.main, -336, -270, 36, -5.1], ['x', Z.s2e, 124, 258, 32, -4.2], ['z', X.second, -240, -90, 36, 4.1], ['x', Z.foot, -180, 196, 46, -2.1], ['z', X.station, -336, -30, 42, 5.1, [[-206, -162]]], ['z', HIGHWAY, 26, 122, 38, -5.1]];
const TALL: Line[] = [['z', X.station, -380, -30, 36, 4.9, [[-206, -162]]], ['x', Z.east, 324, 636, 40, -4.95], ['z', X.main, -334, -90, 40, -4.95], ['x', Z.s1, -180, 100, 40, 5.1, [[-32, 26]]]];
const bell = (L: Layers, lit: Layers, f: Fr): void => {
  L.stem(P.castIron, f(0, 0, 0), f(0, 4.3, 0), 0.1, 0.06, 4);
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094;
    const [x, z] = [Math.sin(a) * 0.62, Math.cos(a) * 0.62];
    L.wire(P.castIron, f(0, 3.9, 0), f(x, 4.3, z), 0.03);
    lit.stem(P.windowLit, f(x, 3.85, z), f(x, 4.22, z), 0.2, 0.09, 5);
  }
};
const bulb = (L: Layers, lit: Layers, f: Fr): void => {
  L.stem(P.oakDark, f(0, 0, 0), f(0, 4.8, 0), 0.1, 0.08, 4);
  L.wire(P.castIron, f(0, 4.5, 0), f(0, 4.6, 0.9), 0.03);
  L.stem(P.mortarGrey, f(0, 4.42, 0.9), f(0, 4.62, 0.9), 0.26, 0.05, 5);
  lit.stem(P.windowLit, f(0, 4.28, 0.9), f(0, 4.43, 0.9), 0.06, 0.09, 4);
};
const mast = (pole: number, arm: number): ((L: Layers, lit: Layers, f: Fr) => void) => (L, lit, f) => {
  L.stem(pole, f(0, 0, 0), f(0, 7.6, 0), 0.1, 0.06, 5);
  L.wire(pole, f(0, 7.5, 0), f(0, 7.8, arm), 0.05);
  L.box(pole, f, -0.14, 0.14, 7.74, 7.88, arm - 0.1, arm + 0.6);
  lit.flat(P.windowLit, (x, y, z) => f(-x, y, z), -0.11, 0.11, arm, arm + 0.55, 7.73);
};
const lamps: SiteProp[] = [
  lampRow('lamps-oil', 1760, 1911, CROSSINGS, (L, lit, f) => {
    L.stem(P.oakDark, f(0, 0, 0), f(0, 1.9, 0), 0.08, 0.07, 4);
    L.box(P.oakDark, f, -0.24, 0.24, 1.85, 1.92, -0.24, 0.24);
    lit.box(P.shojiPaper, f, -0.19, 0.19, 1.92, 2.42, -0.19, 0.19, false);
    L.gable(P.sugiBoard, P.oakDark, f, -0.26, 0.26, -0.24, 0.24, 2.44, 0.2, { over: 0.12, side: 0.08 });
  }, [0, 4, 0xffb060]),
  lampRow('lamps-bulbs', 1911, 1962, BULBS, bulb, [0.9, 5, 0xffc880]),
  lampRow('lamps-bulbs-shops', 1911, 1926, SHOPS.slice(0, 1), bulb, [0.9, 5, 0xffc880]),
  lampRow('lamps-bells', 1926, 1943, SHOPS, bell, [0, 6, 0xffd9a0]),
  lampRow('lamps-bells-again', 1951, 1966, SHOPS, bell, [0, 6, 0xffe2b0]),
  lampRow('lamps-mercury', 1965, 1980, TALL, mast(P.aluminium, 1.2), [1.3, 9, 0xcfe6ea]),
  lampRow('lamps-sodium', 1980, 2013, TALL, mast(P.steel, 1.2), [1.3, 9, 0xffa845]),
  lampRow('lamps-led', 2013, undefined, TALL, mast(P.steel, 1.2), [1.3, 9, 0xf3f6ff]),
  lampRow('lamps-shore-sodium', 1988, 2014, [['z', -178, 196, 312, 38, 4.95]], mast(P.steel, 1.2), [1.3, 9, 0xffa845]),
  lampRow('lamps-shore-led', 2014, undefined, [['z', -178, 196, 312, 38, 4.95]], mast(P.steel, 1.2), [1.3, 9, 0xf3f6ff]),
];

// ------------------------------------------------------------------ wheels and machines

/** Cars on the road and by the kerb, keeping to the left: [axis, line, u, heading]. */
type Ride = ['x' | 'z', number, number, 1 | -1];
const RIDES: Ride[] = [
  ['x', Z.s1, -120, 1], ['x', Z.s1, 40, -1], ['z', X.main, -150, 1], ['z', X.main, -270, -1], ['z', HIGHWAY, 60, 1], ['z', HIGHWAY, 190, -1],
  ['z', X.station, -230, 1], ['z', X.station, -128, -1], ['x', Z.east, 360, 1], ['x', Z.east, 440, -1], ['z', X.station, -340, -1], ['z', HIGHWAY, -440, 1],
];
const LATE_RIDES: Ride[] = [
  ['z', HIGHWAY, 232, 1], ['x', Z.east, 590, 1], ['z', -186, 120, 1], ['z', X.station, 230, -1],
];
const PAINT = [P.white, P.concreteWhite, P.steel, P.black, P.totanBlue, P.vendingRed, P.cream];
/** Nose along +z when rotY is 0; keep left. */
function ride(b: Builder, style: 'thirties' | 'sixties' | 'modern', [axis, line, u, dir]: Ride, i: number): void {
  const rotY = axis === 'z' ? (dir > 0 ? 0 : Math.PI) : (dir * Math.PI) / 2;
  const off = 1.75;
  const at: P3 = axis === 'z' ? [line + dir * off, 0.05, u] : [u, 0.05, line - dir * off];
  if (style === 'modern' && i % 4 === 2) keiTruck(b, P.white, at, rotY - Math.PI / 2);
  else car(b, style, PAINT[(i * 3) % PAINT.length], at, rotY);
}
/** The car parks where houses and yards stood: the middle, the size along x and z, and the years. */
export const PARKING: { x: number; z: number; w: number; d: number; since: number; until?: number }[] = [
  { x: 248.8, z: -310, w: 26, d: 15, since: 1991 },
  { x: -35.5, z: -131, w: 21, d: 25, since: 1991 },
  { x: 68.5, z: 44, w: 26, d: 7.4, since: 1967 },
  { x: 107.5, z: 52, w: 26, d: 7.4, since: 1967 },
  { x: 280, z: -134, w: 11, d: 48, since: 1972 },
  { x: 247.5, z: -137, w: 26, d: 27, since: 1976, until: 2013 },
  { x: 247.5, z: -167, w: 26, d: 21, since: 1997 },
  { x: 347.7, z: -128, w: 52, d: 34, since: 1980, until: 2022 },
];
function parking(b: Builder, l: (typeof PARKING)[number]): void {
  b.box(l.w, 0.1, l.d, P.tarmac, { at: [l.x, 0, l.z], jitter: false });
  const n = Math.floor(l.w / 5.4);
  const rows = Math.max(1, Math.floor(l.d / 7.5));
  for (let r = 0; r < rows; r++) {
    const z = l.z - l.d / 2 + (l.d * (r + 0.5)) / rows;
    for (let i = 0; i < n; i++) {
      const x = l.x - l.w / 2 + (l.w * (i + 0.5)) / n;
      for (const s of [-1, 1]) b.box(4.4, 0.02, 0.12, P.white, { at: [x, 0.1, z + s * 1.35], jitter: false });
      if ((i * 5 + r * 3 + Math.round(l.x)) % 7 < 3) parked(b, x, z, true, PAINT[(i + 3 * r) % PAINT.length]);
    }
  }
}

const wheels: SiteProp[] = [
  prop('bicycles', 1925, undefined, (b) => {
    bicycles(b, 270 - 44, 14, -189.0);
    bicycles(b, 62, 9, -115.3);
  }),
  prop('cars-first', 1926, 1955, (b) => RIDES.filter((_, i) => i % 3 === 0).forEach((r, i) => ride(b, 'thirties', r, i))),
  prop('cars-sixties', 1955, 1982, (b) => RIDES.forEach((r, i) => ride(b, 'sixties', r, i))),
  prop('cars-modern', 1982, undefined, (b) => [...RIDES, ...LATE_RIDES].forEach((r, i) => ride(b, 'modern', r, i))),
  ...PARKING.map((l, i) => prop(`parking-${i + 1}`, l.since, l.until, (b) => parking(b, l))),
];

const machines: SiteProp[] = [
  prop('signs-vending', 1972, undefined, (b) => {
    const at: [number, number, number, number][] = [
      [106.0, -183.6, Math.PI / 2, 0], [118.2, -246.6, -Math.PI / 2, 1], [262.2, -190.6, Math.PI / 2, 2], [-49.6, -105.0, Math.PI, 0], [82.0, 82, Math.PI / 2, 1], [317.6, -106.0, 0, 2], [463, -279.5, Math.PI, 0],
    ];
    for (const [x, z, r, c] of at) for (const k of [0, 1]) vendingMachine(b, [P.vendingRed, P.totanBlue, P.white][(c + k) % 3], [x + (Math.abs(Math.sin(r)) > 0.5 ? 0 : k * 1.1), 0, z + (Math.abs(Math.sin(r)) > 0.5 ? k * 1.1 : 0)], r);
  }),
  // boards on posts along the national road and, later, the ring road: colour only, no words
  ...([['billboards-national', 1963, [[459, -152], [459, 62], [461, 342]]], ['billboards-ring', 1981, [[-110, 307], [60, 334], [196, 309]]]] as [string, number, P2[]][]).map(([id, since, at]) =>
    prop(id, since, undefined, (b) =>
      at.forEach(([x, z], i) =>
        b.group({ at: [x, 0, z], rotY: since < 1970 ? 0.5 : 0 }, () => {
          for (const s of [-1, 1]) b.box(0.25, 6, 0.25, P.steel, { at: [s * 2.4, 0, 0], jitter: false });
          b.box(7, 3.4, 0.3, [P.vendingRed, P.totanBlue, P.doorYellow][i], { at: [0, 5.2, 0], jitter: false });
          b.box(6.2, 0.8, 0.36, P.white, { at: [0, 7.2, 0], jitter: false });
          b.box(4.2, 0.5, 0.36, P.white, { at: [-0.6, 6.0, 0], jitter: false });
        }),
      ),
    ),
  ),
  prop('trees-subdivision-school', 1984, undefined, (b) => {
    for (const z of [-245, -228, -205]) b.tree(b.range(5, 7), { kind: 'round', at: [386, 0, z] });
  }),
  // the baseball ground by the river, on the spoil of the last moat to be filled, and trees along both banks
  prop('ball-ground', 1956, undefined, (b) => {
    const [x, z] = [234, -39];
    b.box(52, 0.1, 44, mix(P.earth, P.gravel, 0.35), { at: [x, 0, z], jitter: false });
    b.box(50, 0.04, 20, mix(P.grass, P.paddyGreen, 0.3), { at: [x, 0.1, z - 11], jitter: false });
    b.box(9, 0.04, 9, tint(P.grass, 0.03), { at: [x, 0.1, z + 9], rotY: Math.PI / 4, jitter: false });
    for (const [dx, dz] of [[0, 15.5], [6.4, 9], [0, 2.6], [-6.4, 9]]) b.box(0.5, 0.05, 0.5, P.white, { at: [x + dx, 0.11, z + dz], jitter: false });
    for (let k = -2; k <= 2; k++) b.cyl(0.08, 5, P.steel, { at: [x + k * 3, 0, z + 20 - Math.abs(k)], segs: 4, jitter: false });
    for (const y of [1.2, 2.6, 4.0, 5.0]) b.box(12, 0.05, 0.05, P.steel, { at: [x, y, z + 19.4], jitter: false });
    for (const s of [-1, 1]) b.box(7, 2.3, 2, P.concrete, { at: [x + s * 14, 0, z + 17], jitter: false }).box(7.6, 0.2, 2.8, P.totanBlue, { at: [x + s * 14, 2.3, z + 17], jitter: false });
  }),
  prop('cherries-riverside', 1962, undefined, (b) => {
    for (let x = -178; x < 255; x += 15) if (![-60, 88, 268].some((c) => Math.abs(x - c) < 17)) b.tree(b.range(4, 5.5), { kind: 'round', color: [0xf2c9d2, 0xf6d9de, 0xeebcc8][Math.abs(x) % 3], at: [x, 0, -14.4] });
  }),
  // a row of zelkovas on the filled moat
  prop('trees-moat-street', FILLED.eastNorth + 6, undefined, (b) => {
    for (const [x, z] of along('z', X.moatStreet, -310, -190, 20, -5.6)) b.tree(b.range(6, 9), { kind: 'round', at: [x, 0, z] });
  }),
];

export const sceneryProps: SiteProp[] = [...lake, oldHill, ringVillage, mounds, grove, ...shrineRoad, ...castleTrees, ...pines, ...townTrees, ...streetThings, ...poles, ...lamps, ...wheels, ...machines, ...shores];
