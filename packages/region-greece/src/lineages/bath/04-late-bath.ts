import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, barrel, barrelX, bx, flats, floors, heap, oilLamp, pool, prism, rounds, shell, smoke, solid, stokeHole, wall } from './shared';

/*
 * A small bath, 15.4 x 14 m with its yard, the door at +Z. Left: the entrance hall, tiled roof, front to back. Right, from
 * the front: the cold room lying across with a half-round pool at each end, the bent passage, the warm room, and the hot
 * room with a tub on either side; the furnace is against its far wall, at +X. At Corinth the hall was at the north and the
 * hot room at the south: here the row is folded to fit a squarer plot. Cut open, the vaults and the hall roof are off and
 * the outer walls on the right are down to waist height.
 */
const L = -7.6, M = -1.9, XR = 6.6, ZF = 7, ZB = -7; // hall's outer wall, the wall between, right end of the rooms, front, back
const Z1 = 3.2, Z2 = -0.6; // walls between cold and warm, warm and hot
const T = 0.55, FL = 0.15, HOT = 0.95, H = 3; // walls, floors, springing
const CX = (M + XR) / 2, ZC = (Z1 + ZF) / 2, ZH = (Z2 + ZB) / 2;

export const lateBath: BuildingDef = {
  id: 'late-bath',
  name: 'Small late Roman bath',
  style: 'Late Roman',
  date: 'about 540',
  summary:
    'The great baths were too dear to heat and to mend, and people now washed in small ones, a few at a time. The cold room of this one is under six metres long, the warm room hardly three metres and a half. ' +
    'The old order of cold, warm and hot is still here, and so are the raised floor and the hollow walls. The materials are second-hand: broken tile, old blocks, slabs of marble from other buildings. ' +
    'The bathers were fewer too. Procopius names Corinth among towns ruined by earthquakes, and says that the plague of 542 then killed about half of those left.',
  materials: ['rubble and mortar with bands of brick', 'reused marble slabs', 'reused tile and stone (floor stacks)', 'waterproof plaster'],
  influences: ['roman-colony'],
  modelledOn:
    'The bath in the Panayia Field at Corinth, dug by Guy Sanders of the American School in 1995 and 1996, who puts it in the second quarter or the middle of the sixth century AD. The rooms, the two half-round pools and the tubs follow his plan. They stand in one line there; here they lie beside the entrance hall. The heights, the vaults and the roofs are not known and follow his suggestions. ' +
    'Small baths with raised floors were built at Corinth again by the end of the eleventh century. What people used in between is not known.',
  revisions: [
    { year: 560, note: 'By about AD 560 repairs show. A crack is filled with tile, a wall is propped with an old column drum and some of the plaster has gone. The state of the building in these years is assumed.' },
  ],
  lookFor: [
    { label: 'Half-round pools', note: 'One at each end of the cold room, 1.4 metres across inside: room for one bather, standing or crouching.', at: [5.9, 0.9, 5.1] },
    { label: 'Little vaults and half-domes', note: 'Mortared rubble. Thick walls beside the pools point to them; none was found standing.', at: [-0.6, 3.9, 4.4] },
    { label: 'Marble floor', note: 'Pieces of old slabs, cut again and laid as a pattern (opus sectile).', at: [2.3, 0.3, 5.1] },
    { label: 'Raised floor (hypocaust)', note: 'The stacks are of round tiles and bits of stone, whatever was at hand.', at: [2.6, 0.9, 1.2] },
    { label: 'Hot room with two tubs', note: 'A cross in plan: a tub in each arm, about a metre long and 60 centimetres deep.', at: [2.3, 1.6, -5.7] },
    { label: 'Reused column drum', note: 'A piece of an old temple or porch, set in the corner of the wall.', at: [-7.6, 0.7, 7.05] },
  ],
  build(b) {
    const cut = b.cutaway, worn = b.since(560), rub = mix(P.rubble, P.porosStone, 0.35), band = P.brickRed, mortar = tint(P.concrete, 0.03);
    const plaster = tint(P.cisternPlaster, 0.03), blue = mix(P.marble, 0x7f93a0, 0.35), marble = tint(P.marble, -0.04);
    const low = cut ? 1.55 : H;

    // ---- floors
    floors(b, [[L + T, M, ZB + T, ZF - T]], FL, mix(marble, P.paving, 0.4));
    floors(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [-6.7 + (i % 3) * 1.45, -5.4 + (i % 3) * 1.45, -5.6 + Math.floor(i / 3) * 3.6 + (i % 2) * 0.5, -3.2 + Math.floor(i / 3) * 3.6]), FL + 0.012, tint(marble, 0.01));

    // ---- walls: rubble with a double band of brick
    const door = { at: -4.75, w: 1.2, h: 2.2 }, holes = { cold: { at: 4.2, w: 0.85, h: 2.05 } };
    wall(b, 'x', ZF - T / 2, L, M, H, T, rub, [door]);
    wall(b, 'x', ZF - T / 2, M, XR, low, T, rub);
    wall(b, 'z', L + T / 2, ZB, ZF - T, H, T, rub);
    wall(b, 'x', ZB + T / 2, L + T, M, H, T, rub);
    wall(b, 'x', ZB + T / 2, M, XR, cut ? 2.4 : H, T, rub);
    wall(b, 'z', M, ZB + T, ZF - T, H, T, rub, [holes.cold]);
    wall(b, 'z', XR - T / 2, ZB + T, ZF - T, low, T, rub);
    const bands = (w: number, h: number, at: [number, number, number], f: '+x' | '-x' | '+z' | '-z', gap?: [number, number]) => {
      for (const y of [0.85, 1.9, 2.75]) {
        if (y + 0.2 > h) continue;
        const parts: [number, number][] = gap && y < 2.2 ? [[-w / 2, gap[0]], [gap[1], w / 2]] : [[-w / 2, w / 2]];
        for (const o of [0, 0.12]) flats(b, parts.map(([p, q]) => [(p + q) / 2, y + o, q - p, 0.07]), band, at, f, 0.015);
      }
    };
    bands(M - L, H, [(L + M) / 2, 0, ZF], '+z', [door.at - (L + M) / 2 - 0.62, door.at - (L + M) / 2 + 0.62]);
    bands(XR - M, low, [CX, 0, ZF], '+z');
    bands(ZF - ZB, H, [L, 0, 0], '-x');
    bands(ZF - ZB, low, [XR, 0, 0], '+x');
    bands(M - L, H, [(L + M) / 2, 0, ZB], '-z');
    bands(XR - M, cut ? 2.4 : H, [CX, 0, ZB], '-z');
    // old stones built in: a drum on end, squared blocks, a carved slab turned sideways
    b.cyl(0.42, 1.3, P.porosStone, { at: [L + 0.3, 0, ZF - 0.28], segs: 12, ...Q });
    for (const [x, y, w, h] of [[-6.1, 0.05, 0.95, 0.6], [-3.1, 0.05, 1.1, 0.55], [0.2, 0.05, 1.2, 0.6], [3.4, 0.05, 0.9, 0.7]]) b.box(w, h, 0.1, tint(P.limestone, (x * 7) % 2 > 0 ? 0.02 : -0.03), { at: [x, y, ZF + 0.02], ...Q });
    // the door: jambs of old marble that do not match
    bx(b, door.at - 0.85, door.at - 0.6, 0, 2.25, ZF - 0.12, ZF + 0.1, P.marble);
    bx(b, door.at + 0.6, door.at + 0.88, 0, 2.25, ZF - 0.12, ZF + 0.1, P.limestone);
    bx(b, door.at - 1, door.at + 1.05, 2.25, 2.6, ZF - 0.12, ZF + 0.13, tint(P.marble, -0.03));
    bx(b, door.at - 0.6, door.at + 0.05, FL, 2.2, ZF - 0.35, ZF - 0.27, P.oak);
    // small windows
    flats(b, [[-3.4, 2, 0.5, 0.6], [2.6, 2, 0.5, 0.6]], SHADE, [L, 0, 0], '-x', 0.02);
    rounds(b, [[-4.75, 2, 0.6, 0.7]], 'arch', SHADE, [0, 0, ZB], '-z', 0.02);

    // ---- the hall's roof: gable with a patchwork of tiles
    const hallRoof = (z0: number, z1: number) => b.tileRoof(M - L + 0.3, z1 - z0, 1.25, P.romanTile, { at: [(L + M) / 2, H, (z0 + z1) / 2], ridge: 'z', overhang: 0.22, wall: rub, rows: 40 });
    if (cut) hallRoof(ZB, -2.6); else hallRoof(ZB, ZF);
    if (cut) for (const z of [-0.2, 2.2, 4.6]) { b.beam([L + 0.2, H + 0.05, z], [(L + M) / 2, H + 1.15, z], 0.14, 0.14, P.oak, Q); b.beam([M - 0.1, H + 0.05, z], [(L + M) / 2, H + 1.15, z], 0.14, 0.14, P.oak, Q); b.beam([L + 0.2, H + 0.06, z], [M, H + 0.06, z], 0.14, 0.14, P.oak, Q); }

    // ---- the walls between the heated rooms
    wall(b, 'x', Z1, M + T / 2, XR - T, cut ? 2.05 : H, T, rub, [{ at: 0.2, w: 0.8, h: 2.05 }], false);
    wall(b, 'x', Z2, M + T / 2, XR - T, cut ? 2.05 : H, T, rub, [{ at: 3.2, w: 0.8, h: 2.95 }], false);

    // ---- vaults: one along the cold room, one over the warm, a cross over the hot
    const pr = 0.7, px = [M + T / 2, XR - T]; // pool radius inside, ends of the cold room
    if (!cut) {
      // the cold vault stops short of the pool at the right, which has its own half-dome
      barrelX(b, ZC, M + 0.1, XR - 2.1, H, ZF - Z1 + 0.3, 1.25, mortar, { lid: true, n: 8 });
      prism(b, [[XR - 2.2, Z1 - 0.15], [XR - 2.2, ZF], [XR, ZF], [XR, Z1 - 0.15]], H, H + 0.2, tint(mortar, -0.04));
      shell(b, [XR - 2.1, H + 0.12, ZC], 1.95, 0.56, mortar, { sweep: Math.PI, segs: 8 });
      barrelX(b, (Z1 + Z2) / 2, M + 0.1, XR, H, Z1 - Z2 - 0.1, 0.95, tint(mortar, -0.03), { lid: true, n: 7 });
      barrelX(b, ZH, M + 0.1, XR, H, 3.2, 1.25, mortar, { lid: true, n: 8 });
      barrel(b, CX, ZB, Z2, H, 3.2, 1.25, tint(mortar, -0.02), { lid: true, n: 8 });
      shell(b, [CX, H + 0.45, ZH], 1.75, 0.8, tint(mortar, 0.02), { segs: 12 });
      prism(b, [[M + 0.1, ZB], [M + 0.1, Z2], [XR, Z2], [XR, ZB]], H, H + 0.22, tint(mortar, -0.04));
      b.cyl(0.22, 0.3, band, { at: [CX, H + 1.8, ZH], segs: 8, ...Q });
      solid(b, M, XR, ZB, ZF);
    } else {
      // of the half-dome over the far pool the rear half stays
      shell(b, [M + 0.1 + 1.95, H, ZC], 1.95, 0.62, mortar, { start: Math.PI, sweep: Math.PI / 2, segs: 5 });
      shell(b, [M + 0.1 + 1.95, H, ZC], 1.6, 0.6, tint(plaster, 0.03), { start: Math.PI, sweep: Math.PI / 2, segs: 5 });
      bx(b, M + T / 2, M + 2.05, 2.05, H, Z1 - T / 2, Z1 + T / 2, rub);
      floors(b, [[M, XR - T, ZB + T, ZF - T]], 0.04, tint(rub, -0.05));
      rooms(b, { rub, plaster, blue, marble, band, pr, px });
    }

    // ---- outside: a flue, the furnace shed at the side, wood and ash
    bx(b, XR - 0.5, XR, H * (cut ? 0.5 : 1), H + 1.6 - (cut ? 1.2 : 0), -1.15, -0.65, band);
    if (!cut) b.loose(() => { smoke(b, [XR - 0.25, H + 1.6, -0.9], 0.28, 0xd6d2ca, 3, -0.4); });
    stokeHole(b, [XR, 0, ZH], '+x', 0.8, 0.8, band);
    for (const z of [ZH - 1.7, ZH + 1.7]) b.box(0.16, 2.2, 0.16, P.oak, { at: [XR + 1.2, 0, z], ...Q });
    if (!cut) b.beam([XR, 2.7, ZH], [XR + 1.4, 2.2, ZH], 3.9, 0.1, P.romanTile, Q);
    b.loose(() => { for (let i = 0; i < 5; i++) b.log(0.11, 1.3, i % 2 ? P.bark : P.oak, { at: [XR + 0.7, i > 2 ? 0.2 : 0, 0.2 + (i % 3) * 0.24 + (i > 2 ? 0.12 : 0)], axis: 'x', segs: 5, ...Q }); });
    heap(b, [XR + 0.8, 0, 2.6], 0.6, 0.35, P.concreteDark);
    oilLamp(b, [door.at + 1.3, 2.05, ZF + 0.12], 2, 0.04);
    if (worn) {
      // repairs of the last years
      flats(b, [[-1.2, 0.9, 0.22, 1], [-1.06, 1.5, 0.2, 0.9], [-0.95, 2.1, 0.18, 0.85]].filter(([, y, , h]) => y + h < low + 0.3) as [number, number, number, number][], band, [CX, 0, ZF], '+z', 0.03);
      for (const y of [1.3, 1.65, 2.3]) flats(b, [[-5.2, y, 0.9, 0.1], [-5.1, y + 0.16, 0.7, 0.1]], tint(band, 0.04), [L, 0, 0], '-x', 0.03);
      b.cyl(0.45, 0.95, tint(P.limestone, -0.04), { at: [L - 0.38 + 0.05, 0, 2.5], segs: 10, ...Q });
      b.beam([L - 0.3, 0.95, 2.5], [L + 0.02, 2.4, 2.5], 0.22, 0.22, P.oak, Q);
      flats(b, [[1.3, 0.75, 1.6, 0.9]], tint(P.rubble, -0.06), [L, 0, 0], '-x', 0.025);
    }
  },
};

