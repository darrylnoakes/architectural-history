import { P, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { HZ, Soup, Face, patch, railing, rects } from './shared';

// the bank: a podium, a body, a portico of six Doric columns on the front
const W = 11; // width of the body (X)
const ZB0 = -9.5; // back wall
const ZB1 = 5.5; // front wall (behind the portico)
const POD = 1.3; // height of the podium
const COL = 5.7; // height of the columns
const ENT = 1.5; // entablature
const PORCH = 2.8; // depth of the portico
const ZP = ZB1 + PORCH; // front edge of the portico floor
const TOP = POD + COL; // underside of the entablature
const ROOF = TOP + ENT; // eaves
const PED = 1.55; // rise of the pediment (about 15 degrees)

const marble = mix(P.marble, P.granite, 0.16); // Pennsylvania marble, faintly blue-grey
const marbleDark = tint(marble, -0.08);
const stucco = mix(P.stucco, P.limestoneWarm, 0.3);

export const templeBank: BuildingDef = {
  id: 'temple-bank',
  name: 'Bank in a Greek temple',
  style: 'Greek Revival',
  date: 'c. 1834',
  summary:
    'In the 1830s a bank was still a new and slightly suspect thing: each one printed its own paper notes, and many failed. ' +
    'The town’s bank answered with the most trustworthy front its directors could think of, a Greek temple, by way of Philadelphia, where William Strickland had built the Second Bank of the United States (1818 to 1824) on the model of the Parthenon. ' +
    'Six Doric columns and a pediment face the street with no window at all, only a heavy door; inside is a single tall banking room with the counter and the vault, lit by windows down the sides. ' +
    'Marble is spent on the front alone: the sides are brick, stuccoed and ruled to look like stone.',
  materials: ['Pennsylvania marble', 'stuccoed brick', 'tin roof', 'cast iron'],
  lookFor: [
    { label: 'Doric portico', note: 'Six fat columns with no bases and plain round capitals under a square slab: the Greek Doric of the Parthenon, the sternest and plainest of the orders.', at: [-3.6, POD + 3.2, ZP - 0.1] },
    { label: 'Pediment', note: 'The low triangular gable of a temple front, its slope copied from Greek measured drawings rather than the steeper Roman pitch.', at: [0, ROOF + 0.55, ZP + 0.3] },
    { label: 'Triglyph frieze', note: 'The band of grooved blocks above the columns, the ends of beams in a timber temple, faithfully copied in stone.', at: [2.9, TOP + 0.9, ZP + 0.2] },
    { label: 'Blind front', note: 'No windows face the street: a bank wanted to look like a strongbox. The light comes in from the sides.', at: [3.6, POD + 2.6, ZB1 + 0.2] },
    { label: 'Ruled stucco sides', note: 'The side walls are brick coated in stucco and scored with lines to imitate blocks of stone: marble only where it shows.', at: [W / 2 + 0.2, POD + 4.6, -6.3] },
  ],
  modelledOn:
    'The Second Bank of the United States, Philadelphia (William Strickland, 1818 to 1824), reduced to a country bank: six columns instead of eight, a portico on the front only, and stuccoed sides; generic Greek Revival banks of the Pennsylvania towns of the 1830s',
  influences: ['greek-revival'],
  build(b) {
    const S = new Soup(b);
    const xc = 0;
    const zc = (ZB0 + ZP) / 2;
    const len = ZP - ZB0;

    // ---- the grounds: lawn, a paved walk, the railing on its marble curb
    patch(b, 23.6, 25.6, P.grass, [0, 0], 0.03);
    patch(b, 3.6, HZ - ZP - 2.2, P.paving, [0, (ZP + 2.2 + HZ) / 2], 0.05);
    for (const s of [-1, 1]) {
      b.box(9.2, 0.35, 0.35, marbleDark, { at: [s * 6.6, 0, HZ - 0.6], jitter: false });
      railing(S, [s * 2.0, HZ - 0.6], [s * 11.2, HZ - 0.6], 0.35, 1.1, P.castIron, 0.14);
      b.box(0.5, 1.7, 0.5, marble, { at: [s * 2.0, 0, HZ - 0.6] }); // gate piers
      b.box(0.62, 0.15, 0.62, marbleDark, { at: [s * 2.0, 1.7, HZ - 0.6], jitter: false });
      b.box(0.35, 0.35, 12, marbleDark, { at: [s * 11.4, 0, HZ - 6.6], jitter: false });
      railing(S, [s * 11.4, HZ - 0.6], [s * 11.4, HZ - 12.6], 0.35, 1.1, P.castIron, 0.18);
    }

    // ---- the podium and the steps
    b.box(W + 0.6, POD, len + 0.3, marbleDark, { at: [xc, 0, zc] });
    b.box(W + 0.8, 0.2, len + 0.5, marbleDark, { at: [xc, 0, zc], jitter: false });
    b.stairs(W - 0.2, POD, 2.2, 6, marbleDark, { at: [xc, 0, ZP + 1.1] });

    // ---- the body: stuccoed brick with marble antae at the corners
    const bodyH = TOP - POD;
    const bz = (ZB0 + ZB1) / 2;
    const BD = ZB1 - ZB0;
    b.box(W, bodyH, BD, stucco, { at: [xc, POD, bz] });
    b.box(W + 0.02, bodyH, 0.6, marble, { at: [xc, POD, ZB1 - 0.3] }); // the marble front wall
    for (const s of [-1, 1]) for (const z of [ZB1 - 0.45, ZB0 + 0.45]) b.box(0.9, bodyH, 0.9, marble, { at: [s * (W / 2 - 0.4), POD, z] });
    // the stucco ruled as ashlar: horizontal joints and staggered vertical ones
    for (const s of [-1, 1]) {
      const f = new Face([s * (W / 2), 0, bz], s > 0 ? '+x' : '-x');
      const joints: [number, number, number, number][] = [];
      for (let y = POD + 0.6; y < TOP - 0.1; y += 0.6) joints.push([0, y, BD - 1.8, 0.035]);
      rects(S, tint(stucco, -0.16), f, joints, 0.012);
    }
    // a plain base course and a band under the entablature
    b.box(W + 0.12, 0.45, BD + 0.12, marbleDark, { at: [xc, POD, bz], jitter: false });

    // ---- six Doric columns and two behind the corners (the portico returns)
    const xs = spread(6, -W / 2 + 0.75, W / 2 - 0.75);
    for (const x of xs) b.column(0.43, COL, marble, { at: [x, POD, ZP - 0.65], order: 'doric', segs: 10 });

    // ---- the entablature: architrave, frieze with triglyphs, cornice, round the whole building
    b.box(W + 0.3, ENT * 0.4, len + 0.15, marble, { at: [xc, TOP, zc] });
    b.box(W + 0.3, ENT * 0.38, len + 0.15, tint(marble, 0.02), { at: [xc, TOP + ENT * 0.4, zc] });
    b.box(W + 0.7, ENT * 0.22, len + 0.55, marbleDark, { at: [xc, ROOF - ENT * 0.22, zc + 0.02], jitter: false });
    const tri: [number, number, number, number][] = [];
    for (const x of spread(11, -W / 2 + 0.45, W / 2 - 0.45)) tri.push([x, TOP + ENT * 0.42, 0.38, ENT * 0.34]);
    rects(S, marbleDark, new Face([0, 0, ZP + 0.075], '+z'), tri, 0.03);
    rects(S, marbleDark, new Face([0, 0, ZB0 - 0.075], '-z'), tri, 0.03);
    for (const s of [-1, 1]) {
      const sideTri: [number, number, number, number][] = [];
      for (const z of spread(14, ZB0 + 0.6, ZP - 0.6)) sideTri.push([s > 0 ? -z : z, TOP + ENT * 0.42, 0.38, ENT * 0.34]);
      rects(S, marbleDark, new Face([s * (W / 2 + 0.15), 0, 0], s > 0 ? '+x' : '-x'), sideTri, 0.03);
    }
    // the portico ceiling
    b.box(W - 0.4, 0.12, PORCH, tint(marble, -0.04), { at: [xc, TOP - 0.1, ZB1 + PORCH / 2], jitter: false });

    // ---- pediments front and back and the low tin roof between them
    b.gable(W + 0.7, len + 0.55, PED, P.tinRoof, { at: [xc, ROOF, zc + 0.02], ridge: 'z', wall: marble, thick: 0.12 });
    for (const [z, f] of [[ZP + 0.3, '+z'], [ZB0 - 0.25, '-z']] as const) {
      b.extrude([[-W / 2 + 0.2, 0.15], [W / 2 - 0.2, 0.15], [0, PED - 0.25]], 0.06, tint(marble, -0.04), { at: [xc, ROOF, z + (f === '+z' ? -0.02 : 0.02)], jitter: false });
      // raking cornices
      b.beam([-W / 2 - 0.35, ROOF + 0.05, z], [0, ROOF + PED + 0.1, z], 0.25, 0.2, marbleDark, { jitter: false });
      b.beam([W / 2 + 0.35, ROOF + 0.05, z], [0, ROOF + PED + 0.1, z], 0.25, 0.2, marbleDark, { jitter: false });
    }
    // the stoves' chimneys, brick, towards the back
    for (const s of [-1, 1]) b.chimney(0.6, 2.0, 0.8, tint(P.brickRed, -0.04), { at: [s * 2.6, ROOF + 0.4, -6.2] });

    // ---- the front: one great door in a marble frame, under a transom light
    const fz = ZB1;
    b.panel(2.8, 4.3, marbleDark, { at: [0, POD, fz], facing: '+z', depth: 0.12 });
    b.panel(2.0, 3.0, P.doorBlack, { at: [0, POD, fz], facing: '+z', depth: 0.16 });
    b.panel(0.05, 3.0, tint(P.doorBlack, 0.08), { at: [0, POD, fz], facing: '+z', depth: 0.19 });
    b.panel(2.0, 0.7, P.windowDark, { at: [0, POD + 3.15, fz], facing: '+z', depth: 0.16 });
    b.box(3.2, 0.3, 0.35, marble, { at: [0, POD + 4.3, fz + 0.12] }); // the cornice over the door
    // a bronze plate with the bank's name over the door
    b.panel(3.6, 0.4, P.bronze, { at: [0, TOP + 0.12, ZP + 0.075], facing: '+z', depth: 0.05 });

    // ---- the sides: four tall sash windows each, six over six, light for the banking room
    for (const s of [-1, 1]) {
      for (const z of spread(4, ZB0 + 2.2, ZB1 - 2.4)) {
        b.window(1.4, 3.3, { at: [s * (W / 2), POD + 1.2, z], facing: s > 0 ? '+x' : '-x', frame: P.white, bars: [3, 4] });
        b.box(0.12, 0.12, 1.7, marble, { at: [s * (W / 2 + 0.06), POD + 1.05, z], jitter: false }); // sill
        b.box(0.12, 0.3, 1.8, marble, { at: [s * (W / 2 + 0.06), POD + 4.55, z], jitter: false }); // lintel
      }
    }
    // ---- the back: two windows, a door to the yard, a half-moon light in the pediment
    for (const x of [-3.0, 3.0]) b.window(1.4, 3.3, { at: [x, POD + 1.2, ZB0], facing: '-z', frame: P.white, bars: [3, 4] });
    b.panel(1.2, 2.2, P.doorBlack, { at: [0, POD, ZB0], facing: '-z', depth: 0.1 });
    b.stairs(1.6, POD, 1.6, 5, marbleDark, { at: [0, 0, ZB0 - 0.8], rotY: Math.PI });
    b.window(2.4, 1.2, { at: [0, ROOF + 0.15, ZB0 - 0.27], facing: '-z', shape: 'round', frame: P.white, bars: [3, 1] });
    // a fan light in the front pediment, the one ornament
    b.panel(1.6, 0.8, marbleDark, { at: [0, ROOF + 0.2, ZP + 0.31], facing: '+z', shape: 'round', depth: 0.04 });

    // ---- trees in the side yards
    for (const [x, z] of [[-8.4, -8.5], [8.3, -10.2], [-8.6, 4.0]] as [number, number][]) shadeTree(b, b.range(7, 9), { kind: 'round', at: [x, 0, z] });
    // a hitching post by the gate
    b.cyl(0.08, 1.1, P.castIron, { at: [3.0, 0, HZ - 0.2], segs: 6 });
    b.sphere(0.1, P.castIron, { at: [3.0, 1.15, HZ - 0.2], segs: 6 });

    S.flush();
    b.collider(W + 0.8, ZP - ZB0 + 2.2, { at: [0, 0, zc + 1.1] });
    for (const s of [-1, 1]) b.collider(9.4, 0.5, { at: [s * 6.7, 0, HZ - 0.6] });
  },
};
