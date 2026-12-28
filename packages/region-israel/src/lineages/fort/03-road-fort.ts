import { P, camel, cisternHead, donkey, goat, mix, tent, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, arches, flame, fr, horse, merlonBox, merlons, ringCollide, ringWall, rubble, sideOf, stump, swell, tower, wallStair, type Pt } from './shared';

/** Half the side of the square, the thickness of its wall, the walk, the top of the parapet; half the gateway. */
const A = 25, T = 1.8, WALK = 5.6, TOP = 6.4, I = A - T, G = 3.6;
/** The mosque: its middle and its turn, so that its prayer wall looks south-south-east when the gate faces west. */
const MX = 5.4, MZ = -1.6, MR = -1.15;

/** A range of vaulted rooms along local X, its doors on local +Z: a flat roof with a low swelling over each room. `fallen` names the rooms whose vault is down. */
function rooms(b: Builder, at: [number, number, number], rotY: number, n: number, bay: number, d: number, h: number, fallen: number[], arch: boolean) {
  const wall = tint(P.mizziLimestone, 0.01), L = n * bay, f = fr([0, 0, d / 2]);
  b.group({ at, rotY }, () => {
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (i + 0.5) * bay, W = new Bag(), D = new Bag(), down = fallen.includes(i);
      if (down) {
        // only the back and party walls stand, and a heap where the vault was
        stump(b, x - bay / 2, x - bay / 2 + 0.6, -d / 2, d / 2, 0.8, h * 0.9, wall, { step: 1.8 });
        stump(b, x - bay / 2 + 0.6, x + bay / 2, d / 2 - 0.7, d / 2, 0.3, 1.5, wall, { step: 1.6 });
        rubble(b, x + 0.3, -0.3, 1.7, 5, wall, 0.9);
        continue;
      }
      if (arch) arches(W, f, x - bay / 2, x + bay / 2, 0, h, 1, { open: bay - 1.2, openH: 3, shape: 'pointed', t: 0.6 });
      else W.box(f, x - bay / 2, x + bay / 2, 0, h, -0.6, 0);
      if (arch) D.pane(f, x, 0, bay, 3.2, -0.61);
      else { D.pane(f, x - 0.5, 0, 1, 1.95, 0.04); D.pane(f, x + 1, 1.9, 0.5, 0.6, 0.04); }
      W.box(fr([0, 0, 0]), x - bay / 2, x - bay / 2 + 0.02, 0, h, -d / 2, d / 2 - 0.6);
      W.box(fr([0, 0, 0]), x + bay / 2 - 0.02, x + bay / 2, 0, h, -d / 2, d / 2 - 0.6);
      W.add(b, wall);
      D.add(b, arch ? tint(wall, -0.42) : tint(P.cedarBeam, -0.1));
      b.box(bay, 0.16, d - 0.1, P.vaultPlaster, { at: [x, h - 0.05, -0.05], jitter: false });
      swell(b, Math.min(bay, d) * 0.43, [x, h + 0.1, -0.1], tint(P.vaultPlaster, 0.015), 0.36);
    }
  });
}