/** What the opened view shows: the cold room with its pools, the warm floor half up, the hot room with its tubs. */
function rooms(b: Parameters<BuildingDef['build']>[0], c: { rub: number; plaster: number; blue: number; marble: number; band: number; pr: number; px: number[] }) {
  const [x0, x1] = c.px, zIn = [Z1 + T / 2, ZF - T];
  // cold room: patterned marble floor, bench, a half-round pool at each end with thick shoulders
  floors(b, [[x0, x1, zIn[0], zIn[1]]], FL, c.marble);
  const A: [number, number, number, number][] = [], B: typeof A = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) ((i + j) % 2 ? A : B).push([0.3 + i * 0.46, 0.7 + i * 0.46, 3.95 + j * 0.46, 4.35 + j * 0.46]);
  floors(b, A, FL + 0.012, mix(P.marbleRed, P.marble, 0.3)); floors(b, B, FL + 0.012, mix(P.marbleGreen, P.marble, 0.3));
  for (const s of [-1, 1]) {
    const xe = s < 0 ? x0 : x1, xf = xe - s * 1.25; // the outer end, the face to the room
    const arc = Array.from({ length: 9 }, (_, i): [number, number] => [xf + s * (0.3 + Math.sin((i / 8) * Math.PI) * c.pr), ZC - Math.cos((i / 8) * Math.PI) * c.pr]);
    prism(b, [[xf, zIn[0]], [xf, ZC - c.pr], ...arc, [xf, ZC + c.pr], [xf, zIn[1]], [xe, zIn[1]], [xe, zIn[0]]], FL, s < 0 ? 2.1 : 1.35, tint(c.plaster, 0.02));
    bx(b, Math.min(xf, xf + s * 0.3), Math.max(xf, xf + s * 0.3), FL, 0.95, ZC - c.pr, ZC + c.pr, c.blue);
    b.extrude(arc.map(([x, z]): [number, number] => [x, -z]), 0.02, P.water, { at: [0, 0.8, 0], rot: [-Math.PI / 2, 0, 0], mat: 'glass', ...Q });
  }
  bx(b, 1.2, 3.4, FL, FL + 0.32, zIn[1] - 0.4, zIn[1], c.blue);
  // the passage: from the cold room round a corner to the warm one, keeping the heat in
  const zw0 = Z2 + T / 2, zw1 = Z1 - T / 2, wx = 1.1, we = 4.9;
  bx(b, x0, wx - 0.3, FL, HOT, zw0, 1.7, c.marble);
  b.stairs(1.2, HOT - FL, 1, 4, c.marble, { at: [0.15, FL, 2.4] });
  bx(b, wx - 0.35, wx, FL, 1.9, zw0 + 1, zw1, c.plaster);
  // warm room, 3.5 x 2.1 inside: half of the floor is up
  floors(b, [[wx, we, zw0, zw1]], 0.05, P.mosaicBlack);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const at: [number, number, number] = [wx + 0.4 + i * 0.74, 0.05, zw0 + 0.35 + j * 0.72], h = HOT - 0.2;
    if ((i * 3 + j) % 4 === 1) b.box(0.24, h, 0.24, P.rubble, { at, ...Q }); else b.cyl(0.14, h, tint(c.band, ((i + j) % 3) * 0.03), { at, segs: 7, ...Q });
  }
  bx(b, wx, we, HOT - 0.15, HOT, zw0, zw0 + 1.05, c.marble);
  bx(b, wx, wx + 0.8, HOT - 0.15, HOT, zw0 + 1.05, zw0 + 1.8, c.marble);
  bx(b, we, we + 0.35, FL, 1.9, zw0, zw1, c.plaster);
  flats(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [wx + 0.3 + i * 0.4, HOT, 0.33, 0.95]), tint(c.band, 0.05), [0, 0, zw0 + 0.01], '+z', 0.04);
  bx(b, we + 0.35, x1, 0, 1.2, zw0, zw1, c.rub);
  // hot room: a cross, a tub in the arms at the back and the front, the third arm towards the fire
  const s = 1.25, tz = [ZB + T, Z2 - T / 2];
  bx(b, CX - s, CX + s, HOT - 0.2, HOT, tz[0], tz[1], c.blue);
  bx(b, CX + s, x1, HOT - 0.2, HOT, ZH - 0.65, ZH + 0.65, c.blue);
  bx(b, CX - s - 0.02, x1, 0.05, HOT - 0.2, tz[0], tz[1], SHADE);
  for (const [a, d, y] of [[x0, CX - 0.68, 1.9], [CX + 0.68, x1, 1.45]]) for (const z of [tz[0], ZH + s]) bx(b, a, d, 0.05, y, z, z === tz[0] ? ZH - s : tz[1], c.plaster);
  bx(b, x0, CX - s, 0.05, 1.9, ZH - s, ZH + s, c.plaster);
  bx(b, CX + s + 0.6, x1, HOT, 1.45, ZH - 0.65, ZH + 0.65, c.band);
  for (const [z0, z1] of [[tz[0] + 0.02, ZH - s], [ZH + s, tz[1] - 0.02]]) pool(b, CX - 0.67, CX + 0.67, z0, z1, HOT, 0.6, c.blue, 0.17);
}
