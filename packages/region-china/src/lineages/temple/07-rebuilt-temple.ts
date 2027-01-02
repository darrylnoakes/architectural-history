import { P, bays, bracketBandHeight, linspace, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { buddha, censer, ginkgo, hallFrame, range, roofSeat, strokes, wall } from './shared';

/*
 * The temple rebuilt after the Taiping war, about 1880: a white-and-ochre screen wall at the street,
 * an ochre compound wall written with the name of the Buddha in huge strokes, a gate hall, then the
 * main hall, single-eaved but tall, with the steep roof and sharply raised corners of late-Qing
 * Jiangnan and a lattice front behind an open veranda; a two-storey sutra library at the back.
 * Revisions: 1966, closed and used as a workshop, slogans painted over the ochre; 1980, reopened.
 */

const CX = 19.4;
const ZF = 24.5; // the front wall with the gate
const ZBK = -31;
const ZS_SCREEN = 30.6; // the screen wall across the street front
const XS = bays([3.4, 3.8, 5.2, 3.8, 3.4]);
const ZS = bays([2.6, 3.8, 3.8, 2.4]); // the last bay is the open veranda
const W = XS[5] - XS[0]; // 19.6
const D = ZS[4] - ZS[0]; // 12.6
const HZ = -2;
const BASE = 1.0;
const COLH = 5.3;
const RISE = 4.6;
const SAG = 0.5;
const BR = { size: 0.24, tiers: 2, perBay: 2, xs: XS, zs: ZS, only: ['+z'] as ('+z')[] };
const ROOF_Y = roofSeat(BASE + COLH + bracketBandHeight(BR), RISE, SAG, D / 2, BR);
const LIB_Z = -24;

/** A red slogan band with white strokes, painted over a wall in 1966. */
function slogan(b: Builder, at: [number, number, number], len: number, h: number, facing: '+z' | '+x' | '-x'): void {
  const ang = { '+z': 0, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[facing];
  b.group({ at, rotY: ang }, () => {
    b.panel(len, h, P.sloganRed, { depth: 0.07, jitter: false });
    strokes(b, [0, h * 0.14, 0.08], '+z', Math.max(2, Math.floor(len / (h * 0.95))), h * 0.68, P.white);
  });
}

export const rebuiltTemple: BuildingDef = {
  id: 'rebuilt-temple',
  name: 'Temple rebuilt after the Taiping war',
  style: 'Late Qing, Jiangnan',
  date: 'c. 1880',
  summary:
    'The Ming temple burnt in 1860, and in the decades after the war abbots raised money from merchants and officials and rebuilt, often grander than before. ' +
    'The new halls have the steepest roofs of all, their corners flung up in the late-Qing Jiangnan manner, fronts of lattice behind an open veranda, and dark chestnut timber; the compound wall is washed ochre and written with the name of the Buddha in characters taller than a man, and a white-and-ochre screen wall faces the gate across the street. ' +
    'Many of the older temple halls a visitor sees in Jiangnan today are buildings of these years, standing on sites that claim a founding fifteen centuries earlier.',
  materials: ['timber frame (fir), lacquered dark brown', 'brick walls, limewashed and ochre-washed', 'grey clay tiles', 'granite'],
  modelledOn:
    'Generic. The ochre walls written with the name of the Buddha, the screen wall and the steep upswept roofs follow Xiyuan Temple, Suzhou, burnt in 1860 and rebuilt after the war in the Tongzhi and Guangxu reigns, and Hanshan Temple, Suzhou, whose older halls date mostly from its rebuilding of 1906 to 1911.',
  revisions: [
    {
      year: 1966,
      note: 'In 1966 the temple was closed, the monks sent away and the images taken out and broken; the halls became a workshop and store, and slogans were painted in red over the ochre walls.',
    },
    {
      year: 1980,
      note: 'From the late 1970s temples were allowed to reopen. In 1980 the monks returned, the slogans were painted out, the walls washed ochre again and new images installed.',
    },
  ],
  lookFor: [
    { label: 'Screen wall (zhaobi)', note: 'A free-standing wall facing the gate across the street, white framed in ochre, that kept the gate from looking straight out at the world.', at: [0, 3.2, ZS_SCREEN + 0.45] },
    { label: 'The name of the Buddha', note: 'Huge characters on the ochre wall, usually "Namo Amituofo" (homage to Amitabha Buddha); here shown as abstract strokes.', at: [-12, 2.6, ZF + 0.35] },
    { label: 'Raised corners', note: 'The late-Qing Jiangnan roof: very steep, deeply sagging, the corners flung up higher than on any earlier hall.', at: [W / 2 + 2.0, ROOF_Y + 1.0, HZ + D / 2 + 2.0] },
    { label: 'Lattice front and veranda', note: 'A wall of lattice doors and windows, set back behind an open veranda under the eave.', at: [XS[1] + 1.9, BASE + 2.0, HZ + ZS[3] + 0.3] },
    { label: 'Sutra library', note: 'A two-storey hall at the back with a gallery on the upper floor, where the temple kept its scriptures.', at: [7, 6.0, LIB_Z + 4.6] },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.03)]);
    const ochre = P.templeYellow;
    const plaster = P.whitewash;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const stone = P.jinshanGranite;
    const roofCurve = { sag: SAG, upturn: 1.6, sweep: 0.4, reach: 0.15 };

    // ---- paving
    b.box(2 * CX - 0.6, 0.03, ZF - ZBK - 0.6, mix(stone, P.gravel, 0.4), { at: [0, 0, (ZF + ZBK) / 2] });
    b.box(3.4, 0.06, ZF - 4 - (HZ + D / 2 + 3), stone, { at: [0, 0, (ZF - 4 + HZ + D / 2 + 3) / 2] });
    b.box(2 * CX, 0.04, ZS_SCREEN - ZF, mix(stone, P.gravel, 0.25), { at: [0, 0, (ZS_SCREEN + ZF) / 2] });

    // ---- the screen wall across the street front: white panel framed in ochre, a tiled coping
    b.collider(15, 0.9, { at: [0, 0, ZS_SCREEN] });
    b.group({ at: [0, 0, ZS_SCREEN] }, () => {
      b.box(15, 0.6, 1.0, P.greyBrick);
      b.box(14.4, 4.6, 0.8, ochre, { at: [0, 0.6, 0] });
      b.panel(10.4, 3.0, plaster, { at: [0, 1.4, 0.4], depth: 0.05 });
      b.panel(10.4, 3.0, plaster, { at: [0, 1.4, -0.4], facing: '-z', depth: 0.05 });
      b.panel(2.0, 2.0, ochre, { at: [0, 1.9, -0.45], facing: '-z', shape: 'circle', depth: 0.06 });
      b.coping(14.6, 0.8, tile, { at: [0, 5.2, 0], ridge, overhang: 0.35, rise: 0.4 });
    });

    // ---- the ochre compound wall, with the name of the Buddha on the front
    const wh = 4.6;
    wall(b, -CX, ZF, -6.2, ZF, wh, ochre, { t: 0.5, base: P.greyBrick });
    wall(b, 6.2, ZF, CX, ZF, wh, ochre, { t: 0.5, base: P.greyBrick });
    wall(b, -CX, ZBK, CX, ZBK, wh, ochre, { t: 0.5 });
    wall(b, -CX, ZBK, -CX, ZF - 0.3, wh, ochre, { t: 0.5 });
    wall(b, CX, ZBK, CX, ZF - 0.3, wh, ochre, { t: 0.5 });
    b.sym((s) => strokes(b, [s * 12.6, 0.9, ZF + 0.26], '+z', 3, 2.5, P.lacquerBlack));

    // ---- the gate hall: one tall arched gate in an ochre front, round windows either side
    b.collider(12.4, 6, { at: [0, 0, ZF - 2.4] });
    b.group({ at: [0, 0, ZF - 2.4] }, () => {
      b.terrace(12.4, 6, 0.5, stone, { stairs: [{ side: '-z', w: 3.6 }] });
      b.archWall(12, 4.8, 0.6, ochre, { at: [0, 0.5, 2.4], openings: 1, openW: 2.6, openH: 3.6, shape: 'round' });
      b.box(2.9, 0.4, 0.7, stone, { at: [0, 0.5, 2.4] });
      b.sym((s) => b.lattice(1.5, 1.5, P.greyBrick, { at: [s * 3.8, 2.0, 2.72], facing: '+z', shape: 'circle', pattern: 'ice', backing: P.windowDark, seed: 4 }));
      b.panel(2.6, 0.85, P.lacquerBlack, { at: [0, 4.0, 2.72], facing: '+z' });
      strokes(b, [0, 4.1, 2.78], '+z', 3, 0.5, P.gold);
      const xs = bays([3.6, 4.4, 3.6]);
      b.pillars(xs, [-2.4], 0.22, 4.6, timber, { at: [0, 0.5, 0], segs: 6 });
      b.box(12, 0.4, 0.3, timber, { at: [0, 4.7, -2.4] });
      b.sym((s) => b.box(0.4, 4.6, 4.8, ochre, { at: [s * 5.8, 0.5, 0] }));
      b.curvedRoof(11.6, 4.8, 3.0, tile, { at: [0, 5.3, 0], form: 'xieshan', overhang: 1.1, ...roofCurve, upturn: 1.3, segs: 3, ridgeColor: ridge, ridgeEnds: 'curl', ridgeH: 0.5, wall: plaster });
    });
    // lanterns at the gate
    b.sym((s) => {
      b.loose(() => {
        b.box(0.1, 0.5, 0.1, timber, { at: [s * 2.2, 3.4, ZF + 0.45] });
        b.cyl(0.26, 0.55, P.windowLit, { at: [s * 2.2, 2.85, ZF + 0.45], segs: 6 });
      });
    });
    b.light([0, 0, ZF + 1.5], 4.5, 0xffb060);

    // ---- the court: a tall incense burner and two ginkgos
    censer(b, [0, 0, 11], 1.4);
    ginkgo(b, [-9, 0, 15.5], 14.5);
    ginkgo(b, [9, 0, 15.5], 13.5);

    // ---- the main hall: five bays, an open veranda, single eave, very steep and upswept
    b.collider(W + 2.6, D + 2.6, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(W + 2.6, D + 2.6, BASE, tint(stone, -0.04), { stairs: [{ side: '+z', w: 5.2 }], balustrade: tint(stone, 0.06), top: stone });
      hallFrame(b, {
        xs: XS,
        zs: ZS,
        base: BASE,
        colH: COLH,
        r: 0.22,
        timber,
        plaster,
        doorZ: ZS[3],
        doors: 'lattice',
        windows: 'grid',
        doorBays: 1,
        bracket: BR,
        segs: 6,
      });
      b.curvedRoof(W, D, RISE, tile, { at: [0, ROOF_Y, 0], ridge: 'x', form: 'xieshan', overhang: 1.4, ...roofCurve, ridgeColor: ridge, ridgeEnds: 'curl', ridgeH: 0.75, wall: plaster });
      // the ornament in the middle of the ridge
      const top = ROOF_Y + RISE + 0.18 + 0.55;
      b.box(1.2, 0.7, 0.4, ridge, { at: [0, top - 0.1, 0] });
      b.cone(0.55, 0.7, ridge, { at: [0, top + 0.6, 0], segs: 4 });
      b.sphere(0.18, P.gold, { at: [0, top + 1.35, 0], segs: 6 });
      b.panel(3.0, 1.0, P.lacquerBlack, { at: [0, BASE + COLH - 1.45, ZS[3] + 0.16], facing: '+z' });
      strokes(b, [0, BASE + COLH - 1.35, ZS[3] + 0.22], '+z', 4, 0.48, P.gold);
    });

    // ---- the sutra library at the back: two storeys, a gallery and a pent eave between the floors
    b.collider(23, 7.4, { at: [0, 0, LIB_Z] });
    b.group({ at: [0, 0, LIB_Z] }, () => {
      const lw = 23, ld = 7.0, h1 = 3.8, h2 = 3.3;
      b.box(lw + 0.8, 0.5, ld + 0.8, stone);
      b.box(lw, h1 + h2, ld, plaster, { at: [0, 0.5, 0] });
      const xs = spread(7, -lw / 2, lw / 2);
      for (const x of linspace(8, -lw / 2, lw / 2)) b.box(0.3, h1 + h2, 0.3, timber, { at: [x, 0.5, ld / 2 + 0.05] });
      xs.forEach((x, i) => {
        if (i % 2 === 1) b.panel(1.5, 2.4, timber, { at: [x, 0.5, ld / 2], facing: '+z' });
        else {
          b.panel(1.6, 1.3, timber, { at: [x, 1.5, ld / 2], facing: '+z', depth: 0.04 });
          b.panel(1.4, 1.1, P.paperWindow, { at: [x, 1.6, ld / 2], facing: '+z', depth: 0.06 });
        }
        if (i >= 2 && i <= 4) b.lattice(1.8, 1.6, timber, { at: [x, 0.5 + h1 + 0.9, ld / 2], facing: '+z', pattern: 'grid', cells: [4, 3] });
        else {
          b.panel(1.8, 1.6, timber, { at: [x, 0.5 + h1 + 0.9, ld / 2], facing: '+z', depth: 0.04 });
          b.panel(1.6, 1.4, P.paperWindow, { at: [x, 0.5 + h1 + 1.0, ld / 2], facing: '+z', depth: 0.06 });
        }
      });
      // the pent eave between the floors, and the gallery railing above it
      b.eaveSkirt(lw, ld, 1.3, 0.7, tile, { at: [0, 0.5 + h1 - 0.25, 0], only: ['+z'], sag: 0.4, upturn: 0.6, sweep: 0.4, ridgeColor: ridge, segs: 2 });
      b.box(lw, 0.12, 1.0, timber, { at: [0, 0.5 + h1 + 0.5, ld / 2 + 0.55] });
      b.box(lw, 0.55, 0.06, P.lacquerRed, { at: [0, 0.5 + h1 + 0.62, ld / 2 + 1.0] });
      b.curvedRoof(lw, ld, 3.0, tile, { at: [0, 0.5 + h1 + h2, 0], ridge: 'x', form: 'xieshan', overhang: 1.1, sag: SAG, upturn: 1.3, sweep: 0.4, segs: 3, ridgeColor: ridge, ridgeEnds: 'curl', ridgeH: 0.5, wall: plaster });
    });

    // ---- 1966: closed and used as a workshop; slogans over the ochre (built last, as altered)
    const closed = b.since(1966) && !b.since(1980);
    if (closed) {
      b.sym((s) => slogan(b, [s * 12.6, 1.1, ZF + 0.3], 10.4, 1.6, '+z'));
      slogan(b, [-CX + 0.3, 1.6, 4], 18, 1.4, '+x');
      // crates and a cart in the court, a board over the gate plaque
      b.panel(2.8, 0.95, P.sloganRed, { at: [0, 4.0, ZF - 2.4 + 2.8], facing: '+z', depth: 0.1, jitter: false });
      b.loose(() => { for (const [x, z] of [[-6, 6], [-5, 7.4], [6.5, 5.5]] as [number, number][]) b.box(1.2, 0.9, 1.0, P.pine, { at: [x, 0, z], jitter: false }); });
      range(b, [12.5, 0, -14], -Math.PI / 2, 6, 3, 2.6, 0.5, { wall: P.greyBrick, timber: P.pine, form: 'xuanshan', sag: 0, overhang: 0.3, rooms: 1, segs: 2, roof: P.concreteDark });
    }
    // the image in the hall: gone from 1966, a new one from 1980 (only seen in the cut-away)
    if (b.cutaway && !closed) buddha(b, [0, BASE, HZ - 1.6], 1.2);
  },
};
