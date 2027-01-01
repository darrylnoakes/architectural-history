import { P, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, barrelX, bx, flats, floors, heap, oilLamp, pool, prism, rounds, shell, smoke, solid, stokeHole, stones, wall } from './shared';

/*
 * 9.8 x 15.6 m, the door at +Z. The heated core keeps the measured plan of the bath south of Temple E: 5 x 8.8 m, from front
 * to back the warm room (3.8 x 2.3), the hot room (3.8 x 3) and three cubicles with the furnace in the middle one. Real
 * north is +Z here, so the road lies on the left. What is not from that plan: the hall across the front, the cold corner and
 * the jar room at the right, which follow the bath on the Lechaion Road. Cut open, the vaults, the hall roof and the walls
 * towards +Z and +X are down, and the right half of both heated floors is up.
 */
const L = -4.6, M = 0.4, R = 5.2; // left wall, the core's right wall, right wall (outer faces)
const ZF = 6.4, ZA = 1.6, ZB = -7.21; // front, front of the core, back
const X0 = L + 0.6, X1 = M - 0.6; // the heated rooms inside
const W5 = [-1.31, 1.0], W4 = [-4.81, -1.81], W3 = [-6.61, -5.31]; // warm, hot, cubicles, back to front
const FL = 0.15, HOT = 0.85, H = 2.9, HH = 3.1; // floors; springing of the vaults; eaves of the hall
const FX = -2.72; // the furnace