function mosque(b: Builder) {
  const s = P.mizziLimestone, plaster = P.vaultPlaster, q = { jitter: false };
  b.group({ at: [MX, 0, MZ], rotY: MR }, () => {
    b.box(9.6, 0.35, 13, tint(P.melekeLimestone, -0.03), { at: [0, 0, 1.5], ...q });
    b.box(8, 5.4, 8, s, { at: [0, 0.3, -0.6], ...q });
    b.box(8.3, 0.25, 8.3, P.melekeLimestone, { at: [0, 5.55, -0.6], ...q });
    const glass = new Bag(), rim = new Bag();
    for (const [x, z, yaw] of [[4, -0.6, Math.PI / 2], [-4, -0.6, -Math.PI / 2], [0, -4.6, Math.PI]] as const) for (const u of [-2.3, 2.3]) {
      const f = fr([x + Math.cos(yaw) * u, 0, z - Math.sin(yaw) * u], yaw);
      glass.pane(f, 0, 2, 0.8, 1.2, 0.05);
      glass.tri(f(-0.4, 3.2, 0.05), f(0.4, 3.2, 0.05), f(0, 3.65, 0.05));
      rim.box(f, -0.62, 0.62, 1.8, 1.98, 0, 0.14);
      rim.pane(f, 0, 1.98, 1.24, 1.95, 0.03);
    }
    glass.add(b, P.windowDark);
    rim.add(b, P.melekeLimestone);
    b.cyl(0.95, 3, s, { at: [0, 0.3, -4.7], segs: 8, ...q }); // the back of the prayer niche
    b.dome(0.95, plaster, { at: [0, 3.3, -4.7], squash: 0.6, segs: 8, ...q });
    b.indoDome(3.2, plaster, { at: [0, 5.75, -0.6], profile: 'hemisphere', rise: 0.9, drum: { h: 1.3, sides: 8, color: s }, finial: 'crescent', finialH: 1.1, segs: 14, rows: 5 });
    b.arcade(8, 4.1, 3, s, { at: [0, 0.35, 6.4], shape: 'pointed', t: 0.5, pier: 0.5, pierColor: P.melekeLimestone, openH: 3.1 });
    b.sym((e) => b.archway(3, 4.1, s, { at: [e * 3.75, 0.35, 4.9], facing: '+x', shape: 'pointed', t: 0.5, open: 2, openH: 3.1 }));
    b.box(8.2, 0.2, 3.5, plaster, { at: [0, 4.4, 5], ...q });
    for (const x of [-2.6, 0, 2.6]) swell(b, 1.15, [x, 4.58, 5], plaster, 0.55);
    b.archway(2.2, 3.4, P.melekeLimestone, { at: [0, 0.35, 3.56], shape: 'pointed', open: 1.2, openH: 2.4, t: 0.3, back: P.cedarBeam });
    b.minaret(0.95, 13.5, s, { at: [-4.7, 0, 3.1], form: 'ottoman', capColor: P.lead });
    b.light([0, 0.4, 5], 4, 0xffc070);
    b.sphere(0.16, P.windowLit, { at: [0, 3, 5], segs: 5 });
  });
}

function build(b: Builder) {
  const wall = P.mizziLimestone, fine = P.melekeLimestone, q = { jitter: false }, empty = b.since(1700);
  b.box(I * 2 + 0.2, 0.05, I * 2 + 0.2, empty ? mix(P.rendzinaSoil, P.summerGrass, 0.3) : P.rendzinaSoil, q);

  b.box(3, 0.06, 5.2, tint(fine, -0.05), { at: [0, 0, A - 0.2], jitter: false });

  // ---- the wall, its walk and its parapet
  const W = new Bag(), gaps = { '+z': [[-G, G]] as Pt[] }, sl = new Bag();
  ringWall(W, A, A, [[0.25, 0], [0, 1.2], [0, TOP], [-0.55, TOP], [-0.55, WALK], [-T, WALK], [-T, 0]], { gaps });
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(A, A, s), e = hl - 6.4;
    for (const [a, c] of s === '+z' ? [[-e, -G - 1], [G + 1, e]] : [[-e, e]]) merlons(W, f, a, c, TOP, { h: 0.65, step: 2.4, t: 0.55, z: -0.275 });
    for (let i = 0; i < 8; i++) { const x = -e + ((i + 0.5) * e * 2) / 8; if (s !== '+z' || Math.abs(x) > G + 1) sl.pane(f, x, 3.4, 0.24, 1, 0.075); }
  }
  // three square towers and one of eight sides
  const c = A - 2;
  for (const [x, z] of [[-c, c], [-c, -c], [c, -c]]) {
    tower(W, [x, 0, z], 4.3, 4.3, 8.2, 0.8, { lean: 0.01, t: 0.6 });
    merlonBox(W, [x, 8.99, z], 4.2, 4.2, { h: 0.65, n: 4, t: 0.55 });
    for (const s of ['+z', '+x', '-z', '-x'] as const) { const V = new Bag(); for (const u of [-1.9, 1.9]) for (const y of [2.4, 6]) V.pane(sideOf(4.3, 4.3, s).f, u, y, 0.25, 0.95, 0.03); sl.join(V, [x, 0, z]); }
  }
  W.add(b, wall);
  sl.add(b, tint(wall, -0.5));
  const r8 = 4.75 / Math.cos(Math.PI / 8);
  b.cyl(r8 + 0.05, 9, wall, { at: [c, 0, c], rTop: r8 - 0.08, segs: 8, rotY: Math.PI / 8, ...q });
  const O = new Bag(), C = new Bag();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, f = fr([c + Math.sin(a) * 4.72, 0, c + Math.cos(a) * 4.72], a);
    for (const y of [2.6, 6.2]) O.pane(f, 0, y, 0.25, 0.95, y < 4 ? 0.1 : 0.05);
    C.box(f, -1.9, 1.9, 8.98, 9.45, -0.5, -0.06);
    for (const u of [-1.25, 0.05, 1.35]) C.box(f, u - 0.42, u + 0.42, 9.45, 10.05, -0.5, -0.06);
  }
  C.add(b, wall);
  O.add(b, tint(wall, -0.5));
  // coursed stone on the outer faces
  const lay = { manner: 'block' as const, course: 0.62, stone: 1.35, ...q };
  b.sym((s) => b.ashlar(14.3, 5, 0, wall, { at: [s * 11.45, 1.2, A + 0.012], ...lay, stones: 85, seed: 3 + s }));
  b.sym((s) => b.ashlar(37.2, 5, 0, wall, { at: [s * (A + 0.012), 1.2, 0], facing: s > 0 ? '+x' : '-x', ...lay, stones: 95, seed: 6 + s }));
  b.ashlar(37.2, 5, 0, wall, { at: [0, 1.2, -A - 0.012], facing: '-z', ...lay, stones: 95, seed: 9 });

  // ---- the gate in its tall recess
  b.pishtaq(G * 2 + 0.6, 9.8, 3.6, fine, { at: [0, 0, A - 0.4], recessForm: 'stalactite', open: 3.7, openH: 8.2, recess: 1.4, door: { w: 2.6, h: 3.7, shape: 'segmental', through: true }, window: false, band: tint(fine, 0.05), benches: true });
