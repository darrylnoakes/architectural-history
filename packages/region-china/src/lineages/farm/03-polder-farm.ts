import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BANK, CREEK, bamboo, boat, buffalo, creek, farmer, fowl, jar, paddies, patch, reeds, strawStack, thatchRoof } from './shared';

/*
 * A polder farm of the late Tang. The creek along the back is the open water outside the polder; a
 * dyke of earth runs the whole width in front of it, and the fields lie inside it. A square-pallet
 * chain pump on the dyke lifts water from the creek over the bank into the fields. The thatched house
 * stands on a raised earth bank at the front left, with its bamboo grove; a buffalo ploughs a drained
 * field with the curved-beam plough.
 */

const DZ = -8.6; // the dyke's centre line
const DH = 1.35; // its height
const DTOP = 1.9; // top width
const DBASE = 4.4;

const HX = -9.2; // the house on its bank
const HZ = 9.2;
const MOUND = 0.8;
const HW = 9.6;
const HD = 5.0;
const EAVE = 2.7;

const PX = 5.2; // the chain pump

/** The square-pallet chain pump (fanche, "turning machine"): a trough up the bank, worked by treadles. */
function chainPump(b: Builder): void {
  const wood = tint(P.oak, 0.02);
  const zLow = CREEK.z1 - 2.1; // its foot in the water of the creek
  const yLow = CREEK.water - 0.35;
  const zTop = DZ + 0.1;
  const yTop = DH + 0.25;
  // the trough, open at the top: a long box running up the bank
  b.beam([PX, yLow, zLow], [PX, yTop, zTop], 0.42, 0.26, wood);
  // the pallets on the chain coming back down over the top of the trough
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const z = zLow + (zTop - zLow) * t;
    const y = yLow + (yTop - yLow) * t + 0.2;
    b.box(0.34, 0.05, 0.08, tint(wood, -0.12), { at: [PX, y, z], jitter: false });
  }
  // the spout across the top of the dyke, spilling into the field
  b.box(0.42, 0.22, 2.6, wood, { at: [PX, yTop - 0.1, DZ + 1.3] });
  b.box(0.34, 0.03, 0.5, P.water, { at: [PX, 0.29, DZ + DTOP / 2 + 1.25], mat: 'glass', jitter: false });
  // the axle with its treadles, in a frame with a bar to lean on
  const ay = yTop + 0.35;
  b.log(0.16, 2.0, tint(wood, -0.05), { at: [PX, ay - 0.16, zTop], segs: 8 });
  for (let k = 0; k < 4; k++) {
    for (const x of [-0.75, -0.3, 0.3, 0.75]) {
      const a = (k / 4) * Math.PI * 2 + (x > 0 ? Math.PI / 4 : 0);
      b.box(0.08, 0.38, 0.1, tint(wood, -0.08), { at: [PX + x, ay + Math.cos(a) * 0.3 - 0.19, zTop + Math.sin(a) * 0.3], rot: [a, 0, 0], jitter: false });
    }
  }
  b.sym((s) => {
    b.box(0.14, 2.3, 0.14, wood, { at: [PX + s * 1.15, DH, zTop - 0.35] });
    b.box(0.14, 2.3, 0.14, wood, { at: [PX + s * 1.15, DH, zTop + 0.35] });
  });
  b.box(2.5, 0.1, 0.1, wood, { at: [PX, DH + 1.65, zTop + 0.35] });
  b.box(2.5, 0.12, 0.12, wood, { at: [PX, DH + 2.2, zTop] });
  b.collider(2.6, 1.2, { at: [PX, 0, zTop] });
}

/** The curved-beam plough, pulled by the buffalo along local +Z (the buffalo stands at the origin). */
function plough(b: Builder): void {
  return b.loose(() => {
    const wood = tint(P.oak, -0.04);
    const iron = P.iron;
    // the curved beam, in two pieces, running back from the yoke to the stock
    b.beam([0, 0.95, 0.7], [0, 0.85, -0.9], 0.08, 0.08, wood);
    b.beam([0, 0.85, -0.9], [0, 0.45, -2.0], 0.09, 0.09, wood);
    // the sole, the share and the mouldboard
    b.box(0.12, 0.08, 1.0, wood, { at: [0, 0.05, -2.25] });
    b.beam([0, 0.1, -1.7], [0, 0.0, -1.45], 0.2, 0.06, iron);
    b.box(0.04, 0.26, 0.38, iron, { at: [0.12, 0.05, -1.8], rot: [0, 0.5, 0] });
    // the handle
    b.beam([0, 0.1, -2.6], [0, 1.0, -3.0], 0.07, 0.07, wood);
    // the yoke over the buffalo's neck
    b.box(1.0, 0.08, 0.1, wood, { at: [0, 1.2, 0.75] });
  });
}

