import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { hedge, patch, slope, vegetables, wallRects, windows, boxes } from './shared';

/*
 * Two foot soldiers' plots (each 10 × 17.4 m) side by side on a lane, with a guard post at the
 * corner of the side lane. Each house stands gable-end to the lane, with an earth-floored strip under
 * a pent roof against the street and the garden passage along its right side.
 */

const W = 6.4; // the house, across
const X0 = 0.3; // its left wall in plot coordinates (0 to 10)
const Z1 = 6.9; // the main gable wall
const Z0 = -1.3; // the back wall
const FRONT = 8.3; // face of the earth-floored strip, on the lane
const EAVE = 2.9;
const TILED = 1800;
const SHEET = 1965;
const SHEETING = mix(P.totanRust, P.sidingGrey, 0.4);

function house(b: Builder, post: boolean): void {
  const cx = X0 + W / 2;
  const cz = (Z0 + Z1) / 2;
  const D = Z1 - Z0;
  const X1 = X0 + W;
  const timber = P.sugiBoard;
  const dark = tint(P.sugiBoard, -0.1);
  const wall = P.shikkuiAged;

  // ---- the body: plaster above, boards below, a few posts
  b.box(W, EAVE, D, wall, { at: [cx, 0, cz] });
  b.box(W + 0.1, 1.15, D + 0.1, dark, { at: [cx, 0.1, cz] });
  // the earth-floored strip against the lane, under its pent roof
  b.box(W, 2.05, FRONT - Z1, wall, { at: [cx, 0, (Z1 + FRONT) / 2] });
  b.box(W + 0.08, 1.15, FRONT - Z1 + 0.04, dark, { at: [cx, 0.08, (Z1 + FRONT) / 2 + 0.02] });
  boxes(b, [X0, cx, X1].map((x) => [x, 0, FRONT, 0.13, 2.1, 0.13]), timber);
  boxes(b, [X0, cx - 1.1, cx + 1.1, X1].map((x) => [x, 2.6, Z1, 0.13, EAVE - 2.6, 0.13]), timber);
  // a barred window on the lane: the house looks out and shows little
  b.lattice(1.7, 0.75, timber, { at: [cx - 1.4, 1.24, FRONT], facing: '+z', preset: 'koshi', cells: [11, 1] });

  // ---- the garden side: the everyday door near the lane, the formal entrance straight ahead of the gate
  b.panel(1.5, 1.9, P.black, { at: [X1, 0.08, 5.7], facing: '+x', depth: 0.06 });
  b.lattice(0.75, 1.85, timber, { at: [X1 + 0.05, 0.08, 6.05], facing: '+x', preset: 'shoji', lower: 0.35 });
  const gz1 = 3.1; // front face of the projecting entrance
  b.box(1.75, 2.15, 1.9, wall, { at: [X1 + 0.87, 0, gz1 - 0.95] });
  b.box(1.8, 0.8, 1.94, dark, { at: [X1 + 0.87, 0.06, gz1 - 0.95] });
  b.lattice(1.3, 1.75, timber, { at: [X1 + 0.87, 0.24, gz1], facing: '+z', preset: 'shoji', cells: [4, 6], lower: 0.25 });
  b.box(1.4, 0.22, 0.55, P.ishigaki, { at: [X1 + 0.87, 0, gz1 + 0.3] });
  // the parlour opens on the garden behind it
  for (const [i, z] of [-0.75, 0.15].entries()) b.lattice(0.92, 1.75, timber, { at: [X1 + 0.04 * i, 0.5, z], facing: '+x', preset: 'shoji', cells: [3, 6], lower: 0.16 });
  b.box(0.8, 0.1, 2.3, P.hinokiAged, { at: [X1 + 0.4, 0.4, -0.2] });
  boxes(b, [-1.2, 0.8].map((z) => [X1 + 0.7, 0, z, 0.1, 0.42, 0.1]), timber);
  // the back: a kitchen window, a boarded store, the back door
  windows(b, [0, 0, Z0 - 0.05], '-z', [[-cx + 1.6, 1.3, 1.4, 0.8]], { frame: timber, glass: P.paperWindow, bars: [4, 2] });
  b.panel(0.95, 1.8, timber, { at: [cx - 1.0, 0.05, Z0 - 0.05], facing: '-z' });
  slope(b, X0 + 0.2, X1 - 0.2, Z0, 2.25, Z0 - 1.0, 1.9, P.sugiBoard, { thick: 0.06 });

  // ---- the plot: stepping stones, vegetables, a privy, a persimmon
  for (let i = 0; i < 5; i++) b.box(0.55, 0.06, 0.4, P.ishigaki, { at: [X1 + 0.9 + (i % 2 ? 0.12 : -0.1), 0, 7.2 - i * 0.75], jitter: false });
  vegetables(b, 0.6, 6.6, -8.1, -3.6, 5);
  b.box(1.2, 1.9, 1.2, timber, { at: [8.7, 0, -3.4] });
  slope(b, 7.9, 9.5, -4.2, 2.1, -2.6, 1.85, P.sugiBoard, { thick: 0.07 });
  b.panel(0.65, 1.55, dark, { at: [8.7, 0.1, -2.8], facing: '+z' });
  b.tree(3.6, { kind: 'round', at: [8.3, 0, -6.6], color: P.leaf });

  // ---- the gate on the lane: two posts, a plank door, a little roof
  const gx = X1 + 0.95;
  boxes(b, [[gx - 0.72, 0, FRONT - 0.1, 0.16, 2.15, 0.16], [gx + 0.72, 0, FRONT - 0.1, 0.16, 2.15, 0.16], [gx, 2.02, FRONT - 0.1, 1.9, 0.16, 0.2]], timber);
  b.box(1.28, 1.85, 0.07, dark, { at: [gx, 0.06, FRONT - 0.14] });
  if (post) guardPost(b);
  else b.plasterWall(10 - gx - 0.8, 1.55, { at: [(10 + gx + 0.8) / 2, 0, FRONT - 0.2], color: P.tsuchikabe, t: 0.35 });

  // ---- what the revisions touch: thatch and boards, later pantiles; sheet metal and an aerial
  const tiled = b.since(TILED);
  if (!tiled) {
    b.thatchRoof(D, W, 3.5, P.kayaThatchOld, { at: [cx, EAVE, cz], rotY: Math.PI / 2, form: 'kirizuma', thick: 0.45, overhang: 0.55, verge: 0.45, wall: P.tsuchikabe, jitter: false });
  } else {
    b.curvedRoof(W, D, 1.75, P.ibushiTile, {
      at: [cx, EAVE, cz], form: 'xuanshan', ridge: 'z', mukuri: 0.06, overhang: 0.5, verge: 0.4, thick: 0.13,
      ridgeEnds: 'oni', ridgeH: 0.28, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, wall, barge: timber, bargeH: 0.18, gegyo: false, jitter: false,
    });
  }
  const pentC = tiled ? P.ibushiTile : tint(P.sugiBoard, 0.04);
  const pent = { thick: tiled ? 0.12 : 0.07, lines: tiled ? 0.42 : 0.6, lineColor: tiled ? P.ibushiTileOld : dark };
  slope(b, X0 - 0.15, X1 + 0.15, Z1, 2.62, FRONT + 0.5, 2.0, pentC, pent);
  b.group({ at: [gx, 0, 0] }, () => {
    slope(b, -1.05, 1.05, FRONT - 0.1, 2.42, FRONT + 0.45, 2.18, pentC, pent);
    slope(b, -1.05, 1.05, FRONT - 0.1, 2.42, FRONT - 0.65, 2.18, pentC, pent);
  });
  // the roof of the projecting entrance falls away from the house
  b.group({ at: [X1, 0, gz1 - 0.95], rotY: Math.PI / 2 }, () => slope(b, -1.25, 1.25, 0, 2.55, 2.1, 2.08, pentC, pent));
  if (b.since(SHEET)) {
    // corrugated sheet nailed over the weather gable, an aluminium window, a television aerial
    const top = EAVE + 1.45;
    const F: number[][] = [[X0 + 0.02, EAVE - 0.25, Z1 + 0.09], [X1 - 0.02, EAVE - 0.25, Z1 + 0.09]];
    b.extrude([[F[0][0], F[0][1]], [F[1][0], F[1][1]], [X1 - 0.3, EAVE + 0.1], [cx, top], [X0 + 0.3, EAVE + 0.1]], 0.05, SHEETING, { at: [0, 0, Z1 + 0.1], jitter: false });
    wallRects(b, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [X0 + 0.65 + i * 0.64, EAVE - 0.24, 0.05, 0.3 + (4 - Math.abs(i - 4)) * 0.31]), tint(SHEETING, -0.07), [0, 0, Z1 + 0.13], '+z', 0.01);
    windows(b, [0, 0, FRONT + 0.06], '+z', [[cx + 1.3, 1.2, 1.4, 0.8]], { frame: P.aluminium, glass: P.windowDark, bars: [2, 1] });
    b.cyl(0.025, 2.2, P.steel, { at: [cx, EAVE + 1.8, 0.4], segs: 4, jitter: false });
    boxes(b, [0, 0.3, 0.6].map((k) => [cx, EAVE + 3.3 + k, 0.4, 1.1 - k * 0.7, 0.03, 0.03]), P.steel);
  }
}

