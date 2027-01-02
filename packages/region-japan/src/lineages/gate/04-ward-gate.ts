import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { NJ, bell, boardRoof, buckets, ground, jizo, ladder, stakes } from './shared';

/** The street gates were done away with within a few years of the Restoration. */
const OPENED = 1870;
const ROAD = 2.5; // half the street
const WOOD = tint(P.hinokiAged, -0.14);

/** The gate across the street: two posts, a tie beam under a strip of roof, lattice leaves, a wicket. */
function kido(b: Builder) {
  const px = 2.75;
  const o = NJ;
  b.sym((s) => {
    b.box(0.34, 3.5, 0.34, WOOD, { at: [s * px, 0, 0], ...o });
    b.box(0.2, 2.2, 0.2, WOOD, { at: [s * px, 0, -1.2], ...o });
    b.beam([s * px, 1.0, -1.2], [s * px, 2.6, 0], 0.12, 0.14, WOOD, o);
    b.box(0.5, 0.3, 0.5, P.ishigaki, { at: [s * px, 0, 0], ...o });
    // the leaves: an open lattice of square bars, so the watch can see through; folded back by day
    const leaf: { p0: Vec3; p1: Vec3; r: number; blunt: boolean }[] = [];
    const x = s * (px - 0.3);
    for (let i = 0; i <= 8; i++) leaf.push({ p0: [x, 0.12, -0.2 - i * 0.29], p1: [x, 2.5, -0.2 - i * 0.29], r: i % 8 ? 0.035 : 0.07, blunt: true });
    for (const y of [0.18, 0.95, 1.7, 2.44]) leaf.push({ p0: [x, y, -0.2], p1: [x, y, -2.55], r: 0.05, blunt: true });
    stakes(b, leaf, WOOD);
    // the side of the gate beyond the post: a short lattice fence; on the right it holds the wicket
    const w: typeof leaf = [];
    for (let i = 1; i < 6; i++) w.push({ p0: [s * (px + i * 0.24), 0.1, 0], p1: [s * (px + i * 0.24), 2.4, 0], r: 0.04, blunt: true });
    for (const y of [0.15, 1.25, 2.4]) w.push({ p0: [s * px, y, 0], p1: [s * (px + 1.45), y, 0], r: 0.055, blunt: true });
    stakes(b, w, WOOD);
    b.box(0.22, 2.7, 0.22, WOOD, { at: [s * (px + 1.5), 0, 0], ...o });
  });
  b.box(0.85, 1.35, 0.1, P.sugiBoard, { at: [px + 0.72, 0.1, 0.02], ...o });
  b.box(6.5, 0.3, 0.26, WOOD, { at: [0, 3.05, 0], ...o });
  b.gable(6.6, 0.8, 0.32, P.kokera, { at: [0, 3.5, 0], overhang: 0.25, thick: 0.08, wall: WOOD, ...o });
  // the ward's lantern, hung from the beam to one side
  b.loose(() => { b.cyl(0.17, 0.48, P.windowLit, { at: [1.9, 2.45, 0.25], segs: 8, ...o }); });
  b.loose(() => { for (const y of [2.42, 2.93]) b.cyl(0.13, 0.05, P.black, { at: [1.9, y, 0.25], segs: 8, ...o }); });
  b.light([1.9, 0, 0.4], 2.6, 0xffb060);
  b.sym((s) => b.collider(0.5, 2.8, { at: [s * px, 0, -1.2] }));
  b.sym((s) => b.collider(1.5, 0.3, { at: [s * (px + 0.8), 0, 0] }));
}

