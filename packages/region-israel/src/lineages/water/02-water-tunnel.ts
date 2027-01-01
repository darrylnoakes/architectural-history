import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, WATER, boxes, fence, flame, hash, jar, pool, type V, type V2 } from './shared';

/*
 * Dug: one hollow 3 m deep (the walls go down to -2.6), 2 m wider all round than the cutting itself:
 *   pit      x -4.5 to 4.5,  z 8 to 14     floor at -0.54
 *   tunnel   x -2.1 to 2.1,  z -9 to 8     broad steps to -1.2 at about z = 0, then water
 *   cavern   x -4.6 to 4.6,  z -14.6 to -9
 * A flat bench of rock 0.7 m high covers the 2 m behind the walls. In the town a rise of rock covers tunnel and
 * cavern; looked at closely, only the arch at the mouth and the left flank of the roof are left.
 */
const SH = 0.7, DEEP = -2.6;
const PIT = 4.5, A = 2.1, MOUTH = 8, END = -9, BACK = -14.6;
const R = 0.135;
/** Outline of the hole, from the front left corner anticlockwise. */
const HOLE: V2[] = [[-2.3, 14], [2.3, 14], [PIT, 12.6], [PIT, 9.2], [A, MOUTH], [A, END], [4.2, -9.8], [4.7, -12], [3.2, BACK], [-2.6, BACK - 0.2], [-4.6, -12.6], [-4, -9.9], [-A, END], [-A, MOUTH], [-PIT, 9.2], [-PIT, 12.6]];

/** Across the rock over the tunnel at z: half-width of the hollow and of the rise, height of the crown inside and of the top. */
const STA: [number, number, number, number, number][] = [
  [MOUTH, A, 5.7, 2.75, 3.9], [6.8, A, 5.9, 2.62, 3.95], [5.7, A, 5.8, 2.5, 3.8], [1, A, 5.8, 2.05, 3.2], [-4, A, 5.8, 1.75, 2.75], [END, A, 6, 1.6, 2.6], [-10, 4.1, 6.3, 1.9, 2.75], [-12.4, 4.6, 6.4, 1.8, 2.5], [-15.3, 4, 5.4, 1.2, 1.9],
];
const N = 10;
const inner = (s: number, i: number): V => {
  const [z, a, , c] = STA[s], t = (i / N) * Math.PI;
  return [-Math.cos(t) * a, SH + Math.sin(t) ** 0.8 * (c - SH), z];
};
const outer = (s: number, i: number): V => {
  const [z, , w, , top] = STA[s], u = -1 + (2 * i) / N, e = i === 0 || i === N ? 0 : 1;
  return [u * w + e * (hash(s, i) - 0.5) * 0.35, SH + (1 - Math.abs(u) ** 2.4) * (top - SH) * (0.93 + 0.14 * hash(i, s)) * e, z + (s && s < STA.length - 1 ? (hash(i, s + 20) - 0.5) * 0.5 : 0)];
};