const GM = new Bag();
  merlonBox(GM, [0, 9.8, A - 0.4], G + 0.3, 1.8, { h: 0.7, n: 5, t: 0.4 });
  GM.add(b, fine);
  b.sym((s) => b.box(0.14, 3.5, 1.25, P.cedarBeam, { at: [s * 1.5, 0.05, A - 2.9], ...q }));
  const up = new Bag();
  b.sym((s) => wallStair(up, s > 0 ? fr([13.6, 0, I - 1.3], Math.PI) : fr([-13.6, 0, I - 0.1]), 8, WALK, 1.2, 14));
  up.add(b, tint(fine, -0.02));

  // ---- vaulted rooms along the back and the south side, stables under arches along the north side
  rooms(b, [0, 0, -I + 2.85], 0, 8, 4.5, 5.5, 4.2, empty ? [2, 6] : [], false);
  rooms(b, [I - 2.85, 0, -0.6], -Math.PI / 2, 6, 4.5, 5.5, 4.2, empty ? [1] : [], false);
  rooms(b, [-I + 2.85, 0, -0.6], Math.PI / 2, 6, 4.5, 5.5, 4.2, empty ? [0, 1, 3, 4] : [], true);
  mosque(b);
  cisternHead(b, [-6.8, 0.05, 7.4], 0, { r: 0.8, h: 0.8, color: fine, trough: true });
  for (const [x, z, h] of [[-9.4, 13.4, 5.5], [13.2, 12.6, 6]] as const) b.tree(h, { at: [x, 0, z], color: P.leafDark });

  // ---- who is in it
  if (!empty) {
    const coat = [0x5d4030, 0x8a6a48, 0x9a8f82, 0x3f3029, 0x7a5236];
    for (let i = 0; i < 4; i++) horse(b, [-14.8, 0, -11.2 + i * 5.8], 1.45 + i * 0.05, coat[i]);
    b.beam([-13.4, 0.95, -13], [-13.4, 0.95, 8.4], 0.1, 0.1, P.cedarBeam);
    for (const z of [-13, -5.9, 1.2, 8.4]) b.box(0.14, 1, 0.14, P.cedarBeam, { at: [-13.4, 0, z] });
    b.sym((s) => gun(b, [s * 5.4, 0, 16.6], 0));
    for (const [x, z] of [[-7.2, -8.4]]) tent(b, [x, 0, z], 0.2, { kind: 'ridge', w: 3, d: 3.8, h: 2.4, color: P.linenSail });
    camel(b, [2.6, 0, 11.6], 1.9, { kneeling: true, load: true });
    donkey(b, [-3.4, 0, 9.6], -1.9, { panniers: true });
  } else {
    for (const [x, z, g] of [[-3, 9.4, 1], [-1.4, 11, 0], [-5, 11.8, 1], [-10, 2.4, 1], [-9.2, -4, 0]] as const) goat(b, [x, 0, z], x * 1.7 + z, { grazing: g === 1 });
    tent(b, [-9.6, 0, -8], 0.5, { kind: 'goat-hair' });
    for (const [x, z, h] of [[-13.6, 6, 1.1], [-14, -6, 0.9], [11, 15, 1.2], [-15, 17, 1], [15.4, 17.4, 0.8], [1, -13.6, 0.9]] as const) b.tree(h, { kind: 'bush', at: [x, 0, z], color: P.bathaScrub });
    rubble(b, -20.4, 17.6, 2, 9, wall, 0.8);
  }
  b.sym((s) => flame(b, [s * 3.2, 3.2, A + 1.65], 4.5));
  if (!empty) flame(b, [6, 2.6, -I + 5.85], 4);

  ringCollide(b, A, A, T, -1.3, 1.3);
  for (const [x, z] of [[-c, c], [-c, -c], [c, -c], [c, c]]) b.collider(8.8, 8.8, { at: [x, 0, z] });
  b.sym((s) => { b.collider(2.6, 3.6, { at: [s * 2.6, 0, A - 0.4] }); b.collider(5.5, 27, { at: [s * (I - 2.85), 0, -0.6] }); });
  b.collider(36, 5.5, { at: [0, 0, -I + 2.85] });
  b.collider(8, 8, { at: [MX + 0.55, 0, MZ - 0.25], rotY: MR });
}

