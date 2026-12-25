import { P, car, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, block, flagpole, ground, hedge, person, pool, sash, slide } from './shared';

/*
 * The given school (stands alone, 92 × 50 m, the road at +Z). A two-storey concrete range 80 m long with
 * a middle of three storeys, classrooms and big windows to the front, a wide corridor behind; before it,
 * on either side of a round fountain, the library (left) and the auditorium (right); a pool and the
 * boiler house at the back. The stair with the tortoises is shown by leaving off its window wall in the
 * cut-away. The revision of 2009 adds the lift, the ramp, cars and the building's new users.
 */
const Z0 = -13.2, Z1 = -3; // the long range, back and front walls
const PL = 0.6;
const FH = 3.9;
const RF = PL + FH * 2; // roof of the wings
const CX = 9; // half the middle block
const CF = -1.9; // its front wall
const CT = PL + FH * 3;
const SX0 = 9, SX1 = 14.6; // the stair hall, right of the middle
const E = 40; // half the length
const Q = { jitter: false } as const;
const steel = 0xdfe4e2;

export const voriesSchool: BuildingDef = {
  id: 'vories-school',
  name: 'The given school',
  style: 'Early Showa modern, reinforced concrete',
  date: '1937',
  summary:
    'A village primary school that people called the best in the East. A man who had left it as a poor boy and become managing director of a great trading house paid for the whole of it from his own pocket, in the habit of Omi merchants who made their money elsewhere and spent it at home. ' +
    'He gave the work to the office of William Merrell Vories, the American who had settled at Omihachiman. It is long, plain and white: a frame of reinforced concrete that lets the walls be mostly window, a corridor 3 m wide, warm-water heating, a library and an auditorium of its own. ' +
    'There is no Japanese ornament and no grand order, only light, air and good proportions, while most of the country’s children still sat in timber schools.',
  materials: ['reinforced concrete', 'white cement finish', 'metal-framed windows', 'timber floors and stairs', 'bronze'],
  modelledOn:
    'Toyosato Elementary School (May 1937), by the Vories office, paid for by Furukawa Tetsujiro, managing director of the trading house Marubeni. The long front, the raised middle, the detached library and auditorium, the fountain and the tortoise and hare are taken from it; lengths are reduced (its ground-floor corridor is 100 m long) and the pool and boiler house are generic.',
  influences: ['vories'],
  lookFor: [
    { label: 'Long concrete front', note: 'With a frame of posts and beams the wall has nothing to carry, so each classroom has a window almost from side to side.', at: [-24, 5.6, Z1 + 0.2] },
    { label: 'Raised middle', note: 'A third storey, a flat porch and plain upright ribs mark the centre. The roof is a flat terrace, which a tiled building could not offer.', at: [0, CT - 0.9, CF + 0.3] },
    { label: 'The tortoise and the hare', note: 'On the stair rail small bronze animals run Aesop’s race: the hare sleeps on the way and the tortoise reaches the top. The donor’s teacher had told him to be the tortoise.', at: [11.6, 3.0, Z1 + 0.3] },
    { label: 'Library', note: 'A building to itself, given in thanks to the donor’s teachers and open to the village.', at: [-32, 6.0, 13.2] },
    { label: 'Auditorium', note: 'A high hall with tall windows for assemblies, concerts and village meetings.', at: [32, 6.6, 18.2] },
    { label: 'Swimming pool', note: 'Rare at a village school before the war.', at: [-22, 1.0, -19.2] },
  ],
  revisions: [
    { year: 2009, note: 'The mayor began to pull the school down in December 2002, against a court order; residents sat in and he gave way. A new school was built beside it. Strengthened and repaired, the old one reopened in May 2009 as the town library, a centre for families with small children, and offices, with a lift at the back. The pool is empty.' },
  ],
  build(b) {
    const later = b.since(2009);
    const white = P.whiteRender;
    const trim = P.concreteWhite;

    // ---- the grounds: lawns, a gravel drive round the fountain, hedge and gate piers
    ground(b, -45.6, 45.6, -24.6, 24.6, tint(P.sand, -0.02), 0.04);
    ground(b, -21, -6, 6.5, 21.4, P.grass, 0.1);
    ground(b, 6, 21, 6.5, 21.4, P.grass, 0.1);
    b.sym((s) => {
      hedge(b, [s * 3.6, 24], [s * 45, 24], 1.0, 0.7);
      hedge(b, [s * 45, 23.2], [s * 45, -24], 1.2, 0.7);
      b.box(0.9, 2.3, 0.9, trim, { at: [s * 3.0, 0, 24], ...Q });
      b.box(1.1, 0.16, 1.1, white, { at: [s * 3.0, 2.3, 24], ...Q });
      b.sphere(0.22, P.windowLit, { at: [s * 3.0, 2.68, 24], segs: 6, ...Q });
      b.light([s * 3.0, 0, 24], 4.5, 0xffe0b0);
    });
    hedge(b, [-44.2, -24.2], [44.2, -24.2], 1.2, 0.6);
    // the fountain
    b.cyl(3.3, 0.5, trim, { at: [0, 0, 11], segs: 16, ...Q });
    b.cyl(2.9, 0.04, P.water, { at: [0, 0.5, 11], segs: 16, ...Q });
    b.cyl(0.22, 1.1, trim, { at: [0, 0.4, 11], segs: 7, ...Q });
    b.cyl(0.4, 0.22, trim, { at: [0, 1.4, 11], rTop: 0.95, segs: 10, ...Q });

    // ---- the long range: plinth, white walls, floor bands, parapet
    const wing = (x0: number, x1: number, z0: number) => {
      block(b, x0, x1, z0, Z1, PL, RF, white, Q);
      block(b, x0, x1, z0, Z1, RF, RF + 0.12, P.concrete, Q);
    };
    block(b, -E - 0.1, E + 0.1, Z0 - 0.1, Z1 + 0.12, 0, PL, P.concrete, Q);
    wing(-E, -CX, Z0);
    wing(SX1, E, Z0);
    wing(SX0, SX1, Z1 - 5.4 > Z0 ? Z0 : Z0); // behind and above the stair hall, see below
    // parapets
    for (const [x0, x1] of [[-E, -CX], [CX, E]]) {
      block(b, x0, x1, Z1 - 0.25, Z1 + 0.1, RF, RF + 0.75, white, Q);
      block(b, x0, x1, Z0 - 0.1, Z0 + 0.25, RF, RF + 0.75, white, Q);
      block(b, x0, x1, Z1 + 0.06, Z1 + 0.2, RF + 0.62, RF + 0.8, trim, Q);
    }
    b.sym((s) => block(b, s * E - 0.18, s * E + 0.12, Z0 - 0.1, Z1 + 0.1, RF, RF + 0.75, white, Q));

    // classrooms: two broad windows to each, on two floors; the corridor windows behind
    const bays = (x0: number, x1: number, n: number) => {
      const xs = spread(n, x0, x1);
      for (let f = 0; f < 2; f++) {
        const y = PL + f * FH + 0.85;
        for (const x of xs) {
          sash(b, 3.35, 2.45, steel, [x, y, Z1], '+z', { cols: 6, rows: 3, border: 0.07, bar: 0.045 });
          sash(b, 3.0, 1.75, steel, [x, y + 0.5, Z0], '-z', { cols: 4, rows: 2, border: 0.07, bar: 0.045 });
        }
        block(b, x0, x1, Z1, Z1 + 0.32, y + 2.5, y + 2.62, trim, Q); // a thin hood over the row
        block(b, x0, x1, Z1, Z1 + 0.14, y - 0.14, y - 0.02, trim, Q);
      }
    };
    bays(-E + 0.4, -CX, 8);
    bays(SX1, E - 0.4, 6);
    for (const f of ['+x', '-x'] as const) for (let k = 0; k < 2; k++) {
      const x = f === '+x' ? E : -E;
      sash(b, 1.6, 2.2, steel, [x, PL + k * FH + 0.95, -11.6], f, { cols: 3, rows: 3 });
      if (k === 0) b.panel(1.7, 2.4, P.shutterGreen, { at: [x, PL, -6.2], facing: f });
      else sash(b, 1.6, 2.2, steel, [x, PL + k * FH + 0.95, -6.2], f, { cols: 3, rows: 3 });
    }

    // ---- the middle: three storeys, ribs between tall windows, a flat porch
    block(b, -CX, CX, Z0, CF, PL, CT, white, Q);
    block(b, -CX - 0.12, CX + 0.12, CF - 0.3, CF + 0.12, CT, CT + 0.9, white, Q);
    block(b, -CX - 0.12, CX + 0.12, Z0 - 0.1, Z0 + 0.3, CT, CT + 0.9, white, Q);
    b.sym((s) => block(b, s * CX - 0.15, s * CX + 0.15, Z0, CF, CT, CT + 0.9, white, Q));
    block(b, -CX, CX, Z0, CF, CT, CT + 0.1, P.concrete, Q);
    block(b, -CX - 0.2, CX + 0.2, CF, CF + 0.24, CT + 0.72, CT + 0.95, trim, Q);
    const ribs = [-3.6, -1.2, 1.2, 3.6];
    for (const x of ribs) block(b, x - 0.2, x + 0.2, CF, CF + 0.42, PL + FH, CT + 1.35, white, Q);
    for (let f = 0; f < 3; f++) {
      const y = PL + f * FH + 0.85;
      if (f) for (const x of [-2.4, 0, 2.4]) sash(b, 1.9, 2.5, steel, [x, y, CF], '+z', { cols: 3, rows: 4 });
      for (const x of [-6.4, 6.4]) sash(b, 3.3, 2.45, steel, [x, y, CF], '+z', { cols: 6, rows: 3, bar: 0.045 });
      for (const x of [-6.2, -2.1, 2.1, 6.2]) sash(b, 3.0, 1.75, steel, [x, y + 0.5, Z0], '-z', { cols: 4, rows: 2, bar: 0.045 });
    }
    b.sym((s) => sash(b, 2.4, 1.7, steel, [s * CX, PL + 2 * FH + 1.3, -7.5], s > 0 ? '+x' : '-x', { cols: 4, rows: 2 }));
    b.panel(1.0, 0, P.white, { at: [0, CT - 0.55 + 0.75, CF + 0.12], shape: 'circle', depth: 0.08 });
    b.panel(0.06, 0.36, P.black, { at: [0, CT + 0.7, CF + 0.2], depth: 0.02 });
    b.panel(0.28, 0.06, P.black, { at: [0.13, CT + 0.7, CF + 0.2], depth: 0.02 });
    // the porch
    b.sym((s) => { for (const x of [2.1, 4.3]) b.box(0.45, 3.1, 0.45, white, { at: [s * x, 0.35, CF + 3.5], ...Q }); });
    block(b, -5, 5, CF, CF + 4.0, 0, 0.35, P.concrete, Q);
    block(b, -5.1, 5.1, CF, CF + 4.1, 3.45, 3.95, white, Q);
    b.stairs(8, 0.35, 0.8, 2, P.concrete, { at: [0, 0, CF + 4.4] });
    for (const x of [-2.4, 0, 2.4]) {
      b.panel(1.9, 2.5, P.shutterGreen, { at: [x, 0.38, CF], depth: 0.07 });
      b.panel(1.5, 1.5, P.windowDark, { at: [x, 1.15, CF], depth: 0.1 });
    }
    b.box(0.5, 0.16, 0.5, P.windowLit, { at: [0, 3.3, CF + 2.2], ...Q });
    b.light([0, 0, CF + 3], 6, 0xffe6c0);

    // ---- the stair hall: a tall window to the front, off in the cut-away; the stair with its race inside
    if (b.cutaway) stairHall(b, white, trim);
    else {
      sash(b, 4.3, 6.2, steel, [(SX0 + SX1) / 2 + 0.2, PL + 0.95, Z1], '+z', { cols: 5, rows: 7, border: 0.09, bar: 0.06 });
    }

    // ---- roof things: a rail on the terrace, a flag on the middle
    b.group({ at: [0, CT + 0.1, 0] }, () => flagpole(b, [0, 0, -7], 6.5, P.steel));

    library(b, white, trim);
    auditorium(b, white, trim);

    // ---- behind: the pool, the boiler house with its chimney, a cinder yard
    b.group({ at: [-22, 0, -19.4], rotY: Math.PI / 2 }, () => pool(b, 0, 0, 5.4, 20, { color: trim, lanes: 4, deck: 0.6, blocks: true, water: later ? 0xb9c6c2 : undefined }));
    b.box(8.5, 3.6, 5, white, { at: [14, 0, -20], ...Q });
    b.box(8.7, 0.25, 5.2, trim, { at: [14, 3.6, -20], ...Q });
    for (const x of [11.6, 15.6]) sash(b, 2.2, 1.4, steel, [x, 1.4, -17.5], '+z', { cols: 4, rows: 2 });
    b.panel(1.2, 2.2, P.shutterGreen, { at: [13.6, 0, -17.5] });
    b.cyl(0.62, 14.5, trim, { at: [19.6, 0, -20.4], rTop: 0.45, segs: 10, ...Q });
    b.cyl(0.52, 0.3, P.concreteDark, { at: [19.6, 14.4, -20.4], segs: 10, ...Q });
    slide(b, [32.5, 0, -18.4], P.iron, Math.PI / 2);

    // ---- planting
    b.sym((s) => {
      for (const [x, z, h] of [[9.6, 18.4, 7], [18.2, 18.6, 6.2]]) b.tree(h, { at: [s * x, 0, z], color: tint(P.leaf, b.range(-0.03, 0.02)) });
      b.tree(5, { kind: 'conifer', at: [s * 42.6, 0, 20.4] });
      b.tree(5.6, { kind: 'conifer', at: [s * 42.6, 0, 2] });
      for (const x of [17, 21, 25]) b.blob(0.75, P.hedge, { at: [s * x, 0.45, Z1 + 1.4], stretch: [1.2, 0.8, 1], ...Q });
    });

    b.collider(2 * E, Z1 - Z0, { at: [0, 0, (Z0 + Z1) / 2] });
    b.collider(12.4, 13.6, { at: [-32, 0, 6.4] });
    b.collider(14, 20, { at: [32, 0, 8.4] });
    b.collider(6.6, 6.6, { at: [0, 0, 11] });
    b.collider(24, 9, { at: [-22, 0, -19.4] });
    b.collider(12, 5.2, { at: [15.6, 0, -20] });
    b.sym((s) => b.collider(41.6, 0.7, { at: [s * 24.4, 0, 24] }));
    b.sym((s) => b.collider(0.7, 48, { at: [s * 45, 0, 0] }));
    b.collider(90, 0.6, { at: [0, 0, -24.2] });

    // ================= what the revision of 2009 changes
    if (!later) {
      for (let i = 0; i < 6; i++) person(b, -4.6 + i * 1.9, 5.6 + (i % 3) * 0.7, 1.15 + (i % 3) * 0.1, i % 2 ? P.norenIndigo : P.black);
    } else {
      // the lift shaft at the back, a ramp to the porch, parked cars, bicycles, a map board
      block(b, 1, 3.6, Z0 - 2.6, Z0, 0, CT + 1.4, trim, Q);
      sash(b, 1.6, CT - 2, P.steel, [2.3, 1.5, Z0 - 2.6], '-z', { cols: 1, rows: 6, pane: P.glassDark });
      b.extrude([[0, 0], [6, 0], [6, 0.35]], 1.5, P.concrete, { at: [-11, 0, CF + 1.4], ...Q });
      b.beam([-11, 0.95, CF + 2.1], [-5, 1.3, CF + 2.1], 0.05, 0.05, P.stainless, Q);
      for (const x of [-11, -8, -5]) b.box(0.05, 1.1, 0.05, P.stainless, { at: [x, 0, CF + 2.1], ...Q });
      const cols = [P.white, P.cladGrey, P.kawaraBlue];
      cols.forEach((c, i) => car(b, 'modern', c, [16 + i * 2.8, 0.1, 11.6], Math.PI));
      ground(b, 14, 24, 8.8, 14.6, P.tarmac, 0.12);
      for (let i = 0; i < 4; i++) bicycle(b, [-12 + i * 0.75, 0, Z1 + 2.4], Math.PI / 2, i % 2 ? P.cladRed : P.steel);
      b.box(1.8, 1.1, 0.08, P.cladBlue, { at: [5.2, 0.9, 21.8], ...Q });
      b.sym((s) => b.box(0.08, 2.0, 0.08, P.steel, { at: [5.2 + s * 0.85, 0, 21.74], ...Q }));
    }
  },
};

