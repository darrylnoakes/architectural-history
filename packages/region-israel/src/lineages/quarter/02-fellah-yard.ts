import { P, citrusTree, crossVaultSize, donkey, goat, roofRoller, sheep, tabun, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, ladder, lantern, pot, type Batch, type V } from './shared';

const VAULT = { t: 0.9, arch: 'pointed' as const };
const A: [number, number] = [-7.2, -7.4]; // the vaulted house
const Bz = -3.6; // the house on the right, its door to the west
const C: [number, number] = [-9.6, 6.2]; // the small house on the left, its door to the east

/** A clump of prickly pear for a long hedge: flat pads leaning every way, four triangles each. */
function pear(m: Batch, x: number, z: number, h: number, key: number): void {
  return m.lasting(() => {
    for (let i = 0; i < 17; i++) {
      const r = (k: number) => { const s = Math.sin((key * 17 + i * 5.3 + k) * 12.9898) * 43758.5453; return s - Math.floor(s); };
      const tier = i < 8 ? 0 : i < 14 ? 1 : 2, y = (tier * h) / 3.1, k = h * (0.24 - tier * 0.025), a = r(1) * Math.PI, u = Math.cos(a), w = Math.sin(a);
      const px = x + (r(2) - 0.5) * (2.3 - tier * 0.4), pz = z + (r(3) - 0.5) * (1.0 - tier * 0.25), lean = (r(4) - 0.5) * 0.4;
      const pad = ([s, t]: number[]): V => [px + u * s * k + lean * t * k * w, y + t * k * 1.9, pz + w * s * k - lean * t * k * u];
      m.face([[-0.3, 0], [0.3, 0], [0.85, 0.5], [0.45, 1], [-0.45, 1], [-0.85, 0.5]].map(pad), tint(0x74905a, (i % 4) * 0.02 - 0.04));
    }
  });
}

