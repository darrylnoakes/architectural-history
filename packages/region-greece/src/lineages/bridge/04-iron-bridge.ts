import { P, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, approach, band, boulders, boxSoup, decks, oleander, reeds, soup, steps, strip, through, torrent, webBar, type ZY } from './shared';

const E = 17.8;
const ZA = 6.35; // the faces of the abutments
const T = 0.95; // the deck
const [LO, HI] = [0.2, 1.75]; // the girders
const XG = 2.45;
const f = through([[-E, 0], [-7.6, T], [7.6, T], [E, 0]]);

/** One lattice girder, 14 m long, about x = 0, with its rivets. */
function girder(b: Builder, col: number): void {
  const [Z, n] = [7, 14];
  const [chord, web, rivet]: number[][] = [[], [], []];
  for (const [y0, y1] of [[LO, LO + 0.08], [HI - 0.08, HI]]) boxSoup(chord, -0.19, 0.19, y0, y1, -Z, Z, true);
  for (const [y0, y1] of [[LO + 0.08, LO + 0.26], [HI - 0.26, HI - 0.08]]) boxSoup(chord, -0.05, 0.05, y0, y1, -Z, Z, true);
  const p = (Z * 2) / n, y0 = LO + 0.14, y1 = HI - 0.14;
  for (let i = -1; i < n; i++) {
    const [a, e] = [-Z + i * p, -Z + (i + 2) * p], at = (z: number) => y0 + ((y1 - y0) * (z - a)) / (e - a);
    const [u, v] = [Math.max(-Z, a), Math.min(Z, e)];
    webBar(web, 0.06, [u, at(u)] as ZY, [v, at(v)] as ZY, 0.1);
    webBar(web, -0.06, [u, y0 + y1 - at(u)] as ZY, [v, y0 + y1 - at(v)] as ZY, 0.1);
  }
  for (const z of [-Z + 0.1, -Z / 3, Z / 3, Z - 0.1]) boxSoup(chord, -0.13, 0.13, LO + 0.08, HI - 0.08, z - 0.07, z + 0.07);
  for (const x of [-0.065, 0.065]) for (const y of [LO + 0.17, HI - 0.17]) for (const z of steps(28, -Z + 0.2, Z - 0.2)) {
    const X = x + Math.sign(x) * 0.012, r = 0.045;
    rivet.push(X, y, z - r, X, y + r, z, X, y, z + r, X, y, z - r, X, y - r, z, X, y, z + r);
  }
  soup(b, chord, col);
  soup(b, web, tint(col, 0.03));
  soup(b, rivet, tint(col, 0.14));
}

/** A two-wheeled cart behind a donkey, facing -Z. */
function cart(b: Builder, x: number, z: number): void {
  b.loose(() => {
    b.group({ at: [x, T + 0.09, z], rotY: Math.PI }, () => {
      b.box(1.15, 0.1, 1.9, P.oak, { at: [0, 0.78, -0.4], jitter: false });
      for (const s of [-1, 1]) {
        b.box(0.06, 0.42, 1.9, P.shutterGreen, { at: [s * 0.56, 0.88, -0.4], jitter: false });
        b.log(0.62, 0.1, P.oakDark, { at: [s * 0.72, 0, -0.4], segs: 12, jitter: false });
        b.log(0.13, 0.16, P.oak, { at: [s * 0.74, 0.49, -0.4], segs: 6, jitter: false });
        b.beam([s * 0.45, 0.82, 0.5], [s * 0.36, 0.85, 2.5], 0.06, 0.07, P.oak, { jitter: false });
      }
      for (const [dx, dz] of [[-0.28, -0.9], [0.24, -0.7], [-0.1, -0.1], [0.3, 0.1]]) b.blob(0.32, P.reedMat, { at: [dx, 1.05, dz], stretch: [1, 0.8, 1.2], detail: 0, jitter: false });
      donkey(b, [0, 0, 1.75], 0);
    });
  });
}