/** The guard post at the corner: a tiny plastered box with a lookout on both lanes. */
function guardPost(b: Builder): void {
  const x = 9.05, z = 7.45, w = 1.7;
  const timber = P.sugiBoard;
  b.box(w, 2.25, w, P.shikkuiAged, { at: [x, 0, z] });
  b.box(w + 0.08, 1.0, w + 0.08, tint(P.sugiBoard, -0.1), { at: [x, 0.08, z] });
  boxes(b, [-1, 1].flatMap((i) => [-1, 1].map((j) => [x + (i * w) / 2, 0, z + (j * w) / 2, 0.12, 2.25, 0.12] as [number, number, number, number, number, number])), timber);
  b.lattice(1.05, 0.62, timber, { at: [x, 1.32, z + w / 2], facing: '+z', preset: 'koshi', cells: [7, 1] });
  b.lattice(1.05, 0.62, timber, { at: [x + w / 2, 1.32, z], facing: '+x', preset: 'koshi', cells: [7, 1] });
  b.panel(0.7, 1.6, timber, { at: [x, 0.1, z - w / 2], facing: '-z' });
  const tiled = b.since(TILED);
  b.hip(w, w, 0.75, tiled ? P.ibushiTile : tint(P.sugiBoard, 0.04), { at: [x, 2.25, z], overhang: 0.38, jitter: false });
}

