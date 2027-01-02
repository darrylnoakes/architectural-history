import { P, donkey, mulberry32, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, SHADE, doorSide, fire, floors, goat, jar, maybe, oneOf, quern, trait } from './shared';

const TAU = Math.PI * 2;

/** A fence or screen of upright reeds along a line in plan, with ragged tops and a tie of cord: 4 triangles a bundle. */
function reeds(b: Builder, pts: [number, number][], h: number, key: string, color: number = P.reedMat): void {
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 7);
  const A = new Mesh(), B = new Mesh(), T = new Mesh();
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x, z] = pts[i], [x1, z1] = pts[i + 1];
    const t = h + (rnd() - 0.5) * 0.3, m = h + (rnd() - 0.3) * 0.35;
    const c: Vec3 = [(x + x1) / 2, m, (z + z1) / 2];
    const M = (i * 7) % 5 < 3 ? A : B;
    M.quad([x, 0, z], [x1, 0, z1], [x1, t - 0.1, z1], [x, t, z]).tri([x, t, z], [x1, t - 0.1, z1], c);
    T.quad([x, h * 0.62, z], [x1, h * 0.62, z1], [x1, h * 0.62 + 0.06, z1], [x, h * 0.62 + 0.06, z]);
  }
  A.add(b, color);
  B.add(b, tint(color, -0.06));
  T.add(b, tint(color, -0.2));
}

/**
 * A hut with rounded corners: a bank of earth at its foot, reeds daubed with mud to an uneven line and
 * bare above it, posts standing through, and a flat ragged roof of brush and mats. `p` runs from 2 (an
 * oval) upward (a rounded oblong).
 */
function hut(b: Builder, cx: number, cz: number, rx: number, rz: number, h: number, p: number, mud: number, daub: number, doorA: number, key: string): void {
  const n = 28, rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 1);
  const at = (i: number, k = 1): [number, number] => {
    const a = (i / n) * TAU, s = Math.sin(a), c = Math.cos(a);
    const r = Math.pow(Math.pow(Math.abs(s), p) + Math.pow(Math.abs(c), p), -1 / p);
    return [s * r * rx * k, c * r * rz * k];
  };
  const doorI = Math.round((doorA / TAU) * n);
  const isDoor = (i: number) => Math.abs(((i - doorI + n * 1.5) % n) - n / 2) < 1.2;
  const D = new Mesh(), R = new Mesh(), S = new Mesh(), E = new Mesh(), K = new Mesh(), M = new Mesh(), V = new Mesh();
  const top = Array.from({ length: n }, () => h * daub + (rnd() - 0.5) * 0.3);
  const rag = Array.from({ length: n }, () => 1.09 + rnd() * 0.12);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = at(i), c = at(j), q = (e: [number, number], y: number): Vec3 => [e[0], y, e[1]];
    if (isDoor(i)) K.quad(q(at(i, 0.9), 0), q(at(j, 0.9), 0), q(at(j, 0.9), h), q(at(i, 0.9), h));
    else {
      D.quad(q(a, 0), q(c, 0), q(at(j, 0.985), top[j]), q(at(i, 0.985), top[i]));
      (i % 2 ? R : S).quad(q(at(i, 0.97), top[i] - 0.05), q(at(j, 0.97), top[j] - 0.05), q(at(j, 0.95), h), q(at(i, 0.95), h));
      E.quad(q(at(i, 1.17), 0), q(at(j, 1.17), 0), q(at(j, 1), 0.24), q(at(i, 1), 0.24));
    }
    // the roof: a mat with a ragged edge, hanging a little
    const o = at(i, rag[i]), e = at(j, rag[j]);
    M.tri(q(at(i, 0.8), h + 0.2), q(at(j, 0.8), h + 0.2), [0, h + 0.24, 0]);
    M.quad(q(o, h + 0.1), q(e, h + 0.1), q(at(j, 0.8), h + 0.2), q(at(i, 0.8), h + 0.2));
    V.quad(q(o, h + 0.1), q(e, h + 0.1), q(e, h - 0.08 - (i % 3) * 0.04), q(o, h - 0.08 - ((i + 2) % 3) * 0.04));
  }
  b.group({ at: [cx, 0, cz] }, () => {
    D.add(b, mud, { jitter: true });
    R.add(b, P.reedMat);
    S.add(b, tint(P.reedMat, -0.07));
    E.add(b, tint(P.nileMud, 0.05));
    K.add(b, SHADE);
    M.add(b, tint(P.reedMat, -0.03));
    V.add(b, tint(P.reedMat, -0.12));
    // the posts, standing a hand above the roof
    for (let i = 0; i < 8; i++) {
      const [x, z] = at((i + 0.5) * (n / 8), 0.985);
      b.cyl(0.075, h + 0.24 + ((i * 5) % 4) * 0.07, P.bark, { at: [x, 0, z], segs: 5, rTop: 0.055, ...Q });
    }
    // branches laid over the mats to hold them down
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * rz * 0.42, l = rx * (0.8 + 0.12 * ((i * 3) % 3));
      b.beam([-l, h + 0.24, z + 0.12 * (i % 2)], [l * (0.86 + 0.08 * (i % 3)), h + 0.27, z - 0.22 + 0.2 * ((i * 2) % 3)], 0.07, 0.07, P.bark, Q);
    }
  });
}

