import { P, bays, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, flatLattice, flats, grille, hebu, jar, laneSide, leanTo, pave, stove, washing } from './shared';

type R = [number, number, number, number];

// along the axis, front (+Z) to back
const FRONT = 15.4; // the street front of the gate-room
const GB = 11.6; // back of the gate-room
const SF = 9.6; // the sedan-chair hall
const SB = 4.4;
const MW = 3.5; // the wall with the carved gate-tower
const MF = 0.2; // the main hall
const MB = -7.0;
const QF = -9.2; // the women's quarters
const QB = -14.8;

const BX = 6.8; // the outer side walls

export const COURTYARD_REVISION = 1956;

export const courtyardHouse: BuildingDef = {
  id: 'courtyard-house',
  name: 'Qing courtyard house',
  style: 'Qing, Jiangnan',
  date: 'c. 1742',
  summary:
    'A well-off Qing family builds a house several courts deep on one axis, each hall a "step in" (jin) behind the last: a gate-room on the street, a hall where visitors left their sedan chairs, the main hall, and at the back the two-storey quarters of the women of the family. ' +
    'Each hall faces a small skywell, and the main hall faces a gate-tower (menlou) of carved grey brick, the one place where the family shows its wealth, turned inward so only guests see it. ' +
    'Outside there is nothing but white walls up to 7 m high and stepped fire gables, which stop a fire jumping from roof to roof, with a covered side lane (bilong) along one side for servants and for escape. ' +
    'Rank still rules: three bays across, and no bracket sets except those carved in brick on the gate-tower.',
  materials: ['grey brick, lime-washed', 'small dark grey tiles', 'fir frame lacquered dark chestnut', 'carved grey brick', 'granite', 'paper and oyster-shell lattice'],
  modelledOn:
    'The Shen Hall in Zhouzhuang, built in 1742 by Shen Benren, seven courts deep with five gate-towers, here much reduced to four ranges; the fire gables and the side lane are generic to Suzhou houses of the period.',
  revisions: [
    {
      year: COURTYARD_REVISION,
      note: 'After 1949, and above all once private rented housing was put under state management from 1956, the house was let room by room, and in the following years many families lived in what had been one family’s house: a "big mixed courtyard" (dazayuan). They built lean-to kitchens of brick and asbestos-cement sheet in the skywells, cooked on coal stoves, dried their washing on bamboo poles across the courts and kept their bicycles in the gate-room.',
    },
  ],
  lookFor: [
    { label: 'Carved brick gate-tower (menlou)', note: 'A gateway faced in finely carved grey brick, with brick brackets and a little tiled roof, turned to face the main hall: the family’s show piece, seen only from inside.', at: [-0.8, 4.2, MW - 0.4] },
    { label: 'Stepped fire gables', note: 'The end walls rise in steps above the roof with tiled copings, to stop a fire spreading from house to house along the street.', at: [-6.8, 8.6, (QF + QB) / 2] },
    { label: 'Side lane (bilong)', note: 'A narrow covered passage inside the outer wall runs the length of the house, so servants could pass without crossing the halls, and the family could escape a fire.', at: [5.95, 4.0, 1.0] },
    { label: 'Women’s quarters', note: 'The two-storey range at the back, the most private part of the house, with windows of oyster shell above.', at: [-0.8, 5.0, QF + 0.2] },
    { label: 'Gate-room', note: 'The first hall, on the street, where the porter sat; the only door in the long white street wall.', at: [-0.8, 1.5, FRONT + 0.4] },
  ],
  build(b) {
    const s = laneSide(b);
    const hx = bays([3.5, 4.4, 3.5]);
    const W = hx[3] - hx[0]; // 11.4
    const xc = -s * (BX - W / 2); // the ranges against the far party wall, the side lane on the near side
    const X = (x: number) => xc + x;
    const wood = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.04), tint(P.lacquerBrown, 0.03)]);
    const white = b.pick([P.whitewash, tint(P.whitewash, -0.03), P.whitewashAged]);
    const tile = P.greyTile;
    const qing: { sag: number; upturn: number; overhang: number; ridgeEnds: 'curl' | 'none'; ridgeColor: number; ridgeH: number; wall: number } = { sag: 0.4, upturn: 0.2, overhang: 0.65, ridgeEnds: 'curl', ridgeColor: P.greyTileLight, ridgeH: 0.4, wall: white };
    const qingFire = { ...qing, ridgeEnds: 'none' as const };
    const gableForm = b.variant === 0 || b.seed % 3 !== 2 ? 'horse' : 'guanyin';
    const LX0 = X(s * W / 2); // the side lane runs from the ranges' outer wall
    const LX1 = s * BX; // to the boundary wall

    /** A range across the axis: walls, columns along its front, a flush-gabled roof, fire gables. */
    const range = (zf: number, zb: number, eave: number, rise: number, fire: 0 | 3 | 5, roofOpts = qing, segs = 3) => {
      const zc = (zf + zb) / 2;
      const d = zf - zb;
      b.box(W, 0.3, d, P.jinshanGranite, { at: [X(0), 0, zc] });
      b.box(W, eave - 0.3, d, white, { at: [X(0), 0.3, zc] });
      b.curvedRoof(W, d, rise, tile, { at: [X(0), eave, zc], form: 'yingshan', ...roofOpts, segs });
      if (fire) {
        for (const k of [-1, 1]) {
          b.stepGable(d, eave, eave + rise, white, { at: [X(k * (W / 2 + 0.02)), 0, zc], facing: k > 0 ? '+x' : '-x', form: gableForm, steps: fire, sag: roofOpts.sag, coping: tile, t: 0.38 });
        }
      }
    };
    /**
     * A front of lattice between the columns of a range (all face +z): door leaves in the middle bay,
     * windows on sill walls beside. Drawn flat (`flatLattice`): every front faces a narrow skywell
     * and is seen from above or across it, where relief does not show.
     */
    const front = (z: number, y0: number, h: number, leaves: number, side: 'lattice' | 'plain' = 'lattice') => {
      const lw = (hx[2] - hx[1] - 0.2) / leaves;
      const doors: R[] = spread(leaves, hx[1], hx[2]).map((x) => [X(x), y0, lw - 0.03, h]);
      flatLattice(b, doors, [0, 0, z], '+z', wood, { cells: [2, 7], lower: 0.35 });
      const sills: R[] = [];
      const boards: R[] = [];
      const wins: R[] = [];
      const bars: R[] = [];
      for (const k of [0, 2]) {
        const a = hx[k];
        const c = hx[k + 1];
        sills.push([X((a + c) / 2), y0, c - a - 0.3, 1.0]);
        if (side === 'lattice') {
          for (const x of spread(2, a + 0.2, c - 0.2)) wins.push([X(x), y0 + 1.0, (c - a - 0.5) / 2 - 0.03, h - 1.0]);
        } else {
          // boarded walls with one barred window
          boards.push([X((a + c) / 2), y0 + 1.0, c - a - 0.3, h - 1.0]);
          const wx = X((a + c) / 2);
          bars.push([wx, y0 + 1.5, 1.2, 0.07], [wx, y0 + 2.33, 1.2, 0.07], [wx - 0.57, y0 + 1.5, 0.07, 0.9], [wx + 0.57, y0 + 1.5, 0.07, 0.9]);
          for (let i = 1; i < 6; i++) bars.push([wx - 0.6 + i * 0.2, y0 + 1.5, 0.045, 0.9]);
          wins.push([wx, y0 + 1.5, 1.2, 0.9]);
        }
      }
      flats(b, sills, tint(wood, -0.05), [0, 0, z], '+z', 0.06);
      if (side === 'lattice') flatLattice(b, wins, [0, 0, z], '+z', wood, { cells: [2, 5] });
      else {
        flats(b, boards, tint(wood, 0.03), [0, 0, z], '+z', 0.05);
        flats(b, wins, P.paperWindow, [0, 0, z], '+z', 0.07);
        flats(b, bars, wood, [0, 0, z], '+z', 0.1);
      }
    };
    /** A skywell between zf and zb: paved, the high walls along its sides. */
    const skywell = (zf: number, zb: number, wallH: number) => {
      pave(b, W - 0.4, zf - zb, P.jinshanGranite, [X(0), 0, (zf + zb) / 2]);
      b.sym((k) => b.box(0.38, wallH, zf - zb, white, { at: [X(k * (W / 2 - 0.19)), 0, (zf + zb) / 2] }));
    };

    // ---- the gate-room on the street: a blank wall, one doorway with a granite frame and black doors
    range(FRONT, GB, 3.9, 1.5, 3, qingFire);
    b.box(W + 0.02, 0.6, 0.06, P.jinshanGranite, { at: [X(0), 0, FRONT + 0.01] });
    b.panel(2.2, 3.1, P.jinshanGranite, { at: [X(0), 0.3, FRONT], facing: '+z', depth: 0.06 });
    b.panel(1.7, 2.8, P.lacquerBlack, { at: [X(0), 0.36, FRONT], facing: '+z', depth: 0.1 });
    b.panel(0.03, 2.7, 0x141110, { at: [X(0), 0.38, FRONT], facing: '+z', depth: 0.12 });
    b.box(2.6, 0.3, 0.8, P.jinshanGranite, { at: [X(0), 0, FRONT + 0.4] });
    b.sym((k) => b.box(0.5, 0.55, 0.5, P.jinshanGranite, { at: [X(k * 1.6), 0.3, FRONT + 0.4] })); // drum stones
    b.panel(1.1, 0.5, P.windowDark, { at: [X(s * 3.6), 2.6, FRONT], facing: '+z', depth: 0.04 });
    grille(b, 1.1, 0.5, [X(s * 3.6), 2.6, FRONT], '+z', 6, 1, P.iron, 0.08, 0.04);
    b.panel(1.3, 2.1, tint(wood, -0.06), { at: [X(0), 0.3, GB], facing: '-z', depth: 0.06 });

    // ---- skywell 1, the sedan-chair hall
    skywell(GB, SF, 4.2);
    range(SF, SB, 4.1, 1.7, 0, qing, 2);
    front(SF, 0.3, 3.0, 4, 'plain');
    b.panel(1.3, 2.2, tint(wood, -0.06), { at: [X(0), 0.3, SB], facing: '-z', depth: 0.06 });

    // ---- the wall with the carved brick gate-tower, facing the main hall
    const gw = 1.4;
    const mwH = 5.0;
    for (const [a, c] of [[-W / 2, -gw / 2 - 0.6], [gw / 2 + 0.6, W / 2]] as [number, number][]) {
      b.box(c - a, mwH, 0.4, white, { at: [X((a + c) / 2), 0, MW] });
      b.coping(c - a, 0.4, tile, { at: [X((a + c) / 2), mwH, MW], ridge: P.greyTileLight, curl: false });
    }
    menlou(b, X(0), MW, gw, wood);
    skywell(SB, MW, 4.6);

    // ---- skywell 2 and the main hall: the tallest single storey, lattice across the whole front
    skywell(MW - 0.2, MF, 5.0);
    const mc = (MF + MB) / 2;
    b.terrace(W, MF - MB + 0.4, 0.45, P.jinshanGranite, { at: [X(0), 0, mc + 0.2], stairs: [{ side: '+z', w: 3.0 }] });
    b.box(W, 4.8, MF - MB - 1.2, white, { at: [X(0), 0.45, mc - 0.6] });
    b.pillars(hx.map(X), [MF - 0.2], 0.17, 4.6, wood, { at: [0, 0.45, 0], baseH: 0.16, segs: 6 });
    b.box(W, 0.3, 0.26, wood, { at: [X(0), 4.75, MF - 0.2] });
    front(MF - 1.2, 0.45, 3.4, 6, 'lattice');
    b.curvedRoof(W, MF - MB, 2.5, tile, { at: [X(0), 5.05, mc], form: 'yingshan', ...qingFire, segs: 3 });
    b.sym((k) => b.stepGable(MF - MB, 5.05, 7.55, white, { at: [X(k * (W / 2 + 0.02)), 0, mc], facing: k > 0 ? '+x' : '-x', form: gableForm, steps: 3, sag: 0.4, coping: tile, t: 0.38 }));
    b.panel(1.3, 2.3, tint(wood, -0.06), { at: [X(0), 0.45, MB], facing: '-z', depth: 0.06 });

    // ---- skywell 3, and the women's quarters: two storeys, shell windows above
    skywell(MB, QF, 5.0);
    range(QF, QB, 6.6, 2.2, 5, qingFire, 2);
    const f1 = 3.5;
    b.box(W - 0.3, 0.24, 0.5, wood, { at: [X(0), f1, QF + 0.1] });
    front(QF, 0.3, 2.9, 4, 'plain');
    b.panel(W - 0.6, 0.85, tint(wood, 0.04), { at: [X(0), f1 + 0.24, QF], facing: '+z', depth: 0.06 });
    for (let k = 0; k < 3; k++) {
      const up: R[] = spread(2, hx[k] + 0.15, hx[k + 1] - 0.15).map((x) => [X(x), f1 + 1.09, (hx[k + 1] - hx[k] - 0.4) / 2 - 0.03, 1.7]);
      flatLattice(b, up, [0, 0, QF], '+z', wood, { cells: k === 1 ? [4, 6] : [2, 5], backing: P.shellWindow });
    }
    // the back wall on the canal: two small windows high up, a back door, the water steps
    // (seen from the canal side the wall frame's x runs the other way)
    flatLattice(b, [-3.0, 3.0].map((x) => [-X(x), 4.4, 0.8, 0.8] as R), [0, 0, QB], '-z', wood, { cells: [3, 3] });
    b.panel(1.1, 2.1, P.lacquerBlack, { at: [X(-s * 2.5), 0.3, QB], facing: '-z', depth: 0.06 });
    pave(b, 13.6, QB + 16 - 0.9, P.jinshanGranite, [0, 0, (QB - 15.1) / 2]);
    hebu(b, X(-s * 2.5), -16, { boat: b.chance(0.5), dir: s > 0 ? 1 : -1 });

    // ---- the side lane: a covered passage between the house and the boundary wall, its own door
    const lw = Math.abs(LX1 - LX0);
    const lx = (LX0 + LX1) / 2;
    const lz0 = QB;
    const lz1 = FRONT;
    b.box(0.3, 4.2, lz1 - lz0, white, { at: [LX1 - s * 0.15, 0, (lz0 + lz1) / 2] });
    b.coping(lz1 - lz0, 0.3, tile, { at: [LX1 - s * 0.15, 4.2, (lz0 + lz1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    b.shed(lw - 0.3, lz1 - lz0, 0.5, tile, { at: [lx - s * 0.15, 3.7, (lz0 + lz1) / 2], high: s > 0 ? '-x' : '+x' });
    b.box(lw - 0.3, 3.7, 0.3, white, { at: [lx - s * 0.15, 0, lz1 - 0.15] });
    b.panel(0.85, 2.0, P.lacquerBlack, { at: [lx - s * 0.15, 0, lz1], facing: '+z', depth: 0.06 });
    b.box(lw - 0.3, 3.7, 0.3, white, { at: [lx - s * 0.15, 0, lz0 + 0.15] });
    // small skylights in the lane roof
    for (const z of [6.5, -4.5]) b.box(0.5, 0.06, 0.8, P.windowDark, { at: [lx - s * 0.15, 4.0, z], jitter: false, glow: false });

    // ---- planting in the main skywell: a sweet osmanthus, a rock, stone tubs
    b.box(0.8, 0.9, 0.6, P.taihuStone, { at: [X(s * 4.0), 0, (MW + MF) / 2] });
    jar(b, [X(s * 2.6), 0, (SB + MW) / 2], 0.32, tint(P.greyBrickDark, 0.04));
    // the tree is felled for a kitchen in 1956: it is the last piece of the house, so leaving it
    // out shifts nothing that comes before it
    const treeH = b.range(3.4, 4.2);
    if (!b.since(COURTYARD_REVISION)) b.tree(treeH, { at: [X(-s * 4.0), 0, (MW + MF) / 2 - 0.2], kind: 'round', color: P.leafDark });

    // ---- 1956: the many families (built last, so nothing above shifts)
    if (b.since(COURTYARD_REVISION)) manyFamilies(b, X, W, s);
  },
};

/** The carved brick gate-tower: a framed gateway, bands of carved brick, a plaque, brick brackets and a little roof. */
function menlou(b: Builder, x: number, z: number, gw: number, wood: number): void {
  const brick = tint(P.greyBrick, 0.1);
  const fz = z - 0.2; // its carved face, toward the main hall
  const w = gw + 1.2;
  b.box(w, 3.6, 0.5, brick, { at: [x, 0, z - 0.05] });
  b.panel(gw, 2.6, tint(wood, -0.1), { at: [x, 0, fz - 0.05], facing: '-z', depth: 0.05 });
  b.panel(0.03, 2.5, 0x141110, { at: [x, 0.02, fz - 0.05], facing: '-z', depth: 0.07 });
  b.panel(gw + 0.24, 0.12, P.jinshanGranite, { at: [x, 2.6, fz - 0.05], facing: '-z', depth: 0.08 });
  // carved bands and the plaque (zipai) between them, with a few dark strokes
  b.panel(w + 0.1, 0.2, tint(brick, 0.06), { at: [x, 2.85, fz - 0.05], facing: '-z', depth: 0.12 });
  b.panel(w - 0.5, 0.6, tint(brick, 0.1), { at: [x, 3.05, fz - 0.05], facing: '-z', depth: 0.1 });
  b.panel(1.2, 0.42, tint(brick, -0.06), { at: [x, 3.14, fz - 0.05], facing: '-z', depth: 0.14 });
  for (const dx of [-0.36, 0, 0.36]) b.panel(0.06, 0.26, 0x2b2b2b, { at: [x + dx, 3.22, fz - 0.05], facing: '-z', depth: 0.16 });
  b.sym((k) => b.panel(0.5, 0.5, tint(brick, 0.04), { at: [x + k * (w / 2 - 0.45), 3.1, fz - 0.05], facing: '-z', depth: 0.12 }));
  b.box(w + 0.3, 0.16, 0.7, tint(brick, 0.06), { at: [x, 3.6, z - 0.05] });
  // the brick brackets and the roof over them
  const br = { size: 0.13, tiers: 1, spacing: 0.45, only: ['-z' as const], plate: false, corners: false };
  b.bracketBand(w, 0.5, brick, { at: [x, 3.76, z - 0.05], ...br });
  b.curvedRoof(w + 0.1, 0.6, 0.9, P.greyTile, { at: [x, 3.76 + 0.32, z - 0.05], form: 'xieshan', overhang: 0.45, sag: 0.4, upturn: 0.45, sweep: 0.5, ridgeEnds: 'curl', ridgeColor: P.greyTileLight, ridgeH: 0.22, ridgeW: 0.2, wall: brick, segs: 2 });
  // the plain outer face toward the sedan hall
  b.panel(gw, 2.6, tint(wood, -0.1), { at: [x, 0, z + 0.2], facing: '+z', depth: 0.05 });
}

/** The lean-to kitchens, stoves, washing and bicycles of the 1950s, in the skywells. */
function manyFamilies(b: Builder, X: (x: number) => number, W: number, s: number): void {
  const inner = W / 2 - 0.38;
  // skywell 1: a kitchen against one side wall, bicycles by the gate-room door
  leanTo(b, { x: X(-s * (inner - 0.8)), z: (GB + SF) / 2, w: 1.6, d: 1.9, against: s > 0 ? '-x' : '+x', h: 2.6 });
  bicycle(b, [X(s * 1.6), 0, GB - 0.45], 0);
  bicycle(b, [X(s * 3.1), 0, GB - 0.5], 0.1);
  // the main skywell: two kitchens at its ends, a coal stove, washing across it
  leanTo(b, { x: X(-inner + 1.0), z: (MW + MF) / 2 - 0.2, w: 2.0, d: 2.4, against: '-x', h: 2.7 });
  leanTo(b, { x: X(inner - 1.0), z: (MW + MF) / 2 - 0.2, w: 2.0, d: 2.4, against: '+x', h: 2.7 });
  stove(b, [X(-1.6), 0, MF + 0.9]);
  washing(b, [X(-inner + 0.1), 3.4, MW - 0.7], [X(inner - 0.1), 3.2, MW - 0.9], 5);
  // skywell 3: one more kitchen, a stove, washing
  leanTo(b, { x: X(s * (inner - 1.1)), z: (MB + QF) / 2, w: 2.2, d: 1.8, against: s > 0 ? '+x' : '-x', h: 2.5 });
  stove(b, [X(-s * 1.0), 0, QF + 0.5]);
  washing(b, [X(-inner + 0.1), 3.6, (MB + QF) / 2 + 0.3], [X(1.0), 3.5, (MB + QF) / 2 + 0.3], 3);
  // and a bicycle at the street door
  bicycle(b, [X(-s * 2.2), 0, FRONT + 0.5], 0);
}
