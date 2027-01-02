import { P, camel, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, EDGE, NJ, flame, flight, fr, jar, merlons, openLeaf, patches, road, sacks, uTower, wallX, type Pt } from './shared';

/** The town wall: 1.8 m thick, its walk at 4.6 m, its parapet at 5.4 m. */
const WALK = 4.6, TOP = 5.4;
const SEC: Pt[] = [[0.95, 0], [0.85, TOP], [0.4, TOP], [0.4, WALK], [-0.85, WALK], [-0.95, 0]];
const TX = 5.65, TR = 2.15, TZ = 1.2, TB = -1.4, TH = 8.4, LEAN = 0.015;
const GW = 7.2, GH = 7.0, GD = 2.8, OW = 3.7, OH = 5.05; // the gate block and its arch

export const romanGate: BuildingDef = {
  id: 'roman-gate',
  name: 'Arched town gate with two towers',
  style: 'Late Roman',
  date: 'c. 300 to 750',
  summary:
    'For some two thousand years, as far as we know, the town had no wall to speak of but the one round its temple. In the unsettled years around 300, when Koptos had revolted and the army was building forts along the valley, a thin wall and a proper gate went up at the river end of the main street. ' +
    'It is Roman work: one wide round arch of fired brick set in lime mortar, on piers of sandstone taken from older buildings, between two half-round towers. ' +
    'An arch this wide over a street is new here, for Egyptian builders in stone had nearly always used flat lintels. ' +
    'The gate was as much for show and for collecting tolls as for defence. It stood until the town shrank after the Arab conquest and nobody needed the wall.',
  materials: ['Fired brick in lime mortar', 'Mud brick', 'Reused sandstone blocks', 'Timber doors', 'Lime plaster'],
  modelledOn:
    'No single building: nothing of such a gate stands in the towns of this bend. The towers follow the forts of Diocletian’s time, such as the one round Luxor temple. That Egyptian towns had named gates and paid watchmen is known mostly from writing: Hermopolis, in Middle Egypt, had a Sun Gate and a Moon Gate at the ends of its main street, and a papyrus from Oxyrhynchus of the years after 295 lists guards street by street.',
  influences: ['diocletian-fort'],
  lookFor: [
    { label: 'Round arch in fired brick', note: 'Two rings of thin red brick set on edge. Each brick presses on the next, so short pieces can cross a gap no stone lintel could.', at: [0, 5.45, 1.75] },
    { label: 'Reused blocks', note: 'The piers are sandstone from an older building. The flat patch of old paint shows that one of them once faced the other way.', at: [-2.45, 1.5, 1.75] },
    { label: 'Plain pilaster', note: 'A flat strip like a pillar, with a simple cap: all that is left here of the Greek and Roman columns.', at: [3.1, 3.7, 1.8] },
    { label: 'Brick bands', note: 'The towers are cheap mud brick inside. Courses of fired brick run through them to tie the wall and to keep damp from rising.', at: [-TX, 3.0, 3.4] },
    { label: 'Customs table', note: 'Goods paid a toll at the gate. The collector had a table, a balance and a scribe.', at: [-4.6, 1.0, 6.2] },
  ],
  build(b) {
    const mud = b.pick([P.mudBrickEgypt, mix(P.mudBrickEgypt, P.mudBrickPale, 0.4)]);
    const red = P.romanBrickEgypt, stone = P.silsilaSandstone, cream = tint(stone, 0.05), wood = tint(P.palmLog, -0.05);
    road(b, 1.8, -12, 12, mix(P.silsilaSandstoneDark, P.desertSand, 0.5));

    b.sym((s) => {
      const T = new Bag();
      wallX(b, T, s * 3.4, s * (EDGE - 0.02), SEC, 0.06, 2);
      T.add(b, mud);
      const a = s > 0 ? TX + TR : -EDGE, c = s > 0 ? EDGE : -TX - TR;
      // two bands of fired brick through the wall
      for (const y of [1.2, 3.1]) b.box(c - a, 0.42, 1.94, red, { at: [(a + c) / 2, y, 0], ...NJ });
      const skip = (_: number, y: number) => (y > 0.85 && y < 1.7) || (y > 2.75 && y < 3.6);
      patches(b, fr([0, 0, 0]), a, c, 0.05, 4.5, 26, mud, { w: 0.8, h: 0.27, out: (y) => 0.95 - 0.0185 * y, skip });
      patches(b, fr([0, 0, 0], Math.PI), -c, -a, 0.05, 4.2, 22, mud, { w: 0.8, h: 0.27, out: (y) => 0.95 - 0.02 * y, skip });
      const M = new Bag();
      merlons(M, fr([0, 0, 0.62]), a, c, TOP - 0.02, 0.6, 1.25, 'round', 0.22);
      M.add(b, tint(mud, 0.03));

      // the tower: mud brick with fired-brick bands and foot
      const U = new Bag(), R = new Bag();
      for (const [y0, y1, k] of [[0, 0.9, 1], [0.9, 2.7, 0], [2.7, 3.2, 1], [3.2, 5.0, 0], [5.0, 5.5, 1], [5.5, TH, 0]]) uTower(k ? R : U, s * TX, TZ, TB, TR, y0, y1, LEAN, 10, y1 === TH, k ? 0.04 : 0);
      U.add(b, mix(mud, P.mudPlasterNile, 0.35));
      R.add(b, red);
      const K = new Bag();
      uTower(K, s * TX, TZ, TB, TR, TH - 0.02, TH + 0.2, LEAN, 10, true, 0.14);
      K.add(b, cream);
      // a flat roof behind a parapet of brick
      const N = new Bag();
      const q = TR - 0.16;
      for (let i = 0; i < 8; i++) {
        const an = -Math.PI / 2 + (Math.PI * (i + 0.5)) / 8;
        N.box(fr([s * TX + Math.sin(an) * q, 0, TZ + Math.cos(an) * q], an), -0.42, 0.42, TH + 0.2, TH + 0.95, -0.14, 0.14);
      }
      for (const k of [1, -1]) N.box(fr([s * TX + k * q, 0, (TZ + TB) / 2], (k * Math.PI) / 2), -1.3, 1.3, TH + 0.2, TH + 0.95, -0.14, 0.14);
      N.box(fr([s * TX, 0, TB + 0.14], Math.PI), -q, q, TH + 0.2, TH + 0.95, -0.14, 0.14);
      N.add(b, tint(red, 0.03));
      // round-headed windows in the upper room, slits below
      for (const an of [-0.85, 0, 0.85]) {
        const r1 = TR - LEAN * 6, x = s * TX + Math.sin(an) * r1, z = TZ + Math.cos(an) * r1;
        b.panel(0.95, 1.5, red, { at: [x, 5.9, z], facing: an, shape: 'round', depth: 0.05, ...NJ });
        b.panel(0.6, 1.25, P.windowDark, { at: [x, 5.95, z], facing: an, shape: 'round', depth: 0.09, ...(an ? { glow: false } : {}) });
      }
      for (const an of [-0.7, 0.7]) b.box(0.15, 0.9, 0.12, tint(P.nileMud, -0.25), { at: [s * TX + Math.sin(an) * (TR - 0.03), 3.6, TZ + Math.cos(an) * (TR - 0.03)], rotY: an, ...NJ });
      b.panel(0.95, 2.0, wood, { at: [s * TX, 0, TB], facing: '-z', depth: 0.06 });
      b.panel(1.25, 0.25, cream, { at: [s * TX, 2.0, TB], facing: '-z', depth: 0.12 });
      b.panel(0.6, 1.0, P.windowDark, { at: [s * TX, 6.1, TB + 0.02], facing: '-z', shape: 'round', depth: 0.06 });
      openLeaf(b, s * (OW / 2 - 0.05), -GD / 2 - 1.75, -GD / 2 + 0.05, 3.3, -s, wood);
    });

    // ---- the gate itself: a deep block of brick with one arch through it
    const plaster = mix(red, P.mudPlasterNile, 0.25);
    b.archway(GW, GH, plaster, { t: GD, shape: 'round', open: OW, openH: OH, ...NJ });
    for (const s of [1, -1]) {
      const z = (s * GD) / 2;
      // piers of squared sandstone up to the spring of the arch
      b.sym((k) => {
        const J = new Bag(), A = new Bag(), f = fr([0, 0, z], s > 0 ? 0 : Math.PI);
        for (let i = 0; i < 6; i++) (i % 2 ? A : J).box(f, Math.min(k * (OW / 2), k * (OW / 2 + 0.85 + (i % 2) * 0.25)), Math.max(k * (OW / 2), k * (OW / 2 + 0.85 + (i % 2) * 0.25)), i * 0.52, i * 0.52 + 0.51, -0.3, 0.1);
        J.add(b, stone);
        A.add(b, tint(stone, -0.05));
        // the pilaster at the edge of the block, its foot and cap
        b.box(0.62, 6.1, 0.24, cream, { at: [k * 3.15, 0, z + s * 0.12], ...NJ });
        b.box(0.8, 0.35, 0.36, stone, { at: [k * 3.15, 0, z + s * 0.15], ...NJ });
        b.box(0.84, 0.3, 0.38, stone, { at: [k * 3.15, 5.85, z + s * 0.15], ...NJ });
        b.box(1.0, 0.2, 0.3, cream, { at: [k * (OW / 2 + 0.4), 3.1, z + s * 0.12], ...NJ });
      });
      // the arch: two rings of brick on edge, alternate groups a shade apart
      const V = new Bag(), W = new Bag(), f = fr([0, OH - OW / 2, z], s > 0 ? 0 : Math.PI), n = 18;
      for (let i = 0; i < n; i++) {
        const p = (k: number, r: number): [number, number, number] => f(Math.cos((k / n) * Math.PI) * r, Math.sin((k / n) * Math.PI) * r, 0.07);
        for (const [r0, r1, o] of [[OW / 2, OW / 2 + 0.36, 0], [OW / 2 + 0.4, OW / 2 + 0.76, 1]]) ((i + o) % 2 ? V : W).quad(p(i, r0), p(i, r1), p(i + 1, r1), p(i + 1, r0));
      }
      V.add(b, tint(red, 0.05));
      W.add(b, tint(red, -0.06));
      // cornice
      b.box(GW + 0.1, 0.3, 0.45, cream, { at: [0, 6.2, z + s * 0.12], ...NJ });
      b.box(GW + 0.2, 0.18, 0.65, stone, { at: [0, 6.5, z + s * 0.16], ...NJ });
    }
    b.box(GW, 0.8, 0.35, plaster, { at: [0, GH, GD / 2 - 0.18], ...NJ });
    b.box(GW, 0.8, 0.35, plaster, { at: [0, GH, -GD / 2 + 0.18], ...NJ });
    // traces of paint on a reused block
    const old = new Bag(), of = fr([0, 0, GD / 2]);
    old.pane(of, -2.45, 1.62, 0.55, 0.28, 0.12);
    old.add(b, P.egyptianBlue);
    const old2 = new Bag();
    old2.pane(of, -2.3, 1.08, 0.7, 0.2, 0.12);
    old2.add(b, P.reliefRed);

    // the stair to the walk, inside
    flight(b, fr([0, 0, 0]), 13.4, 8.6, WALK, -2.2, -0.9, 15, tint(mud, 0.02));

    // ---- the customs table under an awning, with a balance, and what is waiting to be weighed
    b.group({ at: [-4.6, 0, 6.2] }, () => {
      b.loose(() => {
        b.box(1.9, 0.08, 0.85, wood, { at: [0, 0.8, 0], ...NJ });
        for (const x of [-0.85, 0.85]) b.box(0.1, 0.8, 0.7, wood, { at: [x, 0, 0], ...NJ });
        b.box(0.5, 0.05, 0.35, P.linenSail, { at: [-0.5, 0.88, 0.05], ...NJ });
        b.box(1.4, 0.42, 0.4, tint(wood, 0.05), { at: [0, 0, -0.95], ...NJ });
        b.box(0.06, 0.75, 0.06, P.bronze, { at: [0.55, 0.88, 0], ...NJ });
        b.box(0.8, 0.05, 0.05, P.bronze, { at: [0.55, 1.6, 0], ...NJ });
        b.sym((s) => {
          b.box(0.02, 0.4, 0.02, P.bronze, { at: [0.55 + s * 0.37, 1.2, 0], ...NJ });
          b.cyl(0.15, 0.04, P.bronze, { at: [0.55 + s * 0.37, 1.17, 0], segs: 7, ...NJ });
        });
        for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.1]) b.box(0.09, z > 0 ? 2.3 : 2.7, 0.09, wood, { at: [x, 0, z], ...NJ });
        b.beam([0, 2.74, -1.7], [0, 2.28, 1.4], 3.3, 0.05, P.linenSail, NJ);
      });
    });
    sacks(b, [-7.6, 0, 5.8], 5);
    for (let i = 0; i < 3; i++) jar(b, [-2.7, 0, 5.4 + i * 0.6], 1.15, P.terracotta);
    camel(b, [5.6, 0, 6.2], -1.2, { kneeling: true, load: true });
    donkey(b, [8.6, 0, 7.4], 2.6, { panniers: true });

    b.sym((s) => flame(b, [s * 2.45, 3.05, GD / 2 + 0.3], [s * 2.2, 0.06, 2.6], 3, true));
    flame(b, [-3.6, 1.0, 6.3], [-4.2, 0.05, 6.8], 2.6);
    flame(b, [2.45, 3.05, -GD / 2 - 0.3], [2.1, 0.06, -2.6], 3, true);

    b.sym((s) => {
      b.collider(EDGE - 1.85, 2, { at: [s * (EDGE + 1.85) / 2, 0, 0] });
      b.collider(4.4, 4.6, { at: [s * TX, 0, 1] });
    });
    b.collider(4.8, 1.3, { at: [11, 0, -1.55] });
    b.collider(2.2, 1.6, { at: [-4.6, 0, 6] });
  },
};
