import { P, datePalm, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bulb, heap, maybe, oneOf, oven, pot, trait, type Batch } from './shared';

/*
 * Stands alone, 44 x 40. A square open to the road at +Z: the mosque on its left, its prayer wall
 * behind (-Z); two courtyard houses on the right; two behind, one of them with a vaulted market
 * arcade along its front. All mud brick: domes over the square rooms, barrel vaults over the long ones.
 */
type Put = [x: number, z: number, rot: number];
const HOUSES: Put[] = [[10.6, 9.2, -Math.PI / 2], [10.6, -3.4, -Math.PI / 2], [3.2, -8.6, 0], [-9.6, -6.0, 0]];
const MX = -13.6;
const MZ = 13.2; // the mosque's front wall

/** Openwork in brick: a panel of small triangular holes. */
function claustra(m: Batch, p: number, u: number, y: number, w: number, h: number, c: number): void {
  m.pane('+z', p, u - w / 2, u + w / 2, y, y + h, tint(c, 0.05), 0.02);
  const nx = Math.max(2, Math.round(w / 0.36)), ny = Math.max(2, Math.round(h / 0.36)), [a, d] = [w / nx, h / ny];
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) {
    const x = u - w / 2 + a * i, z = p + 0.035, v = y + d * k, up = (i + k) % 2 === 0;
    m.face(up ? [[x + 0.05, v + 0.06, z], [x + a - 0.05, v + 0.06, z], [x + a / 2, v + d - 0.05, z]] : [[x + 0.05, v + d - 0.06, z], [x + a - 0.05, v + d - 0.06, z], [x + a / 2, v + 0.05, z]], [0, 0, 1], SHADE);
  }
}

