import { P, bays, bracketBandHeight, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { lantern, plaque, roofSeat, roundTree, wall } from './shared';

/*
 * A Yuan temple stage of about 1300: a square timber pavilion on a stone base 1.5 m high at the south
 * end of a temple court, its back to the street and its open front facing the god's hall across the
 * court, so that the god watched the play with the villagers. Four corner columns, a massive lintel,
 * big bracket sets, a hip-and-gable roof. Galleries along the court walls, a stele, an incense burner.
 */

const SZ = 11.7; // centre of the stage
const SC = 3.8; // half the column spacing (7.6 m square)
const BASE = 1.5;
const COLH = 4.0;
const STAGE_BR = { size: 0.46, tiers: 2, xs: [-SC, SC], zs: [-SC, SC], perBay: 1 };
const STAGE_BAND = BASE + COLH + 0.62; // on top of the great lintel
const STAGE_ROOF = roofSeat(STAGE_BAND + bracketBandHeight(STAGE_BR), 3.0, 0.28, SC, STAGE_BR);

const HZ = -11; // centre of the god's hall
const HXS = bays([3.4, 4.2, 3.4]);
const HZS = bays([1.8, 3.6, 1.8]);
const HW = HXS[3] - HXS[0];
const HD = HZS[3] - HZS[0];
const HB = 0.9;
const HCOL = 4.0;
const HALL_BR = { size: 0.32, tiers: 2, xs: HXS, zs: HZS, perBay: 1 };
const HALL_ROOF = roofSeat(HB + HCOL + bracketBandHeight(HALL_BR), 2.8, 0.3, HD / 2, HALL_BR);

const CX = 17.45; // compound wall, half width
const ZF = 16.6; // front wall, in line with the back of the stage base
const ZBK = -17.4;

export const templeStage: BuildingDef = {
  id: 'temple-stage',
  name: 'Temple stage (wutai)',
  style: 'Yuan',
  date: 'c. 1300',
  summary:
    'Under the Yuan, plays with sung arias (zaju) became the great popular art, and temples built permanent stages for the festivals of their gods. The stage stands at the south end of the court with its back to the street and its open front facing the god\'s hall, so that the god in the hall is the guest of honour and the villagers stand in the court between. ' +
    'It is a square pavilion on a high stone base: four corner columns carry a great lintel, a ring of big bracket sets and a broad hip-and-gable roof. The back is walled, and a curtain hung across the rear divides the stage from the dressing space behind. ' +
    'Yuan stages survive only in southern Shanxi, far to the north; Jiangnan temples had stages too, but few if any older than the Qing still stand.',
  materials: ['timber frame', 'stone base', 'lime-plastered brick walls', 'grey clay tiles', 'a painted cloth curtain'],
  modelledOn:
    'Generic. The stage follows the Yuan stages of southern Shanxi, above all that of the Niuwang (Ox King) Temple at Weicun near Linfen, built in 1283 and recorded as repaired in 1321; the troupe\'s curtain with its painted valance is taken from the mural of a theatre company dated 1324 in the Guangsheng Temple, Hongtong, Shanxi. None of this is Jiangnan.',
  lookFor: [
    {
      label: 'Stage open on three sides',
      note: 'Only the back is walled: the audience stands round the front and sides in the court, below the level of the actors\' feet.',
      at: [-SC - 0.3, BASE + 1.6, SZ - SC + 0.6],
    },
    {
      label: 'Great lintel (da\'e)',
      note: 'A beam as deep as a man\'s forearm is long spans the whole front between the corner columns, so no column blocks the view of the stage.',
      at: [0, BASE + COLH + 0.3, SZ - SC - 0.3],
    },
    {
      label: 'Big bracket sets',
      note: 'Large, widely spaced sets of blocks and arms carry the deep eaves of the heavy hip-and-gable roof, as on the temple halls of the time.',
      at: [-SC + 1.3, STAGE_BAND + 0.4, SZ - SC - 0.6],
    },
    {
      label: 'Curtain and valance',
      note: 'A cloth hung across the back third of the stage hides the players waiting to go on; a mural of 1324 shows one with the troupe\'s name on the valance.',
      at: [1.4, BASE + 2.4, SZ + 1.2],
    },
    {
      label: 'God\'s hall',
      note: 'The stage faces the hall of the god whose festival the plays honour: the performance was an offering, and the god its first spectator.',
      at: [0, HB + 2.6, HZ + HD / 2 + 0.4],
    },
  ],
  build(b) {
    const timber = b.pick([mix(P.lacquerRed, P.intonacoSienna, 0.5), mix(P.lacquerRed, P.lacquerBrown, 0.4)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const stone = P.jinshanGranite;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const curtain = b.pick([tint(P.doorBlue, 0.12), tint(P.glazeGreen, 0.05)]);
    const valance = b.pick([P.lacquerRed, P.templeYellow]);

    // ---- the court: beaten earth with a stone path from the stage to the hall
    b.box(CX * 2 - 0.4, 0.03, ZF - ZBK - 0.4, mix(P.earth, P.gravel, 0.45), { at: [0, 0, (ZF + ZBK) / 2], jitter: false });
    b.box(2.4, 0.06, 12.6, stone, { at: [0, 0, -0.1] });

    // ---- the compound wall: the back of the stage is part of its front, a gate either side of it
    const wh = 3.4;
    wall(b, -CX, ZBK, CX, ZBK, wh, plaster);
    wall(b, -CX, ZBK, -CX, ZF, wh, plaster);
    wall(b, CX, ZBK, CX, ZF, wh, plaster);
    b.sym((s) => {
      wall(b, s * 4.9, ZF, s * 9.6, ZF, wh, plaster);
      wall(b, s * 12.4, ZF, s * CX, ZF, wh, plaster);
      // the side gates: a pair of red leaves under a small tiled roof
      b.group({ at: [s * 11, 0, ZF] }, () => {
        b.box(0.5, 3.6, 0.6, plaster, { at: [-1.25, 0, 0] });
        b.box(0.5, 3.6, 0.6, plaster, { at: [1.25, 0, 0] });
        b.box(2.0, 0.4, 0.5, timber, { at: [0, 2.7, 0] });
        b.panel(0.95, 2.6, P.lacquerRed, { at: [-0.5, 0.05, 0.25], facing: '+z', depth: 0.05 });
        b.panel(0.95, 2.6, P.lacquerRed, { at: [0.5, 0.05, 0.25], facing: '+z', depth: 0.05 });
        b.box(2.0, 0.6, 0.5, plaster, { at: [0, 3.1, 0] });
        b.curvedRoof(3.0, 0.9, 0.7, tile, { at: [0, 3.7, 0], form: 'xuanshan', ridge: 'x', overhang: 0.5, verge: 0.25, sag: 0.3, upturn: 0.2, ridgeEnds: 'none', ridgeH: 0.22, ridgeColor: ridge, segs: 2, wall: plaster });
      });
    });

    // ---- the galleries along the side walls, where the women and the elders watched from the shade
    b.sym((s) => {
      const gx = s * (CX - 0.2);
      const z0 = -5.6;
      const z1 = 6.4;
      b.box(2.8, 0.3, z1 - z0, stone, { at: [s * (CX - 1.6), 0, (z0 + z1) / 2] });
      for (const z of spread(5, z0, z1)) b.cyl(0.14, 2.6, timber, { at: [s * (CX - 2.7), 0.3, z], segs: 6 });
      b.box(0.2, 0.26, z1 - z0, timber, { at: [s * (CX - 2.7), 2.75, (z0 + z1) / 2] });
      b.eaveSkirt(0.4, z1 - z0, 2.7, 0.7, tile, { at: [gx, 2.85, (z0 + z1) / 2], only: [s > 0 ? '-x' : '+x'], sag: 0.3, upturn: 0.25, ridgeColor: ridge, segs: 2 });
    });

    // ---- the stage
    b.collider(9.6, 9.2, { at: [0, 0, SZ] });
    b.group({ at: [0, 0, SZ] }, () => {
      // the stone base, with a flight up at the back corner for the players
      b.terrace(9.6, 9.2, BASE, tint(stone, -0.06), { top: stone, stairs: [{ side: '+x', w: 1.3, at: -2.6 }] });
      b.box(SC * 2 + 0.5, 0.05, SC * 2 + 0.5, tint(P.tungOilWood, 0.05), { at: [0, BASE, 0], jitter: false });
      // four corner columns of square-cut stone and timber, and the great lintel round the top
      for (const x of [-SC, SC]) for (const z of [-SC, SC]) {
        b.box(0.62, 0.3, 0.62, stone, { at: [x, BASE, z] });
        b.cyl(0.3, COLH, timber, { at: [x, BASE + 0.3, z], segs: 8 });
      }
      for (const z of [-SC, SC]) b.box(SC * 2 + 0.9, 0.62, 0.46, timber, { at: [0, BASE + COLH, z] });
      for (const x of [-SC, SC]) b.box(0.46, 0.62, SC * 2 + 0.9, timber, { at: [x, BASE + COLH, 0] });
      b.bracketBand(SC * 2, SC * 2, timber, { at: [0, STAGE_BAND, 0], ...STAGE_BR });
      // the back wall, and the back part of the side walls
      const wy = BASE;
      const wH = COLH + 0.3;
      b.box(SC * 2, wH, 0.4, plaster, { at: [0, wy, SC] });
      b.sym((s) => {
        b.box(0.36, wH, 2.6, plaster, { at: [s * SC, wy, SC - 1.3] });
        b.box(0.6, wH, 0.5, plaster, { at: [s * (SC + 0.1), wy, SC - 2.55] }); // the splayed ends of the side walls
      });
      // the curtain across the back third, with two openings, and the troupe's valance above
      b.loose(() => {
        b.sym((s) => b.box(2.6, 2.7, 0.05, curtain, { at: [s * 2.25, wy + 0.25, 1.2] }));
        b.box(1.5, 2.95, 0.05, tint(curtain, -0.06), { at: [0, wy, 1.22] });
        b.box(SC * 2 - 0.4, 0.75, 0.06, valance, { at: [0, wy + 2.95, 1.2] });
        plaque(b, [0, wy + 3.0, 1.15], '-z', 2.2, 0.6, tint(valance, -0.08), P.lacquerBlack, 4);
      });
      b.box(SC * 2 - 0.3, 0.12, 0.12, timber, { at: [0, wy + 3.7, 1.2] });
      // the musicians at the side and a table and two chairs, the whole of the scenery
      b.loose(() => {
        b.box(1.1, 0.8, 0.6, tint(P.lacquerBrown, 0.05), { at: [0, wy, -0.4] });
        b.sym((s) => b.box(0.5, 0.9, 0.5, tint(P.lacquerBrown, 0.08), { at: [s * 1.0, wy, -0.2] }));
        b.cyl(0.34, 0.45, P.lacquerRed, { at: [-2.9, wy, 0.5], segs: 8 });
      });
      b.figure({ at: [1.6, wy, -1.6], color: tint(P.lacquerRed, 0.1) });
      b.figure({ at: [-1.2, wy, -2.4], color: tint(P.templeYellow, -0.05) });
      // the roof
      b.curvedRoof(SC * 2, SC * 2, 3.0, tile, {
        at: [0, STAGE_ROOF, 0],
        form: 'xieshan',
        ridge: 'x',
        overhang: 1.5,
        sag: 0.28,
        upturn: 0.75,
        sweep: 0.75,
        reach: 0.3,
        gableAt: 0.45,
        ridgeEnds: 'owl',
        ridgeH: 0.5,
        ridgeColor: ridge,
        wall: plaster,
      });
      // festival lanterns hung from the lintel
      b.sym((s) => lantern(b, [s * 2.6, BASE + COLH - 0.9, -SC - 0.05], 0.2, s > 0 ? 4 : 0));
      b.loose(() => { b.sym((s) => b.box(0.04, 0.5, 0.04, P.lacquerBlack, { at: [s * 2.6, BASE + COLH - 0.5, -SC - 0.05], jitter: false })); });
    });

    // ---- the court: an incense burner, a stele on its tortoise, two old cypresses
    b.box(0.8, 0.5, 0.8, stone, { at: [0, 0, -4.2] });
    b.cyl(0.42, 0.55, P.bronze, { at: [0, 0.5, -4.2], rTop: 0.5, segs: 8 });
    b.cyl(0.08, 0.2, P.bronze, { at: [0, 1.05, -4.2], segs: 5 });
    b.lasting(() => {
      b.group({ at: [9.2, 0, -5.4] }, () => {
        b.blob(0.8, tint(stone, -0.08), { at: [0, 0.35, 0], stretch: [1.0, 0.55, 1.5] });
        b.box(1.1, 2.4, 0.3, tint(stone, -0.04), { at: [0, 0.6, 0] });
        b.box(1.25, 0.5, 0.36, tint(stone, -0.06), { at: [0, 3.0, 0] });
      });
    });
    b.tree(9, { at: [-8.6, 0, -4.8], kind: 'conifer', color: P.leafDark });
    b.tree(8, { at: [12.8, 0, -12.6], kind: 'conifer', color: P.leafDark });
    roundTree(b, [-13.8, 0, -13.2], 7);

    // ---- the god's hall: three bays on a low platform, facing the stage across the court
    b.collider(HW + 2, HD + 2, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(HW + 2, HD + 2, HB, tint(stone, -0.04), { stairs: [{ side: '+z', w: 3.6 }], top: stone });
      b.pillars(HXS, HZS, 0.24, HCOL, timber, { at: [0, HB, 0], only: 'perimeter', segs: 6 });
      const beamY = HB + HCOL - 0.36;
      for (const z of [HZS[0], HZS[3]]) b.box(HW + 0.3, 0.36, 0.26, timber, { at: [0, beamY, z] });
      for (const x of [HXS[0], HXS[3]]) b.box(0.26, 0.36, HD + 0.3, timber, { at: [x, beamY, 0] });
      const wH = beamY - HB;
      b.box(HW, wH, 0.3, plaster, { at: [0, HB, HZS[0]] });
      b.sym((s) => b.box(0.3, wH, HD - HZS[3] + HZS[2], plaster, { at: [s * HXS[3], HB, (HZS[0] + HZS[2]) / 2] }));
      // the front wall behind a shallow porch: lattice doors in the middle bay, barred windows either side
      const fz = HZS[2];
      for (const x of spread(4, HXS[1], HXS[2])) b.lattice((HXS[2] - HXS[1] - 0.2) / 4, 2.8, timber, { at: [x, HB, fz], facing: '+z', pattern: 'grid', cells: [3, 9], lower: 0.35 });
      b.sym((s) => {
        const x0 = s > 0 ? HXS[2] : HXS[0];
        const x1 = s > 0 ? HXS[3] : HXS[1];
        b.box(x1 - x0, wH, 0.26, plaster, { at: [(x0 + x1) / 2, HB, fz - 0.05] });
        b.lattice(2.2, 1.4, timber, { at: [(x0 + x1) / 2, HB + 1.1, fz + 0.08], facing: '+z', pattern: 'bars', cells: [9, 1], backing: P.windowDark });
      });
      b.box(HXS[2] - HXS[1], wH - 2.8, 0.26, plaster, { at: [0, HB + 2.8, fz - 0.05] });
      b.bracketBand(HW, HD, timber, { at: [0, HB + HCOL, 0], ...HALL_BR, only: ['+z'] });
      b.curvedRoof(HW, HD, 2.8, tile, {
        at: [0, HALL_ROOF, 0],
        form: 'xieshan',
        overhang: 1.4,
        sag: 0.3,
        upturn: 0.7,
        sweep: 0.7,
        reach: 0.3,
        ridgeEnds: 'owl',
        ridgeH: 0.45,
        ridgeColor: ridge,
        wall: plaster,
      });
      // the plaque under the eave, and the god inside on his altar
      plaque(b, [0, HB + HCOL - 1.0, fz + 0.15], '+z', 1.6, 0.6, P.lacquerBlack, P.gold, 3);
      b.loose(() => {
        b.box(3.0, 1.0, 1.4, tint(P.lacquerRed, -0.1), { at: [0, HB, -1.2] });
        b.cyl(0.5, 1.3, P.templeYellow, { at: [0, HB + 1.0, -1.4], rTop: 0.35, segs: 6 });
        b.sphere(0.28, P.gold, { at: [0, HB + 2.55, -1.4], segs: 6 });
      });
    });
  },
};
