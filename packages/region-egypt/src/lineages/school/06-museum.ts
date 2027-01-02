import { P, car, colossus, datePalm, sphinx, tamarisk, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, bx, flats, floors, solid, wall, windows, type Rect } from './shared';

/*
 * Stands alone on 48 x 36 m between the riverside road (+Z) and a service lane. A long two-storey block,
 * closed above and shaded below, behind a garden with statues. Cut open, the roof is off the right-hand
 * two thirds: the ramps climb round a tall room with few things in it.
 */
const X = 20, Z0 = -6, Z1 = 7; // the block
const FL = 1.0; // main floor
const U = 5.0; // upper floor
const TOP = 9.2;
const EX = -9; // middle of the entrance

export const museum: BuildingDef = {
  id: 'museum',
  name: 'Museum by the river',
  style: 'Modern, reinforced concrete',
  date: '1975',
  summary:
    'A small museum of modern design. It shows few objects, each alone in a dim room under its own light, where older museums filled halls with cases. ' +
    'The walls are nearly closed to keep out sun and dust: the light comes from one long shaded slot. There are no quoted pylons or papyrus columns, only level lines, deep shade and a surface the colour of the desert. ' +
    'It opens soon after the Aswan High Dam and the war of 1973, when Egypt was counting on visitors. Most of what was dug up on this bend of the Nile left long ago for Cairo, or for London, Oxford and Berkeley, whose expeditions shared the finds with the state under the rules of the time.',
  materials: ['reinforced concrete', 'buff cement render', 'glass', 'granite and marble floors', 'aluminium'],
  modelledOn:
    'The Luxor Museum by Mahmoud el-Hakim, designed in the 1960s and opened on 12 December 1975, at about two thirds of its size and freely simplified. Qena and its neighbours have no such building: this one is supposed.',
  lookFor: [
    { label: 'Slot of shade', note: 'The upper floor stands out over a set-back wall of glass, so that the sun never strikes the glass directly. It is the one big opening in the building.', at: [2, 3.9, 7.2] },
    { label: 'Sun fins', note: 'Thin upright blades of concrete cut out the low sun of morning and evening. They are the modern answer to the turned-wood screen.', at: [12.5, 2.8, 7.1] },
    { label: 'Ramp', note: 'Visitors rise from floor to floor on slopes, without stairs, and see the same statue from below and from above.', at: [8, 3.3, -4.4] },
    { label: 'Statues in the garden', note: 'Pieces too big or too worn for the rooms stand in the open: seated and standing figures, a sphinx, the drums of columns. They are shown here as plain blocks.', at: [-15.5, 3.2, 12.6] },
    { label: 'Stone coffin (sarcophagus)', note: 'A granite box with its lid beside it. Its weight kept it here when lighter finds were taken away.', at: [6.4, 1.6, 12.4] },
  ],
  revisions: [
    { year: 2004, note: 'In 2004 a wing is added at the back for new finds and a film room, as at Luxor in the same year, and the garden is lit at night.' },
  ],
  build(b) {
    const cut = b.cutaway, wide = b.since(2004);
    const buff = b.pick([tint(P.cairoLimestone, -0.02), tint(P.cairoLimestone, 0.02), P.brickBuff]);
    const deep = tint(buff, -0.09), pale = tint(buff, 0.06), conc = P.concrete, dark = 0x4c4a4a;

    floors(b, [[-23.6, 23.6, -17.6, 17.6]], 0.03, tint(P.desertSand, -0.02));
    floors(b, [[-22.6, -11.4, 9, 16.6], [-6.4, 14, 9, 16.6]], 0.06, P.grass);
    floors(b, [[-11, -6.8, 8, 17.6], [14.4, 23, 9, 17.6], [-22, 22, Z1, 8.6]], 0.05, P.paving);

    // ---- the block: a plinth, closed ends, a set-back glass wall, the upper floor standing out over it
    bx(b, -X, X, 0, FL, Z0, Z1 + 0.2, deep, Q);
    bx(b, -X, X, FL, U - 0.35, Z0, Z0 + 0.5, buff, Q);
    b.sym((s) => bx(b, Math.min(s * X, s * (X - 2.4)), Math.max(s * X, s * (X - 2.4)), FL, U - 0.35, Z0 + 0.5, Z1, buff, Q));
    solid(b, -X, X, Z0, Z1);
    const zg = 4.6;
    b.box(35.2, U - 0.35 - FL, 0.12, P.glassDark, { at: [0, FL, zg], ...Q });
    flats(b, Array.from({ length: 13 }, (_, i): Rect => [-16.5 + i * 2.75, FL, 0.1, U - FL - 0.4]), P.aluminium, [0, 0, zg + 0.06], '+z', 0.03);
    // the upper box: walls all round, a slab under it
    const y0 = U - 0.35, zu = Z1 + 0.9;
    bx(b, -X - 0.3, -5, y0, U, Z0 - 0.3, zu, pale, Q); // the slab stops round the tall room
    bx(b, -5, X + 0.3, y0, U, 1.8, zu, pale, Q);
    bx(b, -5, X + 0.3, y0, U, Z0 - 0.3, Z0 + 0.5, pale, Q);
    bx(b, X - 2.4, X + 0.3, y0, U, Z0 + 0.5, 1.8, pale, Q);
    bx(b, -X - 0.3, X + 0.3, U, TOP, zu - 0.35, zu, buff, Q);
    bx(b, -X - 0.3, X + 0.3, U, TOP, Z0 - 0.3, Z0 + 0.05, buff, Q);
    b.sym((s) => bx(b, Math.min(s * (X + 0.3), s * (X - 0.05)), Math.max(s * (X + 0.3), s * (X - 0.05)), U, TOP, Z0 + 0.05, zu - 0.35, buff, Q));
    // one narrow line of glass high in the front, a shadow joint under the coping
    flats(b, [[3, 7.3, 30, 0.55]], P.windowDark, [0, 0, zu], '+z', 0.02);
    flats(b, [[3, 7.85, 30.4, 0.12], [3, 7.18, 30.4, 0.12]], pale, [0, 0, zu], '+z', 0.05);
    flats(b, [[0, TOP - 0.42, X * 2 + 0.6, 0.1]], deep, [0, 0, zu], '+z', 0.02);
    flats(b, [[0, TOP - 0.42, X * 2 + 0.6, 0.1]], deep, [0, 0, Z0 - 0.3], '-z', 0.02);
    // the thin blades, open in front of the entrance
    for (let x = -16.4; x <= 17; x += 1.27) if (Math.abs(x - EX) > 2.6) bx(b, x - 0.07, x + 0.07, FL, y0, Z1 - 0.1, Z1 + 0.75, conc, Q);
    // the roof: a flat slab and three long lights
    const roof = (x0: number, x1: number) => bx(b, x0, x1, TOP - 0.55, TOP - 0.3, Z0 + 0.05, zu - 0.35, tint(conc, 0.03), Q);
    roof(-X + 0.05, -6);
    if (!cut) {
      roof(-6, X - 0.05);
      for (const z of [-3, 0.4, 3.8]) b.box(20, 0.7, 1, P.concreteWhite, { at: [6.4, TOP - 0.3, z], ...Q });
    }
    b.box(3.6, 1.3, 2.4, conc, { at: [-14, TOP - 0.3, -2.6], ...Q });
    for (const x of [-10.4, -8.4]) b.box(1.4, 0.9, 1, P.cladGrey, { at: [x, TOP - 0.3, -3.4], ...Q });

    inside(b, dark, conc);

    // ---- the way in: a slope and a few steps to a deep porch
    b.extrude([[0, 0], [8.4, 0], [8.4, FL], [8.0, FL]], 1.8, conc, { at: [EX - 11.6, 0, 8.3], ...Q });
    bx(b, EX - 3.2, EX + 2.4, 0, FL, Z1 + 0.2, 9.2, conc, Q);
    b.beam([EX - 11.6, 0.95, 9.15], [EX - 3.4, FL + 0.95, 9.15], 0.06, 0.06, P.steel, Q);
    for (let i = 0; i < 5; i++) b.box(0.05, 0.95, 0.05, P.steel, { at: [EX - 11.4 + i * 2, (i * 2 * FL) / 8.4, 9.15], ...Q });
    b.stairs(4.6, FL, 1.8, 5, conc, { at: [EX - 0.2, 0, 10.1] });
    b.deck(5.6, 2, FL, { at: [EX - 0.4, 0, 8.2] });
    b.box(4.2, 3.1, 0.1, P.glassDark, { at: [EX, FL, zg + 0.1], ...Q });
    b.sym((s) => b.box(0.12, 3.1, 0.2, P.aluminium, { at: [EX + s * 2.1, FL, zg + 0.12], ...Q }));
    b.box(0.12, 3.1, 0.2, P.aluminium, { at: [EX, FL, zg + 0.12], ...Q });

    // ---- the back: blank, with a line of small windows and a loading door
    windows(b, [-15, -12.5, -10, -7.5].map((x): Rect => [-x, 6.4, 1.2, 0.8]), [0, 0, Z0 - 0.3], '-z', { frame: pale });
    flats(b, [[-6, FL, 2.4, 2.8]], P.cladGrey, [0, 0, Z0], '-z', 0.05);
    b.box(3, FL, 1.6, conc, { at: [6, 0, Z0 - 0.8], ...Q });
    windows(b, [[-1, 6.2, 5, 0.5]], [X + 0.3, 0, 0], '+x', { frame: pale });
    windows(b, [[1, 6.2, 5, 0.5]], [-X - 0.3, 0, 0], '-x', { frame: pale });
    if (wide) newWing(b, buff, pale, deep);

    garden(b, buff, conc, wide);
  },
};

