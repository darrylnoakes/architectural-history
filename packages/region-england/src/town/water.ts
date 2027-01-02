import { P, footbridge, jetty, lilyPads, millRace, reedBed, riverBoat, riverField, tint, towpath, waterLevel, weir, type Builder, type SiteProp } from '@ah/kit';
import { LOCK_CUT, RIVER, WEIR, type P2 } from './plan';
import { Layers, cart, frame, horse } from './small';
import { openSpans } from './taken';

/*
 * What lies on and by the river. Small boats came up to the town from the start. In 1768, in the years of the
 * canals, the river was made navigable: a cut with a lock round the weir, a towpath, and a quay below the bridge.
 * The railway took the trade in the 1850s, the last coal came by water about 1950, and people on holiday came after it.
 */
const field = riverField(RIVER);
/** A place on the water, `out` metres from the bank on one side (1 is the south bank in the town), and the way the river runs there. */
const afloat = (x: number, z: number, side: 1 | -1, out: number): { at: P2; yaw: number; level: number } => {
  const p = field.beside(field.along(x, z), side, -out);
  return { at: [p.x, p.z], yaw: p.flow, level: waterLevel(RIVER, p.x, p.z) };
};
type Kind = Parameters<typeof riverBoat>[1];
const boats = (b: Builder, list: readonly (readonly [Kind, number, number, 1 | -1, number, Partial<Parameters<typeof riverBoat>[4]>?])[]) => {
  for (const [kind, x, z, side, out, o] of list) {
    const p = afloat(x, z, side, out);
    riverBoat(b, kind, p.at, p.yaw, { level: p.level, ...o });
  }
};

/** The bank on one side between two places, `e` metres from the water, where no street or house lies in those years. */
function bank(from: P2, to: P2, side: 1 | -1, e: number, year: number): P2[][] {
  const [s0, s1] = [field.along(...from), field.along(...to)];
  const out: P2[][] = [[]];
  for (let s = s0; s <= s1; s += 6) {
    const p = field.beside(s, side, e);
    const free = openSpans(p.x, p.z, 1.2, year, 12, true).some(([a, c]) => a <= year && c === Infinity);
    if (free) out[out.length - 1].push([p.x, p.z]);
    else if (out[out.length - 1].length) out.push([]);
  }
  return out.filter((l) => l.length > 2);
}

