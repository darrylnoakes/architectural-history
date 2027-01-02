import { P, car, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { Bag, HONDEN_AT, Q, gallery, gravel, lantern, plainRoof, posts, renewedPrecinct } from './shared';
import { footings } from './05-momoyama-shrine';

const FZ = -4.6;
const stone = tint(P.granite, 0.08);

/** A guardian dog (komainu) seated on a tall plinth, facing the path; `open` is the one with its mouth open. */
function komainu(b: Builder, at: Vec3, s: 1 | -1, open: boolean): void {
  return b.lasting(() => {
    b.group({ at, rotY: -s * 1.1 }, () => {
      b.box(1.3, 0.35, 1.5, stone, Q);
      b.box(0.95, 1.0, 1.15, stone, { at: [0, 0.35, 0], ...Q });
      b.box(1.15, 0.15, 1.35, stone, { at: [0, 1.35, 0], ...Q });
      const c = tint(P.ishigaki, 0.04);
      b.beam([0, 1.75, -0.32], [0, 2.3, 0.12], 0.42, 0.42, c, Q);
      b.blob(0.32, c, { at: [0, 1.75, -0.3], detail: 0, stretch: [1, 0.8, 1], ...Q });
      b.sym((q) => b.beam([q * 0.14, 1.5, 0.32], [q * 0.13, 2.15, 0.16], 0.13, 0.14, c, Q));
      b.blob(0.34, tint(c, -0.03), { at: [0, 2.42, 0.12], detail: 0, ...Q }); // the mane
      b.box(0.34, 0.3, 0.34, c, { at: [0, 2.32, 0.3], ...Q });
      b.box(0.26, 0.1, 0.24, c, { at: [0, 2.42, 0.5], ...Q });
      b.box(0.24, 0.07, 0.2, c, { at: [0, open ? 2.27 : 2.34, 0.48], ...Q });
      b.cone(0.16, 0.6, c, { at: [0, 1.75, -0.55], segs: 5, ...Q });
    });
  });
}

/** The bronze horse, given to the god in place of a living one. */
function bronzeHorse(b: Builder, at: Vec3, rotY: number): void {
  return b.lasting(() => {
    const c = mix(P.bronze, P.copperGreen, 0.22);
    b.group({ at, rotY }, () => {
      b.log(0.34, 1.5, c, { at: [0, 0.92, 0], axis: 'z', segs: 7, ...Q });
      for (const [x, z] of [[-0.2, 0.6], [0.2, 0.62], [-0.2, -0.62], [0.2, -0.6]] as const) b.beam([x, 0, z], [x, 1.1, z * 0.95], 0.13, 0.15, c, Q);
      b.beam([0, 1.35, 0.6], [0, 2.05, 1.05], 0.24, 0.42, c, Q);
      b.beam([0, 2.1, 0.95], [0, 1.78, 1.45], 0.2, 0.26, c, Q);
      b.sym((s) => b.cone(0.05, 0.18, c, { at: [s * 0.08, 2.18, 0.98], segs: 4, ...Q }));
      b.beam([0, 1.5, -0.75], [0, 0.75, -1.05], 0.12, 0.16, tint(c, -0.05), Q);
      b.box(0.76, 0.06, 0.6, P.gold, { at: [0, 1.58, -0.05], ...Q });
    });
  });
}

export const stateShrine: BuildingDef = {
  id: 'state-shrine',
  name: 'Shrine under the state',
  style: 'Meiji to Taisho on a Momoyama shrine',
  date: 'c. 1915',
  summary:
    'The same shrine three centuries on. From 1871 shrines were public institutions with ranks fixed by the government. The state came to hold that their rites were not religion but public ceremony, in which every subject could be expected to take part, and villages and schools went to them on national days. ' +
    'The Buddhist buildings are gone, and rich townspeople have filled the approach with granite: a tall stone torii, pairs of lanterns, guardian dogs. The worship hall has been rebuilt larger, under tile, because the congregation is now the whole town. ' +
    'The main hall is still the one of 1602, but not its bark: that has to be stripped and laid afresh every thirty or forty years.',
  materials: ['granite', 'grey clay tile', 'window glass', 'lacquered and painted cypress and bark (main hall)', 'bronze'],
  modelledOn: 'Generic: the additions are those found at town shrines all over Omi. The main hall, gate and dance stage are those of the stage before.',
  lookFor: [
    { label: 'Stone torii', note: 'Granite in place of vermilion timber. Gifts like this usually carry the givers’ names and the date on the back of the posts.', at: [2.7, 5.2, 26.5] },
    { label: 'Guardian dogs (komainu)', note: 'A pair, one with its mouth open and one shut, usually explained as the first and last sounds of the Sanskrit letters, a and un: a Buddhist idea that stayed after 1868.', at: [4.3, 2.5, 22.2] },
    { label: 'Rank post', note: 'The shrine’s name with its rank above it, cut in stone. At many shrines the rank was hidden after 1945.', at: [5.4, 2.6, 28.5] },
    { label: 'Enlarged worship hall (haiden)', note: 'Wide enough for a town’s ceremonies, with a tiled roof that needs far less upkeep than bark.', at: [5.6, 5.2, FZ + 3.6] },
    { label: 'Main hall of 1602', note: 'Behind everything, unchanged: the small hall with the flowing roof is still held to be the dwelling of the god.', at: [HONDEN_AT[0] + 2.2, 6.9, HONDEN_AT[2] + 1.4] },
  ],
  revisions: [
    { year: 1942, note: 'The bronze horse went to the metal collection for the war, as did temple bells and railings. Only its plinth is left in the stable.' },
    { year: 1946, note: 'The occupation’s order of 15 December 1945 ended all state support and control of shrines, and the ranks were abolished early in 1946. The rank cut in the stone post was filled with cement, as at many shrines. The parishioners now pay for everything themselves.' },
    { year: 1975, note: 'A fireproof treasure house in concrete and a tall steel-doored store for the festival float stand where the Buddhist hall and pagoda were. Drivers bring new cars to be blessed on the gravel.' },
  ],
  build(b) {
    renewedPrecinct(b);
    gravel(b, 0, 26, 7, 7.6, mix(P.gravel, P.rakedGravel, 0.4), 0.05);
    gravel(b, 10.4, 6.6, 8.4, 10.5, mix(P.rakedGravel, P.gravel, 0.6), 0.045);

    // ---- granite: torii, dogs, more lanterns, the rank post
    b.torii(5.0, 6.4, stone, { at: [0, 0, 26.5], r: 0.33, base: tint(stone, -0.05), tablet: P.bronze });
    b.sym((s) => {
      komainu(b, [s * 4.6, 0, 22.0], s, s > 0);
      lantern(b, s * 5.2, 24.4, 2.9, true, stone);
      lantern(b, s * 4.7, 14.1, 2.5, true, stone);
      lantern(b, s * 7.0, 1.2, 2.5, false, stone);
    });
    b.box(1.3, 0.4, 1.1, stone, { at: [5.4, 0, 28.3], ...Q });
    b.box(0.5, 3.1, 0.42, stone, { at: [5.4, 0.4, 28.3], ...Q });
    b.panel(0.16, 1.35, P.cladGrey, { at: [5.4, 0.8, 28.51], facing: '+z', depth: 0.015, ...Q });

    // ---- the enlarged worship hall: five bays under a big tiled roof, glazed lattice doors, a deep porch
    b.group({ at: [0, 0, FZ] }, () => {
      const W = 12.4, D = 5.6, fl = 0.9, h = 3.1, y0 = 0.3 + fl;
      const wood = P.keyaki;
      const xs = [-6.2, -3.9, -1.5, 1.5, 3.9, 6.2], zs = [-2.8, 0, 2.8];
      b.box(W + 1.8, 0.3, D + 1.8, stone, Q);
      b.box(W, fl, D, tint(wood, -0.08), { at: [0, 0.3, 0], ...Q });
      posts(b, [...xs.flatMap((x) => [[x, -2.8], [x, 2.8]] as [number, number][]), [-6.2, 0], [6.2, 0]], 0.16, 0.3, y0 + h, wood);
      gallery(b, W, D, 0.85, 0.3 + fl - 0.06, wood, undefined, 3.6, 0.3, [0, 0, FZ]);
      const T = new Bag();
      for (const y of [y0 + h - 0.26, y0 + 2.05]) {
        for (const z of [-2.8, 2.8]) T.box(0, y, z, W + 0.4, 0.24, 0.22);
        for (const x of [-6.2, 6.2]) T.box(x, y, 0, 0.22, 0.24, D + 0.4);
      }
      T.put(b, wood);
      for (const z of zs) if (z) b.box(W, h - 2.25, 0.07, P.shikkui, { at: [0, y0 + 2.25, z], ...Q });
      b.box(W, 2.05, 0.07, P.sugiBoard, { at: [0, y0, -2.8], ...Q });
      b.sym((s) => {
        b.box(0.07, h - 2.25, D, P.shikkui, { at: [s * 6.2, y0 + 2.25, 0], ...Q });
        b.box(0.07, 2.05, D, P.sugiBoard, { at: [s * 6.2, y0, 0], ...Q });
        for (const x of [2.7, 5.05]) b.lattice(2.1, 2.0, wood, { at: [s * x, y0, 2.78], facing: '+z', pattern: 'grid', cells: [6, 5], backing: P.windowDark, lower: 0.3, ...Q });
      });
      b.box(2.8, 2.0, 0.05, P.windowDark, { at: [0, y0, 1.2], ...Q }); // the middle bay stands open
      // the offering box and the bell rope
      b.box(1.7, 0.7, 0.7, tint(P.keyaki, -0.06), { at: [0, 0.3 + fl - 0.06, 3.2], ...Q });
      b.beam([0, 1.6, 4.15], [0, 3.75, 4.15], 0.1, 0.1, P.sloganRed, Q);
      b.sphere(0.2, P.gold, { at: [0, 3.75, 4.15], segs: 6, ...Q });
      b.curvedRoof(W, D, 3.3, P.ibushiTile, {
        at: [0, y0 + h, 0], form: 'xieshan', overhang: 1.5, drop: 0.45, sag: 0.26, upturn: 0.12, sweep: 1, gableAt: 0.28, verge: 0.75, segs: 2, horn: 0,
        ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeColor: P.ibushiTileOld, soffit: wood, barge: wood, wall: P.shikkui, ...Q,
      });
      b.karahafu(5.4, 3.6, 1.05, P.ibushiTile, { at: [0, 0.3 + 3.5, 4.3], wall: P.shikkui, barge: wood, posts: { h: 3.5, color: wood, r: 0.14 }, ...Q });
    });
    b.collider(13.4, 7, { at: [0, 0, FZ] });

    // ---- the shrine office: a tiled house with a glazed front
    b.group({ at: [13.6, 0, -4.4] }, () => {
      const W = 5.4, D = 9.0, H = 2.9;
      const wood = P.sugiBoard;
      b.box(W, H, D, P.shikkui, Q);
      b.box(W + 0.06, 1.0, D + 0.06, wood, { at: [0, 0, 0], ...Q });
      b.box(0.9, 0.42, 5.6, wood, { at: [-W / 2 - 0.45, 0, -1.6], ...Q });
      for (let i = 0; i < 3; i++) b.window(1.7, 1.85, { at: [-W / 2 - 0.03, 0.45, -3.6 + i * 1.9], facing: '-x', bars: [2, 2], frame: wood, ...Q });
      b.window(1.7, 1.95, { at: [-W / 2 - 0.03, 0.1, 3.0], facing: '-x', bars: [2, 2], frame: wood, ...Q });
      plainRoof(b, { at: [-W / 2 - 0.75, 2.45, 3.0], w: 2.2, d: 1.3, rise: 0.7, overhang: 0.35, edge: 0.08, color: P.ibushiTile, under: wood, gable: P.shikkui, gableAt: 0.2, verge: 0.2, ridge: P.ibushiTileOld, rotY: Math.PI / 2 });
      b.sym((s) => b.box(0.12, 2.4, 0.12, wood, { at: [-W / 2 - 1.3, 0, 3.0 + s * 1.0], ...Q }));
      b.window(1.5, 1.0, { at: [0, 1.2, D / 2 + 0.03], facing: '+z', bars: [2, 1], frame: wood, ...Q });
      for (const z of [-2.6, 1.6]) b.window(1.3, 1.0, { at: [W / 2 + 0.03, 1.2, z], facing: '+x', bars: [2, 1], frame: wood, ...Q });
      plainRoof(b, { at: [0, H, 0], w: D, d: W, rise: 2.0, overhang: 0.9, edge: 0.1, color: P.ibushiTile, under: wood, gable: P.shikkui, gableAt: 0.35, verge: 0.4, ridge: P.ibushiTileOld, rotY: Math.PI / 2 });
    });
    b.collider(6, 9.2, { at: [13.4, 0, -4.4] });

    // ---- the stable of the sacred horse, open to the court
    b.group({ at: [13.6, 0, 10.4] }, () => {
      const wood = P.hinokiAged;
      b.box(4.2, 0.25, 3.9, stone, Q);
      for (const [x, z] of [[-1.7, -1.5], [-1.7, 1.5], [1.7, -1.5], [1.7, 1.5]]) b.box(0.18, 2.7, 0.18, wood, { at: [x, 0.25, z], ...Q });
      b.box(0.08, 2.6, 3.0, wood, { at: [1.7, 0.25, 0], ...Q });
      b.sym((s) => b.box(3.4, 2.6, 0.08, wood, { at: [0, 0.25, s * 1.5], ...Q }));
      b.box(0.1, 0.1, 3.0, wood, { at: [-1.7, 1.0, 0], ...Q });
      b.box(0.1, 0.5, 3.0, wood, { at: [-1.7, 2.45, 0], ...Q });
      b.box(2.7, 0.3, 1.2, stone, { at: [0.1, 0.25, 0], ...Q });
      plainRoof(b, { at: [0, 2.95, 0], w: 3.4, d: 3.0, rise: 1.5, overhang: 0.85, edge: 0.12, color: P.ibushiTile, under: wood, gable: P.shikkui, gableAt: 0.3, verge: 0.3, ridge: P.ibushiTileOld });
    });
    b.collider(4, 3.6, { at: [13.6, 0, 10.4] });

    // ---- what changed later
    if (!b.since(1942)) bronzeHorse(b, [13.8, 0.55, 10.4], -Math.PI / 2);
    // the rank, in the upper part of the post: cut letters, then a patch of cement
    if (!b.since(1946)) b.panel(0.18, 0.75, P.cladGrey, { at: [5.4, 2.5, 28.51], facing: '+z', depth: 0.015, ...Q });
    else b.panel(0.32, 0.95, P.concreteWhite, { at: [5.4, 2.4, 28.51], facing: '+z', depth: 0.04, ...Q });
    if (!b.since(1975)) footings(b);
    else modern(b);
  },
};

/** 1975: the concrete treasure house, the float store, cars on the gravel. */
function modern(b: Builder): void {
  gravel(b, -8.6, 13, 6, 17, mix(P.rakedGravel, P.gravel, 0.6), 0.06);
  gravel(b, -8.5, 25.8, 9, 7, mix(P.rakedGravel, P.gravel, 0.6), 0.055);
  // the treasure house: a windowless box on legs that remembers a log storehouse
  b.group({ at: [-13.2, 0, -4.4] }, () => {
    const W = 6.2, D = 7.4;
    for (const x of [-2.6, 0, 2.6]) for (const z of [-3.2, 0, 3.2]) b.box(0.55, 1.0, 0.55, P.concreteDark, { at: [x, 0, z], ...Q });
    b.box(W + 0.5, 0.25, D + 0.5, P.concrete, { at: [0, 1.0, 0], ...Q });
    b.box(W, 3.1, D, P.concrete, { at: [0, 1.25, 0], ...Q });
    for (let i = 0; i < 7; i++) b.box(W + 0.16, 0.2, D + 0.16, P.concreteWhite, { at: [0, 1.45 + i * 0.42, 0], ...Q });
    b.panel(1.7, 2.2, P.steel, { at: [W / 2 + 0.08, 1.25, 0], facing: '+x', depth: 0.08, ...Q });
    b.panel(0.04, 2.2, P.black, { at: [W / 2 + 0.16, 1.25, 0], facing: '+x', depth: 0.02, ...Q });
    b.stairs(2.0, 1.2, 1.5, 5, P.concrete, { at: [W / 2 + 0.95, 0, 0], rotY: Math.PI / 2, ...Q });
    b.curvedRoof(D, W, 2.0, P.ibushiTile, { at: [0, 4.35, 0], rotY: Math.PI / 2, form: 'hip', overhang: 0.9, drop: 0.2, sag: 0.1, upturn: 0, segs: 1, horn: 0, ridgeEnds: 'oni', ridgeH: 0.35, ridgeColor: P.ibushiTileOld, soffit: P.concrete, ...Q });
  });
  b.collider(6.4, 7.6, { at: [-13.2, 0, -4.4] });
  // the float store: tall enough for a festival float with its roof on
  b.group({ at: [-14, 0, 9.4] }, () => {
    b.box(5.4, 6.6, 6.0, P.mortarGrey, Q);
    b.panel(3.4, 5.6, P.cladGreen, { at: [2.7, 0, 0], facing: '+x', depth: 0.08, ...Q });
    for (const z of [-0.85, 0, 0.85]) b.panel(0.06, 5.6, P.leafDark, { at: [2.78, 0, z], facing: '+x', depth: 0.03, ...Q });
    b.panel(1.4, 0.8, P.windowDark, { at: [0, 5.2, 3.0], facing: '+z', ...Q });
    b.gable(5.4, 6.0, 1.5, P.ibushiTile, { at: [0, 6.6, 0], ridge: 'x', overhang: 0.4, thick: 0.14, wall: P.mortarGrey, ...Q });
  });
  b.collider(5.6, 6.2, { at: [-14, 0, 9.4] });
  car(b, 'sixties', P.white, [-6.8, 0.06, 25.4], 0.0);
  car(b, 'sixties', P.totanBlue, [-9.6, 0.06, 25.6], 0.05);
  // the priest's table with a branch and paper strips
  b.loose(() => {
    b.box(0.9, 0.75, 0.5, P.hinoki, { at: [-8.2, 0, 28.4], ...Q });
    b.cyl(0.02, 0.9, P.bark, { at: [-8.2, 0.75, 28.4], segs: 4, ...Q });
    b.blob(0.18, P.leafDark, { at: [-8.2, 1.5, 28.4], detail: 0, ...Q });
    b.sym((s) => b.box(0.06, 0.4, 0.02, P.white, { at: [-8.2 + s * 0.15, 1.1, 28.42], ...Q }));
  });
}
