import { P, bays, mix, neem, templeFlag, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, cowsAt, flatBlock, fr, horse, hut, merlons, mound, patches, ringWall, sideOf, thatch, torch, well, type Pt } from './shared';

// the line of the curtain, its height, and its section from the inside foot to the outside foot
const X = 25, Z = 19, H = 7;
const GATE: Pt = [-2.2, 2.2];
const out = (y: number) => 1.75 - y * 0.12;
const SEC: Pt[] = [[-1.6, 0], [-1.1, H], [out(H), H], [out(0), 0]];

/** A square tower of rough stone: w at the foot, a little less at the top, with pointed battlements. */
function tower(b: Builder, x: number, z: number, w: number, h: number, stone: number, seed: number) {
  const T = new Bag(), M = new Bag(), half = w / 2, bat = 0.45;
  ringWall(T, half, half, [[0, 0], [-bat, h]]);
  T.flat(-half + bat, half - bat, h, -half + bat, half - bat);
  b.group({ at: [x, 0, z] }, () => {
    T.add(b, stone);
    for (const s of ['+z', '+x', '-z', '-x'] as const) {
      const { f, hl } = sideOf(half - bat, half - bat, s);
      merlons(M, f, -hl, hl, h, { h: 1.25, step: 1.5, t: 0.4, z: -0.2 });
      patches(b, sideOf(half, half, s).f, -half + 0.6, half - 0.6, 0.2, h - 0.4, (y) => (-bat * y) / h, 10, stone, { w: 0.95, h: 0.5, seed: seed + hl });
    }
    M.add(b, tint(stone, 0.03));
  });
}

