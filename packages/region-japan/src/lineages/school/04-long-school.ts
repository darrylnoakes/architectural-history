import { P, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, block, blossomTree, flagpole, ground, ironBars, parallelBars, person, railFence, sash } from './shared';

/*
 * The standard timber primary school (stands alone, 72 × 48 m; the gate and playground at +Z, taken as
 * south). Two ranges 62 m long and one classroom deep, one behind the other, joined by covered ways;
 * classrooms behind tall sash windows on the front, a corridor along the back. Three revisions: the
 * portrait shrine and the statue in 1928, the shrine gone in 1946, the back range gone in 1965.
 */
const L = 31; // half the length
const PL = 0.55; // underfloor height
const EV = 4.15; // wall top
const A0 = -8.6, A1 = 0.4; // the front range, back and front walls
const B0 = -22.6, B1 = -13.8; // the back range
const Q = { jitter: false } as const;

export const longSchool: BuildingDef = {
  id: 'long-school',
  name: 'Long timber school',
  style: 'Meiji and Taisho, standard timber school',
  date: '1908',
  summary:
    'Compulsory schooling was lengthened from four years to six by an ordinance of 1907, in force from April 1908, and by then nearly every child went. Towns needed many classrooms quickly, and the ministry’s guidance gave them a pattern: rooms for sixty or seventy children in a row, tall windows on the south so that light fell from the left, and a corridor along the north. ' +
    'Local carpenters built it in timber with weatherboards and a tiled roof, all over the country, and only the length changed. ' +
    'It is Western in its glass, desks and boards, and Japanese in its frame and in the shoes left at the door. The typhoon of September 1934 blew down many such schools in western Japan with the children inside, and larger towns turned to concrete.',
  materials: ['cedar frame and weatherboards', 'window glass in timber sashes', 'grey pantiles', 'brick gate piers'],
  modelledOn: 'The type, as it stood in every town and large village of Shiga until the 1960s and 1970s; proportions follow the usual classroom of about 7 by 9 m with a corridor of about 1.8 m.',
  lookFor: [
    { label: 'Long range, one room deep', note: 'Six classrooms and a middle hall in a line. A room lit from one long side cannot be deep, so a school grows by getting longer.', at: [-22, 5.6, A1 - 1.5] },
    { label: 'South windows', note: 'Tall sliding sashes from desk height to the eaves, placed so that daylight came over the left shoulder of a child writing with the right hand.', at: [-13.4, 2.6, A1 + 0.1] },
    { label: 'Corridor on the north side', note: 'A glazed passage with a board floor, polished daily by the pupils with rice bran and rags.', at: [16, 2.6, A0 - 0.1] },
    { label: 'Central porch', note: 'The gabled entrance was for teachers and guests; children went in by the shoe racks at the ends.', at: [0, 4.6, A1 + 3.6] },
    { label: 'Exercise bars', note: 'Drill and gymnastics in military style were part of the timetable, and the hard earth yard was as important as the building.', at: [24.2, 1.6, 12.0] },
  ],
  revisions: [
    { year: 1928, note: 'A small fireproof shrine (hoanden) has been built by the gate to hold the portraits of the emperor and empress and a copy of the Imperial Rescript on Education, which had been kept in the school. Pupils bowed to it as they passed. Such shrines spread in the 1920s and 1930s, as did the stone figure of Ninomiya Sontoku, the boy who reads as he carries firewood.' },
    { year: 1946, note: 'The portrait shrine has been taken down, as the occupation required and the ministry ordered in the summer of 1946. The figure of the reading boy was allowed to stay.' },
    { year: 1965, note: 'The back range had rotted along its north side and has been pulled down for bicycle sheds and garden beds. The front range is propped until the town can pay for a concrete school.' },
  ],
  build(b) {
    // ---- the ground: a hard earth yard, a drive, planting along the front
    ground(b, -35.6, 35.6, -23.8, 23.6, tint(P.earth, 0.13), 0.04);
    ground(b, -30, 30, 3.6, 19.4, tint(P.sand, -0.05), 0.07);
    b.sym((s) => ground(b, s > 0 ? 4 : -30, s > 0 ? 30 : -4, A1 + 0.7, A1 + 2.4, P.leafDark, 0.1));
    b.sym((s) => { for (const x of [7.5, 13, 18.5, 24]) b.blob(0.62, tint(P.hedge, b.range(-0.03, 0.03)), { at: [s * x, 0.4, A1 + 1.5], stretch: [1.3, 0.8, 1] }); });

    range(b, A0, A1, true);

    // ---- the porch: a gabled projection on four posts, a round clock in its gable
    block(b, -2.6, 2.6, A1, A1 + 3.4, 0, 0.3, P.jinshanGranite, Q);
    for (const x of [-2.3, 2.3]) for (const z of [A1 + 0.3, A1 + 3.0]) {
      b.box(0.26, 3.4, 0.26, P.white, { at: [x, 0.3, z], ...Q });
      b.box(0.42, 0.3, 0.42, P.jinshanGranite, { at: [x, 0.3, z], ...Q });
    }
    b.box(5.0, 0.32, 3.2, P.white, { at: [0, 3.55, A1 + 1.65], ...Q });
    b.gable(5.0, 4.6, 1.75, P.ibushiTile, { at: [0, 3.85, A1 + 1.0], ridge: 'z', overhang: 0.45, thick: 0.14, wall: P.sugiBoard });
    b.panel(0.95, 0, P.white, { at: [0, 4.05, A1 + 3.3], shape: 'circle', depth: 0.08 });
    b.panel(0.06, 0.34, P.black, { at: [0, 4.5, A1 + 3.38], depth: 0.02 });
    b.panel(0.26, 0.06, P.black, { at: [0.12, 4.5, A1 + 3.38], depth: 0.02 });
    b.panel(2.6, 2.5, P.oakDark, { at: [0, 0.3, A1], depth: 0.1 });
    b.sym((s) => sash(b, 1.1, 1.5, P.white, [s * 0.62, 1.1, A1 + 0.1], '+z', { cols: 2, rows: 3 }));

    // ---- the gate, the fence, cherry trees, flagpole and the platform for morning assembly
    b.sym((s) => {
      b.box(0.75, 2.4, 0.75, P.brickRed, { at: [s * 2.6, 0, 23] });
      b.box(0.95, 0.18, 0.95, P.jinshanGranite, { at: [s * 2.6, 2.4, 23] });
      b.sphere(0.2, P.windowLit, { at: [s * 2.6, 2.78, 23], segs: 6, ...Q });
      b.light([s * 2.6, 0, 23], 4, 0xffd9a0);
      b.box(0.1, 1.5, 2.4, P.sugiBoard, { at: [s * 2.2, 0.1, 21.6] });
      railFence(b, [s * 3.1, 23], [s * 35.3, 23], 1.35, P.sugiBoard, { step: 2, rails: [0.45, 0.94], t: 0.11 });
      railFence(b, [s * 35.3, 23], [s * 35.3, -23.4], 1.35, P.sugiBoard, { step: 4, rails: [0.45, 0.94], t: 0.11 });
      for (const [x, z] of [[6.4, 20.9], [13.6, 21.1], [21.4, 20.8]]) blossomTree(b, b.range(5.2, 6.2), [s * x, 0, z]);
    });
    railFence(b, [-35.3, -23.4], [35.3, -23.4], 1.35, P.sugiBoard, { step: 4, rails: [0.45, 0.94], t: 0.11 });
    b.box(1.7, 0.9, 1.4, P.sugiBoard, { at: [8.2, 0, 5.2] });
    b.stairs(0.9, 0.9, 0.9, 3, P.sugiBoard, { at: [8.2, 0, 4.1], rotY: Math.PI });
    flagpole(b, [11.4, 0, 4.4], 9.5, P.hinokiAged, { base: P.jinshanGranite });

    // ---- the exercise ground: bars, parallel bars, a swinging log
    ironBars(b, [21.2, 0, 12.0], P.oakDark, { n: 4, w: 1.7 });
    parallelBars(b, [24.6, 0, 8.2], P.oakDark);
    b.sym((s) => {
      b.box(0.2, 2.9, 0.2, P.oakDark, { at: [-24 + s * 2.6, 0, 11.4] });
      b.beam([-24 + s * 2.6, 2.7, 11.4], [-24 + s * 1.7, 0.6, 11.4], 0.04, 0.04, P.iron, Q);
    });
    b.box(5.6, 0.2, 0.2, P.oakDark, { at: [-24, 2.8, 11.4] });
    b.log(0.17, 4.6, P.cedar, { at: [-24, 0.45, 11.4], segs: 7 });
    // a class at drill
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) person(b, -9.5 + i * 1.5, 11 + j * 1.7, 1.2 + ((i * 2 + j) % 3) * 0.05, (i + j) % 2 ? P.norenIndigo : P.cladGrey);
    person(b, -6.5, 7.8, 1.68, P.black);

    b.collider(2 * L, A1 - A0, { at: [0, 0, (A0 + A1) / 2] });
    b.sym((s) => b.collider(32.4, 0.3, { at: [s * 19.1, 0, 23] }));
    b.sym((s) => b.collider(0.3, 46.4, { at: [s * 35.3, 0, -0.2] }));
    b.collider(70.6, 0.3, { at: [0, 0, -23.4] });

    // ================= what the revisions change
    if (b.since(1928) && !b.since(1946)) portraitShrine(b, 15.8, 16.4);
    if (b.since(1928)) readingBoy(b, -4.6, A1 + 4.4);
    if (!b.since(1965)) {
      range(b, B0, B1, false);
      // covered ways between the ranges, open-sided
      for (const x of [-24, 24]) {
        b.box(1.9, 0.14, A0 - B1, P.sugiBoard, { at: [x, PL - 0.2, (A0 + B1) / 2], ...Q });
        for (const z of spread(2, B1, A0)) b.sym((s) => b.box(0.12, 2.8, 0.12, P.sugiBoard, { at: [x + s * 0.85, 0, z], ...Q }));
        b.gable(2.0, A0 - B1, 0.5, P.ibushiTile, { at: [x, 2.8, (A0 + B1) / 2], ridge: 'z', overhang: 0.25, thick: 0.1, ...Q });
      }
      b.collider(2 * L, B1 - B0, { at: [0, 0, (B0 + B1) / 2] });
    } else {
      // garden beds, a sheet-metal bicycle shed, props against the leaning corridor wall
      for (let i = 0; i < 6; i++) {
        const x = -27 + i * 5;
        b.box(3.8, 0.2, 5.4, P.soil, { at: [x, 0, -17.6], ...Q });
        b.lasting(() => { for (const dz of [-1.7, 0, 1.7]) b.box(3.4, 0.35, 0.5, i % 2 ? P.leaf : P.paddyGreen, { at: [x, 0.15, -17.6 + dz], ...Q }); });
      }
      for (const x of spread(6, 6, 32)) b.box(0.1, 2.2, 0.1, P.steel, { at: [x, 0, -20.6], ...Q });
      b.box(26.4, 0.08, 2.6, P.totanRust, { at: [19, 2.2, -20.2], rot: [0.12, 0, 0], ...Q });
      for (let i = 0; i < 9; i++) bicycle(b, [7.5 + i * 2.6, 0, -20], Math.PI / 2 + 0.1, i % 3 ? P.black : P.cladBlue);
      for (const x of [-25, -16, -7, 7, 16, 25]) b.beam([x, 0, A0 - 1.9], [x, 3.3, A0 - 0.05], 0.16, 0.16, P.oakDark, Q);
      b.box(9.2, 2.6, 0.06, P.totanRust, { at: [-20.5, 0.7, A0 - 0.12], ...Q });
      b.box(14, 0.05, 3.2, P.totanRust, { at: [19, 6.0, A0 + 1.7], rot: [0.62, 0, 0], ...Q });
    }
  },
};