export const ironBridge: BuildingDef = {
  id: 'iron-bridge',
  name: 'Iron girder bridge',
  style: 'Railway-age engineering',
  date: '1886',
  summary:
    'The railway reached Corinth in 1885 and Nafplio in 1886, and it brought a new way to cross a torrent: girders riveted up from many small bars and set on stone walls. ' +
    'Here the same kind of girder carries a road for carts. The government of Charilaos Trikoupis was building carriage roads at the time as well as railways. ' +
    'The way is nearly flat again, for the first time since the Roman bridge.',
  materials: ['riveted iron, painted', 'poros abutments', 'timber deck'],
  modelledOn:
    'Generic, after the metal girders of the Peloponnese railway of the 1880s. That a road bridge here was made in the same way is assumed, and we have no record of a maker',
  lookFor: [
    { label: 'Lattice girder', note: 'Crossed bars between a top and a bottom flange. The gaps save iron where a solid plate would do little work.', at: [2.7, 1.0, 1.8] },
    { label: 'Rivet lines', note: 'Rows of small round heads. Each rivet was put in red hot, hammered over and drew tight as it cooled.', at: [2.65, 1.6, 4.4] },
    { label: 'Stone abutment', note: 'Squared blocks hold back the bank and take the load of the girder on a flat bearing stone.', at: [2.9, -0.1, 6.6] },
    { label: 'Cross-beams', note: 'Opened, part of the deck is off. Iron beams from girder to girder carry the timbers along the road.', at: [1.3, 0.7, 3.4] },
  ],
  influences: ['railway-france'],
  revisions: [
    { year: 1928, note: 'Steel plates cover the planks where wheels run, and there is an iron handrail. Motor cars and lorries spread through the country in the 1920s. The alteration is typical, not recorded.' },
    { year: 1944, note: 'One girder has been blown down into the bed, and timber trestles hold up that side. As the German army left the Peloponnese in September and October 1944 it blew up railway bridges, among them the viaduct at Achladokambos and the bridge over the Corinth canal. This damage is an example, not a recorded case.' },
  ],
  build(b) {
    b.noCollide();
    const [plated, hit] = [b.since(1928), b.since(1944)];
    const open = b.cutaway;
    const st = P.porosStone;
    const paint = mix(P.iron, P.rustDark, 0.35);
    torrent(b, { X: 8, toe: 4.7, trickle: (x) => Math.sin(x * 0.5) * 0.8 });
    decks(b, 4.2, f, -E, E, 18);

    for (const s of [-1, 1]) {
      b.ashlar(6.2, LO - 0.1 - FOOT, 1.2, st, { at: [0, FOOT, s * (ZA + 0.6)], manner: 'block', course: 0.42, stones: 80, only: [s > 0 ? '-z' : '+z', '+x', '-x'], jitter: false });
      b.box(6.4, 0.1, 1.3, tint(st, 0.05), { at: [0, LO - 0.1, s * (ZA + 0.6)], jitter: false });
      for (const k of [-1, 1]) b.box(0.6, 0.04, 0.6, P.castIron, { at: [k * XG, LO - 0.03, s * 6.7], jitter: false });
      // the wall behind the girder ends, the wing walls and their pillars
      b.box(6.2, T - 0.1 - LO + 0.4, 0.5, tint(st, -0.03), { at: [0, LO - 0.4, s * 7.4], jitter: false });
      for (const k of [-1, 1]) {
        b.box(0.62, 1.75, 0.62, tint(st, 0.02), { at: [k * 2.95, LO - 0.05, s * 7.4], jitter: false });
        b.box(0.8, 0.16, 0.8, tint(st, 0.06), { at: [k * 2.95, LO + 1.7, s * 7.4], jitter: false });
        band(b, k * 2.95, 0.5, Math.min(s * 7.7, s * 11.6), Math.max(s * 7.7, s * 11.6), () => -0.3, (z) => Math.max(0.35, f(z) + 0.3 - (Math.abs(z) - 7.7) * 0.06), tint(st, -0.02), 3);
      }
      approach(b, s, 7.6, E, 5.4, f, GROUND, 1.2);
      const zs = [s * 7.6, s * 10.8, s * E].sort((p, q) => p - q);
      strip(b, -2.05, 2.05, zs, (z) => f(z) + 0.03, tint(P.gravel, 0.02));
      for (const u of [-0.72, 0.72]) strip(b, u - 0.17, u + 0.17, zs, (z) => f(z) + 0.045, tint(P.earth, 0.13));
    }
    // cross-beams and the long timbers on them
    const [X, J]: number[][] = [[], []];
    for (const z of steps(8, -6.2, 6.2)) boxSoup(X, -XG, XG, LO + 0.1, LO + 0.38, z - 0.08, z + 0.08, true);
    for (const x of [-1.9, -1.15, -0.4, 0.4, 1.15, 1.9]) boxSoup(J, x - 0.08, x + 0.08, LO + 0.38, T - 0.08, -7.2, 7.2, true);
    soup(b, X, paint);
    soup(b, J, P.pine);

    boulders(b, [[4.6, 1.8, 0.45], [6.4, -1.9, 0.5], [-4.6, 2.0, 0.4], [-6.3, -1.8, 0.55], [5.6, 4.9, 0.4], [-5.2, -4.8, 0.42], [7.0, 0.6, 0.3]], 4.7);
    reeds(b, 5.6, -0.4, 6);
    reeds(b, -5.8, 0.6, 6);
    oleander(b, 6.0, 8.8, 1.7);
    oleander(b, -5.8, -9.4, 2.0);
    b.tree(6.5, { at: [-6.6, 0, 12.4], kind: 'cypress' });

    // last, what changes: the deck, the rails and the girder upstream
    const planks: number[][] = [[], []];
    steps(47, -7.15, 6.85).forEach((z, i) => {
      if (open && z > 1.5 && z < 5.3) boxSoup(planks[i % 2], -2.2, 0, T - 0.08, T, z, z + 0.27, true);
      else if (!(hit && (i === 21 || i === 29))) boxSoup(planks[i % 2], -2.2, 2.2, T - 0.08, T + (hit && i % 5 === 0 ? 0.03 : 0), z, z + 0.27, true);
    });
    soup(b, planks[0], P.oakSilver);
    soup(b, planks[1], tint(P.oakSilver, -0.05));
    if (plated) for (const u of [-0.85, 0.85]) for (let i = 0; i < 6; i++) {
      const z = -5.9 + i * 2.36;
      if ((open && u > 0 && z > 0 && z < 6) || (hit && i === 3)) continue;
      b.box(0.9, 0.025, 2.3, tint(P.rust, (i % 2) * 0.05 - 0.04), { at: [u, T, z], jitter: false });
    }
    b.group({ at: [-XG, 0, 0] }, () => girder(b, paint));
    if (!hit) {
      b.group({ at: [XG, 0, 0] }, () => girder(b, paint));
      if (plated) for (const k of [-1, 1]) for (const y of [2.05, 2.35]) band(b, k * XG, 0.05, -7, 7, () => y, () => y + 0.05, P.iron, 1);
      if (plated) for (const k of [-1, 1]) for (const z of [-6.9, -3.5, 0, 3.5, 6.9]) b.box(0.05, 0.62, 0.05, P.iron, { at: [k * XG, HI, z], jitter: false });
    } else {
      // the fallen girder, one end still on the bank
      b.group({ at: [4.75, -0.62, -0.6], rot: [-0.09, 0.07, 0.8] }, () => girder(b, mix(paint, P.rust, 0.5)));
      // two trestles and new beams
      for (const z of [-2.4, 2.4]) {
        for (const x of [0.7, 2.7]) b.beam([x + (x > 1 ? 0.35 : -0.35), -1.35, z], [x, LO - 0.1, z], 0.24, 0.24, P.pine, { jitter: false });
        b.box(2.9, 0.26, 0.28, tint(P.pine, -0.03), { at: [1.7, LO - 0.14, z], jitter: false });
        b.beam([0.5, -1.0, z + 0.14], [2.75, 0, z + 0.14], 0.07, 0.16, tint(P.pine, 0.04), { jitter: false });
        b.beam([2.9, -1.0, z - 0.14], [0.6, 0, z - 0.14], 0.07, 0.16, tint(P.pine, 0.04), { jitter: false });
      }
      b.box(0.3, 0.32, 13.9, tint(P.pine, 0.02), { at: [2.35, LO + 0.1, 0], jitter: false });
      for (const z of [-6.6, -3.3, 0, 3.3, 6.6]) b.box(0.1, 1.1, 0.1, P.pine, { at: [2.3, T - 0.1, z], jitter: false });
      band(b, 2.3, 0.07, -6.7, 6.7, () => T + 0.85, () => T + 0.97, P.pine, 1);
      for (const k of [-1, 1]) b.box(0.35, 1.0, 0.08, k > 0 ? P.white : P.doorRed, { at: [k * 1.9, T + 0.1, 8.9], jitter: false });
    }
    if (!plated) cart(b, -0.6, -2.2);
    else if (!hit) b.group({ at: [-0.75, T + 0.03, -2.4] }, () => cart(b, 0, 0));
    else donkey(b, [-1.0, T + 0.03, -2.2], Math.PI, { panniers: P.goatHair });
  },
};
