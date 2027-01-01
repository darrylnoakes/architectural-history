import { P, mix, mulberry32, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, arches, cowsAt, flatBlock, fr, gun, horse, hut, mound, ringWall, sideOf, thatch, torch, well, type Pt } from './shared';

/*
 * A Jat landholder's fort of mud, 70 × 62 m over the ditch. From the outside in: the wet ditch, a low
 * outer wall, a lane, and the great inner wall, 6 m thick at the foot.
 */
const DX = 35, DZ = 31; // outer lip of the ditch
const IX = 28.4, IZ = 24.4; // inner lip
const OX = 25.6, OZ = 21.6; // the line of the outer wall
const X = 18.6, Z = 14.6, H = 8; // the line of the inner wall
const OUT: Pt[] = [[-1.4, 0], [-0.6, 3.1], [-0.6, 3.9], [0.1, 4.1], [0.5, 3.9], [1.7, 0]];
const INN: Pt[] = [[-3, 0], [-1.5, H], [0.9, H], [0.9, H + 1.2], [1.35, H + 1.25], [1.65, H + 0.9], [3, 0]];
const GO: Pt = [-9.4, -5]; // the gap in the outer wall, and the bridge
const GI: Pt = [4.2, 8.6]; // the gate in the inner wall, out of line with it

/** Dark runnels where the rain has cut the face of a mud wall. `out(y)` is how far the face stands out. */
function gullies(T: Bag, f: ReturnType<typeof fr>, x0: number, x1: number, h: number, out: (y: number) => number, n: number, seed: number) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y1 = h * (0.7 + rnd() * 0.28), y0 = h * rnd() * 0.3, w = 0.06 + rnd() * 0.09;
    T.tri(f(x - w * 2, y0, out(y0) + 0.05), f(x + w * 2.2, y0, out(y0) + 0.05), f(x, y1, out(y1) + 0.05));
  }
}

