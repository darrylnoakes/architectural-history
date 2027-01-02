import { P, camel, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, EDGE, NJ, bench, flame, flight, fr, merlons, openLeaf, patches, road, sacks, towerMerlons, uTower, wallX, type Fr, type Pt } from './shared';

/** The town wall: 2.6 m thick at the foot, its walk at 5.6 m, its parapet at 6.4 m, merlons to 7.3 m. */
const WALK = 5.6, TOP = 6.4;
const SEC: Pt[] = [[1.3, 0], [1.15, TOP], [0.7, TOP], [0.7, WALK], [-1.15, WALK], [-1.3, 0]];
const TX = 4.75, TR = 2.45, TZ = 2.2, TB = -2.6, TH = 9;
const BASE = 3; // the square foot of each tower, in stone
const OW = 3.6, OH = 5.3, GF = 2.4, GD = 5; // the arch, the front of the gate and its depth

/** A flat round-headed panel in a frame, its edge carried back to the curved wall behind. */
function blindArch(T: Bag, f: Fr, w: number, h: number, z: number) {
  const r = w / 2, o: Pt[] = [[-r, 0], [r, 0]];
  for (let i = 0; i <= 8; i++) o.push([Math.cos((i / 8) * Math.PI) * r, h - r + Math.sin((i / 8) * Math.PI) * r]);
  for (let i = 1; i + 1 < o.length; i++) T.tri(f(o[0][0], o[0][1], z), f(o[i][0], o[i][1], z), f(o[i + 1][0], o[i + 1][1], z));
  for (let i = 0; i < o.length; i++) {
    const p = o[i], q = o[(i + 1) % o.length];
    T.quad(f(p[0], p[1], z), f(p[0], p[1], z - 0.2), f(q[0], q[1], z - 0.2), f(q[0], q[1], z));
  }
}

