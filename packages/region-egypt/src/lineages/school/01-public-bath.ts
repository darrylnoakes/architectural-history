import { P, datePalm, donkey, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { Q, SHADE, arches, barrel, bathWell, bx, flats, floors, heap, oilLamp, parapet, pool, post, shell, solid, wall } from './shared';

/*
 * Plan, with the street at +Z. In front the changing hall round a small open court (left) and the round
 * room of hip-baths (right); behind them, in a row from left to right, the cold, warm and hot rooms; at
 * the back the service yard with the well, the cistern, the furnace and the fuel.
 * Cut open, the roofs of the hall and the cold room, most of the two vaults and the front of the round
 * room's dome are left off, and a corner of the hot room's floor is up to show the space beneath.
 */
const T = 0.7;
const L = -14, A = -5.5, B = 2, R = 11; // left wall, cold | warm, warm | hot, end of the hot room
const Z0 = -5.5, Z1 = 3, ZF = 15; // back of the row, front of the row, street front
const ZM = (Z0 + Z1) / 2;
const RND: Vec3 = [7.6, 0, 9.3]; // the round room
const RO = 5.1, RI = 4.4;
const FL = 1.0; // the raised floors

export const publicBath: BuildingDef = {
  id: 'public-bath',
  name: 'Public bath in fired brick',
  style: 'Roman, on an older Greek pattern',
  date: 'c. 120',
  summary:
    'A public bath in the newest materials the town had seen: bricks fired hard in a kiln, and lime mortar, which stand up to steam where river mud would turn to mud again. ' +
    'Bathers undressed in the hall, sat in a ring of hip-baths while an attendant poured water over them, as in the Greek baths of the Ptolemies, and then took the Roman round of cold, warm and hot rooms. ' +
    'The hot rooms stand on short piers over a hollow space where the furnace sent its heat, and heavy vaults and domes keep the steam in. Fuel was scarce in Egypt: chaff, reeds, dung and thorn wood fed the fire. ' +
    'Before this the plot held houses. A temple also had a “house of life”, where books were copied and scribes learned, but nobody knows what one looked like.',
  materials: ['fired brick', 'pink lime mortar with crushed brick', 'limestone columns', 'mud brick (yard wall)', 'palm logs'],
  modelledOn:
    'No one building. Excavated baths of Roman Egypt give the parts: a first-century bath at Edfu, dug by a Franco-Polish team in 1937, had two hip-baths and a heated wall; others lie in front of the first pylon at Karnak and at Karanis in the Fayum. The walls survive to a few metres at most, so the vaults and domes here are a reconstruction.',
  influences: ['roman-bath-brick', 'greek-town'],
  lookFor: [
    { label: 'Ring of hip-baths', note: 'Each bather sat upright in a shallow tub with a hollow for the feet, and was rinsed with warm water from a jug. The form is Greek, some four centuries older than this bath.', at: [7.6, 1.5, 5.9] },
    { label: 'Raised floor (hypocaust)', note: 'The floor of the hot room rests on rows of little brick piers, and hot smoke from the furnace is drawn between them. A corner is lifted here to show them.', at: [4.0, 1.1, 1.0] },
    { label: 'Barrel vault', note: 'A half-round vault in fired brick covers a wide room without wood, which steam would rot. In this town it is new in this material, though not as a shape: mud-brick vaults are far older.', at: [9.4, 8.9, -1.25] },
    { label: 'Half-dome (apse)', note: 'The hot room ends in a round bay under half a dome, where a stone basin of cool water stood for a last splash.', at: [13.6, 6.6, -1.25] },
    { label: 'Furnace', note: 'One fire heats the water and the space beneath the floors. The stoker works outside in the yard, out of the bathers’ sight.', at: [7, 1.6, -9.9] },
    { label: 'Ox-driven water wheel (saqiya)', note: 'An ox turns a wheel that lifts pots of water out of the well. The water runs along a gutter into a cistern set high enough to feed the baths by its own fall.', at: [-6.1, 2.6, -13.2] },
  ],
  build(b) {
    const cut = b.cutaway;
    const brick = b.pick([P.romanBrickEgypt, tint(P.romanBrickEgypt, 0.03), tint(P.romanBrickEgypt, -0.03)]);
    const pink = mix(brick, P.stuccoIvory, 0.62); // lime plaster with crushed brick in it
    const plaster = P.limewashNile, stone = P.thebanLimestone, dome = mix(brick, P.stuccoIvory, 0.42);
    const mud = P.mudPlasterNile;

    // ---- floors
    floors(b, [[L, 1, Z1, ZF], [L, A, Z0, Z1]], 0.14, tint(stone, -0.04));
    floors(b, [[-15.4, 15.4, -17.4, Z0]], 0.03, tint(P.mudBrickPale, -0.04));

    // ---- the changing hall: plastered walls round an open court with columns
    const H = 5;
    wall(b, 'x', ZF - T / 2, L, 1, 0, H, T, plaster, [{ at: -6.5, w: 1.7, h: 3 }]);
    wall(b, 'z', L + T / 2, Z1, ZF - T, 0, H, T, plaster);
    wall(b, 'z', 1 - T / 2, Z1, ZF - T, 0, H, T, plaster, [{ at: 9.2, w: 1.2, h: 2.4 }]);
    const cx = -6.5, cz = 8.9, hx = 3.9, hz = 2.9;
    for (const x of [cx - hx, cx, cx + hx]) for (const z of [cz - hz, cz + hz]) post(b, 0.27, 4.1, [x, 0.14, z], stone);
    b.sym((s) => post(b, 0.27, 4.1, [cx + s * hx, 0.14, cz], stone));
    b.sym((s) => {
      bx(b, cx - hx - 0.3, cx + hx + 0.3, 4.24, 4.75, cz + s * hz - 0.28, cz + s * hz + 0.28, stone, Q);
      bx(b, cx + s * hx - 0.28, cx + s * hx + 0.28, 4.24, 4.75, cz - hz + 0.28, cz + hz - 0.28, stone, Q);
    });
    // a basin in the middle, benches along the walls and niches for clothes over them
    pool(b, cx - 1.7, cx + 1.7, cz - 1.1, cz + 1.1, 0.14, 0.45, stone);
    for (const z of [Z1 + T / 2 + 0.3, ZF - T - 0.3]) for (const [x0, x1] of [[L + T, -8.1], [-4.9, 1 - T]]) bx(b, x0, x1, 0.14, 0.62, z - 0.27, z + 0.27, pink, Q);
    bx(b, L + T, L + T + 0.55, 0.14, 0.62, Z1 + 1, ZF - 1.3, pink, Q);
    arches(b, Array.from({ length: 8 }, (_, i): [number, number, number, number] => [-4 + i * 1.15, 1.3, 0.6, 0.9]), 'round', SHADE, [L + T, 0, 9], '+x', 0.02);
    if (!cut) {
      // the flat roof of palm logs and mud round the court
      const y = 4.75, roof = tint(mud, -0.05);
      bx(b, L + 0.2, 0.8, y, y + 0.25, cz + hz - 0.28, ZF - 0.2, roof);
      bx(b, L + 0.2, 0.8, y, y + 0.25, Z1, cz - hz + 0.28, roof);
      bx(b, L + 0.2, cx - hx + 0.28, y, y + 0.25, cz - hz + 0.28, cz + hz - 0.28, roof);
      bx(b, cx + hx - 0.28, 0.8, y, y + 0.25, cz - hz + 0.28, cz + hz - 0.28, roof);
    }
    parapet(b, L, 1, Z1 + 0.35, ZF, H, 0.7, plaster, 0.35, ['-z']);
    bx(b, L - 0.12, 1.12, H + 0.62, H + 0.8, ZF - 0.45, ZF + 0.12, brick, Q);
    bx(b, L - 0.04, 1.04, 0, 0.8, ZF - 0.1, ZF + 0.05, brick, Q);
    arches(b, [[-4.5, 3.0, 0.8, 1.1], [0, 3.6, 0, 0], [4.5, 3.0, 0.8, 1.1]].filter((r) => r[2] > 0) as [number, number, number, number][], 'round', P.windowDark, [cx, 0, ZF], '+z', 0.03);
    // the porch: two columns and a small gable
    b.sym((s) => post(b, 0.26, 3.3, [cx + s * 1.5, 0.14, ZF + 1.4], stone));
    b.box(4, 0.14, 2, stone, { at: [cx, 0, ZF + 1] });
    b.box(4, 0.45, 1.9, stone, { at: [cx, 3.44, ZF + 0.95], ...Q });
    b.extrude([[-2.1, 0], [2.1, 0], [0, 0.95]], 2, stone, { at: [cx, 3.89, ZF + 0.98], ...Q });
    b.box(1.5, 2.7, 0.12, P.cedarMast, { at: [cx - 1.35, 0.14, ZF - 1.4], rotY: 1.25 }); // the door leaf, open
    b.sym((s) => oilLamp(b, [cx + s * 1.05, 2.3, ZF + 0.1], 2.4));

    // ---- the round room: a ring of hip-baths under a dome with an eye
    const RH = 3.7;
    b.lathe([[RO, 0], [RO, RH], [RI, RH], [RI, 0]], brick, { at: RND, segs: 22, ...Q });
    b.lathe([[RO + 0.12, RH - 0.35], [RO + 0.12, RH + 0.05], [RO - 0.3, RH + 0.05]], pink, { at: RND, segs: 22, ...Q });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; b.collider(2.9, RO * 1.9, { at: RND, rotY: a }); }
    b.cyl(RI, 0.14, tint(stone, -0.03), { at: RND, segs: 22, ...Q });
    b.cyl(0.9, 0.02, P.reliefRed, { at: [RND[0], 0.14, RND[2]], segs: 12, ...Q });
    b.cyl(0.6, 0.03, stone, { at: [RND[0], 0.14, RND[2]], segs: 12, ...Q });
    hipBaths(b, RND, RI, pink);
    const back = { start: Math.PI / 2, sweep: Math.PI }, front = { start: -Math.PI / 2, sweep: Math.PI };
    shell(b, [RND[0], RH, RND[2]], RO - 0.15, 0.72, dome, { ...back, eye: 0.65, segs: 10 });
    if (!cut) shell(b, [RND[0], RH, RND[2]], RO - 0.15, 0.72, dome, { ...front, eye: 0.65, segs: 10 });
    // the passage to it from the hall, and a side way on to the warm room
    wall(b, 'x', 8.3, 1, 3, 0, 2.9, 0.4, brick);
    wall(b, 'x', 10.1, 1, 3, 0, 2.9, 0.4, brick);
    if (!cut) bx(b, 1, 3, 2.9, 3.15, 8.1, 10.3, dome, Q);
    flats(b, [[0, 0.14, 1.2, 2.3]], SHADE, [RND[0] - RI + 0.05, 0, RND[2] - 0.1], '+x', 0.03);

    // ---- the row: cold, warm, hot
    const HC = 5.2, HW = 4.1, HH = 5;
    wall(b, 'x', Z1 - T / 2, L, A, 0, HC, T, brick, [{ at: -9.5, w: 1.3, h: 2.6 }]);
    wall(b, 'x', Z0 + T / 2, L, A, 0, HC, T, brick);
    wall(b, 'z', L + T / 2, Z0 + T, Z1 - T, 0, HC, T, brick);
    wall(b, 'z', A, Z0 + T, Z1 - T, 0, HC, T, brick, [{ at: 0.6, w: 1.1, h: 3.1 }]);
    wall(b, 'x', Z1 - T / 2, A, B, 0, HW, T, brick);
    wall(b, 'x', Z0 + T / 2, A, B, 0, HW, T, brick);
    wall(b, 'z', B, Z0, Z1, 0, HH, T, brick, [{ at: 0.6, w: 1.1, h: 3.1 }]);
    wall(b, 'x', Z1 - T / 2, B, R, 0, HH, T, brick);
    wall(b, 'x', Z0 + T / 2, B, R, 0, HH, T, brick);
    // the cold room: a plunge pool along the back, a dome on its flat square
    pool(b, L + T, A - T / 2, Z0 + T, Z0 + 3, 0.14, 0.8, pink);
    b.stairs(1.6, 0.6, 0.6, 3, pink, { at: [-9.6, 0.14, Z0 + 3.5] });
    const CX = (L + A) / 2;
    if (!cut) {
      bx(b, L, A + T / 2, HC, HC + 0.25, Z0, Z1, dome, Q);
      b.cyl(3.75, 0.7, brick, { at: [CX, HC + 0.25, ZM], segs: 8, rotY: Math.PI / 8, ...Q });
      shell(b, [CX, HC + 0.95, ZM], 3.4, 0.75, dome, { eye: 0.5, segs: 16 });
    }
    // the warm room: the barrel runs front to back, a little of it left standing at the back
    const mx = (A + B) / 2, wv = B - A + T;
    barrel(b, 'z', mx, Z0, Z0 + 2.2, HW, wv, 3.0, dome);
    if (!cut) barrel(b, 'z', mx, Z0 + 2.2, Z1, HW, wv, 3.0, dome);
    gable(b, 'z', mx, Z0 + 0.36, HW, wv - 0.6, 2.7, brick);
    if (!cut) gable(b, 'z', mx, Z1 - 0.36, HW, wv - 0.6, 2.7, brick);
    bx(b, A + T / 2, B - T / 2, 0, FL, Z0 + T, Z1 - T, tint(stone, -0.05), Q);
    for (const z of [Z0 + T + 0.3, Z1 - T - 0.3]) bx(b, A + T / 2, B - T / 2, FL, FL + 0.45, z - 0.3, z + 0.3, pink, Q);
    b.stairs(1.1, FL - 0.14, 1.4, 5, stone, { at: [A - 1.05, 0.14, 0.6], rotY: -Math.PI / 2 });
    // the hot room: the highest barrel, along the row, ending in a half-dome over the round bay
    barrel(b, 'x', ZM, 7.6, R, HH, Z1 - Z0, 3.6, dome);
    if (!cut) barrel(b, 'x', ZM, B - T / 2, 7.6, HH, Z1 - Z0, 3.6, dome);
    if (!cut) gable(b, 'x', ZM, B, HH, Z1 - Z0 - 0.6, 3.3, brick);
    // the end wall over the arch of the bay
    const ar = 3.0;
    b.extrude(ring(4.2, 3.4, ar), 0.5, brick, { at: [R - 0.2, HH, ZM], rotY: Math.PI / 2, ...Q });
    b.sym((s) => bx(b, R - 0.45, R + 0.05, 0, HH, ZM + s * 3.6 - 0.65, ZM + s * 3.6 + 0.65, brick, Q));
    b.lathe([[ar + T, 0], [ar + T, HH], [ar, HH], [ar, 0]], brick, { at: [R, 0, ZM], segs: 9, sweep: Math.PI, ...Q });
    solid(b, R, R + 2.9, ZM - 3, ZM + 3);
    shell(b, [R, HH, ZM], ar + T - 0.1, 0.8, dome, { sweep: Math.PI, segs: 9 });
    // its floor on piers. Cut open, the front corner is lifted
    const hole = cut ? 6.2 : B + T / 2;
    bx(b, hole, R, FL - 0.22, FL, Z0 + T, Z1 - T, tint(stone, -0.05), Q);
    b.cyl(ar, 0.22, tint(stone, -0.05), { at: [R, FL - 0.22, ZM], segs: 18, ...Q });
    if (cut) bx(b, B + T / 2, hole, FL - 0.22, FL, Z0 + T, -1.4, tint(stone, -0.05), Q);
    if (cut) {
      bx(b, B + T / 2, hole, 0, 0.05, -1.4, Z1 - T, P.floodSilt, Q);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) b.box(0.3, FL - 0.27, 0.3, tint(brick, 0.05), { at: [2.7 + i * 0.75, 0.05, -1.0 + j * 0.76], ...Q });
    }
    pool(b, B + 2.6, R - 0.9, Z0 + T, Z0 + 2.4, FL, 0.7, pink);
    b.lathe([[0.3, 0], [0.18, 0.2], [0.2, 0.65], [0.75, 0.85], [0.8, 0.95], [0.6, 0.88], [0, 0.85]], stone, { at: [R + 1, FL, ZM], segs: 10, ...Q });
    // high windows, small and few
    arches(b, [[-3.4, 3.4, 0.7, 1], [0, 3.4, 0.7, 1], [3.4, 3.4, 0.7, 1]], 'round', P.windowDark, [6.6, 0, Z0], '-z', 0.03);
    arches(b, [[0, 3.6, 0.8, 1.1]], 'round', P.windowDark, [R + ar + T - 0.03, 0, ZM], '+x', 0.03);
    arches(b, [[0, 4.9, 0.9, 1.1]], 'round', P.windowDark, [mx, 0, Z0 + 0.16], '-z', 0.06);
    arches(b, [[-2, 3.5, 0.7, 1], [2, 3.5, 0.7, 1]], 'round', P.windowDark, [L, 0, ZM], '-x', 0.03);
    arches(b, [[-2, 3.5, 0.7, 1], [2, 3.5, 0.7, 1]], 'round', P.windowDark, [CX, 0, Z0], '-z', 0.03);
    oilLamp(b, [B - 0.45, 3.4, 1.8], 2.4, FL);
    oilLamp(b, [L + T + 0.12, 2.6, 0.5], 2.4, 0.14);

    serviceYard(b, brick, pink, dome, mud);
  },
};