function build(b: Builder) {
  const mud = P.mudWall, dark = tint(P.mudWall, -0.045), brick = P.lakhauri;

  // ---- the ditch: 6.6 m wide at the lip, 3.2 m deep, standing in water to the river's level
  const D = 3.2, bed = { slope: 2.2, color: tint(P.earth, -0.12) };
  b.dig([[-DX, DZ], [DX, DZ], [IX, IZ], [-IX, IZ]], D, { ...bed, open: [1, 3] });
  b.dig([[DX, DZ], [DX, -DZ], [IX, -IZ], [IX, IZ]], D, { ...bed, open: [1, 3] });
  b.dig([[DX, -DZ], [-DX, -DZ], [-IX, -IZ], [IX, -IZ]], D, { ...bed, open: [1, 3] });
  b.dig([[-DX, -DZ], [-DX, DZ], [-IX, IZ], [-IX, -IZ]], D, { ...bed, open: [1, 3] });
  const W = new Bag();
  ringWall(W, (DX + IX) / 2, (DZ + IZ) / 2, [[-2.9, -1.2], [2.9, -1.2]]);
  W.add(b, mix(P.water, P.algaeGreen, 0.45));

  // ---- the bridge: a causeway on brick piers with a last span of planks that can be pulled up
  const bx = (GO[0] + GO[1]) / 2;
  b.box(3.4, 0.3, 4.2, brick, { at: [bx, -0.14, DZ - 1.6] });
  b.box(3.2, 0.2, 4.6, P.oak, { at: [bx, -0.04, IZ + 1.4] });
  for (const z of [DZ - 3.5, IZ + 1.2]) b.box(3.4, D + 0.1, 0.9, brick, { at: [bx, -D, z] });
  b.sym((s) => b.box(0.3, 0.6, 3.8, brick, { at: [bx + s * 1.6, 0.1, DZ - 1.7] }));
  b.deck(3.4, DZ - IZ + 1.4, 0.16, { at: [bx, 0, (DZ + IZ) / 2] });

  // ---- the outer wall, with its own round bastions
  const O = new Bag(), I = new Bag(), G = new Bag();
  ringWall(O, OX, OZ, OUT, { gaps: { '+z': [GO] } });
  b.solid(() => {
    O.add(b, tint(mud, 0.02));
    for (const [x, z] of [[-OX, OZ], [OX, OZ], [OX, -OZ], [-OX, -OZ]] as Pt[]) b.cyl(3, 4.7, tint(mud, 0.02), { at: [x * 0.985, 0, z * 0.985], rTop: 2.1, segs: 12 });
  });
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(OX, OZ, s);
    for (const [x0, x1] of (s === '+z' ? [[-hl + 3, GO[0] - 1], [GO[1] + 1, hl - 3]] : [[-hl + 3, hl - 3]]) as Pt[]) gullies(G, f, x0, x1, 3.9, (y) => 1.7 - y * 0.31, Math.round((x1 - x0) / 2.6), 5 + Math.round(x0));
  }
  // its gate: two squat brick piers and a beam
  b.sym((s) => b.box(1.2, 3.6, 2.6, brick, { at: [bx + s * 2.1, 0, OZ] }));
  b.box(5.6, 0.45, 2.2, P.oakDark, { at: [bx, 3.6, OZ] });
  b.box(5.4, 0.5, 2.4, mud, { at: [bx, 4.05, OZ] });

  // ---- the inner wall, 6 m thick at the foot, and its fat round bastions
  ringWall(I, X, Z, INN, { gaps: { '+z': [GI] } });
  b.solid(() => I.add(b, mud));
  const face = (y: number) => 3 - (y * 1.35) / (H + 0.9);
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(X, Z, s);
    for (const [x0, x1] of (s === '+z' ? [[-hl + 4, GI[0] - 3.4], [GI[1] + 3.4, hl - 4]] : [[-hl + 4, -3.4], [3.4, hl - 4]]) as Pt[]) if (x1 > x0) gullies(G, f, x0, x1, H + 0.6, face, Math.round((x1 - x0) * 0.75), 40 + Math.round(x0 * 3));
    // loopholes in the parapet
    const L = new Bag();
    for (let x = -hl + 4; x < hl - 3; x += 2.4) if (s !== '+z' || x < GI[0] - 2 || x > GI[1] + 2) L.box(f, x - 0.12, x + 0.12, H + 0.35, H + 0.75, 1.3, 1.78);
    L.add(b, P.black);
  }
  const bast: [number, number, number, number][] = [[-X, Z, 4.6, 9.6], [X, Z, 4.6, 9.6], [X, -Z, 4.6, 9.6], [-X, -Z, 4.6, 9.6], [-6.4, Z + 1, 3.9, 9], [0, -Z - 1, 3.9, 9], [X + 1, 0, 3.9, 9], [-X - 1, 0, 3.9, 9]];
  for (const [i, [x, z, r, h]] of bast.entries()) {
    b.solid(() => b.lathe([[r, 0], [r * 0.8, h * 0.62], [r * 0.7, h], [r * 0.7, h + 0.95], [r * 0.58, h + 0.95], [r * 0.58, h], [0, h]], i % 2 ? tint(mud, 0.015) : mud, { at: [x, 0, z], segs: 14, jitter: false }));
    const a = Math.atan2(x, z);
    for (let k = -2; k <= 2; k++) gullies(G, fr([x, 0, z], a + k * 0.55), -0.6, 0.6, h * 0.95, (y) => (y < h * 0.62 ? r * (1 - (0.2 * y) / (h * 0.62)) : r * (0.8 - (0.1 * (y - h * 0.62)) / (h * 0.38))) * 0.985, 1, i * 9 + k + 3);
    if (i < 4) {
      // a round thatched hut for the guard
      b.cyl(1.35, 1.9, P.gobarPlaster, { at: [x, h, z], segs: 9 });
      b.cone(2.05, 1.5, P.thatchOld, { at: [x, h + 1.8, z], segs: 9 });
      b.panel(0.65, 1.45, P.oakDark, { at: [x - Math.sin(a) * 1.3, h, z - Math.cos(a) * 1.3], facing: a + Math.PI, depth: 0.04 });
    } else if (i < 6) gun(b, [x, h, z + (z > 0 ? 0.6 : -0.6)], z > 0 ? 0 : Math.PI);
  }
  b.solid(() => G.add(b, dark));

  // ---- the gate through the inner wall: brick, a cusped arch in a frame, a room over it
  const gx = (GI[0] + GI[1]) / 2;
  b.group({ at: [gx, 0, Z] }, () => {
    b.sym((s) => b.box(2.2, 9.4, 7.4, brick, { at: [s * 2.9, 0, 0] }));
    b.box(3.7, 4.3, 7, brick, { at: [0, 5.1, 0] });
    b.archway(3.9, 6.2, tint(brick, 0.03), { at: [0, 0, 3.6], t: 0.5, open: 2.9, openH: 4.7, shape: 'cusped', cusps: 7, frame: P.chunam, surround: P.chunam });
    b.archway(3.9, 6.2, tint(brick, 0.03), { at: [0, 0, -3.6], facing: '-z', t: 0.4, open: 2.9, openH: 4.7, shape: 'pointed' });
    // two flanking towers, whitewashed bands, a shallow curved roof over the watch room
    b.sym((s) => {
      b.cyl(1.7, 9.9, brick, { at: [s * 3.4, 0, 3.6], rTop: 1.45, segs: 10 });
      b.cyl(1.64, 0.3, P.chunam, { at: [s * 3.4, 6.2, 3.6], segs: 10 });
      b.indoDome(1.35, P.limewashOld, { at: [s * 3.4, 9.9, 3.6], segs: 10, rows: 4, profile: 'bulb', swell: 0.1, rise: 1.05 });
    });
    b.box(8, 0.3, 7.7, P.chunam, { at: [0, 9.4, 0] });
    b.sym((s) => b.box(1.45, 4.2, 0.16, P.oakDark, { at: [s * 1.5, 0, 2.6], rotY: s * 1.25 }));
  });

  // ---- inside: beaten earth, the small brick house with its cusped arches, on a court
  b.box(X * 2 - 6, 0.04, Z * 2 - 6, mix(P.earth, P.dungFloor, 0.45), { jitter: false });
  b.box((OX - 1) * 2, 0.03, (OZ - 1) * 2, mix(P.earth, P.grassDry, 0.35), { jitter: false });
  b.group({ at: [-6.4, 0, -5.6] }, () => {
    const wall = P.limewash;
    b.box(15, 0.6, 11.6, brick, { at: [0, 0, 0.4] });
    flatBlock(b, 14, 4, 4.2, wall, { at: [0, 0.6, -3], roof: P.limewashOld, parapet: 0.7 });
    const A = new Bag(), S = new Bag();
    arches(A, fr([0, 0.6, 2]), -5, 5, 0, 4, 3, { open: 2.5, openH: 3.3, shape: 'cusped', t: 0.4, both: true });
    A.add(b, wall);
    S.quad([-4.9, 0.6, -0.86], [4.9, 0.6, -0.86], [4.9, 4.4, -0.86], [-4.9, 4.4, -0.86]);
    S.add(b, tint(wall, -0.09));
    b.panel(1.1, 2.1, P.oakDark, { at: [0, 0.6, -0.85], depth: 0.04 });
    b.sym((s) => b.box(2, 4, 3.4, wall, { at: [s * 6, 0.6, 0.6] }));
    b.sym((s) => b.panel(0.7, 1.2, P.windowDark, { at: [s * 6, 1.8, 2.3], depth: 0.03, shape: 'pointed' }));
    b.box(10.2, 0.3, 3.1, P.limewashOld, { at: [0, 4.6, 0.6] });
    b.chhajja(14.2, 0.9, P.buffSandstone, { at: [0, 4.6, 2.2], spacing: 2.8, bracketH: 0.5 });
    // an upper room with a curved roof
    b.box(4.4, 2.6, 3.4, wall, { at: [3.6, 4.65, -3] });
    b.banglaRoof(4.4, 3.4, 1.1, P.limewashOld, { at: [3.6, 7.25, -3], wall, segs: 6, finials: 0, thick: 0.14 });
    b.panel(0.9, 1.7, P.oakDark, { at: [3.6, 4.7, -1.3], depth: 0.04 });
    b.stairs(3, 0.6, 0.9, 3, brick, { at: [0, 0, 6.6] });
  });
  // the men's rooms, stores, the cattle and their fodder
  flatBlock(b, 11, 2.7, 3.4, P.gobarPlaster, { at: [8.4, 0, -9.4], doors: [-3.6, 0, 3.6], doorH: 1.75, parapet: 0.3 });
  hut(b, 5, 3.4, [13.2, 0, -2.6], -Math.PI / 2, { wall: P.gobarPlaster });
  hut(b, 4.4, 3.4, [-13, 0, 6.8], Math.PI / 2, { wall: P.gobarPlaster });
  for (const x of [11, 14.6]) for (const z of [2.2, 7]) b.box(0.16, 2.2, 0.16, P.oakDark, { at: [x, 0, z] });
  thatch(b, 3.8, 5.2, 1.2, P.thatch, { at: [12.8, 2.2, 4.6] });
  cowsAt(b, [[12.4, 5.6, -1.5], [9.2, 2.8, 0.7], [11.8, 3.6, -1.6], [8.4, 5.8, -0.6]]);
  horse(b, [-1, 0, 6.6], 1.3, 0x7a5240);
  b.loose(() => {
    mound(b, 1.7, 1.7, 2.3, P.thatch, [1.4, 0, -10], 3);
    mound(b, 1.4, 1.4, 1.9, P.thatch, [-14, 0, 1.4], 4);
  });
  well(b, 1.2, [5.4, 0, -1.4], brick);
  neem(b, 9.5, [-6.4, 0, 8], { seed: 12 });
  torch(b, [gx - 4.6, 0, Z + 6], 1.9);
  torch(b, [0.6, 0, 2.2], 1.8, 4);
  b.loose(() => {
    b.sym((s) => b.cone(0.1, 0.24, P.windowLit, { at: [-6.4 + s * 1.67, 0.6, -2.9], segs: 5 }));
    b.light([-6.4, 0.6, -4.4], 3.4, 0xffa050);
  });

  // ---- colliders
  b.sym((s) => {
    b.collider(6, Z * 2 + 6, { at: [s * X, 0, 0] });
    b.collider(3, OZ * 2, { at: [s * OX, 0, 0] });
  });
  b.collider(X * 2, 6, { at: [0, 0, -Z] });
  b.collider(OX * 2, 3, { at: [0, 0, -OZ] });
  b.collider(X + gx - 1.8, 6, { at: [(-X + gx - 1.8) / 2, 0, Z] });
  b.collider(X - gx - 1.8, 6, { at: [(X + gx + 1.8) / 2, 0, Z] });
  b.collider(OX + GO[0], 3, { at: [(-OX + GO[0]) / 2, 0, OZ] });
  b.collider(OX - GO[1], 3, { at: [(OX + GO[1]) / 2, 0, OZ] });
  b.collider(15, 6, { at: [-6.4, 0, -7.2] });
}

