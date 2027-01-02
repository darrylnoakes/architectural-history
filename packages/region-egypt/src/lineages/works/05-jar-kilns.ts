import { P, datePalm, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, grid, ground, heap, matShelter, panes, pots, ring, smoke, type Bx, type P2, type V } from './shared';

/*
 * An open yard, 34 x 33, without walls. Clay on the left, the wheels under their reed roof at the back
 * left, two kilns at the back right, and the jars standing out to dry over the whole front.
 */
const KA: P2 = [5.0, -9.4], KB: P2 = [12.0, -8.4];
const BALLAS: P2[] = [[0.09, 0], [0.3, 0.42], [0.12, 0.72], [0, 0.72]];
const QULLA: P2[] = [[0.07, 0], [0.13, 0.11], [0.04, 0.24], [0.085, 0.38]];

/** A net of jars hung over a beast's back: rows of round shapes either side. */
function netLoad(b: Builder, at: V, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const J = new Bag();
      for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r % 2); i++) J.turn(s * (0.42 + 0.06 * (2 - r)), -0.52 + i * 0.33 + (r % 2) * 0.16, [[0.05, 0.5 + r * 0.29], [0.18, 0.66 + r * 0.29], [0, 0.84 + r * 0.29]], 6);
      J.put(b, color, STILL);
      bars(b, [-0.6, 0, 0.55].map((z) => [[-0.62, 0.62, z], [0.62, 0.62, z], 0.04] as [V, V, number]), P.oakSilver, STILL);
    });
  });
}

