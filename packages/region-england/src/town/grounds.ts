import { P, allotments, cemetery, fence, haystacks, herd, orchard, park, playground, sportsGround, stoneWall, tint, treeRow, type SiteProp } from '@ah/kit';
import { BALES, GROUNDS, KNOLL, RICKS, STOOKS, STREETS, beside, type P2 } from './plan';
import { Layers, frame, lowCar, rng, roof, roughHedge } from './small';
import { openSpans } from './taken';

/*
 * The open grounds of the town, each with the age that made it: the churchyard; the cemetery of 1857, when churchyards in
 * towns were being closed by law; the park of the Queen's jubilee in 1887; allotments under the Acts of 1887 and 1890; the cricket
 * field; the playgrounds and the park and ride. And the beasts, ricks and stones of the fields.
 */
const ring = (x: number, z: number, w: number, d: number): P2[] => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2], [x - w / 2, z - d / 2]];

/** A place in the fields for the years it is open country. */
function inField(id: string, x: number, z: number, room: number, from: number, to: number, build: (b: Parameters<SiteProp['build']>[0], ground: Parameters<SiteProp['build']>[1]) => void): SiteProp[] {
  return openSpans(x, z, room, from, 15)
    .map(([a, c]) => [Math.max(a, from), Math.min(c, to)])
    .filter(([a, c]) => c - a > 15)
    .map(([a, c], i) => ({ id: i ? `${id}-${i}` : id, since: a, ...(c === Infinity ? {} : { until: c }), build }));
}
const [px, pz, pw, pd] = GROUNDS.park;
const [cx, cz, cw, cd] = GROUNDS.cemetery;
const [yx, yz, yw, yd] = GROUNDS.churchyard;
const [ax, az, aw, ad] = GROUNDS.allotments;
const [kx, kz] = GROUNDS.cricket;
const [rx, rz] = GROUNDS.parkAndRide;