/** A field gun of the sixteenth century on two wheels. */
function gun(b: Builder, at: [number, number, number], rotY: number) {
  b.group({ at, rotY }, () => {
    b.beam([0, 0.85, -0.8], [0, 1, 1.3], 0.26, 0.26, P.bronze, { jitter: false });
    b.beam([0, 0.75, 0.2], [0, 0.12, -1.7], 0.3, 0.2, P.cedarBeam, { jitter: false });
    b.sym((s) => b.log(0.6, 0.12, tint(P.cedarBeam, -0.05), { at: [s * 0.5, 0, 0.1], segs: 9, jitter: false }));
  });
}

export const roadFort: BuildingDef = {
  id: 'road-fort',
  name: 'Ottoman road fort',
  style: 'Ottoman, sixteenth century',
  date: 'about 1573',
  summary:
    'A great square of stone wall on the trunk road between Egypt and Damascus, with a tower at each corner, one gate, and inside it rooms, stables and a small mosque. The government in Istanbul ordered forts like this in the 1560s and 1570s to protect travellers, couriers and tax money from robbers. ' +
    'The model follows Binar Bashi, "head of the springs", at Ras al-Ayn, 15 kilometres north of Lydda. An order of 1573 says that its four walls were up and that the rooms, and a mosque with a minaret, were to be finished. ' +
    'That fort covers about 8,000 square metres; this one is a third of it. Seen from the gate, the mosque stands askew because it is turned towards Mecca, south-south-east of here.',
  materials: ['limestone in courses', 'rubble and lime mortar', 'lime-plastered vaults', 'timber gates'],
  lookFor: [
    { label: 'Octagonal tower', note: 'Three corner towers are square and one has eight sides, as at Ras al-Ayn. Slits on two floors let men with firearms cover the wall on either hand.', at: [24.6, 7.6, 27.4] },
    { label: 'Stalactite hood', note: 'Small stepped niches fill the head of the gate recess. Masons of Syria and Egypt had done this for three centuries under the Mamluks and went on doing it for the Ottomans. This one is an assumption.', at: [0, 7.6, 26.2] },
    { label: 'Fort mosque', note: 'One square room under one dome, with a porch in front and a thin round minaret. Its back wall, with the prayer niche, looks towards Mecca.', at: [5.4, 8.9, -1.6] },
    { label: 'Vaulted rooms', note: 'Each low swelling in the roof is the back of one cross vault, and under it is one room of the garrison.', at: [-6.75, 4.9, -20.4] },
    { label: 'Stables', note: 'Horsemen were the point of the place, since they could ride out along the road. The garrison planned for Ras al-Ayn is said to have been a hundred of them and thirty foot soldiers.', at: [-17.4, 2.9, -0.6] },
  ],
  modelledOn:
    'Binar Bashi at Ras al-Ayn (the mound of Aphek, near Rosh Ha’ayin), begun in the early 1570s, whose walls and corner towers still stand. Its orders were published by Uriel Heyd in 1960. The plan and the odd tower are taken from it at a smaller scale; the hood of the gate, the ranges and the look of the mosque are typical.',
  influences: ['ottoman-manner'],
  revisions: [
    {
      year: 1700,
      note: 'The garrison has shrunk and the pay comes late. Vaults over the stables and some of the rooms have fallen and are not repaired, and herdsmen fold their goats in the yard. The year is typical, not recorded.',
    },
  ],
  build,
};