export const newGourna: BuildingDef = {
  id: 'new-gourna',
  name: 'New Gourna, Hassan Fathy’s village',
  style: 'Modern architecture in mud brick',
  date: '1946 to 1949',
  summary:
    'In 1945 the Department of Antiquities asked the architect Hassan Fathy for a new village on the west bank at Luxor. The people of Gourna lived among the ancient tombs, some of them dealt in what they found there, and the government meant to move them all, some nine hundred families. ' +
    'Steel, cement and timber were scarce after the war, so Fathy built in mud brick, with masons from near Aswan who could still raise a vault without a wooden frame. Each house was planned round its own court, with a dome over the square room and vaults over the rest. ' +
    'Work stopped after about three seasons with perhaps a fifth of the village built, and most of the families would not move: they had not asked for it, and their living was on the hill. The model is a fragment, not the plan: one mosque and four houses drawn together round a small square.',
  materials: ['sun-dried mud brick', 'mud plaster', 'openwork brick screens (claustra)', 'timber doors'],
  lookFor: [
    { label: 'Outside stair', note: 'The call to prayer was given from the minaret, reached by a long open stair up the front of the mosque.', at: [-15.4, 2.6, 14.3] },
    { label: 'Square minaret', note: 'Short, square and plain, after old village minarets of Upper Egypt and not the tall ones of Cairo.', at: [-8.4, 10.9, 12.0] },
    { label: 'Dome on a square', note: 'The best room of each house is square and domed, a form Fathy took from old Cairo houses and rural tombs.', at: [12.8, 6.6, 0] },
    { label: 'Nubian vault', note: 'Laid in thin leaning rings against an end wall, so that no timber centring is needed.', at: [1.1, 4.8, -7.3] },
    { label: 'Claustra', note: 'Screens of brick set in triangles let air into rooms and loggias and keep out the glare.', at: [10.3, 1.9, 0] },
  ],
  modelledOn:
    'New Gourna, opposite Luxor, by Hassan Fathy, designed in 1945 and built from 1946 to 1949. The dome, the outside stair and the square minaret of the mosque, the vaults and the claustra are taken from it, in simplified form and at about two thirds of the size; the grouping round this square is invented. He told the story himself in “Gourna: A Tale of Two Villages” (Cairo, 1969), printed again in Chicago in 1973 as “Architecture for the Poor”.',
  influences: ['fathy-earth'],
  revisions: [
    { year: 2021, note: 'The Ministry of Culture and UNESCO, who began work in 2018, finished a first phase of restoration in 2021: the mosque has been repaired and replastered. Of the houses Fathy built, many had by then been altered or replaced in concrete and fired brick.' },
  ],
  build(b) {
    const base = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.cliffLimestone, 0.35), tint(P.mudPlasterNile, -0.03)]);
    const wood = oneOf(b, 'wood', [P.cedarMast, P.doorTurquoise, P.palmLog]);
    const ground = tint(P.desertSand, -0.05);

    /** A courtyard house, 11 wide and 11 deep, its front at z = 0. `flip` puts the domed guest room on the right. */
    const house = (m: Batch, k: number, flip: 1 | -1, front: boolean): void => {
      const c = tint(base, (trait(b, `hc${k}`) - 0.5) * 0.035), f = flip;
      const span = (u0: number, u1: number): [number, number] => (f > 0 ? [u0, u1] : [-u1, -u0]);
      // the front range: a domed guest room, the way in, a vaulted room end-on to the square
      const [g0, g1] = span(-5.5, -1.3), [v0, v1] = span(1.5, 5.5);
      m.mud(g0, g1, -4.4, 0, 3.7, c, { sunk: 0.3, key: k + 1, uneven: 0.03, lean: 0.015 });
      m.dome((g0 + g1) / 2, -2.2, 3.4, 3.5, 2.6, tint(c, 0.02), { drum: 0.55, tall: true });
      m.mud(v0, v1, -4.4, 0, 2.7, c, { sunk: 0.2, key: k + 2, uneven: 0.03, lean: 0.01 });
      m.vault(v0 + 0.05, v1 - 0.05, -4.35, -0.08, 2.5, 1.6, 'z', tint(c, 0.02), 2);
      const [e0, e1] = f < 0 ? [v1, g0] : [g1, v0];
      m.arcade(e0, e1, -0.35, 0.4, 0, 3.0, [{ u: (e0 + e1) / 2, w: 1.35, spring: 1.6, rise: 0.67 }], c, 5);
      m.pane('+z', -0.35, (e0 + e1) / 2 - 0.68, (e0 + e1) / 2 + 0.68, 0, 1.75, wood, 0.0);
      if (front) {
        m.arch(0, (v0 + v1) / 2, 1.0, 1.0, 0.75, 0.45, SHADE, 0.02, 5);
        claustra(m, 0.0, (g0 + g1) / 2, 1.5, 1.1, 0.75, c);
        m.taper(g0 + 0.5, g1 - 0.5, 0, 0.42, 0, 0.5, 0.03, tint(c, 0.02));
        m.pane('+z', -0.06, (v0 + v1) / 2 - 0.12, (v0 + v1) / 2 + 0.12, 3.15, 3.5, SHADE, 0.02);
      }
      // the back range: a dome between two vaults laid across, one of them under an upper loggia
      m.mud(-5.5, 5.5, -11, -7.2, 3.2, c, { sunk: 0.25, key: k + 3, uneven: 0.04, lean: 0.012 });
      m.dome(-f * 0.2, -9.1, 2.95, 3.2, 2.3, tint(c, 0.02), { drum: 0.45, tall: true });
      const [r0, r1] = span(1.7, 5.3);
      m.vault(r0, r1, -10.8, -7.4, 2.9, 1.35, 'x', tint(c, 0.015), 2);
      const [l0, l1] = span(-5.4, -2.0);
      m.arcade(l0, l1, -7.45, 0.35, 2.95, 5.3, [{ u: l0 + 0.95, w: 1.05, spring: 1.2, rise: 0.52, sill: 3.65 }, { u: l1 - 0.95, w: 1.05, spring: 1.2, rise: 0.52, sill: 3.65 }], c, 5);
      m.box(l0, l1, 2.95, 5.3, -10.9, -10.55, c);
      m.box(l0, l0 + 0.35, 2.95, 5.3, -10.55, -7.62, c);
      m.box(l1 - 0.35, l1, 2.95, 5.3, -10.55, -7.62, c);
      m.vault(l0 + 0.02, l1 - 0.02, -10.88, -7.3, 5.28, 1.05, 'z', tint(c, 0.02), 2);
      m.at(0, 0, 0, () => claustra(m, 10.9, -(l0 + l1) / 2, 3.7, 1.5, 1.1, c), Math.PI);
      m.at(0, 0, 0, () => { m.arch(11.0, 0.2 * f, 0.7, 1.3, 0.6, 0.3, SHADE, 0.015, 4); m.arch(11.0, 3.4 * f, 0.8, 1.2, 0.7, 0.4, SHADE, 0.015, 4); }, Math.PI);
      if (k === 0) m.at(0, 0, 0, () => { m.arch(5.47, 2.2, 0.9, 1.2, 0.7, 0.4, SHADE, 0.02, 5); m.arch(5.45, 9.1, 0.8, 1.3, 0.7, 0.4, SHADE, 0.02, 5); }, Math.PI / 2);
      // the court: walls at the sides, the stair to the loggia, an oven, a stall for the animals
      for (const s of [-1, 1]) m.mudWall(s * 5.32, -4.3, s * 5.32, -7.3, 2.7, 0.34, c, k + 7);
      m.floor(-5.2, 5.2, -7.2, -4.3, 0.03, tint(ground, -0.04));
      for (const u of [-f * 0.2, r0 + (r1 - r0) / 2]) m.arch(-7.2, u, 1.5, 0, 1.5, 0.75, SHADE, 0.02, 6);
      m.at(0, 0, -6.7, () => m.steps(-0.45, 0.45, 0, 2.95, f * 1.5 - 0.4 * f, f * 5.0 - 0.4 * f, 9, tint(c, 0.02)), -Math.PI / 2);
      m.box(g0 + 0.1, g1 - 0.6, 1.95, 2.05, -5.9, -4.4, P.reedMat, { under: true });
      oven(b, m, f * 4.4, 0, -5.4, 0.42, k === 1, -f * 0.8);
      pot(m, f * 1.2, 0, -4.8, 0.25);
    };

    batch(b, (m) => {
      m.floor(-21.8, 21.8, -19.8, 19.6, 0.012, ground);
      m.floor(-6.6, 10.0, -5.6, 15.5, 0.022, tint(ground, 0.035));
      HOUSES.forEach(([x, z, rot], k) => m.at(x, 0, z, () => house(m, k, b.variant ? (trait(b, `fl${k}`) < 0.5 ? 1 : -1) : k % 2 ? -1 : 1, k !== 2), rot));
    });

    // ---- the market arcade before the house at the back of the square
    batch(b, (m) => {
      const c = tint(base, 0.02);
      const [x0, x1, z0, z1] = [-2.4, 8.8, -8.6, -5.9], n = 4, w = (x1 - x0) / n;
      m.arcade(x0, x1, z1 - 0.2, 0.42, 0, 3.35, Array.from({ length: n }, (_, i) => ({ u: x0 + w * (i + 0.5), w: 1.95, spring: 1.5, rise: 1.0 })), c, 6);
      for (const x of [x0 + 0.2, x1 - 0.2]) m.box(x - 0.2, x + 0.2, 0, 3.35, z0, z1 - 0.41, c);
      for (let i = 0; i < n; i++) m.vault(x0 + w * i + 0.03, x0 + w * (i + 1) - 0.03, z0, z1 - 0.06, 3.1, 1.25, 'z', tint(c, (i % 2) * 0.015), 3);
      for (let i = 0; i < n; i++) {
        const u = x0 + w * (i + 0.5), t = trait(b, `st${i}`);
        if (t < 0.3) heap(m, u, 0, -7.4, 0.7, 0.6, P.wheatRipe);
        else if (t < 0.8) m.loose(() => { m.box(u - 0.8, u + 0.8, 0, 0.55, -7.9, -7.0, P.palmLog); m.box(u - 0.7, u + 0.7, 0.55, 0.7, -7.8, -7.1, [P.doorTurquoise, P.reliefYellow, P.reliefRed, P.berseemGreen][i]); });
      }
    });

    // ---- what is in the square
    batch(b, (m) => {
      // a well under a small dome on four piers
      const [x, z] = [2.6, 5.6];
      m.turn([[1.9, 0], [1.9, 0.25], [0, 0.25]], 8, x, 0, z, tint(base, -0.03));
      m.turn([[0.65, 0.25], [0.62, 0.95], [0.45, 0.95], [0.45, 0.5], [0, 0.5]], 9, x, 0, z, base);
      for (const s of [-1, 1]) for (const q of [-1, 1]) m.box(x + s * 1.1 - 0.17, x + s * 1.1 + 0.17, 0.25, 2.5, z + q * 1.1 - 0.17, z + q * 1.1 + 0.17, base);
      m.box(x - 1.32, x + 1.32, 2.5, 2.75, z - 1.32, z + 1.32, base, { under: true });
      m.dome(x, z, 2.75, 2.4, 1.35, tint(base, 0.02), { drum: 0.12 });
      // a walled plot in the corner that was never built on
      m.mudWall(10.8, -11.2, 21.4, -11.2, 1.5, 0.4, base, 31);
      m.mudWall(21.4, -11.2, 21.4, -19.3, 1.3, 0.4, base, 32);
      m.mudWall(21.4, -19.4, 10.8, -19.4, 1.5, 0.4, base, 33);
      m.loose(() => {
        for (let i = 0; i < 4; i++) m.box(13.2 + i * 1.3, 14.3 + i * 1.3, 0, 0.5 + (i % 3) * 0.25, -17.9, -17.1, P.mudBrickEgypt);
      });
      m.loose(() => {
        m.floor(12.4, 17.6, -15.6, -12.6, 0.02, P.floodSilt); // bricks laid out to dry
      });
      m.loose(() => {
        for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) m.box(12.7 + i * 0.68, 13.15 + i * 0.68, 0, 0.12, -15.3 + j * 0.7, -15.0 + j * 0.7, P.mudBrickEgypt);
      });
    });
    for (const [x, z, h] of [[19.4, -16.2, 9], [7.6, 13.6, 8], [-19.2, -8.5, 10]] as const) datePalm(b, h, [x, 0, z], { seed: b.seed + Math.round(x) });
    donkey(b, [-1.6, 0, 4.2], 0.9, { panniers: true, saddle: P.reliefRed });
    if (maybe(b, 'jars', 0.6)) waterJars(b, [-5.8, 0, 6.2], Math.PI / 2, { n: 2 });
    for (const [x, z] of [[0.3, -5.0], [6.0, -5.0]]) b.light([x, 0, z], 1.6, 0xffa050);

    // ---- the mosque last: it is what the restoration has touched
    const done = b.since(2021);
    batch(b, (m) => m.at(MX, 0, MZ, () => {
      const c = done ? mix(base, P.stuccoIvory, 0.3) : tint(base, 0.01), hi = tint(c, 0.02);
      const X = 6.4, S = -8.4, Zb = -15.4, h = 4.3;
      // the court, walled; the sanctuary behind it: a great dome between two pairs of vaults
      m.floor(-X, X, S, 0, 0.03, tint(P.thebanLimestone, -0.03));
      m.mudWall(-X + 0.22, S, -X + 0.22, 0, 3.5, 0.45, c, 41);
      m.arcade(-X, X - 2.9, -0.22, 0.44, 0, 3.6, [], c);
      m.at(X - 0.22, 0, 0, () => m.arcade(2.9, -S, 0, 0.44, 0, 3.6, [{ u: 5.3, w: 1.9, spring: 1.7, rise: 0.95 }], c, 6), Math.PI / 2);
      m.at(X, 0, 0, () => m.arcade(4.0, 6.6, 0.16, 0.34, 0, 4.4, [{ u: 5.3, w: 1.9, spring: 1.7, rise: 0.95 }], hi, 6), Math.PI / 2);
      m.at(X, 0, 0, () => m.pane('+z', 0.0, 4.35, 6.25, 0, 1.75, wood, -0.2), Math.PI / 2);
      m.mud(-X, X, Zb, S, h, c, { sunk: 0.35, key: 42, uneven: 0.03, lean: 0.012 });
      for (const u of [-4.3, 0, 4.3]) m.arch(S, u, u ? 2.3 : 2.7, 0, 1.8, u ? 1.15 : 1.35, SHADE, 0.02, 7);
      m.mud(-2.95, 2.95, -14.9, -9.0, h + 1.0, c, { sunk: 0.15, key: 43, uneven: 0.02, lean: 0.02 });
      m.dome(0, -11.95, h + 0.85, 5.3, 3.8, hi, { drum: 0.85, segs: 12, tall: true });
      for (let i = 0; i < 4; i++) m.at(0, 0, -11.95, () => { for (const u of [-0.9, 0.9]) m.pane('+z', 2.95, u - 0.14, u + 0.14, h + 0.3, h + 0.7, SHADE, 0.0); }, (i * Math.PI) / 2);
      for (const s of [-1, 1]) for (const z of [-15.15, -11.9]) m.vault(s > 0 ? 3.05 : -X + 0.15, s > 0 ? X - 0.15 : -3.05, z, z + 3.15, h - 0.35, 1.35, 'x', hi, 1);
      // the shaded sides of the court, vaulted
      m.at(-X + 2.6, 0, 0, () => m.arcade(0.5, -S, 0, 0.36, 0, 3.3, [{ u: 2.0, w: 1.9, spring: 1.5, rise: 0.95 }, { u: 4.5, w: 1.9, spring: 1.5, rise: 0.95 }, { u: 7.0, w: 1.9, spring: 1.5, rise: 0.95 }], c, 6), Math.PI / 2);
      m.vault(-X + 0.1, -X + 2.75, S + 0.05, -0.4, 3.2, 1.05, 'z', hi, 5);
      // the prayer niche shows behind as a low swelling, and slits light the hall
      m.taper(-0.95, 0.95, 0, 2.7, Zb - 0.35, Zb, 0.05, c);
      for (const u of [-4.5, -2.4, 2.4, 4.5]) m.pane('-z', Zb + 0.05, u - 0.2, u + 0.2, 2.5, 3.2, SHADE, 0.02);
      // the minaret on the front corner: a square base, a square shaft, a small open lantern
      const [tx, tz] = [X - 1.45, -1.45];
      m.mud(tx - 1.45, tx + 1.45, tz - 1.45, tz + 1.45, 5.9, c, { sunk: 0.6, key: 44, uneven: 0.02, lean: 0.02, t: 0.24 });
      m.taper(tx - 0.98, tx + 0.98, 5.2, 9.0, tz - 0.98, tz + 0.98, 0.14, c);
      for (let i = 0; i < 4; i++) m.at(tx, 0, tz, () => { m.arch(0.93, 0, 0.5, 6.0, 1.05, 0.3, SHADE, 0.02, 4); m.arch(0.88, 0, 0.36, 7.9, 0.4, 0.2, SHADE, 0.02, 4); }, (i * Math.PI) / 2);
      m.box(tx - 1.0, tx + 1.0, 9.0, 9.18, tz - 1.0, tz + 1.0, hi, { under: true });
      m.dome(tx, tz, 9.18, 1.5, 1.3, hi, { drum: 0.25, knob: P.giltElectrum });
      // the outside stair: up the front wall to the foot of the shaft
      m.at(0, 0, 0.62, () => m.steps(-0.62, 0.62, 0, 5.3, 5.9, -(X - 1.6), 20, tint(c, 0.045)), -Math.PI / 2);
      m.box(X - 1.9, X, 0, 5.3, 0, 1.24, c);
      m.arch(1.24, 3.0, 1.5, 0, 1.6, 0.75, SHADE, 0.02, 6);
      m.arch(1.24, 0.7, 1.0, 0, 0.9, 0.5, SHADE, 0.02, 6);
      if (done) bulb(b, m, X + 0.5, 3.9, -5.3, 4);
      else m.pane('+x', X + 0.33, -7.0, -6.85, 1.7, 1.9, P.windowLit, 0.02);
    }));
    if (done) batch(b, (m) => {
      // limestone paving across the square, and low lamps
      for (let i = 0; i < 6; i++) m.floor(-6.2, 10, 15.0 - i * 3.3, 15.12 - i * 3.3, 0.035, P.thebanLimestone);
      for (const [x, z] of [[-5.6, 13.6], [9.2, 2.8], [-1.6, -4.6]]) { m.box(x - 0.07, x + 0.07, 0, 2.7, z - 0.07, z + 0.07, P.iron); bulb(b, m, x, 2.7, z, 4.5); }
    });
    else b.light([MX + 6.4 + 1, 0, MZ - 6.9], 1.7, 0xffa050);

    for (const [x, z, rot] of HOUSES) b.collider(11, 11, { at: rot ? [x + 5.5, 0, z] : [x, 0, z - 5.5] });
    b.collider(12.8, 7, { at: [MX, 0, MZ - 11.9] });
    b.collider(0.45, 8.4, { at: [MX - 6.2, 0, MZ - 4.2] });
    b.collider(12.8, 1.7, { at: [MX, 0, MZ + 0.4] });
    b.collider(2.9, 2.9, { at: [MX + 4.95, 0, MZ - 1.45] });
    b.collider(2.6, 2.6, { at: [2.6, 0, 5.6] });
  },
};