/** What is seen with the roof off: a tall dim room, ramps along the back, a gallery round it, few things. */
function inside(b: Builder, dark: number, conc: number) {
  const x0 = -5, x1 = X - 2.4;
  floors(b, [[-17.6, x1, Z0 + 0.5, 4.5]], FL + 0.02, tint(P.greyGranite, -0.05));
  bx(b, x0 - 0.2, x0, FL, TOP - 0.55, Z0 + 0.5, 4.5, dark, Q);
  flats(b, [[(x0 + X) / 2, U, X - x0, TOP - U - 0.6]], dark, [0, 0, Z0 + 0.05], '+z', 0.02);
  // the gallery on the upper level: along the front and at the right end
  const slab = tint(conc, 0.05);
  bx(b, x0, X - 0.05, U, U + 0.03, 1.8, Z1 + 0.5, slab, Q);
  // the ramps, up along the back to a landing at the right, then forward to the gallery
  b.beam([x0 + 1.5, FL + 0.05, Z0 + 1.5], [x1 - 3.2, U - 1.3, Z0 + 1.5], 1.9, 0.2, slab, Q);
  bx(b, x1 - 3.3, x1, U - 1.4, U - 1.2, Z0 + 0.5, -1.2, slab, Q);
  b.beam([x1 - 1.4, U - 1.3, -1.4], [x1 - 1.4, U, 2], 1.9, 0.2, slab, Q);
  b.beam([x0 + 1.5, FL + 0.95, Z0 + 2.45], [x1 - 3.2, U - 0.35, Z0 + 2.45], 0.08, 0.9, P.glass, Q);
  // a few things, far apart, each on its own block
  for (const [x, z, y, k] of [[-1.5, 0.2, FL, 0], [4.5, 0, FL, 1], [10.2, -0.4, FL, 2], [1, 5, U, 1], [8, 5.2, U, 0], [15, 5, U, 2]] as const) {
    const c = [P.aswanGranite, P.basaltBlack, P.egyptianAlabaster][k];
    b.box(1, 0.7, 1, P.concreteDark, { at: [x, y, z], ...Q });
    if (k === 0) colossus(b, 2.2, [x, y + 0.7, z], 0, { pose: 'standing', color: c });
    else if (k === 1) { b.box(0.7, 0.6, 0.8, c, { at: [x, y + 0.7, z], ...Q }); b.box(0.5, 0.75, 0.4, c, { at: [x, y + 1.3, z - 0.1], ...Q }); b.box(0.28, 0.32, 0.3, c, { at: [x, y + 2.05, z], ...Q }); }
    else b.cyl(0.32, 1.1, c, { at: [x, y + 0.7, z], rTop: 0.42, segs: 8, ...Q });
    b.light([x, y + 0.03, z], 1.7, 0xffe6bc);
  }
}