/** A range of six classrooms and a middle hall, 62 m long: weatherboards, sashes south, corridor windows north. */
function range(b: Builder, z0: number, z1: number, front: boolean): void {
  const d = z1 - z0, cz = (z0 + z1) / 2;
  const board = P.sugiBoard;
  const W = 2 * L;
  b.box(W + 0.2, PL, d + 0.2, P.ishigaki, { at: [0, 0, cz], ...Q });
  b.box(W, EV - PL, d, board, { at: [0, PL, cz], ...Q });
  // white plaster above the windows, and the shadow lines of the weatherboards below
  b.box(W + 0.05, 0.42, d + 0.05, P.shikkuiAged, { at: [0, EV - 0.42, cz], ...Q });
  for (let i = 0; i < 4; i++) b.box(W + 0.07, 0.045, d + 0.07, tint(board, -0.1), { at: [0, PL + 0.18 + i * 0.22, cz], ...Q });
  // six classrooms, each with a run of tall sashes; the hall in the middle
  const bay = (L - 4) / 3;
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    const x = s * (4 + bay * (i + 0.5));
    for (const k of [-1, 0, 1]) sash(b, 2.72, 2.35, P.white, [x + k * 2.86, 1.32, z1], '+z', { cols: 4, rows: 4, border: 0.08, bar: 0.05 });
    for (const k of [-1, 1]) sash(b, 3.5, 1.65, P.white, [x + k * 2.15, 1.75, z0], '-z', { cols: 4, rows: 2, border: 0.08, bar: 0.05 });
    b.box(0.2, EV - PL - 0.4, 0.1, tint(board, -0.06), { at: [s * (4 + bay * i), PL, z1 + 0.05], ...Q });
  }
  if (!front) b.sym((s) => sash(b, 1.9, 2.35, P.white, [s * 1.6, 1.32, z1], '+z', { cols: 3, rows: 4 }));
  sash(b, 3.6, 1.65, P.white, [0, 1.75, z0], '-z', { cols: 4, rows: 2 });
  // the ends: the children's doors and a window
  for (const f of ['+x', '-x'] as const) {
    const x = f === '+x' ? L : -L;
    b.panel(1.7, 2.3, P.oakDark, { at: [x, PL, z0 + 1.2], facing: f });
    b.panel(1.4, 0.9, P.windowDark, { at: [x, PL + 1.2, z0 + 1.2], facing: f, depth: 0.08 });
    for (const z of [cz + 0.4, cz + 2.7]) sash(b, 1.5, 1.9, P.white, [x, 1.5, z], f, { cols: 2, rows: 4 });
    b.box(1.6, 0.3, 2.2, P.jinshanGranite, { at: [x + (f === '+x' ? 0.9 : -0.9), 0, z0 + 1.2], ...Q });
    b.shed(1.5, 2.6, 0.45, P.ibushiTile, { at: [x + (f === '+x' ? 0.8 : -0.8), 3.0, z0 + 1.3], high: f === '+x' ? '-x' : '+x', ...Q });
  }
  b.curvedRoof(W, d, 3.0, P.ibushiTile, { at: [0, EV, cz], form: 'hip', overhang: 0.85, drop: 0.25, sag: 0.05, upturn: 0, segs: 2, ridgeH: 0.32, ridgeW: 0.28, ridgeEnds: 'oni', ridgeColor: P.ibushiTileOld });
  // ventilators on the ridge
  b.sym((s) => {
    b.box(1.5, 0.75, 1.0, board, { at: [s * 15, EV + 2.75, cz], ...Q });
    b.gable(1.5, 1.0, 0.4, P.ibushiTileOld, { at: [s * 15, EV + 3.5, cz], overhang: 0.2, thick: 0.08, ...Q });
  });
}