function build(b: Builder) {
  const stone = mix(P.rubble, P.mathuraSpotted, 0.22);
  const earth = P.mudWall;

  // ---- the curtain: an earth core, rough stone outside, mud plaster inside
  const O = new Bag(), I = new Bag();
  ringWall(I, X, Z, SEC.slice(0, 3), { gaps: { '+z': [GATE] } });
  ringWall(O, X, Z, SEC.slice(2), { gaps: { '+z': [GATE] } });
  I.add(b, earth);
  O.add(b, stone);
  const M = new Bag();
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(X, Z, s);
    for (const [x0, x1] of (s === '+z' ? [[-hl + 2, -7.4], [7.4, hl - 2]] : [[-hl + 2, -2.4], [2.4, hl - 2]]) as Pt[]) {
      merlons(M, f, x0, x1, H, { h: 1.2, step: 1.6, t: 0.42, z: out(H) - 0.25 });
      patches(b, f, x0, x1, 0.1, H - 0.3, out, Math.round((x1 - x0) * 2.4), stone, { w: 1.05, h: 0.5, seed: x0 + hl });
    }
  }
  M.add(b, tint(stone, 0.03));
  b.box(X * 2 - 3, 0.03, Z * 2 - 3, mix(P.earth, P.dungFloor, 0.5), { jitter: false });

  // ---- towers: corners, the middle of each side, and the pair at the gate
  for (const [i, [x, z]] of ([[-X, Z], [X, Z], [X, -Z], [-X, -Z]] as Pt[]).entries()) tower(b, x, z, 6.6, 9, stone, i + 1);
  tower(b, 0, -Z - 0.6, 5.6, 8.6, stone, 5);
  b.sym((s) => tower(b, s * (X + 0.6), 0, 5.6, 8.6, stone, 6 + s));
  b.sym((s) => tower(b, s * 4.9, Z + 1, 5.4, 10, stone, 9 + s));

  // ---- the gate: corbels stepping in from each side to carry a flat lintel, no arch
  b.group({ at: [0, 0, Z + 0.6] }, () => {
    const pale = tint(P.mathuraSpotted, 0.03);
    b.sym((s) => {
      b.box(0.7, 3.5, 3.6, pale, { at: [s * 1.95, 0, 0] });
      for (let i = 0; i < 3; i++) b.box(0.55 + i * 0.32, 0.34, 3.6, tint(pale, i * 0.015), { at: [s * (2.02 - i * 0.16), 3.5 + i * 0.34, 0] });
      b.box(1.35, 3.4, 0.14, P.oakDark, { at: [s * 1.62, 0, -0.4], rotY: s * 1.15 });
      // small posts and brackets on the face
      b.box(0.34, 3.6, 0.3, pale, { at: [s * 2.0, 0, 1.95] });
    });
    b.box(4.6, 0.55, 3.9, pale, { at: [0, 4.52, 0] });
    b.box(4.4, 3.3, 3.2, stone, { at: [0, 5.05, 0] });
    b.box(4.8, 0.2, 4.3, pale, { at: [0, 5.05, 0] });
    // three little niches, their carving left plain, and a stone eave
    for (const x of [-1.2, 0, 1.2]) b.panel(0.7, 1.1, tint(P.mathuraSpotted, -0.1), { at: [x, 5.7, 1.6] });
    b.box(4.8, 0.16, 0.9, pale, { at: [0, 7.25, 1.9], rot: [0.25, 0, 0] });
    const G = new Bag();
    merlons(G, fr([0, 0, 0]), -2.2, 2.2, 8.35, { h: 1.1, step: 1.1, t: 0.4, z: 1.35 });
    G.add(b, tint(stone, 0.03));
  });
  b.box(3.4, 0.05, 30, mix(P.earth, P.sand, 0.4), { at: [0, 0, 10], jitter: false });

  // ---- the chief's hall: a stone platform, a hall of posts and brackets open to the court, rooms behind
  b.group({ at: [0, 0, -8.4] }, () => {
    const s = P.buffSandstone;
    b.terrace(20, 13, 1.3, tint(P.rubble, 0.02), { top: s, stairs: [{ side: '+z', w: 4 }] });
    flatBlock(b, 19, 4.1, 5, P.gobarPlaster, { at: [0, 1.3, -3.6], doors: [-6, 0, 6], roof: tint(P.dungFloor, 0.04) });
    const xs = bays([2.6, 2.6, 2.6, 2.6, 2.6, 2.6]);
    b.bracketPillar(0.4, 3.2, s, { at: [0, 1.3, 0], xs, zs: [5.1], reach: 0.8, capH: 0.5, low: true });
    b.bracketPillar(0.4, 3.2, s, { at: [0, 1.3, 0], xs, zs: [2.1], reach: 0.8, capH: 0.5, low: true });
    for (const z of [2.1, 5.1]) b.box(16.4, 0.36, 0.4, s, { at: [0, 4.5, z] });
    b.box(17, 0.28, 6.6, tint(s, -0.03), { at: [0, 4.86, 2.2] });
    b.box(17.4, 0.12, 1, s, { at: [0, 4.75, 5.85], rot: [0.3, 0, 0] });
    b.box(17, 0.4, 0.3, s, { at: [0, 5.14, 5.3] });
    // an upper room under thatch
    b.box(6, 2.4, 4, P.gobarPlaster, { at: [-5.6, 5.4, -3.6] });
    b.panel(0.9, 1.7, P.oakDark, { at: [-5.6, 5.45, -1.6], depth: 0.03 });
    thatch(b, 6, 4, 1.7, P.thatchOld, { at: [-5.6, 7.8, -3.6] });
  });

  // ---- a small shrine: one square cell under a curved tower
  b.group({ at: [16.8, 0, 9.4] }, () => {
    const s = P.buffSandstone;
    b.box(5.4, 0.7, 6.8, tint(s, -0.04), { at: [0, 0, 0.5] });
    b.shikhara(2.3, 4.4, s, { at: [0, 0.7, -0.9], ratha: 1, wall: 2.1, storeys: 4 });
    b.panel(0.75, 1.6, P.windowDark, { at: [0, 0.75, 0.45], glow: false });
    b.sym((q) => b.box(0.24, 1.95, 0.24, s, { at: [q * 0.95, 0.7, 2.2] }));
    b.box(2.7, 0.26, 2.6, s, { at: [0, 2.6, 1.3] });
    b.box(1.8, 0.35, 0.8, s, { at: [0, 0, 4.2] });
    templeFlag(b, 2.2, [0.25, 7.2, -0.9], { color: P.sindoor });
  });

  // ---- granary on a platform, huts, horses, cattle, the well
  b.box(8.4, 0.7, 4.8, tint(P.rubble, 0.02), { at: [-16.6, 0, 13.4] });
  for (const x of [-18.8, -14.6]) {
    b.cyl(1.7, 2.6, P.gobarPlaster, { at: [x, 0.7, 13.4], rTop: 1.45, segs: 12 });
    b.cone(2, 1.4, P.thatchOld, { at: [x, 3.3, 13.4], segs: 12 });
    b.panel(0.6, 0.7, P.oakDark, { at: [x, 2.0, 11.86], facing: '-z', depth: 0.05 });
  }
  hut(b, 5, 3.6, [-19.4, 0, 4.6], Math.PI / 2, { wall: P.gobarPlaster });
  hut(b, 5, 3.6, [-19.4, 0, -2], Math.PI / 2, { wall: P.gobarPlaster });
  hut(b, 4.6, 3.6, [-18, 0, -12.8], 0.2, { wall: P.gobarPlaster });
  hut(b, 5, 3.6, [19.2, 0, -3.4], -Math.PI / 2, { wall: P.gobarPlaster });
  hut(b, 5, 3.6, [18.4, 0, -12.4], -Math.PI / 2, { wall: P.gobarPlaster });
  well(b, 1.1, [7.6, 0, 5.4], stone);
  neem(b, 9, [-8.6, 0, 6.6], { seed: 5 });
  horse(b, [-10.8, 0, 9.6], 1.9, 0x7a5240);
  horse(b, [-6.8, 0, 9.8], -1.2, 0xc4b59c);
  cowsAt(b, [[11.8, -0.4, 0.6], [13.4, 1.6, 2.4]]);
  b.loose(() => mound(b, 1.7, 1.5, 1.7, P.thatch, [12.8, 0, -4.4], 2));

  torch(b, [2.9, 0, Z + 4.6], 1.9);
  torch(b, [-3.4, 0, -0.6], 1.8, 4);
  b.loose(() => {
    b.light([16.8, 0.7, 11.4], 2.4, 0xffa050);
    b.cone(0.1, 0.2, P.windowLit, { at: [16.2, 0.7, 11.8], segs: 5 });
  });

  // ---- colliders
  b.sym((s) => {
    b.collider(X, 4, { at: [s * (X / 2 + 2.6), 0, Z] });
    b.collider(4.4, Z * 2 + 6, { at: [s * X, 0, 0] });
  });
  b.collider(X * 2 + 6, 4.4, { at: [0, 0, -Z] });
  b.collider(19, 5, { at: [0, 0, -12] });
  b.collider(3, 3.4, { at: [16.8, 0, 8.5] });
}