/** The outline of an end wall with an arch cut in it: half-ellipse a × r outside, a round arch of radius ar inside. */
function ring(a: number, r: number, ar: number): [number, number][] {
  const n = 10, f = (rx: number, ry: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [-Math.cos((i / n) * Math.PI) * rx, Math.sin((i / n) * Math.PI) * ry]);
  return [...f(a, r), ...f(ar, ar * 0.8).reverse()];
}

/** A solid half-ellipse closing the end of a barrel. */
function gable(b: Builder, axis: 'x' | 'z', c: number, a: number, y: number, w: number, r: number, color: number) {
  barrel(b, axis, c, a - 0.2, a + 0.2, y, w, r, color, { lid: true });
}

/** Seats in a ring, backs to the wall, with a cheek between each two and a hollow for the feet. */
function hipBaths(b: Builder, at: Vec3, r: number, color: number) {
  const n = 13, dark = tint(color, -0.12);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i + 1) / (n + 1)) * Math.PI * 2; // a gap at -X for the way in
    b.group({ at, rotY: a }, () => {
      b.box(1.36, 0.5, 1.25, color, { at: [0, 0.14, r - 0.65], ...Q });
      floors(b, [[-0.45, 0.45, r - 0.93, r - 0.31], [-0.2, 0.2, r - 1.24, r - 1.02]], 0.655, dark);
      b.box(1.36, 0.75, 0.2, color, { at: [0, 0.64, r - 0.14], ...Q });
      b.sym((s) => b.box(0.15, 0.4, 0.8, color, { at: [s * 0.66, 0.64, r - 0.5], ...Q }));
    });
  }
}

