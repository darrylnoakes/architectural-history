import { P, solarHeater, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, TUBE, arc, boxes, flats, floors, goods, mesh, person, plate, poles, shopWall, strokes, type Box6, type Pt, type Trade } from './shared';

const BZ = -8.6; // the shop fronts of the back arm
const LX = -11.4; // the shop fronts of the left arm
const H = 3.5; // shops
const F = 2.9; // the flats above
const CIN = { x0: -21, x1: -11.4, z0: -19, z1: -4.4, h: 9.2 }; // the cinema at the corner
const BX = [-8.9, -4.0, 0.9, 5.8, 10.7, 15.6]; // six shops at the back
const LZ = [-1.8, 2.8, 7.4, 12.0]; // four at the side

export const shoppingCentre: BuildingDef = {
  id: 'shopping-centre',
  name: 'Neighbourhood shopping centre',
  style: 'Public housing modern',
  date: 'about 1960',
  summary:
    'The new housing estates were planned as neighbourhoods, each with its own schools, clinic and shops, so that a mother with a pram need not cross a main road. This one has ten small shops in an L under a flat concrete canopy, flats over the longer arm, a clinic, a cinema like a closed box at the corner, and a paved square with a tap and a tree. ' +
    'The idea owed much to British town planning, and the state built it cheaply in concrete and grey plaster. ' +
    'Those who kept the shops and those who bought in them were mostly immigrants of the 1950s. The centre is generic: many estates had one like it.',
  materials: ['reinforced concrete', 'concrete block with sprayed plaster', 'terrazzo and concrete paving', 'steel shutters'],
  lookFor: [
    { label: 'Canopy on thin posts', note: 'A flat slab on round steel posts joins all the shops and keeps off sun and winter rain. It is the colonnaded street again at the lowest cost.', at: [3.4, 3.3, -5.3] },
    { label: 'Flats over the shops', note: 'One floor of small flats with balconies. The shopkeepers often lived there.', at: [6.0, 5.2, -7.4] },
    { label: 'Cinema', note: 'A box without windows, since light is the last thing it needs. Before television came in 1966 to 1968, films were the chief evening out.', at: [-14.0, 6.8, -4.1] },
    { label: 'Drinking tap', note: 'A public tap for cold water, set up by many town councils in squares and parks.', at: [6.6, 1.2, 7.4] },
    { label: 'Clinic', note: 'The sick fund of the trade unions ran a clinic in nearly every neighbourhood, and most families belonged to it.', at: [-13.6, 2.3, 17.6] },
  ],
  influences: ['mass-housing'],
  modelledOn: 'Generic; the neighbourhood centres of public housing estates, 1955 to 1975',
  revisions: [
    { year: 1985, note: 'By about 1985 half the shops are shut: people drive to the supermarket, and the cinema lost its audience to television. A kiosk with plastic chairs is the busiest place on the square.' },
    { year: 2015, note: 'About 2015 the town repaves the square and puts a playground under a shade sail. The flower bed and the telephone booth go; the canopy stays.' },
  ],
  build(b) {
    const shut = b.since(1985), sail = b.since(2015);
    const wall = P.shikunPlaster, conc = P.concrete, slab = tint(P.concreteWhite, -0.03);
    const paint = [0x5f8a9c, 0xb9704a, 0x7d9a6a, 0xc9a24a, 0x8a6a7a];

    // ---- the square: paving in two tones, brighter when relaid
    const pave = sail ? 0xcdbfa6 : tint(P.paving, -0.03);
    floors(b, [[-21.4, 21.4, -19.5, 19.4]], 0.03, tint(P.concrete, -0.05));
    floors(b, [[LX + 3.2, 21.2, BZ + 3.2, 19.2]], 0.05, pave);
    floors(b, Array.from({ length: sail ? 5 : 7 }, (_, i): [number, number, number, number] => { const x = LX + 4.6 + i * (sail ? 6 : 4.2); return [x, x + (sail ? 1.2 : 0.18), BZ + 3.2, 19.2]; }), 0.058, sail ? 0xa8604a : tint(pave, -0.09));
    if (!sail) floors(b, [0, 1, 2, 3, 4].map((i): [number, number, number, number] => [LX + 3.2, 21.2, -2 + i * 4.6, -1.82 + i * 4.6]), 0.057, tint(pave, -0.09));

    // ---- the back arm: six shops with a floor of flats
    const x0 = -11.4, x1 = 18.4, zb = -17.4;
    const mid = (x0 + x1) / 2, w = x1 - x0;
    const closed = (i: number) => shut && [1, 2, 4, 7, 9].includes(i);
    shopWall(b, x0 - mid, x1 - mid, H, wall, BX.map((x) => ({ x: x - mid, w: 3.7, h: 2.65, head: 'flat' as const })), [mid, 0.05, BZ], '+z', { t: 0.2, deep: 2.4, inside: 0x6e675a, floor: P.terrazzo });
    boxes(b, [[x0, x1, H - 0.01, H + F + 0.05, zb, BZ], [x0, x1, 0, H, zb, zb + 0.3], [x1 - 0.3, x1, 0, H, zb + 0.3, BZ - 0.2]], wall);
    boxes(b, [[x0 - 0.05, x1 + 0.15, H + F, H + F + 0.55, zb - 0.1, BZ + 0.1]], tint(wall, 0.05));
    floors(b, [[x0 + 0.2, x1 - 0.1, zb + 0.1, BZ - 0.1]], H + F + 0.56, P.concreteDark);
    // balconies and windows of six flats
    boxes(b, BX.flatMap((x): Box6[] => [[x - 2.0, x + 0.9, H + 0.1, H + 0.25, BZ, BZ + 1.3], [x - 2.0, x + 0.9, H + 0.25, H + 1.1, BZ + 1.2, BZ + 1.3]]), slab);
    boxes(b, BX.map((x): Box6 => [x + 0.8, x + 0.9, H + 0.25, H + F, BZ, BZ + 1.3]), tint(wall, -0.03));
    flats(b, BX.flatMap((x): [number, number, number, number][] => [[x - 1.0, H + 0.25, 1.5, 2.15], [x + 1.7, H + 1.05, 1.0, 1.25]]), P.windowDark, [0, 0, BZ], '+z', 0.03);
    flats(b, BX.flatMap((x, i): [number, number, number, number][] => (i % 2 ? [[x - 1.0, H + 1.3, 1.5, 1.1]] : [[x + 1.7, H + 1.65, 1.0, 0.65]])), P.whiteCityPlaster, [0, 0, BZ], '+z', 0.045);
    flats(b, BX.flatMap((x): [number, number, number, number][] => [[x - 1.4, H + 1.0, 1.0, 1.2], [x + 0.9, H + 1.5, 0.5, 0.6], [x + 0.4, 2.3, 0.6, 0.6]]).map(([x, y, a, h]) => [-x, y, a, h]), P.windowDark, [0, 0, zb], '-z', 0.03);
    flats(b, BX.map((x): [number, number, number, number] => [-(x - 1.4), 0.05, 0.95, 2.05]), P.doorGreenLevant, [0, 0, zb], '-z', 0.04);
    flats(b, [[-1.6, H + 1.0, 1.1, 1.2], [2.0, H + 1.0, 1.1, 1.2]], P.windowDark, [x1, 0, (zb + BZ) / 2], '+x', 0.03);
    // the stair to the gallery behind, and washing on the lines
    b.stairs(1.2, H + 0.1, 5.8, 13, conc, { at: [x1 + 0.6, 0, zb + 3.6] });
    b.collider(1.2, 5.8, { at: [x1 + 0.6, 0, zb + 3.6] });
    boxes(b, [[x1, x1 + 1.2, H - 0.1, H + 0.1, zb - 0.0, zb + 0.75], [x1 + 1.15, x1 + 1.2, H + 0.1, H + 1.0, zb, zb + 0.75]], conc);
    flats(b, [[-(zb + 0.45), H + 0.1, 0.8, 2.0]], P.doorGreenLevant, [x1, 0, 0], '+x', 0.04);
    b.loose(() => {
      b.beam([4, H + 1.25, zb - 0.55], [9, H + 1.25, zb - 0.55], 0.03, 0.03, P.steel, Q);
      boxes(b, [0, 1, 2, 3, 4].map((i): Box6 => [4.3 + i * 0.95, 5.0 + i * 0.95, H + 0.45, H + 1.24, zb - 0.57, zb - 0.54]), P.linenSail);
    });
    for (const x of [4, 9]) b.beam([x, H + 1.25, zb], [x, H + 1.25, zb - 0.6], 0.04, 0.04, P.steel, Q);
    for (let i = 0; i < 6; i++) solarHeater(b, [BX[i], H + F + 0.56, zb + 2.6 + (i % 2) * 2.2], 0);

    // ---- the left arm: four shops, the clinic at its end, one storey
    const lz0 = CIN.z1, lz1 = 18.6, lx = -19.2, lm = (lz0 + lz1) / 2;
    shopWall(b, -(lz1 - lm), lm - lz0, H, wall, LZ.map((z) => ({ x: -(z - lm), w: 3.4, h: 2.65, head: 'flat' as const })), [LX, 0.05, lm], '+x', { t: 0.2, deep: 2.4, inside: 0x6e675a, floor: P.terrazzo });
    boxes(b, [[lx, LX, H - 0.01, H + 0.3, lz0, lz1], [lx, lx + 0.3, 0, H, lz0, lz1], [lx + 0.3, LX - 0.2, 0, H, lz1 - 0.3, lz1]], wall);
    boxes(b, [[lx - 0.12, LX + 0.1, H + 0.3, H + 0.55, lz0, lz1 + 0.12]], tint(wall, 0.05));
    flats(b, [-9, -5, -1, 3, 7].map((u): [number, number, number, number] => [u, 2.1, 1.1, 0.7]), P.windowDark, [lx, 0, lm], '-x', 0.03);
    flats(b, [[-6, 0.05, 1, 2.05], [5, 0.05, 1, 2.05]], P.doorGreenLevant, [lx, 0, lm], '-x', 0.04);
    // the clinic: its own door on the end wall, a band of frosted windows, a plain blue plate
    const cxm = (lx + LX) / 2;
    flats(b, [[-2.0, 1.1, 2.4, 1.2]], P.windowDark, [cxm, 0, lz1], '+z', 0.03);
    flats(b, [[-2.0, 1.1, 2.4, 0.6], [1.7, 0.05, 1.3, 2.25]], P.whiteCityPlaster, [cxm, 0, lz1], '+z', 0.045);
    boxes(b, [[cxm + 0.6, cxm + 2.8, 2.5, 2.62, lz1, lz1 + 0.8]], slab);
    b.box(2.8, 0.55, 0.08, 0x3c6f96, { at: [cxm - 0.4, 2.75, lz1 + 0.05], ...Q });
    strokes(b, 2.2, 0.3, P.white, [cxm - 0.4, 2.87, lz1 + 0.09], '+z', 'clinic', { off: 0.012 });

    // ---- the canopy round the L on thin posts
    boxes(b, [[LX, x1 + 0.4, 2.95, 3.13, BZ + 0.01, BZ + 3.1], [LX + 0.01, LX + 3.1, 2.95, 3.13, BZ + 3.1, lz1 - 0.6]], slab);
    boxes(b, [[LX + 3.1, x1 + 0.45, 2.88, 3.22, BZ + 3.1, BZ + 3.2], [LX + 3.1, LX + 3.2, 2.88, 3.22, BZ + 3.2, lz1 - 0.6]], tint(slab, 0.05));
    for (let i = 0; i < 6; i++) b.cyl(0.07, 2.95, P.steel, { at: [-3.4 + i * 4.2, 0, BZ + 2.7], segs: 6, ...Q });
    for (let i = 0; i < 5; i++) b.cyl(0.07, 2.95, P.steel, { at: [LX + 2.7, 0, BZ + 2.7 + i * 5.7], segs: 6, ...Q });

    // ---- shop signs, goods, shutters
    const trades: Trade[] = ['bread', 'fruit', 'cotton', 'jars', 'soap', 'fruit', 'leather', 'cotton', 'bread', 'fruit'];
    const spots: [number, number, '+z' | '+x'][] = [...BX.map((x): [number, number, '+z'] => [x, BZ, '+z']), ...LZ.map((z): [number, number, '+x'] => [LX, z, '+x'])];
    spots.forEach(([x, z, f], i) => {
      const at: [number, number, number] = [x, 0, z];
      flats(b, [[0, 2.72, 3.4, 0.22]], paint[i % 5], at, f, 0.03);
      if (closed(i)) {
        flats(b, [[0, 0.05, i < 6 ? 3.7 : 3.4, 2.65]], P.tinSheet, at, f, 0.03);
        flats(b, Array.from({ length: 6 }, (_, k): [number, number, number, number] => [0, 0.35 + k * 0.4, i < 6 ? 3.7 : 3.4, 0.05]), tint(P.tinSheet, -0.1), at, f, 0.045);
        return;
      }
      strokes(b, 2.6, 0.2, P.white, [x, 2.73, z], f, 's' + i, { off: 0.045 });
      const o = f === '+z' ? [0.5, -0.5] : [-0.5, -0.5];
      boxes(b, [f === '+z' ? [x - 1.6, x + 0.8, 0.09, 0.9, z - 1.0, z - 0.35] : [x - 1.0, x - 0.35, 0.09, 0.9, z - 0.8, z + 1.6]], P.whiteCityPlaster);
      goods(b, trades[i], f === '+z' ? [x - 0.4, 0, z - 0.65] : [x - 0.65, 0, z + 0.4], f, 0.9, i);
      if (i % 2 === 0) person(b, f === '+z' ? [x + o[0] * 2.4, 0.09, z - 1.3] : [x - 1.4, 0.09, z - 1.2], [0xd9d4c4, 0x5b6f86, 0x8a6a5a][i % 3], { head: 0x3b2c22 });
      flats(b, [[0, 2.45, 1.3, 0.07]], P.windowLit, f === '+z' ? [x, 0, z - 1.9] : [x - 1.9, 0, z], f, 0.02);
    });
    for (const [x, z] of [[0, BZ + 1.8], [11, BZ + 1.8], [LX + 1.8, 6]]) b.light([x, 0.05, z], 5, TUBE);

    // ---- the cinema: a closed box, a glazed foyer under a slab, a framed poster wall and a blank upright sign
    const cw = CIN.x1 - CIN.x0, cd = CIN.z1 - CIN.z0, cmx = (CIN.x0 + CIN.x1) / 2;
    b.box(cw, CIN.h, cd, tint(wall, -0.05), { at: [cmx, 0, (CIN.z0 + CIN.z1) / 2], ...Q });
    boxes(b, [[CIN.x0 - 0.12, CIN.x1 + 0.12, CIN.h, CIN.h + 0.3, CIN.z0 - 0.12, CIN.z1 + 0.12]], slab);
    boxes(b, [0, 1, 2, 3].map((i): Box6 => [CIN.x0 - 0.25, CIN.x0, 0, CIN.h, CIN.z0 + 0.5 + i * 4.4, CIN.z0 + 0.95 + i * 4.4]), conc);
    b.box(3.4, 1.4, 4.2, tint(wall, -0.02), { at: [cmx, CIN.h + 0.3, CIN.z0 + 3], ...Q });
    // the front wall above the low arm: vertical ribs, and a painted panel for the week's film
    flats(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [-4.1 + i * 0.75, H + 0.8, 0.28, CIN.h - H - 1.2]), slab, [cmx, 0, CIN.z1], '+z', 0.08);
    b.box(4.4, 3.2, 0.1, 0xb9704a, { at: [cmx + 2.0, H + 1.4, CIN.z1 + 0.06], ...Q });
    if (!shut) { flats(b, [[0.7, 0.4, 1.5, 2.3], [-1.0, 0.9, 1.3, 1.6]], P.whiteCityCream, [cmx + 2.0, H + 1.4, CIN.z1 + 0.11], '+z', 0.02); flats(b, [[-1.0, 1.0, 1.0, 0.8], [0.7, 1.5, 1.1, 0.9]], 0x5f8a9c, [cmx + 2.0, H + 1.4, CIN.z1 + 0.11], '+z', 0.035); }
    // its doors on the canopy walk, at the inner corner
    const dz = -6.5;
    flats(b, [[0, 0.05, 3.2, 2.5]], shut ? P.tinSheet : P.windowDark, [LX, 0, dz], '+x', 0.03);
    flats(b, [-1.62, -0.55, 0.55, 1.62].map((u): [number, number, number, number] => [u, 0.05, 0.09, 2.5]), P.steel, [LX, 0, dz], '+x', 0.05);
    b.box(0.25, 4.2, 1.1, shut ? P.concreteDark : 0x9a3a34, { at: [LX + 0.2, 4.4, dz], ...Q });
    if (!shut) for (const f of ['+z', '-z'] as const) flats(b, [[0, 4.7, 0.09, 3.5]], P.neonRed, [LX + 0.2, 0, dz + (f === '+z' ? 0.55 : -0.55)], f, 0.03);
    flats(b, [[0, 0.1, 1.2, 2.1], [3.6, 0.1, 1.2, 2.1]], P.doorGreenLevant, [cmx - 1.8, 0, CIN.z0], '-z', 0.04);

    // ---- colliders
    b.collider(w, BZ - zb, { at: [mid, 0, (BZ + zb) / 2] }); b.collider(cw, cd, { at: [cmx, 0, (CIN.z0 + CIN.z1) / 2] });
    b.collider(LX - lx, lz1 - lz0, { at: [cxm, 0, lm] });

    // ---- the square: a tap, a pine, benches of concrete, people
    boxes(b, [[6.3, 6.9, 0.05, 1.0, 7.1, 7.7], [5.9, 7.3, 0.05, 0.2, 7.5, 8.5]], tint(P.terrazzo, -0.04));
    b.beam([6.6, 1.0, 7.4], [6.6, 1.15, 7.6], 0.05, 0.05, P.steel, Q);
    b.collider(0.6, 0.6, { at: [6.6, 0, 7.4] }); // the tap's pillar
    b.tree(9, { at: [15.6, 0, 11.2], kind: 'pine' });
    boxes(b, [[12.6, 14.4, 0.42, 0.52, 8.2, 8.65], [12.8, 13.0, 0.05, 0.42, 8.25, 8.6], [14.0, 14.2, 0.05, 0.42, 8.25, 8.6], [16.9, 18.7, 0.42, 0.52, 14.4, 14.85], [17.1, 17.3, 0.05, 0.42, 14.45, 14.8], [18.3, 18.5, 0.05, 0.42, 14.45, 14.8]], conc);
    ([[2.0, 0.2, 0xd9d4c4], [2.7, 0.8, 0x9b5a4a], [-5.6, 9.2, 0x5b6f86], [8.2, 5.2, 0x6d7a55], [13.4, 8.0, 0x3c5a80], [-7.0, -3.6, 0xd9d4c4]] as const).forEach(([x, z, c], i) => person(b, [x, 0.05, z], c, { sit: i === 4, head: [0x3b2c22, 0xc9b98a, 0x3b2c22][i % 3] }));
    // a pram, as a box on wheels
    boxes(b, [[3.2, 4.0, 0.45, 0.85, 0.6, 1.05]], 0x3c5a80); boxes(b, [[3.25, 3.4, 0.05, 0.45, 0.6, 1.05], [3.8, 3.95, 0.05, 0.45, 0.6, 1.05]], P.iron);

    if (!sail) {
      // the round bed of roses and the telephone booth
      const bed = arc(1.4, 10.4, 2.9, 0, Math.PI * 2, 16).slice(0, 16) as Pt[];
      plate(b, bed, 0.05, 0.42, conc);
      plate(b, arc(1.4, 10.4, 2.55, 0, Math.PI * 2, 16).slice(0, 16) as Pt[], 0.4, 0.12, P.soil);
      b.lasting(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.5 + (i % 4) * 0.55; b.blob(0.5, shut ? tint(P.olive, -0.05) : i % 3 ? P.leafDark : 0xb5473f, { at: [1.4 + Math.cos(a) * r, 0.7, 10.4 + Math.sin(a) * r], detail: 0, stretch: [1, 0.75, 1], ...Q }); } });
      boxes(b, [[10.2, 11.2, 2.15, 2.35, 13.6, 14.6], [10.2, 11.2, 0.05, 0.15, 13.6, 14.6], ...[[10.2, 13.6], [11.12, 13.6], [10.2, 14.52], [11.12, 14.52]].map(([x, z]): Box6 => [x, x + 0.08, 0.15, 2.15, z, z + 0.08])], 0xc9a24a);
      for (const [f, x, z] of [['-z', 10.7, 13.62], ['+x', 11.18, 14.1], ['-x', 10.22, 14.1]] as const) b.panel(0.8, 1.9, P.glass, { at: [x, 0.2, z], facing: f, depth: 0.02, mat: 'glass', glow: false });
      boxes(b, [[10.5, 10.9, 1.1, 1.7, 13.7, 13.85]], P.concreteDark);
      b.collider(1, 1, { at: [10.7, 0, 14.1] }); // the telephone booth
    }
    if (shut) {
      // the kiosk with its chairs
      const kx = -3.6, kz = 14.6;
      boxes(b, [[kx - 1.5, kx + 1.5, 0.05, 1.05, kz - 1.2, kz + 1.2], [kx - 1.5, kx + 1.5, 1.05, 2.5, kz - 1.2, kz - 1.05]], 0x3c6f96);
      b.collider(3, 2.4, { at: [kx, 0, kz] });
      boxes(b, [[kx - 1.35, kx + 1.35, 1.05, 2.45, kz - 1.05, kz + 0.9]], SHADE);
      boxes(b, [[kx - 2.0, kx + 2.0, 2.5, 2.68, kz - 1.5, kz + 2.1]], P.white);
      goods(b, 'fruit', [kx, 0, kz + 1.0], '+z', 1.06, 1);
      flats(b, [[0, 2.2, 1.6, 0.08]], P.windowLit, [kx, 0, kz + 0.95], '+z', 0.02);
      b.light([kx, 0.05, kz + 2], 4, TUBE);
      b.loose(() => {
        const seats: Box6[] = [];
        for (const [x, z] of [[0.2, 15.2], [1.0, 16.8], [1.9, 15.1], [3.6, 16.2], [4.6, 17.4]]) seats.push([x - 0.24, x + 0.24, 0.4, 0.46, z - 0.24, z + 0.24], [x - 0.24, x + 0.24, 0.46, 0.9, z - 0.26, z - 0.2], [x - 0.22, x - 0.17, 0.05, 0.4, z - 0.2, z + 0.2], [x + 0.17, x + 0.22, 0.05, 0.4, z - 0.2, z + 0.2]);
        boxes(b, seats, P.white);
        boxes(b, [[0.75, 1.45, 0.72, 0.77, 15.65, 16.35], [1.06, 1.14, 0.05, 0.72, 15.96, 16.04], [3.9, 4.6, 0.72, 0.77, 16.5, 17.2], [4.21, 4.29, 0.05, 0.72, 16.81, 16.89]], P.vendingRed);
      });
      person(b, [1.9, 0.05, 15.1], 0x5b6066, { sit: true, head: 0x9a9a98 }); person(b, [0.2, 0.05, 15.2], 0x3c5a80, { sit: true, head: 0x3b2c22 });
    }
    if (sail) {
      // a playground on soft matting under two stretched cloths
      plate(b, arc(1.6, 7.6, 5.0, 0, Math.PI * 2, 18).slice(0, 18) as Pt[], 0.05, 0.04, 0x4f8f9c);
      plate(b, arc(0.6, 8.4, 2.4, 0, Math.PI * 2, 14).slice(0, 14) as Pt[], 0.08, 0.03, 0xd9a040);
      const tops: [number, number, number][] = [[-3.6, 4.6, 3.2], [6.6, 3.6, 3.6], [6.0, 5.0, 12.4], [-2.8, 3.8, 11.8]];
      b.loose(() => {
        poles(b, tops.map(([x, y, z]): [number, number, number, number] => [x, 0.05, z, y + 0.1]), P.steel, 0.07);
        const [A, B, C, D] = tops, m: [number, number, number] = [1.6, 3.7, 7.7];
        for (const [p, q, c] of [[A, B, 0xe0b04a], [B, C, 0xd98a4a], [C, D, 0xe0b04a], [D, A, 0xd98a4a]] as const) mesh(b, [...p, ...m, ...q, ...p, ...q, ...m], c);
      });
      boxes(b, [[0.2, 1.6, 1.25, 1.33, 7.8, 9.2], ...[[0.2, 7.8], [1.5, 7.8], [0.2, 9.1], [1.5, 9.1]].map(([x, z]): Box6 => [x, x + 0.1, 0.09, 2.3, z, z + 0.1])], 0x9b2f2b);
      b.beam([1.6, 1.3, 8.5], [4.1, 0.15, 8.5], 0.7, 0.07, 0x3f8f6a, Q); b.beam([0.2, 0.1, 8.5], [0.2, 1.3, 8.5], 0.5, 0.05, P.steel, Q);
      b.collider(2, 1.4, { at: [1.2, 0, 8.5] }); // the climbing frame and the high end of its slide
      person(b, [3.6, 0.09, 6.0], 0xc9a24a, { sit: true, head: 0x3b2c22 }); person(b, [-1.4, 0.09, 5.4], 0x9b2f2b, { head: 0x3b2c22 });
    }
  },
};