/** The stair behind the tall window: two flights to the upper floor, bronze animals racing up the rail. */
function stairHall(b: Builder, white: number, trim: number): void {
  // the hall stands in front of the closed wall as a shallow stage, framed as if the glass had been lifted out
  const z = Z1 + 0.02, zf = Z1 + 0.32;
  const w = SX1 - SX0;
  block(b, SX0 + 0.5, SX1 - 0.3, z, z + 0.04, PL + 0.1, RF - 0.4, tint(P.cream, 0.02), Q);
  void trim; void white; void w;
  const wood = P.lacquerBrown;
  const flight = (y: number, dir: 1 | -1) => {
    const x0 = dir > 0 ? SX0 + 0.9 : SX1 - 0.7, x1 = dir > 0 ? SX1 - 1.4 : SX0 + 1.5;
    for (let i = 0; i < 9; i++) {
      const k = (i + 0.5) / 9;
      b.box(Math.abs(x1 - x0) / 9 + 0.02, 0.2, 0.42, P.oak, { at: [x0 + (x1 - x0) * k, y + (1.95 * i) / 9, zf - 0.08], ...Q });
    }
    b.beam([x0, y + 1.0, zf + 0.08], [x1, y + 2.95, zf + 0.08], 0.16, 0.13, wood, Q);
    b.beam([x0, y + 0.3, zf + 0.08], [x1, y + 2.25, zf + 0.08], 0.1, 0.1, wood, Q);
    for (let i = 0; i <= 5; i++) b.box(0.07, 0.72, 0.07, wood, { at: [x0 + ((x1 - x0) * i) / 5, y + 0.3 + (1.95 * i) / 5, zf + 0.08], ...Q });
    return (k: number): [number, number] => [x0 + (x1 - x0) * k, y + 1.07 + 1.95 * k];
  };
  const y0 = PL + 0.15;
  const f1 = flight(y0, 1), f2 = flight(y0 + 1.95, -1);
  b.box(1.1, 0.2, 0.5, P.oak, { at: [SX1 - 0.9, y0 + 1.85, zf - 0.08], ...Q });
  b.box(1.1, 0.2, 0.5, P.oak, { at: [SX0 + 1.0, y0 + 3.8, zf - 0.08], ...Q });
  const gold = tint(P.bronze, 0.12);
  const tortoise = (x: number, y: number, r: number) => {
    b.dome(0.17, gold, { at: [x, y, zf + 0.08], squash: 0.8, segs: 6, ...Q });
    b.sphere(0.07, gold, { at: [x + r * 0.21, y + 0.07, zf + 0.08], segs: 5, ...Q });
  };
  const hare = (x: number, y: number, r: number) => {
    b.blob(0.15, gold, { at: [x, y + 0.13, zf + 0.08], stretch: [1.3, 0.85, 0.8], detail: 0, ...Q });
    b.sphere(0.09, gold, { at: [x + r * 0.2, y + 0.24, zf + 0.08], segs: 5, ...Q });
    b.box(0.05, 0.22, 0.07, gold, { at: [x + r * 0.17, y + 0.3, zf + 0.08], ...Q });
  };
  tortoise(...f1(0.08), 1);
  hare(...f1(0.3), 1);
  hare(...f1(0.85), 1);
  tortoise(...f1(0.62), 1);
  tortoise(...f2(0.92), -1);
  hare(...f2(0.35), -1);
  person(b, SX0 + 1.4, zf + 0.6, 1.2, P.norenIndigo, PL - 0.6);
}