export const mudFort: BuildingDef = {
  id: 'mud-fort',
  name: 'Jat mud fort (garhi)',
  style: 'Jat, eighteenth century',
  date: 'c. 1760',
  summary:
    'As Mughal power fails, Jat farmers and landholders make themselves masters of this country and fortify their villages. The material is what lies underfoot: mud from the ditch, laid wet in courses and left to dry in the sun, six metres thick at the foot. ' +
    'It costs little but labour, and it stops artillery better than stone, because a cannon ball sinks in instead of shattering the wall. When an Afghan force came for tribute in 1757 it gained little here, F. S. Growse writes, because the whole population had withdrawn into such forts. ' +
    'The largest of the kind, at Bharatpur, threw back four assaults by the British under Gerard Lake in January and February 1805.',
  materials: ['mud laid in courses', 'thin brick (lakhauri) at the gate and house', 'lime plaster', 'timber', 'thatch'],
  lookFor: [
    { label: 'Mud wall', note: 'Six metres thick at the foot and sloping. Each monsoon cuts runnels in the face, and each winter the village must plaster them up again.', at: [-13, 5, 17] },
    { label: 'Wet ditch', note: 'The wall came out of it. Water keeps ladders and miners away from the foot of the outer wall.', at: [14, -0.9, 27.6] },
    { label: 'Outer wall', note: 'A second, lower wall shields the foot of the main one from cannon and leaves attackers trapped in the lane between.', at: [17, 4, 22.2] },
    { label: 'Crooked approach', note: 'Bridge and outer gap are out of line with the main gate, so nobody can rush or shoot straight through.', at: [-7.2, 4.4, 23] },
    { label: 'Brick gate', note: 'Mud cannot frame a gate, so this one part is brick. The scalloped (cusped) arch is a Mughal court fashion that had reached every landholder by now.', at: [6.4, 4.9, 18.5] },
    { label: 'Cannon', note: 'Light guns stand on the bastions, which are broad enough to work them.', at: [-6.4, 10.2, 17.4] },
  ],
  modelledOn: 'Generic, after the mud forts of the Jats round Mathura, Aligarh and Hathras; the double line of mud walls and the wide ditch are those of Bharatpur (begun about 1732) at a very small scale.',
  build,
};
