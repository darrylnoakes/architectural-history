import { P, mix, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, flatBlock, fr, horse, hut, merlonRing, merlons, patches, ringWall, sideOf, torch, well, type Pt } from './shared';

// the line of the rampart (half-sides) and its section, inside foot to outside foot
const X = 25.5, Z = 19.5;
const H = 5;
const GATE: Pt = [-3.4, 3.4];
const SEC: Pt[] = [[-4, 0], [-1.7, H], [1.9, H], [4, 1.7], [4.3, 0]];

/** A long brick range under a tiled gable roof, doors on local +Z. */
function range(b: Builder, len: number, d: number, at: [number, number, number], rotY: number, doors: number) {
  const brick = P.kushanBrick;
  b.group({ at, rotY }, () => {
    b.box(len + 0.6, 0.35, d + 1.4, tint(brick, -0.04), { at: [0, 0, 0.3] });
    b.box(len, 2.7, d, brick, { at: [0, 0.35, 0] });
    b.gable(len, d, 1.9, P.khaprail, { at: [0, 3.05, 0], overhang: 0.7, wall: brick, thick: 0.16 });
    for (let i = 0; i < doors; i++) b.panel(1, 1.9, P.oakDark, { at: [-len / 2 + ((i + 0.5) * len) / doors, 0.35, d / 2], depth: 0.03 });
  });
}