const lockAt: P2 = [-150, 77.5];
function lock(b: Builder, ground: (x: number, z: number) => number): void {
  const up = waterLevel(RIVER, -190, 36);
  const down = waterLevel(RIVER, -110, 80) + 0.06; // (not in one plane with the river, which comes up under it)
  const [p, q] = [[-162, 74.5], [-138, 80.5]] as P2[];
  millRace(b, ground, [LOCK_CUT[0], LOCK_CUT[1], LOCK_CUT[2], p], { w: 4.6, level: up, depth: 2, color: P.brickDark, open: [true, true] });
  millRace(b, ground, [p, q], { w: 4.6, level: down, depth: 2, color: P.brickDark, open: [true, true] });
  millRace(b, ground, [q, LOCK_CUT[3], LOCK_CUT[4]], { w: 4.6, level: down, depth: 2, color: P.brickDark, open: [true, true] });
  // the gates, each pair pointing upstream, with the long beams that swing them
  const L = new Layers();
  const yaw = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
  for (const [[x, z], low] of [[p, up], [q, down]] as const) {
    const y = ground(x, z);
    for (const s of [-1, 1]) {
      const f = frame(x, 0, z, yaw + s * 0.32);
      const [a, c] = s > 0 ? [0, 2.5] : [-2.5, 0];
      L.box(P.oakDark, f, -0.7 - 0.12, -0.7 + 0.12, low - 0.6, y + 0.35, a, c);
      const g = [s > 0 ? 0.3 : -6.4, s > 0 ? 6.4 : -0.3];
      L.box(P.timberBlack, f, -0.86, -0.54, y + 0.75, y + 1.02, g[0], g[1]);
      L.box(P.white, f, -0.87, -0.53, y + 0.74, y + 1.03, s > 0 ? 6.4 : -6.9, s > 0 ? 6.9 : -6.4);
      L.box(P.timberBlack, f, -0.82, -0.58, y + 0.1, y + 0.76, s > 0 ? 2.5 : -2.8, s > 0 ? 2.8 : -2.5, false);
    }
  }
  L.add(b);
}
/** The keeper's cottage: one floor of brick, a slate roof, a bow to look both ways along the water. */
function keeper(b: Builder, ground: (x: number, z: number) => number): void {
  const [x, z] = [-151, 92.5];
  const y = ground(x, z);
  b.group({ at: [x, y, z], rotY: Math.PI - 0.2 }, () => {
    b.box(7.5, 3, 5, P.brickRed, { at: [0, -0.4, 0] });
    b.gable(7.5, 5, 2, P.slate, { at: [0, 2.6, 0], overhang: 0.3, wall: P.brickRed });
    for (const u of [-2.3, 2.3]) b.panel(1, 1.2, P.windowDark, { at: [u, 0.9, 2.5], facing: '+z', depth: 0.06 });
    b.panel(0.95, 2, P.doorGreen, { at: [0, 0, 2.5], facing: '+z', depth: 0.06 });
    b.chimney(0.7, 1.6, 0.7, P.brickRed, { at: [3, 3.6, 0], pots: 1 });
  });
  b.collider(7.5, 5, { at: [x, 0, z], rotY: Math.PI - 0.2 });
}

/** The wharf's gear: a hand crane, bales and barrels, a wagon at the edge. */
function wharf(b: Builder, ground: (x: number, z: number) => number): void {
  const L = new Layers();
  const y = ground(60, 89);
  const f = frame(38, y, 88.6, 0);
  L.box(P.oakDark, f, -0.2, 0.2, 0, 4.2, -0.2, 0.2);
  L.add(b);
  b.beam([38, y + 1.2, 88.6], [39, y + 4.6, 84.6], 0.2, 0.2, P.oakDark);
  b.beam([39, y + 4.6, 84.6], [39, y + 1.6, 84.6], 0.05, 0.05, P.iron);
  for (const [x, z] of [[46, 88.8], [47.1, 88.5], [46.6, 89.7], [72, 88.6], [73.2, 89.1]]) b.cyl(0.42, 1, P.oak, { at: [x, y, z], segs: 8 });
  for (const [x, z, h] of [[55, 88.6, 1.1], [56.5, 88.9, 0.7], [80, 88.7, 1]]) b.box(1.3, h, 1, P.limewash, { at: [x, y, z] });
}

