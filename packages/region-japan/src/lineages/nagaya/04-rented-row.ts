import { P, mix, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, boxes, gasBottles, longGable, patch, slope, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * Six rented houses of the interwar years under one roof, and at the corner of the lane the public
 * bath that served them, with its chimney at the back. The houses are drawn once and repeated; the
 * bath has the only show on the street.
 */

const N = 6;
const UW = 2.85;
const X0 = -12.6;
const X1 = X0 + N * UW; // 4.5
const ZF = 6.6;
const D = 7.4;
const ZB = ZF - D;
const G = 2.75; // ground storey
const EAVE = 5.45;
const RISE = 1.75;
const BATHS = 1970;

function houses(b: Builder): void {
  const cx = (X0 + X1) / 2;
  const cz = (ZF + ZB) / 2;
  const L = X1 - X0;
  const wood = P.sugiBoard;
  const dark = tint(P.sugiBoard, -0.1);
  const wall = P.jurakuWall;
  b.box(L, EAVE, D, wall, { at: [cx, 0, cz] });
  // boarded weather walls at the end and back
  b.box(0.1, G + 0.2, D + 0.04, P.yakisugi, { at: [X0 - 0.03, 0, cz] });
  b.box(L, 1.2, 0.1, P.yakisugi, { at: [cx, 0, ZB - 0.02] });

  const doors: Rect[] = [], upper: Rect[] = [], back: Rect[] = [], kitchens: Rect[] = [];
  const posts: BoxSpec[] = [], rails: BoxSpec[] = [], planters: BoxSpec[] = [], green: BoxSpec[] = [];
  const bars: Rect[] = [];
  for (let i = 0; i <= N; i++) {
    const x = X0 + i * UW;
    posts.push([Math.min(X1 - 0.07, Math.max(X0 + 0.07, x)), 0, ZF, 0.14, EAVE, 0.14]);
  }
  for (let i = 0; i < N; i++) {
    // neighbours are mirrored in pairs, door by door
    const m = i % 2 ? -1 : 1;
    const x = X0 + (i + 0.5) * UW;
    doors.push([x + m * 0.7, 0.12, 1.15, 1.95]);
    b.lattice(1.25, 1.35, dark, { at: [x - m * 0.62, 0.7, ZF + 0.06], facing: '+z', preset: 'koshi', cells: [9, 1] });
    posts.push([x - m * 0.62, 0.05, ZF + 0.03, 1.3, 0.64, 0.1]);
    upper.push([x, 3.5, 2.1, 1.35]);
    rails.push([x, 3.42, ZF + 0.32, 2.3, 0.06, 0.06], [x, 3.98, ZF + 0.32, 2.3, 0.06, 0.06]);
    for (let k = 0; k <= 7; k++) bars.push([x - 1.1 + k * (2.2 / 7), 3.44, 0.04, 0.55]);
    for (const s of [-1, 1]) rails.push([x + s * 1.12, 3.4, ZF + 0.18, 0.06, 0.64, 0.32]);
    back.push([-x, 3.6, 1.7, 1.2]);
    kitchens.push([-(x - m * 0.5), 1.35, 1.2, 0.8]);
    planters.push([x - m * 0.62, 0, ZF + 0.42, 1.1, 0.25, 0.34]);
    green.push([x - m * 0.62, 0.25, ZF + 0.42, 1.0, 0.28, 0.28]);
  }
  boxes(b, posts, dark);
  windows(b, [0, 0, ZF], '+z', doors, { frame: wood, bars: [2, 4], push: 0.06 });
  windows(b, [0, 0, ZF], '+z', upper, { frame: wood, bars: [4, 2] });
  boxes(b, rails, wood);
  wallRects(b, bars, wood, [0, 0, ZF], '+z', 0.33);
  windows(b, [0, 0, ZB], '-z', back, { frame: wood, bars: [2, 2] });
  windows(b, [0, 0, ZB], '-z', kitchens, { frame: wood, bars: [3, 1], push: 0.07 });
  boxes(b, planters, P.ishigaki);
  boxes(b, green, P.leafDark);
  // a lamp over each second door
  for (const i of [0, 2, 4]) b.sphere(0.11, P.windowLit, { at: [X0 + (i + 1) * UW, 2.25, ZF + 0.35], segs: 6, jitter: false });
  for (const i of [0, 4]) b.light([X0 + (i + 1) * UW, 0, ZF + 0.6], 3.5);

  // ---- one pent roof and one long roof over all six
  slope(b, X0 - 0.2, X1, ZF, G + 0.45, ZF + 0.95, G - 0.02, P.ibushiTile, { lines: 0.4, lineColor: P.ibushiTileOld });
  slope(b, X0 - 0.1, X1, ZB, G - 0.1, ZB - 0.75, G - 0.4, P.totanRust, { thick: 0.05 });
  longGable(b, X0, X1, cz, D, EAVE, RISE, P.ibushiTile, { overhang: 0.7, verge: [0.35, 0.1], lines: 0.48, lineColor: P.ibushiTileOld, ridge: P.ibushiTileOld, walls: [wall, wall] });

  // ---- the backs: board fences between tiny yards, a privy to each house, washing
  const fences: BoxSpec[] = [[cx, 0, -6.2, L, 1.7, 0.06]];
  const privy: BoxSpec[] = [];
  for (let i = 0; i <= N; i++) fences.push([X0 + i * UW, 0, (ZB - 6.2) / 2, 0.06, 1.7, ZB + 6.2]);
  boxes(b, fences, P.sugiBoard);
  for (let i = 0; i < N; i++) {
    const x = X0 + (i + (i % 2 ? 0.8 : 0.2)) * UW;
    privy.push([x, 0, ZB - 0.75, 1.0, 2.0, 1.4]);
    if (i % 2 === 0) washing(b, [X0 + i * UW + 0.35, 2.15, -5.3], [X0 + (i + 1) * UW - 0.35, 2.15, -5.3], 4);
  }
  boxes(b, privy, wall);
  for (let i = 0; i < N; i++) {
    const x = X0 + (i + (i % 2 ? 0.8 : 0.2)) * UW;
    slope(b, x - 0.6, x + 0.6, ZB - 0.02, 2.3, ZB - 1.65, 1.98, P.ibushiTile, { thick: 0.08 });
  }
  patch(b, X0, X1, -6.2, ZB, P.earth, 0.03);
}

const BX = 8.75; // the bath-house
const BW = 7.0;

function bath(b: Builder): void {
  const wood = P.sugiBoard;
  const wall = mix(P.shikkuiAged, P.jurakuWall, 0.25);
  const zf = 5.2, d = 11.2, cz = zf - d / 2;
  const h = 4.1;
  b.box(BW, h, d, wall, { at: [BX, 0, cz] });
  // a dado of glazed tile along the front, boards on the sides
  b.box(BW + 0.06, 1.1, d + 0.06, P.yakisugi, { at: [BX, 0, cz - 0.02] });
  b.box(BW + 0.1, 1.1, 0.12, P.tileMosaic, { at: [BX, 0, zf] });
  const roof = { sag: 0.12, verge: 0.55, overhang: 0.6, drop: 0.24 };
  b.curvedRoof(BW, d, 2.5, P.ibushiTile, { at: [BX, h, cz], form: 'xieshan', ridge: 'z', gableAt: 0.18, ...roof, segs: 2, ridgeEnds: 'oni', ridgeH: 0.34, ridgeColor: P.ibushiTileOld, wall: P.shikkui, barge: wood, bargeH: 0.25, gableGrid: wood });
  // the porch: a second gable over two doors, one for women and one for men, with the shoe lockers between
  b.box(4.6, 2.75, 1.5, wall, { at: [BX, 0, zf + 0.7] });
  b.box(4.4, 2.3, 0.05, P.black, { at: [BX, 0.1, zf + 1.45], jitter: false });
  b.chidori(5.6, 3.0, 1.25, P.ibushiTile, { at: [BX, 2.85, zf + 0.9], barge: wood, wall: P.shikkui, grid: wood, ridge: P.ibushiTileOld });
  boxes(b, [-2.2, -0.45, 0.45, 2.2].map((u): BoxSpec => [BX + u, 0, zf + 1.55, 0.15, 2.75, 0.15]), wood);
  boxes(b, [[BX, 2.35, zf + 1.55, 4.6, 0.14, 0.18]], wood);
  boxes(b, [[BX, 0.1, zf + 1.45, 0.8, 2.2, 0.12]], P.hinokiAged);
  // high windows of the changing rooms, a clerestory of steam vents over the baths
  windows(b, [0, 0, zf], '+z', [[BX - 2.9, 1.7, 0.8, 1.0], [BX + 2.9, 1.7, 0.8, 1.0]], { frame: wood, bars: [3, 1] });
  for (const s of [1, -1] as const) windows(b, [BX + (s * BW) / 2, 0, cz], s > 0 ? '+x' : '-x', [[-3.2, 2.3, 1.7, 1.0], [-0.6, 2.3, 1.7, 1.0], [2.6, 2.3, 1.7, 1.0]], { frame: wood, bars: [4, 1], push: 0.05 });
  b.box(2.2, 0.9, 3.4, wall, { at: [BX, h + 1.9, cz - 3.1] });
  boxes(b, [[BX, h + 2.05, cz - 3.1, 2.24, 0.12, 3.1], [BX, h + 2.35, cz - 3.1, 2.24, 0.12, 3.1]], P.black);
  b.gable(2.2, 3.4, 0.45, P.ibushiTile, { at: [BX, h + 2.8, cz - 3.1], ridge: 'z', overhang: 0.3, thick: 0.08, wall });
  // ---- the boiler shed and the chimney behind it
  const zb = zf - d;
  b.box(4.6, 2.5, 2.3, P.yakisugi, { at: [BX - 1.2, 0, zb - 1.15] });
  slope(b, BX - 3.7, BX + 1.3, zb, 3.0, zb - 2.55, 2.5, P.totanRust, { thick: 0.05, lines: 0.7 });
  b.panel(1.4, 1.9, P.black, { at: [BX - 1.6, 0.05, zb - 2.3], facing: '-z' });
  b.box(1.4, 0.9, 0.9, P.oak, { at: [BX + 0.4, 0, zb - 2.45] });
  const sx = BX + 2.4, sz = zb - 1.4;
  b.box(1.5, 1.6, 1.5, P.brickRed, { at: [sx, 0, sz] });
  b.cyl(0.52, 13.4, P.concrete, { at: [sx, 1.6, sz], rTop: 0.34, segs: 10 });
  for (const y of [5, 9, 13]) b.cyl(0.54 - y * 0.011, 0.14, P.iron, { at: [sx, y, sz], segs: 10 });
  b.cyl(0.42, 0.25, P.concreteDark, { at: [sx, 14.75, sz], segs: 10 });
}

export const rentedRow: BuildingDef = {
  id: 'rented-row',
  name: 'Rented row and public bath',
  style: 'Taisho and early Showa, urban vernacular',
  date: 'c. 1925',
  summary:
    'Between the wars most town families rented. A landowner put up a row like this (still called nagaya, 長屋) for clerks, railwaymen and mill workers: six houses, each 2.9 m wide, with two storeys, a piped tap, electric light, a lavatory and a tiny yard, but as a rule no bath. ' +
    'The bath was at the corner. The public bath-house (sento) was a private business open to anyone for a small fee, and households went most evenings. ' +
    'It is the one building in the lane allowed to show off, with two gables and a chimney taller than anything near it. ' +
    'Private renting on this scale faded after rents were frozen in 1939 and many tenants bought their houses after the war.',
  materials: ['timber frame and earth walls', 'charred cedar boards', 'grey pantiles', 'window glass', 'glazed wall tiles', 'concrete chimney'],
  lookFor: [
    { label: 'Party walls and mirrored fronts', note: 'Six houses under one roof with a single wall between neighbours; the doors come in pairs so that two families share a post.', at: [-7.0, 1.6, 7.0] },
    { label: 'Glazed door beside a lattice', note: 'Window glass was cheap by the 1920s, so the sliding door is glazed, while the old lattice still screens the front room.', at: [-10.6, 1.4, 7.0] },
    { label: 'Two doors to the bath', note: 'One for women and one for men, on either side of the shoe lockers; inside, an attendant on a raised seat could see both changing rooms.', at: [8.75, 1.5, 6.95] },
    { label: 'Bath-house chimney', note: 'About 15 m high, to carry the smoke of the wood or coal fire over the roofs. It was the landmark by which people found the bath.', at: [11.0, 12.0, -7.4] },
    { label: 'Railed upper windows', note: 'A full second storey with a wide glazed window and a rail to air bedding on: town houses of the Edo period had kept this storey low.', at: [-4.2, 3.9, 7.0] },
  ],
  revisions: [
    {
      year: BATHS,
      note: 'By about 1970 the houses had been given baths of their own, in lean-tos of block and sheet plastic heated by bottled gas. The public bath lost its customers and closed: its doors are boarded, and the cold chimney is left standing.',
    },
  ],
  build(b) {
    patch(b, -12.9, 12.8, 7.4, 8.8, mix(P.earth, P.gravel, 0.6), 0.025);
    patch(b, 4.6, 12.8, -8.8, 7.4, mix(P.earth, P.gravel, 0.4), 0.02);
    houses(b);
    bath(b);
    utilityPole(b, 'timber', [4.75, 0, 7.8], Math.PI / 2, { h: 7.6, wires: 0, lamp: true });
    bicycle(b, [5.2, 0, 6.0], Math.PI / 2 + 0.1);
    // ---- what 1970 changed
    if (!b.since(BATHS)) {
      for (const [u, c] of [[-1.32, P.norenBrown], [1.32, P.norenIndigo]] as const) b.noren(1.55, 0.7, c, { at: [BX + u, 1.65, 6.72], facing: '+z', crest: 'ring', jitter: false });
      wallRects(b, [[BX - 1.32, 0.15, 1.5, 1.5], [BX + 1.32, 0.15, 1.5, 1.5]], P.paperWindow, [0, 0, 6.68], '+z', 0.02);
      b.box(1.0, 0.5, 0.25, P.windowLit, { at: [BX, 2.52, 6.85], jitter: false });
      b.light([BX, 0, 7.4], 5);
    } else {
      wallRects(b, [[BX - 1.32, 0.12, 1.6, 2.2], [BX + 1.32, 0.12, 1.6, 2.2]], P.totanRust, [0, 0, 6.68], '+z', 0.03);
      wallRects(b, [-1.32, 1.32].flatMap((u): Rect[] => [[BX + u, 0.5, 1.75, 0.16], [BX + u, 1.6, 1.75, 0.16]]), P.hinokiAged, [0, 0, 6.72], '+z', 0.02);
      const sheds: BoxSpec[] = [];
      const lids: BoxSpec[] = [];
      for (const i of [0, 1, 3, 4, 5]) {
        const x = X0 + (i + 0.5) * UW + (i % 2 ? -0.45 : 0.45);
        sheds.push([x, 0, -3.3, 1.7, 2.1, 1.8]);
        lids.push([x, 2.1, -3.3, 1.9, 0.06, 2.0]);
        b.cyl(0.07, 1.1, P.stainless, { at: [x + 0.5, 2.1, -3.9], segs: 6, jitter: false });
      }
      boxes(b, sheds, P.mortarGrey);
      boxes(b, lids, P.totanBlue);
      gasBottles(b, [0, 1, 3, 4, 5].map((i) => [X0 + (i + 0.5) * UW + (i % 2 ? 0.75 : -0.75), 0, -3.4]));
      // aerials on the ridge
      for (const x of [-11, -5.4, 0.6]) {
        b.cyl(0.025, 1.8, P.steel, { at: [x, EAVE + RISE, ZF - D / 2], segs: 4, jitter: false });
        boxes(b, [[x, EAVE + RISE + 1.7, ZF - D / 2, 1.0, 0.03, 0.03], [x, EAVE + RISE + 1.4, ZF - D / 2, 0.7, 0.03, 0.03]], P.steel);
      }
    }
    b.collider(X1 - X0, D, { at: [(X0 + X1) / 2, 0, ZF - D / 2] });
    b.collider(BW, 13.6, { at: [BX, 0, -1.6] });
  },
};