function build(b: Builder) {
  const earth = mix(P.mudWall, P.earth, 0.35), brick = P.kushanBrick, burnt = tint(P.kushanBrick, -0.13);

  // ---- the ditch, on the two outer sides (behind and to the left), dry
  b.dig([[-37, -32], [30, -32], [30, -26.2], [-31.2, -26.2]], 2.2, { slope: 1.9, color: tint(P.earth, -0.05), open: [3] });
  b.dig([[-37, -32], [-31.2, -26.2], [-31.2, 25], [-37, 25]], 2.2, { slope: 1.9, color: tint(P.earth, -0.05), open: [0] });

  // ---- the rampart: heaped mud, its foot faced with broken and overburnt brick
  const R = new Bag(), F = new Bag();
  ringWall(R, X, Z, SEC.slice(0, 4), { gaps: { '+z': [GATE] } });
  ringWall(F, X, Z, [[4, 1.7], [4.3, 0]], { gaps: { '+z': [GATE] } });
  // the cut ends of the bank either side of the gate are walled in brick
  b.solid(() => {
    R.add(b, earth);
    F.add(b, burnt);
  });
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(X, Z, s);
    const parts: Pt[] = s === '+z' ? [[-hl + 2.6, GATE[0] - 2.4], [GATE[1] + 2.4, hl - 2.6]] : [[-hl + 2.6, hl - 2.6]];
    for (const [x0, x1] of parts) b.solid(() => patches(b, f, x0, x1, 0, 1.6, (y) => 4.3 - y * 0.176, Math.round((x1 - x0) * 1.5), brick, { w: 0.9, h: 0.4, seed: x0, spread: 0.06 }));
    // a parapet of mud brick along the outer edge of the walk
    const M = new Bag();
    for (const [x0, x1] of parts) {
      M.box(f, x0, x1, H, H + 0.75, 1.2, 1.8);
      merlons(M, f, x0, x1, H + 0.75, { h: 0.65, step: 1.9, t: 0.5, z: 1.5, form: 'square', fill: 0.6 });
    }
    M.add(b, tint(earth, 0.05));
  }

  // ---- half-round bastions at the corners, brick below and mud above
  for (const [x, z] of [[-X, Z], [X, Z], [X, -Z], [-X, -Z]] as Pt[]) {
    const cx = x + Math.sign(x) * 1, cz = z + Math.sign(z) * 1;
    b.solid(() => {
      b.cyl(5.1, 1.7, burnt, { at: [cx, 0, cz], rTop: 4.75, segs: 18 });
      b.cyl(4.75, H - 1.7 + 0.5, earth, { at: [cx, 1.7, cz], rTop: 3.9, segs: 18 });
    });
    const M = new Bag();
    merlonRing(M, cx, cz, H + 0.5, 3.8, 10, { h: 1.1, form: 'square', fill: 0.62 });
    M.add(b, tint(earth, 0.05));
    // a watchman's shelter: four posts and a thatch
    b.sym((s) => b.sym((q) => b.box(0.16, 2.1, 0.16, P.oakDark, { at: [cx + s * 0.9, H + 0.5, cz + q * 0.9] })));
    b.pyramid(1.9, 1.9, 1.1, P.thatchOld, { at: [cx, H + 2.6, cz], overhang: 0.45 });
  }

  // ---- the gatehouse: two brick towers, a timber room and balcony across them, a flat lintel
  b.group({ at: [0, 0, Z + 0.6] }, () => {
    b.sym((s) => {
      b.box(4, 8.2, 9.6, brick, { at: [s * 4, 0, 0] });
      b.box(4.3, 0.25, 9.9, tint(brick, 0.05), { at: [s * 4, 5.0, 0] });
      patches(b, fr([s * 4, 0, 4.8]), -1.9, 1.9, 0.3, 4.9, () => 0, 14, brick, { w: 0.8, h: 0.35, seed: s + 3 });
      b.panel(0.5, 0.9, P.windowDark, { at: [s * 4, 2.9, 4.8], depth: 0.02 });
      // the upper storey of each tower: an open timber room under a barrel roof of thatch
      b.sym((q) => { for (const x of [2.3, 4, 5.7]) b.box(0.2, 1.9, 0.2, P.oakDark, { at: [s * x, 8.2, q * 3.2] }); });
      b.box(4.1, 0.75, 0.12, P.oak, { at: [s * 4, 8.2, 3.35] });
      b.box(4.1, 0.75, 0.12, P.oak, { at: [s * 4, 8.2, -3.35] });
      b.vault(5, 8.4, P.thatchOld, { at: [s * 4, 10.1, 0], squash: 0.72, segs: 8 });
    });
    // the passage: timber leaves standing open, a lintel on beams, a room and a balcony over it
    b.box(4.2, 0.5, 9.4, P.oakDark, { at: [0, 4.3, 0] });
    b.box(4, 2.6, 8.2, P.oak, { at: [0, 4.8, 0] });
    b.gable(4.1, 8.6, 0.9, P.khaprail, { at: [0, 7.4, 0], ridge: 'z', wall: P.oak });
    b.box(4.2, 0.18, 1.5, P.oakDark, { at: [0, 4.75, 5.1] });
    b.box(4.2, 0.12, 0.1, P.oakDark, { at: [0, 5.7, 5.8] });
    for (let i = 0; i < 6; i++) b.box(0.1, 0.9, 0.1, P.oakDark, { at: [-2 + i * 0.8, 4.9, 5.8] });
    b.sym((s) => {
      b.beam([s * 1.6, 3.4, 4.7], [s * 1.6, 4.75, 5.75], 0.18, 0.2, P.oakDark);
      b.box(0.14, 3.7, 1.8, P.oakDark, { at: [s * 1.92, 0, 3.4] });
      b.panel(0.7, 1.2, P.windowDark, { at: [s * 1, 5.2, 4.1], depth: 0.03 });
    });
  });
  // the court of beaten earth, the street in, and steps from the court up to the walk
  b.box(X * 2 - 7.6, 0.03, Z * 2 - 7.6, mix(P.earth, P.dungFloor, 0.5), { jitter: false });
  b.box(3.8, 0.05, 28, mix(P.earth, P.sand, 0.4), { at: [0, 0, 11], jitter: false });
  b.group({ at: [9.5, 0, 15.3], rotY: Math.PI }, () => b.stairs(2, H, 5.5, 14, tint(brick, 0.03)));

  // ---- inside: barracks of brick, the officer's hall round a court, stores, stables
  range(b, 19, 4.6, [-12.2, 0, -10.6], 0, 6);
  range(b, 19, 4.6, [-12.2, 0, -1.4], 0, 6);
  // the officer's hall: four wings round a paved court, the front one an open hall of posts
  b.group({ at: [12.2, 0, -5.6] }, () => {
    b.box(17, 0.6, 16.4, tint(brick, -0.03));
    b.box(6.4, 0.05, 5.4, P.kushanBrick, { at: [0, 0.6, 0.2] });
    flatBlock(b, 15.6, 3.2, 4.2, brick, { at: [0, 0.6, -5.5], doors: [-4.6, 0, 4.6], roof: P.dungFloor });
    b.sym((s) => flatBlock(b, 6.4, 2.9, 3.6, brick, { at: [s * 5.8, 0.6, 0.2], rotY: -s * Math.PI / 2, doors: [0], roof: P.dungFloor }));
    b.box(16, 0.3, 4.6, P.oakDark, { at: [0, 4.0, 5.5] });
    b.gable(16, 4.6, 1.9, P.khaprail, { at: [0, 4.3, 5.5], overhang: 0.6, wall: P.oak });
    for (const z of [3.6, 7.4]) for (let i = 0; i < 6; i++) b.cyl(0.2, 3.4, P.oak, { at: [-7 + i * 2.8, 0.6, z], segs: 8 });
    b.stairs(3, 0.6, 0.9, 3, tint(brick, 0.03), { at: [0, 0, 8.6] });
  });
  // round clay grain bins on a brick floor, the stable, a hut, the well
  b.box(4.4, 0.3, 7.6, tint(brick, -0.03), { at: [-19, 0, 9.4] });
  for (const z of [7, 9.5, 12]) {
    b.cyl(1.15, 1.9, P.gobarPlaster, { at: [-19, 0.3, z], rTop: 1, segs: 10 });
    b.cone(1.35, 0.9, P.thatchOld, { at: [-19, 2.2, z], segs: 10 });
  }
  b.box(9, 0.14, 3.4, P.thatchOld, { at: [-9.6, 2.5, 13], rot: [0.12, 0, 0] });
  for (const x of [-13.8, -9.6, -5.4]) b.sym((s) => b.box(0.16, s > 0 ? 2.3 : 2.7, 0.16, P.oakDark, { at: [x, 0, 13 + s * 1.5] }));
  for (const [x, c] of [[-12.4, 0x8a5a3c], [-10.2, 0xb9a68a], [-7.4, 0x5d4334]] as const) horse(b, [x, 0, 12.8], 0, c);
  hut(b, 4, 3.4, [17.5, 0, 11.8], Math.PI, { wall: P.gobarPlaster });
  well(b, 1.0, [5.4, 0, 6.8], brick);
  neem(b, 8.5, [-5.2, 0, 5], { seed: 3 });
  torch(b, [2.9, 0, Z + 6.3], 1.9);
  torch(b, [6.2, 0, 4], 1.7, 3);

  // ---- colliders: the banks, the gate towers, the houses
  b.sym((s) => {
    b.collider(X - 1, 8.4, { at: [s * (X / 2 + 3.4), 0, Z] });
    b.collider(8.4, Z * 2 + 10, { at: [s * X, 0, 0] });
  });
  b.collider(X * 2 + 10, 8.4, { at: [0, 0, -Z] });
  b.collider(19, 5, { at: [-12.2, 0, -10.6] });
  b.collider(19, 5, { at: [-12.2, 0, -1.4] });
  b.collider(16, 4.4, { at: [12.2, 0, -11.1] });
}