export const chiefsFort: BuildingDef = {
  id: 'chiefs-fort',
  name: 'Chief’s fort (garhi)',
  style: 'Early medieval, Pratihara and after',
  date: 'c. 980',
  summary:
    'When the Pratihara empire breaks up, local chiefs hold the country from forts of their own. This one, on the old mound, has an earth core faced with rough stone laid in mud, square towers at the corners and in the middle of each side, and a gate squeezed between two more. ' +
    'Nobody here builds arches: the gate is spanned by corbels and a flat beam, and the chief’s hall stands on posts and brackets. ' +
    'Al-Utbi, secretary to Mahmud of Ghazni, describes the fort of a chief named Kulchand on this river, in thick forest, taken in 1018; later writers place it at Mahaban. Little of that date is to be seen there now beyond reused pillars, so the plan is a reconstruction from the mound and from forts of the time elsewhere.',
  materials: ['earth core', 'rough stone in mud', 'buff and spotted red sandstone', 'timber', 'mud plaster', 'thatch'],
  lookFor: [
    { label: 'Corbelled gate', note: 'Stones step inward from each side until one beam can bridge what is left. Pointed arches came to gates here only after 1192.', at: [0, 4.3, 22.6] },
    { label: 'Pointed battlements', note: 'Each merlon shelters one archer. The leaf shape later became an ornament on palaces and mosques.', at: [14, 7.9, 20.2] },
    { label: 'Square towers', note: 'Solid towers standing out from the straight curtain wall. Their corners are weak against a ram, and later forts round them off.', at: [28.4, 6, 22.4] },
    { label: 'Hall of posts and brackets', note: 'The chief sits in public in a pillared hall open to the court, with his private rooms behind.', at: [0, 5.4, -2.4] },
    { label: 'Household shrine', note: 'A single cell under a small curved tower (shikhara), the common temple form of the north by this date.', at: [16.8, 5.6, 9.2] },
  ],
  modelledOn: 'Generic. The setting is taken from the fort mound at Mahaban and al-Utbi’s account of the fort of Kulchand (1018); walls, gate and hall are drawn from hill forts and temples of the period elsewhere in north and central India.',
  build,
};