export const groundProps: SiteProp[] = [
  {
    // the stone circle on the knoll: older than everything else in the story
    id: 'stone-circle',
    solid: true,
    build(b, ground) {
      const n = 13;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const q = 13 + b.range(-0.6, 0.6);
        const [x, z] = [KNOLL.x + Math.cos(a) * q, KNOLL.z + Math.sin(a) * q];
        const fallen = i === 4 || i === 9;
        const h = b.range(2.4, 3.8);
        b.box(b.range(1.1, 1.7), fallen ? 0.9 : h, b.range(0.6, 0.9), tint(P.gritstone, b.range(-0.04, 0.04)), { at: [x, ground(x, z) - 0.3, z], rotY: -a + (fallen ? 0.6 : 0), rot: fallen ? [0, 0, 0] : [b.range(-0.06, 0.06), 0, b.range(-0.06, 0.06)] });
        b.collider(1.4, 0.8, { at: [x, 0, z], rotY: -a });
      }
      b.box(2.4, 0.5, 1.1, P.gritstone, { at: [KNOLL.x, ground(KNOLL.x, KNOLL.z) - 0.1, KNOLL.z], rotY: 0.4 });
    },
  },
  { id: 'churchyard', since: 1000, build: (b, ground) => cemetery(b, ground, [yx, yz], Math.PI / 2, yd - 2, yw - 3, { style: 'churchyard', seed: 3 }) },
  { id: 'churchyard-wall', since: 1400, build: (b, ground) => stoneWall(b, ground, [[yx - yw / 2, yz + yd / 2], [yx - yw / 2, yz - yd / 2], [yx + yw / 2, yz - yd / 2], [yx + yw / 2, yz + yd / 2]], { h: 1.1, mortared: true }) },
  {
    id: 'cemetery',
    since: 1857,
    solid: true,
    build(b, ground) {
      cemetery(b, ground, [cx, cz], 0, cw - 4, cd - 6, { style: 'victorian', seed: 8, fill: 0.5 });
      fence(b, ground, 'iron', [[cx + 3, cz - cd / 2], [cx + cw / 2, cz - cd / 2]]);
      fence(b, ground, 'iron', [[cx - cw / 2, cz - cd / 2], [cx - 3, cz - cd / 2]]);
      const L = new Layers();
      const q = rng(4);
      roughHedge(L, ground, [[cx + cw / 2, cz - cd / 2], [cx + cw / 2, cz + cd / 2], [cx - cw / 2, cz + cd / 2], [cx - cw / 2, cz - cd / 2]], q, 1.5);
      // mown grass, whatever the fields round it grow
      for (let x = cx - cw / 2; x < cx + cw / 2 - 1; x += cw / 5)
        for (let z = cz - cd / 2; z < cz + cd / 2 - 1; z += cd / 5) {
          const at = (u: number, v: number): [number, number, number] => [x + u, ground(x + u, z + v) + 0.035, z + v];
          L.of(0x86a25a).quad(at(0, cd / 5), at(cw / 5, cd / 5), at(cw / 5, 0), at(0, 0));
        }
      // the chapel for funerals, by the gate
      const f = frame(cx + 15, ground(cx + 15, cz - 17), cz - 17);
      L.box(P.rubble, f, -3.2, 3.2, -0.5, 3.6, -5, 4);
      roof(L, f, -3.2, 3.2, 3.6, -5, 4, 3.6, P.slate, P.rubble, { deep: true });
      L.box(P.rubble, f, -0.5, 0.5, 6.8, 8.6, 3, 3.8);
      L.face(P.doorBlack, f, -0.8, 0.8, 0, 2.4, 4.04);
      for (const z of [-3, 0]) for (const s of [0, 1]) L.of(P.windowDark).quad(...([[s ? 3.23 : -3.23, 1.2, z + (s ? 0.4 : -0.4)], [s ? 3.23 : -3.23, 1.2, z - (s ? 0.4 : -0.4)], [s ? 3.23 : -3.23, 3, z - (s ? 0.4 : -0.4)], [s ? 3.23 : -3.23, 3, z + (s ? 0.4 : -0.4)]].map(([u, v, w]) => f(u, v, w)) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]));
      L.add(b);
      b.collider(6.4, 9, { at: [cx + 15, 0, cz - 17.5] });
    },
  },
  ...([['park', 1887, 1928], ['park-later', 1928, undefined]] as const).map(([id, since, until]): SiteProp => ({
    id,
    since,
    ...(until ? { until } : {}),
    build: (b, ground) => park(b, ground, [px, pz], 0, pw, pd, { year: since, pond: true, bandstand: true, playground: since > 1900, edge: 'hedge', trees: 16, seed: 5 }),
  })),
  {
    // the board school that the Act of 1870 asked of every town: a tall room each for boys, girls and infants, and a yard to drill in
    id: 'board-school',
    since: 1874,
    solid: true,
    build(b, ground) {
      const [sx, sz] = GROUNDS.school;
      const L = new Layers();
      const f = frame(sx, ground(sx, sz), sz);
      const [brick, stone] = [P.brickRed, P.limestone];
      L.box(0x8b8a86, f, -16.5, 16.5, -0.4, 0.07, -14.5, 14.5);
      const hall = (x0: number, x1: number, z0: number, z1: number) => {
        L.box(brick, f, x0, x1, -0.5, 5, z0, z1);
        roof(L, f, x0, x1, 5, z0, z1, (x1 - x0) * 0.55, P.slate, brick, { deep: true, over: 0.3 });
        const m = (x0 + x1) / 2;
        for (const back of [false, true]) {
          const z = back ? z0 - 0.04 : z1 + 0.04;
          L.face(stone, f, m - 1.7, m + 1.7, 1.1, 5.7, z, back);
          L.face(P.windowDark, f, m - 1.5, m + 1.5, 1.3, 5.5, back ? z - 0.02 : z + 0.02, back);
          for (const u of [-0.5, 0.5]) L.face(P.white, f, m + u - 0.05, m + u + 0.05, 1.3, 5.5, back ? z - 0.04 : z + 0.04, back);
          L.face(P.white, f, m - 1.5, m + 1.5, 3.4, 3.52, back ? z - 0.04 : z + 0.04, back);
        }
      };
      L.box(brick, f, -12, 12, -0.5, 4.2, -9, -2);
      roof(L, f, -12, 12, 4.2, -9, -2, 3, P.slate, brick);
      hall(-13, -6.6, -11, 1);
      hall(-3.2, 3.2, -11, 2);
      hall(6.6, 13, -11, 1);
      L.box(brick, f, -0.8, 0.8, 7.6, 10.4, -5, -3.4);
      L.box(P.slate, f, -1, 1, 10.4, 10.7, -5.2, -3.2);
      for (const u of [-4.9, 4.9]) L.face(P.doorGreen, f, u - 0.7, u + 0.7, 0, 2.3, -1.96);
      // the wall round the yard, and its gate to the south
      for (const [a, c, e, g] of [[-16.5, 16.5, -14.6, -14.4], [-16.6, -16.4, -14.5, 14.5], [16.4, 16.6, -14.5, 14.5], [-16.5, -2, 14.4, 14.6], [2, 16.5, 14.4, 14.6]]) L.box(tint(brick, -0.06), f, a, c, -0.5, 1.6, e, g);
      L.add(b);
      b.collider(26, 13, { at: [sx, 0, sz - 4.5] });
    },
  },
  // a field given in memory of the fallen, for games
  { id: 'recreation-ground', since: 1921, build: (b, ground) => sportsGround(b, ground, 'football', [GROUNDS.recreation[0], GROUNDS.recreation[1]], Math.PI / 2, { scale: 0.4 }) },
  { id: 'estate-playground', since: 1969, build: (b, ground) => playground(b, ground, [GROUNDS.playground[0], GROUNDS.playground[1]], 0, { year: 1970 }) },
  { id: 'allotments', since: 1893, build: (b, ground) => allotments(b, ground, [ax, az], 0, aw - 4, ad - 4, { seed: 6, plotW: 9 }) },
  { id: 'cricket-field', since: 1868, build: (b, ground) => sportsGround(b, ground, 'cricket', [kx, kz], 0, { scale: 0.62 }) },
  {
    // a line of limes along the arterial road, as the 1930s liked it
    id: 'kingsway-trees',
    since: 1936,
    build(b, ground) {
      for (const off of [10.4, -10.4]) {
        const line: P2[] = [];
        for (let s = 16; s < 300; s += 12) line.push([beside(STREETS.kingsway, s, off).x, beside(STREETS.kingsway, s, off).z]);
        treeRow(b, ground, 'round', line, { gap: 15, h: 7.5, seed: 12 });
      }
    },
  },
  {
    // buses from the edge of the town, on a ground that filled with the cars of those who shop in it
    id: 'park-and-ride',
    since: 2003,
    build(b, ground) {
      const L = new Layers();
      const y = ground(rx, rz);
      const f = frame(rx, y, rz);
      const q = rng(31);
      L.box(0x3c4047, f, -36, 36, -0.4, 0.08, -24, 27);
      for (const z of [-16, 1, 18]) {
        for (let i = 0; i <= 24; i++) L.of(P.white).quad(f(-33.05 + i * 2.75, 0.1, z + 5), f(-32.95 + i * 2.75, 0.1, z + 5), f(-32.95 + i * 2.75, 0.1, z - 5), f(-33.05 + i * 2.75, 0.1, z - 5));
        for (let i = 0; i < 24; i++) for (const s of [-1, 1]) if (q() < 0.55) { const c = f(-31.6 + i * 2.75, 0.08, z + s * 2.5); lowCar(L, frame(c[0], c[1], c[2], s > 0 ? 0 : Math.PI), [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086][Math.floor(q() * 6)], 'modern'); }
      }
      // the shelter, and a bus at it
      L.box(0xa9c4c4, f, 26, 35, 0, 2.5, -22.6, -22.4);
      L.box(0x3d7a52, f, 25.6, 35.4, 2.5, 2.7, -22.8, -20.6);
      L.box(0x3d7a52, f, 10, 21, 0.45, 1.5, -22.6, -20.1);
      L.box(P.windowDark, f, 10.05, 20.95, 1.5, 2.7, -22.55, -20.15);
      L.box(0xe4e6e8, f, 10, 21, 2.7, 3.1, -22.6, -20.1);
      for (const x of [12, 18.6]) L.box(P.black, f, x - 0.5, x + 0.5, 0.06, 1.05, -22.65, -20.05);
      roughHedge(L, ground, ring(rx, rz, 76, 58).slice(1), q, 1.5);
      L.add(b);
    },
  },
  ...([[142, -56], [-150, -100], [112, 130]] as const).flatMap(([x, z], i) => inField(`orchard-${i + 1}`, x, z, 15, 1480, 1935, (b, ground) => orchard(b, ground, [x, z], -0.1, 34, 24, { seed: i + 41 }))),
  // the water meadows, never ploughed
  ...inField('herd-meadow', 60, 352, 9, 900, Infinity, (b, ground) => herd(b, ground, 'cattle', [60, 352], 9, 13, { seed: 2 })),
  ...inField('herd-far-meadow', 250, 290, 9, 1100, Infinity, (b, ground) => herd(b, ground, 'cattle', [250, 290], 7, 11, { seed: 3 })),
  ...inField('herd-sheep-knoll', -232, -262, 9, -600, Infinity, (b, ground) => herd(b, ground, 'sheep', [-232, -262], 18, 16, { seed: 4 })),
  ...inField('herd-sheep-east', 160, -330, 9, 1200, 1972, (b, ground) => herd(b, ground, 'sheep', [160, -330], 16, 15, { seed: 5 })),
  ...inField('herd-horses', -330, 20, 9, 1790, 1948, (b, ground) => herd(b, ground, 'horse', [-360, 60], 5, 9, { seed: 6 })),
  // hay and corn stood in ricks until the baler came in the 1940s and 1950s
  ...RICKS.map(([x, z, w], i): SiteProp => ({ id: `ricks-${i + 1}`, since: 1100, until: 1940, build: (b, ground) => haystacks(b, ground, 'rick', [x, z], i, w, 12, { seed: i + 2, n: 3 }) })),
  ...STOOKS.map(([x, z], i): SiteProp => ({ id: `stooks-${i + 1}`, since: 1300, until: 1950, build: (b, ground) => haystacks(b, ground, 'stook', [x, z], 0.4, 44, 30, { seed: i + 12, n: 34 }) })),
  ...BALES.map(([x, z], i): SiteProp => ({ id: `bales-${i + 1}`, since: 1984, build: (b, ground) => haystacks(b, ground, 'round', [x, z], 0.4, 46, 34, { seed: i + 22, n: 9 }) })),
];