export const waterProps: SiteProp[] = [
  // a weir of piles and planks for the mill of Domesday Book, later one of stone
  { id: 'weir', since: 1060, until: 1768, build: (b) => weir(b, RIVER, WEIR, { style: 'timber' }) },
  { id: 'weir-stone', since: 1768, build: (b) => weir(b, RIVER, WEIR, { style: 'stone', gates: 2 }) },
  { id: 'canal-lock', since: 1768, build: lock },
  { id: 'lock-cottage', since: 1796, solid: true, build: keeper },
  {
    id: 'towpath',
    since: 1768,
    build(b, ground) {
      for (const l of [...bank([-420, 118], [-196, 30], 1, 3.4, 1768), ...bank([-108, 80], [-22, 79], 1, 3.4, 1768), ...bank([128, 83], [186, 134], 1, 3.4, 1768), ...bank([196, 205], [330, 337], 1, 3.4, 1768)]) towpath(b, ground, l, { w: 1.8, color: 0xa99a76 });
      const side: P2[] = [[-203.5, 46.6], [-190, 68.5], [-167.4, 81.3], [-138, 88.6], [-109.4, 93.6], [-102, 91]];
      towpath(b, ground, side, { w: 1.8, color: 0xa99a76 });
    },
  },
  { id: 'jetty-old', since: 1100, until: 1768, build: (b, ground) => { for (const x of [28, 62]) { const p = field.beside(field.along(x, 78), 1, 0.4); jetty(b, ground, [p.x, p.z], p.yaw, 4); } } },
  { id: 'boats-dugout', until: 420, build: (b) => boats(b, [['dugout', 30, 78, 1, 1.4], ['dugout', -260, 22, 1, 1.5], ['raft', 62, 78, 1, 2.2]]) },
  { id: 'boats-old', since: 900, until: 1600, build: (b) => boats(b, [['punt', 31, 78, 1, 1.4], ['punt', -70, 83, -1, 1.4], ['rowing', 65, 78, 1, 1.4], ['raft', 150, 90, 1, 2.6]]) },
  { id: 'boats-sailing-barges', since: 1600, until: 1795, build: (b) => boats(b, [['barge', 34, 78, 1, 2.4], ['barge', 170, 108, 1, 2.8, { sail: true }], ['punt', 66, 78, 1, 1.4], ['rowing', -72, 83, -1, 1.4]]) },
  {
    id: 'boats-narrow',
    since: 1795,
    until: 1950,
    build(b) {
      boats(b, [['narrowboat', 36, 78, 1, 1.6], ['lighter', 62, 78, 1, 2.3], ['narrowboat', 88, 78, 1, 1.6], ['lighter', 200, 210, 1, 2.8]]);
      boats(b, [['narrowboat', -60, 83, 1, 2.4]]);
    },
  },
  // skiffs for hire below the park, when rowing was the thing to do on a Sunday
  { id: 'boats-skiffs', since: 1888, until: 1975, build: (b) => boats(b, [['rowing', -200, 28, -1, 1.4], ['rowing', -192, 32, -1, 1.5], ['rowing', -184, 37, -1, 1.4], ['rowing', -230, 24, 1, 5], ['launch', -214, 27, 1, 3.4]]) },
  { id: 'boats-holiday', since: 1972, build: (b) => boats(b, [['narrowboat', 30, 78, 1, 1.5], ['narrowboat', 52, 78, 1, 1.5, { trim: 0x8e2f2b }], ['cruiser', 78, 78, 1, 1.9], ['cruiser', 92, 78, 1, 1.9], ['narrowboat', -76, 83, 1, 1.9], ['cruiser', 196, 250, 1, 2.4], ['narrowboat', 245, 335, 1, 2.2]]) },
  { id: 'wharf-crane', since: 1768, until: 1925, build: wharf },
  {
    id: 'wharf-carts',
    since: 1768,
    until: 1915,
    build(b, ground) {
      const L = new Layers();
      const f = (x: number, z: number, t: number) => frame(x, ground(x, z), z, t);
      cart(L, f(66, 89.4, Math.PI / 2), 0xcfc3a0, true);
      horse(L, f(70.2, 89.4, Math.PI / 2), 0x6b4a33);
      // and the horse that draws the boats, on the towpath
      horse(L, f(-40, 91.4, Math.PI / 2), 0x8a6a4a);
      L.add(b);
    },
  },
  {
    id: 'reeds',
    build(b) {
      let seed = 3;
      for (const [from, to, side] of [[[-470, 82], [-430, 112], -1], [[-400, 120], [-370, 116], 1], [[-318, 66], [-290, 40], -1], [[178, 116], [190, 138], -1], [[196, 160], [200, 190], 1], [[196, 270], [206, 304], -1], [[300, 343], [330, 337], 1], [[355, 337], [395, 342], -1]] as [P2, P2, 1 | -1][]) {
        const line: P2[] = [];
        for (let s = field.along(...from); s < field.along(...to); s += 5) {
          const p = field.beside(s, side, -0.9);
          line.push([p.x, p.z]);
        }
        reedBed(b, line, { w: 1.6, h: 2, level: waterLevel(RIVER, ...line[0]), seed: seed++, density: 1.1 });
      }
    },
  },
  {
    // the bend the river left, closing over with lilies and reeds
    id: 'oxbow-lilies',
    build(b) {
      const path = (RIVER.streams ?? [])[1].path;
      path.forEach(([x, z], i) => lilyPads(b, [x, z], 6, 4, { n: 9, level: waterLevel(RIVER, x, z), seed: i + 2 }));
      reedBed(b, [[82, 341], [91, 363]], { w: 1.4, h: 2, level: waterLevel(RIVER, 90, 356), seed: 21, density: 1.1 });
      reedBed(b, [[120, 378], [142, 371], [155, 356]], { w: 1.4, h: 2, level: waterLevel(RIVER, 140, 366), seed: 22, density: 1.1 });
    },
  },
  {
    // the road west over the brook: a culvert with a parapet each side
    id: 'brook-bridge',
    since: 60,
    build(b, ground) {
      const [x, z] = [-444.5, -152.6];
      const yaw = Math.atan2(-100, -44);
      const y = (ground(x - 10, z - 4.4) + ground(x + 10, z + 4.4)) / 2;
      b.group({ at: [x, y, z], rotY: yaw }, () => {
        for (const s of [-1, 1]) {
          b.box(0.4, 1.9, 9, P.rubble, { at: [s * 5.3, -1.1, 0] });
          b.box(0.55, 0.14, 9.2, P.limestone, { at: [s * 5.3, 0.8, 0] });
          b.panel(2.4, 1, P.black, { at: [s * 5.5, -1.1, 0], facing: s > 0 ? '+x' : '-x', shape: 'round', depth: 0.05 });
        }
      });
    },
  },
  ...([['brook-bridge-gravel', 60, 1925, 0x8d887c], ['brook-bridge-tar', 1925, undefined, 0x3a3d45]] as const).map(([id, since, until, color]): SiteProp => ({
    id,
    since,
    ...(until ? { until } : {}),
    build(b, ground) {
      // (the roadway over it, which the ground under the street cannot carry)
      const [x, z] = [-444.5, -152.6];
      const [dx, dz] = [-100 / 109.3, -44 / 109.3];
      // it meets the road at its ends, and between the parapets it lies as high as the higher of them
      const on = (s: number, u: number) => ground(x + dx * s + dz * u, z + dz * s - dx * u) + 0.12;
      const [low, high] = [Math.max(...[-5, 0, 5].map((u) => on(-11, u))), Math.max(...[-5, 0, 5].map((u) => on(11, u)))];
      const L = new Layers();
      const f = frame(x, 0, z, Math.atan2(-100, -44));
      const mid = (s: number) => low + ((high - low) * (s + 11)) / 22;
      for (const [s0, s1, edge] of [[-11, -5, -1], [-5, 5, 0], [5, 11, 1]] as const)
        for (const [a, e, c, drop] of [[-3.5, 3.5, color, 0], [3.5, 5.3, 0x9a968c, 0.03], [-5.3, -3.5, 0x9a968c, 0.03]] as const) {
          const y = (s: number, u: number) => (edge && s === edge * 11 ? on(s, u) : mid(s)) - drop;
          L.of(c).quad(f(a, y(s1, a), s1), f(e, y(s1, e), s1), f(e, y(s0, e), s0), f(a, y(s0, a), s0));
        }
      L.add(b);
    },
  })),
  // over the river to the works units, for people on foot and on bicycles
  { id: 'cycle-bridge', since: 2009, build: (b, ground) => footbridge(b, ground, 'modern', [186, 194.6], [212.5, 192.5], { w: 3.2 }) },
  // the iron bridge of the park's keepers, by the weir
  { id: 'park-bridge', since: 1889, build: (b, ground) => footbridge(b, ground, 'iron', [-118, 65.6], [-121.6, 88.6], { w: 1.9 }) },
];