export const kushanCitadel: BuildingDef = {
  id: 'kushan-citadel',
  name: 'Kushan citadel',
  style: 'Saka and Kushan',
  date: 'c. AD 100',
  summary:
    'The governors of the Saka and Kushan kings hold the town from an inner fort within its walls. The wall is a bank of heaped mud, wide enough to walk on, with its foot cased in broken and overburnt brick, the waste of the kilns. ' +
    'Everything inside is of large flat baked bricks, laid in mud, and timber. Excavations between 1973 and 1977 reported an inner enclosure here, with a round bastion at one corner and perhaps a ditch on the west. The excavators thought it roughly four-sided, but could not trace its whole plan or its size. ' +
    'The height, the gate and the buildings inside are guesses from other sites and from carved reliefs, and the whole is probably much smaller than the real one. The model is generic.',
  materials: ['heaped mud', 'large baked bricks in mud mortar', 'broken and overburnt brick', 'timber', 'clay tiles', 'thatch'],
  lookFor: [
    { label: 'Mud rampart', note: 'Earth from the ditch, heaped and beaten. It is thick, cheap and quickly mended, and needs repair after every rainy season.', at: [14, 4.2, 22.6] },
    { label: 'Brick facing', note: 'The foot is cased in kiln waste, where rain splash and climbing feet do most damage.', at: [-14, 1, 23.8] },
    { label: 'Half-round bastions', note: 'At the corners the bank swells out, so that archers can shoot along the face of the wall on both sides.', at: [30, 5.4, 23.6] },
    { label: 'Balconied gatehouse', note: 'Two brick towers joined by a timber room and balcony, as town gates are drawn on the reliefs of Sanchi and Mathura. The opening has a flat beam, not an arch.', at: [0, 5.8, 26.2] },
    { label: 'Barrel roofs', note: 'Thatch bent over curved ribs. Reliefs show it on gates and halls until about the fifth century.', at: [-4, 11.8, 23.8] },
  ],
  modelledOn:
    'Generic. The four-sided enclosure, round bastions and ditch follow what M. C. Joshi reported of the Archaeological Survey’s excavations at the Katra mound, Mathura (1973 to 1977); the gate follows city gates carved at Sanchi in the first century BC.',
  build,
};