/** 2004: a lower plain wing behind, stone-clad, joined by a glass link. */
function newWing(b: Builder, buff: number, pale: number, deep: number) {
  const x0 = -18, x1 = 3, z0 = -16.8, z1 = -8.6;
  bx(b, x0, x1, 0, 6.4, z0, z1, pale, Q);
  bx(b, x0 - 0.12, x1 + 0.12, 0, 0.7, z0 - 0.12, z1 + 0.12, deep, Q);
  bx(b, x0 - 0.15, x1 + 0.15, 6.4, 6.7, z0 - 0.15, z1 + 0.15, buff, Q);
  solid(b, x0, x1, z0, z1);
  b.box(3, 3.6, 2.4, P.glassDark, { at: [-8, FL, -7.35], ...Q });
  b.box(3.2, 0.2, 2.4, P.aluminium, { at: [-8, 4.6, -7.35], ...Q });
  flats(b, Array.from({ length: 6 }, (_, i): Rect => [-8.7 + i * 3.5, 1.4, 0.7, 4]), P.windowDark, [(x0 + x1) / 2, 0, z0], '-z', 0.02);
  flats(b, [[0, 2.4, 6, 0.8]], P.windowDark, [x0, 0, (z0 + z1) / 2], '-x', 0.02);
  flats(b, [[0, 0.7, 1.8, 2.6]], P.cladGrey, [x1, 0, (z0 + z1) / 2], '+x', 0.02);
  for (const x of [-14, -11, -3, 0]) b.box(1.5, 1, 1.1, P.cladGrey, { at: [x, 6.7, -12.6], ...Q });
}

