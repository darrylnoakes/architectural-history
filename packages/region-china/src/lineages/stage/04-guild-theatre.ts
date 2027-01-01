import { P, bays, bracketBandHeight, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lantern, plaque, roofSeat, wall } from './shared';

/*
 * A Qing guild-hall theatre of 1765 (as rebuilt from 1879): a long front range on the street with the
 * gate in the middle, the stage projecting from its back into a paved court under a hip-and-gable
 * roof with a gilded spiral caisson in its ceiling, two-storey galleries down both sides of the court
 * for the members and their guests, and the guild's hall of its patron god at the north end. The
 * cut-away lifts the stage roof to show the caisson.
 */

const CX = 16.9; // half width of the compound
const FZ = 14.6; // centre of the front range
const FD = 2.8; // its depth
const FH = 4.2; // its wall height
const SZF = 6.6; // front of the stage base
const SZB = FZ - FD / 2; // back of the stage = the front range's north wall
const SC = 3.5; // half the stage's column spacing across
const SCZ = (SZF + 0.4 + SZB - 0.4) / 2; // centre of its columns front to back
const SCD = (SZB - 0.4 - (SZF + 0.4)) / 2; // half their spacing front to back
const SB = 1.6; // stage floor
const SCOL = 3.9;
const STAGE_BR = { size: 0.24, tiers: 2, xs: [-SC, SC], zs: [-SCD, SCD], perBay: 3 };
const SBAND = SB + SCOL;
const SROOF = roofSeat(SBAND + bracketBandHeight(STAGE_BR), 2.9, 0.45, SC, STAGE_BR);

const GX = 11.6; // the galleries' court-side column line
const GZ0 = -6.0;
const GZ1 = SZB;
const G1 = 3.3; // gallery upper floor
const G2 = 6.4; // gallery eaves

const HZ = -11.6;
const HXS = bays([3.0, 3.6, 4.4, 3.6, 3.0]);
const HZS = bays([1.6, 2.6, 2.6, 1.6]);
const HW = HXS[5] - HXS[0];
const HD = HZS[4] - HZS[0];
const HB = 0.9;
const HCOL = 4.6;
const HALL_BR = { size: 0.24, tiers: 2, xs: HXS, zs: HZS, perBay: 1 };
const HROOF = roofSeat(HB + HCOL + bracketBandHeight(HALL_BR), 3.3, 0.45, HD / 2, HALL_BR);
const ZBK = -17.1;

/** The spiral caisson (zaojing) in the stage ceiling: rings of gilded brackets stepping up into a dome. */
function caisson(b: Builder, y: number, r: number, gold: number, red: number): void {
  const rings = 6;
  for (let i = 0; i < rings; i++) {
    const r0 = r * (1 - i / (rings + 0.6));
    const r1 = r * (1 - (i + 0.8) / (rings + 0.6));
    b.cyl(r0, 0.3, i % 2 ? red : gold, { at: [0, y + i * 0.28, 0], rTop: r1, segs: 16 });
  }
  // the brackets winding up it in a spiral
  const n = 16;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = t * Math.PI * 4;
    const rr = r * (0.92 - t * 0.75);
    b.box(0.12, 0.14, 0.34, tint(gold, 0.08), { at: [Math.sin(a) * rr, y + 0.1 + t * rings * 0.28, Math.cos(a) * rr], rotY: a + 0.6, jitter: false });
  }
  b.sphere(0.32, gold, { at: [0, y + rings * 0.28 + 0.1, 0], segs: 8 });
}

