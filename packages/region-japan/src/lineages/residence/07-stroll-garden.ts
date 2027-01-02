import { P, mix, stoneLantern, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, bark, boardRoof, bridge, corridor, flat, grid, insetPoly, maple, oval, path, pines, pond, rng, rock, rockGroup, room, shoreRocks, shrub, sideFrame, smooth, steppingStones, type Fill, type Pt, type Side } from './shared';

const KEN = 1.97;
const WATER = -0.5;

/** The rooms of the residence, stepping back and across toward the water, each with its own low roof. */
interface Wing { at: Pt; nx: number; nz: number; plate: number; rise: number; ridge: 'x' | 'z'; veranda: Side[]; sides: Partial<Record<Side, Fill | Fill[]>>; down?: number }
const WINGS: Wing[] = [
  { at: [-30, 3.4], nx: 4, nz: 3, plate: 2.95, rise: 2.5, ridge: 'x', veranda: ['+z', '+x'], sides: { '+z': ['plaster', 'shoji', 'shoji', 'shoji'], '+x': ['plaster', 'shoji', 'shoji'], '-z': 'plaster', '-x': 'plaster' } },
  { at: [-24.2, -4.6], nx: 4, nz: 3, plate: 2.8, rise: 2.2, ridge: 'x', veranda: ['+z', '+x'], sides: { '+z': ['plaster', 'plaster', 'shoji', 'shoji'], '+x': ['shoji', 'shoji', 'shoji'], '-z': 'plaster', '-x': 'plaster' } },
  { at: [-15.4, -11.6], nx: 3, nz: 3, plate: 2.65, rise: 1.9, ridge: 'z', veranda: ['+z', '+x'], down: 1.25, sides: { '+z': ['plaster', 'shoji', 'shoji'], '+x': ['shoji', 'shoji', 'shoji'], '-z': ['plaster', 'shoji', 'plaster'], '-x': 'plaster' } },
];
const FLOOR = 0.6;
/** The smallest roofs do without boards on their gables and under their eaves. */
const LIGHT = { ridgeEnds: 'none' as const, barge: undefined, soffit: undefined, ridgeH: 0.26 };

const HALL: Pt = [-23.6, 17.4]; // the shoin hall of 1813
const ROCKROOM: Pt = [-25, -20.6]; // the tea room of 1813 on its bed of rocks

/** A hill of earth: rings of an uneven oval, with a level top. */
function hill(b: Builder, x: number, z: number, rx: number, rz: number, h: number): void {
  b.solid(() => {
    const T = new Bag(), N = 14, R = rng(77);
    const k = Array.from({ length: N }, () => 0.92 + R() * 0.16);
    const ring = [[1, 0], [0.84, 0.3], [0.62, 0.72], [0.42, 0.97], [0.36, 1]];
    const at = (i: number, j: number): Vec3 => {
      const a = (i / N) * Math.PI * 2, [r, y] = ring[j];
      return [x + Math.cos(a) * rx * r * k[i % N], y * h, z + Math.sin(a) * rz * r * k[i % N]];
    };
    for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < N; i++) T.quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
    for (let i = 0; i < N; i++) T.tri(at(i, 4), [x, h, z], at(i + 1, 4));
    T.add(b, mix(P.leaf, P.moss, 0.55), { jitter: false });
  });
}