export const bab: BuildingDef = {
  id: 'bab',
  name: 'Bab: the gate of the river port',
  style: 'Fatimid, followed under Ayyubids and Mamluks',
  date: 'c. 1100 to 1500',
  summary:
    'Pilgrims for Mecca and merchants of the India trade now pass through the town, and it is worth a wall again. The gate, bab in Arabic, stands between two solid towers 9 m high, square at the foot and rounded in front, with a deep passage behind a round arch. ' +
    'It copies the new gates of Cairo, but where Cairo used fine stone throughout, here the builders laid courses of old temple blocks at the foot and fired brick above. ' +
    'Compared with the Roman gate the towers are thicker, the passage is a tunnel, and the doors are armoured. ' +
    'After the plague of 1348 and the end of the desert trade the town shrank inside its walls, and by about 1500 nobody was mending them.',
  materials: ['Fired brick', 'Reused sandstone temple blocks', 'Lime mortar', 'Timber plated with iron', 'Stone paving'],
  modelledOn:
    'Bab al-Futuh (1087) and Bab Zuwayla (1092) in Cairo, built for the vizier Badr al-Jamali, at less than half size and in humbler materials. The rounded towers, the round arch, the arched panels and the dome over the passage come from them. Medieval writers describe Qus as a great town, but no gate of it stands and its form here is a guess.',
  influences: ['gates-from-edessa'],
  lookFor: [
    { label: 'Round arch', note: 'A plain half-circle, in the manner of northern Syria, at a time when most arches in Egypt were already pointed or keel-shaped.', at: [0, 5.6, 2.6] },
    { label: 'Solid tower', note: 'Square at the foot, round to the front, and filled with masonry almost to the top, so that a ram has nothing to break into.', at: [-TX, 6.9, 4.6] },
    { label: 'Temple blocks', note: 'The lowest courses are sandstone from a ruined temple. A few keep a little carving or colour, now upside down or sideways.', at: [TX, 1.6, 4.75] },
    { label: 'Iron-plated doors', note: 'Strips of iron nailed over the wood in rows, against fire and axes. They stand open by day and are barred at dusk.', at: [-1.6, 2.2, -1.2] },
    { label: 'Shallow dome', note: 'The passage behind the arch is roofed with a low dome. Its back shows on the roof between the towers.', at: [0, 8.0, -0.5] },
    { label: 'Stepped merlons', note: 'The teeth of the parapet are cut in steps, as on mosques of the time. A man could stand behind one and shoot past it.', at: [9.5, 7.0, 0.9] },
  ],
  build(b) {
    const red = b.pick([P.romanBrickEgypt, mix(P.romanBrickEgypt, P.mudBrickEgypt, 0.25)]);
    const stone = P.silsilaSandstoneDark, pale = tint(P.silsilaSandstone, 0.02), wood = tint(P.palmLog, -0.12), slit = tint(P.nileMud, -0.28);
    road(b, 1.75, -12, 12, mix(P.silsilaSandstoneDark, P.desertSand, 0.4));

    b.sym((s) => {
      // ---- the town wall
      const T = new Bag();
      wallX(b, T, s * 6.8, s * (EDGE - 0.02), SEC);
      T.add(b, red);
      const a = s > 0 ? TX + TR : -EDGE, c = s > 0 ? EDGE : -TX - TR, m = (a + c) / 2;
      b.box(c - a, 1.5, 2.72, stone, { at: [m, 0, 0], ...NJ });
      b.box(c - a, 0.22, 2.5, pale, { at: [m, 5.35, 0], ...NJ });
      patches(b, fr([0, 0, 1.36]), a, c, 0, 1.5, 12, stone, { w: 0.9, h: 0.5, spread: 0.05 });
      patches(b, fr([0, 0, -1.36], Math.PI), -c, -a, 0, 1.5, 12, stone, { w: 0.9, h: 0.5, spread: 0.05 });
      patches(b, fr([0, 0, 0]), a, c, 1.6, 5.2, 22, red, { w: 0.7, h: 0.24, out: (y) => 1.3 - 0.0235 * y });
      patches(b, fr([0, 0, 0], Math.PI), -c, -a, 1.6, 5.2, 18, red, { w: 0.7, h: 0.24, out: (y) => 1.3 - 0.0268 * y });
      const M = new Bag();
      merlons(M, fr([0, 0, 0.92]), a, c, TOP, 0.9, 1.15, 'step', 0.2);
      for (const x of [9.2, 12.1]) b.box(0.16, 0.95, 0.12, slit, { at: [s * x, 3.4, 1.23], ...NJ });

      // ---- the tower: a square foot of temple blocks, then brick rounded to the front
      const fz = TZ + TR + 0.05;
      b.box(TR * 2 + 0.1, BASE, fz - TB + 0.05, stone, { at: [s * TX, 0, (fz + TB - 0.05) / 2], ...NJ });
      b.box(TR * 2 + 0.24, 0.2, fz - TB + 0.2, pale, { at: [s * TX, BASE, (fz + TB) / 2], ...NJ });
      const C = [fr([s * TX, 0, fz]), fr([s * (TX + TR + 0.05), 0, 1], (s * Math.PI) / 2), fr([s * TX, 0, TB - 0.05], Math.PI)];
      patches(b, C[0], -TR, TR, 0, BASE, 13, stone, { w: 1.0, h: 0.5, spread: 0.055 });
      patches(b, C[1], -3.2, 3.2, 0, BASE, 12, stone, { w: 1.0, h: 0.5, spread: 0.055 });
      patches(b, C[2], -TR, TR, 0, BASE, 10, stone, { w: 1.0, h: 0.5, spread: 0.055 });
      const U = new Bag(), S = new Bag(), top = 0.012;
      uTower(U, s * TX, TZ, TB, TR, BASE + 0.15, TH, top, 12);
      U.add(b, red);
      uTower(S, s * TX, TZ, TB, TR, 7.35, 7.6, top, 12, true, 0.09);
      uTower(S, s * TX, TZ, TB, TR, TH - 0.2, TH + 0.06, top, 12, true, 0.12);
      S.add(b, pale);
      towerMerlons(M, s * TX, TZ, TB, TR - top * TH + 0.06, TH + 0.06, 0.95, 1.2, 'step', 0.18);
      M.add(b, tint(red, 0.04));
      // arched panels round the brick, and loopholes above them
      const A1 = new Bag(), A2 = new Bag();
      for (const an of [-0.95, 0, 0.95]) {
        const r1 = TR - top * 4, x = s * TX + Math.sin(an) * r1, z = TZ + Math.cos(an) * r1;
        blindArch(A1, fr([x, 3.7, z], an), 1.35, 3.2, 0.07);
        blindArch(A2, fr([x, 3.7, z], an), 0.95, 2.95, 0.1);
        b.box(0.15, 1.0, 0.1, slit, { at: [x + Math.sin(an) * 0.08, 4.5, z + Math.cos(an) * 0.08], rotY: an, ...NJ });
        b.box(0.15, 0.7, 0.1, slit, { at: [x, 7.9, z], rotY: an, ...NJ });
      }
      A1.add(b, pale);
      A2.add(b, tint(red, -0.05));
      // the way in from the town side
      b.panel(0.95, 1.9, wood, { at: [s * TX, 0, TB - 0.05], facing: '-z', depth: 0.06 });
      b.panel(1.4, 0.3, pale, { at: [s * TX, 1.9, TB - 0.05], facing: '-z', depth: 0.1 });
      b.panel(0.55, 1.1, P.windowDark, { at: [s * TX, 6.0, TB + 0.03], facing: '-z', shape: 'round', depth: 0.05 });
      b.box(0.15, 0.9, 0.1, slit, { at: [s * TX, 4.0, TB], ...NJ });
    });

    // ---- the gate: one deep arch in stone and brick between the towers
    const zc = GF - GD / 2;
    b.archway(5.2, 7.4, red, { at: [0, 0, zc], t: GD, shape: 'round', open: OW, openH: OH, ...NJ });
    b.archway(4.85, 6.3, stone, { at: [0, 0, GF + 0.06], t: 0.14, shape: 'round', open: OW, openH: OH, surround: pale, surround2: tint(stone, -0.06), ...NJ });
    b.archway(4.9, 6.0, stone, { at: [0, 0, GF - GD - 0.06], facing: '-z', t: 0.14, shape: 'round', open: OW, openH: OH, surround: pale, ...NJ });
    b.box(5.0, 0.26, 0.4, pale, { at: [0, 6.35, GF + 0.08], ...NJ });
    // a row of small brackets, plain blocks, under the parapet, and the slot over the gate
    for (let i = 0; i < 6; i++) b.box(0.3, 0.42, 0.36, pale, { at: [-1.75 + i * 0.7, 6.85, GF + 0.12], ...NJ });
    b.box(4.8, 0.22, 0.62, pale, { at: [0, 7.27, GF + 0.12], ...NJ });
    const M = new Bag();
    merlons(M, fr([0, 0, GF + 0.18]), -2.3, 2.3, 7.49, 0.9, 1.15, 'step', 0.2);
    merlons(M, fr([0, 0, GF - GD + 0.2], Math.PI), -2.3, 2.3, 7.4, 0.8, 1.15, 'step', 0.18);
    M.add(b, tint(red, 0.04));
    b.indoDome(1.75, P.mudPlasterNile, { at: [0, 7.4, -0.5], profile: 'shallow', finial: 'none', segs: 12 });

    // the two leaves folded back in the passage, strips of iron nailed across them
    b.sym((s) => {
      openLeaf(b, s * (OW / 2 - 0.05), -2.1, -0.35, 3.45, -s, wood);
      const I = new Bag(), N = new Bag(), f = fr([s * (OW / 2 - 0.11), 0, -1.22], (-s * Math.PI) / 2);
      for (let i = 0; i < 9; i++) {
        I.box(f, -0.85, 0.85, 0.12 + i * 0.38, 0.42 + i * 0.38, -0.02, 0.05);
        for (let j = 0; j < 4; j++) N.pane(f, -0.64 + j * 0.44, 0.23 + i * 0.38, 0.09, 0.09, 0.06);
      }
      I.add(b, P.iron);
      N.add(b, tint(P.steel, 0.02));
    });
    // a flash of old colour on two of the temple blocks
    const K = new Bag(), kf = fr([0, 0, TZ + TR + 0.05]);
    K.pane(kf, TX + 0.4, 1.55, 1.0, 0.42, 0.055);
    K.add(b, P.reliefRed);
    const K2 = new Bag();
    K2.pane(kf, TX + 0.25, 1.62, 0.16, 0.28, 0.07);
    K2.pane(kf, TX + 0.62, 1.62, 0.16, 0.28, 0.07);
    K2.pane(kf, -TX - 0.7, 0.55, 0.7, 0.36, 0.055);
    K2.add(b, P.reliefYellow);

    // ---- inside: stair to the walk, the guards' bench
    flight(b, fr([0, 0, 0]), 13.2, 7.4, WALK, -2.65, -1.25, 18, mix(red, P.mudPlasterNile, 0.45));
    bench(b, 1.6, 0.55, [-3.1, 0, -2.95], P.mudPlasterNile);
    // outside: a caravan coming in, a shelter with goods
    camel(b, [5.4, 0, 8.0], -2.5, { load: true });
    b.group({ at: [-7.4, 0, 7.4] }, () => {
      b.loose(() => {
        for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) b.box(0.1, z > 0 ? 2.1 : 2.4, 0.1, P.palmLog, { at: [x, 0, z], ...NJ });
      });
      b.loose(() => b.beam([0, 2.45, -1.25], [0, 2.1, 1.35], 3.2, 0.1, P.reedMat, NJ));
      b.box(2.2, 0.4, 0.7, P.mudPlasterNile, { at: [0, 0, -0.7], ...NJ });
    });
    sacks(b, [-8.2, 0, 7.8], 5);
    b.sym((s) => flame(b, [s * 2.05, 3.0, GF + 0.32], [s * 1.6, 0.06, 3.6], 3.2, true));
    flame(b, [-2.2, 2.6, GF - GD - 0.3], [-1.9, 0.06, -3.6], 3, true);

    b.sym((s) => {
      b.collider(EDGE - 6.8, 2.7, { at: [s * (EDGE + 6.8) / 2, 0, 0] });
      b.collider(5.4, 7.4, { at: [s * (TX - 0.22), 0, 1] });
    });
    b.collider(5.9, 1.4, { at: [10.3, 0, -1.95] });
  },
};