export const fellahYard: BuildingDef = {
  id: 'fellah-yard',
  name: 'Villagers’ yard',
  style: 'Palestinian village vernacular',
  date: 'about 1300 to 1948',
  summary:
    'The home of one family of fellahin, peasant farmers: the parents and two married sons each have a one-room house on a shared yard, where most of the day’s work is done. Nobody planned it. A house is added when a son marries. ' +
    'The richer house is of rubble under a cross vault, the other two are of mud brick on stone under a flat roof of beams and earth. ' +
    'Gustaf Dalman and Tawfiq Canaan (“The Palestinian Arab House”, 1933) described and drew such houses when people still lived in them. That they looked much the same before about 1700 is worked out from excavated villages, not seen. ' +
    'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, this family among them, were expelled eastwards. Immigrant families were housed in some of the old quarter. Most yards like this one were pulled down in the 1950s.',
  materials: ['limestone rubble', 'sun-dried mud brick', 'mud and lime plaster', 'timber, brush and earth roofs', 'clay and straw'],
  lookFor: [
    { label: 'Cross vault', note: 'Four curved surfaces of stone carry the room without a single beam. Outside, the vault shows as a low dome in a flat roof.', at: [-7.2, 5.0, -7.4] },
    { label: 'Mastabeh, the living platform', note: 'People ate and slept on a floor raised above the lower bay by the door, where the animals spent winter nights.', at: [-7.2, 0.95, -8.6] },
    { label: 'Grain bins', note: 'Tall chests of clay and straw, built by the women of the house. They hold the year’s wheat and divide the platform from the lower bay.', at: [-8.6, 1.9, -7.0] },
    { label: 'Oven hut', note: 'The clay oven stands in its own low hut because of the smoke. Its fuel is dried dung, shaped into cakes and stacked near by.', at: [5.4, 1.6, 8.6] },
    { label: 'Earth roof', note: 'Beams, brush and packed mud. It was rolled after every rain, or it leaked.', at: [9.6, 3.3, -3.6] },
    { label: 'Yard wall and gate', note: 'Rubble laid without mortar, high enough to keep the animals in. The one gate is wide enough for a loaded animal.', at: [2.6, 1.5, 13.2] },
  ],
  modelledOn: 'Generic: after the houses drawn and photographed by Gustaf Dalman and Tawfiq Canaan in the first decades of the twentieth century.',
  revisions: [
    { year: 1700, note: 'A hedge of prickly pear has grown up along the back. The plant is American. Travellers mention it here from the eighteenth century, and it became the usual village fence. The date is approximate.' },
    { year: 1930, note: 'Cement, sheet metal and paraffin have come by lorry: a cement floor before the vaulted house, a lamp on a bracket, and a tin roof over the old earth one on the smallest house.' },
  ],
  build(b) {
    const stone = P.fieldStone, mud = P.mudPlasterLevant, open = b.cutaway;
    const tin = b.since(1930);
    // ---- the vaulted house
    const size = crossVaultSize(5.2, 5.6, 4.1, VAULT);
    b.crossVault(5.2, 5.6, 4.1, P.mizziLimestone, { ...VAULT, at: [A[0], 0, A[1]], roof: 'domed', manner: 'rubble', stones: 130, open, sides: { '+z': { kind: 'door', w: 1.1, h: 1.9 }, '+x': { kind: 'window', w: 0.5, h: 0.7, sill: 2.2 }, '-x': 'wall', '-z': 'wall' }, seed: 3, collide: false });
    batch(b, (m) => {
      const [x, z] = A, iw = 2.15, z0 = z - 2.35;
      m.box(x - iw, x + iw, 0, 0.75, z0, z + 0.55, tint(P.limePlasterLevant, -0.05)); // the platform
      m.box(x + 1.1, x + 1.9, 0, 0.38, z + 0.55, z + 0.95, stone); // its step
      for (let i = 0; i < 3; i++) m.box(x - 2.05 + i * 0.95, x - 1.2 + i * 0.95, 0.75, 2.0, z - 0.1, z + 0.5, tint(mud, i * 0.015 - 0.02));
      for (let i = 0; i < 3; i++) m.pane('+z', z + 0.5, x - 1.72 + i * 0.95, x - 1.52 + i * 0.95, 0.9, 1.1, SHADE, 0.02);
      m.box(x - 1.9, x + 0.2, 0.75, 0.83, z0 + 0.2, z0 + 1.4, 0xa85c48); // bedding
      m.box(x + 0.7, x + 1.9, 0.75, 1.25, z0 + 0.1, z0 + 0.6, 0x7a8a9a);
      // ---- trodden yard
      m.floor(-13.4, 13.4, -11.6, 13, 0.04, P.rendzinaSoil);
      m.floor(-2.6, 5.2, -4, 13.4, 0.055, tint(P.rendzinaSoil, 0.025));
      // straw stack, dung cakes, a mat of drying figs, jars, a trough
      m.loose(() => {
        m.turn([[1.5, 0], [1.6, 0.9], [1.25, 1.5], [0, 2.0]], 9, 11, 0.03, 6.2, P.barleyField);
        for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) m.turn([[0.2, 0], [0.18, 0.12], [0, 0.14]], 6, 7.6 + k * 0.4 + i * 0.2, 0.04 + i * 0.13, 10.9, 0x6b573f);
        m.floor(-3.2, -1.4, -2.6, -1.2, 0.08, P.barleyField);
        m.floor(-3.0, -1.6, -2.45, -1.35, 0.1, 0x8a5f45);
      });
      for (const [px, pz, r] of [[-3.2, -3.6, 0.32], [-3.9, -3.7, 0.26], [5.9, -6.3, 0.3]]) pot(m, px, 0.04, pz, r, tint(P.terracotta, -0.03));
      m.box(-1.2, 0.6, 0, 0.42, -11, -10.4, stone);
      m.floor(-1.05, 0.45, -10.88, -10.52, 0.43, SHADE);
    });
    // ---- the two houses of mud brick: stone to a metre, a flat earth roof
    const wall = { manner: 'rubble' as const, upper: { from: 1.0, color: mud }, jitter: false };
    b.ashlar(6, 2.8, 7, stone, { at: [9.6, 0, Bz], ...wall, stones: 100, openings: [{ side: '-x', w: 1.0, h: 1.8, color: SHADE }, { side: '-x', x: -2.1, sill: 1.6, w: 0.4, h: 0.45, color: SHADE }, { side: '+z', sill: 1.7, w: 0.4, h: 0.45, color: SHADE }] });
    b.mudRoof(6, 7, mud, { at: [9.6, 2.8, Bz], logs: 0.22, only: ['-x', '+x'], logColor: P.cedarBeam, spacing: 0.75, parapet: 0.2 });
    roofRoller(b, [10.6, 3.02, -5.3], 0.4);
    b.ashlar(6, 2.6, 5.6, stone, { at: [C[0], 0, C[1]], ...wall, stones: 90, openings: [{ side: '+x', w: 1.0, h: 1.75, color: SHADE }, { side: '+z', x: 0.6, sill: 1.5, w: 0.4, h: 0.45, color: SHADE }], seed: 4 });
    batch(b, (m) => {
      ladder(m, 7.6, [0.04, 1.6], [3.4, 0], 8);
      m.box(5.35, 6.5, 0.02, 0.14, Bz - 0.8, Bz + 0.8, stone);
    });
    // ---- yard walls, the gate at the front
    const run = (len: number, x: number, z: number, side: boolean, seed: number) =>
      b.ashlar(side ? 0.55 : len, 1.45, side ? len : 0.55, stone, { at: [x, 0, z], manner: 'rubble', stones: Math.round(len * 3), only: side ? [x > 0 ? '+x' : '-x'] : [z > 0 ? '+z' : '-z'], ruin: 0.12, seed });
    run(14.6, -6.2, 13.2, false, 1);
    run(9.2, 8.9, 13.2, false, 2);
    run(24.6, 13.3, 0.7, true, 3);
    run(24.6, -13.3, 0.7, true, 4);
    run(3.0, -11.8, -11.7, false, 5);
    run(17.4, 4.6, -11.7, false, 6);
    // ---- the oven hut, animals, a tree
    b.ashlar(2.6, 1.35, 2.4, stone, { at: [5.4, 0, 8.6], manner: 'rubble', stones: 36, only: ['+x', '-x', '+z'], openings: [{ side: '-x', w: 0.75, h: 1.15, color: SHADE }] });
    b.dome(1.32, mud, { at: [5.4, 1.33, 8.6], squash: 0.5, segs: 8 });
    tabun(b, [2.9, 0.04, 9.4], -Math.PI / 2, { r: 0.4, color: tint(mud, -0.05), lit: true });
    b.light([2.5, 0, 9.4], 2, 0xff8a3c);
    donkey(b, [1.2, 0.04, 10.6], 0.4, { panniers: true });
    goat(b, [-0.6, 0.04, -9.3], 2.9, { grazing: true });
    sheep(b, [0.9, 0.04, -8.7], -2.4);
    sheep(b, [2.2, 0.04, -9.6], 2.2, { grazing: true });
    citrusTree(b, 3.4, [1.4, 0, -4.6], { fruit: 0xd9b53f, seed: 2 });
    // ---- 1700: the hedge behind
    if (b.since(1700)) batch(b, (m) => { for (let i = 0; i < 13; i++) pear(m, -12.6 + i * 2.1, -13.2 + (i % 2) * 0.25, 1.5 + ((i * 5) % 4) * 0.22, i); });
    // ---- the roof of the small house, earth and then tin over it
    b.mudRoof(6, 5.6, tint(mud, 0.02), { at: [C[0], 2.6, C[1]], logs: 0.22, only: ['+z', '-z'], logColor: P.cedarBeam, spacing: 0.8, parapet: tin ? 0 : 0.2 });
    if (tin) batch(b, (m) => {
      const [cx, cz] = C;
      m.slope(cx - 3.4, cx + 3.4, cz - 3.1, 3.55, cz + 3.2, 2.86, P.tinSheet, 0.05);
      for (let i = 0; i < 12; i++) { const x = cx - 3.2 + i * 0.56; m.face([[x, 2.93, cz + 3.2], [x + 0.12, 2.93, cz + 3.2], [x + 0.12, 3.62, cz - 3.1], [x, 3.62, cz - 3.1]], tint(P.tinSheet, i % 3 ? -0.07 : 0.05)); }
      for (const s of [-1, 1]) m.box(cx + s * 2.9 - 0.08, cx + s * 2.9 + 0.08, 2.8, 3.55, cz - 2.8, cz - 2.65, P.cedarBeam);
      m.face([[cx - 3, 2.82, cz - 2.8], [cx + 3, 2.82, cz - 2.8], [cx + 3, 3.52, cz - 2.8], [cx - 3, 3.52, cz - 2.8]], tint(P.tinSheet, -0.04));
      for (const [x, y] of [[-1.5, 3.1], [1.2, 3.25]]) m.box(cx + x - 0.2, cx + x + 0.2, y, y + 0.28, cz - 0.2, cz + 0.2, stone);
      m.box(-10.2, -4.2, 0, 0.1, A[1] + size.d / 2 + 0.05, -1.7, P.concrete);
      m.rod([-5.9, 2.3, A[1] + size.d / 2], [-5.9, 2.4, A[1] + size.d / 2 + 0.5], 0.06, P.iron);
      lantern(b, m, -5.9, 2.05, A[1] + size.d / 2 + 0.5, 3.2);
    });
    b.collider(size.w, size.d, { at: [A[0], 0, A[1]] });
    b.collider(6, 7, { at: [9.6, 0, Bz] });
    b.collider(6, 5.6, { at: [C[0], 0, C[1]] });
    b.collider(2.6, 2.4, { at: [5.4, 0, 8.6] });
    b.collider(3, 3, { at: [11, 0, 6.2] });
    for (const [w, d, x, z] of [[14.6, 0.55, -6.2, 13.2], [9.2, 0.55, 8.9, 13.2], [0.55, 24.6, 13.3, 0.7], [0.55, 24.6, -13.3, 0.7], [27, 0.55, 0, -11.7]]) b.collider(w, d, { at: [x, 0, z] });
  },
};