export const strollGarden: BuildingDef = {
  id: 'stroll-garden',
  name: 'Lord’s stroll garden and lower residence',
  style: 'Edo, pond stroll garden with sukiya rooms',
  date: '1679',
  summary:
    'Below the castle hill, beside the lagoon and between the inner and middle moats, the fourth lord of the domain has a second residence and a garden made for walking. ' +
    'The path goes round a pond with four islands, over bridges that are each of a different make, past a thatched tea house that stands half over the water, and every few steps the view changes; on one side the planting is kept low so that the castle keep, outside the garden, becomes part of it. ' +
    'The house is the opposite of the shinden’s symmetry: low rooms with paper screens and earth walls step back one behind the other toward the pond, a freer manner called sukiya, which took its taste from the tea hut. ' +
    'The rooms of 1679 are a reconstruction, for no plan of that date is known; the garden is drawn from later plans and from what can be walked in today.',
  materials: ['thin split shingles (kokera)', 'reed thatch', 'ochre earth plaster (juraku)', 'slender cedar and cypress posts', 'paper screens', 'rocks, moss and pines'],
  lookFor: [
    { label: 'Tea house over the water', note: 'Thatched and open on three sides, with half its floor on posts in the pond.', at: [4.6, 4.2, -14.2] },
    { label: 'Four islands, many bridges', note: 'An earth-covered bridge, a stone slab, planks and a humped timber bridge; the garden at Hikone is said to have nine.', at: [9, 1.0, 1.5] },
    { label: 'Rooms stepping back (sukiya)', note: 'Each room is set back from the last, so each has two open sides, its own low roof and its own view of the pond.', at: [-24, 3.2, -0.4] },
    { label: 'Room over the water', note: 'The last room stands on posts in the edge of the pond.', at: [-12, 1.0, -9.5] },
    { label: 'Borrowed view (shakkei)', note: 'No wall on this side, only a clipped hedge: the hill and the keep beyond belong to the picture.', at: [40.6, 0.9, 4] },
    { label: 'Artificial hill', note: 'Soil raised into a hill, with a small guest pavilion that looks over the whole garden.', at: [31, 5.6, -24.4] },
  ],
  revisions: [
    { year: 1813, note: 'The eleventh lord, Ii Naonaka, has retired here and has the residence greatly enlarged. A broad shoin hall with a hip-and-gable shingle roof now looks on to the garden, and a tea room is built on a bed of piled rocks, later known as the earthquake room.' },
    { year: 1881, note: 'After the domain is gone the family lets the house, and from 1881 it is run as an inn and restaurant. Glass doors close the verandas, and there are new rooms for guests. The small Western-style wing painted pale blue is an invention: rooms were added to the inn at Hikone, but no such wing is recorded.' },
    { year: 1951, note: 'The city has owned the ground since 1947, and in 1951 the garden is designated a national Place of Scenic Beauty and is open to all. An inn went on in part of the house until 1994. The blue wing is shown taken down, and the garden has benches and a notice board.' },
  ],
  modelledOn:
    'Genkyu-en and the Rakuraku-en residence (Keyaki Goten), Hikone, made in 1677 to 1679 for the fourth lord, Ii Naooki; the hall and the tea room on rocks are of about 1813. The stepped plan of the first rooms follows Katsura, Kyoto (from about 1615), not evidence from Hikone. The tea house stands for Genkyu-en’s Rinchi-kaku, which is thatched today; its roof in 1679 is not known. The pond is simplified.',
  influences: ['shoin-tea', 'katsura-modernism'],
  build(b) {
    const timber = mix(P.hinokiAged, P.sugiBoard, 0.45);
    const green = mix(P.leaf, P.moss, 0.6);

    // ---- the pond and its four islands
    const shore = smooth([[-15.5, 3], [-13.4, -6], [-15.4, -14], [-7, -18], [2, -15.2], [12, -18.4], [21, -15.8], [30, -10.5], [33.5, 0], [30.5, 11], [24, 18], [14, 16.6], [6, 20], [-3, 17.6], [-9, 11.6]], 2);
    const A = oval(9, 0.5, 7.6, 4.6, 11, 5), B = oval(21.8, -7.4, 4.0, 3.0, 9, 8), C = oval(-4.4, 5.6, 3.7, 3.0, 9, 3), D = oval(22.6, 7.8, 4.2, 2.9, 9, 11);
    const isles = [A, B, C, D];
    pond(b, shore, { depth: 1.25, water: WATER, islands: isles });
    shoreRocks(b, shore, 0.45, 8, 0.6, 21);
    isles.forEach((isl, i) => shoreRocks(b, insetPoly(isl, -0.45), 0, 6.5, 0.5, 30 + i));

    // ---- the path all the way round, and across the islands
    const gravel = mix(P.sand, P.rakedGravel, 0.55);
    path(b, smooth([[-30, 35], [-30.6, 24], [-33.5, 14.4], [-33.2, 10.6]], 2), 2.6, gravel, 0.035);
    path(b, smooth([[-29.6, 26.6], [-16, 27], [-6, 22.4], [6, 23.6], [15, 20.4], [24.6, 21.6], [33.4, 14], [36.8, 2], [34.2, -10], [27.5, -15.6], [16, -21.6], [5, -21.4], [-6, -21.6], [-17, -20.6]], 2), 1.5, gravel, 0.03);
    path(b, [[-16.0, 26.8], [-14.9, 12.4], [-17.4, 6.6], [-15.4, 5.2]], 1.3, gravel, 0.028);

    // ---- bridges, each of a different make
    // an earth-covered bridge: a log frame with turf on it
    bridge(b, [-15.2, 5.2], [-7.6, 5.4], { w: 1.7, rise: 0.42, n: 6, color: P.sugiBoard, bed: mix(P.moss, P.earth, 0.4), down: 1.2, posts: 3, thick: 0.24 });
    // two stone slabs, lapped on a rock in the middle
    b.box(2.5, 0.24, 1.0, P.ishigaki, { at: [-0.1, -0.02, 3.9], rotY: 0.32 });
    b.box(2.5, 0.24, 1.0, tint(P.ishigaki, 0.05), { at: [1.8, 0.0, 2.6], rotY: 0.32 });
    b.deck(5.2, 1.0, 0.22, { at: [0.9, 0, 3.2], rotY: 0.5 });
    rock(b, 0.9, 3.3, 0.7, 14, -0.75);
    // planks laid in a dog-leg
    bridge(b, [14.8, -2.6], [17.0, -4.0], { w: 0.95, y: 0.1, color: P.sugiBoard, down: 1.2, posts: 2 });
    bridge(b, [16.6, -3.4], [19.2, -6.0], { w: 0.95, y: 0.12, color: P.sugiBoard, down: 1.2, posts: 2 });
    bridge(b, [15.0, 3.0], [19.2, 6.4], { w: 1.3, y: 0.1, color: P.pine, down: 1.2, posts: 3 });
    // the humped timber bridge from the front shore, with a rail
    bridge(b, [23.2, 10.2], [24.2, 18.4], { w: 2.0, rise: 1.25, n: 6, color: P.sugiBoard, bed: P.pine, rail: P.hinokiAged, down: 1.2, posts: 4 });
    bridge(b, [22.4, -10], [23.6, -15.6], { w: 1.6, rise: 0.7, n: 4, color: P.sugiBoard, bed: P.pine, down: 1.2, posts: 2 });

    // ---- rock groups, lanterns, pines on the islands
    rockGroup(b, 9.4, 1.2, 2.6, 71);
    rock(b, 5.4, -0.6, 0.7, 73, 0, 0.7);
    rockGroup(b, 21.4, -7.6, 1.3, 75);
    pines(b, [[12.6, -0.6, 5.4, 3], [6.2, 2.2, 4.0, 14], [-4.6, 6.4, 5.0, 9], [21.0, 8.2, 4.6, 6]]);
    stoneLantern(b, 'yukimi', [13.9, 0, 2.2], { lit: true });
    stoneLantern(b, 'yukimi', [-10.6, 0, 15.6], { lit: true });
    shrub(b, 24.6, 8.4, 0.8); shrub(b, -2.4, 4.6, 0.6); shrub(b, 23.6, -6.4, 0.65);

    // ---- the thatched tea house, its front half on posts in the water
    const tx = 4, tz = -15;
    room(b, { plain: true, at: [tx, tz], xs: grid(3, KEN), zs: grid(3, KEN * 0.9), floor: 0.55, plate: 2.75, timber, plaster: P.jurakuWall, mat: P.tatami, down: 1.3, r: 0.07, sides: { '+z': 'open', '+x': ['plaster', 'open', 'open'], '-x': ['shoji', 'open', 'open'], '-z': ['plaster', 'shoji', 'plaster'] } });
    b.veranda(3 * KEN, 2.7 * KEN, 0.9, timber, { at: [tx, 0, tz], h: 0.5, only: ['+z', '+x', '-x'], spacing: 6, rail: timber, railH: 0.5 });
    b.thatchRoof(3 * KEN, 2.7 * KEN, 3.3, mix(P.kayaThatch, P.kayaThatchOld, 0.6), { at: [tx, 2.75, tz], form: 'yosemune', ridgeLen: 1.8, thick: 0.5, overhang: 1.15, ridge: 'bamboo' });
    b.box(1.5, 0.26, 0.7, P.ishigaki, { at: [tx, 0, tz - 3.4] });

    // ---- the artificial hill, its steps and the guest pavilion
    const hx = 31, hz = -26, hh = 3.4;
    hill(b, hx, hz, 10, 8, hh);
    b.pillars([hx - 1.5, hx + 1.5], [hz - 1.3, hz + 1.3], 0.07, 2.2, timber, { at: [0, hh, 0], segs: 5 });
    b.box(3.4, 0.35, 3.0, timber, { at: [hx, hh, hz] });
    b.box(3.0, 1.75, 0.08, P.jurakuWall, { at: [hx, hh + 0.35, hz - 1.3] });
    bark(b, 3.0, 2.6, 1.2, P.kokera, [hx, hh + 2.2, hz], { form: 'pyramid', overhang: 0.8, drop: 0.18, edge: 0.13, finial: 0.35, segs: 2, soffit: undefined });
    b.solid(() => { for (let i = 0; i < 9; i++) b.box(1.1, 0.28, 0.42, P.ishigaki, { at: [hx - 1 + Math.sin(i * 0.9) * 0.35, i * 0.36, hz + 7.7 - i * 0.56] }); });
    [[24.6, -28, 0.9], [27.4, -21.6, 0.8], [35.6, -21.4, 0.9], [38, -26, 0.8], [33.8, -19.9, 0.65]].forEach(([x, z, r]) => shrub(b, x, z, r, 0.5));
    pines(b, [[36.4, -29.6, 6, 5, 0.9]]);
    // a dry cascade of rocks down the hill to the pond
    [[27.6, -19.6, 0.8], [26.9, -18.2, 0.65], [28.6, -18.6, 0.55], [26.4, -16.4, 0.6]].forEach(([x, z, r], i) => rock(b, x, z, r, 90 + i, i ? 0 : 0.3, 1.1));

    // ---- the planting round the shore: evergreens at the back, nothing tall to the right
    for (const [x, z, h] of [[-39, -33, 9], [-30, -32.6, 8], [-10, -31.6, 9.5], [-3, -32.6, 8.5], [5, -31, 9], [13, -32.4, 8], [-16, -29.5, 7.5]]) b.tree(h, { at: [x, 0, z], kind: 'conifer', color: P.leafDark });
    for (const [x, z, h] of [[-37.4, 22, 6.4]]) b.tree(h, { at: [x, 0, z] });
    maple(b, -10, -25.4, 5, mix(P.leaf, P.leafAutumn, 0.6));
    maple(b, 0.4, 25.8, 4.6, mix(P.leaf, P.leafAutumn, 0.35));
    pines(b, [[-9.8, 21.2, 5.6, 2], [29.8, 24.2, 5.2, 21]]);
    const R = rng(19);
    for (let i = 0; i < 5; i++) shrub(b, -16 + i * 11 + R() * 2, 30.4 + R() * 2.2, 0.75 + R() * 0.4, 0, tint(P.hedge, (R() - 0.5) * 0.1));
    // moss and low bamboo grass under the trees, inside and outside the walk
    for (const p of [
      [[-14, 21.4], [-8, 16.4], [-3, 20], [-6, 21.6]],
      [[-19, 28.4], [-5, 25], [6, 26], [15, 22.6], [25, 24], [33, 17], [38.6, 8], [38.6, 33.6], [-19, 33.6]],
      [[-20, -33.8], [22, -33.8], [21, -24], [5, -23.4], [-7, -23.6], [-17, -22.8]],
    ] as Pt[][]) flat(b, p, 0.018, green);

    // ---- the residence: three stepped rooms, the entrance, the kitchen
    for (const w of WINGS) {
      const W = w.nx * KEN, D = w.nz * KEN;
      room(b, { plain: true, at: w.at, xs: grid(w.nx, KEN), zs: grid(w.nz, KEN), floor: FLOOR, plate: w.plate, timber, plaster: P.jurakuWall, r: 0.06, lintel: 1.8, down: w.down, sides: w.sides });
      b.veranda(W, D, 1.0, timber, { at: [w.at[0], 0, w.at[1]], h: FLOOR - 0.08, only: w.veranda, spacing: 4 });
      const o = { overhang: 1.35, drop: 0.34, gableAt: 0.38, edge: 0.13, sag: 0.1, verge: 0.55, segs: 2, wall: P.jurakuWall, ...LIGHT };
      if (w.ridge === 'x') bark(b, W, D, w.rise, P.kokera, [w.at[0], w.plate, w.at[1]], o);
      else bark(b, W, D, w.rise, P.kokera, [w.at[0], w.plate, w.at[1]], { ...o, ridge: 'z' });
    }
    // posts of the water room's veranda, standing in the pond
    for (const z of [-14.2, -11.6, -8.9]) b.box(0.12, 1.9, 0.12, timber, { at: [-11.6, -1.3, z] });
    // the entrance, a gabled porch on the path from the gate
    room(b, { plain: true, at: [-34.4, 7.6], xs: grid(2, KEN), zs: grid(2, KEN), floor: 0.5, plate: 2.75, timber, plaster: P.jurakuWall, sides: { '+z': ['shoji', 'plaster'], '-x': ['plaster', 'shoji'], '-z': 'plaster', '+x': 'plaster' } });
    bark(b, 2 * KEN, 2 * KEN, 1.7, P.kokera, [-34.4, 2.75, 7.6], { form: 'xuanshan', ridge: 'z', overhang: 0.9, drop: 0.2, verge: 0.8, edge: 0.13, segs: 2, sag: 0.08, wall: P.jurakuWall, ...LIGHT });
    b.box(1.9, 0.28, 0.8, P.ishigaki, { at: [-35.2, 0, 10.3] });
    // the kitchen and servants' rooms behind
    room(b, { plain: true, at: [-35.6, -10], xs: grid(3, KEN), zs: grid(4, KEN), floor: 0.4, plate: 2.8, timber: P.sugiBoard, plaster: P.tsuchikabe, sides: { '+z': ['dark', 'board', 'board'], '-z': 'wall', '+x': ['wall', 'dark', 'wall', 'wall'], '-x': 'wall' } });
    boardRoof(b, 4 * KEN, 3 * KEN, 1.8, [-35.6, 2.8, -10], { overhang: 0.75, rotY: Math.PI / 2, wall: P.tsuchikabe, stones: 4 });
    corridor(b, [-34.8, 1.6], [-34.8, -6], { w: 1.6, floor: 0.45, plate: 2.3, timber: P.sugiBoard, roof: P.sugiBoard, edge: 0.1, h: 0.5, closed: true });
    steppingStones(b, [[-19.6, 2.2], [-18.2, 4.4]], 0.7, 4, 0.0);
    steppingStones(b, [[-24, 8.4], [-16.4, 11]], 1.0, 6, 0.0);
    rock(b, -19.4, 6.4, 0.55, 51); shrub(b, -20.4, 7.2, 0.6);
    stoneLantern(b, 'kasuga', [-18.8, 0, 8.2], { h: 1.7, lit: true });

    // ---- walls on three sides, the gate by the house, and only a clipped hedge to the right
    const wall = { color: P.shikkuiAged, cap: 'tile' as const, capColor: P.ibushiTileOld, footing: 0.3, t: 0.45 };
    b.plasterWall(82.6, 1.95, { ...wall, at: [0, 0, 35.2], gate: { w: 2.6, at: -30, leaves: true, color: timber } });
    b.plasterWall(82.6, 1.95, { ...wall, at: [0, 0, -35.2] });
    b.plasterWall(69.9, 1.95, { ...wall, at: [-41.1, 0, 0], facing: '-x' });
    b.box(0.9, 0.75, 69.4, P.hedge, { at: [40.7, 0, 0] });
    b.collider(9.6, 0.6, { at: [-36.4, 0, 35.2] });
    b.collider(69.6, 0.6, { at: [6.3, 0, 35.2] });
    b.collider(82.6, 0.6, { at: [0, 0, -35.2] });
    b.collider(0.6, 70, { at: [-41.1, 0, 0] });
    b.collider(0.9, 69.4, { at: [40.7, 0, 0] });
    b.collider(13, 11, { at: [hx, 0, hz] });

    // ================= altered later (built last, in order)
    if (b.since(1813)) {
      const [x, z] = HALL, W = 5 * KEN, D = 4 * KEN;
      room(b, { plain: true, at: HALL, xs: grid(5, KEN), zs: grid(4, KEN), floor: 0.65, plate: 3.35, timber: P.hinokiAged, sides: { '+z': ['shoji', 'shoji', 'shoji', 'shoji', 'plaster'], '+x': 'shoji', '-z': ['plaster', 'shoji', 'plaster', 'shoji', 'plaster'], '-x': 'wall' } });
      b.veranda(W, D, 1.2, P.hinokiAged, { at: [x, 0, z], h: 0.58, only: ['+z', '+x'], spacing: 2.6, steps: [{ side: '+x', w: 1.4, kind: 'stone' }] });
      bark(b, W, D, 3.5, P.kokera, [x, 3.35, z], { overhang: 1.6, drop: 0.45, gableAt: 0.36, edge: 0.17, sag: 0.24, segs: 2, soffit: undefined });
      corridor(b, [-26.4, 7.6], [-26.4, 13.2], { w: 1.7, floor: 0.55, plate: 2.4, timber, roof: P.kokera, edge: 0.12, h: 0.55 });
      const [rx, rz] = ROCKROOM, Q = rng(5);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        rock(b, rx + Math.cos(a) * 2.7, rz + Math.sin(a) * 2.5, 0.85 + Q() * 0.35, 200 + i, 0.05, 0.9);
      }
      b.box(4.6, 0.7, 4.2, tint(P.ishigaki, -0.08), { at: [rx, 0, rz] });
      room(b, { plain: true, at: ROCKROOM, xs: grid(2, KEN), zs: grid(2, 1.8), floor: 1.0, plate: 3.1, timber, plaster: P.jurakuWall, r: 0.06, lintel: 1.7, sides: { '+z': ['shoji', 'plaster'], '+x': ['plaster', 'shoji'], '-z': 'plaster', '-x': 'plaster' } });
      bark(b, 2 * KEN, 3.6, 1.6, P.kokera, [rx, 3.1, rz], { form: 'hip', overhang: 0.9, drop: 0.22, edge: 0.13, sag: 0.08, segs: 2, ...LIGHT });
    }
    if (b.since(1881)) {
      // glass doors along the outer edge of each veranda
      const G = new Bag(), F = new Bag();
      const glaze = (at: Pt, w: number, d: number, out: number, sides: Side[], y0: number, y1: number) => {
        for (const side of sides) {
          const hw = w / 2, hd = d / 2;
          const f = sideFrame(side, at[0] - hw, at[0] + hw, at[1] - hd, at[1] + hd);
          const alongX = side === '+z' || side === '-z';
          const [a, c] = alongX ? [at[0] - hw, at[0] + hw + out] : [at[1] - hd, at[1] + hd + out];
          G.rect(f, a, c, y0 + 0.4, y1, out - 0.06);
          F.rect(f, a, c, y0, y0 + 0.4, out - 0.05);
          F.rect(f, a, c, y1, y1 + 0.14, out - 0.03);
          F.rect(f, a, c, (y0 + y1) / 2 + 0.2, (y0 + y1) / 2 + 0.25, out - 0.03);
          const n = Math.round((c - a) / 1.97);
          for (let i = 0; i <= n; i++) F.rect(f, a + ((c - a - 0.07) * i) / n, a + ((c - a - 0.07) * i) / n + 0.07, y0, y1, out - 0.03);
        }
      };
      WINGS.forEach((w, i) => { if (i < 2) glaze(w.at, w.nx * KEN, w.nz * KEN, 1.0, ['+z', '+x'], FLOOR - 0.05, 2.3); });
      glaze(HALL, 5 * KEN, 4 * KEN, 1.2, ['+z', '+x'], 0.62, 2.6);
      G.add(b, mix(P.windowDark, P.shojiPaper, 0.12), { jitter: false });
      F.add(b, P.hinoki, { jitter: false });
    }
    if (b.since(1881) && !b.since(1951)) {
      // the inn's Western-style wing: painted boards, white corners, sash windows
      const x = -35.2, z = -24.2, w = 8.6, d = 6.4, h = 5.6;
      b.box(w, h, d, P.giyofuBlue, { at: [x, 0.3, z], jitter: false });
      b.box(w + 0.15, 0.35, d + 0.15, P.ishigaki, { at: [x, 0, z], jitter: false });
      b.sym((s) => b.sym((q) => b.box(0.3, h, 0.3, P.giyofuWhite, { at: [x + s * (w / 2 - 0.08), 0.3, z + q * (d / 2 - 0.08)], jitter: false })));
      b.box(w + 0.16, 0.2, d + 0.16, P.giyofuWhite, { at: [x, 3.0, z], jitter: false });
      for (const y of [1.0, 3.7]) {
        for (const u of [-2.9, 0, 2.9]) if (y > 2 || u) b.window(0.95, 1.6, { at: [x + u, y, z + d / 2], facing: '+z', frame: P.giyofuWhite, bars: [1, 2], jitter: false });
        for (const u of [0]) b.window(0.95, 1.6, { at: [x + w / 2, y, z + u], facing: '+x', frame: P.giyofuWhite, bars: [1, 2], jitter: false });
      }
      b.box(1.2, 2.3, 0.12, P.sugiBoard, { at: [x, 0.3, z + d / 2], jitter: false });
      b.sym((s) => b.box(0.18, 2.7, 0.18, P.giyofuWhite, { at: [x + s * 1.1, 0, z + d / 2 + 1.3], jitter: false }));
      b.box(2.8, 0.2, 1.7, P.giyofuWhite, { at: [x, 2.7, z + d / 2 + 0.75], jitter: false });
      b.gable(w, d, 1.9, P.ibushiTile, { at: [x, h + 0.3, z], overhang: 0.45, thick: 0.18, wall: P.giyofuBlue });
      b.collider(w, d, { at: [x, 0, z] });
      b.light([x, 3.3, z + d / 2 + 0.6], 5);
    }
    if (b.since(1951)) {
      for (const [x, z, r] of [[-3.4, 25.4, 0], [36, 8, Math.PI / 2], [-9, -23.6, 0]]) b.group({ at: [x, 0, z], rotY: r }, () => {
        b.box(1.8, 0.09, 0.45, P.pine, { at: [0, 0.4, 0], jitter: false });
        b.sym((s) => b.box(0.12, 0.4, 0.4, P.ishigaki, { at: [s * 0.65, 0, 0], jitter: false }));
      });
      b.box(1.9, 1.1, 0.08, P.sugiBoard, { at: [-26.4, 0.9, 31], jitter: false });
      b.box(1.7, 0.9, 0.1, P.shikkui, { at: [-26.4, 1.0, 31], jitter: false });
      b.sym((s) => b.box(0.12, 2.1, 0.12, P.sugiBoard, { at: [-26.4 + s * 1.0, 0, 31], jitter: false }));
      b.gable(2.4, 0.6, 0.25, P.sugiBoard, { at: [-26.4, 2.1, 31], overhang: 0.1, thick: 0.06, wall: P.sugiBoard });
    }
  },
};