/** c. 3500 BC: a hut of posts, reeds and mud. */
export const naqadaHut: BuildingDef = {
  id: 'naqada-hut',
  name: 'Hut of posts, reeds and mud',
  style: 'Naqada culture',
  date: 'about 3500 BC',
  summary:
    'One low room for a family of farmers. Wooden posts carry walls of upright reeds daubed with river mud, and a flat roof of brush and mats. ' +
    'You step down to go in, because the floor is dug about half a metre into the ground, which keeps out wind and heat. Most of the day is spent outside, behind a screen of reeds that keeps the north wind off the fire. ' +
    'No house of this age stands. This one is known because a neighbouring kiln set it alight: the fire turned posts and mats to charcoal and baked the mud hard.',
  materials: ['wooden posts', 'reeds and reed mats', 'Nile mud', 'brush'],
  lookFor: [
    { label: 'Daubed reeds', note: 'Bundles of reeds stand upright between the posts and are smeared with mud on the lower part, where animals rub and rain splashes.', at: [1.2, 0.75, 1.75] },
    { label: 'Low doorway', note: 'The walls stand only about 1.5 metres above the ground. Inside, the sunken floor gives room to stand.', at: [2.2, 0.9, 1.6] },
    { label: 'Roof of brush and mats', note: 'Flat, because it almost never rains here. Branches hold the mats down.', at: [0.2, 1.9, -0.4] },
    { label: 'Wind-break', note: 'A curved screen of reeds beside the hearth. Rows of post-holes outside such houses are thought to come from screens and porches of this kind.', at: [-1.9, 1.3, 5.3] },
    { label: 'Pen', note: 'Goats, sheep, cattle, pigs and donkeys were all kept by this date.', at: [-2.6, 0.95, -5.4] },
  ],
  modelledOn:
    'The burnt house at Hierakonpolis (site HK29), up the river near Edfu, dug by Michael Hoffman in 1978: about 4 by 3.5 metres, with eight posts, a floor half a metre deep, a hearth in one corner and a storage pot sunk in another. The yard is generic, after post-holes of the same age at Naqada.',
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [tint(P.nileMud, 0.09), tint(P.nileMud, 0.04), P.mudBrickEgypt]);
    const p = oneOf(b, 'plan', [4.5, 2, 2.6, 6]); // oblong with round corners, or oval
    const k = 0.92 + (b.variant ? trait(b, 'size') * 0.2 : 0.08);
    // the trodden yard: an uneven oval, not a plot with corners
    {
      const yard = new Mesh();
      const [w0, w1] = [trait(b, 'yard') * TAU, trait(b, 'yard2') * TAU];
      const at = (i: number): [number, number, number] => {
        const t = (-i / 16) * TAU;
        const k = 0.88 + 0.1 * Math.sin(2 * t + w0) + 0.06 * Math.sin(3 * t + w1);
        return [4.2 * k * Math.cos(t), 0.015, -0.1 + 7.4 * k * Math.sin(t)];
      };
      for (let i = 0; i < 16; i++) yard.tri([0, 0.015, -0.1], at(i), at(i + 1));
      yard.add(b, tint(P.desertSand, -0.09));
    }
    hut(b, s * 0.9, -0.3, 2.15 * k, 1.95 * k, 1.5 + (b.variant ? trait(b, 'high') * 0.3 : 0.05), p, mud, oneOf(b, 'daub', [0.68, 0.45, 0.85]), s * 0.62 + (s < 0 ? TAU : 0), 'hut');

    // a smaller round hut behind, for stores, on some plots
    const store = maybe(b, 'store', 0.6);
    if (store) hut(b, s * 2.5, -5.4, 1.2, 1.15, 1.25, 2, tint(mud, -0.03), 0.5, s > 0 ? TAU - 0.8 : 0.8, 'store');

    // the wind-break and the hearth in its shelter
    const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [cx + Math.sin(a0 + ((a1 - a0) * i) / n) * r, cz + Math.cos(a0 + ((a1 - a0) * i) / n) * r]);
    const wx = -s * 1.6, wz = 3.7;
    const w = arc(wx, wz, 1.65, -1.75, 1.1, 18).map(([x, z]): [number, number] => [s > 0 ? x : 2 * wx - x, z]);
    reeds(b, w, 1.25, 'break');
    for (const i of [0, 6, 12, 18]) b.cyl(0.05, 1.5, P.bark, { at: [w[i][0], 0, w[i][1]], segs: 4, ...Q });
    fire(b, [wx, 0.01, wz], 0.32);
    b.loose(() => floors(b, [[wx - 1.2, wx - 0.3, wz + 0.25, wz + 1.0]], 0.04, P.reedMat));
    // jars: the black-topped red ware of the time, one let into the ground
    const red = 0x9c4b36;
    jar(b, [wx + s * 0.8, 0, wz - 0.75], 0.2, red);
    jar(b, [wx + s * 1.25, 0, wz - 0.55], 0.16, tint(red, 0.05), 1.3);
    jar(b, [s * 3.3, -0.35, 2.6], 0.36, P.mudBrickPale);
    if (maybe(b, 'grind', 0.6)) quern(b, [s * 2.7, 0, 4.6]);

    // the pen
    const px = -s * 2.6, pz = -5.3;
    reeds(b, arc(px, pz, 1.55, 0.35, TAU - 0.15, 18), 0.85, 'pen', tint(P.reedMat, -0.1));
    const beast = oneOf(b, 'beast', ['goats', 'goats', 'donkey']);
    if (beast === 'goats') {
      goat(b, [px - 0.3, 0, pz - 0.2], 0.6, 0x5c4636);
      goat(b, [px + 0.55, 0, pz + 0.3], 2.2, 0xb79f80);
    } else donkey(b, [px, 0, pz], 0.4);

    // a fence of reeds along one side
    const z0 = maybe(b, 'fence', 0.4, false) ? -7.4 : 0.5;
    const n = Math.round((6.8 - z0) / 0.3);
    reeds(b, Array.from({ length: n + 1 }, (_, i): [number, number] => [s * 4.2 + 0.06 * Math.sin(i * 0.8), z0 + i * 0.3]), 1.1, 'side', tint(P.reedMat, -0.05));

    b.collider(4.4, 4, { at: [s * 0.9, 0, -0.3] });
    if (store) b.collider(2.3, 2.3, { at: [s * 2.5, 0, -5.4] });
    b.collider(3, 3, { at: [px, 0, pz] });
  },
};