/** The garden on the river road: lawn, statues as plain blocks, coffin, ticket pavilion, palms, low walls. */
function garden(b: Builder, buff: number, conc: number, lit: boolean) {
  const g = P.aswanGranite, s = P.silsilaSandstone;
  const block = (x: number, z: number, w = 1.6, d = 1.6) => { b.box(w, 0.6, d, conc, { at: [x, 0.05, z], ...Q }); solid(b, x - w / 2, x + w / 2, z - d / 2, z + d / 2); };
  block(-15.5, 12.6, 1.8, 2.2);
  colossus(b, 3.2, [-15.5, 0.65, 12.6], 0, { pose: 'seated', color: g });
  block(-2.6, 13);
  colossus(b, 3, [-2.6, 0.65, 13], 0, { pose: 'standing', color: P.greyGranite });
  sphinx(b, 2.6, [-19.6, 0.05, 14.4], 0, { color: s });
  // column drums and a block of relief as flat panels
  b.lasting(() => {
    for (const [x, z, h] of [[1.2, 14.6, 1.7], [2.8, 14.9, 0.9], [2.1, 12.2, 0.6]]) b.cyl(0.52, h, s, { at: [x, 0.05, z], segs: 10, ...Q });
  });
  b.lasting(() => b.box(2, 1.7, 0.45, P.thebanLimestone, { at: [11.4, 0.05, 11.6], rotY: 0.15, ...Q }));
  // the coffin, its lid leaning on the lawn beside it
  b.lasting(() => b.box(2.7, 0.3, 1.5, conc, { at: [6.4, 0.05, 12.4], ...Q }));
  b.lasting(() => bx(b, 5.2, 7.6, 0.35, 1.45, 11.85, 12.95, P.greyGranite, Q));
  b.lasting(() => floors(b, [[5.4, 7.4, 12.02, 12.78]], 1.46, P.black));
  b.lasting(() => b.beam([5.2, 0.12, 14.2], [7.6, 0.12, 14.4], 1.1, 0.3, P.greyGranite, Q));
  solid(b, 5, 7.8, 11.6, 13.2);
  // the ticket pavilion: a slab on four posts and a glazed box
  bx(b, 16, 21.4, 2.7, 2.95, 11.4, 15.6, P.concreteWhite, Q);
  for (const x of [16.4, 21]) for (const z of [11.8, 15.2]) b.box(0.22, 2.7, 0.22, conc, { at: [x, 0, z], ...Q });
  bx(b, 18, 20.8, 0, 1, 12.1, 14.6, buff, Q);
  bx(b, 18.05, 20.75, 1, 2.7, 12.15, 14.55, P.glassDark, Q);
  solid(b, 18, 20.8, 12.1, 14.6);
  // palms, benches, the low wall to the road and the higher one behind
  for (const [x, z, h, k] of [[-21.4, 10.4, 8.5, 1], [12.6, 15, 9.5, 2], [-5.4, 10.4, 7.5, 4]]) datePalm(b, h, [x, 0, z], { seed: k });
  // the terrace over the river road
  bx(b, -6.2, 14.2, 0, 0.45, 7.2, 9, conc, Q);
  for (const x of [-3, 1.5, 6, 10.5]) b.box(2, 0.45, 0.5, P.concreteWhite, { at: [x, 0.45, 8.1], ...Q });
  // behind: tamarisks for shade and the staff's car
  for (const [x, z, h] of [[-21, -13.5, 5], [9, -15, 5.5], [19.8, -12.6, 5]]) tamarisk(b, h, [x, 0, z], { seed: x });
  car(b, 'sixties', P.white, [15.6, 0.03, -10.6], 0);
  wall(b, 'x', 17.4, -23.6, 23.6, 0, 0.7, 0.4, buff, [{ at: EX, w: 4.4, h: 0.7 }, { at: 16.6, w: 3, h: 0.7 }]);
  wall(b, 'x', -17.4, -23.6, 23.6, 0, 2.2, 0.3, buff, [{ at: 14, w: 4, h: 2.2 }]);
  b.sym((k) => wall(b, 'z', k * 23.45, -17.2, 17.2, 0, k > 0 ? 2.2 : 2.2, 0.3, buff));
  // lamps: at the door from the start, on the statues since 2004
  b.box(3.6, 0.08, 0.3, P.windowLit, { at: [EX, U - 0.45, 6.2], ...Q });
  b.light([EX, FL, 7.4], 4, 0xfff0d0);
  b.box(1.2, 0.08, 0.2, P.windowLit, { at: [19.4, 2.6, 15], ...Q });
  b.light([19.4, 0.05, 15.6], 3, 0xfff0d0);
  if (lit) for (const [x, z] of [[-15.5, 14.6], [-2.6, 14.8], [6.4, 14.9], [-19.6, 16.2]]) {
    b.box(0.3, 0.2, 0.2, P.windowLit, { at: [x, 0.06, z], ...Q });
    b.light([x, 0.06, z - 0.6], 2.4, 0xffe2b0);
  }
}
