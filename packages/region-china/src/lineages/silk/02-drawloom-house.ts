import { P, bays, spread, tint, type BuildingDef } from '@ah/kit';
import { SILK, drawloom, plaque } from './shared';

/*
 * A Song weaving household, about 1145: the family's three-bay house at the back of a yard, and on
 * the east side the loom room, built tall under its own raised roof to take a drawloom with the
 * drawboy sitting in its tower. A roofed gate on the street. The cut-away takes the loom room's roof
 * off (it is built last, so nothing else changes).
 */

const LX = 8.5; // the loom room
const LZ = -4.2;
const LW = 6.4;
const LD = 9.6;
const LH = 4.8;

export const drawloomHouse: BuildingDef = {
  id: 'drawloom-house',
  name: 'Drawloom house',
  style: 'Southern Song, town house',
  date: 'c. 1145',
  summary:
    'After the court settled at Hangzhou in 1138, Jiangnan became the richest silk country in China, and figured silks, brocades and gauzes were woven in town households for the market and for tax. ' +
    'Figured silk needs a drawloom: a long frame with a tower in the middle, where a drawboy sits pulling the cords of the pattern harness, lifting the right warp threads for each pass of the shuttle while the weaver below works the treadles and the batten. ' +
    'The loom stands about four metres high, so the loom room is built taller than the house, under a roof of its own. ' +
    'The evidence is the Gengzhi tu, pictures of tilling and weaving that Lou Shou presented to the emperor Gaozong about 1145, known only from later copies, which show the drawloom with its drawboy.',
  materials: ['China fir frame', 'lime plaster on wattle and brick', 'grey clay tiles', 'paper-backed lattice', 'granite'],
  modelledOn:
    'Generic. The drawloom follows the weaving scenes of the Gengzhi tu (Lou Shou, about 1145, in later copies); the house follows Song paintings and the Song rules that kept commoners’ houses plain, with no bracket sets or painted decoration',
  influences: ['sumptuary-law'],
  lookFor: [
    { label: 'Drawloom (hualouji)', note: 'The loom with a “flower tower”: the warp runs from the beam at the back to the weaver at the front, and the pattern harness hangs from the tower above it.', at: [LX, 2.0, LZ + 1.8] },
    { label: 'Drawboy', note: 'A second weaver, often a boy, sits high in the tower and pulls the cords of the pattern in order, pass after pass.', at: [LX, 3.6, LZ - 1.0] },
    { label: 'Raised loom room', note: 'Built half again as tall as the house beside it, so the loom and its tower fit under the roof.', at: [LX + LW / 2 + 0.2, LH + 1.2, LZ + 2] },
    { label: 'Lattice doors', note: 'The front of the house is all lattice leaves backed with paper, which can be lifted out in summer.', at: [-4, 2.0, -2.6] },
    { label: 'Flared eaves', note: 'Song roofs are steeper than Tang ones, and even a plain gabled house lifts a little at the ends of its eaves.', at: [-11.2, 4.0, -1.6] },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, P.tungOilWood, tint(P.lacquerBrown, 0.04)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const roofO = { sag: 0.3, upturn: 0.3, sweep: 0.7, overhang: 1.0, verge: 0.5, ridgeEnds: 'curl' as const, ridgeH: 0.3, ridgeColor: P.greyTileLight, wall: plaster, segs: 3 };

    // ---- the yard: beaten earth and a brick path; the enclosing wall with its gate on the street
    b.box(27, 0.03, 21, tint(P.earth, 0.1), { at: [0, 0, -1], jitter: false });
    b.box(2.0, 0.05, 11.5, P.greyBrick, { at: [-4, 0, 3.2], jitter: false });
    const wz = 9.3, wh = 2.8;
    for (const [x0, x1] of [[-13.5, -5.6], [-2.4, 13.5]]) b.box(x1 - x0, wh, 0.35, plaster, { at: [(x0 + x1) / 2, 0, wz] });
    b.box(0.35, wh, 21, plaster, { at: [-13.5, 0, -1.2] });
    b.box(0.35, wh, 21, plaster, { at: [13.5, 0, -1.2] });
    b.box(27.35, wh, 0.35, plaster, { at: [0, 0, -11.7] });
    for (const [x, z, len, rot] of [[-9.55, wz, 7.9, 0], [5.55, wz, 15.9, 0], [-13.5, -1.2, 21, Math.PI / 2], [13.5, -1.2, 21, Math.PI / 2], [0, -11.7, 27.3, 0]] as [number, number, number, number][]) {
      b.coping(len, 0.35, tile, { at: [x, wh, z], rotY: rot, ridge: P.greyTileLight, curl: false });
    }
    // the gate: a small roofed gateway of one bay
    b.pillars([-5.4, -2.6], [wz - 0.6, wz + 0.6], 0.13, 2.9, timber, { baseH: 0.15 });
    b.box(3.2, 0.25, 1.5, timber, { at: [-4, 2.9, wz] });
    b.curvedRoof(2.8, 1.2, 1.0, tile, { at: [-4, 3.15, wz], form: 'xuanshan', ...roofO, overhang: 0.7, verge: 0.4, upturn: 0.2, ridgeEnds: 'none' });
    b.panel(2.4, 2.6, tint(timber, -0.06), { at: [-4, 0, wz - 0.05], facing: '+z' });
    plaque(b, 1.0, 0.32, P.lacquerBlack, P.gold, { at: [-4, 2.5, wz + 0.62], facing: '+z', n: 2 });

    // ---- the house: three bays, columns on stone bases, lattice across the front, a plain gabled roof
    const hx = -4, hz = -6.3;
    const xs = bays([3.6, 4.4, 3.6]).map((x) => x + hx);
    const zs = [hz - 3, hz + 3];
    const HW = xs[3] - xs[0];
    const H = 3.4;
    b.box(HW + 1.6, 0.35, 7.6, P.jinshanGranite, { at: [hx, 0, hz] });
    b.box(2.0, 0.17, 0.6, P.jinshanGranite, { at: [hx, 0, hz + 4.1] });
    b.pillars(xs, zs, 0.16, H, timber, { at: [0, 0.35, 0], baseH: 0.12 });
    b.box(HW + 0.3, 0.3, 0.24, timber, { at: [hx, 0.35 + H - 0.3, zs[1]] });
    b.box(HW, H - 0.3, 0.25, plaster, { at: [hx, 0.35, zs[0]] });
    b.sym((s) => b.box(0.25, H - 0.3, 6, plaster, { at: [hx + s * (HW / 2), 0.35, hz] }));
    for (const x of spread(4, xs[1], xs[2])) b.lattice(4.2 / 4, 2.5, timber, { at: [x, 0.35, zs[1]], facing: '+z', pattern: 'grid', lower: 0.35, cells: [4, 9] });
    for (const i of [0, 2]) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      b.box(3.4, 0.95, 0.22, plaster, { at: [cx, 0.35, zs[1]] });
      for (const x of spread(2, xs[i], xs[i + 1])) b.lattice(1.6, 1.55, timber, { at: [x, 1.3, zs[1]], facing: '+z', pattern: 'diamond', cells: [5, 5] });
    }
    b.box(HW, 0.4, 0.22, plaster, { at: [hx, 0.35 + 2.65, zs[1]] });
    b.panel(1.0, 0.8, P.windowDark, { at: [hx, 1.6, zs[0] - 0.13], facing: '-z' });
    b.curvedRoof(HW, 6, 2.0, tile, { at: [hx, 0.35 + H, hz], form: 'xuanshan', ...roofO });

    // ---- the loom room: walls to 4.8 m, a high lattice window to the yard, a tall lattice door at the south end
    b.box(LW + 0.8, 0.3, LD + 0.8, P.jinshanGranite, { at: [LX, 0, LZ] });
    b.box(0.25, LH, LD, plaster, { at: [LX + LW / 2, 0.3, LZ] });
    b.box(LW, LH, 0.25, plaster, { at: [LX, 0.3, LZ - LD / 2] });
    b.box(0.25, LH, LD, plaster, { at: [LX - LW / 2, 0.3, LZ] });
    b.box(LW, LH - 3.0, 0.25, plaster, { at: [LX, 0.3 + 3.0, LZ + LD / 2] });
    b.sym((s) => b.box(1.5, 3.0, 0.25, plaster, { at: [LX + s * (LW / 2 - 0.75), 0.3, LZ + LD / 2] }));
    for (const x of spread(3, LX - 1.7, LX + 1.7)) b.lattice(1.1, 2.9, timber, { at: [x, 0.3, LZ + LD / 2], facing: '+z', pattern: 'grid', lower: 0.3, cells: [4, 11] });
    for (const z of [LZ - 2.6, LZ + 1.4]) b.lattice(2.6, 1.3, timber, { at: [LX - LW / 2 - 0.13, 2.9, z], facing: '-x', pattern: 'grid', cells: [9, 4] });
    b.lattice(2.2, 1.1, timber, { at: [LX + LW / 2 + 0.13, 3.1, LZ - 1.0], facing: '+x', pattern: 'bars', cells: [8, 1] });
    for (const x of [LX - LW / 2, LX + LW / 2]) for (const z of [LZ - LD / 2, LZ + LD / 2]) b.box(0.3, LH, 0.3, timber, { at: [x, 0.3, z] });
    b.box(LW + 0.3, 0.3, 0.3, timber, { at: [LX, 0.3 + LH - 0.3, LZ + LD / 2] });
    // the loom inside, its weaver toward the light of the south door
    drawloom(b, [LX, 0.3, LZ - 0.1], 0, P.tungOilWood, SILK);

    // ---- in the yard: a well, skeins of dyed silk drying on a bamboo pole, a winding wheel
    b.cyl(0.6, 0.6, P.jinshanGranite, { at: [-9, 0, 3], segs: 8 });
    b.cyl(0.42, 0.02, P.windowDark, { at: [-9, 0.6, 3], segs: 8 });
    b.loose(() => {
      b.sym((s) => b.box(0.1, 2.2, 0.1, P.bamboo, { at: [1.0 + s * 2.2, 0, 4.5] }));
      b.box(4.8, 0.06, 0.06, P.bamboo, { at: [1.0, 2.2, 4.5] });
    });
    const dyes = [0x9c3a2e, 0x2f466b, 0xd6a536, SILK, 0x3f7a55, 0x9c3a2e];
    b.loose(() => { dyes.forEach((c, i) => b.box(0.22, 0.95, 0.06, c, { at: [-0.9 + i * 0.75, 1.25, 4.5] })); });
    b.loose(() => {
      b.sym((s) => b.box(0.08, 1.1, 0.08, timber, { at: [3.6, 0, 1.5 + s * 0.3] }));
      b.log(0.45, 0.12, tint(timber, 0.08), { at: [3.6, 0.65, 1.5], axis: 'x', segs: 8 });
      b.box(0.5, 0.45, 0.35, timber, { at: [2.8, 0, 1.5] });
    });

    b.collider(HW + 1.6, 7.6, { at: [hx, 0, hz] });
    b.collider(LW + 0.8, LD + 0.8, { at: [LX, 0, LZ] });

    // ---- the loom room's raised roof, left off in the cut-away to show the loom (built last)
    if (!b.cutaway) {
      b.curvedRoof(LW, LD, 2.3, tile, { at: [LX, 0.3 + LH, LZ], form: 'xuanshan', ridge: 'z', ...roofO, upturn: 0.15, ridgeEnds: 'none' });
    }
  },
};