/** The library: a separate block of two storeys, a tall bay to the forecourt side and a flat roof. */
function library(b: Builder, white: number, trim: number): void {
  const x0 = -38, x1 = -26, z0 = -0.2, z1 = 13, h = 7.4;
  block(b, x0 - 0.1, x1 + 0.1, z0, z1 + 0.1, 0, 0.5, P.concrete, Q);
  block(b, x0, x1, z0, z1, 0.5, h, white, Q);
  block(b, x0 - 0.14, x1 + 0.14, z0 - 0.1, z1 + 0.14, h, h + 0.6, white, Q);
  block(b, x0 - 0.24, x1 + 0.24, z0 - 0.1, z1 + 0.24, h + 0.6, h + 0.78, trim, Q);
  for (const x of spread(3, x0, x1)) {
    sash(b, 2.7, 5.0, steel, [x, 1.4, z1], '+z', { cols: 4, rows: 6, border: 0.08, bar: 0.05 });
    b.box(0.4, 6.6, 0.35, white, { at: [x + 2, 0.5, z1 + 0.1], ...Q });
  }
  for (const [x, f] of [[x1, '+x'], [x0, '-x']] as const) for (const z of [5.0, 9.4]) sash(b, 2.7, 4.4, steel, [x, 1.6, z], f, { cols: 4, rows: 5, bar: 0.05 });
  b.panel(1.6, 2.5, P.shutterGreen, { at: [x1, 0.45, 2.0], facing: '+x' });
  block(b, x1, x1 + 1.6, 0.6, 3.4, 3.1, 3.3, trim, Q);
  block(b, x1, x1 + 1.5, 0.8, 3.2, 0, 0.42, P.concrete, Q);
  // the link to the long range
  block(b, -34, -30.6, Z1, z0, 0, 3.4, white, Q);
  sash(b, 1.6, 1.6, steel, [-30.6, 1.3, -1.6], '+x', { cols: 3, rows: 2 });
  // the ridge light over the reading room
  b.gable(6, 5, 1.0, P.glassDark, { at: [-32, h + 0.6, 6.4], thick: 0.06, wall: trim, ...Q });
}

