import { P, car, lamp, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';

// glyphs on a 3 wide by 5 tall grid: bars [x0, y0, x1, y1]; diagonals as [x0, y0, x1, y1, 1]
const GLYPHS: Record<string, number[][]> = {
  B: [[0, 0, 1, 5], [1, 4, 2.3, 5], [1, 2, 2.5, 3], [1, 0, 2.3, 1], [2.1, 3, 3, 4.6], [2.2, 0.4, 3, 2.4]],
  C: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 4, 3, 5]],
  E: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 2, 2.4, 3], [1, 4, 3, 5]],
  F: [[0, 0, 1, 5], [1, 2, 2.4, 3], [1, 4, 3, 5]],
  G: [[0, 0, 1, 5], [1, 4, 3, 5], [1, 0, 3, 1], [2, 1, 3, 2.5], [1.6, 2, 2, 3]],
  I: [[1, 0, 2, 5]],
  L: [[0, 0, 1, 5], [1, 0, 3, 1]],
  M: [[0, 0, 0.9, 5], [2.1, 0, 3, 5], [0.5, 4.6, 1.5, 2.4, 1], [2.5, 4.6, 1.5, 2.4, 1]],
  O: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 0, 2, 1], [1, 4, 2, 5]],
  P: [[0, 0, 1, 5], [1, 4, 3, 5], [1, 2, 3, 3], [2, 3, 3, 4]],
  R: [[0, 0, 1, 5], [1, 4, 2.4, 5], [1, 2, 2.4, 3], [2, 3, 3, 4.6], [2, 0, 3, 2]],
  S: [[0, 4, 3, 5], [0, 2, 3, 3], [0, 0, 3, 1], [0, 3, 1, 4], [2, 1, 3, 2]],
  T: [[0, 4, 3, 5], [1, 0, 2, 4]],
  U: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 0, 2, 1]],
  Z: [[0, 4, 3, 5], [0, 0, 3, 1], [2.6, 4, 0.4, 1, 1]],
};

/**
 * A name in big block letters standing on a sign, lit at night. Built in the local XY plane facing
 * +Z; `at` is the bottom centre of the line of text.
 */
function letters(b: Builder, text: string, size: number, color: number, at: Vec3, rotY = 0): void {
  const u = size / 5;
  const adv = 4 * u;
  const total = text.length * adv - u;
  b.group({ at, rotY }, () => {
    [...text].forEach((ch, i) => {
      const x0 = -total / 2 + i * adv;
      for (const g of GLYPHS[ch] ?? []) {
        if (g.length === 5) {
          const [a, c, d, e] = g;
          const len = Math.hypot(d - a, e - c) * u;
          const ang = Math.atan2(e - c, d - a);
          b.group({ at: [x0 + ((a + d) / 2) * u, ((c + e) / 2) * u, 0], rot: [0, 0, ang] }, () =>
            b.box(len + u * 0.4, u, 0.12, color, { at: [0, -u / 2, 0], jitter: false, glow: true }),
          );
        } else {
          const [a, c, d, e] = g;
          b.box((d - a) * u, (e - c) * u, 0.12, color, { at: [x0 + ((a + d) / 2) * u, c * u, 0], jitter: false, glow: true });
        }
      }
    });
  });
}

interface Box {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h: number;
  clad: number;
}

