import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, boxes, longGable, numeral, patch, slope, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * The dormitory of a spinning or silk mill (stands alone, 44 × 20): a two-storey range along the
 * back, one corridor deep behind a line of identical rooms; in front of it the yard, with the dining
 * hall and the bath-house at the left, and the matron's lodge beside the only gate. Opened up, the
 * right-hand rooms lose their roof and show the mats and the bedding.
 */

const X0 = -20.6;
const X1 = 20.6;
const ZF = -2.2; // front wall of the range
const ZB = -8.9; // back wall
const D = ZF - ZB;
const CZ = (ZF + ZB) / 2;
const FH = 2.95;
const BASE = 0.4;
const EAVE = BASE + 2 * FH;
const ROOMS = 9;
const RW = (X1 - X0) / ROOMS;
const CUTX = X0 + 6 * RW; // the last three rooms can be opened up
const RISE = 2.0;
const COR = 1.7; // the corridor along the back
const STRIKE = 1954;

function range(b: Builder): void {
  const board = tint(P.sugiBoard, -0.03);
  const dark = tint(P.sugiBoard, -0.13);
  const plaster = P.shikkuiAged;
  const open = b.cutaway;
  // ---- the body: solid to the floor of the upper storey, then solid to the cut and walled beyond it
  const upper = BASE + FH;
  b.box(X1 - X0 + 0.2, BASE, D + 0.2, P.ishigaki, { at: [0, 0, CZ] });
  b.box(X1 - X0, FH, D, plaster, { at: [0, BASE, CZ] });
  b.box(CUTX - X0, FH, D, plaster, { at: [(CUTX + X0) / 2, upper, CZ] });
  const cw = X1 - CUTX;
  const cx = (X1 + CUTX) / 2;
  if (!open) b.box(cw, FH, D, plaster, { at: [cx, upper, CZ] });
  else {
    // the opened rooms: walls to sill height at the front and end, full height behind and between
    b.box(cw, 0.75, 0.12, plaster, { at: [cx, upper, ZF - 0.06] });
    b.box(0.12, 0.75, D, plaster, { at: [X1 - 0.06, upper, CZ] });
    b.box(cw, FH, 0.12, plaster, { at: [cx, upper, ZB + 0.06] });
    b.box(cw - 0.12, 0.06, D - COR - 0.12, P.tatami, { at: [cx, upper, ZF - (D - COR) / 2 - 0.05], jitter: false });
    b.box(cw - 0.12, 0.05, COR - 0.1, P.hinokiAged, { at: [cx, upper, ZB + COR / 2], jitter: false });
    b.box(cw, 1.2, 0.08, P.hinokiAged, { at: [cx, upper, ZB + COR] });
    const seams: BoxSpec[] = [];
    const quilts: BoxSpec[][] = [[], []];
    for (let r = 6; r < ROOMS; r++) {
      const x = X0 + (r + 0.5) * RW;
      if (r > 6) b.box(0.08, 1.2, D - COR, plaster, { at: [x - RW / 2, upper, ZF - (D - COR) / 2] });
      for (const dz of [1.65, 3.3]) seams.push([x, upper + 0.055, ZF - 0.12 - dz, RW - 0.2, 0.015, 0.05]);
      for (const dx of [-1.35, -0.45, 0.45, 1.35]) seams.push([x + dx, upper + 0.055, ZF - 2.5, 0.05, 0.015, D - COR - 0.2]);
      // two rows of bedding, head to the walls, barely a mat to each girl
      for (let i = 0; i < 5; i++) for (const row of [0, 1]) quilts[(i + row) % 2].push([x - 1.7 + i * 0.85, upper + 0.06, ZF - 1.3 - row * 2.35, 0.7, 0.16, 1.7]);
    }
    boxes(b, seams, P.norenIndigo);
    b.loose(() => { boxes(b, quilts[0], mix(P.norenIndigo, P.white, 0.25)); });
    b.loose(() => { boxes(b, quilts[1], P.pinkWash); });
  }
  // boarding below the sills, a boarded band at the floor
  b.box(X1 - X0 + 0.08, 0.95, D + 0.08, board, { at: [0, BASE, CZ] });
  boxes(b, [[0, upper - 0.1, ZF + 0.02, X1 - X0 + 0.1, 0.2, 0.08], [0, upper - 0.1, ZB - 0.02, X1 - X0 + 0.1, 0.2, 0.08], [X0 - 0.02, upper - 0.1, CZ, 0.08, 0.2, D + 0.1], [X1 + 0.02, upper - 0.1, CZ, 0.08, 0.2, D + 0.1]], dark);
  // posts at the party walls
  const posts: BoxSpec[] = [];
  for (let i = 0; i <= ROOMS; i++) {
    const h = open && i > 6 ? EAVE - 2.2 - BASE : EAVE - BASE;
    posts.push([X0 + i * RW, BASE, ZF, 0.14, h, 0.14], [X0 + i * RW, BASE, ZB, 0.14, EAVE - BASE, 0.14]);
  }
  boxes(b, posts, dark);

  // ---- windows: a pair of sashes to every room above and below; the corridor glazed behind
  const lo: Rect[] = [], hi: Rect[] = [], back: Rect[] = [];
  for (let r = 0; r < ROOMS; r++) {
    const x = X0 + (r + 0.5) * RW;
    for (const dx of [-1.05, 1.05]) {
      if (r !== 4) lo.push([x + dx, BASE + 1.0, 1.55, 1.45]);
      if (!(open && r > 5)) hi.push([x + dx, upper + 0.8, 1.55, 1.55]);
    }
    for (const y of [BASE + 1.05, upper + 0.95]) back.push([-x, y, 2.6, 1.15]);
  }
  const win = { frame: P.giyofuWhite, glass: P.windowDark, bars: [2, 2] as [number, number], border: 0.08 };
  windows(b, [0, 0, ZF], '+z', [...lo, ...hi], win);
  windows(b, [0, 0, ZB], '-z', back, { ...win, bars: [3, 1] });
  for (const s of [1, -1] as const) if (!(open && s > 0)) windows(b, [s > 0 ? X1 : X0, 0, CZ], s > 0 ? '+x' : '-x', [[0, upper + 0.8, 1.4, 1.5]], win);
  // the middle door under a small roof, and a stair window
  const dx = 0;
  b.panel(1.9, 2.1, dark, { at: [dx, BASE, ZF], facing: '+z', depth: 0.05 });
  windows(b, [0, 0, ZF + 0.05], '+z', [[-0.47, BASE + 0.1, 0.86, 1.9], [0.47, BASE + 0.1, 0.86, 1.9]], { frame: P.giyofuWhite, bars: [1, 3] });
  slope(b, dx - 1.7, dx + 1.7, ZF, 3.05, ZF + 1.4, 2.7, P.ibushiTile, { lines: 0.42, lineColor: P.ibushiTileOld });
  boxes(b, [[dx - 1.45, 0, ZF + 1.2, 0.14, 2.75, 0.14], [dx + 1.45, 0, ZF + 1.2, 0.14, 2.75, 0.14]], dark);
  b.box(2.4, 0.2, 1.0, P.ishigaki, { at: [dx, 0, ZF + 0.6] });
  // a bare bulb over the door, and one at the gate
  b.sphere(0.11, P.windowLit, { at: [dx, 2.55, ZF + 0.75], segs: 6, jitter: false });
  b.light([dx, 0, ZF + 1], 4);

  // bars across the ground-floor windows, a cap on one is a cap on all
  const bars: BoxSpec[] = [];
  for (const [x, y, w, h] of lo) for (let i = 0; i < 6; i++) bars.push([x - w / 2 + 0.14 + (i * (w - 0.28)) / 5, y - 0.02, ZF + 0.13, 0.045, h + 0.04, 0.045]);

  // ---- the roof, in two lengths so that one can be lifted off
  const roof = { overhang: 0.7, thick: 0.13, lines: 0.62, lineColor: P.ibushiTileOld, ridge: P.ibushiTileOld };
  longGable(b, X0, CUTX, CZ, D, EAVE, RISE, P.ibushiTile, { ...roof, verge: [0.45, 0], walls: [plaster, plaster] });
  for (const x of [-15.2, -6.0]) {
    // louvred vents on the ridge
    b.box(1.5, 0.55, 0.9, dark, { at: [x, EAVE + RISE - 0.1, CZ] });
    b.gable(1.6, 1.0, 0.35, P.ibushiTile, { at: [x, EAVE + RISE + 0.45, CZ], overhang: 0.2, thick: 0.08 });
  }
  if (!open) {
    longGable(b, CUTX, X1, CZ, D, EAVE, RISE, P.ibushiTile, { ...roof, verge: [0, 0.45], walls: [null, plaster] });
    b.box(1.5, 0.55, 0.9, dark, { at: [12.5, EAVE + RISE - 0.1, CZ] });
    b.gable(1.6, 1.0, 0.35, P.ibushiTile, { at: [12.5, EAVE + RISE + 0.45, CZ], overhang: 0.2, thick: 0.08 });
  }
  if (!b.since(STRIKE)) boxes(b, bars, P.iron);
}

