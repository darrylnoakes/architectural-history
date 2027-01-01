import { P, camel, donkey, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, block, clutter, fr, oven, patches, ringWall, sideOf, torch, uTower, wallStair, type Pt } from './shared';

/** Half-sides of the square, its middle, the height of the wall walk and of the parapet. */
const X = 22.6, Z = 22, CZ = -3.2, WALK = 3.1, TOP = 4.3, T = 2;

function build(b: Builder) {
  const stone = mix(P.desertGravel, P.cliffLimestone, 0.35), mud = P.mudPlasterNile, lime = P.limewashNile;
  const C: [number, number, number] = [0, 0, CZ];

  // ---- the wall: rough stone laid dry, leaning in, with a walk behind a parapet
  const W = new Bag(), gate: Pt = [-1.5, 1.5];
  ringWall(W, X, Z, [[0.35, 0], [0, TOP], [-0.6, TOP], [-0.62, WALK], [-T, WALK], [-T - 0.2, 0]], { gaps: { '+z': [gate] } });
  // half-round towers at the corners and either side of the gate
  for (const [x, z, a] of [[1, 1, 0.25], [1, -1, 0.75], [-1, -1, 1.25], [-1, 1, 1.75]] as const) uTower(W, fr([x * (X - 0.9), 0, z * (Z - 0.9)], a * Math.PI), 0, 2.7, 0, TOP + 0.5, { out: 0.7, back: 0.8, lean: 0.06, segs: 7 });
  b.sym((s) => uTower(W, fr([0, 0, Z]), s * 3.7, 2.1, 0, TOP + 0.5, { back: 1.4, lean: 0.06, segs: 7 }));
  // two stairs up to the walk
  wallStair(W, fr([5.4, 0, Z - T - 0.05]), 4.6, WALK, 1, 8);
  wallStair(W, fr([-10, 0, Z - T - 0.05]), 4.6, WALK, 1, 8);
  W.add(b, stone, { at: C });
  b.group({ at: C }, () => {
    for (const [i, s] of (['+z', '+x', '-z', '-x'] as const).entries()) {
      const { f, hl } = sideOf(X, Z, s);
      const face = (y: number) => 0.35 - (0.35 * y) / TOP;
      if (s === '+z') {
        patches(b, f, -hl + 3.4, -6.2, 0.2, 4, face, 24, stone, { seed: 5 });
        patches(b, f, 6.2, hl - 3.4, 0.2, 4, face, 24, stone, { seed: 6 });
      } else patches(b, f, -hl + 3.4, hl - 3.4, 0.2, 4, face, 34, stone, { seed: i });
    }
    // the gate: a flat lintel, two leaves standing open
    b.box(3.3, 0.4, T + 0.3, P.palmLog, { at: [0, 2.75, Z - T / 2] });
    b.box(3.2, 1.1, T, stone, { at: [0, 3.15, Z - T / 2] });
    b.sym((s) => b.box(0.12, 2.7, 1.4, tint(P.palmLog, -0.08), { at: [s * 1.38, 0, Z - T - 0.5] }));

    // ---- the well: a broad stone-lined shaft in a hollow bank of what was dug out of it
    b.lathe([[6.3, 0], [5.2, 0.75], [4.4, 0.85], [4.2, 0.2]], tint(stone, -0.02), { segs: 14 });
    b.lathe([[4.25, 0.22], [2.7, 0.14]], tint(stone, -0.12), { segs: 14 });
    b.cyl(2.75, 0.13, tint(P.nileMud, -0.26), { segs: 14 });
    // the head of the stair that winds down it
    for (let i = 0; i < 4; i++) b.box(0.55, 0.2, 1.3, tint(stone, 0.05), { at: [-3.1 + i * 0.5, 0.62 - i * 0.14, 3.3] });
    for (const x of [-1.4, 1.4]) b.beam([x, 0.8, -4.6], [x * 0.25, 3.1, -1.8], 0.16, 0.16, P.palmLog);
    b.beam([0, 3, -4.7], [0, 3.05, -1.2], 0.14, 0.14, P.palmLog);

    // ---- the cistern beside it, lined with lime plaster, and the pipe to the trough outside
    const cx = 11.6, cz = 3.2, Q = new Bag();
    ringWall(Q, 3.2, 2.1, [[0, 0], [-0.05, 1.3], [-0.5, 1.3], [-0.5, 0.3]]);
    Q.add(b, lime, { at: [cx, 0, cz] });
    b.box(5.4, 0.85, 3.2, tint(P.water, -0.04), { at: [cx, 0, cz] });
    b.beam([cx - 3.2, 0.95, cz], [4.4, 0.85, cz - 1.2], 0.35, 0.22, lime);
    b.beam([cx + 1.5, 0.3, cz + 2.1], [cx + 1.5, 0.3, Z + 0.9], 0.28, 0.24, tint(P.romanBrickEgypt, 0.04));

    // ---- rooms built against the inside of the wall, all doors to the court
    const row = (x: number, z: number, rotY: number, n: number, w: number) => {
      const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w);
      block(b, n * w, 2.5, 3.6, mud, { at: [x, 0, z], rotY, doors: xs, doorW: 0.8, doorH: 1.7, parapet: 0.2, ribs: xs.slice(1).map((v) => v - w / 2), lean: 0.03 });
    };
    row(-X + T + 1.95, 0.8, Math.PI / 2, 10, 3.3);
    row(X - T - 1.95, 1.5, -Math.PI / 2, 9, 3.2);
    row(-9.4, -Z + T + 1.95, 0, 5, 3);

    // the shrine, facing the gate: limewashed, a step, two small columns and a niche for the god
    const sz = -Z + T + 1.9;
    block(b, 4.4, 3.3, 3.6, lime, { at: [1.2, 0, sz], doors: [0], doorW: 1.3, doorH: 2.3, doorColor: tint(P.nileMud, -0.16), parapet: 0.3 });
    b.box(5, 0.3, 1.8, stone, { at: [1.2, 0, sz + 2.6] });
    b.sym((s) => b.column(0.17, 2.3, lime, { at: [1.2 + s * 1.5, 0.3, sz + 3.1], segs: 6 }));
    b.box(3.9, 0.3, 1.6, lime, { at: [1.2, 2.6, sz + 2.6] });
    b.box(0.7, 0.75, 0.7, stone, { at: [1.2, 0, sz + 5.2] });

    // ---- the bath in the far corner: two brick tubs, and a small round hot room under a dome
    const bx = 15.6, bz = -Z + T + 2.2, R = new Bag();
    ringWall(R, 3, 2.1, [[0, 0], [-0.06, 2.5], [-0.4, 2.5], [-0.4, 0]], { gaps: { '+z': [[-2.2, -1.3]] } });
    R.add(b, mud, { at: [bx, 0, bz] });
    for (const x of [-0.1, 1.5]) {
      const U = new Bag();
      ringWall(U, 0.55, 0.95, [[0, 0], [0, 0.65], [-0.16, 0.65], [-0.16, 0.2]]);
      U.add(b, tint(P.romanBrickEgypt, 0.03), { at: [bx + x, 0, bz - 0.55] });
      b.box(0.8, 0.42, 1.6, P.water, { at: [bx + x, 0, bz - 0.55] });
    }
    if (!b.cutaway) b.box(5.9, 0.25, 4.1, tint(mud, -0.05), { at: [bx, 2.4, bz] });
    b.lathe([[1.4, 0], [1.35, 2.1], [1, 2.9], [0, 3.35]], tint(P.romanBrickEgypt, 0.02), { at: [bx - 4.3, 0, bz - 0.6], segs: 10 });

    oven(b, [-14.6, 0, -11], 0.6);
    clutter(b, [-12.8, 0, 8.5], 1.2);
    clutter(b, [-18.4, 2.5, -4], 1.5);
    waterJars(b, [6.8, 0, 8.3], -0.4, { kind: 'ballas', n: 8 });
    b.loose(() => b.beam([13.4, 0, -7.4], [13.4, 0.4, -9.8], 1.3, 0.08, P.reedMat));
    torch(b, [3.4, 0, Z - T - 1.6], 1.8, 4.5);
    torch(b, [3.9, 0, sz + 3.4], 1.6, 3);
    donkey(b, [7.8, 0, -3.5], 2, { panniers: true });
  });

  // ---- outside: the trough, a caravan resting, and the rubbish heap where the letters were found
  const tr = new Bag();
  ringWall(tr, 3.4, 0.65, [[0, 0], [0, 0.6], [-0.18, 0.6], [-0.18, 0.2]]);
  tr.add(b, lime, { at: [13.1, 0, CZ + Z + 1.5] });
  b.box(6.4, 0.45, 0.95, tint(P.water, -0.04), { at: [13.1, 0, CZ + Z + 1.5] });
  camel(b, [11.4, 0, CZ + Z + 3.9], Math.PI, { load: false });
  camel(b, [14.6, 0, CZ + Z + 4], Math.PI - 0.2, { load: true });
  camel(b, [5.6, 0, CZ + Z + 6.4], 1.2, { kneeling: true, load: true });
  b.loose(() => {
    for (const [x, z, r] of [[8.6, 25.2, 0.6], [9.5, 25.6, 0.5]] as const) b.box(r, r * 0.9, r, P.linenSail, { at: [x, 0, z] });
  });
  const H = new Bag(), n = 9;
  const ring = (k: number, y: number) => Array.from({ length: n }, (_, i) => [Math.sin((i / n) * 6.283) * 5.6 * k * (1 + 0.13 * Math.sin(i * 2.7)), y, Math.cos((i / n) * 6.283) * 2.9 * k] as [number, number, number]);
  const A = ring(1, 0), B = ring(0.55, 0.85);
  for (let i = 0; i < n; i++) {
    H.quad(A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]);
    H.tri(B[i], B[(i + 1) % n], [0, 1.1, 0]);
  }
  H.add(b, tint(P.desertGravel, -0.08), { at: [-13.5, 0, 24.6] });
  for (let i = 0; i < 9; i++) b.box(0.3, 0.05, 0.22, P.terracotta, { at: [-15.6 + i * 0.55, 0.9, 25 + 0.35 * Math.sin(i * 2)], rotY: i });

  // ---- what stops a walker
  const cz = CZ;
  b.sym((s) => {
    b.collider(T + 0.4, Z * 2, { at: [s * (X - 0.9), 0, cz] });
    b.collider(X - 1.5, T + 0.4, { at: [s * (X + 1.5) / 2, 0, cz + Z - 0.9] });
    b.collider(3.8, 3.5, { at: [s * 3.7, 0, cz + Z + 0.4] });
  });
  b.collider(X * 2, T + 0.4, { at: [0, 0, cz - Z + 0.9] });
  b.collider(3.6, 33, { at: [-X + T + 1.95, 0, cz + 0.8] });
  b.collider(3.6, 28.8, { at: [X - T - 1.95, 0, cz + 1.5] });
  b.collider(15, 3.6, { at: [-9.4, 0, cz - Z + T + 1.95] });
  b.collider(4.4, 3.6, { at: [1.2, 0, cz - Z + T + 1.9] });
  b.collider(9, 4.2, { at: [14.1, 0, cz - Z + T + 2.2] });
  b.collider(9.5, 9.5, { at: [0, 0, cz] });
  b.collider(6.4, 4.2, { at: [11.6, 0, cz + 3.2] });
}

