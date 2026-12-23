import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { laneSide, pave, vegetables } from './shared';

const xs = bays([3.2, 3.9, 3.2]); // three bays: the commoner's limit
const W = xs[3] - xs[0];
const D = 6.0; // four purlins deep
const HZC = -3.4; // centre line of the hall
const BASE = 0.45; // its earth platform, faced in brick
const COL = 3.5;
const GZ = 13.6; // centre line of the gate-room

export const wardHouse: BuildingDef = {
  id: 'ward-house',
  name: 'House in a walled ward',
  style: 'Tang',
  date: 'c. 700',
  summary:
    'The Tang city is divided into walled wards (fang) whose gates, by the rules, shut at the evening drum, and this house stands inside one: its gate opens on the ward’s lane, never on the street outside, and the ward’s wall of rammed earth runs past the end of its vegetable plot. ' +
    'By the Tang building rules a commoner’s hall may be three bays wide and four rafter spans (jia) deep, and his gate-room one bay: so a low three-bay hall faces south across a yard behind a one-bay gate. ' +
    'Red-brown columns and beams stand against white plaster, the windows are of plain upright bars, and a low tiled roof with deep eaves has the first slight lift at its corners; brackets were not for commoners. ' +
    'Nothing of the kind survives in Jiangnan: the house follows the Dunhuang murals, the Tang regulations and the excavated wards of Chang’an.',
  materials: ['timber frame painted red-brown', 'white lime plaster on earth and brick', 'grey tile'],
  modelledOn:
    'Houses in the Dunhuang cave murals, the Tang rules on the size of commoners’ houses, and excavations of the walled wards of Chang’an (Xi’an). Not a Jiangnan building: none of this date survives there.',
  lookFor: [
    { label: 'Three bays, no brackets', note: 'Four columns across the front make three bays, the most a commoner was allowed; the beam rests straight on the columns with no bracket sets.', at: [xs[1], BASE + COL - 0.2, HZC + D / 2 + 0.25] },
    { label: 'Straight-barred windows', note: 'Upright square bars set close together and backed with paper: the window of the Tang, before lattice patterns spread under the Song.', at: [xs[0] + 1.6, BASE + 1.8, HZC + D / 2 + 0.1] },
    { label: 'Low roof, deep eaves', note: 'The roof is low-pitched and runs far out beyond the walls, with only a slight lift at the corners: the Tang manner.', at: [xs[3] + 1.2, BASE + COL + 0.1, HZC + D / 2 + 1.3] },
    { label: 'Gate-room', note: 'A single bay with doors through it, the only way in, and it opens on the ward’s lane: a commoner might not cut a gate through the ward wall to the street.', at: [0, 2.6, GZ + 1.6] },
    { label: 'Kitchen garden', note: 'Behind the hall, a kitchen shed and beds of vegetables run back to the ward’s wall of rammed earth (in the town, the wall along the canal or the street behind).', at: [-2.6, 0.6, -10.6] },
  ],
  build(b) {
    const s = laneSide(b);
    const red = mix(P.lacquerRed, P.lacquerBrown, b.range(0.35, 0.55));
    const plaster = tint(P.whitewash, b.range(-0.04, 0));
    b.range(-0.03, 0.03); // (once the tint of a length of ward wall here; still drawn, so the rest of the house is as it was)
    const tile = P.greyTile;
    const tang = { sag: 0.2, upturn: 0.28, sweep: 1, reach: 0.4, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, ridgeH: 0.34 };

    // ---- the yard of beaten earth, paved with brick on the path from gate to hall
    pave(b, 13.4, GZ - 1.6 - (HZC + D / 2), tint(P.earth, 0.05), [0, 0, (GZ - 1.6 + HZC + D / 2) / 2]);
    pave(b, 1.6, GZ - 1.6 - (HZC + D / 2) - 1.2, P.greyBrick, [0, 0, (GZ - 1.6 + HZC + D / 2 + 1.2) / 2], 0.02);

    // ---- the hall: platform, columns, the beam on the column tops, white walls between
    const hf = HZC + D / 2;
    const hb = HZC - D / 2;
    b.terrace(W + 1.4, D + 1.4, BASE, tint(P.greyBrick, 0.05), { at: [0, 0, HZC], stairs: [{ side: '+z', w: 2.4 }], top: tint(P.greyBrick, 0.1) });
    b.pillars(xs, [hb, hf], 0.18, COL, red, { at: [0, BASE, 0], base: P.jinshanGranite, baseH: 0.15, segs: 8 });
    b.pillars([xs[0], xs[3]], [HZC], 0.18, COL, red, { at: [0, BASE, 0], base: null });
    const beamY = BASE + COL - 0.32;
    for (const z of [hf, hb]) b.box(W + 0.4, 0.32, 0.26, red, { at: [0, beamY, z] });
    b.sym((k) => b.box(0.26, 0.32, D + 0.4, red, { at: [k * W / 2, beamY, HZC] }));
    const wh = beamY - BASE;
    b.box(W - 0.2, wh, 0.24, plaster, { at: [0, BASE, hb] });
    b.sym((k) => b.box(0.24, wh, D - 0.2, plaster, { at: [k * W / 2, BASE, HZC] }));
    // the front: board doors in the middle bay, barred windows over plaster in the side bays
    const mid = xs[2] - xs[1] - 0.3;
    b.box(mid, wh, 0.12, tint(red, -0.08), { at: [0, BASE, hf - 0.02] });
    b.panel(0.04, wh - 0.6, tint(red, -0.25), { at: [0, BASE, hf + 0.04], facing: '+z', depth: 0.03 });
    b.panel(mid, 0.6, plaster, { at: [0, beamY - 0.6, hf + 0.04], facing: '+z', depth: 0.03 });
    for (const k of [-1, 1]) {
      const x0 = k < 0 ? xs[0] : xs[2];
      const x1 = k < 0 ? xs[1] : xs[3];
      const bw = x1 - x0 - 0.3;
      const cx = (x0 + x1) / 2;
      b.box(bw, wh, 0.2, plaster, { at: [cx, BASE, hf] });
      b.lattice(bw * 0.72, 1.05, red, { at: [cx, BASE + 1.25, hf + 0.1], facing: '+z', pattern: 'bars', cells: [9, 1], backing: P.paperWindow, bar: 0.06 });
    }
    // a small barred window at the back
    b.lattice(1.3, 0.7, red, { at: [-s * xs[2], BASE + 1.6, hb - 0.12], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.paperWindow, bar: 0.06 });
    // the roof: overhanging gables, low, deep eaves, a first lift at the corners
    b.curvedRoof(W, D, 1.35, tile, { at: [0, beamY + 0.32, HZC], form: 'xuanshan', overhang: 1.5, verge: 0.7, wall: plaster, ...tang });

    // ---- the gate-room on the lane: one bay, two purlins deep, in a plastered wall along the front
    const gw = 3.4;
    const gd = 3.2;
    const gh = 2.9;
    b.terrace(gw + 0.6, gd + 0.4, 0.25, P.greyBrick, { at: [0, 0, GZ], stairs: [{ side: '+z', w: 1.8 }, { side: '-z', w: 1.8 }] });
    b.sym((k) => b.box(0.3, gh, gd, plaster, { at: [k * gw / 2, 0.25, GZ] }));
    for (const k of [-1, 1]) for (const z of [GZ - gd / 2, GZ + gd / 2]) b.cyl(0.15, gh, red, { at: [k * gw / 2, 0.25, z], segs: 8 });
    b.box(gw + 0.3, 0.28, 0.24, red, { at: [0, gh - 0.03, GZ + gd / 2] });
    b.box(gw + 0.3, 0.28, 0.24, red, { at: [0, gh - 0.03, GZ - gd / 2] });
    b.box(gw - 0.4, 2.2, 0.1, tint(red, -0.06), { at: [0, 0.25, GZ] });
    b.box(0.03, 2.2, 0.16, tint(red, -0.25), { at: [0, 0.25, GZ], jitter: false });
    b.curvedRoof(gw, gd, 0.85, tile, { at: [0, gh + 0.25, GZ], form: 'xuanshan', overhang: 1.0, verge: 0.5, wall: plaster, ...tang, upturn: 0.15 });
    // the yard wall along the lane either side of the gate, capped with tiles
    const fwH = 2.5;
    b.sym((k) => {
      const a = gw / 2 + 0.15;
      const c = 6.9;
      b.box(c - a, fwH, 0.4, plaster, { at: [k * (a + c) / 2, 0, GZ] });
      b.box(c - a, 0.3, 0.42, tint(P.greyBrick, -0.05), { at: [k * (a + c) / 2, 0, GZ] });
      b.coping(c - a, 0.4, tile, { at: [k * (a + c) / 2, fwH, GZ], ridge: P.greyTileLight, curl: false });
    });
    // blank side walls of the yard, shared with the neighbours
    b.sym((k) => {
      const z0 = hf - 0.6;
      const z1 = GZ - 0.2;
      b.box(0.35, fwH, z1 - z0, plaster, { at: [k * 6.8, 0, (z0 + z1) / 2] });
      b.coping(z1 - z0, 0.35, tile, { at: [k * 6.8, fwH, (z0 + z1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    });

    // ---- the yard: a well, a tree, a bench of stone
    b.box(0.9, 0.5, 0.9, P.greyBrick, { at: [s * 3.6, 0, 6.6] });
    b.box(0.55, 0.02, 0.55, P.windowDark, { at: [s * 3.6, 0.5, 6.6], jitter: false, glow: false });
    b.tree(b.range(4.6, 5.6), { at: [-s * 4.2, 0, 8.4], kind: 'round', color: b.pick([P.leaf, P.leafDark]) });
    b.box(1.6, 0.42, 0.45, P.jinshanGranite, { at: [-s * 3.4, 0, 3.4] });

    // ---- behind the hall: a kitchen shed, a vegetable plot and the ward wall
    const kx = s * 4.4;
    const kz = -11.0;
    b.box(4.0, 2.5, 3.0, tint(plaster, -0.05), { at: [kx, 0, kz] });
    b.panel(0.9, 1.9, tint(red, -0.1), { at: [kx - s * 0.8, 0, kz + 1.5], facing: '+z' });
    b.curvedRoof(4.0, 3.0, 0.8, tile, { at: [kx, 2.5, kz], form: 'xuanshan', overhang: 0.7, verge: 0.35, wall: plaster, ...tang, upturn: 0 });
    b.cyl(0.16, 1.0, tint(P.greyBrick, -0.1), { at: [kx + s * 1.2, 2.9, kz - 0.6], segs: 6 });
    vegetables(b, -s * 2.6, -10.6, 6.4, 4.4);
    // (the ward wall stands on the back line of the plot, 15 m behind its middle; it belongs to the
    // ward and not to the house, so the town builds it: see town/wards.ts)
  },
};