export const wardGate: BuildingDef = {
  id: 'ward-gate',
  name: 'Street gate and guard’s hut',
  style: 'Late Edo townscape',
  date: 'c. 1720 to 1868',
  summary:
    'In many towns of the Edo period each street was a ward (cho), run by its own householders, and could be shut off from the next by a wooden gate (kido) across the way. ' +
    'A guard living in a hut beside it closed the gate at about ten at night and afterwards let people through the wicket, striking wooden clappers to warn the next gate. ' +
    'The greater danger was fire. On the other side stand the ward’s watch-house, with a ladder and a bell on its roof, and its fire gear: tubs of water, buckets, hooks to pull burning houses down and wet mats to beat out sparks. ' +
    'Such gates are recorded best in Edo, Kyoto and Osaka; this one supposes that a castle town of Omi had them in the same form.',
  materials: ['cedar and pine posts', 'thin board roofs held by stones', 'earth and lime plaster', 'pantiles', 'bronze bell'],
  influences: ['castle-town'],
  modelledOn:
    'Descriptions and pictures of the street gates, guard’s huts and ward watch-houses of Edo and Kyoto. No street gate of the period stands in Omi, and the plan and sizes here are typical, not taken from one place. The ward Jizo, with its festival for children in August, is still seen in the streets of Kyoto and Omi.',
  revisions: [{ year: OPENED, note: 'About 1870 the gates across the streets were taken away with the other barriers of the old order. The watch-house, its bell and the fire gear stay in use.' }],
  lookFor: [
    { label: 'Street gate (kido)', note: 'Two posts and a pair of lattice leaves, folded back by day and barred from about ten at night; there was a low wicket for doctors, midwives and anyone else with a reason.', at: [-2.75, 3.0, 0.3] },
    { label: 'Guard’s hut', note: 'In Edo the guard eked out a small wage by selling straw sandals, paper, candles, sweets and, in winter, roast sweet potatoes.', at: [-5.2, 1.5, 3.2] },
    { label: 'Fire ladder and bell', note: 'A lookout on a ladder strikes the bell: slow strokes for a fire far away, quick ones for a fire close by.', at: [7.2, 7.4, 0.6] },
    { label: 'Hooks and buckets', note: 'With little water to throw, firemen pulled down houses in the path of the fire with long hooks.', at: [6.0, 1.9, 7.8] },
    { label: 'Ward Jizo', note: 'A small shrine to the protector of children, kept by the households of the street.', at: [-5.0, 1.3, -5.2] },
  ],
  build(b) {
    const road = mix(P.earth, P.gravel, 0.35);
    ground(b, -ROAD, ROAD, -9, 9, road, 0.03);
    b.sym((s) => ground(b, s > 0 ? 3.55 : -8.9, s > 0 ? 8.9 : -3.55, -8.7, 8.7, mix(P.earth, P.turf, 0.3), 0.025));
    // stone gutters along the street, with slabs over them at the doors
    b.sym((s) => {
      for (const x of [3.0, 3.42]) b.box(0.14, 0.12, 5.6, P.ishigaki, { at: [s * x, 0, 5.4], ...NJ });
      for (const x of [3.0, 3.42]) b.box(0.14, 0.12, 5.2, P.ishigaki, { at: [s * x, 0, -5.8], ...NJ });
      b.box(0.3, 0.05, 18, P.soil, { at: [s * 3.21, 0, 0], ...NJ });
      b.box(0.62, 0.1, 1.5, P.ishigaki, { at: [s * 3.2, 0.06, s > 0 ? 3.4 : 2.6], ...NJ });
    });

    // ---- left: the guard's hut, its shutter let down as a counter
    b.group({ at: [-5.4, 0, 2.6], rotY: Math.PI / 2 }, () => {
      const w = 3.8, d = 2.8, h = 2.15;
      b.box(w, h, 0.1, P.tsuchikabe, { at: [0, 0.1, -d / 2] });
      b.sym((s) => b.box(0.1, h, d, P.tsuchikabe, { at: [(s * w) / 2, 0.1, 0] }));
      b.sym((s) => b.box(0.14, 0.9, d + 0.04, P.sugiBoard, { at: [(s * w) / 2, 0.1, 0] }));
      b.box(w, 0.9, 0.14, P.sugiBoard, { at: [0, 0.1, -d / 2] });
      b.box(w - 0.1, 0.45, d - 0.5, P.sugiBoard, { at: [0, 0.1, -0.2] });
      b.box(w - 0.1, 1.7, 0.04, P.black, { at: [0, 0.5, -0.2], ...NJ });
      for (const x of [-1.85, 0.55, 1.85]) b.box(0.13, h, 0.13, WOOD, { at: [x, 0.1, d / 2] });
      b.box(w + 0.1, 0.16, 0.16, WOOD, { at: [0, h - 0.05, d / 2] });
      b.lattice(1.15, 1.55, WOOD, { at: [1.2, 0.45, d / 2 - 0.04], facing: '+z', preset: 'shoji' });
      // the counter: sandals hung in bunches, sweet potatoes on a tray, a clay stove
      b.box(2.2, 0.08, 0.75, P.hinokiAged, { at: [-0.65, 0.72, d / 2 + 0.2] });
      for (const x of [-1.5, 0.2]) b.box(0.08, 0.72, 0.08, WOOD, { at: [x, 0, d / 2 + 0.5] });
      b.loose(() => { for (let i = 0; i < 5; i++) b.box(0.2, 0.42, 0.12, P.rushMat, { at: [-1.5 + i * 0.4, 1.6, d / 2 + 0.05], ...NJ }); });
      b.loose(() => { for (let i = 0; i < 6; i++) b.blob(0.09, P.doorRed, { at: [-1.4 + (i % 3) * 0.2, 0.86, d / 2 + 0.1 + (i > 2 ? 0.2 : 0)], stretch: [1.5, 0.8, 0.8], detail: 0 }); });
      b.lathe([[0.3, 0], [0.34, 0.45], [0.26, 0.5]], P.terracotta, { at: [1.55, 0, d / 2 + 0.55], segs: 8 });
      boardRoof(b, w, d, 0.75, [0, h + 0.1, 0], { overhang: 0.5 });
      b.cyl(0.13, 0.4, P.windowLit, { at: [0.75, 1.6, d / 2 + 0.3], segs: 7 });
      b.light([0.4, 0, d / 2 + 0.9], 2.2, 0xffb060);
    });
    b.collider(2.8, 3.8, { at: [-5.4, 0, 2.6] });

    // ---- right: the ward's watch-house, plastered and tiled, with the ladder and bell on its roof
    b.group({ at: [6.4, 0, -0.2], rotY: -Math.PI / 2 }, () => {
      const w = 5.0, d = 4.0, h = 2.7;
      b.box(w, h, d, P.shikkuiAged);
      b.box(w + 0.1, 0.95, d + 0.1, P.sugiBoard);
      for (const x of [-2.42, -0.7, 0.9, 2.42]) b.box(0.16, h, 0.12, WOOD, { at: [x, 0, d / 2 + 0.03] });
      b.box(w, 0.18, 0.14, WOOD, { at: [0, 2.1, d / 2 + 0.03] });
      b.sym((s) => b.lattice(0.76, 1.8, WOOD, { at: [0.1 + s * 0.38, 0.3, d / 2 + 0.02 + (s > 0 ? 0.04 : 0)], facing: '+z', preset: 'shoji', lower: 0.3 }));
      b.lattice(1.4, 1.1, WOOD, { at: [1.65, 0.95, d / 2 + 0.05], facing: '+z', preset: 'koshi' });
      b.lattice(1.5, 1.1, WOOD, { at: [-1.55, 0.95, d / 2 + 0.05], facing: '+z', preset: 'koshi' });
      b.box(1.7, 0.28, 0.6, P.ishigaki, { at: [0.1, 0, d / 2 + 0.35] });
      b.lattice(1.0, 0.7, WOOD, { at: [0.6, 1.3, -d / 2], facing: '-z', pattern: 'bars', cells: [5, 1], backing: P.windowDark });
      b.curvedRoof(w, d, 1.25, P.ibushiTile, { at: [0, h, 0], form: 'xuanshan', ridge: 'x', mukuri: 0.06, overhang: 0.6, verge: 0.35, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, wall: P.shikkuiAged });
      // the lookout: a frame of posts standing up through the roof, a ladder and the bell
      const top = 7.7;
      b.sym((s) => b.beam([0.8 + s * 0.62, 1.6, -0.35], [0.8 + s * 0.5, top, -0.35], 0.17, 0.17, WOOD));
      b.loose(() => { ladder(b, [0.8, 2.9, 0.6], [0.8, top - 0.7, -0.2], 0.62, WOOD, 0.4); });
      b.box(1.5, 0.08, 0.9, P.sugiBoard, { at: [0.8, 5.9, -0.8] });
      b.box(1.5, 0.12, 0.14, WOOD, { at: [0.8, top - 0.1, -0.35] });
      b.gable(1.5, 1.0, 0.36, P.kokera, { at: [0.8, top, -0.35], overhang: 0.2, thick: 0.07 });
      bell(b, [0.8, top - 0.1, -0.35], 0.2);
    });
    b.collider(4.0, 5.0, { at: [6.4, 0, -0.2] });

    // ---- the fire gear along the watch-house wall: hooks and ladders in a rack, buckets, straw mats, a standard
    b.group({ at: [6.2, 0, 5.4], rotY: -Math.PI / 2 }, () => {
      b.sym((s) => {
        b.box(0.14, 2.3, 0.14, WOOD, { at: [s * 1.7, 0, -0.5] });
        for (const y of [0.9, 1.7]) b.box(0.1, 0.1, 0.9, WOOD, { at: [s * 1.7, y, -0.15] });
      });
      b.shed(4.2, 1.5, 0.35, P.kokera, { at: [0, 2.3, -0.1], high: '-z' });
      b.loose(() => {
        const poles: { p0: Vec3; p1: Vec3; r: number; blunt: boolean }[] = [];
        for (let i = 0; i < 4; i++) poles.push({ p0: [-2.4, 1.04 + (i % 2) * 0.8, -0.3 + i * 0.16], p1: [2.5, 1.04 + (i % 2) * 0.8, -0.3 + i * 0.16], r: 0.04, blunt: true });
        stakes(b, poles, P.hinokiAged);
        for (let i = 0; i < 4; i++) b.extrude([[0, -0.03], [0.34, -0.03], [0.42, -0.3], [0.32, -0.3], [0.26, -0.08], [0, 0.06]], 0.04, P.iron, { at: [2.5, 1.04 + (i % 2) * 0.8, -0.3 + i * 0.16], ...NJ });
        // rolled straw mats
        for (let i = 0; i < 4; i++) b.log(0.15, 1.3, P.rushMat, { at: [-0.8 + (i % 2) * 1.4, 0.02 + Math.floor(i / 2) * 0.28, -0.35 + Math.floor(i / 2) * 0.06], segs: 7 });
        // the ward's standard (matoi), a pole with strips of paper and leather
        b.cyl(0.045, 2.9, P.lacquerBlack, { at: [-2.5, 0, 0.75], segs: 5 });
        b.sphere(0.24, P.shikkui, { at: [-2.5, 3.05, 0.75], segs: 7 });
        b.cyl(0.38, 0.55, P.shikkui, { at: [-2.5, 2.15, 0.75], rTop: 0.18, segs: 10 });
      });
    });
    buckets(b, [4.5, 0, 3.2], -Math.PI / 2, tint(P.sugiBoard, -0.08), P.sugiBoard);
    buckets(b, [-4.6, 0, -2.0], Math.PI / 2, tint(P.sugiBoard, -0.08), P.sugiBoard);
    b.collider(1.6, 4.4, { at: [6.2, 0, 5.4] });

    // ---- behind the hut: the ward's Jizo, a well, a plank fence closing the ground at each side
    b.group({ at: [-5.4, 0, -5.4], rotY: Math.PI / 2 }, () => {
      b.box(1.9, 0.4, 1.5, P.ishigaki);
      b.box(1.5, 1.5, 0.07, P.sugiBoard, { at: [0, 0.4, -0.55] });
      b.sym((s) => b.box(0.08, 1.5, 1.1, P.sugiBoard, { at: [s * 0.72, 0.4, 0] }));
      b.box(1.5, 0.35, 0.05, P.doorRed, { at: [0, 1.55, 0.5], ...NJ });
      boardRoof(b, 1.5, 1.2, 0.5, [0, 1.9, 0], { overhang: 0.25, stones: false });
      jizo(b, [-0.25, 0.4, 0], 0.9);
      jizo(b, [0.35, 0.4, 0.05], 0.65);
      b.box(0.2, 0.28, 0.2, P.windowLit, { at: [0.95, 1.4, 0.7] });
    });
    b.collider(1.6, 2, { at: [-5.4, 0, -5.4] });
    b.group({ at: [6.0, 0, -5.6] }, () => {
      b.box(1.4, 0.7, 1.4, P.ishigaki);
      b.box(1.0, 0.03, 1.0, P.black, { at: [0, 0.7, 0], ...NJ });
      b.sym((s) => b.box(0.13, 2.5, 0.13, WOOD, { at: [s * 0.8, 0, 0] }));
      b.box(1.8, 0.12, 0.12, WOOD, { at: [0, 2.3, 0] });
      boardRoof(b, 1.7, 1.6, 0.5, [0, 2.5, 0], { overhang: 0.25, stones: false });
      b.cyl(0.16, 0.25, P.sugiBoard, { at: [0.35, 0.72, 0.4], segs: 7 });
    });
    b.collider(1.8, 1.6, { at: [6.0, 0, -5.6] });
    b.sym((s) => {
      b.box(0.08, 1.8, 17.6, tint(P.sugiBoard, -0.04), { at: [s * 9.0, 0, 0] });
      for (let i = 0; i < 9; i++) b.box(0.14, 1.95, 0.14, WOOD, { at: [s * 9.0, 0, -8.7 + i * 2.175] });
      b.box(0.3, 0.07, 17.8, P.kokera, { at: [s * 9.0, 1.86, 0] });
      for (const z of [8.8, -8.8]) {
        b.box(4.6, 1.8, 0.08, tint(P.sugiBoard, -0.02), { at: [s * 6.7, 0, z] });
        b.box(4.7, 0.07, 0.3, P.kokera, { at: [s * 6.7, 1.83, z] });
        b.collider(4.6, 0.2, { at: [s * 6.7, 0, z] });
      }
      b.collider(0.2, 17.6, { at: [s * 9.0, 0, 0] });
    });
    b.tree(4.6, { at: [-7.6, 0, -7.2], kind: 'round', color: P.leafDark });
    b.tree(1.3, { at: [-7.7, 0, 5.9], kind: 'bush' });
    b.tree(1.2, { at: [8.1, 0, -7.6], kind: 'bush' });

    // last, because it goes about 1870
    if (!b.since(OPENED)) kido(b);
  },
};