export const desertStation: BuildingDef = {
  id: 'desert-station',
  name: 'Desert road station',
  style: 'Roman military',
  date: 'c. AD 100',
  summary:
    'A praesidium, one of the small Roman forts a day’s march or less apart on the road from Koptos to the Red Sea. ' +
    'A few soldiers guard the well, for without water there is no road, and the pepper of India came to Rome by roads like this. The walls are of stones picked up on the spot, laid without mortar, and no higher than they need be against raiders. ' +
    'Hundreds of letters written on broken pots have been dug out of the rubbish heaps by such gates: they speak of patrols, raids, sickness and vegetables from the valley. By the middle of the third century most of the stations on this road were empty.',
  materials: ['rough desert stone laid dry', 'mud', 'fired brick and lime plaster for water', 'palm logs'],
  lookFor: [
    { label: 'The well', note: 'The reason for the fort. The wide shaft fills the middle of the court, in a ring of the gravel dug out of it; only the top of its winding stair is shown.', at: [-2.4, 1, 0.2] },
    { label: 'Cistern', note: 'Water drawn from the well is stored in a tank lined with lime plaster. Some stations had one, others did not.', at: [11.6, 1.4, 2] },
    { label: 'Trough outside', note: 'A pipe carries water through the wall, so that caravans can drink without coming inside.', at: [13.1, 0.8, 20.3] },
    { label: 'Half-round towers', note: 'They stand at the corners and beside the one gate, hardly higher than the wall walk they serve.', at: [3.7, 5, 20.2] },
    { label: 'Bath', note: 'Two brick tubs and a small round hot room. Even here, Roman soldiers had a bath.', at: [15.6, 1.2, -20.6] },
    { label: 'Shrine', note: 'A small limewashed room for the gods who protect the garrison.', at: [1.2, 3.1, -17.8] },
  ],
  modelledOn: 'Krokodilo (al-Muwayh) and Maximianon (al-Zarqa) on the road from Koptos to Myos Hormos, about 53 by 52 and 56 by 56 m, dug by a French team under Helene Cuvigny from 1994 to 1997. The size and wall height are close to theirs; the bath follows Maximianon, which had no cistern, so the tank comes from other stations. The hollow in the ground round the well is left out.',
  influences: ['monsoon-road'],
  build,
};
