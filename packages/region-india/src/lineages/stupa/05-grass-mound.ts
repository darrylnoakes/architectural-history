import { P, cow, handPump, mix, neem, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { RING, SZ, Tri, V, VZ, frame, hash } from './shared';

const STEP = 1.6;
const X0 = -19.2, NX = 24;
const Z0 = -36, NZ = 45;

const smooth = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};

/** Pits where people have dug for bricks: x, z, radius, depth. */
const PITS: [number, number, number, number][] = [[4.6, SZ + 5.2, 3.0, 1.6], [-6.4, SZ - 2.4, 2.6, 1.3], [1.2, SZ - 1.0, 2.4, 0.9], [-9.5, SZ + 7.5, 2.2, 0.8]];

/** The height of the ground: the stupa a rounded hump, the monastery a low square bank round a hollow. */
function ground(x: number, z: number): number {
  const dz = z - SZ;
  const d = Math.hypot(x, dz) * (1 + 0.05 * Math.sin(3 * Math.atan2(x, dz) + 0.7));
  let h = 4.7 * smooth((14.6 - d) / 11.5);
  for (const [px, pz, r, k] of PITS) h -= k * smooth(1.25 - Math.hypot(x - px, z - pz) / r);
  // the collapsed ranges of cells, highest where the shrine was
  const q = Math.max(Math.abs(x), Math.abs(z - VZ)) - (V / 2 - 1.6);
  const bank = Math.exp(-((q / 2.3) ** 2)) * (1.0 + 0.35 * Math.sin(x * 0.9) * Math.cos(z * 0.7));
  const shrine = 1.7 * Math.exp(-((x / 3.4) ** 2 + ((z - VZ + V / 2 - 1.5) / 2.8) ** 2));
  const gate = 1 - 0.75 * Math.exp(-((x / 2) ** 2 + ((z - VZ - V / 2 + 1.5) / 3) ** 2));
  h = Math.max(h, bank * gate + shrine - 0.12);
  return h < 0.1 ? 0 : h + (hash(Math.round(x * 5), Math.round(z * 5)) - 0.5) * 0.16;
}