/** Behind: the furnace and its fuel, the well, the cistern, the yard wall. */
function serviceYard(b: Builder, brick: number, pink: number, dome: number, mud: number) {
  const z0 = -9.8;
  // the furnace house against the hot room, open to the yard under an arch, and two flues up the wall
  b.archway(6, 3, brick, { at: [7, 0, z0 + 0.25], facing: '-z', t: 0.5, open: 2.2, openH: 2.3, shape: 'round' });
  wall(b, 'z', 4.2, z0 + 0.5, Z0, 0, 3, 0.5, brick);
  wall(b, 'z', 9.8, z0 + 0.5, Z0, 0, 3, 0.5, brick);
  solid(b, 4, 5.9, z0, z0 + 0.5);
  solid(b, 8.1, 10, z0, z0 + 0.5);
  barrel(b, 'z', 7, z0, Z0, 3, 6, 1.3, dome, { lid: true, n: 8 });
  bx(b, 5.4, 8.6, 0, 2.4, -7.4, Z0, tint(brick, -0.08), Q);
  arches(b, [[0, 0.1, 1.2, 1.3]], 'round', P.black, [7, 0, -7.4], '-z', 0.03);
  b.loose(() => b.cone(0.42, 0.75, 0xe58a3c, { at: [7, 0.12, -7.55], segs: 6, glow: true, ...Q }));
  b.light([7, 0.05, -9.2], 4, 0xff9440);
  b.sym((s) => {
    bx(b, 7 + s * 3.4 - 0.4, 7 + s * 3.4 + 0.4, 0, 9.4, Z0 - 0.7, Z0, brick, Q);
    bx(b, 7 + s * 3.4 - 0.5, 7 + s * 3.4 + 0.5, 9.4, 9.6, Z0 - 0.8, Z0 + 0.1, pink, Q);
  });
  // the wood store: a palm-log shed with bundles of thorn wood and reeds, and a heap of chaff
  for (const x of [4.6, 7.8, 11, 14.2]) for (const z of [-16.8, -13.7]) b.cyl(0.13, z < -15 ? 2.7 : 2.4, P.palmLog, { at: [x, 0, z], segs: 6, ...Q });
  b.beam([9.4, 2.75, -17.2], [9.4, 2.4, -13.2], 10.4, 0.18, P.reedMat);
  b.loose(() => bx(b, 4.9, 9.4, 0, 1.5, -16.7, -14.9, P.bark, Q));
  b.loose(() => {
    for (let i = 0; i < 7; i++) b.log(0.24, 1.7, i % 2 ? P.bark : P.palmLog, { at: [5.2 + i * 0.62, 1.5, -15.8], axis: 'z', segs: 6 });
  });
  b.loose(() => bx(b, 10, 13.8, 0, 1.1, -16.7, -15, P.reedMat));
  b.loose(() => bx(b, 10.4, 13.4, 1.1, 1.9, -16.5, -15.2, tint(P.reedMat, -0.05)));
  heap(b, [2, 0, -15.2], 1.5, 1.1, P.wheatStubble);
  solid(b, 4.5, 14.3, -17, -14.9);
  // the well, a gutter to the cistern, and a pipe on piers to the rooms
  bathWell(b);
  const cy = 2.0;
  bx(b, -4.6, -0.6, 0, cy, -15, -11.4, brick, Q);
  bx(b, -4.8, -0.4, cy, cy + 0.12, -15.2, -11.2, pink, Q);
  floors(b, [[-4.3, -0.9, -14.7, -11.7]], cy + 0.135, P.water, { mat: 'glass' });
  solid(b, -4.6, -0.6, -15, -11.4);
  for (const x of [-4.6, -2.6, -0.6]) bx(b, x - 0.25, x + 0.25, 0, 1.5, -11.4, -11.05, brick, Q);
  b.beam([-5.9, 2.3, -13.2], [-4.3, 2.16, -13.2], 0.3, 0.14, P.palmLog, Q);
  b.beam([-2.6, 1.9, -11.2], [-2.6, 1.75, Z0], 0.34, 0.24, P.terracotta, Q);
  for (const z of [-9.4, -7.5]) bx(b, -2.9, -2.3, 0, 1.7, z - 0.25, z + 0.25, brick, Q);
  donkey(b, [1.6, 0, -8.6], 0.6, { panniers: true });
  datePalm(b, 8.5, [13.4, 0, -11.2], { seed: 3 });
  // the yard wall in mud brick, with a gate at the side for the fuel
  wall(b, 'x', -17.4, -15.6, 15.6, 0, 2.5, 0.5, mud);
  wall(b, 'z', -15.35, -17.2, Z0, 0, 2.5, 0.5, mud);
  wall(b, 'z', 15.35, -17.2, -2.5, 0, 2.5, 0.5, mud, [{ at: -8, w: 2.2, h: 2.5 }]);
  wall(b, 'x', Z0 + 0.25, -15.4, L, 0, 2.5, 0.5, mud);
  wall(b, 'x', -2.5, 14, 15.6, 0, 2.5, 0.5, mud);
}