export const millDormitory: BuildingDef = {
  id: 'mill-dormitory',
  name: 'Mill girls’ dormitory',
  style: 'Meiji industrial, carpenter-built',
  date: 'c. 1895',
  summary:
    'The spinning mills and silk filatures were worked mostly by girls and young women from farm villages, many of them under twenty. A recruiter advanced money to the father against the daughter’s wages, and she lived behind the mill in a company dormitory until the contract, in the spinning mills commonly of about three years, was worked off. ' +
    'The building is carpenters’ work with Western sash windows: identical rooms of ten or more mats off one corridor, with about one mat for each sleeper, and in many cotton mills a day shift and a night shift using the same bedding in turn. ' +
    'Leave to go out was rationed and many ran away. Tuberculosis spread in the mills and crowded rooms and went home to the villages with those who were sent back ill. Night work for women was allowed in textile mills until a ban under the revised Factory Act took effect on 1 July 1929.',
  materials: ['timber frame', 'weatherboards and lime plaster', 'grey pantiles', 'glazed sash windows', 'board fence'],
  lookFor: [
    { label: 'Identical rooms', note: 'A row of rooms all alike, each behind the same pair of windows. They were counted in mats: about one mat, 1.7 m², for each girl.', at: [-11.4, 4.9, -2.0] },
    { label: 'Fence and single gate', note: 'High boards on three sides, the range itself on the fourth, and one gate, with a pass needed to go out. Owners said that it protected the girls; it also kept them from leaving before their advance was repaid.', at: [-6.0, 2.4, 9.3] },
    { label: 'Matron’s lodge', note: 'The window beside the gate watched everyone who came or went, and letters and parcels passed through this office.', at: [12.75, 1.9, 7.6] },
    { label: 'Dining hall and bath-house', note: 'Rice, barley, soup and pickles eaten in shifts, and a bath heated by coal: the company supplied both and set the hours.', at: [-14.3, 2.6, 6.1] },
    { label: 'Ridge vents', note: 'Louvred boxes on the ridge drew damp air out of rooms that were slept in by day and by night.', at: [-6.0, EAVE + RISE + 0.9, CZ] },
  ],
  modelledOn: 'The general type of about 1890 to 1920, from photographs and the government survey Shokko jijo (1903). The events of 1954 are those at Omi Kenshi, whose works at Hikone was one of those on strike',
  revisions: [
    {
      year: STRIKE,
      note: 'On 2 June 1954 a new union at the silk-spinning company Omi Kenshi put 22 demands, among them an end to the opening of letters, the searching of belongings and compulsory Buddhist worship, and freedom to go out and to marry. The strike lasted until 16 September, 105 days by the usual count, and largely succeeded. Here the fence and the window bars come down.',
    },
  ],
  build(b) {
    const board = tint(P.sugiBoard, -0.03);
    const dark = tint(P.sugiBoard, -0.13);
    patch(b, -21.9, 21.9, -9.9, 9.8, mix(P.earth, P.gravel, 0.5), 0.02);
    patch(b, 9.2, 11.4, -2.0, 9.8, P.gravel, 0.035);

    // ---- the dining hall, gable to the yard, with the kitchen's smoke vent; the bath-house in front of it
    const hall = (x: number, z: number, w: number, d: number, h: number, rise: number) => {
      b.box(w, h, d, P.shikkuiAged, { at: [x, 0, z] });
      b.box(w + 0.08, 1.0, d + 0.08, board, { at: [x, 0, z] });
      longGable(b, x - w / 2, x + w / 2, z, d, h, rise, P.ibushiTile, { overhang: 0.55, lines: 0.62, lineColor: P.ibushiTileOld, ridge: P.ibushiTileOld, walls: [P.shikkuiAged, P.shikkuiAged], verge: [0.35, 0.35] });
    };
    hall(-14.4, 3.3, 12.4, 5.0, 3.0, 1.5);
    const wins: Rect[] = [-4.6, -2.5, -0.4, 1.7].map((u) => [-14.4 + u, 1.1, 1.6, 1.4]);
    windows(b, [0, 0, 5.8], '+z', wins, { frame: P.giyofuWhite, bars: [2, 2] });
    windows(b, [0, 0, 0.8], '-z', wins.map(([u, y, w, h]) => [-u, y, w, h]), { frame: P.giyofuWhite, bars: [2, 2] });
    b.panel(1.6, 2.05, dark, { at: [-8.2, 0.05, 3.3], facing: '+x' });
    b.box(1.2, 0.7, 0.9, dark, { at: [-17.5, 4.35, 3.3] });
    b.gable(1.3, 1.0, 0.3, P.ibushiTile, { at: [-17.5, 5.05, 3.3], overhang: 0.15, thick: 0.08 });
    // the boiler behind the bath: a square brick stack
    b.box(4.6, 2.5, 3.1, P.brickRed, { at: [-3.6, 0, 3.9] });
    slope(b, -6.1, -1.1, 2.1, 3.25, 5.75, 2.45, P.ibushiTile, { lines: 0.62, lineColor: P.ibushiTileOld });
    b.box(4.6, 0.65, 0.1, P.brickRed, { at: [-3.6, 2.5, 2.4] });
    windows(b, [0, 0, 5.45], '+z', [[-4.8, 1.55, 0.9, 0.6], [-2.4, 1.55, 0.9, 0.6]], { frame: P.giyofuWhite, bars: [2, 1] });
    b.panel(0.8, 1.9, dark, { at: [-3.6, 0.05, 5.45], facing: '+z' });
    b.chimney(0.75, 7.5, 0.75, P.brickRed, { at: [-6.6, 0, 2.9] });

    range(b);

    // ---- the yard: washing troughs, lines of cotton clothes, a few trees
    b.box(4.2, 0.75, 0.7, P.ishigaki, { at: [5.0, 0, 0.6] });
    boxes(b, [-1.4, 0, 1.4].map((u): BoxSpec => [5.0 + u, 0.75, 0.6, 0.05, 0.45, 0.05]), P.iron);
    for (const z of [3.0, 5.2, 7.2]) {
      washing(b, [1.2, 2.1, z], [7.6, 2.1, z], 8, [P.white, P.shikkuiAged, P.norenIndigo, P.white]);
      boxes(b, [[1.2, 0, z, 0.1, 2.15, 0.1], [7.6, 0, z, 0.1, 2.15, 0.1]], P.oakSilver);
    }
    b.tree(5.2, { at: [18.6, 0, 1.6] });
    b.tree(4.4, { at: [-20.0, 0, 7.9] });

    // ---- the matron's lodge by the gate
    b.box(4.6, 2.7, 3.4, P.shikkuiAged, { at: [15.2, 0, 7.0] });
    b.box(4.68, 0.95, 3.48, board, { at: [15.2, 0, 7.0] });
    b.hip(4.6, 3.4, 1.35, P.ibushiTile, { at: [15.2, 2.7, 7.0], overhang: 0.5 });
    windows(b, [0, 0, 8.7], '+z', [[13.9, 1.05, 1.2, 1.2], [16.2, 1.05, 1.6, 1.2]], { frame: P.giyofuWhite, bars: [2, 2] });
    windows(b, [12.9, 0, 0], '-x', [[7.6, 1.05, 1.3, 1.2]], { frame: P.giyofuWhite, bars: [2, 2] });
    b.panel(0.9, 1.95, dark, { at: [12.9, 0.05, 6.1], facing: '-x' });
    // gate posts of brick, with a lamp
    for (const x of [8.9, 11.7]) {
      b.box(0.55, 2.5, 0.55, P.brickRed, { at: [x, 0, 9.35] });
      b.box(0.7, 0.14, 0.7, P.ishigaki, { at: [x, 2.5, 9.35] });
    }
    b.sphere(0.17, P.windowLit, { at: [11.7, 2.85, 9.35], segs: 6, jitter: false });
    b.light([11.3, 0, 9.3], 4.5);
    numeral(b, 2, 0.8, P.shikkuiAged, [X0, EAVE - 0.35, CZ - 0.0], '-x', 0.05);

    // ---- the fence, until the strike; after it the open yard with bicycles by the hall
    if (!b.since(STRIKE)) {
      const H = 2.4;
      const f: BoxSpec[] = [
        [(8.6 - 21.7) / 2, 0, 9.35, 30.3, H, 0.07], [16.8, 0, 9.35, 9.7, H, 0.07],
        [-21.7, 0, -0.2, 0.07, H, 19.1], [21.7, 0, -0.2, 0.07, H, 19.1],
      ];
      boxes(b, f, dark);
      const p: BoxSpec[] = [];
      for (let x = -21.5; x < 8.5; x += 2.5) p.push([x, 0, 9.42, 0.14, H + 0.12, 0.14]);
      for (let x = 12.8; x < 21.8; x += 2.2) p.push([x, 0, 9.42, 0.14, H + 0.12, 0.14]);
      for (let z = -9.5; z < 9.4; z += 2.7) p.push([-21.75, 0, z, 0.14, H + 0.12, 0.14], [21.75, 0, z, 0.14, H + 0.12, 0.14]);
      boxes(b, p, board);
      boxes(b, [[9.6, 0.1, 9.35, 1.3, 2.0, 0.08], [11.0, 0.1, 9.35, 1.3, 2.0, 0.08]], dark);
    } else {
      for (let i = 0; i < 4; i++) bicycle(b, [-7.0 + i * 0.8, 0, 7.4], Math.PI / 2, i % 2 ? P.doorGreen : P.black);
      b.box(3.4, 0.12, 0.45, P.hinokiAged, { at: [-14.5, 0.42, 7.2] });
      boxes(b, [[-15.8, 0, 7.2, 0.12, 0.42, 0.4], [-13.2, 0, 7.2, 0.12, 0.42, 0.4]], P.ishigaki);
    }
    b.collider(X1 - X0, D, { at: [0, 0, CZ] });
    b.collider(12.4, 5, { at: [-14.4, 0, 3.3] });
    b.collider(5.4, 3.4, { at: [-4.0, 0, 3.9] });
    b.collider(4.6, 3.4, { at: [15.2, 0, 7.0] });
  },
};
