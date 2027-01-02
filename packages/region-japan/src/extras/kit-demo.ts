import { P, curvedRoofHeight, keiTruck, pine, stoneLantern, tint, utilityPole, vendingMachine, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';

/**
 * Small demonstrations of the Japanese kit methods (see docs/BUILDING_GUIDE.md, "Japanese roofs and
 * details"). They are test pieces, not buildings of the town: read shoin-house.ts first.
 */

/** Thatch in front and behind it bark, temple tile and pantile. */
export const roofFormsDemo: BuildingDef = {
  id: 'roof-forms-demo',
  name: 'Roof forms (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary: 'The forms of `b.thatchRoof` (a pit house, a hipped farmhouse, a hip-and-gable with smoke gables, the same cased in sheet metal, a gabled shrine store) and `b.curvedRoof` with Japanese settings (cypress bark, ribbed temple tile, plain pantile). Not a building.',
  materials: ['reed thatch', 'cypress bark', 'grey tile', 'sheet metal'],
  lookFor: [],
  build(b) {
    const body = (x: number, z: number, w: number, d: number, h: number, c: number) => b.box(w, h, d, c, { at: [x, 0, z] });
    // ---- front row: thatch
    b.thatchRoof(6.6, 5.4, 4.2, P.kayaThatch, { at: [-27, 0, 9], form: 'tent', thick: 0.35, bank: P.earth });
    b.thatchRoof(6, 6, 4.4, P.kayaThatchOld, { at: [-18, 0, 9], form: 'tent', round: 3, thick: 0.35, door: { side: '+x' }, smoke: false, ridge: 'none' });
    // a hipped farmhouse with a tiled pent roof along its front
    body(-6, 9, 11, 6.6, 2.7, P.tsuchikabe);
    b.thatchRoof(11, 6.6, 4.2, P.kayaThatchOld, { at: [-6, 2.7, 9], thick: 0.7, overhang: 0.8, skirt: { only: ['+z', '+x'], depth: 1.5 } });
    // hip-and-gable with smoke gables; then the same roof cased in sheet metal
    body(9, 9, 10, 6.4, 2.7, P.tsuchikabe);
    b.thatchRoof(10, 6.4, 4.4, P.kayaThatchOld, { at: [9, 2.7, 9], form: 'irimoya', thick: 0.65, ridge: 'boards' });
    body(23.5, 9, 10, 6.4, 2.7, P.mortarGrey);
    b.thatchRoof(10, 6.4, 4.4, P.totanRed, { at: [23.5, 2.7, 9], form: 'irimoya', cased: true });
    // ---- back row: bark, temple tile, pantile, and a gabled store
    body(-24, -8, 8, 7, 3.4, P.shikkui);
    b.curvedRoof(8, 7, 3.3, P.hiwada, {
      at: [-24, 3.4, -8], edge: 0.3, overhang: 1.7, sag: 0.3, gableAt: 0.28, verge: 0.9, upturn: 0.12, sweep: 1, hips: false,
      ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeColor: P.ibushiTileOld, soffit: P.hinokiAged, rafters: 0.6, barge: P.hinokiAged, wall: P.shikkui,
    });
    body(-8, -8, 12, 9, 4.2, P.shikkui);
    b.curvedRoof(12, 9, 4.6, P.ibushiTileOld, {
      at: [-8, 4.2, -8], overhang: 2.2, drop: 0.9, sag: 0.3, gableAt: 0.3, verge: 1.0, upturn: 0.25, sweep: 1, ribs: 0.6, ribColor: P.ibushiTile,
      ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.6, ridgeW: 0.4, ridgeColor: tint(P.ibushiTileOld, -0.06), soffit: P.hinokiAged, rafters: 0.6, barge: P.sugiBoard, bargeH: 0.4, gableGrid: P.sugiBoard, wall: P.shikkui,
    });
    body(9, -8, 9, 8, 4.4, P.shikkui);
    b.curvedRoof(9, 8, 2.5, P.ibushiTile, { at: [9, 4.4, -8], form: 'xuanshan', mukuri: 0.12, overhang: 0.9, verge: 0.45, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard, barge: P.sugiBoard, bargeH: 0.2, gegyo: false, wall: P.shikkui });
    // a raised store (the granary that became a shrine)
    b.raisedFloor(5.2, 3.8, 2.1, P.hinokiAged, { at: [22, 0, -8], r: 0.16, guards: P.sugiBoard, ladder: { side: '+x' } });
    b.box(4.4, 2.0, 3.0, P.hinokiAged, { at: [22, 2.1, -8] });
    b.thatchRoof(4.4, 3.0, 2.0, P.kayaThatch, { at: [22, 4.1, -8], form: 'kirizuma', verge: 0.9, overhang: 0.7, thick: 0.4, sag: 0, ridge: 'chigi', ridgeColor: P.hinokiAged, wall: P.hinokiAged });
  },
};

/** A small nagare-zukuri shrine hall, two torii, lanterns and a pine. */
export const shrineDemo: BuildingDef = {
  id: 'shrine-demo',
  name: 'Shrine hall and torii (kit demo)',
  style: 'Kit demonstration',
  date: 'Heian to Edo manner',
  summary: 'A small shrine hall whose front slope runs on over the steps (nagare-zukuri: `curvedRoof` with `front` and `edge`) on a `raisedFloor` with a `veranda`; a vermilion `torii` in the myojin style, a plain shinmei one and a ryobu one; `stoneLantern`s and a `pine`. A test piece, not a building of the town.',
  materials: ['cypress', 'cypress bark', 'granite', 'painted timber'],
  lookFor: [],
  build(b) {
    const W = 4.6, D = 3.4, floor = 1.25, wallH = 2.5, z = -5;
    b.stoneBase(8.4, 8.0, 0.5, P.ishigaki, { at: [0, 0, z + 0.9], style: 'kirikomi', batter: 0.05, top: P.rakedGravel });
    b.group({ at: [0, 0.5, z] }, () => {
      b.raisedFloor(W, D, floor, P.hinoki, { square: false, r: 0.14, stones: P.ishigaki, postsTo: floor + wallH, postColor: P.hinoki, xs: [-W / 2 + 0.1, 0, W / 2 - 0.1], zs: [-D / 2 + 0.1, D / 2 - 0.1] });
      b.veranda(W, D, 0.95, P.hinoki, { only: ['+z', '+x', '-x'], h: floor - 0.12, rail: P.shuNuri, railH: 0.6, steps: [{ side: '+z', w: 1.8, kind: 'timber' }] });
      // board walls at the back and sides, lattice doors in front
      b.box(W - 0.2, wallH, 0.08, P.hinoki, { at: [0, floor, -D / 2 + 0.1] });
      b.sym((s) => b.box(0.08, wallH, D - 0.2, P.hinoki, { at: [s * (W / 2 - 0.1), floor, 0] }));
      b.sym((s) => b.lattice(W / 2 - 0.35, wallH - 0.55, P.shuNuri, { at: [s * W / 4, floor + 0.05, D / 2 - 0.1], facing: '+z', pattern: 'grid', backing: P.sugiBoard, lower: 0.3 }));
      b.box(W - 0.1, 0.24, 0.2, P.hinoki, { at: [0, floor + wallH - 0.24, D / 2 - 0.1] });
      const H = 2.5;
      const roof: CurvedRoofOpts = {
        form: 'xuanshan', edge: 0.3, overhang: 1.1, front: 2.2, sag: 0.32, verge: 0.95, hips: false,
        ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeColor: P.ibushiTileOld, soffit: P.hinoki, rafters: 0.4, barge: P.hinoki, wall: P.shikkui,
      };
      b.curvedRoof(W, D, H, P.hiwada, { at: [0, floor + wallH, 0], ...roof });
      // the two posts of the step canopy (kohai): `curvedRoofHeight` says how high the long front slope is there
      const pz = D / 2 + 2.6;
      const top = floor + wallH + curvedRoofHeight(D, H, pz, roof) - 0.3 - 0.15;
      b.pillars([-W / 2 + 0.3, W / 2 - 0.3], [pz], 0.13, top - 0.22, P.hinoki, { segs: 4, base: P.ishigaki, baseH: 0.16 });
      b.box(W, 0.22, 0.2, P.hinoki, { at: [0, top - 0.22, pz] });
    });
    // ---- three torii: the big vermilion one, a plain one and a ryobu one
    b.torii(4.2, 4.6, P.shuNuri, { at: [0, 0, 8], cap: P.black, base: P.black, tablet: P.hinokiAged });
    b.torii(2.6, 3.0, P.hinokiAged, { at: [-8, 0, 5], style: 'shinmei' });
    b.torii(2.6, 3.0, P.shuNuri, { at: [8, 0, 5], style: 'ryobu', cap: P.black, base: P.black });
    b.sym((s) => stoneLantern(b, 'kasuga', [s * 2.6, 0, 3.6], { lit: true }));
    stoneLantern(b, 'yukimi', [6.2, 0, -1], { lit: true });
    pine(b, 5, [8, 0, -5], { seed: 2 });
    pine(b, 2.6, [-6.6, 0, -1.5], { seed: 4, rotY: 2.4 });
    b.noCollide();
  },
};

/** A corner turret on battered stonework, and a loopholed wall on a moat wall. */
export const castleDemo: BuildingDef = {
  id: 'castle-demo',
  name: 'Castle turret and wall (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1610',
  summary: 'A two-storey corner turret in white plaster on a `stoneBase`, with a `karahafu` and a `chidori` gable and fish finials, and a `plasterWall` with loopholes along a moat wall (`stoneBase` with one battered side), a gate in it and a namako panel. A test piece, not a building of the town.',
  materials: ['granite', 'white lime plaster', 'charred boards', 'grey tile'],
  lookFor: [],
  build(b) {
    const tile = P.ibushiTile;
    const roof = { sag: 0.22, upturn: 0.14, sweep: 0.8, ridgeColor: P.ibushiTileOld, soffit: P.shikkui };
    // ---- the turret: base, lower storey, skirt roof, upper storey, top roof
    const bw = 9, bd = 8, bh = 4.5;
    b.stoneBase(bw, bd, bh, P.ishigaki, { at: [0, 0, 0], style: 'uchikomi', moss: P.ishigakiMoss });
    const h1 = 3.4, w1 = bw - 0.3, d1 = bd - 0.3;
    b.box(w1, h1, d1, P.shikkui, { at: [0, bh, 0] });
    b.box(w1 + 0.08, 1.3, d1 + 0.08, P.yakisugi, { at: [0, bh, 0] });
    const w2 = 6.4, d2 = 5.4, y2 = bh + h1;
    b.eaveSkirt(w2, d2, (w1 - w2) / 2 + 1.0, 1.25, tile, { at: [0, y2 - 0.45, 0], ...roof });
    const h2 = 2.7, yb = y2 + 0.5;
    b.box(w2, h2 + 0.3, d2, P.shikkui, { at: [0, yb - 0.3, 0] });
    b.curvedRoof(w2, d2, 2.7, tile, { at: [0, yb + h2, 0], overhang: 1.1, drop: 0.4, gableAt: 0.2, verge: 0.55, ...roof, ridgeEnds: 'shachi', ridgeForm: 'noshi', wall: P.shikkui, barge: P.shikkui, gableGrid: P.shikkuiAged });
    // gables on the skirt: an undulating one in front, a triangular one at the side
    b.karahafu(3.6, 1.9, 0.75, tile, { at: [0, y2 - 0.24, d1 / 2 + 0.3], barge: P.shikkui, soffit: P.shikkui });
    b.chidori(3.4, 2.2, 1.35, tile, { at: [w1 / 2 - 0.35, y2 - 0.05, 0], facing: '+x', barge: P.shikkui, soffit: P.shikkui, grid: P.shikkuiAged });
    // windows with upright bars
    for (const x of [-2.6, 0, 2.6]) b.lattice(1.0, 0.95, P.shikkui, { at: [x, bh + 1.55, d1 / 2], facing: '+z', preset: 'mushiko' });
    for (const x of [-1.6, 1.6]) b.lattice(1.0, 1.0, P.shikkui, { at: [x, yb + 0.75, d2 / 2], facing: '+z', preset: 'mushiko' });
    for (const z of [-1.8, 1.8]) b.lattice(0.9, 0.95, P.shikkui, { at: [w1 / 2, bh + 1.55, z], facing: '+x', preset: 'mushiko' });
    b.lattice(1.0, 1.0, P.shikkui, { at: [w2 / 2, yb + 0.75, 0], facing: '+x', preset: 'mushiko' });
    // ---- the wall running off along the moat, on a moat wall with one battered side
    const len = 20, mh = 3;
    b.stoneBase(len, 3, mh, P.ishigaki, { at: [bw / 2 + len / 2 + 0.4, 0, 0], style: 'nozura', only: ['+z'], moss: P.ishigakiMoss });
    b.plasterWall(len, 2.1, { at: [bw / 2 + len / 2 + 0.4, mh, 0.9], loopholes: 'mixed', boards: P.yakisugi, boardsTo: 0.4 });
    // ---- on the ground behind: a boundary wall with a gate, one with namako, an earth wall with white lines
    b.plasterWall(12, 2.0, { at: [-12, 0, 4], gate: { w: 2.4, at: 1, leaves: true }, color: P.shikkui });
    b.plasterWall(6, 2.2, { at: [-12, 0, -1], namako: 0.55, loopholes: ['square'] });
    b.plasterWall(6, 1.8, { at: [-12, 0, -5], color: P.tsuchikabe, lines: 4 });
    b.plasterWall(5, 1.7, { at: [-19, 0, -2], facing: '+x', color: P.tsuchikabe, cap: 'thatch' });
    b.stoneBase(4, 4, 2.4, P.ishigaki, { at: [-20, 0, 6], style: 'kirikomi' });
  },
};

/** A town-house front of about 1890 with a modern street in front of it. */
export const streetDemo: BuildingDef = {
  id: 'street-demo',
  name: 'Town house and street things (kit demo)',
  style: 'Kit demonstration',
  date: 'Edo house, street of about 1985',
  summary: 'The front of a town house: pantile roof, low plastered upper storey with slot windows (`lattice` preset `mushiko`), fine lattice below (`koshi`), a `noren` and a long sun-screen; and in the street a `utilityPole`, a `vendingMachine` and a `keiTruck`. A test piece, not a building of the town.',
  materials: ['timber stained with bengara', 'lime plaster', 'pantiles'],
  lookFor: [],
  build(b) {
    const W = 7.4, D = 9, h1 = 2.75, up = 1.75, eave = h1 + up;
    const wood = P.bengara;
    b.box(W, eave, D, P.jurakuWall, { at: [0, 0, -D / 2] });
    b.box(W - 0.02, up - 0.35, 0.1, P.shikkui, { at: [0, h1 + 0.35, 0] });
    b.curvedRoof(W, D, 2.5, P.ibushiTile, { at: [0, eave, -D / 2], form: 'xuanshan', ridge: 'x', mukuri: 0.08, overhang: 0.75, verge: 0.3, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.32, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard, rafters: 0.6, wall: P.jurakuWall });
    b.eaveSkirt(W, D, 1.15, 0.5, P.ibushiTile, { at: [0, h1 - 0.12, -D / 2], only: ['+z'], sag: 0, thick: 0.1, soffit: P.sugiBoard, rafters: 0.6 });
    // upper storey: slot windows in the plaster
    for (const x of [-2.2, 0.3, 2.6]) b.lattice(1.5, 0.62, P.shikkui, { at: [x, h1 + 0.72, 0.05], facing: '+z', preset: 'mushiko' });
    // ground floor: posts, lintel, two fronts of fine lattice, the doorway between them
    b.box(W, 0.22, 0.2, wood, { at: [0, h1 - 0.35, 0.05] });
    b.box(W, 0.16, 0.3, P.ishigaki, { at: [0, 0, 0.05] });
    for (const x of [-W / 2 + 0.08, -1.0, 0.75, W / 2 - 0.08]) b.box(0.15, h1 - 0.3, 0.2, wood, { at: [x, 0, 0.05] });
    b.box(1.6, 2.2, 0.06, P.black, { at: [-0.12, 0.05, 0], jitter: false });
    b.lattice(2.45, 1.75, wood, { at: [-2.33, 0.62, 0.06], facing: '+z', preset: 'koshi' });
    b.box(2.45, 0.46, 0.1, wood, { at: [-2.33, 0.16, 0.05] });
    b.lattice(1.25, 2.1, wood, { at: [1.47, 0.16, 0.06], facing: '+z', preset: 'koshi' });
    b.lattice(1.4, 2.1, wood, { at: [2.85, 0.16, 0.06], facing: '+z', preset: 'shoji' });
    b.loose(() => b.noren(1.55, 0.75, P.norenIndigo, { at: [-0.12, 1.62, 0.1], facing: '+z' }));
    b.loose(() => b.noren(2.2, 1.9, P.norenBrown, { at: [2.5, 0.45, 0.9], facing: '+z', out: 0.55, panels: 3, crest: 'diamond' }));
    // the street
    b.box(16, 0.04, 6, P.tarmac, { at: [0, 0, 5] });
    utilityPole(b, 'concrete', [5.2, 0, 2.4], Math.PI / 2, { transformer: true, wires: 6, lamp: true });
    utilityPole(b, 'timber', [-6.4, 0, 2.4], Math.PI / 2, { h: 7.5, wires: 4 });
    vendingMachine(b, P.vendingRed, [4.5, 0, 0.6], 0);
    keiTruck(b, P.white, [-1.4, 0.04, 4.6], Math.PI / 2, { load: P.paddyGreen });
    b.collider(W, D, { at: [0, 0, -D / 2] });
  },
};
