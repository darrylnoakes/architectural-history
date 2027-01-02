import { P, bays, bracketBandHeight, lamp, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { bell, censer, ginkgo, hallFrame, range, roofSeat, strokes, wall } from './shared';

/*
 * The new temple of 2007, standing alone on new ground (60 x 80 m, front at +Z): a coach park and
 * forecourt along the road, then the old plan on one axis, a gate hall in an ochre wall, bell and drum
 * towers, a hall of the heavenly kings and a huge double-eaved main hall on a white marble terrace,
 * all in reinforced concrete painted to look like timber, under bronze-coloured tiles.
 */

const XW = 30; // half width of the site
const ZROAD = 40; // the road edge of the forecourt
const CX = 28; // compound wall, half width
const ZF = 27; // front wall
const ZBK = -39; // back wall

// the gate hall, set in the front wall
const GATE_X = bays([4.6, 6.2, 4.6]);
const GATE_Z = bays([3.8, 3.8]);
const GATE_CZ = 23.6;
// the hall of the heavenly kings
const KING_X = bays([5.6, 7.6, 5.6]);
const KING_Z = bays([3.2, 3.6, 3.2]);
const KING_CZ = 5;
// the main hall: seven bays by five, a core of five by three inside an aisle all round
const OUT_X = bays([3.4, 4.6, 5.0, 6.4, 5.0, 4.6, 3.4]);
const OUT_Z = bays([3.4, 4.4, 4.8, 4.4, 3.4]);
const CORE_X = OUT_X.slice(1, -1);
const CORE_Z = OUT_Z.slice(1, -1);
const OW = OUT_X[OUT_X.length - 1] - OUT_X[0]; // 32.4
const OD = OUT_Z[OUT_Z.length - 1] - OUT_Z[0]; // 20.4
const CW = CORE_X[CORE_X.length - 1] - CORE_X[0]; // 25.6
const CD = CORE_Z[CORE_Z.length - 1] - CORE_Z[0]; // 13.6
const AISLE = 3.4;
const HALL_CZ = -21;
const TERR_CZ = -19.5;
const TERR_D = 27;
const TERR_W = 42;
const BASE = 2.4; // the marble terrace
const COLH = 6.4; // outer columns
const COREH = 12.6; // core columns
const UP_RISE = 4.9;
const UP_SAG = 0.45;
const UP_BR = { size: 0.3, tiers: 2, perBay: 0, xs: CORE_X, zs: CORE_Z };
const UP_Y = roofSeat(BASE + COREH + bracketBandHeight(UP_BR), UP_RISE, UP_SAG, CD / 2, UP_BR);

/** A bell or drum tower in concrete: a closed lower storey, a pent eave, an open upper storey, a hip-and-gable roof. */
function tower(b: Builder, at: [number, number, number], kind: 'bell' | 'drum', red: number, wallC: number, tile: number, ridge: number): void {
  b.collider(6.4, 6.4, { at });
  b.group({ at }, () => {
    b.box(6.4, 0.5, 6.4, P.marble);
    b.box(5.6, 4.4, 5.6, wallC, { at: [0, 0.5, 0] });
    b.panel(1.6, 2.6, P.lacquerRed, { at: [kind === 'bell' ? -2.8 : 2.8, 0.5, 0], facing: kind === 'bell' ? '-x' : '+x', shape: 'round', depth: 0.06 });
    b.eaveSkirt(5.2, 5.2, 1.4, 0.9, tile, { at: [0, 4.85, 0], sag: 0.4, upturn: 1.0, sweep: 0.5, ridgeColor: ridge, segs: 2 });
    b.box(4.6, 3.2, 4.6, P.windowDark, { at: [0, 4.9, 0] });
    b.pillars([-2.2, 2.2], [-2.2, 2.2], 0.2, 3.2, red, { at: [0, 4.9, 0], base: null, segs: 5 });
    b.box(4.8, 0.7, 4.8, red, { at: [0, 4.9, 0] });
    b.box(5.0, 0.4, 5.0, red, { at: [0, 8.1, 0] });
    if (kind === 'bell') bell(b, [0, 5.8, 0], 2.0);
    else b.log(1.0, 1.1, P.lacquerRed, { at: [0, 6.6, 0], axis: 'x', segs: 8 });
    b.curvedRoof(4.4, 4.4, 2.2, tile, { at: [0, 8.5, 0], form: 'xieshan', overhang: 1.3, sag: 0.45, upturn: 1.2, sweep: 0.5, segs: 2, ridgeColor: ridge, ridgeEnds: 'curl', ridgeH: 0.35, wall: wallC });
  });
}

/** A tour coach, about 12 m long, nose toward local +Z. */
function coach(b: Builder, at: [number, number, number], rotY: number, body: number): void {
  return b.loose(() => {
    b.collider(2.6, 12, { at, rotY });
    b.group({ at, rotY }, () => {
      const L = 11.8;
      b.box(2.5, 2.9, L, body, { at: [0, 0.45, 0] });
      b.box(2.46, 0.4, L - 0.4, tint(body, 0.06), { at: [0, 3.35, -0.1] });
      b.sym((s) => b.panel(L - 2.2, 1.15, P.glassDark, { at: [s * 1.26, 1.95, -0.5], facing: s > 0 ? '+x' : '-x', glow: false, depth: 0.04 }));
      b.panel(2.2, 1.5, P.glassDark, { at: [0, 1.75, L / 2], facing: '+z', glow: false, depth: 0.04 });
      b.panel(2.4, 0.35, mix(body, P.cladBlue, 0.6), { at: [0, 1.0, 0], facing: '+x', depth: 0.02 });
      for (const z of [-L * 0.32, L * 0.3]) b.sym((s) => b.log(0.5, 0.3, 0x1d1d1f, { at: [s * 1.12, 0, z], segs: 6 }));
    });
  });
}

export const newTemple: BuildingDef = {
  id: 'new-temple',
  name: 'New temple',
  style: 'Reform era, concrete revival',
  date: '2007',
  summary:
    'In the reform years temples that had been closed or destroyed were refounded, often on new ground at the edge of town and far larger than before. ' +
    'This one keeps the old order on one axis: a gate hall in an ochre wall, bell and drum towers, a hall of the heavenly kings, and a double-eaved main hall on a terrace of white marble with carved balustrades. ' +
    'But it is built of reinforced concrete: the columns, beams and bracket sets are cast and then painted red, gold and blue-green to look like timber, and the roofs are covered in bronze-coloured tiles. ' +
    'In front, a forecourt wide enough for the tour coaches.',
  materials: ['reinforced concrete, painted to look like timber', 'bronze-coloured glazed tiles', 'white marble', 'granite paving', 'asphalt'],
  modelledOn:
    'Chongyuan Temple, Suzhou: refounded on a new site on the shore of Yangcheng Lake, in the Suzhou Industrial Park, and opened in November 2007. It claims descent from a temple founded in 503 under the Liang, and its main hall was said at the opening to be the largest temple hall in China. Here generic, and smaller.',
  influences: ['chinese-renaissance', 'industrial-park'],
  lookFor: [
    { label: 'Bronze-coloured tiles', note: 'The roofs are glazed a dark bronze instead of the grey of the old temples: a colour of wealth, not of any old rule.', at: [OW / 2 - 2, BASE + COREH + 2.2, HALL_CZ + CD / 2 + 1] },
    { label: 'White marble terrace', note: 'Balustrades of white marble, the material of the palace terraces of Beijing, round a platform far grander than any Jiangnan temple had.', at: [-TERR_W / 2 + 0.4, BASE + 0.6, TERR_CZ + TERR_D / 2 - 0.4] },
    { label: 'Concrete painted as timber', note: 'The red columns and the blue-green bracket sets are cast concrete, painted to look like lacquered and decorated timber.', at: [OUT_X[1], BASE + 3, HALL_CZ + OD / 2 + 0.3] },
    { label: 'Coach forecourt', note: 'The temple is a sight as well as a place of worship, and the forecourt is laid out for tour coaches and cars.', at: [-17, 3.2, 31] },
    { label: 'Bell and drum towers', note: 'The old plan kept: the bell to the east and the drum to the west of the first court.', at: [19, 6.6, 13] },
  ],
  build(b) {
    const red = P.lacquerRed; // painted concrete columns and doors
    const wallC = P.templeYellow;
    const tile = P.bronze;
    const ridge = tint(P.bronze, 0.12);
    const paint = mix(P.doorGreen, P.cladBlue, 0.45); // the blue-green of the painted bracket sets
    const marble = P.marble;
    const stone = mix(P.jinshanGranite, P.paving, 0.5);

    // ---- the forecourt: asphalt for coaches either side of a granite walk up to the gate
    b.box(2 * XW, 0.04, ZROAD - ZF, P.tarmac, { at: [0, 0, (ZROAD + ZF) / 2] });
    b.box(16, 0.08, ZROAD - ZF + 0.4, stone, { at: [0, 0, (ZROAD + ZF) / 2] });
    // painted bays for the coaches
    for (const x of [-27, -24, -12, 12, 24, 27]) b.box(0.15, 0.02, 4.0, P.white, { at: [x, 0.04, 36.5], jitter: false });
    coach(b, [-17.5, 0, 36.5], Math.PI / 2, P.cladWhite);
    coach(b, [17.5, 0, 36.5], -Math.PI / 2, mix(P.cladWhite, P.cladRed, 0.2));
    coach(b, [-18, 0, 31.2], Math.PI / 2, mix(P.cladWhite, P.cladBlue, 0.25));
    lamp(b, 'modern', [-9, 0, 38.6], 0);
    lamp(b, 'modern', [9, 0, 38.6], 0);

    // ---- the courts inside, paved, and the compound walls
    b.box(2 * CX - 0.6, 0.03, ZF - ZBK - 0.6, stone, { at: [0, 0, (ZF + ZBK) / 2] });
    b.box(6, 0.07, 20, tint(stone, 0.06), { at: [0, 0, 8] });
    const gx = GATE_X[GATE_X.length - 1] + 0.4;
    wall(b, -CX, ZF, -gx, ZF, 5.2, wallC, { t: 0.6, base: P.concreteDark, coping: tile, ridge });
    wall(b, gx, ZF, CX, ZF, 5.2, wallC, { t: 0.6, base: P.concreteDark, coping: tile, ridge });
    wall(b, -CX, ZBK, CX, ZBK, 5.0, wallC, { t: 0.6, coping: tile, ridge });
    wall(b, -CX, ZBK, -CX, ZF - 0.3, 5.0, wallC, { t: 0.6, coping: tile, ridge });
    wall(b, CX, ZBK, CX, ZF - 0.3, 5.0, wallC, { t: 0.6, coping: tile, ridge });

    // ---- the gate hall: five bays, the middle one open, on a low platform
    {
      const W = GATE_X[3] - GATE_X[0];
      const D = GATE_Z[2] - GATE_Z[0];
      b.collider(GATE_X[1] - GATE_X[0] + 0.8, D + 1, { at: [(GATE_X[0] + GATE_X[1]) / 2 - 0.4, 0, GATE_CZ] });
      b.collider(GATE_X[3] - GATE_X[2] + 0.8, D + 1, { at: [(GATE_X[2] + GATE_X[3]) / 2 + 0.4, 0, GATE_CZ] });
      b.group({ at: [0, 0, GATE_CZ] }, () => {
        b.terrace(W + 1.6, D + 1.6, 0.9, marble, { stairs: [{ side: '+z', w: 6.4 }, { side: '-z', w: 6.4 }] });
        const br = { size: 0.26, tiers: 2, perBay: 0, only: ['+z'] as '+z'[] };
        const top = hallFrame(b, { xs: GATE_X, zs: GATE_Z, base: 0.9, colH: 5.6, r: 0.3, timber: red, plaster: wallC, doors: 'boards', windows: 'grid', windowCells: [3, 2], doorBays: 1, openMiddle: true, openBack: true, bracket: br, segs: 6 });
        b.panel(3.0, 1.0, P.lacquerBlack, { at: [0, 5.0, GATE_Z[2] + 0.2], facing: '+z' });
        strokes(b, [0, 5.1, GATE_Z[2] + 0.26], '+z', 3, 0.45, P.gold);
        b.curvedRoof(W, D, 2.8, tile, { at: [0, roofSeat(top, 2.8, 0.45, D / 2, br), 0], ridge: 'x', form: 'xieshan', overhang: 1.5, sag: 0.45, upturn: 1.3, sweep: 0.5, segs: 3, ridgeColor: ridge, ridgeEnds: 'dragon', ridgeH: 0.6, wall: wallC });
      });
    }

    // ---- bell tower (east) and drum tower (west), and the first court
    tower(b, [19, 0, 13], 'bell', red, wallC, tile, ridge);
    tower(b, [-19, 0, 13], 'drum', red, wallC, tile, ridge);

    // ---- the hall of the heavenly kings
    {
      const W = KING_X[3] - KING_X[0];
      const D = KING_Z[3] - KING_Z[0];
      b.collider(KING_X[1] - KING_X[0] + 1.0, D + 1.4, { at: [(KING_X[0] + KING_X[1]) / 2 - 0.5, 0, KING_CZ] });
      b.collider(KING_X[3] - KING_X[2] + 1.0, D + 1.4, { at: [(KING_X[2] + KING_X[3]) / 2 + 0.5, 0, KING_CZ] });
      b.group({ at: [0, 0, KING_CZ] }, () => {
        b.terrace(W + 2.4, D + 2.4, 1.2, marble, { stairs: [{ side: '+z', w: 7.4 }, { side: '-z', w: 7.4 }] });
        const br = { size: 0.28, tiers: 2, perBay: 1, only: ['+z'] as '+z'[] };
        const top = hallFrame(b, { xs: KING_X, zs: KING_Z, base: 1.2, colH: 6.2, r: 0.34, timber: red, plaster: wallC, doors: 'boards', windows: 'grid', windowCells: [3, 2], doorBays: 1, openMiddle: true, openBack: true, bracket: br, beamColor: paint, segs: 6 });
        b.panel(3.2, 1.1, P.lacquerBlack, { at: [0, 5.6, KING_Z[3] + 0.22], facing: '+z' });
        strokes(b, [0, 5.72, KING_Z[3] + 0.28], '+z', 3, 0.48, P.gold);
        b.curvedRoof(W, D, 3.5, tile, { at: [0, roofSeat(top, 3.5, 0.45, D / 2, br), 0], ridge: 'x', form: 'xieshan', overhang: 1.7, sag: 0.45, upturn: 1.3, sweep: 0.5, segs: 3, ridgeColor: ridge, ridgeEnds: 'dragon', ridgeH: 0.7, wall: wallC });
      });
    }

    // ---- the second court: the incense burner and two ginkgos (transplanted full grown)
    censer(b, [0, 0, -3], 1.5);
    ginkgo(b, [-11, 0, -2.5], 12.5);
    ginkgo(b, [11, 0, -2.5], 12);

    // ---- the long ranges down each side: guest halls, offices, the refectory
    for (const s of [1, -1]) {
      range(b, [s * 24.2, 0, -12], -s * Math.PI / 2, 28, 5.2, 4.2, 2.6, { wall: wallC, roof: tile, ridge, timber: red, form: 'xieshan', sag: 0.45, upturn: 1.0, sweep: 0.5, overhang: 1.2, ridgeEnds: 'curl', rooms: 4, base: 0.5, segs: 2 });
    }

    // ---- the main hall on its marble terrace
    b.collider(OW + 1.2, OD + 1.2, { at: [0, 0, HALL_CZ] });
    b.group({ at: [0, 0, TERR_CZ] }, () => {
      b.solid(() => {
        b.terrace(TERR_W, TERR_D, BASE, marble, { profile: 'sumeru', stairs: [{ side: '+z', w: 12 }, { side: '-z', w: 5 }], balustrade: marble, top: tint(marble, -0.04) });
        // a carved ramp of marble up the middle of the front stair (the "imperial way")
        b.beam([0, 0.1, TERR_D / 2 + 3.2], [0, BASE + 0.05, TERR_D / 2 - 0.2], 3.0, 0.18, tint(marble, 0.03));
      });
    });
    b.group({ at: [0, 0, HALL_CZ] }, () => {
      const lowBr = { size: 0.28, tiers: 2, perBay: 0, only: ['+z'] as '+z'[] };
      const lowTop = hallFrame(b, { xs: OUT_X, zs: OUT_Z, base: BASE, colH: COLH, r: 0.42, timber: red, plaster: wallC, doors: 'lattice', windows: 'grid', windowCells: [3, 2], doorBays: 1, leaves: 4, bracket: lowBr, beamColor: paint, segs: 6 });
      b.eaveSkirt(CW, CD, AISLE + 1.8, 2.4, tile, { at: [0, lowTop - 0.15, 0], sag: 0.45, upturn: 1.2, sweep: 0.45, ridgeColor: ridge, segs: 3 });
      // the core rises through the lower roof: columns, the wall between the eaves, the plaque
      // (its columns are hidden in the walls: only the corner posts show)
      for (const x of [CORE_X[0], CORE_X[CORE_X.length - 1]]) for (const z of [CORE_Z[0], CORE_Z[CORE_Z.length - 1]]) b.box(0.62, COREH - (lowTop - BASE), 0.62, red, { at: [x, lowTop, z] });
      const clear = lowTop + 2.0;
      const ch = BASE + COREH - 0.5 - clear;
      b.box(CW, ch, 0.36, wallC, { at: [0, clear, CORE_Z[CORE_Z.length - 1]] });
      b.box(CW, ch, 0.36, wallC, { at: [0, clear, CORE_Z[0]] });
      b.sym((s) => b.box(0.36, ch, CD, wallC, { at: [s * CORE_X[CORE_X.length - 1], clear, 0] }));
      for (const z of [CORE_Z[0], CORE_Z[CORE_Z.length - 1]]) b.box(CW + 0.5, 0.5, 0.4, paint, { at: [0, BASE + COREH - 0.5, z] });
      b.sym((s) => b.box(0.4, 0.5, CD + 0.5, paint, { at: [s * CORE_X[CORE_X.length - 1], BASE + COREH - 0.5, 0] }));
      b.panel(3.6, 1.4, P.lacquerBlack, { at: [0, clear + 0.4, CORE_Z[CORE_Z.length - 1] + 0.2], facing: '+z' });
      strokes(b, [0, clear + 0.55, CORE_Z[CORE_Z.length - 1] + 0.26], '+z', 4, 0.55, P.gold);
      b.bracketBand(CW, CD, paint, { at: [0, BASE + COREH, 0], ...UP_BR });
      b.curvedRoof(CW, CD, UP_RISE, tile, { at: [0, UP_Y, 0], ridge: 'x', form: 'xieshan', overhang: 1.8, sag: UP_SAG, upturn: 1.4, sweep: 0.5, segs: 3, ridgeColor: ridge, ridgeEnds: 'dragon', ridgeH: 0.9, ridgeW: 0.5, wall: wallC });
      // a gilt ornament at the middle of the ridge
      b.sphere(0.55, P.gold, { at: [0, UP_Y + UP_RISE + 0.9, 0], segs: 6 });
    });

    // ---- a few lights at night: the lamps by the road, lanterns at the gate and the main hall
    b.sym((s) => {
      b.loose(() => { b.box(0.5, 0.7, 0.5, P.windowLit, { at: [s * 2.6, 4.6, GATE_CZ + GATE_Z[2] + 0.5], jitter: false }); });
      b.light([s * 2.6, 4.4, GATE_CZ + GATE_Z[2] + 1.2], 6, 0xffc070);
    });
    b.light([0, BASE + 2, HALL_CZ + OD / 2 + 3], 9, 0xffd08a);
  },
};