export const byzantineBath: BuildingDef = {
  id: 'byzantine-bath',
  name: 'Small Byzantine bath',
  style: 'Middle Byzantine',
  date: 'about 1095',
  summary:
    'Corinth is full again in these years, with silk, glass and glazed pots to sell, and small baths stand between the houses and the workshops. This one has a warm room and a hot room, each under four metres long. ' +
    'It works as a Roman bath did. The floors stand on stacks of tile, the smoke of one fire passes under both rooms, and channels in the walls carry it up and out. Only the scale and the finish are humbler. ' +
    'It did not last long. By about the middle of the twelfth century it was a ruin, and it still lay there when the Franks built beside it.',
  materials: ['soft limestone and tile in white lime mortar', 'square tiles (floor stacks)', 'reused marble and ancient blocks', 'waterproof plaster', 'clay roof tiles'],
  influences: ['constantinople-dome'],
  modelledOn:
    'The bath south of Temple E at Corinth, dug by Charles Williams of the American School in 1994 and 1996 and published in 1997. The pottery puts its building in the late eleventh or very early twelfth century. The two heated rooms, the three cubicles and the furnace keep its measurements. Its western side has not been dug. ' +
    'The entrance hall, the cold corner and the room of jars are borrowed from the bath on the Lechaion Road, published by Robert Scranton in 1957. Only low walls remain of either. The heights, the vaults and all roofs are assumed; the low dome is a form known from a Byzantine bath at Loutres in Crete. ' +
    'Four baths of the eleventh and twelfth centuries are counted at Corinth.',
  lookFor: [
    { label: 'Warm room (tepidarium)', note: 'One row of tile stacks under the floor. The smoke came here second, after the hot room.', at: [-1.4, 1.0, -0.1] },
    { label: 'Hot room (caldarium)', note: 'Two rows of stacks, and more channels in the walls. Short clay tubes held the marble or plaster facing away from the wall, so that hot air rose behind it.', at: [-3, 1.2, -3.3] },
    { label: 'Furnace', note: 'Fed from outside through a hole about 40 centimetres wide. A cubicle on each side shared its heat. Their use is not certain: here one is a tank and the other a tub.', at: [FX, 0.8, ZB - 0.1] },
    { label: 'Room of jars', note: 'Four great jars stood in such a room in the bath on the Lechaion Road. Scranton thought that they held water for bathers who were served one by one.', at: [2.8, 1.7, -4.4] },
    { label: 'Cold pit', note: 'About a metre square. At the Lechaion Road a pit of this size may have been a plunge or a shower. It was much deeper than this one.', at: [3.9, 0.7, 0.2] },
    { label: 'Old stones', note: 'A Roman block, a piece of marble and part of a column, picked from the ruins. The real bath stands on the walls of a Roman building, perhaps a bath too.', at: [3.4, 0.5, 6.5] },
  ],
  build(b) {
    const cut = b.cutaway, stone = mix(P.porosStone, P.rubble, 0.35), brick = P.brickOrange, mortar = tint(P.cisternPlaster, 0.05), plaster = P.vaultPlaster, marble = tint(P.marble, -0.05);
    const T = 0.6, low = cut ? 1.15 : HH, core = cut ? 1.15 : H;

    // ---- ground and floors
    bx(b, L + 0.1, R - 0.1, 0, 0.06, ZB + 0.1, ZF - 0.1, tint(P.rubble, -0.05));
    floors(b, [[L + 0.5, R - 0.5, ZA, ZF - 0.5]], FL, mix(P.paving, P.terracotta, 0.12));
    floors(b, [[M, R - 0.5, ZB + 0.5, ZA]], FL, mix(P.paving, P.rubble, 0.4));

    // ---- walls: the hall, then the core, then the right-hand rooms
    const door = { at: -1.2, w: 1.1, h: 2.05 };
    wall(b, 'x', ZF - 0.25, L, 0.5, cut ? 2.4 : HH, 0.5, stone, [door]);
    wall(b, 'x', ZF - 0.25, 0.5, R, low, 0.5, stone);
    wall(b, 'z', L + T / 2, ZB, ZF - 0.5, HH, T, stone);
    wall(b, 'z', R - 0.25, ZB, ZF - 0.5, low, 0.5, stone);
    wall(b, 'x', ZB + T / 2, L + T, M, H, T, stone);
    wall(b, 'x', ZB + 0.25, M, R - 0.5, cut ? 1.9 : HH, 0.5, stone);
    const toWarm = { at: -1.2, w: 0.8, h: 2.75 };
    wall(b, 'x', ZA - T / 2, L + T, M, cut ? 1.6 : HH, T, stone, [cut ? { ...toWarm, h: 9 } : toWarm]);
    wall(b, 'x', ZA - 0.25, M, R - 0.5, cut ? 1.15 : HH, 0.5, stone, [{ at: 1.3, w: 0.9, h: cut ? 9 : 2.1 }]);
    wall(b, 'z', M - T / 2, ZB + T, ZA - T, core, T, stone);
    wall(b, 'x', -2.1, M, R - 0.5, cut ? 1.15 : HH, 0.45, stone, [{ at: 1.3, w: 0.9, h: cut ? 9 : 2.1 }]);
    // faces of squared soft stone, with courses of tile between
    const face = (w: number, h: number, at: [number, number, number], f: '+x' | '-x' | '+z' | '-z', n: number, gap?: { x: number; w: number; h: number }, seed = 5) => {
      stones(b, w, h, stone, at, f, n, gap ? [gap] : [], seed);
      for (const y of [0.62, 1.22, 1.82, 2.42]) {
        if (y + 0.1 > h) continue;
        const parts = gap && y < gap.h ? [[-w / 2, gap.x - gap.w / 2 - 0.2], [gap.x + gap.w / 2 + 0.2, w / 2]] : [[-w / 2, w / 2]];
        flats(b, parts.map(([p, q]) => [(p + q) / 2, y, q - p, 0.06] as [number, number, number, number]), brick, at, f, 0.035);
      }
    };
    face(0.5 - L, cut ? 2.4 : HH, [(L + 0.5) / 2, 0, ZF], '+z', 18, { x: door.at - (L + 0.5) / 2, w: door.w, h: 2.2 });
    face(R - 0.5, low, [(R + 0.5) / 2, 0, ZF], '+z', cut ? 8 : 17, undefined, 4);
    face(ZF - ZB, HH, [L, 0, (ZF + ZB) / 2], '-x', 48, undefined, 6);
    face(ZF - ZB, low, [R, 0, (ZF + ZB) / 2], '+x', cut ? 20 : 46, undefined, 7);
    face(M - L, H, [(L + M) / 2, 0, ZB], '-z', 16, undefined, 8);
    face(R - M, cut ? 1.9 : HH, [(M + R) / 2, 0, ZB], '-z', 14, undefined, 9);

    // ---- the door: two unlike jambs of old marble, a lintel, an arch of tile over it
    bx(b, door.at - 0.82, door.at - 0.55, 0, 2.1, ZF - 0.2, ZF + 0.12, P.marble);
    bx(b, door.at + 0.55, door.at + 0.78, 0, 2.1, ZF - 0.2, ZF + 0.12, mix(P.marble, P.marbleGreen, 0.4));
    bx(b, door.at - 0.95, door.at + 0.95, 2.1, 2.36, ZF - 0.2, ZF + 0.14, tint(P.marble, -0.05));
    bx(b, door.at - 0.55, door.at + 0.02, FL, 2.05, ZF - 0.42, ZF - 0.34, P.oak);
    bx(b, door.at - 0.7, door.at + 0.7, 0, 0.12, ZF, ZF + 0.45, P.limestone);
    // reused pieces in the front wall
    b.box(1.25, 0.62, 0.14, P.porosStone, { at: [2.1, 0.02, ZF], ...Q });
    b.box(0.7, 0.42, 0.14, P.marble, { at: [3.25, 0.02, ZF], ...Q });
    b.cyl(0.28, 1.05, tint(P.marble, -0.04), { at: [R - 0.12, 0, ZF - 0.05], segs: 10, ...Q });
    // small windows
    if (!cut) rounds(b, [[2.2, 1.9, 0.5, 0.75]], 'arch', SHADE, [0, 0, ZF], '+z', 0.05);
    rounds(b, [[-3.4, 1.65, 0.5, 0.65]], 'arch', SHADE, [0, 0, ZF], '+z', 0.05);
    rounds(b, [[4, 2, 0.45, 0.65]], 'arch', SHADE, [L, 0, 0], '-x', 0.05);
    if (!cut) rounds(b, [[-4, 2, 0.45, 0.65], [4.6, 2, 0.45, 0.65]], 'arch', SHADE, [R, 0, 0], '+x', 0.05);

    // ---- roofs: tiles on timber over the hall and the unheated rooms, bare mortar over the core
    const tile = P.coppi, span = ZF - ZA + 0.1, hz = (ZF + ZA) / 2;
    const hall = (x0: number, x1: number) => b.tileRoof(x1 - x0, span, 1.15, tile, { at: [(x0 + x1) / 2, HH, hz], system: 'laconian', overhang: 0.25, wall: stone, rows: 30 });
    if (!cut) {
      hall(L, R);
      b.tileRoof(R - M, ZA - ZB, 0.95, tile, { at: [(M + R) / 2, HH, (ZA + ZB) / 2 - 0.05], form: 'shed', high: '-x', system: 'laconian', overhang: 0.2, wall: stone, rows: 30 });
      bx(b, M - 0.1, M + 0.1, HH, HH + 0.9, ZB + 0.05, ZA - 0.1, stone);
      solid(b, L, R, ZB, ZF);
    } else {
      hall(L, L + 1.5);
      for (const x of [-0.6, 1.7, 4]) {
        b.beam([x, HH, ZA], [x, HH, ZF - 0.05], 0.15, 0.16, P.oak, Q);
        for (const z of [ZA + 0.05, ZF - 0.1]) b.beam([x, HH + 0.05, z], [x, HH + 1.1, hz], 0.13, 0.13, P.oak, Q);
        b.box(0.2, HH - FL, 0.2, P.oak, { at: [x, FL, ZA + 0.12], ...Q });
        if (x > 0) b.box(0.2, HH, 0.2, P.oak, { at: [x, 0, ZF - 0.36], ...Q });
      }
      b.beam([L + 1.3, HH + 1.12, hz], [4.2, HH + 1.12, hz], 0.14, 0.14, P.oak, Q);
    }
    // the vaults of the core
    const cx = (L + M) / 2, z4 = (W4[0] + W4[1]) / 2, z5 = (W5[0] + W5[1]) / 2, xr = cut ? L + 1.15 : M;
    barrelX(b, z5, L, xr, H, 3.3, 1.05, mortar, cut ? { t: 0.35, n: 8 } : { lid: true, n: 8 });
    if (cut) barrelX(b, z5, L + 0.02, L + 0.5, H, 3.2, 0.98, stone, { lid: true, n: 8 });
    prism(b, cut ? [[L, ZB], [L, -1.6], [L + T, -1.6], [L + T, W3[0]], [M, W3[0]], [M, ZB]] : [[L, ZB], [L, -1.6], [M, -1.6], [M, ZB]], H, H + 0.24, tint(mortar, -0.04));
    if (!cut) {
      b.cyl(1.95, 0.4, tint(mortar, -0.02), { at: [cx, H + 0.2, z4], segs: 8, rotY: Math.PI / 8, ...Q });
      shell(b, [cx, H + 0.55, z4], 1.75, 0.62, mortar, { segs: 12 });
      barrelX(b, (W3[0] + W3[1]) / 2 - 0.1, L + 0.1, M - 0.1, H + 0.05, 1.8, 0.6, tint(mortar, -0.02), { lid: true, n: 6 });
    }
    // the mouths of the wall channels, clay collars along the roof edge
    for (const [x, z] of [[L + 0.25, W4[0] + 0.7], [L + 0.25, W4[1] - 0.6], [L + 0.25, W5[1] - 0.2], ...(cut ? [] : [[M - 0.3, W4[0] + 0.7], [M - 0.3, W4[1] - 0.6]])]) b.box(0.3, 0.55, 0.3, brick, { at: [x, H + 0.2, z], ...Q });
    b.loose(() => { smoke(b, [L + 0.25, H + 0.75, W4[0] + 0.7], 0.2, 0xd6d2ca, 3, 0.4); });

    // ---- behind: the stoking yard under a lean-to, wood and ash
    stokeHole(b, [FX, 0, ZB], '-z', 0.5, 0.75, brick);
    for (const x of [-4.2, -1]) b.box(0.13, 1.95, 0.13, P.oak, { at: [x, 0, ZB - 1.7], ...Q });
    if (!cut) b.beam([-2.6, 2.45, ZB], [-2.6, 1.98, ZB - 1.85], 4, 0.1, tile, Q);
    else b.beam([-4.4, 1.98, ZB - 1.7], [-0.8, 1.98, ZB - 1.7], 0.12, 0.12, P.oak, Q);
    b.loose(() => { for (let i = 0; i < 7; i++) b.log(0.1, 1.5, i % 2 ? P.bark : P.oak, { at: [0.9 + (i > 3 ? 0.1 : 0) + (i % 4) * 0.22, i > 3 ? 0.18 : 0, ZB - 0.95], axis: 'z', segs: 5, ...Q }); });
    heap(b, [-4, 0, ZB - 0.8], 0.45, 0.3, P.concreteDark);
    oilLamp(b, [door.at + 1.2, 1.95, ZF + 0.12], 2, 0.04);
    if (cut) inside(b, { stone, brick, plaster, marble });
  },
};

