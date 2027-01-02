import { P, bays, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { SILK, drawloom, plaque } from './shared';

/*
 * The imperial weaving bureau, about 1400: an official gate on the street, a front court, the office
 * hall on its platform, and down both sides of the compound long, tall loom sheds full of drawlooms;
 * behind the hall a yard of dye vats and drying poles and a storehouse along the back wall. Plain
 * grey roofs throughout: hip-and-gable on the gate and the hall, flush gables on the sheds. The
 * cut-away takes the roof off the east loom shed (built last).
 */

const GZ = 8.4; // the gate's middle line, where the front wall meets it
const SHED = { x0: 10.8, x1: 17.4, z0: -12.4, z1: 7.4, H: 4.6 };

function loomShed(b: Builder, side: 1 | -1, timber: number, plaster: number): void {
  const { x0, x1, z0, z1, H } = SHED;
  const xi = side * x0; // the wall to the court
  const xo = side * x1; // the outer wall
  const xc = (xi + xo) / 2;
  const L = z1 - z0;
  const zc = (z0 + z1) / 2;
  const w = x1 - x0;
  b.box(w, H, 0.3, plaster, { at: [xc, 0, z0 + 0.15] });
  b.box(w, H, 0.3, plaster, { at: [xc, 0, z1 - 0.15] });
  b.box(0.3, H, L, plaster, { at: [xo - side * 0.15, 0, zc] });
  b.box(0.3, H, L, plaster, { at: [xi + side * 0.15, 0, zc] });
  b.box(0.36, 0.5, L + 0.06, P.greyBrick, { at: [xi + side * 0.15, 0, zc] });
  // tall barred windows toward the court, for light on the looms, and a door at each end
  const face = side > 0 ? '-x' : '+x';
  for (const z of linspace(4, z0 + 2.6, z1 - 2.6)) {
    b.lattice(2.6, 1.9, timber, { at: [xi - side * 0.02, 1.4, z], facing: face, pattern: 'bars', cells: [7, 1], backing: P.paperWindow });
  }
  for (const z of [z0 + 5.03, z1 - 5.03]) b.panel(1.3, 2.3, tint(timber, -0.06), { at: [xi - side * 0.02, 0, z], facing: face });
  // small high vents in the outer wall
  for (const z of linspace(4, z0 + 3, z1 - 3)) b.panel(0.9, 0.5, P.windowDark, { at: [xo + side * 0.02, 3.4, z], facing: side > 0 ? '+x' : '-x' });
}

export const weavingBureau: BuildingDef = {
  id: 'weaving-bureau',
  name: 'Imperial weaving bureau',
  style: 'Ming, official works',
  date: 'c. 1400',
  summary:
    'The Ming state did not only tax silk: it made it. Early in the dynasty it set up a dyeing and weaving bureau (zhiranju) in Suzhou, one of several in Jiangnan, where artisans registered to the state wove the satins and figured silks of court robes and official gifts. ' +
    'It looks like any office of the state: a gate with plaques on the street, a hall where the officials sat, and courts behind, all under plain grey roofs, but the long ranges down its sides are loom sheds, built tall for drawlooms. ' +
    'Under the Qing the work went on in the Suzhou Weaving Bureau (zhizao), from the 1640s, whose commissioners also reported to the emperor on the province. By then most Suzhou silk was woven by private households and workshops.',
  materials: ['China fir frame', 'grey brick and whitewash', 'grey clay tiles', 'granite', 'paper-backed lattice'],
  modelledOn:
    'Generic. The Ming Suzhou bureau’s founding year is given differently by different sources (early in the Hongwu reign); nothing of it stands. The Qing Suzhou Weaving Bureau’s site is now a school, which keeps the garden rock called Ruiyun Peak',
  lookFor: [
    { label: 'Official gate', note: 'A three-bay gate hall with a hip-and-gable roof, a board with the bureau’s name over the doors and plaques at the sides, as at any office of the state.', at: [0, 5.6, 11.2] },
    { label: 'Loom sheds', note: 'Long ranges as tall as a two-storey house but of one storey, lit by rows of barred windows, each holding a line of drawlooms.', at: [-14.1, 5.8, 0] },
    { label: 'Drawlooms', note: 'In the open shed, looms with a tower for the drawboy: the bureau wove the figured satins and brocades of court dress.', at: [14.2, 3.6, 2] },
    { label: 'Office hall', note: 'The hall on its platform where the officials in charge received orders, kept the accounts and checked the finished bolts.', at: [0, 3.5, 2.6] },
    { label: 'Dye vats', note: 'Big glazed jars in the back yard for dyeing the yarn before it is woven; the colours of court silk were regulated.', at: [-4.5, 1.2, -7.6] },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, 0.03)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const stone = P.jinshanGranite;
    const jn = { sag: 0.4, upturn: 1.0, sweep: 0.5, overhang: 1.1, ridgeColor: P.greyTileLight, ridgeEnds: 'curl' as const, wall: plaster };

    // ---- the ground: paved courts and the axis walk
    b.box(35.4, 0.04, 21.4, tint(P.paving, -0.04), { at: [0, 0, -2.2], jitter: false });
    b.box(3.0, 0.07, 3.6, P.jinshanGranite, { at: [0, 0, 4.4], jitter: false });

    // ---- the compound wall along the front (either side of the gate) and the back; the sheds close the sides
    const wh = 3.6;
    b.sym((s) => {
      b.box(SHED.x1 - 4.9, wh, 0.4, plaster, { at: [s * (4.9 + SHED.x1) / 2, 0, GZ] });
      b.coping(SHED.x1 - 4.9, 0.4, tile, { at: [s * (4.9 + SHED.x1) / 2, wh, GZ], ridge: P.greyTileLight });
      b.box(0.4, wh, GZ - SHED.z1, plaster, { at: [s * (SHED.x1 - 0.2), 0, (GZ + SHED.z1) / 2] });
    });
    b.box(SHED.x0 * 2, wh, 0.4, plaster, { at: [0, 0, -12.6 + 0.2] });
    b.coping(SHED.x0 * 2, 0.4, tile, { at: [0, wh, -12.4] });

    // ---- the gate hall: three bays, doors on the middle line, a hip-and-gable roof
    const gx = bays([2.9, 3.6, 2.9]);
    const gz = [GZ - 2, GZ + 2];
    b.terrace(10.6, 5.0, 0.45, stone, { at: [0, 0, GZ], stairs: [{ side: '+z', w: 3.4 }, { side: '-z', w: 3.4 }] });
    b.pillars(gx, gz, 0.2, 4.0, timber, { at: [0, 0.45, 0], baseH: 0.16 });
    b.pillars([gx[1], gx[2]], [GZ], 0.2, 4.0, timber, { at: [0, 0.45, 0], baseH: 0.16 });
    for (const z of gz) b.box(9.7, 0.4, 0.3, timber, { at: [0, 4.1, z] });
    b.sym((s) => b.box(0.3, 0.4, 4.3, timber, { at: [s * gx[3], 4.1, GZ] }));
    b.sym((s) => b.box(0.3, 3.65, 4.0, plaster, { at: [s * gx[3], 0.45, GZ] }));
    b.sym((s) => b.box(2.6, 3.65, 0.3, plaster, { at: [s * (gx[2] + 1.45), 0.45, GZ] }));
    b.panel(3.2, 3.2, P.lacquerBlack, { at: [0, 0.45, GZ + 0.15], facing: '+z' });
    b.panel(3.2, 3.2, P.lacquerBlack, { at: [0, 0.45, GZ - 0.15], facing: '-z' });
    for (const x of [-0.8, 0.8]) for (const y of [1.3, 2.0, 2.7]) b.sphere(0.06, P.gold, { at: [x, 0.45 + y, GZ + 0.24], segs: 4 });
    plaque(b, 2.6, 0.7, P.lacquerBlack, P.gold, { at: [0, 3.75, GZ + 0.2], facing: '+z', n: 4 });
    b.sym((s) => plaque(b, 0.5, 2.0, P.lacquerBlack, P.gold, { at: [s * 2.35, 1.2, GZ + 0.2], facing: '+z', n: 4, vertical: true }));
    b.curvedRoof(9.4, 4.0, 1.9, tile, { at: [0, 4.5, GZ], form: 'xieshan', ...jn, overhang: 1.0, upturn: 0.8, gableAt: 0.45, segs: 3 });
    // a pair of paper lanterns at the gate
    b.loose(() => {
      b.sym((s) => {
        b.cyl(0.24, 0.5, P.windowLit, { at: [s * 1.95, 3.3, GZ + 2.05], segs: 8, rTop: 0.2 });
        b.box(0.04, 0.3, 0.04, P.lacquerBlack, { at: [s * 1.95, 3.8, GZ + 2.05] });
      });
    });
    b.light([0, 0, GZ + 3.2], 4.5, 0xffb060);

    // ---- the office hall on its platform, three bays, lattice across the front
    const hx = bays([3.4, 4.2, 3.4]);
    const hz = [-4.9, 1.9];
    const base = 0.7;
    const colH = 3.9;
    b.terrace(12.6, 8.4, base, stone, { at: [0, 0, -1.5], stairs: [{ side: '+z', w: 3.6 }] });
    b.pillars(hx, hz, 0.2, colH, timber, { at: [0, base, 0], only: 'perimeter' });
    for (const z of hz) b.box(11.3, 0.36, 0.28, timber, { at: [0, base + colH - 0.36, z] });
    b.box(11, colH - 0.36, 0.28, plaster, { at: [0, base, hz[0]] });
    b.sym((s) => b.box(0.28, colH - 0.36, 6.8, plaster, { at: [s * hx[3], base, -1.5] }));
    for (const x of spread(6, hx[1], hx[2])) b.lattice(4.0 / 6, 2.8, timber, { at: [x, base, hz[1]], facing: '+z', pattern: 'grid', lower: 0.35, cells: [3, 9] });
    b.sym((s) => {
      const cx = s * (hx[2] + hx[3]) / 2;
      b.box(3.2, 0.9, 0.24, P.greyBrick, { at: [cx, base, hz[1]] });
      for (const x of spread(2, cx - 1.6, cx + 1.6)) b.lattice(1.5, 1.9, timber, { at: [x, base + 0.9, hz[1]], facing: '+z', pattern: 'grid', cells: [5, 6], backing: P.shellWindow });
    });
    b.box(11, colH - 0.36 - 2.8, 0.24, plaster, { at: [0, base + 2.8, hz[1]] });
    plaque(b, 2.2, 0.55, P.lacquerBlack, P.gold, { at: [0, base + colH - 0.3, hz[1] + 0.32], facing: '+z', n: 3 });
    b.curvedRoof(11, 6.8, 2.5, tile, { at: [0, base + colH, -1.5], form: 'xieshan', ...jn });

    // ---- the west loom shed (the east one, built the same, stands at the end: its roof comes off in the cut-away)
    loomShed(b, -1, timber, plaster);

    // ---- the back yard: dye vats and drying poles; the storehouse along the back wall
    for (const [x, c] of [[-6, 0x2f466b], [-3, 0x9c3a2e], [3, 0xd6a536], [6, 0x2f466b]] as [number, number][]) {
      b.cyl(0.75, 1.0, tint(P.mud, -0.08), { at: [x, 0, -7.2], segs: 9, rTop: 0.65 });
      b.cyl(0.6, 0.03, c, { at: [x, 0.98, -7.2], segs: 9 });
    }
    b.sym((s) => b.box(0.1, 2.6, 0.1, P.bamboo, { at: [s * 8.2, 0, -6.4] }));
    b.box(16.6, 0.07, 0.07, P.bamboo, { at: [0, 2.6, -6.4] });
    b.loose(() => {
      for (const [i, c] of [0x2f466b, SILK, 0x9c3a2e, 0x2f466b, 0xd6a536, SILK, 0x3f7a55, 0x2f466b].entries()) {
        b.box(0.3, 1.1, 0.06, c, { at: [-6.5 + i * 1.85, 1.5, -6.4] });
      }
    });
    const sz = -10.4;
    b.box(16, 3.4, 4, plaster, { at: [0, 0, sz] });
    b.box(16.1, 0.45, 4.1, P.greyBrick, { at: [0, 0, sz] });
    b.curvedRoof(16, 4, 1.4, tile, { at: [0, 3.4, sz], form: 'yingshan', sag: 0.35, overhang: 0.5, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    for (const x of [-5, 0, 5]) b.panel(1.4, 2.2, tint(timber, -0.05), { at: [x, 0, sz + 2], facing: '+z' });
    for (const x of [-2.5, 2.5]) b.panel(0.8, 0.5, P.windowDark, { at: [x, 2.4, sz + 2], facing: '+z' });

    // ---- two trees in the front court
    b.sym((s) => b.tree(6.5, { at: [s * 6.8, 0, 4.6], kind: 'round', color: P.leafDark }));

    // colliders
    b.sym((s) => b.collider(SHED.x1 - SHED.x0, SHED.z1 - SHED.z0, { at: [s * (SHED.x0 + SHED.x1) / 2, 0, (SHED.z0 + SHED.z1) / 2] }));
    b.collider(12.6, 8.4, { at: [0, 0, -1.5] });
    b.collider(16, 4, { at: [0, 0, sz] });
    b.sym((s) => b.collider(SHED.x1 - 4.9, 0.4, { at: [s * (4.9 + SHED.x1) / 2, 0, GZ] }));
    b.sym((s) => b.collider(2.6, 0.4, { at: [s * (gx[2] + 1.45), 0, GZ] }));

    // ---- the west shed's roof, then the east shed, its looms and its roof (off in the cut-away)
    const roofShed = (side: 1 | -1) =>
      b.curvedRoof(SHED.x1 - SHED.x0, SHED.z1 - SHED.z0, 2.3, tile, {
        at: [side * (SHED.x0 + SHED.x1) / 2, SHED.H, (SHED.z0 + SHED.z1) / 2],
        form: 'yingshan',
        ridge: 'z',
        sag: 0.35,
        overhang: 0.5,
        ridgeEnds: 'none',
        ridgeColor: P.greyTileLight,
        wall: plaster,
        segs: 3,
      });
    roofShed(-1);
    loomShed(b, 1, timber, plaster);
    for (const z of [-8.5, -3, 2.5]) drawloom(b, [14.05, 0, z], -Math.PI / 2, P.tungOilWood, SILK, true);
    if (!b.cutaway) roofShed(1);
  },
};
