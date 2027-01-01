import { P, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, boxes, hash, heap, paintedJar, pots, scrub, slabBox, stones, type Bx } from './shared';

/* Four graves in a group (pits about 1 m deep, open in the cutaway), four more under heaps round them. x along each grave. */
const PITS = [
  { x: -2.9, z: 1.05, w: 3.0, d: 1.35 }, // the long one, with the armour
  { x: 1.5, z: 1.0, w: 2.0, d: 1.15 },
  { x: -3.3, z: -1.35, w: 2.0, d: 1.1 },
  { x: 1.2, z: -1.4, w: 2.0, d: 1.1 },
];
const Y = -1.05;

export const cistGraves: BuildingDef = {
  id: 'cist-graves',
  name: 'Graves of a warrior age',
  style: 'Geometric',
  date: 'about 800 to 700 BC',
  summary:
    'A small burial ground of the families who led the villages, before there was a city wall or a stone temple. Each grave is a pit lined with stone slabs, or simply covered with one, and the body was laid in it unburnt with its pots, pins and sometimes weapons. ' +
    'Late in the 700s a few men were buried with bronze armour and iron roasting spits, a sign of feasts given and wars fought. A generation later such things were given to the gods in their sanctuaries instead. ' +
    'Little is known of the houses of these people, so their graves have to speak for them.',
  materials: ['slabs of limestone and sandstone', 'earth', 'painted pottery', 'bronze and iron'],
  modelledOn:
    'Two burial grounds. The slab-lined graves and the armour are from Argos, where Paul Courbin of the French School found a grave in 1953, with a bronze helmet and breastplate of the last quarter of the 700s BC, twelve iron spits and a pair of iron fire-dogs. The grouping, the fires and the enclosure are from the North Cemetery of Corinth, whose oldest graves of this age are simple pits under a slab. The great jar on top is borrowed from Athens and is not known here.',
  revisions: [
    { year: -720, note: 'Some forty upright slabs are set round four of the graves, about 9.5 by 5 m. The one such enclosure known at Corinth was put up after the graves in it were made, probably about 720 BC or later. Hans van Wees thinks it honoured the older dead and did not mark off a family plot.' },
  ],
  lookFor: [
    { label: 'Slab-lined grave (cist)', note: 'Upright slabs hold back the earth and one or two more make the lid. Real ones often lay deeper than these, up to 2 m down.', at: [1.5, -0.6, 1.0] },
    { label: 'Bronze armour', note: 'A helmet with a tall crest holder and a breastplate shaped like a bell. The find at Argos is the oldest body armour known in Greece after the Bronze Age.', at: [-3.9, -0.8, 1.05] },
    { label: 'Iron spits', note: 'A bundle for roasting meat. Rods like these were a store of wealth, and the Greek coin called an obol took its name from the word for a spit.', at: [-2.2, -1.0, 1.4] },
    { label: 'Great jar', note: 'Pots taller than a child, painted with bands and zigzags, stood over graves at Athens. At Corinth the usual marker was a short plain post of stone, like the one beside it.', at: [4.7, 1.5, 3.8] },
    { label: 'Ashes of a fire', note: 'Burnt earth and charcoal turn up in and over several graves at Corinth. A meal or an offering at the graveside is one guess; the dead were not burnt.', at: [6.6, 0.3, 0.2] },
  ],
  build(b) {
    const cut = b.cutaway, soil = tint(EARTH, 0.02), slab = tint(P.porosStone, -0.06), sand = tint(P.sand, -0.12);
    b.cutPits(PITS.map((p) => ({ ...p, depth: -Y, color: tint(EARTH, -0.05), closed: !cut })), { margin: 2, paving: soil, lift: 0.06, seed: 4 });
    // ---- the four other graves, and the heaps over the first four
    const H = new Bag();
    for (const [x, z, l, r] of [[-3.4, 5.4, 2.4, 0.08], [0.6, 5.7, 2.3, -0.06], [-2.6, -5.6, 2.4, -0.05], [2.4, -5.7, 2.2, 0.1]]) heap(H, x, z, l, 1.35, 0.34, r);
    if (!cut) for (const p of PITS) heap(H, p.x, p.z, p.w + 0.3, 1.6, 0.36, 0.03);
    else { heap(H, 6.9, -2.6, 2.6, 2.0, 0.85, 1.2); }
    H.put(b, tint(EARTH, -0.03));
    if (cut) {
      const S = new Bag(), L = new Bag();
      for (const p of PITS) slabBox(S, [p.x, Y, p.z], p.w - 0.12, p.d - 0.12, 0.62, 0.1);
      // lids: one whole, one half drawn off, two leaning at the side
      L.box([1.2, Y + 0.62, -1.4, 0.95, 0.12, 1.02]);
      L.box([-3.85, Y + 0.62, -1.35, 0.92, 0.12, 1.02]); L.box([-2.85, Y + 0.62, -1.35, 0.98, 0.12, 1.02]);
      S.put(b, slab);
      L.put(b, sand);
      boxes(b, [[0.9, 0.06, 3.3, 1.0, 0.13, 1.1], [2.05, 0.06, 3.34, 1.0, 0.13, 1.1], [-2.2, 0.06, 3.36, 1.0, 0.13, 1.2], [-3.4, 0.06, 3.4, 1.05, 0.13, 1.2]], sand);
      // the armour: breastplate and helmet at one end of the long grave
      b.loose(() => { b.lathe([[0.24, 0], [0.17, 0.12], [0.19, 0.38], [0.12, 0.46], [0.08, 0.48]], P.bronze, { at: [-3.85, Y, 1.05], segs: 10 }); });
      b.loose(() => { b.lathe([[0.13, 0], [0.13, 0.12], [0.1, 0.22], [0, 0.3]], tint(P.bronze, 0.05), { at: [-3.35, Y, 1.25], segs: 9 }); });
      b.loose(() => { b.box(0.04, 0.24, 0.42, tint(P.bronze, 0.1), { at: [-3.35, Y + 0.32, 1.25] }); });
      b.loose(() => { b.box(0.04, 0.2, 0.05, P.bronze, { at: [-3.35, Y + 0.24, 1.25] }); });
      // twelve spits and a fire-dog
      const I: Bx[] = [];
      for (let i = 0; i < 12; i++) I.push([-2.25, Y + 0.03 + Math.floor(i / 6) * 0.05, 1.3 + (i % 6) * 0.045, 1.4, 0.025, 0.025]);
      for (const z of [0.7, 0.95]) I.push([-2.0, Y + 0.12, z, 0.9, 0.05, 0.05], [-2.4, Y, z, 0.05, 0.14, 0.12], [-1.6, Y, z, 0.05, 0.32, 0.12]);
      boxes(b, I, P.iron);
      paintedJar(b, [1.0, Y, 1.0], 0.5, [[0.2, 0.26], [0.36, 0.5], [0.86, 0.96]]);
      paintedJar(b, [2.2, Y, 0.85], 0.42, [[0.24, 0.3], [0.4, 0.56]]);
      pots(b, [['bowl', 0.8, [1.45, Y, 1.2]], ['jug', 0.8, [1.8, Y, 1.2]], ['bowl', 0.7, [0.6, Y, -1.3]]], tint(P.corinthTile, -0.03));
      paintedJar(b, [1.95, Y, -1.45], 0.46, [[0.3, 0.44], [0.86, 0.96]]);
    }
    // ---- markers: the great jar on its slab and short plain posts
    b.box(1.1, 0.12, 1.1, slab, { at: [4.7, 0.05, 3.8] });
    paintedJar(b, [4.7, 0.16, 3.8], 1.5, [[0.26, 0.3], [0.34, 0.38], [0.44, 0.56], [0.62, 0.66], [0.72, 0.76], [0.84, 0.94]], { foot: true, segs: 16, standing: true });
    const M = new Bag();
    for (const [x, z, h] of [[3.75, 3.7, 0.45], [-3.4, 4.5, 0.4], [0.5, 4.8, 0.42], [-2.6, -6.5, 0.38], [2.4, -6.6, 0.45]]) M.turn([[0.14, 0], [0.12, h], [0, h]], 8, [x, 0.02, z]);
    b.lasting(() => { M.put(b, slab); });
    // ---- where a fire was made at the graveside
    const A = new Bag(), A2 = new Bag();
    heap(A, 6.6, 0.2, 1.7, 1.4, 0.16, 0.4);
    for (let i = 0; i < 8; i++) A2.box([6.6 + (hash(i, 1) - 0.5) * 1.0, 0.13, 0.2 + (hash(i, 2) - 0.5) * 0.8, 0.5, 0.07, 0.08], hash(i, 3) * 3);
    A.put(b, tint(P.black, 0.18));
    A2.put(b, P.black);
    // ---- the enclosure of about 720 BC: upright slabs a little out of line
    if (b.since(-720)) {
      const E = new Bag(), X = 5.4, Z = 2.55, cx = -0.75;
      const row = (n: number, f: (t: number) => [number, number], r: number) => { for (let i = 0; i < n; i++) { const [x, z] = f((i + 0.5) / n), h = 0.43 + 0.1 * hash(i, r + 3); E.box([cx + x, 0, z, r ? 0.18 : (2 * X) / n - 0.04, h, r ? (2 * Z) / n - 0.04 : 0.18]); } };
      row(13, (t) => [-X + 2 * X * t, Z], 0); row(13, (t) => [-X + 2 * X * t, -Z], 0);
      row(7, (t) => [-X, -Z + 2 * Z * t], 1); row(7, (t) => [X, -Z + 2 * Z * t], 1);
      E.put(b, tint(P.porosStone, 0.02), { jitter: false });
    }
    oliveTree(b, 4.8, [-8.6, 0, -6.4], { seed: 4 });
    scrub(b, [[8.8, 7.4, 0.5], [-8.4, 6.8, 0.45], [9.4, -7.6, 0.5], [-9.8, 0.6, 0.4], [5.4, -9.4, 0.4]]);
    stones(b, [[8.4, 3.0, 0.5], [-7.4, 3.2, 0.45], [6.4, 8.8, 0.5]], P.fieldStone);
    b.collider(1.1, 1.1, { at: [4.7, 0, 3.8] });
  },
};