export const polderFarm: BuildingDef = {
  id: 'polder-farm',
  name: 'Polder farm',
  style: 'Late Tang, Jiangnan',
  date: 'c. 880',
  summary:
    'From the late Tang, and on a great scale under Wuyue and the Song, the low land round Lake Tai was won for rice by enclosing it in dykes: a polder (weitian), its fields inside the bank and the creeks and lakes outside. ' +
    'A square-pallet chain pump, a chain of boards drawn up a trough by treadles, lifts water over the dyke when the fields need it and drains them when they flood. ' +
    'Ploughing the heavy wet soil needed a new tool: the curved-beam plough described by Lu Guimeng, a poet living near Suzhou, in his Classic of the Plough of about 880. ' +
    'The family lives in a thatched house of mud-plastered timber on a raised bank, out of the floods, with a grove of bamboo behind it.',
  materials: ['earth dyke', 'timber frame, mud plaster', 'rice-straw thatch', 'bamboo', 'China fir'],
  modelledOn:
    'No particular farm. The chain pump and the plough follow Lu Guimeng’s text and the later illustrated farming books (Wang Zhen’s Nong shu of 1313); the polder follows descriptions of Tang and Song Jiangnan.',
  lookFor: [
    { label: 'Polder dyke', note: 'An earth bank keeps the creek out of the fields, which lie at or below the water outside; it doubles as a path.', at: [-11, DH + 0.1, DZ] },
    { label: 'Square-pallet chain pump', note: 'Treadled round by two people leaning on the bar, a chain of small boards runs up the trough and carries water with it over the dyke.', at: [PX + 1.2, DH + 1.4, DZ + 0.4] },
    { label: 'Curved-beam plough', note: 'The beam curves down from the yoke to a short share and mouldboard: lighter and easier to turn at the end of a small wet field than the long straight-beam plough of the north.', at: [12.2, 0.6, -0.4] },
    { label: 'House on a raised bank', note: 'The house stands on a mound of earth to keep it above the water when the polder floods.', at: [HX + 6.0, MOUND - 0.2, HZ + 3.5] },
    { label: 'Thatched roof', note: 'Rice straw on a light timber frame: the roof of most farms of Jiangnan until the Ming and long after.', at: [HX - 2.6, MOUND + EAVE + 1.5, HZ + 0.8] },
  ],
  build(b) {
    const post = tint(P.oakDark, 0.06);
    const mud = tint(P.mudPlaster, b.range(-0.03, 0.03));
    const thatch = b.pick([tint(P.thatch, -0.06), P.thatchOld]);

    // ---- the creek outside, and the dyke along its edge
    creek(b);
    b.extrude(
      [[-DBASE / 2 - 0.4, -0.5], [-DTOP / 2, DH], [DTOP / 2, DH], [DBASE / 2, -0.1], [DBASE / 2, -0.2], [-DBASE / 2 - 0.4, -0.6]],
      33.6,
      tint(BANK, 0.02),
      { at: [0, 0, DZ], rotY: -Math.PI / 2 },
    );
    patch(b, 33.6, DTOP - 0.3, tint(P.earth, 0.04), [0, DZ], DH + 0.03);
    b.collider(33.6, 0.4, { at: [0, 0, DZ - DBASE / 2] });
    // a sluice through the dyke: a timber culvert with a gate of planks dropped in grooves
    const sx = -4.0;
    b.box(1.4, 1.2, DBASE + 0.6, tint(P.oak, -0.08), { at: [sx, -0.6, DZ] });
    b.box(1.6, 0.2, 0.3, P.oak, { at: [sx, DH + 0.6, DZ + 0.6] });
    b.sym((s) => b.box(0.2, 1.0, 0.24, P.oak, { at: [sx + s * 0.7, DH - 0.2, DZ + 0.6] }));
    b.box(1.2, 0.5, 0.1, tint(P.oak, 0.06), { at: [sx, DH - 0.1, DZ + 0.6] });
    // willows along the dyke
    for (const x of [-14.0, -8.2, 11.5]) b.tree(b.range(6, 7.5), { at: [x, DH, DZ + 0.2], kind: 'round', color: tint(P.leaf, 0.06) });

    chainPump(b);

    // ---- the fields inside the polder
    paddies(b, [-16.4, -8.4, -0.4, 7.8, 16.4], [-5.9, -0.6, 4.6], [
      ['flooded', 'green', 'flooded', 'green'],
      ['green', 'flooded', 'green', 'ploughed'],
    ]);
    paddies(b, [2.6, 9.5, 16.4], [5.4, 12.6], [['green', 'flooded']]);
    // the buffalo with the plough in the drained field
    b.group({ at: [12.2, 0.05, 2.6], rotY: Math.PI }, () => {
      buffalo(b, [0, 0, 0], 0);
      plough(b);
      farmer(b, [0.15, 0, -3.3], 0);
    });

    // ---- the house on its raised bank
    b.extrude([[-6.8, 0], [-6.0, MOUND], [6.0, MOUND], [6.8, 0]], 8.8, tint(BANK, -0.02), { at: [HX, 0, HZ + 0.6] });
    patch(b, 12.0, 8.0, tint(P.earth, 0.05), [HX, HZ + 0.6], MOUND + 0.03);
    b.deck(12.0, 8.0, MOUND, { at: [HX, 0, HZ + 0.6] });
    const y0 = MOUND;
    b.box(HW, EAVE, HD, mud, { at: [HX, y0, HZ] });
    for (const x of [-HW / 2, -HW / 6, HW / 6, HW / 2]) for (const z of [HZ - HD / 2, HZ + HD / 2]) b.box(0.2, EAVE, 0.2, post, { at: [HX + x, y0, z] });
    for (const z of [HZ - HD / 2, HZ + HD / 2]) b.box(HW + 0.2, 0.2, 0.22, post, { at: [HX, y0 + EAVE - 0.2, z] });
    const fz = HZ + HD / 2;
    b.panel(1.3, 2.0, tint(P.oak, -0.12), { at: [HX, y0, fz], facing: '+z', depth: 0.06 });
    b.sym((s) => b.lattice(1.1, 0.8, post, { at: [HX + s * HW / 3, y0 + 1.1, fz], facing: '+z', pattern: 'bars', backing: P.paperWindow }));
    b.lattice(0.9, 0.6, post, { at: [HX - 2.0, y0 + 1.4, HZ - HD / 2], facing: '-z', pattern: 'bars', backing: P.windowDark });
    thatchRoof(b, HW, HD, 2.5, [HX, y0 + EAVE, HZ], { overhang: 0.75, wall: mud, color: thatch, thick: 0.4 });
    // a lean-to kitchen at the east end, with its stove pipe of clay
    b.box(2.6, 2.1, 3.6, mud, { at: [HX + HW / 2 + 1.3, y0, HZ - 0.4] });
    b.shed(3.0, 4.0, 0.8, thatch, { at: [HX + HW / 2 + 1.4, y0 + 2.1, HZ - 0.4], high: '-x' });
    b.cyl(0.18, 1.4, tint(P.mud, 0.06), { at: [HX + HW / 2 + 2.0, y0 + 2.2, HZ - 1.4], segs: 6 });
    b.collider(HW + 3.0, HD + 0.6, { at: [HX + 1.3, 0, HZ] });
    // steps of earth down the bank to the path
    b.stairs(1.6, MOUND, 1.4, 3, tint(P.earth, 0.02), { at: [HX, 0, HZ + 5.7] });
    jar(b, [HX - HW / 2 - 0.6, y0, HZ + 1.6], 0.34);
    fowl(b, [HX - 1.5, y0, HZ + 3.4], 0.8);
    fowl(b, [HX + 2.4, y0, HZ + 3.0], 2.6, 0xe6e0d2);

    // ---- the bamboo grove behind the house, a straw stack, the boat on the creek
    for (const [x, z] of [[-15.6, 6.0], [-14.2, 4.9], [-12.6, 5.6], [-15.4, 8.2]] as const) bamboo(b, [x, 0, z], b.range(6, 8));
    strawStack(b, [-1.6, 0, 10.6], 1.1, 2.6);
    boat(b, [-10.0, CREEK.water - 0.12, -12.5], 0.04, 5.2, { hood: true });
    for (const x of [-15.0, 1.0, 14.6]) reeds(b, [x, -0.4, -11.0], 0.55, 1.4);
  },
};