/** The hoanden: a windowless concrete strongbox in the shape of a small shrine, railed, up steps, facing the yard. */
function portraitShrine(b: Builder, x: number, z: number): void {
  b.group({ at: [x, 0, z], rotY: Math.PI }, () => {
    b.box(5.2, 0.3, 4.6, P.jinshanGranite, Q);
    b.box(3.4, 0.6, 3.0, P.jinshanGranite, { at: [0, 0.3, -0.2], ...Q });
    b.stairs(1.4, 0.6, 0.9, 3, P.jinshanGranite, { at: [0, 0.3, 1.75] });
    b.box(1.9, 2.0, 1.7, P.concreteWhite, { at: [0, 0.9, -0.2], ...Q });
    b.sym((s) => b.box(0.2, 2.0, 0.2, P.concreteWhite, { at: [s * 0.9, 0.9, 0.85], ...Q }));
    b.panel(0.95, 1.4, P.bronze, { at: [0, 1.05, 0.65], depth: 0.06 });
    b.gable(2.3, 2.5, 0.95, P.copperGreen, { at: [0, 2.9, 0], overhang: 0.35, thick: 0.12, wall: P.concreteWhite, ...Q });
    b.box(2.7, 0.16, 0.2, P.copperGreen, { at: [0, 3.95, 0], ...Q });
    for (const [p, r] of [[[-2.45, 2.1], [-0.9, 2.1]], [[0.9, 2.1], [2.45, 2.1]], [[-2.45, 2.1], [-2.45, -2.1]], [[2.45, 2.1], [2.45, -2.1]], [[-2.45, -2.1], [2.45, -2.1]]] as [[number, number], [number, number]][])
      b.group({ at: [0, 0.3, 0] }, () => railFence(b, p, r, 0.8, P.jinshanGranite, { step: 1.2, rails: [0.5, 0.92], t: 0.14 }));
  });
}

/** Ninomiya Sontoku as a boy, in stone: walking, reading, a bundle of firewood on his back. */
function readingBoy(b: Builder, x: number, z: number): void {
  return b.lasting(() => {
    const st = P.ishigaki;
    b.box(1.2, 0.35, 1.2, st, { at: [x, 0, z], ...Q });
    b.box(0.85, 1.0, 0.85, P.jinshanGranite, { at: [x, 0.35, z], ...Q });
    b.cyl(0.26, 0.85, st, { at: [x, 1.35, z], rTop: 0.18, segs: 6, ...Q });
    b.sphere(0.15, st, { at: [x, 2.33, z + 0.03], segs: 6, ...Q });
    b.box(0.3, 0.05, 0.22, st, { at: [x, 1.95, z + 0.3], rot: [0.5, 0, 0], ...Q });
    b.box(0.6, 0.62, 0.3, tint(st, -0.1), { at: [x, 1.65, z - 0.3], ...Q });
  });
}