/** A big-box store: coloured steel cladding with its ribs, a flat roof behind a parapet. */
function bigBox(b: Builder, s: Box): void {
  const w = s.x1 - s.x0;
  const d = s.z1 - s.z0;
  const xc = (s.x0 + s.x1) / 2;
  const zc = (s.z0 + s.z1) / 2;
  const rib = tint(s.clad, -0.08);
  b.box(w, 0.6, d, P.concrete, { at: [xc, 0, zc] });
  b.box(w - 0.04, s.h - 0.6, d - 0.04, s.clad, { at: [xc, 0.6, zc] });
  b.box(w + 0.1, 0.5, d + 0.1, tint(s.clad, -0.15), { at: [xc, s.h, zc] }); // the parapet
  b.box(w - 0.6, 0.04, d - 0.6, P.cladGrey, { at: [xc, s.h + 0.5, zc], jitter: false });
  // at the back: a goods door at a loading dock, and a fire door
  b.box(5.0, 1.2, 1.6, P.concrete, { at: [xc + w / 4, 0, s.z0 - 0.8] });
  b.panel(3.4, 3.6, P.cladGrey, { at: [xc + w / 4, 1.2, s.z0], facing: '-z', depth: 0.08 });
  b.box(5.4, 0.25, 2.4, tint(s.clad, -0.15), { at: [xc + w / 4, 5.2, s.z0 - 1.2] });
  b.panel(1.0, 2.2, tint(s.clad, -0.2), { at: [xc - w / 4, 0, s.z0], facing: '-z' });
  for (let x = s.x0 + 1.5; x < s.x1 - 0.5; x += 1.5) b.box(0.08, s.h - 0.6, 0.06, rib, { at: [x, 0.6, s.z1 + 0.01], jitter: false });
  for (let z = s.z0 + 1.5; z < s.z1 - 0.5; z += 1.5) for (const x of [s.x0 - 0.01, s.x1 + 0.01]) b.box(0.06, s.h - 0.6, 0.08, rib, { at: [x, 0.6, z], jitter: false });
  for (const [x, z] of [[xc - w / 4, zc], [xc + w / 4, zc - 2]] as [number, number][]) b.box(2.2, 1.0, 1.4, P.aluminium, { at: [x, s.h + 0.3, z] });
  b.collider(w, d, { at: [xc, 0, zc] });
}

/** The entrance of a store: glazed doors under a canopy, centred on x in the front wall at z. */
function entrance(b: Builder, x: number, z: number, w: number, canopy: number): void {
  b.box(w, 3.0, 0.1, P.glassDark, { at: [x, 0, z + 0.04], mat: 'glass', jitter: false });
  for (let k = 0; k <= 4; k++) b.box(0.1, 3.0, 0.16, P.aluminium, { at: [x - w / 2 + (k * w) / 4, 0, z + 0.07], jitter: false });
  b.box(w + 2.0, 0.35, 2.4, canopy, { at: [x, 3.3, z + 1.2] });
  b.sym((s) => b.cyl(0.08, 3.3, P.steel, { at: [x + s * (w / 2 + 0.6), 0, z + 2.2], segs: 6 }));
}

/** The raised sign over a store's door: a flat panel standing above the roof, with the name on it. */
function fronton(b: Builder, x: number, z: number, w: number, y0: number, y1: number, panel: number, edge: number, name: string, size: number, ink: number): void {
  b.box(w, y1 - y0, 0.5, panel, { at: [x, y0, z + 0.25] });
  b.box(w + 0.2, 0.3, 0.6, edge, { at: [x, y1, z + 0.25] });
  b.box(w + 0.2, 0.3, 0.6, edge, { at: [x, y0 - 0.3, z + 0.25] });
  b.box(w - 1.0, 0.6, 1.2, panel, { at: [x, y1 - 0.6, z - 0.6] }); // the stay behind it
  letters(b, name, size, ink, [x, y0 + (y1 - y0 - size) / 2, z + 0.52]);
}

/** A 4 by 3 m poster board on a single post, facing +Z. `at` is the foot of the post. */
function hoarding(b: Builder, at: Vec3, colors: number[]): void {
  b.group({ at }, () => {
    b.box(0.9, 0.3, 0.9, P.concrete, {});
    b.box(0.35, 4.6, 0.35, P.cladGrey, { at: [0, 0.3, 0] });
    b.box(4.4, 3.4, 0.35, P.cladGrey, { at: [0, 3.6, 0] });
    b.box(4.0, 3.0, 0.06, colors[0], { at: [0, 3.8, 0.2], jitter: false });
    b.box(2.2, 1.6, 0.05, colors[1], { at: [-0.7, 4.6, 0.25], jitter: false });
    b.box(1.2, 0.6, 0.05, colors[2], { at: [1.2, 4.1, 0.25], jitter: false });
    b.box(4.0, 0.12, 0.5, P.steel, { at: [0, 7.0, 0.5] }); // the lamps that light it
    b.box(3.6, 0.04, 0.3, P.windowLit, { at: [0, 6.96, 0.55], jitter: false });
  });
}