export const guildTheatre: BuildingDef = {
  id: 'guild-theatre',
  name: 'Guild-hall theatre',
  style: 'Qing, Jiangnan',
  date: '1765, rebuilt from 1879',
  summary:
    'Merchants trading far from home built guild halls (huiguan) in the cities where they did business: a lodging, a counting house, a shrine to the patron god of their province, and a theatre, where they entertained officials and clients and gave plays on the god\'s festivals. ' +
    'The stage projects from the back of the gate range into a paved court, under a hip-and-gable roof with its corners swept high; above the actors\' heads a gilded caisson of brackets spirals up into the roof to throw the voices out. Members sat in two storeys of galleries down the sides of the court, the honoured guests in the hall at the far end. ' +
    'The Shanxi merchants\' hall at Suzhou, founded in 1765, was burnt in the Taiping war of 1860 and rebuilt from 1879, as this one is.',
  materials: ['fir frame lacquered red and dark brown', 'gilded carving', 'granite paving and base', 'whitewashed brick', 'grey clay tiles'],
  modelledOn:
    'The Quanjin Guild Hall of the Shanxi merchants, Suzhou: founded in 1765 by the Bantang outside the Chang Gate, burnt in 1860, rebuilt on its present site from 1879 into the early twentieth century, and since 1986 a museum of opera, now the China Kunqu Museum. The plan of gate, projecting stage, side galleries and hall and the spiral caisson follow it, much reduced; the details are generic.',
  lookFor: [
    {
      label: 'Spiral caisson (zaojing)',
      note: 'Rings of small gilded brackets wind up into a dome in the ceiling over the stage: a sounding board as much as an ornament. Select the theatre to lift the roof and see it.',
      at: [0, SBAND - 0.2, SCZ - 1.2],
    },
    {
      label: 'Thrust stage',
      note: 'The stage stands out into the court, open on three sides, so that the galleries see it from the side and the hall from the front.',
      at: [-SC - 0.4, SB + 0.5, SZF + 0.6],
    },
    {
      label: 'Viewing galleries (kanlou)',
      note: 'Two storeys of galleries down both sides of the court: members and their guests sat upstairs, at the level of the actors, behind red balustrades.',
      at: [-GX - 0.3, G1 + 1.0, 0],
    },
    {
      label: 'Hall of the patron god',
      note: 'The guild\'s main hall faces the stage across the court: the plays were offered to the god enshrined in it, as in a temple. The Shanxi merchants\' god was Guan Yu.',
      at: [0, HB + 2.4, HZ + HD / 2 + 0.3],
    },
    {
      label: 'Gate range',
      note: 'A long, plain front to the street with a tall gate in the middle; the stage is built against the back of it.',
      at: [-3.0, 2.0, FZ + FD / 2 + 0.7],
    },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const red = b.pick([P.lacquerRed, tint(P.lacquerRed, -0.04)]);
    const brown = P.lacquerBrown;
    const gold = tint(P.gold, -0.08);
    const plaster = P.whitewash;
    const stone = P.jinshanGranite;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const jn = { sag: 0.45, sweep: 0.45, ridgeColor: ridge, wall: plaster };

    // ---- the court, paved in granite
    b.box(GX * 2 - 0.4, 0.05, SZF - GZ0 + 1.0, tint(stone, -0.03), { at: [0, 0, (SZF + GZ0) / 2 - 0.5], jitter: false });

    // ---- the front range on the street, with the gate in its middle bay
    b.collider(CX * 2, FD, { at: [0, 0, FZ] });
    b.box(CX * 2, FH, FD, plaster, { at: [0, 0, FZ] });
    b.box(CX * 2 + 0.06, 0.6, FD + 0.06, P.greyBrick, { at: [0, 0, FZ] });
    b.curvedRoof(CX * 2, FD, 1.5, tile, { at: [0, FH, FZ], form: 'yingshan', ridge: 'x', overhang: 0.6, sag: 0.4, upturn: 0.2, sweep: 0.4, ridgeEnds: 'none', ridgeColor: ridge, wall: plaster, segs: 3 });
    b.sym((s) => b.stepGable(FD, FH, FH + 1.5, plaster, { at: [s * (CX - 0.16), 0, FZ], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.4, coping: tile }));
    // the gate: a taller block with a hip-and-gable roof standing forward of the range
    b.group({ at: [0, 0, FZ + 0.3] }, () => {
      b.box(7.6, 5.0, FD + 0.6, plaster, { at: [0, 0, 0] });
      b.box(7.62, 0.6, FD + 0.62, P.greyBrick, { at: [0, 0, 0] });
      b.box(3.2, 3.6, 0.2, stone, { at: [0, 0, FD / 2 + 0.25] }); // the stone door frame
      b.panel(2.5, 3.2, P.lacquerBlack, { at: [0, 0.05, FD / 2 + 0.35], facing: '+z', depth: 0.05 });
      b.panel(0.05, 3.2, tint(P.lacquerBlack, 0.1), { at: [0, 0.05, FD / 2 + 0.35], facing: '+z', depth: 0.07 });
      b.sym((s) => b.cyl(0.38, 0.5, stone, { at: [s * 1.9, 0.5, FD / 2 + 0.6], segs: 8 })); // drum stones
      b.sym((s) => b.box(0.7, 0.5, 0.5, stone, { at: [s * 1.9, 0, FD / 2 + 0.6] }));
      b.box(7.8, 0.3, 0.3, P.greyBrickDark, { at: [0, 4.4, FD / 2 + 0.4] });
      plaque(b, [0, 3.85, FD / 2 + 0.32], '+z', 2.6, 0.55, P.lacquerBlack, P.gold, 4);
      b.curvedRoof(7.6, FD + 0.6, 1.7, tile, { at: [0, 5.0, 0], form: 'xieshan', ridge: 'x', overhang: 0.55, upturn: 0.9, ridgeEnds: 'curl', ridgeH: 0.35, segs: 3, ...jn });
      b.sym((s) => lantern(b, [s * 2.3, 3.0, FD / 2 + 0.9], 0.24, s > 0 ? 3.5 : 0));
    });
    // doorways from the range into the court either side of the stage
    b.sym((s) => b.panel(1.6, 2.6, brown, { at: [s * 6.0, 0, SZB], facing: '-z', depth: 0.05 }));
    b.sym((s) => b.lattice(1.0, 0.8, brown, { at: [s * 6.0, 2.4, FZ + FD / 2], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.windowDark }));

    // ---- the stage: a granite base, red columns, a gilded fringe, the caisson, a roof with swept corners
    b.collider(SC * 2 + 1.2, SZB - SZF, { at: [0, 0, (SZF + SZB) / 2] });
    b.terrace(SC * 2 + 1.2, SZB - SZF, SB, tint(stone, -0.05), { at: [0, 0, (SZF + SZB) / 2], top: tint(P.tungOilWood, 0.02) });
    b.group({ at: [0, 0, SCZ] }, () => {
      b.pillars([-SC, SC], [-SCD, SCD], 0.18, SCOL, red, { at: [0, SB, 0], segs: 6 });
      const beamY = SB + SCOL - 0.34;
      for (const z of [-SCD, SCD]) b.box(SC * 2 + 0.3, 0.34, 0.24, red, { at: [0, beamY, z] });
      for (const x of [-SC, SC]) b.box(0.24, 0.34, SCD * 2 + 0.3, red, { at: [x, beamY, 0] });
      // the carved and gilded fringe (guazi) under the front and side beams
      b.lattice(SC * 2 - 0.4, 0.55, gold, { at: [0, beamY - 0.55, SCD + 0.02], facing: '+z', pattern: 'grid', cells: [10, 2], backing: null });
      b.sym((s) => b.lattice(SCD * 2 - 0.4, 0.55, gold, { at: [s * (SC + 0.02), beamY - 0.55, 0], facing: s > 0 ? '+x' : '-x', pattern: 'grid', cells: [8, 2], backing: null }));
      // the back: a carved screen with the two doors for entering and leaving
      const bz = -SCD;
      b.box(SC * 2, beamY - SB, 0.16, tint(red, -0.08), { at: [0, SB, bz] });
      b.sym((s) => b.box(1.1, 2.3, 0.06, s > 0 ? P.templeYellow : tint(P.doorBlue, 0.15), { at: [s * 2.1, SB, bz + 0.1] }));
      b.box(2.4, 2.0, 0.05, gold, { at: [0, SB + 0.5, bz + 0.1] });
      b.box(2.0, 1.6, 0.05, tint(P.glazeGreen, 0.12), { at: [0, SB + 0.7, bz + 0.13] });
      plaque(b, [0, beamY - 0.9, bz + 0.1], '+z', 2.6, 0.6, P.lacquerBlack, P.gold, 4);
      // a table and two chairs
      b.loose(() => {
        b.box(1.1, 0.85, 0.6, red, { at: [0, SB, -0.4] });
        b.sym((s) => b.box(0.5, 1.0, 0.5, tint(red, -0.06), { at: [s * 1.0, SB, -0.2] }));
      });
      b.figure({ at: [-1.6, SB, 1.4], color: P.templeYellow });
      b.figure({ at: [1.3, SB, 1.0], color: tint(P.lacquerRed, 0.12) });
      // the bracket band, the ceiling and its caisson
      b.bracketBand(SC * 2, SCD * 2, gold, { at: [0, SBAND, 0], ...STAGE_BR, only: ['+z', '+x', '-x'] });
      b.box(SC * 2 + 0.2, 0.12, SCD * 2 + 0.2, tint(red, -0.12), { at: [0, SBAND - 0.12, 0] });
      caisson(b, SBAND, Math.min(SC, SCD) - 0.3, gold, red);
      if (!cutaway) {
        b.curvedRoof(SC * 2, SCD * 2, 2.9, tile, { at: [0, SROOF, 0], form: 'xieshan', ridge: 'x', overhang: 1.2, upturn: 1.5, ridgeEnds: 'curl', ridgeH: 0.45, ...jn });
      }
      b.sym((s) => lantern(b, [s * (SC - 0.2), beamY - 1.2, SCD + 0.1], 0.2, s > 0 ? 4 : 0));
    });

    // ---- the galleries down both sides: open below, a balustraded floor above, a tiled roof
    b.sym((s) => {
      const xo = s * CX; // back wall line
      const xi = s * GX; // court-side column line
      const xm = (xo + xi) / 2;
      const len = GZ1 - GZ0;
      const zm = (GZ0 + GZ1) / 2;
      b.collider(0.5, len, { at: [xo, 0, zm] });
      b.box(0.4, G2, len, plaster, { at: [xo - s * 0.2, 0, zm] });
      b.box(Math.abs(xo - xi), 0.25, len, stone, { at: [xm, 0, zm] });
      for (const z of linspaceIn(GZ0, GZ1, 6)) {
        b.cyl(0.15, G2, brown, { at: [xi, 0.25, z], segs: 6 });
      }
      // the floor of the upper gallery, its balustrade and the beam at the eaves
      b.box(Math.abs(xo - xi) + 0.2, 0.22, len, tint(brown, 0.08), { at: [xm - s * 0.1, G1, zm] });
      b.box(0.14, 0.95, len, red, { at: [xi - s * 0.25, G1 + 0.22, zm] });
      b.box(0.24, 0.1, len, tint(red, 0.05), { at: [xi - s * 0.25, G1 + 1.17, zm] });
      b.box(0.24, 0.3, len + 0.2, brown, { at: [xi, G2 - 0.05, zm] });
      // lattice partitions at the back of the upper floor, and doors below
      for (const z of spread(3, GZ0, GZ1)) {
        b.lattice(2.6, 1.8, brown, { at: [xo - s * 0.42, G1 + 0.7, z], facing: s > 0 ? '-x' : '+x', pattern: 'bars', cells: [9, 1] });
        b.panel(1.2, 2.2, brown, { at: [xo - s * 0.42, 0.25, z], facing: s > 0 ? '-x' : '+x', depth: 0.05 });
      }
      // guests upstairs
      for (const z of [-2.0, 2.4]) b.figure({ at: [xi + s * 1.2, G1 + 0.22, z + s * 0.6], color: b.pick([tint(P.doorBlue, 0.2), tint(P.lacquerBrown, 0.2), P.shellWindow]) });
      b.curvedRoof(Math.abs(xo - xi), len, 1.9, tile, { at: [xm, G2 + 0.15, zm], form: 'xuanshan', ridge: 'z', overhang: 0.5, verge: 0.35, sag: 0.4, upturn: 0.15, sweep: 0.4, ridgeEnds: 'none', ridgeColor: ridge, wall: plaster, segs: 3 });
      lantern(b, [xi + s * 0.1, 2.0, 1.0], 0.18, s > 0 ? 3 : 0);
    });

    // ---- the back of the compound
    wall(b, -CX, ZBK, CX, ZBK, 4.6, plaster);
    b.sym((s) => wall(b, s * CX, ZBK, s * CX, GZ0, 4.6, plaster));

    // ---- the guild's hall: five bays on a terrace, brackets and a hip-and-gable roof with dragon ends
    b.collider(HW + 1.6, HD + 1.6, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(HW + 1.6, HD + 1.6, HB, tint(stone, -0.04), { stairs: [{ side: '+z', w: 4.4 }], top: stone });
      b.pillars(HXS, [HZS[4]], 0.22, HCOL, red, { at: [0, HB, 0], segs: 6 });
      const beamY = HB + HCOL - 0.38;
      for (const z of [HZS[0], HZS[4]]) b.box(HW + 0.3, 0.38, 0.26, red, { at: [0, beamY, z] });
      for (const x of [HXS[0], HXS[5]]) b.box(0.26, 0.38, HD + 0.3, red, { at: [x, beamY, 0] });
      const wH = beamY - HB;
      b.box(HW, wH, 0.3, plaster, { at: [0, HB, HZS[0]] });
      b.sym((s) => b.box(0.3, wH, HD - 1.6, plaster, { at: [s * HXS[5], HB, -0.8] }));
      // the front, set back behind a veranda: lattice doors in the three middle bays, windows in the end bays
      const fz = HZS[3];
      for (let i = 0; i < 5; i++) {
        const x0 = HXS[i];
        const x1 = HXS[i + 1];
        const n = i === 2 ? 4 : i === 1 || i === 3 ? 2 : 0;
        if (n) {
          for (const x of spread(n, x0, x1)) b.lattice((x1 - x0 - 0.2) / n, 3.0, brown, { at: [x, HB, fz], facing: '+z', pattern: 'grid', cells: [2, 7], lower: 0.34 });
        } else {
          b.box(x1 - x0, 1.0, 0.24, P.greyBrick, { at: [(x0 + x1) / 2, HB, fz] });
          b.lattice(x1 - x0 - 0.3, 2.0, brown, { at: [(x0 + x1) / 2, HB + 1.0, fz], facing: '+z', pattern: 'grid', cells: [4, 4], backing: P.shellWindow });
        }
        b.box(x1 - x0, wH - 3.0, 0.2, tint(brown, 0.05), { at: [(x0 + x1) / 2, HB + 3.0, fz - 0.08] });
      }
      b.bracketBand(HW, HD, red, { at: [0, HB + HCOL, 0], ...HALL_BR, only: ['+z'] });
      b.curvedRoof(HW, HD, 3.3, tile, { at: [0, HROOF, 0], form: 'xieshan', overhang: 1.15, upturn: 1.4, ridgeEnds: 'dragon', ridgeH: 0.55, ...jn });
      plaque(b, [0, beamY - 0.75, fz + 0.12], '+z', 2.4, 0.7, P.lacquerBlack, P.gold, 4);
    });
    // an incense burner in front of the hall
    b.box(0.8, 0.5, 0.8, stone, { at: [0, 0, -4.2] });
    b.cyl(0.44, 0.6, P.bronze, { at: [0, 0.5, -4.2], rTop: 0.52, segs: 8 });
    b.cone(0.5, 0.6, P.bronze, { at: [0, 1.1, -4.2], segs: 6 });
  },
};

/** n points from a to b inclusive. */
function linspaceIn(a: number, b: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
}
