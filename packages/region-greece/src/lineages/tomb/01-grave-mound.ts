import { P, mix, oliveTree, pithos, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, hash, ovalLine, pots, scrub, slabBox, stones, type V, type V2 } from './shared';

/* A ring of stones 14 m across. Opened, the front half of the earth is off and the graves lie on the old ground. */
const R = 7, PR: V2[] = [[6.75, 0.3], [6.0, 0.62], [4.7, 1.0], [2.8, 1.36], [0, 1.55]], N = 28;
const JARS: [number, number][] = [[-50, 4.9], [47, 4.9], [79, 5.4]];

export const graveMound: BuildingDef = {
  id: 'grave-mound',
  name: 'Burial mound',
  style: 'Middle Helladic',
  date: 'about 2000 to 1700 BC',
  summary:
    'A low heap of earth inside a ring of stones, with the dead of one group of families in it. Some lie with their knees drawn up in small boxes of stone slabs, some in household storage jars laid on their sides and stopped with a slab. ' +
    'Few objects were put with them, and no grave stands far above the rest: this was a poorer age than the one that built the House of the Tiles. ' +
    'Making a mound that everybody could see, and burying in it again, was a way for a group to say that it belonged here. That is a modern reading, since these people left no writing.',
  materials: ['earth', 'field stones for the ring', 'stone slabs', 'coarse fired clay jars'],
  modelledOn:
    'The Middle Helladic cemeteries of Argos, dug by Evangelia Protonotariou-Deilaki in the 1970s. She took them for mounds, and one of them, which she called Gamma, held 87 graves, 58 of this age. Kalliopi Sarri and Sofia Voutsaki looked at the evidence again in 2011 and question whether all of them were real mounds. The size here, the neat ring and the way the jars point outwards are typical of mounds elsewhere in southern Greece and are not taken from one at Argos.',
  lookFor: [
    { label: 'Ring of stones', note: 'A kerb of field stones marks the edge and keeps the earth from spreading.', at: [-6.2, 0.55, 2.95] },
    { label: 'Jar burial', note: 'A storage jar (pithos) laid on its side with a flat stone against its mouth. The body was pushed in with its knees bent.', at: [3.6, 0.9, 3.4] },
    { label: 'Cist', note: 'A box of upright slabs with another for a lid, about as long as a bent body needs.', at: [-3.9, 0.7, 1.1] },
    { label: 'Shaft under a heap', note: 'One larger grave was dug below the old ground and covered with stones. Graves like this grew richer in the centuries that followed, above all at Mycenae.', at: [0, 0.2, 3.0] },
    { label: 'Layers of earth', note: 'The cut shows that the heap was not made in one go. Earth was added as more people were buried.', at: [-2.0, 0.8, 0.05] },
  ],
  build(b) {
    const cut = b.cutaway, soil = mix(P.terraRossa, P.rendzinaSoil, 0.55), turf = mix(P.bathaScrub, P.summerGrass, 0.35);
    // ---- the shaft, open only in the cutaway
    b.cutPits([{ x: 0, z: 3.0, w: 2.0, d: 1.2, depth: 1.5, color: tint(soil, 0.04), closed: !cut }], { margin: 1.9, paving: EARTH, lift: 0.07, rough: false });
    // ---- the heap of earth
    const T = new Bag(), S = new Bag(), S2 = new Bag(), wob = (i: number, k: number) => (k === 4 || (cut && (i === 7 || i === 21)) ? 1 : 1 + 0.05 * (hash(i % N, k) - 0.5));
    const q = (i: number, k: number): V => { const a = (i / N) * Math.PI * 2, r = PR[k][0] * wob(i, k); return [Math.sin(a) * r, PR[k][1], Math.cos(a) * r]; };
    for (let i = cut ? 7 : 0; i < (cut ? 21 : N); i++) {
      T.quad([q(i, 0)[0], -0.05, q(i, 0)[2]], [q(i + 1, 0)[0], -0.05, q(i + 1, 0)[2]], q(i + 1, 0), q(i, 0));
      for (let k = 0; k < 4; k++) if (k === 3) T.tri(q(i, 3), q(i + 1, 3), [0, PR[4][1], 0]); else T.quad(q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1));
    }
    T.put(b, turf, { jitter: false });
    if (cut) {
      // the section: three layers
      const h = (x: number, f: number) => { const a = Math.abs(x); let y = 0; for (let k = 0; k < 4; k++) if (a <= PR[k][0] && a >= PR[k + 1][0]) y = PR[k][1] + ((PR[k + 1][1] - PR[k][1]) * (PR[k][0] - a)) / (PR[k][0] - PR[k + 1][0]); return y * f; };
      const xs = [...PR.map((p) => -p[0]), ...PR.slice(0, 4).reverse().map((p) => p[0])];
      for (let i = 0; i + 1 < xs.length; i++) {
        const [u, v] = [xs[i], xs[i + 1]];
        [0, 0.42, 0.78, 1].forEach((f, k, l) => { if (k < 3) (k === 1 ? S2 : S).quad([u, h(u, f), 0], [v, h(v, f), 0], [v, h(v, l[k + 1]), 0], [u, h(u, l[k + 1]), 0]); });
      }
      S.put(b, soil, { jitter: false });
      S2.put(b, tint(soil, -0.07), { jitter: false });
      const F = new Bag(), line = ovalLine(0, 0, 6.8, 6.8, 28).filter(([, z]) => z > -0.05);
      F.sheet(line, 0.035);
      F.put(b, EARTH, { jitter: false });
    }
    // ---- the ring
    const K = new Bag();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, w = 0.86 + 0.24 * hash(i, 3);
      K.box([Math.sin(a) * R * 0.985, -0.04, Math.cos(a) * R * 0.985, w, 0.38 + 0.24 * hash(i, 4), 0.42 + 0.16 * hash(i, 6)], a + 0.1 * (hash(i, 7) - 0.5));
    }
    K.put(b, P.fieldStone);
    if (cut) {
      for (const [d, r] of JARS) { const a = (d * Math.PI) / 180; pithos(b, [Math.sin(a) * r, 0.02, Math.cos(a) * r], a, { h: 1.55, lying: true, color: tint(P.terracotta, d > 60 ? -0.05 : 0.02) }); }
      const C = new Bag();
      slabBox(C, [-3.9, 0.02, 1.1], 1.4, 0.8, 0.46, 0.13, 0.12);
      slabBox(C, [3.2, 0.02, 1.0], 1.3, 0.76, 0.44, 0.13, -0.1);
      C.box([3.2, 0.46, 1.0, 1.5, 0.12, 0.92], -0.1);
      C.box([-3.75, 0.48, 0.72, 1.5, 0.12, 0.7], 0.12);
      C.put(b, P.citadelStone);
      pots(b, [['bowl', 0.8, [-4.1, 0.05, 1.32]], ['jug', 0.8, [-3.5, 0.05, 1.3]]], tint(P.fieldStone, -0.2));
      // stones of the heap, thrown to one side; the slab at the bottom of the shaft
      stones(b, [[-0.6, 4.4, 0.6, 0.07], [0.1, 4.6, 0.7, 0.07], [0.8, 4.4, 0.55, 0.07], [-0.2, 5.1, 0.55, 0.07], [0.6, 5.1, 0.5, 0.07], [0.2, 4.7, 0.5, 0.4], [1.5, 4.0, 0.45, 0.07], [-1.5, 3.9, 0.5, 0.07]], P.fieldStone);
      b.box(1.3, 0.12, 0.95, P.citadelStone, { at: [0.25, -1.36, 3.0] });
      pots(b, [['jug', 1, [-0.72, -1.5, 2.75]], ['jar', 0.5, [-0.7, -1.5, 3.2]]], tint(P.terracotta, 0.08));
    } else {
      stones(b, [[-0.5, 2.6, 0.7, 1.3], [0.3, 2.9, 0.8, 1.26], [0.9, 2.3, 0.6, 1.36], [0, 2.2, 0.7, 1.4], [0.4, 2.4, 0.6, 1.7]], P.fieldStone);
      scrub(b, [[-3, 1.4, 0.34, 1.2], [2.6, -2.6, 0.4, 1.1]]);
    }
    scrub(b, [[-3.4, -3.2, 0.4, 0.95], [8.8, 6.6, 0.5], [-9.4, 5.4, 0.45], [9.6, -7.4, 0.5], [-8.4, -8.6, 0.55]]);
    stones(b, [[-8.9, -2.4, 0.5], [8.7, 3.0, 0.45], [6.4, 8.6, 0.5]], P.fieldStone);
    oliveTree(b, 4.6, [-8.6, 0, 9.0], { seed: 5 });
    b.collider(9.6, 9.6);
  },
};