export const zoneCommerciale: BuildingDef = {
  id: 'zone-commerciale',
  name: 'Retail park (zone commerciale)',
  style: 'Big-box retail',
  date: 'c. 1990',
  summary:
    'After the hypermarkets came the specialists: along the rocade at the edge of the town, chains of do-it-yourself, furniture, sports and clothing stores each put up a box of their own, from the 1970s and above all in the 1980s and 1990s, sharing a car park with a fast-food restaurant and a row of poster boards: the entrée de ville that nearly every French town grew, and whose sheds the French call boîtes à chaussures, shoe boxes. ' +
    'Each box is a steel frame clad in coloured steel sheet, as cheap as a farm shed, and its only architecture is its sign: a tall flat panel over the door in the chain’s colours, to be read from a car. ' +
    'The Royer law of 1973 made any new shop of more than 1,000 square metres of selling floor (1,500 in towns of over 40,000 people) seek leave from a departmental commission on which local shopkeepers sat, and the Raffarin law of 1996 lowered the threshold to 300 square metres; each slowed the building for a time, and the zones went on growing.',
  modelledOn: 'Generic: the big-box stores of the entrées de ville of French towns in the 1980s and 1990s. The names on the signs are invented',
  materials: ['steel frame', 'coloured profiled steel cladding', 'plate glass', 'asphalt', 'illuminated signs'],
  lookFor: [
    { label: 'Shoe-box stores', note: 'Each chain has its own windowless box of steel sheet in its own colours, set back behind the car park.', at: [-30.6, 4.0, -13.0] },
    { label: 'Sign panel over the door', note: 'A flat board standing above the roof carries the name in letters a metre or two high, lit at night, for drivers on the by-pass.', at: [0.5, 11.0, -5.6] },
    { label: 'Drive-through lane', note: 'Cars loop round the restaurant: order at a post with a menu board, pay and collect at a window, never leave the seat.', at: [26.4, 0.6, 10.0] },
    { label: 'Poster boards ("4 by 3")', note: 'The standard French poster board is 4 metres wide and 3 high, on a single post where drivers will see it.', at: [-25.0, 5.4, 21.9] },
    { label: 'Shared car park', note: 'One great car park serves every store, so that shoppers drive from one to the next.', at: [-14.0, 0.4, 9.5] },
  ],
  influences: ['american-way'],
  build(b) {
    const ground = P.tarmac;
    // the ground: asphalt everywhere, a grass verge on the road with the boards
    b.box(62, 0.05, 46, ground, { jitter: false });
    b.box(62, 0.07, 2.4, P.grass, { at: [0, 0, 21.8], jitter: false });
    b.box(7.0, 0.08, 2.5, ground, { at: [6.0, 0, 21.8], jitter: false }); // the way in from the road

    // ---- the do-it-yourself store: green, a yellow sign, a yard for timber under a canopy
    const diy: Box = { x0: -30.5, x1: -11.0, z0: -20.4, z1: -4.0, h: 8.0, clad: b.pick([P.cladGreen, tint(P.cladGreen, 0.05)]) };
    bigBox(b, diy);
    entrance(b, -15.5, diy.z1, 5.0, P.cladYellow);
    fronton(b, -18.5, diy.z1, 13.0, 6.0, 11.0, P.cladYellow, P.cladGreen, 'BRICOZOO', 1.9, P.cladGreen);
    // the materials yard: a canopy on steel posts over racks of timber and pallets of sacks
    b.box(8.4, 0.25, 6.6, P.cladGrey, { at: [-26.2, 5.0, -0.6] });
    for (const x of [-30.0, -26.2, -22.4]) for (const z of [-3.6, 2.4]) b.box(0.2, 5.0, 0.2, P.steel, { at: [x, 0, z] });
    b.loose(() => { for (const [i, x] of [-29.0, -27.6, -26.2].entries()) b.box(1.2, 0.9 + i * 0.3, 4.4, P.pine, { at: [x, 0, -1.0] }); });
    b.loose(() => { for (const x of [-24.4, -23.1]) for (const z of [-2.2, 0.4]) b.box(1.1, 0.9, 1.1, b.pick([P.paving, P.cladWhite, 0xb08d5a]), { at: [x, 0, z] }); });
    b.collider(8.4, 6.6, { at: [-26.2, 0, -0.6] });

    // ---- the furniture store: white, a red band, a red sign, flags in front
    const meu: Box = { x0: -8.5, x1: 9.5, z0: -20.4, z1: -6.0, h: 9.0, clad: P.cladWhite };
    bigBox(b, meu);
    b.box(meu.x1 - meu.x0 + 0.12, 1.2, meu.z1 - meu.z0 + 0.12, P.cladRed, { at: [0.5, 7.0, (meu.z0 + meu.z1) / 2], jitter: false });
    entrance(b, 0.5, meu.z1, 6.0, P.cladRed);
    fronton(b, 0.5, meu.z1, 14.0, 7.5, 12.5, P.cladRed, P.cladWhite, 'MEUBLOR', 2.0, P.cladWhite);
    const flags = [P.cladBlue, P.cladRed, P.cladYellow];
    for (const [i, x] of [-7.0, -5.6, -4.2].entries()) {
      b.cyl(0.07, 8.5, P.aluminium, { at: [x, 0, -3.6], segs: 6 });
      b.loose(() => { b.box(1.6, 1.0, 0.04, flags[i], { at: [x + 0.82, 7.2, -3.6] }); });
    }

    // ---- the sports store: blue, a white sign
    const spo: Box = { x0: 12.0, x1: 30.5, z0: -20.4, z1: -8.0, h: 8.0, clad: b.pick([P.cladBlue, tint(P.cladBlue, 0.05)]) };
    bigBox(b, spo);
    entrance(b, 17.0, spo.z1, 5.0, P.cladWhite);
    fronton(b, 21.2, spo.z1, 12.0, 6.0, 10.6, P.cladWhite, P.cladYellow, 'SPORTIF', 1.8, P.cladBlue);

    // ---- the fast-food restaurant with its drive-through lane
    const fx0 = 15.0;
    const fx1 = 23.5;
    const fz0 = 7.0;
    const fz1 = 14.0;
    const fxc = (fx0 + fx1) / 2;
    const fzc = (fz0 + fz1) / 2;
    const brick = P.brickBuff;
    const fast = P.cladGreen;
    // the lane round three sides, kerbed off from the car park
    b.box(3.4, 0.06, 15.0, tint(ground, 0.06), { at: [fx1 + 2.3, 0, fzc + 0.5], jitter: false });
    b.box(fx1 - fx0 + 6.0, 0.06, 3.2, tint(ground, 0.06), { at: [fxc + 1.4, 0, fz0 - 2.2], jitter: false });
    b.box(fx1 - fx0 + 6.0, 0.06, 3.2, tint(ground, 0.06), { at: [fxc + 1.4, 0, fz1 + 2.4], jitter: false });
    b.box(fx1 - fx0 + 2.0, 0.18, 0.4, P.concreteWhite, { at: [fxc, 0, fz0 - 4.0] });
    b.box(0.4, 0.18, 6.0, P.concreteWhite, { at: [fx0 - 1.2, 0, fzc + 0.6] });
    for (const z of [fz0 + 0.5, fzc, fz1 - 0.5]) b.box(1.2, 0.02, 0.15, P.white, { at: [fx1 + 2.3, 0.07, z], jitter: false });
    // the building: buff brick, big windows, a sloping fascia in the chain's colour
    const FH = 3.6;
    b.box(fx1 - fx0, FH, fz1 - fz0, brick, { at: [fxc, 0, fzc] });
    b.box(fx1 - fx0 - 2.0, 2.0, 0.1, P.glassDark, { at: [fxc - 0.6, 0.8, fz1 + 0.03], mat: 'glass', jitter: false });
    b.box(0.1, 2.0, fz1 - fz0 - 2.0, P.glassDark, { at: [fx0 - 0.03, 0.8, fzc], mat: 'glass', jitter: false });
    b.extrude([[-(fz1 - fz0) / 2 - 0.6, 0], [(fz1 - fz0) / 2 + 0.6, 0], [(fz1 - fz0) / 2 - 0.3, 1.4], [-(fz1 - fz0) / 2 + 0.3, 1.4]], fx1 - fx0 + 1.2, fast, { at: [fxc, FH, fzc], rotY: Math.PI / 2 });
    b.box(fx1 - fx0 - 0.6, 0.2, fz1 - fz0 - 0.6, P.cladGrey, { at: [fxc, FH + 1.4, fzc] });
    b.box(1.6, 1.0, 1.6, P.aluminium, { at: [fxc + 1.5, FH + 1.6, fzc] });
    letters(b, 'BURGER', 0.8, P.cladYellow, [fxc - 0.6, FH + 0.3, fz1 + 0.75]);
    b.panel(1.0, 2.2, P.glassDark, { at: [fx0 + 1.0, 0, fz1], facing: '+z' });
    // the pick-up window on the lane, and the order post with its menu board
    b.panel(1.4, 1.2, P.windowLit, { at: [fx1, 1.0, fzc + 1.0], facing: '+x' });
    b.box(0.4, 0.5, 2.2, fast, { at: [fx1 + 0.2, 2.3, fzc + 1.0] });
    b.group({ at: [fx1 + 0.2, 0, fz0 - 2.4] }, () => {
      b.box(0.6, 1.3, 0.5, P.cladGrey, {});
      b.box(0.15, 1.8, 2.2, fast, { at: [0.6, 0.4, -0.2] });
      b.box(0.04, 1.4, 1.9, P.windowLit, { at: [0.69, 0.6, -0.2], jitter: false });
    });
    // a terrace of tables on the car-park side
    for (const z of [fz0 + 1.6, fz1 - 1.6]) {
      b.loose(() => {
        b.cyl(0.4, 0.75, P.white, { at: [fx0 - 2.4, 0, z], segs: 6 });
        b.cyl(0.03, 2.2, P.steel, { at: [fx0 - 2.4, 0.75, z], segs: 4 });
        b.cone(1.2, 0.5, P.cladYellow, { at: [fx0 - 2.4, 2.4, z], segs: 6 });
      });
    }
    b.collider(fx1 - fx0, fz1 - fz0, { at: [fxc, 0, fzc] });
    // the restaurant's sign on a tall pole by the road, lit at night
    b.group({ at: [27.8, 0.07, 20.4] }, () => {
      b.box(0.6, 0.4, 0.6, P.concrete, {});
      b.box(0.4, 9.0, 0.4, P.cladGrey, { at: [0, 0.4, 0] });
      b.box(5.4, 2.0, 0.8, fast, { at: [0, 9.2, 0] });
      letters(b, 'BURGER', 1.0, P.cladYellow, [0, 9.7, 0.42]);
      letters(b, 'BURGER', 1.0, P.cladYellow, [0, 9.7, -0.42], Math.PI);
    });
    b.collider(0.6, 0.6, { at: [27.8, 0, 20.4] });

    // ---- poster boards along the road
    hoarding(b, [-25.0, 0.07, 21.6], [P.cladYellow, P.cladRed, P.white]);
    hoarding(b, [-13.0, 0.07, 21.6], [P.cladBlue, P.white, P.cladYellow]);
    b.collider(0.9, 0.9, { at: [-25.0, 0, 21.6] });
    b.collider(0.9, 0.9, { at: [-13.0, 0, 21.6] });

    // ---- the car park: two double rows of bays, islands with young trees, lamps, cars
    for (const zr of [6.0, 15.0]) {
      for (let x = -29.0; x <= 10.0; x += 2.6) b.box(0.12, 0.02, 9.6, P.white, { at: [x, 0.05, zr], jitter: false });
      b.box(40.0, 0.02, 0.12, P.white, { at: [-9.5, 0.05, zr], jitter: false });
    }
    for (const x of [-29.0, -9.5, 11.0]) {
      b.box(1.6, 0.2, 9.6, P.grass, { at: [x, 0, 6.0] });
      b.tree(5.0, { at: [x, 0.2, 6.0], kind: 'round' });
    }
    for (const x of [-20.0, 1.0]) lamp(b, 'modern', [x, 0.05, 10.6], 0);
    lamp(b, 'modern', [-20.0, 0.05, 1.2], Math.PI);
    const colours = [P.cladRed, P.white, P.doorBlue, P.cladGrey, P.black, P.cladYellow, P.aluminium, P.doorGreen];
    for (const [x, z, r] of [
      [-27.7, 3.4, Math.PI], [-22.5, 3.4, Math.PI], [-14.7, 3.4, Math.PI], [-6.9, 3.4, Math.PI], [3.5, 3.4, Math.PI],
      [-25.1, 8.6, 0], [-17.3, 8.6, 0], [-1.7, 8.6, 0], [6.1, 8.6, 0],
      [-19.9, 12.4, Math.PI], [-9.5, 12.4, Math.PI], [0.9, 12.4, Math.PI],
      [-12.1, 17.6, 0],
    ] as [number, number, number][]) {
      car(b, 'modern', b.pick(colours), [x, 0.05, z], r);
    }
    // a shelter for the trolleys
    b.box(4.0, 0.15, 2.0, P.cladGreen, { at: [-11.0, 2.3, -1.6] });
    for (const x of [-12.8, -9.2]) b.box(0.1, 2.3, 0.1, P.steel, { at: [x, 0, -1.6] });
    b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.5, 0.9, 0.8, P.aluminium, { at: [-12.4 + i * 0.25, 0.1, -1.6] }); });
  },
};