export const jarKilns: BuildingDef = {
  id: 'jar-kilns',
  name: 'Water-jar kilns',
  style: 'Potters’ yard of Qena and Ballas',
  date: 'c. 1650',
  summary:
    'The clay round Qena burns to a pale, porous jar. The small drinking bottle, the qulla, sweats through its sides and the drying wind keeps the water in it cool. The big carrying jar is named after Ballas, a village across the river. ' +
    'In the nineteenth century John Gardner Wilkinson wrote of large rafts made of such jars, often floated down the Nile to be sold in the markets of Cairo. ' +
    'Nothing in the yard would surprise a potter of a thousand years before, and jars are still made here.',
  materials: ['pale desert clay', 'mud brick and broken pots', 'reeds and palm logs', 'straw, cane and dung for fuel'],
  modelledOn:
    'A generic yard. The pottery of Qena and Ballas is described by travellers of the eighteenth and nineteenth centuries and by students of the craft in the twentieth. That yards of this kind stood here by 1650 is an assumption.',
  revisions: [
    { year: 1900, note: 'Railway trucks now carry jars to Cairo as well as rafts. The yard has built a store of brick for finished ware.' },
    { year: 1990, note: 'Piped water, refrigerators and plastic have taken most of the trade. One kiln is cold, and part of the yard makes flower pots, lamps and glazed ware for visitors.' },
  ],
  lookFor: [
    { label: 'Jar kilns', note: 'About 4 m high, of mud and broken pots. The fire is lit below, the jars are stacked above, and sherds and mud close the top for each firing.', at: [KA[0], 4.3, KA[1]] },
    { label: 'Wheels in pits', note: 'The potter sits at ground level and turns the wheel with a foot on a heavy disc below.', at: [-6.6, 1.0, -8.2] },
    { label: 'Clay pits', note: 'Clay from the desert valleys is soaked, trodden with bare feet and mixed with a little ash.', at: [-12.6, 0.6, 1.6] },
    { label: 'Jars set out to dry', note: 'They stand several days in the shade and the wind before firing. Dried too fast, they crack.', at: [2.6, 0.9, 5.6] },
    { label: 'Nets of jars', note: 'A donkey can carry a dozen and more in a rope net. They weigh little and break easily.', at: [-7.8, 1.5, 11.4] },
  ],
  build(b) {
    const store = b.since(1900), late = b.since(1990);
    const clay = 0xa49b86, pale = 0xe3d2ab, wet = 0x9a907a, mud = mix(P.mudPlasterNile, P.mudBrickEgypt, 0.35), earth = mix(P.desertSand, P.nileMud, 0.3), ash = 0x8f8a80;
    ground(b, [[-16.6, -14.6], [-4, -16], [9, -15.8], [16.4, -14.2], [16.8, 3], [15.6, 14.6], [2, 16], [-12, 15], [-16.8, 9]], earth);
    ground(b, ring(8.4, -7.6, 8.2, 5.4, 16), mix(earth, ash, 0.6), 0.08);

    // ---- clay: three low pits, each with a rim, one half trodden, and the dry heap
    for (const [x, z, r, c] of [[-13.4, -1.6, 1.7, 0x6f7468], [-12.6, 2.6, 2.0, wet], [-13.6, 6.8, 1.6, tint(wet, 0.05)]] as [number, number, number, number][]) {
      new Bag().turn(x, z, [[r + 0.45, 0], [r + 0.2, 0.34], [r, 0.34], [r - 0.1, 0.12]], 12).put(b, clay);
      new Bag().turn(x, z, [[r, 0.17], [0, 0.17]], 12).put(b, c, STILL);
    }
    heap(b, -12.9, 2.9, 1.0, 0.5, tint(wet, -0.04), { y: 0.15, n: 7 });
    heap(b, -14.0, -6.4, 1.8, 1.2, clay, { sz: 1.3 });
    heap(b, -14.4, -10.8, 1.5, 0.9, P.wheatStubble);

    // ---- four wheels under a reed roof
    matShelter(b, -11.6, -1.4, -12.6, -7.0, 3.0, 2.4, { bays: 3 });
    const W = new Bag(), D = new Bag(), T = new Bag();
    for (const x of [-10.3, -7.8, -5.3, -2.8]) {
      D.box(x, 0.06, -9.2, 1.3, 0.03, 1.3);
      T.box(x, 0, -10.05, 1.3, 0.32, 0.4).box(x - 0.75, 0, -9.3, 0.2, 0.2, 1.6).box(x + 0.75, 0, -9.3, 0.2, 0.2, 1.6);
      W.cyl(x, 0.08, -9.2, 0.42, 0.08, 10).cyl(x, 0.16, -9.2, 0.05, 0.4, 5).cyl(x, 0.54, -9.2, 0.2, 0.06, 9);
    }
    D.put(b, DARK, STILL); T.put(b, mud); W.put(b, P.oakSilver);
    pots(b, [[-10.3, 0.6, -9.2], [-7.8, 0.6, -9.2], [-5.3, 0.6, -9.2], [-2.8, 0.6, -9.2]], [[0.08, 0], [0.18, 0.18], [0.2, 0.32], [0.12, 0.46], [0, 0.42]], wet, { n: 9 });
    for (const x of [-9.1, -4.0]) heap(b, x, -8.6, 0.4, 0.4, wet, { n: 7 });
    b.collider(9.6, 1.0, { at: [-6.5, 0, -10.0] });

    // ---- the two kilns: a sloping drum, stoke hole at the foot, a loading door closed with sherds
    for (const [i, [x, z]] of [KA, KB].entries()) {
      const s = i ? 0.92 : 1, body = tint(mix(mud, P.kiln, 0.35), i * 0.02);
      new Bag().turn(x, z, [[2.6, 0], [2.45, 1.2], [2.15, 2.7], [1.95, 3.9], [1.7, 3.95], [1.72, 3.45]].map(([r, y]) => [r * s, y * s] as P2), 16).put(b, body);
      new Bag().turn(x, z, [[2.0, 3.3], [1.97, 3.97], [1.68, 4.0]].map(([r, y]) => [r * s, y * s] as P2), 16).put(b, mix(body, 0x3f342d, 0.6), STILL);
      // rows of pots built into the wall
      const S = new Bag();
      for (let k = 0; k < 8; k++) { const a = 0.75 + k * 0.66, y = (0.9 + (k % 3) * 0.75) * s, r = (2.6 - y * 0.17) * s; S.bar([x + Math.sin(a) * (r - 0.25), y, z + Math.cos(a) * (r - 0.25)], [x + Math.sin(a) * (r + 0.1), y, z + Math.cos(a) * (r + 0.1)], 0.26); }
      S.put(b, tint(P.terracotta, 0.04));
      b.box(1.7, 1.45, 1.1, body, { at: [x, 0, z + 2.55 * s] });
      b.panel(0.95, 1.05, DARK, { at: [x, 0, z + 2.55 * s + 0.54], facing: '+z', shape: 'round', ...STILL });
      b.panel(0.95, 1.3, mix(body, P.terracotta, 0.4), { at: [x - 2.12 * s, 1.55, z], facing: '-x', shape: 'round', depth: 0.2 });
      const st = new Bag(); for (let k = 0; k < 5; k++) st.box(x - 2.55 * s - 0.2 - k * 0.32, 0, z, 0.34, 1.55 - k * 0.31, 1.0); st.put(b, mud);
      b.collider(4.8 * s, 5.4 * s, { at: [x, 0, z + 0.4] });
    }
    heap(b, KA[0], KA[1], 1.72, 0.75, tint(pale, -0.05), { y: 3.42, n: 11 });
    b.panel(0.72, 0.6, EMBER, { at: [KA[0], 0.02, KA[1] + 3.12], facing: '+z', shape: 'round', glow: true, ...STILL });
    smoke(b, [KA[0], 4.1, KA[1]], 0.85, 0x8f8a82, 5, 0.18, 0.14); b.light([KA[0], 0, KA[1] + 4], 6, 0xff9a4a);

    // ---- fuel, ash, sherds
    const F = new Bag();
    for (let i = 0; i < 9; i++) F.turn(0.2 + (i % 3) * 0.8, -13.6 + Math.floor(i / 3) * 0.75, [[0.4, 0.03], [0.24, 0.8], [0.42, 1.7], [0, 1.6]], 6);
    b.loose(() => F.put(b, mix(P.reedMat, P.oakSilver, 0.4)));
    heap(b, 14.9, -12.6, 1.6, 0.9, ash); heap(b, 9.0, -13.4, 2.2, 1.1, tint(P.terracotta, 0.08), { sz: 0.8 });

    // ---- jars: drying rows, grey when wet and pale when dry, with gangways between
    pots(b, grid(-6.6, -2.0, 8, -3.6, -1.9, 3, 0.04, 0.05), BALLAS, wet, { n: 5 });
    pots(b, [...grid(-0.4, 5.4, 9, 2.2, 8.4, 6, 0.04, 0.06)], BALLAS, pale, { n: 5 });
    pots(b, grid(-8.4, -3.2, 10, 5.2, 7.8, 4, 0.04, 0.05), QULLA, tint(pale, 0.05), { n: 4 });

    // ---- the donkey and its net; a palm; a jar for drinking
    donkey(b, [-7.8, 0.04, 11.4], 1.85, { saddle: P.reedMat }); netLoad(b, [-7.8, 0.04, 11.4], 1.85, pale);
    datePalm(b, 8.6, [-14.6, 0, 11.8], { seed: 7 });
    heap(b, 1.0, 12.6, 0.9, 0.4, P.wheatStubble);

    // the right-hand front of the yard: more jars until the trade shrinks
    if (!late) pots(b, [...grid(7.4, 13.8, 8, 2.2, 6.8, 4, 0.04, 0.06)], BALLAS, tint(pale, -0.03), { n: 5, ...STILL });
    // ================= 1900: a brick store
    if (store) {
      const bk = P.redBrickInfill, X = 11.6, Z = 11.6;
      boxes(b, [[X, 0, Z, 8.0, 3.0, 4.6]], bk, STILL); boxes(b, [[X, 3.0, Z, 8.3, 0.18, 4.9]], mud, STILL); boxes(b, [[X, 3.18, Z + 2.2, 8.0, 0.35, 0.22], [X, 3.18, Z - 2.2, 8.0, 0.35, 0.22], [X - 3.9, 3.18, Z, 0.22, 0.35, 4.3], [X + 3.9, 3.18, Z, 0.22, 0.35, 4.3]], bk, STILL);
      panes(b, [[[X - 2.0, 0, Z - 2.3], 1.8, 2.2]], '-z', P.shutterGreenNile, { out: 0.09, ...STILL });
      panes(b, [[[X + 1.0, 1.3, Z - 2.3], 0.8, 0.9], [[X + 2.8, 1.3, Z - 2.3], 0.8, 0.9]], '-z', DARK, STILL);
      panes(b, [[[X - 2.4, 1.3, Z + 2.3], 0.8, 0.9], [[X, 1.3, Z + 2.3], 0.8, 0.9], [[X + 2.4, 1.3, Z + 2.3], 0.8, 0.9]], '+z', DARK, STILL);
      boxes(b, [[X - 2.4, 2.25, Z + 2.33, 1.1, 0.16, 0.06], [X, 2.25, Z + 2.33, 1.1, 0.16, 0.06], [X + 2.4, 2.25, Z + 2.33, 1.1, 0.16, 0.06]], P.limewashNile, STILL);
      b.collider(8, 4.6, { at: [X, 0, Z] });
    }
    // ================= 1990: tourist ware, plastic
    if (late) {
      for (const [c, k] of [[P.faienceBlue, 0], [P.reliefGreen, 1], [P.terracotta, 2], [P.terracotta, 3]]) pots(b, grid(7.6 + k * 1.75, 8.7 + k * 1.75, 3, 5.4, 6.8, 3, 0.62, 0.03), k > 1 ? [[0.13, 0], [0.2, 0.3], [0.22, 0.34], [0, 0.26]] : [[0.08, 0], [0.18, 0.2], [0.09, 0.36], [0.12, 0.42], [0, 0.4]], c, { n: 6, ...STILL });
      b.loose(() => boxes(b, [[10.8, 0.5, 6.1, 7.2, 0.12, 2.0], ...[7.6, 10.8, 14.0].map((x) => [x, 0, 6.1, 0.2, 0.5, 1.8] as Bx)], P.oakSilver, STILL));
      b.loose(() => {
        bars(b, [[[7.2, 0, 4.7], [7.2, 2.5, 4.7], 0.08], [[14.4, 0, 4.7], [14.4, 2.5, 4.7], 0.08], [[7.2, 0, 7.5], [7.2, 2.3, 7.5], 0.08], [[14.4, 0, 7.5], [14.4, 2.3, 7.5], 0.08]], P.steel, STILL);
        new Bag().quad([7.0, 2.32, 7.8], [14.6, 2.32, 7.8], [14.6, 2.56, 4.4], [7.0, 2.56, 4.4]).quad([7.0, 2.3, 4.4 + 3.4], [7.0, 2.54, 4.4], [14.6, 2.54, 4.4], [14.6, 2.3, 7.8]).put(b, 0x3f78a8, STILL);
      });
      pots(b, [[-10.2, 0.05, 1.0], [-10.0, 0.05, 2.0], [-10.4, 0.05, 5.4]], [[0.28, 0], [0.36, 0.55], [0.3, 0.55], [0, 0.4]], 0x2f6fb0, { n: 9, ...STILL });
      pots(b, [[-9.4, 0.05, 1.6], [-9.7, 0.05, 6.2]], [[0.2, 0], [0.26, 0.42], [0, 0.32]], 0xc23b34, { n: 9, ...STILL });
      heap(b, KB[0] + 0.3, KB[1] + 5.2, 1.0, 0.4, P.terracotta, { n: 7, ...STILL });
      b.light([10.8, 0, 8], 4.5, 0xf2f6ff); b.box(1.2, 0.06, 0.12, P.windowLit, { at: [10.8, 2.25, 5.9], ...STILL });
    }
  },
};