/** What the opened view shows. */
function inside(b: Parameters<BuildingDef['build']>[0], c: { stone: number; brick: number; plaster: number; marble: number }) {
  // ---- the hall: benches, clothes, a wide opening across the middle, steps up to the warm room
  bx(b, L + 0.6, L + 1.1, FL, 0.6, ZA + 0.2, ZF - 0.7, c.plaster);
  bx(b, 0.2, R - 0.6, FL, 0.6, ZF - 1, ZF - 0.55, c.plaster);
  bx(b, 0.35, 0.75, FL, 1.3, ZA, ZA + 0.75, c.stone);
  b.loose(() => { for (const [x, z, k] of [[L + 0.85, 3, 0xe6dcc8], [L + 0.85, 4.4, 0x8a4a3c], [1.6, ZF - 0.78, 0x6f7f88], [3.2, ZF - 0.78, 0xe6dcc8]]) b.box(0.42, 0.2, 0.4, k, { at: [x, 0.6, z], ...Q }); });
  b.stairs(0.9, HOT - FL, 0.9, 4, c.marble, { at: [-1.2, FL, ZA + 0.45] });

  // ---- the two heated rooms: stacks of square tiles, side ledges, half of each floor laid
  const room = (z: number[], rows: number) => {
    floors(b, [[X0, X1, z[0], z[1]]], 0.08, P.mosaicBlack);
    const xm = -2.15, led = 0.42;
    for (const [z0, z1] of [[z[0], z[0] + led], [z[1] - led, z[1]]]) bx(b, xm, X1, 0.06, HOT - 0.17, z0, z1, tint(c.stone, -0.05));
    for (let r = 0; r < rows; r++) for (let i = 0; i < 3; i++) {
      const zz = rows === 1 ? (z[0] + z[1]) / 2 : z[0] + (z[1] - z[0]) * (r ? 0.63 : 0.37), x = -1.75 + i * 0.6;
      for (let k = 0; k < 5; k++) b.box(k === 4 ? 0.3 : 0.22, 0.12, k === 4 ? 0.3 : 0.22, tint(c.brick, (k % 2) * 0.05 - 0.02), { at: [x, 0.08 + k * 0.121, zz], ...Q });
    }
    bx(b, X0, xm, 0.06, HOT - 0.02, z[0], z[1], tint(c.brick, -0.06));
    bx(b, X0, xm, HOT - 0.02, HOT, z[0], z[1], c.marble);
    // one course of big tiles left lying over the first stacks
    bx(b, xm, xm + 0.55, HOT - 0.17, HOT - 0.08, z[0], z[1], c.brick);
    // the channels in the left wall, with the facing gone, and the facing that is left
    bx(b, X0, X0 + 0.07, HOT, 2.5, z[0], z[1], c.plaster);
    flats(b, (rows === 1 ? [0.55] : [0.7, 2.3]).map((d) => [-(z[0] + d), HOT, 0.16, 1.9]), SHADE, [X0 + 0.07, 0, 0], '+x', 0.015);
  };
  // the walls between: a door with a high sill, an opening for the smoke below it
  const mid = (z0: number, z1: number, gap: number, w: number, h: number) => {
    bx(b, X0, gap - w / 2, 0, h, z0, z1, c.stone);
    bx(b, gap + w / 2, X1, 0, h, z0, z1, c.stone);
    bx(b, gap - w / 2, gap + w / 2, HOT - 0.12, HOT, z0, z1, c.marble);
  };
  room(W5, 1);
  room(W4, 2);
  mid(W4[1], W5[0], -2.2, 0.7, 1.45);
  mid(W3[1], W4[0], FX, 0.45, 1.75);
  // sill of the entrance to the warm room, a walkway to the second door
  bx(b, -1.6, -0.8, FL, HOT, W5[1], ZA, c.marble);
  bx(b, -1.6, -0.8, HOT - 0.12, HOT, W5[1] - 0.45, W5[1], c.marble);
  // a stone bench and a basin on the laid part of the hot floor
  bx(b, X0 + 0.07, X0 + 0.42, HOT, HOT + 0.4, W4[0] + 0.7, W4[1] - 0.1, c.plaster);
  b.cyl(0.27, 0.55, c.marble, { at: [-2.55, HOT, W4[1] - 0.4], rTop: 0.34, segs: 8, ...Q });
  b.cyl(0.26, 0.02, P.water, { at: [-2.55, HOT + 0.55, W4[1] - 0.4], segs: 8, mat: 'glass', ...Q });

  // ---- the cubicles: tank, furnace, tub
  bx(b, FX - 0.36, FX - 0.23, 0, 1.75, W3[0], W3[1], c.brick);
  bx(b, FX + 0.23, FX + 0.36, 0, 1.75, W3[0], W3[1], c.brick);
  floors(b, [[FX - 0.23, FX + 0.23, W3[0], W3[1]]], 0.1, P.black);
  b.loose(() => { b.cone(0.17, 0.4, 0xe58a3c, { at: [FX, 0.1, -6.2], segs: 5, glow: true, ...Q }); });
  pool(b, X0, FX - 0.36, W3[0], W3[1], 0.06, 1.55, P.cisternPlaster, 0.1);
  bx(b, FX + 0.36, X1, 0, HOT, W3[0], W3[1], c.stone);
  pool(b, FX + 0.36, X1, W3[0], W3[1], HOT, 0.6, P.cisternPlaster, 0.16);

  // ---- the cold corner with its pit, and the jars
  pool(b, 3.1, R - 0.5, -0.75, 0.65, FL, 0.42, P.cisternPlaster, 0.2);
  b.box(0.7, 0.16, 0.34, P.limestone, { at: [R - 0.75, 1.1, -0.05], ...Q });
  b.loose(() => {
    for (const [x, z] of [[1.6, -3.4], [3.7, -3.2], [1.65, -5.6], [3.7, -5.4]]) pithos(b, [x, FL, z], 0.4, { h: 1.6 });
    b.box(0.3, 0.32, 0.3, P.oak, { at: [2.65, FL, -4.4], ...Q });
  });
}