/** The auditorium: one high room, tall windows down the sides, a plain front with three doors. */
function auditorium(b: Builder, white: number, trim: number): void {
  const x0 = 25, x1 = 39, z0 = -1.4, z1 = 18, h = 8.2;
  block(b, x0 - 0.1, x1 + 0.1, z0, z1 + 0.1, 0, 0.5, P.concrete, Q);
  block(b, x0, x1, z0, z1, 0.5, h, white, Q);
  b.gable(x1 - x0 - 0.4, z1 - z0 - 0.4, 1.7, P.copperGreen, { at: [32, h, (z0 + z1) / 2], ridge: 'z', thick: 0.1, wall: white, ...Q });
  // a stepped front parapet hides the slope
  block(b, x0 - 0.14, x1 + 0.14, z1 - 0.3, z1 + 0.14, h, h + 1.1, white, Q);
  block(b, 28.4, 35.6, z1 - 0.3, z1 + 0.2, h + 1.1, h + 1.9, white, Q);
  block(b, x0 - 0.22, x1 + 0.22, z1 - 0.3, z1 + 0.24, h + 0.95, h + 1.12, trim, Q);
  b.sym((s) => block(b, 32 + s * 7 - 0.14, 32 + s * 7 + 0.14, z0, z1, h, h + 0.4, trim, Q));
  for (const x of [28.4, 32, 35.6]) {
    b.panel(1.9, 2.5, P.shutterGreen, { at: [x, 0.5, z1], depth: 0.07 });
    sash(b, 1.9, 3.4, steel, [x, 3.9, z1], '+z', { cols: 3, rows: 5, bar: 0.05 });
  }
  block(b, 26.6, 37.4, z1, z1 + 1.8, 3.15, 3.4, trim, Q);
  block(b, 26.6, 37.4, z1, z1 + 1.8, 0, 0.42, P.concrete, Q);
  for (const [x, f] of [[x1, '+x'], [x0, '-x']] as const) for (const z of spread(5, z0 + 1, z1 - 0.5)) sash(b, 1.8, 5.0, steel, [x, 2.0, z], f, { cols: 3, rows: 6, bar: 0.05 });
  block(b, 30.4, 33.8, Z1, z0, 0, 3.4, white, Q);
}
