import { P, donkey, goat, mix, sycamoreFig, tinHut, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, hash, jar, pool, rect, reeds, trough, type Bx, type V2 } from './shared';

/*
 * Nothing is dug: the pool lies in a rock shelf 0.75 m high at the foot of the scarp, so that its overflow can
 * fall into the troughs.
 */
const SH = 0.75;
const PX = 2.5, Z0 = -6.4, Z1 = -2.4;

export const springPool: BuildingDef = {
  id: 'spring-pool',
  name: 'Spring and pool',
  style: 'Common waterworks of every age',
  date: 'from about 3300 BC',
  summary:
    'The reason the town is here. Rain that falls on the hills in winter sinks through the limestone and comes out months later at a cleft in the foot of the slope. The first people to settle cleared the cleft and kept back the water in a small pool lined with field stones. ' +
    'What runs over fills a row of troughs for the animals, and the rest is lost in mud and reeds. ' +
    'In a country with no rain from May to October a spring like this decided where people could live. It is an invented example of a common kind: springs with old basins lie below many mounds in the hills and foothills. They were in daily use until pumps and pipes came, and are hard to date, since each age cleaned out and rebuilt the work of the last.',
  materials: ['limestone bedrock', 'field stones', 'clay'],
  revisions: [
    { year: -900, note: 'By about 900 BC the pool has a kerb of squared stone and a low wall round the back, which keep out mud and animals. The date is a guess: work of this kind is seldom datable.' },
    { year: 200, note: 'In Roman times a small round arch was built over the cleft. Springs were thought of as holy places, and many were given a niche, some with a statue. This one is plain.' },
    { year: 1880, note: 'About 1880 a shed of corrugated iron went up beside the pool, with a hand-worked iron pump inside and a pipe to the water. Iron sheet and pumps came by sea through Jaffa.' },
  ],
  lookFor: [
    { label: 'Cleft', note: 'Water moves through cracks in hard limestone until it meets a layer it cannot pass, and comes out at the side of the hill.', at: [0, 1.7, -7.7] },
    { label: 'Pool', note: 'The spring runs all day and all night, but slowly. A pool saves the night’s water for the morning, when everyone comes at once.', at: [0, 0.75, -4.4] },
    { label: 'Worn steps', note: 'Two steps up to the rock shelf and one down into the water, hollowed by feet. Fetching water was mostly the work of women and girls.', at: [-0.4, 0.75, -0.6] },
    { label: 'Troughs', note: 'The overflow fills three stone troughs one after another. Animals drink here and are kept out of the pool.', at: [6.7, 0.75, -1.6] },
    { label: 'Fig tree', note: 'Figs root in wet cracks in the rock. Beside a lonely spring, a fig tree is often the first sign of water.', at: [-7.4, 4.2, -5.2] },
  ],
  build(b) {
    const rock = P.mizziLimestone, stone = tint(P.fieldStone, 0.01), cut = tint(P.melekeLimestone, -0.03);
    const kerbed = b.since(-900), arched = b.since(200), pump = b.since(1880);

    // ---- the scarp: three faces of rock, the cleft in the middle one
    b.solid(() => {
      b.rockFront(8.4, 3.7, rock, { at: [0, 0, -8], d: 5.6, door: { kind: 'arch', w: 0.85, h: 2.5, deep: 1.5, color: P.black }, rough: 0.8, seed: 3, topColor: mix(P.bathaScrub, P.summerGrass, 0.35) });
      b.rockFront(8.6, 2.9, tint(rock, -0.02), { at: [-8, 0, -8.5], d: 5, door: false, rough: 1, seed: 8, topColor: mix(P.bathaScrub, P.summerGrass, 0.35) });
      b.rockFront(8.6, 2.6, tint(rock, -0.025), { at: [8, 0, -8.4], d: 5, door: false, rough: 1, seed: 5, topColor: mix(P.bathaScrub, P.summerGrass, 0.35) });
      for (const [x, z, r] of [[-5.4, -7.6, 0.7], [4.7, -7.5, 0.6], [10.6, -7.4, 0.8], [-11, -7.4, 0.65]] as const) b.blob(r, tint(rock, -0.03), { at: [x, r * 0.35, z], detail: 0, stretch: [1.3, 0.8, 1] });
    });
    for (const [x, z] of [[-9.6, -11.6], [-3.4, -13.6], [4.6, -13.4], [9.4, -11.8]] as const) b.tree(1.2, { kind: 'bush', at: [x, x > -5 && x < 5 ? 0.3 : 0.75, z], color: P.bathaScrub });

    // ---- the shelf with the pool in it
    const edge: V2[] = [[-5.2, -0.9], [-4.2, -0.2], [-1.5, 0.1], [1.4, -0.05], [3.8, -0.3], [5.4, -1.0], [5.7, -3.4], [5.3, -8.3], [-5.4, -8.3], [-5.7, -4]];
    const hole = rect(-PX, PX, Z0, Z1);
    const S = new Bag(), W = new Bag();
    S.sheet(edge, SH, [hole]);
    edge.forEach(([x, z], i) => { const [X, Z] = edge[(i + 1) % edge.length], o = (v: number, c: number, k: number) => c + (v - c) * k; S.quad([o(x, 0, 1.07), -0.1, o(z, -4, 1.1)], [o(X, 0, 1.07), -0.1, o(Z, -4, 1.1)], [X, SH, Z], [x, SH, z]); });
    S.put(b, tint(rock, 0.01), J);
    W.walls(hole, 0.03, SH);
    W.sheet(hole, 0.04);
    W.put(b, tint(stone, -0.12), J);
    // steps: one down into the pool, two up from the ground
    boxes(b, [[-0.4, 0.02, Z1 - 0.3, 1.9, 0.5, 0.6]], tint(rock, 0.05));
    boxes(b, [[-0.4, 0, 0.55, 2.3, 0.25, 0.9], [-0.4, 0, 0.12, 2.1, 0.5, 0.7]], tint(rock, 0.05));
    pool(b, hole, 0.56);
    // the spring runs from the cleft
    pool(b, [[-0.28, Z0], [0.3, Z0], [0.2, -8.1], [-0.16, -8.1]], SH + 0.03);

    // ---- the lining
    if (kerbed) {
      const K: Bx[] = [[0, SH, Z0 - 0.2, 5.8, 0.28, 0.4], [-PX - 0.2, SH, -4.4, 0.4, 0.28, 4], [PX + 0.2, SH, -4.9, 0.4, 0.28, 3], [-2.1, SH, Z1 + 0.2, 1.4, 0.28, 0.4], [1.75, SH, Z1 + 0.2, 2.1, 0.28, 0.4]];
      boxes(b, K, cut);
      b.sym((s) => b.ashlar(0.55, 1.35, 5.6, stone, { at: [s * 4.55, SH, -5.4], manner: 'rubble', stones: 46, only: ['+x', '-x', '+z'], ...J }));
    } else {
      const ring: V2[] = [];
      for (let x = -2.6; x < 2.8; x += 0.62) ring.push([x, Z0 - 0.15]);
      for (let z = Z0 + 0.5; z < Z1 + 0.2; z += 0.62) ring.push([-PX - 0.2, z], ...(z < -3.3 ? [[PX + 0.2, z] as V2] : []));
      for (const x of [-2.5, -1.85, 1.1, 1.7, 2.3]) ring.push([x, Z1 + 0.18]);
      ring.forEach(([x, z], i) => b.blob(0.33 + 0.08 * hash(i, 2), tint(stone, (hash(i) - 0.5) * 0.08), { at: [x, SH + 0.06, z], detail: 0, stretch: [1.15, 0.7, 1], rotY: i * 1.9 }));
    }
    // the way out for the overflow: a notch on the right, a spout over the shelf's edge
    pool(b, rect(PX - 0.05, 5.65, -3.1, -2.75), SH + 0.04);
    boxes(b, [[5.75, 0.62, -2.92, 1.0, 0.12, 0.62]], tint(rock, 0.03));
    pool(b, rect(5.2, 6.25, -3.08, -2.77), SH + 0.045);

    // ---- three troughs in a row, each a little lower, and the wet ground after them
    [[-2.9, 0.62], [-0.55, 0.54], [1.8, 0.46]].forEach(([z, h]) => trough(b, 2.2, [6.7, 0, z], tint(rock, 0.02), 'z', h, 0.95));
    {
      const M = new Bag(), R: [V2, number][] = [[[6.7, 3], 0.6], [[6.9, 5.5], 1.3], [[6.2, 8.5], 1.6], [[7, 12], 1.9], [[8, 15.5], 1.2], [[8.4, 17.4], 0.4]];
      const line: V2[] = [...R.map(([[x, z], w]): V2 => [x - w, z]), ...R.slice().reverse().map(([[x, z], w]): V2 => [x + w, z])];
      M.sheet(line, 0.05);
      M.put(b, mix(P.mud, P.earth, 0.35), J);
      const n = R.map(([[x, z], w]): [V2, number] => [[x, z], w * 0.2]);
      pool(b, [...n.map(([[x, z], w]): V2 => [x - w, z]), ...n.slice().reverse().map(([[x, z], w]): V2 => [x + w, z])], 0.075);
    }
    reeds(b, 8.6, 7.4, 16);
    reeds(b, 5.0, 10.4, 14);
    reeds(b, 9.3, 12.8, 16);
    reeds(b, 5.2, 13.8, 10);

    // ---- trodden earth, the fig, jars, animals
    const T = new Bag();
    T.sheet([[-5, 0.2], [5.2, 0.2], [5.5, 4], [4.2, 9], [2.6, 17.6], [-2.4, 17.6], [-4.2, 9], [-6.2, 4]], 0.045);
    T.put(b, tint(P.rendzinaSoil, 0.02), J);
    sycamoreFig(b, 5.6, [-7.4, 0, -5.4], { seed: 6, color: mix(P.leaf, P.vineLeaf, 0.4) });
    const clay = tint(P.terracotta, 0.03);
    for (const [x, z, r, y] of [[-2.9, -0.9, 0.24, SH], [-3.5, -1.25, 0.21, SH], [1.6, -0.8, 0.22, SH], [-2.2, 1.6, 0.24, 0]] as const) jar(b, r, [x, y, z], clay);
    donkey(b, [8.7, 0, -0.4], -1.5, { panniers: clay });
    goat(b, [8.3, 0, 2.2], -1.9);
    goat(b, [4.9, 0, 2.1], 1.3);
    goat(b, [3.6, 0, 5.4], 2.6, { grazing: true });
    goat(b, [-4.4, 0, 6.2], 0.6, { grazing: true });

    // ================= later work
    if (arched) {
      b.archway(3.4, 3.2, cut, { at: [0, SH, -7.55], t: 0.7, open: 1.7, openH: 2.5, shape: 'round', surround: tint(cut, 0.04) });
      b.box(3.8, 0.22, 1.0, tint(cut, 0.03), { at: [0, SH + 3.2, -7.6], ...J });
      b.sym((s) => boxes(b, [[s * 1.5, SH, -7.05, 0.5, 0.5, 0.5]], cut));
    }
    if (pump) {
      tinHut(b, [-8.4, 0, 0.2], 0.25, { roof: 'pitched', w: 3.2, d: 3, h: 2.6, color: P.tinSheet, roofColor: P.giSheetRust });
      b.beam([-6.9, 0.95, -0.8], [-3.2, 0.95, -3.2], 0.11, 0.11, P.rust, J);
      b.beam([-3.2, 0.95, -3.2], [-2.1, 0.95, -3.7], 0.11, 0.11, P.rust, J);
      b.beam([-2.1, 1.0, -3.7], [-2.1, 0.35, -3.7], 0.11, 0.11, P.rust, J);
      b.beam([-7.2, 1.3, 1.5], [-6.1, 1.3, 1.9], 0.09, 0.09, P.rust, J);
      b.collider(3.4, 3.2, { at: [-8.4, 0, 0.2], rotY: 0.25 });
    }

    // ---- the scarp and the troughs are solid; the shelf can be climbed
    b.collider(26, 5.6, { at: [0, 0, -10.8] });
    b.collider(1, 7, { at: [6.7, 0, -0.5] });
    b.deck(10.4, 2.3, SH, { at: [0, 0, -1.3] });
    b.sym((s) => b.deck(2.7, 5.8, SH, { at: [s * 3.9, 0, -5.4] }));
    b.deck(5, 1.6, SH, { at: [0, 0, -7.2] });
    b.deck(2.2, 0.8, 0.4, { at: [-0.4, 0, 0.4] });
  },
};