export const footSoldiersRow: BuildingDef = {
  id: 'foot-soldiers-row',
  name: 'Foot soldiers’ houses',
  style: 'Early Edo, castle town',
  date: 'c. 1610, tiled c. 1800',
  summary:
    'When the castle town was laid out its foot soldiers (ashigaru, 足軽) were settled by companies in ruled rows outside the outer moat, where they could guard the approaches. ' +
    'Each family was given the use of a plot about 9 or 10 m wide and twice as deep and a small house of four rooms: parlour, inner entrance, closet and kitchen, with an earth floor on the lane side. ' +
    'It is a town house in size and a samurai’s in manner: it stands behind a wall and a gate, and has a separate entrance for guests, only two mats large. ' +
    'At Hikone more than a thousand foot soldiers lived like this. The houses that survive there have pantile roofs; the thatch shown before 1800 is a likely guess.',
  materials: ['cedar and pine frame', 'earth walls with lime plaster', 'weatherboards', 'reed thatch, later grey pantiles', 'earth boundary walls'],
  lookFor: [
    { label: 'Lane gate (kido-mon)', note: 'A plank door under a tiny roof. Townsmen’s houses opened straight on the street; a gate, however small, said that a soldier lived here.', at: [-4.3, 2.75, 8.6] },
    { label: 'Projecting entrance (omote-genkan)', note: 'A two-mat room facing the gate, for formal visits only; the family used the sliding door nearer the lane.', at: [-4.4, 1.9, 3.3] },
    { label: 'Guard post (tsuji-bansho)', note: 'A box at the corner with barred lookouts on both lanes, manned to watch the streets of the quarter. One survives at Hikone.', at: [7.1, 1.7, 8.55] },
    { label: 'Earth-floored strip', note: 'The low part against the lane, under its own pent roof, kept the rooms back from the street and served for work and storage.', at: [-9.9, 2.5, 8.5] },
    { label: 'Vegetable plot', note: 'A foot soldier’s stipend was small, so most families grew food behind the house and took in work.', at: [-8.4, 0.4, -5.8] },
  ],
  modelledOn: 'The Zenri-gumi rows at Serihashi, Hikone: the plan of the Kitagawa house (plot of 5 by 10 ken on the town map of 1836) and the corner guard post of the former Isojima house, simplified',
  influences: ['castle-town'],
  revisions: [
    { year: TILED, note: 'About 1800 the roofs were relaid in light grey pantiles at a much lower pitch.' },
    { year: SHEET, note: 'By the 1960s, with the soldiers gone since the domain was abolished in 1871, the houses were ordinary homes; corrugated sheet was nailed over the weather gable, and windows of glass and aluminium let in light.' },
  ],
  build(b) {
    // ---- the side lane along the right, trodden earth, and a strip in front
    patch(b, 8.1, 12.4, -8.8, 8.9, P.earth, 0.025);
    patch(b, -12.4, 8.1, 8.4, 8.9, P.earth, 0.02);
    b.group({ at: [-12, 0, 0] }, () => house(b, false));
    b.group({ at: [-2, 0, 0] }, () => house(b, true));
    // boundaries: hedges between and behind, an earth wall on the side lane
    hedge(b, -12.1, -8.4, -12.1, -1.6);
    hedge(b, -2.1, -8.4, -2.1, 7.9, 1.2, 0.4);
    hedge(b, -12.1, -8.5, 7.9, -8.5);
    b.plasterWall(14.8, 1.55, { at: [7.8, 0, -0.95], facing: '+x', color: P.tsuchikabe, t: 0.35 });
    b.collider(6.8, 9.9, { at: [-8.5, 0, 3.4] });
    b.collider(6.8, 9.9, { at: [1.5, 0, 3.4] });
    b.collider(1.8, 1.8, { at: [7.05, 0, 7.45] });
  },
};