export const waterTunnel: BuildingDef = {
  id: 'water-tunnel',
  name: 'Great water tunnel',
  style: 'Canaanite rock-cut waterworks',
  date: 'about 1700 to 1500 BC (disputed)',
  summary:
    'A stepped tunnel cut through the rock of the mound, down to water, from a pit just inside the gate. In a siege the townspeople could drink without leaving the walls. ' +
    'The real one at Gezer is about 4.5 m wide and 7 m high at its mouth, slopes down at some 38 degrees and has been cleared for more than 40 m of its length; the model is far shallower and gentler. ' +
    'At Gezer perhaps two thousand tons of rock were cut away with flint and bronze and carried out in baskets. ' +
    'The recent excavators date it to the Middle Bronze Age, because its mouth lies beside the brick gate of that time and on the same level. Other scholars have proposed the Late Bronze Age or the Iron Age, and nothing found inside settles it.',
  materials: ['limestone and chalk bedrock', 'clay jars'],
  modelledOn:
    'The water system of Gezer, found by R. A. S. Macalister in the early 1900s, buried again, and cleared from 2010 by the New Orleans Baptist Theological Seminary and the Israel Nature and Parks Authority (Dan Warner, Tsvika Tsuk, Eli Yannai). The pit, the arched mouth, the steps, the pool and the cavern follow it; the depth is about a fifteenth of the real one.',
  revisions: [
    { year: -1200, note: 'By the end of the Late Bronze Age the tunnel was out of use. The excavators found it choked with stones, earth and broken pots, thrown or washed in.' },
    { year: 1907, note: 'About 1907 Macalister’s workmen dug out the passage and reached the cavern. He went round the mud of the pool without clearing it. Soon afterwards the pit filled with earth again.' },
    { year: 2012, note: 'From 2010 the tunnel was cleared again, season by season, with a crane and big bags for the mud. Visitors to the park now look down from behind a rail, and a steel stair and lamps serve the excavators.' },
  ],
  lookFor: [
    { label: 'Entrance pit', note: 'An open cutting shaped like a keyhole, inside the town wall. All the rock from below was hauled out through it.', at: [3.2, -0.3, 10.8] },
    { label: 'Arched mouth', note: 'The roof is living rock, cut to a curve because a curve stands best. No stone was laid here. At Gezer the opening is 7 m high, far more than a person with a jar needs, and nobody knows why.', at: [0, 2.9, 8.2] },
    { label: 'Steps', note: 'Broad steps, worn by bare feet and hard to make out today. At Gezer the way down is much steeper, about as steep as a stair in a house.', at: [0.6, -0.75, 4] },
    { label: 'Pool', note: 'A long basin at the foot of the steps, where water gathered. Geologists have asked whether it came from the water table or seeped down from the hill above.', at: [0.6, -1.1, -3.6] },
    { label: 'Cavern', note: 'Beyond the pool the tunnel opens into a large cave. It may be natural, and it may be what the diggers were looking for.', at: [2.2, -1.0, -11.8] },
  ],
  build(b) {
    const rock = P.nariChalk, chalk = mix(P.chalkCut, P.nariChalk, 0.55), skin = tint(mix(P.nariChalk, P.kurkarSandstone, 0.4), -0.04);
    const cleared = b.since(1907), choked = b.since(-1200) && !cleared, park = b.since(2012);

    b.dig([[-4.3, 14.2], [4.3, 14.2], [6.7, 13.6], [6.7, 7.4], [4.3, 6.4], [4.3, -7.6], [6.4, -8.4], [6.9, -12], [5, -16.7], [-4.4, -16.9], [-6.8, -12.6], [-6.2, -8.4], [-4.3, -7.6], [-4.3, 6.4], [-6.7, 7.4], [-6.7, 13.6]], 3, { slope: 1.6, color: tint(chalk, -0.12) });

    // ---- the bench of rock round the cutting
    const B = new Bag(), W = new Bag();
    const rim: V2[] = [[-7.4, 14.4], [-2.3, 14.5], [-2.3, 14], ...HOLE.slice().reverse(), [2.3, 14], [2.3, 14.5], [7.4, 14.3], [7.9, 9], [6.6, 4], [6.7, -3], [7.5, -8.6], [7.8, -13], [5.6, -17.2], [-4.8, -17.5], [-7.7, -13.4], [-7.1, -8], [-6.4, -2], [-6.7, 5], [-7.8, 9.4]];
    // the outline above visits the hole from the front left corner round the back to the front right one
    const line = rim.filter((p, i) => i === 0 || Math.hypot(p[0] - rim[i - 1][0], p[1] - rim[i - 1][1]) > 0.01);
    B.sheet(line, SH);
    const outerRim = line.slice(line.findIndex(([x]) => x === 7.4));
    [...outerRim, line[0], line[1]].forEach((p, i, l) => {
      if (i + 1 === l.length) return;
      const q = l[i + 1], f = ([x, z]: V2): V => [x * 1.09, -0.12, z * 1.045];
      B.quad(f(p), f(q), [q[0], SH, q[1]], [p[0], SH, p[1]]);
    });
    for (const s of [1, -1]) B.quad([s * 2.3, -0.12, 14.9], [s * 2.3, -0.12, 14], [s * 2.3, SH, 14], [s * 2.3, SH, 14.5]);
    B.quad([2.3, -0.12, 15.1], [8, -0.12, 14.9], [7.4, SH, 14.3], [2.3, SH, 14.5]);
    B.put(b, skin, J);
    W.walls(HOLE, DEEP, SH, [0]);
    W.put(b, chalk, J);

    // ---- the way down: four steps into the pit, a landing, five broad ones inside, and the last under the water
    {
      const S = new Bag(), L = new Bag();
      const tread = (w: number, z1: number, z0: number, y: number, y0: number, T: Bag) => {
        T.quad([-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0]);
        S.quad([-w, y0, z1], [w, y0, z1], [w, y, z1], [-w, y, z1]);
        b.deck(w * 2, z1 - z0 + 0.02, y, { at: [0, 0, (z0 + z1) / 2] });
      };
      S.quad([-2.3, DEEP, 14], [2.3, DEEP, 14], [2.3, 0, 14], [-2.3, 0, 14]);
      let z = 14;
      for (let i = 1; i <= 3; i++, z -= 0.55) tread(2.3, z, z - 0.55, -i * R, -(i - 1) * R, i % 2 ? S : L);
      // the floor of the pit follows its outline
      const f = -4 * R;
      L.sheet([[-2.3, z], [2.3, z], [PIT, z], [PIT, 9.2], [A, MOUTH], [A, 6.9], [-A, 6.9], [-A, MOUTH], [-PIT, 9.2], [-PIT, z]], f);
      S.quad([-2.3, f, z], [2.3, f, z], [2.3, -3 * R, z], [-2.3, -3 * R, z]);
      b.deck(PIT * 2, z - 6.9, f, { at: [0, 0, (z + 6.9) / 2] });
      z = 6.9;
      for (let i = 5; i <= 10; i++, z -= 1.3) tread(A, z, z - 1.3, -i * R, -(i - 1) * R, i % 2 ? S : L);
      S.put(b, tint(chalk, -0.09), J);
      L.put(b, tint(chalk, 0.01), J);
      // the front corners of the pit are filled up to the steps with rock
      const C = new Bag();
      for (const s of [1, -1]) { C.quad([s * 2.3, f, 14], [s * 2.3, f, 12.3], [s * 2.3, 0, 12.3], [s * 2.3, 0, 14]); C.sheet([[s * 2.3, 14], [s * PIT, 12.6], [s * PIT, 12.35], [s * 2.3, 12.35]], 0); C.quad([s * 2.3, f, 12.35], [s * PIT, f, 12.35], [s * PIT, 0, 12.35], [s * 2.3, 0, 12.35]); }
      C.put(b, tint(chalk, -0.03), J);
    }
    if (!choked) pool(b, [[-A, 1.7], [A, 1.7], ...HOLE.slice(5, 13)], WATER, mix(mix(P.water, P.basaltGalilee, 0.5), P.cisternPlaster, 0.1));
    b.deck(A * 2, 8, DEEP, { at: [0, 0, -5] });
    b.deck(8, 5, DEEP, { at: [0, 0, -11.8] });

    // ---- the rock over it: one body, sliced open when it is looked into
    const slices = (s0: number, s1: number, i0: number, i1: number) => {
      const O = new Bag(), I = new Bag(), C = new Bag();
      for (let s = s0; s < s1; s++) for (let i = i0; i < i1; i++) {
        O.quad(outer(s, i), outer(s, i + 1), outer(s + 1, i + 1), outer(s + 1, i));
        I.quad(inner(s, i), inner(s, i + 1), inner(s + 1, i + 1), inner(s + 1, i));
      }
      for (const s of [s0, s1]) for (let i = i0; i < i1; i++) C.quad(inner(s, i), inner(s, i + 1), outer(s, i + 1), outer(s, i));
      if (i1 < N) for (let s = s0; s < s1; s++) C.quad(inner(s, i1), inner(s + 1, i1), outer(s + 1, i1), outer(s, i1));
      b.solid(() => {
        O.put(b, skin, J);
        I.put(b, tint(chalk, -0.05), J);
        C.put(b, tint(chalk, 0.0), J);
      });
    };
    const last = STA.length - 1;
    slices(0, 2, 0, N);
    if (b.cutaway) slices(2, last, 0, 3);
    else {
      slices(2, last, 0, N);
      // the end of the cavern
      const E = new Bag();
      for (let i = 0; i < N; i++) E.tri(inner(last, i), inner(last, i + 1), [0, SH, STA[last][0]]);
      b.solid(() => E.put(b, tint(chalk, -0.1), J));
    }
    for (const [x, y, z] of [[-4.4, 2.2, 6.8], [4.5, 1.9, 7.2]] as const) b.tree(1, { kind: 'bush', at: [x, y, z], color: P.bathaScrub });

    // ---- round the pit: trodden earth, jars waiting, a low wall of field stones on the side of the gate
    {
      const T = new Bag();
      T.sheet([[-3.4, 15], [-2.3, 15], [-2.3, 13.9], [2.3, 13.9], [2.3, 15], [6.4, 15.4], [9, 15.2], [9, 17.8], [-8, 17.8], [-7.6, 15.2]], 0.04);
      T.put(b, tint(P.rendzinaSoil, 0.01), J);
    }
    b.ashlar(0.8, 1.7, 13, P.fieldStone, { at: [11.6, 0, 9.6], manner: 'rubble', stones: 90, only: ['-x', '+x', '+z'], ...(park ? { ruin: 0.45 } : { upper: { from: 0.8, color: P.mudPlasterLevant } }), ...J });
    if (!cleared && !choked) {
      const clay = tint(P.terracotta, 0.03);
      for (const [x, y, z, r] of [[-5.6, SH, 12.6, 0.27], [-6.2, SH, 12.1, 0.24], [-5.5, SH, 11.7, 0.25], [3.6, -4 * R, 10.2, 0.25], [3.5, -4 * R, 9.6, 0.22], [1.6, -7 * R, 3.6, 0.23], [5.2, SH, 13.2, 0.26]] as const) jar(b, r, [x, y, z], clay);
      donkey(b, [8.7, 0, 14.6], -2.2, { panniers: clay });
      donkey(b, [-8.9, 0, 12], 0.4);
      flame(b, [-A + 0.12, 0.35, 3], 2.6, -0.95);
      flame(b, [-A + 0.12, 0.1, -4], 2, WATER);
    }

    // ================= what the revisions change
    if (choked) {
      const F = new Bag(), at = (x: number, z: number): V => [x, z > 11 ? -0.12 - (14 - z) * 0.09 : z > END ? Math.min(0.5, -0.35 + (11 - z) * 0.07 + (hash(x, z) - 0.5) * 0.25) : 0.55, z];
      const zs = [14, 12.6, 11, 9.2, MOUTH, 5, 1, -4, END], w = (z: number) => (z > 13 ? 2.3 : z > 9 ? PIT : A);
      for (let i = 0; i + 1 < zs.length; i++) for (let k = 0; k < 4; k++) {
        const [z1, z0] = [zs[i], zs[i + 1]], x = (z: number, j: number) => -w(z) + (w(z) * j) / 2;
        F.quad(at(x(z1, k), z1), at(x(z1, k + 1), z1), at(x(z0, k + 1), z0), at(x(z0, k), z0));
      }
      F.sheet(HOLE.slice(5, 13), 0.55);
      F.put(b, mix(P.rendzinaSoil, P.earth, 0.45), J);
      for (let i = 0; i < 13; i++) b.blob(0.2 + 0.28 * hash(i, 1), tint(P.fieldStone, (hash(i, 4) - 0.5) * 0.1), { at: [(hash(i, 2) - 0.5) * 6, -0.3, 8.4 + hash(i, 3) * 4], detail: 0 });
      for (const [x, z] of [[-3.2, 11.6], [2.9, 9.6], [-1, 12.9]] as const) b.tree(0.9, { kind: 'bush', at: [x, -0.3, z], color: P.bathaScrub });
    }
    if (cleared && !park) {
      // a windlass over the pit, baskets, the heap
      const wood = P.stockadeTimber;
      for (const x of [-1.5, 1.5]) for (const s of [1, -1]) b.beam([x, SH - 1.38, 10.6 + s * 0.9], [x, 2, 10.6], 0.12, 0.12, wood, J);
      b.log(0.14, 3.6, wood, { at: [0, 1.86, 10.6], segs: 7, ...J });
      for (const s of [1, -1]) boxes(b, [[s * 1.85, 1.5, 10.6, 0.06, 1.0, 0.1]], P.iron);
      b.loose(() => {
        b.beam([0.2, 1.9, 10.6], [0.2, -0.2, 10.6], 0.05, 0.05, P.rushMat, J);
        b.lathe([[0.2, 0], [0.32, 0.36], [0.26, 0.36], [0, 0.2]], P.reedMat, { at: [0.2, -0.5, 10.6], segs: 7, ...J });
      });
      b.lathe([[2.3, 0], [1.2, 0.95], [0.2, 1.35], [0, 1.35]], mix(P.rendzinaSoil, P.chalkCut, 0.3), { at: [-10.6, 0, 9], segs: 9, ...J });
      b.loose(() => { for (const [x, z] of [[-6, 11.6], [-6.4, 12.2]] as const) b.lathe([[0.2, 0], [0.32, 0.36], [0.26, 0.36], [0, 0.2]], P.reedMat, { at: [x, SH, z], segs: 7, ...J }); });
    }
    if (park) {
      const steel = P.steel;
      fence(b, [[-2.5, 14.3], [-5.2, 13.6], [-5.6, 9.2], [-5.4, 8.6]], 1.1, steel, { y: SH, step: 1.6 });
      fence(b, [[2.5, 14.3], [5.2, 13.6], [5.6, 9.2], [5.4, 8.6]], 1.1, steel, { y: SH, step: 1.6 });
      // the steel stair, hung on the left wall and ending at the water
      const T = new Bag();
      for (let i = 0; i < 18; i++) T.box([-1.45, 0.06 - i * 0.075, 14 - i * 0.56, 1.1, 0.05, 0.4]);
      T.put(b, tint(steel, 0.05), J);
      for (const x of [-2, -0.9]) { b.beam([x, 0.03, 14.2], [x, -1.27, 4.3], 0.06, 0.16, steel, J); b.beam([x, 1.03, 14.2], [x, -0.27, 4.3], 0.05, 0.05, steel, J); }
      for (const [x, y, z] of [[-A + 0.1, 1, 7], [-A + 0.1, 0.4, 2], [-A + 0.1, 0.3, -4], [-3.8, 0.3, -11]] as const) { b.box(0.14, 0.2, 0.3, P.windowLit, { at: [x, y, z], ...J }); b.light([x + 1, WATER, z], 3, 0xfff0d0); }
      boxes(b, [[7.6, 0, 16.2, 0.08, 1, 0.08], [8.8, 0, 16.2, 0.08, 1, 0.08]], P.iron);
      b.box(1.5, 0.06, 0.8, P.concreteWhite, { at: [8.2, 1, 16.2], rot: [0.5, 0, 0], ...J });
    }

    // ---- solid: the rock beside the mouth and over the tunnel
    b.deck(3.2, 14, SH, { at: [-6.1, 0, 7.4] });
    b.deck(3.2, 14, SH, { at: [6.1, 0, 7.4] });
    b.sym((s) => b.collider(3.7, 17, { at: [s * 3.95, 0, -0.5] }));
    b.collider(11, 1, { at: [0, 0, -15.1] });
    b.collider(0.8, 13, { at: [11.6, 0, 9.6] });
  },
};