export const grassMound: BuildingDef = {
  id: 'grass-mound',
  name: 'The mound',
  style: 'Ruin',
  date: 'c. 1030',
  summary:
    'This is still the same place. No attack on it is recorded: gifts stopped, the last monks left, the plaster fell, and rain and roots did the rest. The stupa is a rounded hump and the monastery a square of low banks round a hollow. ' +
    'For a thousand years it is the town’s brick quarry, since good bricks cost nothing to anyone with a spade. Goats graze on it, and a few carved stones have been set up under a tree as a village shrine, by people who have no reason to know what they were made for. ' +
    'Mounds like this ring the town. What we know of its Buddhist and Jain centuries has come out of them.',
  materials: ['brick rubble and earth', 'grass and thorn', 'a few reused stones'],
  modelledOn:
    'The mounds round Mathura as Alexander Cunningham and F. S. Growse described them in the 1860s to 1880s, when the digging had begun: Kankali Tila, Jamalpur and others.',
  revisions: [
    {
      year: 1890,
      note:
        'From the 1850s to 1896 the mounds of Mathura were dug by, among others, Alexander Cunningham, F. S. Growse, James Burgess and Alois Führer. At Kankali Tila Führer uncovered a brick stupa and hundreds of Jain sculptures between 1888 and 1891. Trenches were cut in search of statues and inscriptions, and little was written down of where each piece lay. Here the finds stand in a row, waiting to go to a museum.',
    },
    {
      year: 1960,
      note: 'The mound is a protected monument of the Archaeological Survey of India, with a fence, a blue notice board and a caretaker’s hut. The trenches have softened.',
    },
  ],
  lookFor: [
    { label: 'Stupa mound', note: 'About 4 m high: what is left of a tower that stood over 20 m. The steep dome has slumped into a slope that grass can hold.', at: [-3.4, 4.6, SZ + 3.2] },
    { label: 'Robbers’ pits', note: 'Hollows where bricks were dug out, with broken ones thrown aside. The houses of the town are full of them.', at: [4.6, 3.6, SZ + 6.4] },
    { label: 'Square of banks', note: 'The four rows of cells, fallen in. The hollow in the middle was the court.', at: [11.4, 1.4, VZ + 2] },
    { label: 'Railing posts', note: 'A few posts of the old stone railing still stand where they were set, more than a thousand years before.', at: [Math.sin(-0.5) * RING, 1.7, SZ + Math.cos(-0.5) * RING] },
    { label: 'Village shrine', note: 'Old carved stones on a mud platform, daubed with red lead and given flowers.', at: [22.4, 1.6, 27.6] },
  ],
  build(b) {
    const dug = b.since(1890), kept = b.since(1960);
    const FL = kept ? 0.7 : 0.35; // floor of the trenches, silted up a little by 1960
    // the cells of the ground, some of them trench after 1890
    const isTrench = (i: number, j: number) => {
      if (!dug) return false;
      const x = X0 + (i + 0.5) * STEP, z = Z0 + (j + 0.5) * STEP;
      const cut = (x > 0 && x < 3.2 && z > SZ - 0.5 && z < SZ + 15) || (z > SZ - 3.4 && z < SZ - 0.1 && x > 3.2 && x < 15) || (x < -4.6 && x > -17 && z > VZ + 3.4 && z < VZ + 6.7);
      return cut && ground(x, z) > FL + 0.1;
    };
    const G = new Tri(), G2 = new Tri(), E = new Tri(), F = new Tri();
    const at = (i: number, j: number): Vec3 => {
      const x = X0 + i * STEP, z = Z0 + j * STEP;
      const h = ground(x, z);
      return [x, h <= 0 ? -0.05 : h, z];
    };
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const a = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j), e = at(i, j);
      if (Math.max(a[1], c[1], d[1], e[1]) <= 0) continue;
      if (isTrench(i, j)) {
        const lo = (p: Vec3): Vec3 => [p[0], FL, p[2]];
        F.quad(lo(a), lo(c), lo(d), lo(e));
        // its cut sides, straight down
        for (const [di, dj, p, q] of [[0, 1, a, c], [1, 0, c, d], [0, -1, d, e], [-1, 0, e, a]] as const)
          if (!isTrench(i + di, j + dj)) E.quad(lo(p), lo(q), [q[0], Math.max(q[1], FL), q[2]], [p[0], Math.max(p[1], FL), p[2]]);
        continue;
      }
      const cx = (a[0] + c[0]) / 2, cz = (a[2] + d[2]) / 2;
      const pit = PITS.some(([x, z, r]) => Math.hypot(cx - x, cz - z) < r * 0.75);
      const T = pit ? E : hash(i, j) < 0.3 ? G2 : G;
      T.quad(a, c, d, e);
    }
    b.solid(() => {
      G.put(b, mix(P.grassDry, P.grass, 0.45), { jitter: false });
      G2.put(b, mix(P.grassDry, P.earth, 0.3), { jitter: false });
      E.put(b, mix(P.earth, P.kushanBrick, 0.35), { jitter: false });
      F.put(b, P.earth, { jitter: false });
    });

    // broken brick on the slopes and round the pits, and a few courses still in place
    const B = new Tri();
    for (let i = 0; i < 74; i++) {
      const p = PITS[i % 4];
      const near = i % 5 !== 0;
      const a = hash(i, 11) * 6.28, r = near ? p[2] * (0.5 + hash(i, 5) * 0.8) : 9 + hash(i, 5) * 6;
      const x = near ? p[0] + Math.sin(a) * r : Math.sin(a) * r;
      const z = near ? p[1] + Math.cos(a) * r : SZ + Math.cos(a) * r;
      if (dug && x > -0.8 && x < 4 && z > SZ - 1) continue;
      const h = ground(x, z), s = 0.16 + hash(i, 2) * 0.16;
      B.obox(frame(x, h - 0.08, z, a), -s, s, 0, 0.16 + hash(i, 9) * 0.1, -s * 0.7, s * 0.7);
    }
    // stumps of the cell walls, where the banks have worn through
    for (const [x, z, w, d] of [[11.9, VZ + 5.4, 0.5, 1.5], [10.4, VZ + 4.5, 1.1, 0.35], [-11.4, VZ - 3.6, 0.5, 1.2], [-10.2, VZ - 9.6, 0.4, 0.9], [-5.6, VZ - 11.9, 1.4, 0.45], [2.4, VZ - 12.2, 0.45, 1.0], [6.8, VZ + 11.6, 1.2, 0.4], [-3.0, VZ + 11.0, 0.4, 0.8]])
      B.box(x - w, x + w, 0, Math.max(ground(x - w, z), ground(x + w, z), ground(x, z)) + 0.22, z - d, z + d);
    // three courses of the square terrace, bared by the pit at the front corner
    for (let i = 0; i < 3; i++) B.box(7.6 + i * 0.7, 10.6 - i * 0.12, i * 0.26, i * 0.26 + 0.24, SZ + 7.6, SZ + 10.0 - i * 0.12);
    b.solid(() => B.put(b, P.kushanBrick));

    // ---- posts of the railing where they always stood, one leaning, one fallen
    const S = new Tri();
    const post = (a: number, h: number, lean = 0) => {
      const f = frame(Math.sin(a) * RING, 0, Math.cos(a) * RING + SZ, a);
      S.obox((x, y, z) => f(x + y * lean, y, z), -0.2, 0.2, -0.05, h, -0.2, 0.2);
    };
    post(-0.38, 1.9); post(-0.5, 1.6, 0.03); post(-0.63, 0.9); post(0.72, 1.3, 0.22); post(2.2, 1.0); post(-2.3, 1.5, -0.12);
    S.obox(frame(13.4, 0, SZ + 14, 0.7), -1.0, 1.0, 0, 0.36, -0.2, 0.2);
    S.put(b, mix(P.mathuraSpotted, P.sikriRedDark, 0.4));

    // ---- thorn and scrub, clear of the trenches
    const bush: [number, number, number][] = [[-8, SZ + 1.5, 0.9], [-4.5, SZ + 9, 0.7], [8.4, SZ - 6, 0.9], [-11.6, VZ + 8, 0.8], [11.4, VZ - 7, 0.9], [-3.6, VZ - 11.6, 0.8], [7.4, SZ + 8.8, 0.6], [-13, 27, 0.7], [17.5, -3, 0.8]];
    bush.forEach(([x, z, r], i) => {
      const y = ground(x, z);
      b.lasting(() => b.blob(r, mix(P.leafDark, P.grassDry, 0.25 + 0.4 * hash(i, 4)), { at: [x, y + r * 0.45, z], detail: 0, stretch: [1.3, 0.8, 1.15], rotY: i }));
    });
    // an acacia on the back of the mound, and old trees at the edge
    b.group({ at: [-6.6, ground(-6.6, SZ - 7) - 0.1, SZ - 7] }, () => {
      b.lasting(() => {
        b.beam([0, 0, 0], [0.5, 2.6, 0.2], 0.22, 0.22, P.bark);
        b.blob(1.9, mix(P.olive, P.leafDark, 0.6), { at: [0.8, 3.4, 0.3], detail: 0, stretch: [1.4, 0.55, 1.3] });
      });
    });
    neem(b, 9.5, [24.6, 0, 26], { seed: 5 });
    neem(b, 8, [-24.5, 0, -28], { seed: 9 });

    // ---- the village shrine: reused stones on a mud platform under the neem
    b.group({ at: [22.4, 0, 27.4], rotY: -0.5 }, () => {
      b.box(3.0, 0.5, 2.0, P.gobarPlaster);
      const st = P.mathuraSpotted;
      b.lasting(() => {
        b.box(0.55, 1.15, 0.28, st, { at: [-0.7, 0.5, -0.3] });
        b.box(0.7, 0.85, 0.3, tint(st, -0.05), { at: [0.05, 0.5, -0.35], rotY: 0.15 });
        b.box(0.36, 1.0, 0.36, tint(st, 0.04), { at: [0.8, 0.5, -0.3] });
        b.panel(0.2, 0.3, P.sindoor, { at: [-0.7, 1.15, -0.16], depth: 0.03 });
        b.panel(0.22, 0.24, P.sindoor, { at: [0.8, 1.05, -0.12], depth: 0.03 });
      });
      b.loose(() => b.lathe([[0.2, 0.5], [0.26, 0.54], [0, 0.56]], P.marigold, { at: [0, 0, 0.35], segs: 7 }));
      if (kept) return;
      b.box(0.14, 0.1, 0.14, P.windowLit, { at: [0.5, 0.5, 0.4], jitter: false });
      b.light([0.5, 0.52, 0.4], 1.6, 0xffa850);
    });

    // ---- goats, which keep it cropped
    const goats: [number, number, number, number][] = [[-10.6, SZ + 6.4, 0.8, 0x3d352d], [-8.6, SZ + 9.8, 2.4, 0xb79a74], [15.6, 2.6, -0.6, 0x4a3d33], [14.0, 0.8, 1.9, 0xd8d0c0], [-0.6, VZ + 2, 0.4, 0x5a4636]];
    for (const [x, z, r, c] of goats) b.group({ at: [x, ground(x, z) - 0.05, z], scale: [0.42, 0.52, 0.46] }, () => cow(b, [0, 0, 0], r, { color: c }));

    // ---- 1890: brick walls bared in the trenches, spoil heaps, and the finds in a row
    if (dug) {
      const W = new Tri();
      for (let k = 0; k < 5; k++) W.box(0.3 + (k % 2) * 0.1, 2.9, FL, FL + 1.5 - k * 0.25, SZ + 2.2 + k * 2.1, SZ + 3.0 + k * 2.1);
      for (let k = 0; k < 3; k++) W.box(4.6 + k * 2.4, 5.4 + k * 2.4, FL, FL + 1.0 - k * 0.2, SZ - 3.0, SZ - 0.5);
      W.put(b, tint(P.kushanBrick, 0.03), { jitter: false });
      if (!kept) {
        b.blob(2.2, P.earth, { at: [-22, 0.2, 11], detail: 0, stretch: [1.4, 0.5, 1], jitter: false });
        b.blob(1.7, tint(P.earth, -0.04), { at: [20.5, 0.1, 11.5], detail: 0, stretch: [1.2, 0.55, 1.2], jitter: false });
        const N = new Tri();
        for (let i = 0; i < 9; i++) N.obox(frame(-26 + i * 1.25, 0, 30.6, (hash(i, 6) - 0.5) * 0.3), -0.3 - hash(i, 1) * 0.12, 0.3, 0, 0.6 + hash(i, 3) * 1.1, -0.16, 0.16);
        b.lasting(() => N.put(b, P.mathuraSpotted, { jitter: false }));
      }
    }
    // ---- 1960: fence, board, hut
    if (kept) {
      const Q = new Tri(), R = new Tri();
      for (const s of [-1, 1]) {
        for (let i = 0; i < 12; i++) Q.box(s * 29 - 0.07, s * 29 + 0.07, 0, 1.35, -35.2 + i * 6.32, -35.06 + i * 6.32);
        for (let i = 1; i < 9; i++) Q.box(-29 + i * 6.44, -28.86 + i * 6.44, 0, 1.35, s * 34.8 - 0.07, s * 34.8 + 0.07);
        for (const y of [0.4, 0.8, 1.2]) {
          R.box(s * 29 - 0.02, s * 29 + 0.02, y, y + 0.04, -35, 34.8);
          if (s < 0) R.box(-29, 29, y, y + 0.04, -34.82, -34.78);
          else {
            R.box(-29, -3.2, y, y + 0.04, 34.78, 34.82);
            R.box(3.4, 29, y, y + 0.04, 34.78, 34.82);
          }
        }
      }
      Q.put(b, P.concrete, { jitter: false });
      R.put(b, P.steel, { jitter: false });
      // the fence keeps people out except at the gap in the front
      b.sym((s) => b.collider(0.3, 70, { at: [s * 29, 0, -0.1] }));
      b.collider(58, 0.3, { at: [0, 0, -34.8] });
      b.collider(25.8, 0.3, { at: [-16.1, 0, 34.8] });
      b.collider(25.6, 0.3, { at: [16.2, 0, 34.8] });
      b.sym((s) => b.cyl(0.05, 2.1, P.iron, { at: [-6 + s * 0.9, 0, 33.4], segs: 5, jitter: false }));
      b.box(2.3, 1.3, 0.06, 0x2b5a9c, { at: [-6, 0.95, 33.45], jitter: false });
      // the notice is a block of pale strokes, not writing
      const L = new Tri();
      for (let i = 0; i < 6; i++) L.box(-6.95 + (i ? 0 : 0.35), -5.05 - (i ? hash(i, 8) * 0.5 : 0.35), 2.06 - i * 0.18, 2.12 - i * 0.18 + (i ? 0 : 0.03), 33.48, 33.5);
      L.put(b, P.white, { jitter: false });
      b.group({ at: [-21.5, 0, 30.4] }, () => {
        b.box(3.4, 2.6, 3, P.pwdYellow, { jitter: false });
        b.box(4.0, 0.14, 3.7, P.rccGrey, { at: [0, 2.6, 0.1], jitter: false });
        b.panel(0.85, 1.95, P.doorGreen, { at: [-0.7, 0, 1.5], jitter: false });
        b.window(0.8, 0.8, { at: [0.8, 1.1, 1.5], frame: P.doorGreen });
      });
      b.collider(3.4, 3, { at: [-21.5, 0, 30.4] }); // outside the group: colliders do not follow it
      handPump(b, [-17.8, 0, 31], 0.4);
    }
    // the slopes can be climbed
    for (let y = 0.4; y <= 4; y += 0.4) {
      const r = 14.6 - 11.5 * inverse(y / 4.7);
      b.deck(r * 1.6, r * 1.6, y, { at: [0, 0, SZ] });
    }
    // the mound stops nobody. From 1960 the fence and the hut do: declaring their colliders already replaces
    // the bounding box, and noCollide() would throw them away with the rest
    if (!kept) b.noCollide();
  },
};

/** The t at which the smooth step reaches v. */
function inverse(v: number): number {
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (smooth(m) < v) lo = m;
    else hi = m;
  }
  return lo;
}
