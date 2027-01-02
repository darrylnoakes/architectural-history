import { P, mix, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, frame, fuel, ground, heap, kilnCut, people, pots, sheets, sherds, walls, type Bx, type P2, type Side, type V } from './shared';

/** Little lamps: a flat round body and a nozzle to the front. 26 triangles each. */
function lamps(b: Parameters<typeof boxes>[0], list: readonly V[], color: number, s = 1): void {
  b.loose(() => {
    const B = new Bag(), D = new Bag();
    for (const [x, y, z] of list) { B.cyl(x, y, z, 0.075 * s, 0.05 * s, 6, 0.06 * s).box(x, y, z + 0.085 * s, 0.05 * s, 0.035 * s, 0.07 * s); D.quad([x - 0.014 * s, y + 0.037 * s, z + 0.11 * s], [x + 0.014 * s, y + 0.037 * s, z + 0.11 * s], [x + 0.014 * s, y + 0.037 * s, z + 0.08 * s], [x - 0.014 * s, y + 0.037 * s, z + 0.08 * s]); }
    B.put(b, color, STILL); D.put(b, DARK, STILL);
  });
}

export const lampAndDyeWorks: BuildingDef = {
  id: 'lamp-and-dye-works',
  name: 'Lamps and dyed cloth',
  style: 'Roman colony, 2nd century',
  date: 'about AD 150',
  summary:
    'Two trades in one yard. Clay lamps are pressed in two-part moulds, joined, and fired by the hundred, many with the maker’s name on the base. Corinth’s fine, unglazed, pale lamps were sold all over Greece from about AD 100. ' +
    'On the other side cloth is dipped in rows of heated vats and hung to dry. ' +
    'The dye works proposed in this district are older than this one: in the city, a building of the 6th century BC by the Peirene spring, with basins and shells of the purple sea snail. A Roman dye shop, and the two trades side by side, are assumed.',
  materials: ['rubble with bands of brick', 'fired brick', 'waterproof plaster', 'Roman tiles', 'plaster moulds'],
  modelledOn:
    'No single workshop. The lamps follow those found at Corinth and classed by Oscar Broneer in 1930; other scholars have since refined his dates. The vats follow plastered basins of Hellenistic date on the Rachi ridge at Isthmia, first published as dye works; others have read them as olive presses.',
  lookFor: [
    { label: 'Rows of vats', note: 'Round plastered tanks sunk in a raised floor, with a fire beneath the warm ones. Cloth goes from bath to bath for a deeper colour.', at: [-7.0, 1.2, -5.0] },
    { label: 'Two-part moulds', note: 'One half gives the top of the lamp with its picture, the other the base. A mould could be cast from any lamp, so rivals copied Corinth’s freely.', at: [8.0, 1.2, 1.3] },
    { label: 'Lamps for sale', note: 'Cheap and light, packed in straw for the ships. Drawn a little larger than life here.', at: [6.0, 1.4, 9.9] },
    { label: 'Cloth on the lines', note: 'True purple from sea snails was a luxury. Plant dyes such as madder gave cheaper reds and purples.', at: [-4.4, 2.2, 3.4] },
    { label: 'Bands of brick', note: 'Layers of flat bricks level a wall of small stones.', at: [13.05, 1.4, 4.4] },
  ],
  build(b) {
    const open = b.cutaway, stone = P.rubble, brick = mix(P.brickRed, P.brickOrange, 0.55), plaster = P.cisternPlaster, earth = mix(P.rendzinaSoil, P.cobble, 0.25), S: Side[] = ['+z', '-z', '+x', '-x'];
    const purple = 0x6b3558, plum = 0x4e2d4a, madder = 0xa3473a, rose = 0xb7717a, wool = 0xe6dcc6, buff = 0xe0c79c;
    ground(b, [[-13, 10], [13, 10], [13, -10], [-13, -10]], earth, 0.05);
    const courses = (x0: number, x1: number, z0: number, z1: number, ys: number[], only: Side[]) => { const L: Bx[] = []; for (const y of ys) for (const s of only) { const e = 0.08; if (s === '+z' || s === '-z') L.push([(x0 + x1) / 2, y, s === '+z' ? z1 : z0, x1 - x0 + e, 0.22, e * 2]); else L.push([s === '+x' ? x1 : x0, y, (z0 + z1) / 2, e * 2, 0.22, z1 - z0 + e]); } boxes(b, L, brick, STILL); };

    // ---- the dye hall, X -13 to 2: an arcade of brick to the yard
    const h = 3.6;
    walls(b, [-13, 2, -10, -2.6], 0, h, 0.5, stone, [['-z', -9, 0.8, 0.6, 2.4], ['-z', -2, 0.8, 0.6, 2.4], ['-x', -6, 0.8, 0.6, 2.4]], { skip: ['+z'], stones: ['-z', '+x', '-x'], stone: 0.85, course: 0.42, seed: 2 });
    courses(-13, 2, -10, -2.6, [0.9, 2.0, 3.35], ['-z', '+x', '-x']);
    b.archWall(15, h, 0.5, brick, { at: [-5.5, 0, -2.85], openings: 4, openW: 2.7, openH: 2.9, shape: 'round', jitter: false }); for (let i = 0; i <= 4; i++) b.collider(i % 4 ? 1.05 : 0.6, 0.5, { at: [-13 + i * 3.75 + (i === 0 ? 0.3 : i === 4 ? -0.3 : 0), 0, -2.85] });
    if (!open) b.tileRoof(15, 7.4, 1.7, P.romanTile, { at: [-5.5, h, -6.3], system: 'laconian', detail: 'low', overhang: 0.4, wall: stone, jitter: false }); else bars(b, [-9.2, -5.5, -1.8].map((x) => [[x, h - 0.1, -9.7], [x, h - 0.1, -3], 0.2] as [V, V, number]), P.oak, STILL);
    // the raised floor with eight vats and two stoke holes in its front
    boxes(b, [[-6.4, 0.05, -7.0, 10.8, 0.75, 4.4]], tint(plaster, 0.02), STILL);
    { const R = new Bag(), dip = [purple, purple, plum, plum, madder, rose, madder, wool]; for (let i = 0; i < 8; i++) { const x = -10.6 + (i % 4) * 2.8, z = i < 4 ? -8.0 : -5.9; R.turn(x, z, [[0.86, 0.8], [0.82, 0.98], [0.66, 0.98], [0.64, 0.8]], 10); b.cyl(0.66, 0.03, dip[i], { at: [x, 0.82, z], segs: 10, jitter: false }); } R.put(b, plaster, STILL); }
    for (const x of [-9.2, -3.6]) { boxes(b, [[x, 0.05, -4.79, 0.7, 0.55, 0.05]], DARK, STILL); boxes(b, [[x, 0.08, -4.75, 0.42, 0.22, 0.05]], EMBER, { jitter: false, glow: true }); } b.light([-9.2, 0.1, -4.2], 2.4, 0xff9a4a);
    // the tank that feeds them, with a lead pipe
    boxes(b, [[1.0, 0.05, -9.0, 1.0, 1.7, 1.1], [0.2, 0.05, -7.0, 1.0, 1.7, 0.18], [0.2, 0.05, -9.1, 1.0, 1.7, 0.18]], plaster, STILL); boxes(b, [[0.5, 1.5, -8.05, 1.9, 0.05, 1.9]], mix(P.water, plaster, 0.25), { mat: 'glass', jitter: false }); boxes(b, [[-0.4, 0.05, -8.05, 0.18, 1.7, 2.1], [1.4, 0.05, -7.6, 0.18, 1.7, 1.4]], plaster, STILL); bars(b, [[[-0.5, 1.2, -7.0], [-1.6, 1.05, -7.0], 0.12]], P.lead, STILL);

    // ---- the lamp shop, X 4 to 13, with its counter to the street
    const h2 = 3.3;
    walls(b, [4, 13, 0.4, 9.6], 0, h2, 0.45, stone, [['+z', 6.6, 3.2, 1.5, 0.95], ['+z', 10.8, 1.3, 2.4], ['-z', 11.2, 1.1, 2.1], ['+x', 5, 0.8, 0.8, 1.7], ['-x', 3.6, 0.8, 0.8, 1.7]], { stones: S, stone: 0.8, course: 0.42, seed: 8 });
    courses(4, 13, 0.4, 9.6, [2.68], S); courses(4, 13, 0.4, 9.6, [0.7], ['+x', '-x']);
    if (!open) b.tileRoof(9, 9.2, 1.9, P.romanTile, { at: [8.5, h2, 5], ridge: 'z', system: 'laconian', detail: 'low', overhang: 0.35, wall: stone, jitter: false }); else boxes(b, [[8.5, h2 - 0.2, 5, 8.6, 0.2, 0.2]], P.oak, STILL);
    walls(b, [4.45, 12.55, 5.4, 5.7], 0, h2 - 0.4, 0.3, P.stucco, [['+z', 11.2, 1.0, 2.1]], { skip: ['-z', '+x', '-x'] });
    b.loose(() => { boxes(b, [[6.6, 0.95, 9.65, 3.4, 0.08, 0.7], [7.6, 0.05, 1.3, 5.2, 0.75, 0.9], [7.6, 0.05, 3.6, 4.2, 0.75, 0.8], [6.6, 1.2, 5.95, 4.0, 0.06, 0.45], [6.6, 1.75, 5.95, 4.0, 0.06, 0.45]], P.pine, STILL); });
    lamps(b, Array.from({ length: 12 }, (_, i) => [5.3 + (i % 6) * 0.5, 1.03, 9.5 + (i > 5 ? 0.3 : 0)] as V), buff, 1.7);
    if (open) lamps(b, Array.from({ length: 12 }, (_, i) => [4.95 + (i % 6) * 0.62, i < 6 ? 1.26 : 1.81, 5.95] as V), buff, 1.6);
    { // moulds: pairs of plaster blocks lying open, a hollow in each
      const M = new Bag(), D = new Bag(); for (let i = 0; i < 5; i++) for (const u of [-0.21, 0.21]) { const x = 5.7 + i * 0.98 + u; M.box(x, 0.8, 1.35, 0.36, 0.14, 0.44); D.cyl(x, 0.935, 1.32, 0.13, 0.012, 7).box(x, 0.935, 1.49, 0.07, 0.012, 0.1); } b.loose(() => { M.put(b, P.white, STILL); D.put(b, tint(P.stucco, -0.2), STILL); });
      lamps(b, Array.from({ length: 5 }, (_, i) => [5.9 + i * 0.76, 0.8, 3.6] as V), mix(P.mud, buff, 0.45), 1.7); }
    // ---- the yard behind the shop: the kiln, its wood and the spoilt lamps
    const kc = mix(P.brickRed, P.mudbrick, 0.45), LP: P2[] = [[0.14, 0], [0.16, 0.12], [0, 0.14]];
    if (open) kilnCut(b, 7.0, -4.6, 2.2, kc, { ware: buff, prof: LP, fire: true, rot: -0.5 }); else updraughtKiln(b, [7, 0.04, -4.6], -0.1, { d: 2.2, lit: true, color: kc, seed: 4 });
    b.light([7, 0.1, -2.4], 2.6, 0xff9a4a); fuel(b, 11.2, -8.4, 2.6, 1.8, 1.1); heap(b, 11.2, -3.4, 1.3, 0.65, mix(buff, earth, 0.35), { y: 0.03 }); sherds(b, 11.2, -3.4, 1.3, 0.65, 18, buff, { seed: 7, size: 0.2 }); heap(b, 4.4, -8.6, 0.9, 0.7, 0xd9cfa6, { y: 0.03 });
    walls(b, [2, 13, -10, 0.4], 0, 2.1, 0.45, stone, [], { skip: ['+z', '-x'], stones: ['-z', '+x'], stone: 0.7, course: 0.42, seed: 11 }); courses(2, 13, -10, 0.4, [2.0], ['-z', '+x']);

    // ---- the drying yard and its low wall to the street
    walls(b, [-13, 4, -2.6, 10], 0, 1.35, 0.4, stone, [['+z', -0.4, 2.4, 1.35]], { skip: ['-z', '+x'], stones: ['+z', '-x'], stone: 0.65, course: 0.44, seed: 13 }); courses(-13, -1.6, 9.6, 10, [1.27], ['+z']); courses(0.8, 4, 9.6, 10, [1.27], ['+z']);
    const L: [V, V, number][] = [], C = [purple, wool, madder, plum, rose].map(() => new Bag());
    [0.6, 2.8, 5.0, 7.2].forEach((z, r) => {
      for (const x of [-11.6, -7.1, -2.6]) L.push([[x, 0.05, z], [x, 2.6, z], 0.12]); L.push([[-11.6, 2.5, z], [-2.6, 2.5, z], 0.05]);
      for (let i = 0; i < 6; i++) { const x = -11.3 + i * 1.46 + (i > 2 ? 0.25 : 0), w = 1.2, d = 1.35 + 0.35 * ((i * 5 + r) % 3) / 2, B = C[(i * 2 + r * 3) % 5]; for (let k = 0; k < 2; k++) { const e = (j: number) => 0.08 * (j % 2 ? 1 : -1); B.quad([x + (k * w) / 2, 2.5 - d, z + e(k)], [x + ((k + 1) * w) / 2, 2.5 - d, z + e(k + 1)], [x + ((k + 1) * w) / 2, 2.52, z], [x + (k * w) / 2, 2.52, z]); } }
    });
    bars(b, L, P.oak, STILL); b.loose(() => { C.forEach((B, i) => B.put(b, [purple, wool, madder, plum, rose][i], STILL)); });
    b.loose(() => { boxes(b, [[1.6, 0.05, 1.6, 1.5, 0.5, 1.0], [1.9, 0.05, 3.2, 1.0, 0.4, 0.8]], wool, STILL); }); pots(b, [[2.9, 0.05, 6.0], [3.2, 0.05, 6.9], [2.6, 0.05, 6.7]], [[0.05, 0], [0.22, 0.4], [0.09, 0.8], [0.11, 0.95], [0, 0.9]], P.terracotta, { jitter: false });
    people(b, [[-8.0, 0.8, -7.0, 0x8a6a4a], [-2.6, 0.05, -4.0, madder], [-6.2, 0.05, 1.8, wool], [6.9, 0.05, 2.3, 0x6d7f8a], [6.6, 0.05, 8.4, 0x9c5a3e], [9.4, 0.05, -2.6, 0x7a5a3a]]);
    frame(b, [2.3, 3.8, -9.4, -7.4], 0.05, 1.9, 1.9, 1, P.oak, { w: 0.12 }); sheets(b, [[[2.1, 2.0, -7.2], [4.0, 2.0, -7.2], [4.0, 2.0, -9.6], [2.1, 2.0, -9.6]]], P.reed);
  },
};
