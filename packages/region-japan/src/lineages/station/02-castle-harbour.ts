import { P, mix, pine, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HX, HZ, WATER, bales, boxes, hull, marukoBune, packhorse, people, smallBoat, type Bx } from './shared';

/*
 * The harbour of the castle town: a basin dug off the lake and walled with stone. The whole back of the
 * plot, z -15 to 0, is cut 2.5 m deep; the quay's face is at z = -2 and three stone moles close the
 * basin at x = ±22 and z = -15, with the mouth at the back, between x = 9 and x = 17. So the lake need only
 * meet the plot along its back edge; it may also come round the ends.
 */
const BED = -2.5;
const QUAY = -2.0; // the face of the quay
const MOLE = 2.4; // the thickness of the moles
const MOUTH = [9.0, 17.0] as const;

/** The stonework: the quay, the moles, and the water in the basin. */
function basin(b: Builder): void {
  b.dig([[-HX, -HZ], [HX, -HZ], [HX, 0.2], [-HX, 0.2]], -BED, { color: P.mud, open: [0, 1, 3] });
  b.box(HX * 2 - 0.4, 0.04, HZ - 1.9, P.water, { at: [0, WATER - 0.04, (-HZ - 1.9) / 2], mat: 'glass', jitter: false });
  const st = { style: 'uchikomi' as const, batter: 0.28, stone: 2.0, moss: P.ishigakiMoss, top: mix(P.ishigaki, P.earth, 0.35) };
  // the quay: its battered face down to the bed; the top 2 m deep covers the slope of the cut
  b.solid(() => { b.stoneBase(HX * 2, 2.4, -BED, P.ishigaki, { at: [0, BED, QUAY + 1.2], only: ['-z'], ...st, seed: 2 }); });
  // the back mole in two lengths, and the end moles
  const back = (x0: number, x1: number, seed: number) =>
    b.solid(() => { b.stoneBase(x1 - x0, MOLE - 0.55, -BED + 0.25, P.ishigaki, { at: [(x0 + x1) / 2, BED, -HZ + MOLE / 2], only: ['+z', '-z'], ...st, seed }); });
  back(-HX, MOUTH[0], 3);
  back(MOUTH[1], HX, 4);
  b.solid(() => { b.sym((s) => b.stoneBase(HZ - 2 - MOLE + 0.6, MOLE - 0.3, -BED + 0.25, P.ishigaki, { at: [s * (HX - MOLE / 2 + 0.1), BED, (QUAY - HZ + MOLE) / 2], rotY: (-s * Math.PI) / 2, only: ['+z'], ...st, seed: 6 + s })); });
  // the rounded, armoured ends of the mole at the mouth
  for (const [x, s] of [[MOUTH[0], 1], [MOUTH[1], -1]] as const) b.cyl(1.35, -BED + 0.28, tint(P.ishigaki, 0.04), { at: [x - s * 0.15, BED, -HZ + 1.36], rTop: 1.0, segs: 8 });
  // coping stones along the quay, and mooring posts
  boxes(b, Array.from({ length: 14 }, (_, i) => [-HX + (i + 0.5) * (44 / 14), -0.02, QUAY + 0.24, 3.1, 0.12, 0.5] as Bx), tint(P.ishigaki, 0.07));
  boxes(b, [-7.6, 1.6, 7.2, 13.0, 18.6].map((x) => [x, 0, QUAY + 0.75, 0.26, 0.85, 0.26] as Bx), P.oakDark);
  // a flight of steps down the quay to the water
  const steps: Bx[] = [];
  for (let i = 0; i < 9; i++) steps.push([19.3 - (i + 0.5) * 0.4, BED, QUAY - 0.8, 0.4, -BED - 0.05 - i * 0.2, 1.5]);
  boxes(b, steps, tint(P.ishigaki, 0.03));
}

/** Two boat sheds over the water for the lord's own vessels, gable end to the basin, on stone piers. */
function boatSheds(b: Builder): void {
  const wood = mix(P.sugiBoard, P.oakDark, 0.2);
  const z0 = -9.4, z1 = 0.4, W = 4.5, eave = 3.0;
  const D = z1 - z0, zc = (z0 + z1) / 2;
  const xs = [-17.0, -12.2];
  const posts: Bx[] = [], foot: Bx[] = [];
  for (const x of [-19.3, -14.6, -9.9]) for (let i = 0; i < 5; i++) {
    const z = z0 + 0.2 + (i * (D - 0.4)) / 4;
    posts.push([x, i === 4 ? 0 : -0.4, z, 0.24, eave + (i === 4 ? 0 : 0.4), 0.24]);
    if (i < 4) foot.push([x, BED, z, 0.75, -BED - 0.4, 0.75]);
  }
  boxes(b, foot, tint(P.ishigaki, -0.04));
  boxes(b, posts, wood);
  xs.forEach((x, i) => {
    b.box(W, eave, 0.12, P.yakisugi, { at: [x, 0, z1] });
    b.panel(1.0, 1.85, wood, { at: [x, 0, z1 + 0.06], facing: '+z', depth: 0.05 });
    b.gable(W + 0.3, D + 0.6, 1.5, P.ibushiTile, { at: [x, eave, zc], ridge: 'z', overhang: 0.12, thick: 0.13, wall: P.yakisugi });
    b.box(0.26, 0.32, D + 0.95, P.ibushiTileOld, { at: [x, eave + 1.5, zc] });
    b.sym((s) => b.beam([x + s * 2.45, eave + 0.02, z0 - 0.45], [x, eave + 1.52, z0 - 0.45], 0.08, 0.22, wood));
    // the vessel inside: long, narrow, lacquered dark, with a low cabin; its bow looks out
    b.group({ at: [x, 0, zc - 0.6], rotY: Math.PI / 2 }, () => {
      hull(b, [[-4.2, 0.7, 0.4, WATER + 0.1, WATER + 1.0], [-2, 0.95, 0.7, WATER - 0.3, WATER + 0.7], [2.2, 0.9, 0.6, WATER - 0.3, WATER + 0.7], [4.4, 0.15, 0.06, WATER + 0.3, WATER + 1.35]], i ? P.bengara : P.lacquerBlack, { deck: 0.2, rim: P.lacquerBlack });
      if (i) b.box(2.6, 1.0, 1.5, P.hinoki, { at: [-0.8, WATER + 0.5, 0] });
      if (i) b.gable(2.8, 1.7, 0.3, P.kokera, { at: [-0.8, WATER + 1.5, 0], overhang: 0.12, thick: 0.08 });
    });
  });
  // the long sides boarded above the water
  for (const x of [-19.4, -9.8]) b.box(0.1, eave + 0.2, D - 0.4, P.yakisugi, { at: [x, -0.2, zc] });
}

/** The harbour office: one storey, plaster and board, a room with a raised floor open to the quay and the yard. */
function office(b: Builder, x: number, z: number): void {
  const wood = P.sugiBoard;
  const W = 9.6, D = 5.8, H = 3.0;
  b.group({ at: [x, 0, z] }, () => {
    b.box(W + 0.4, 0.22, D + 0.4, P.ishigaki, {});
    b.box(W, H - 0.2, D, P.shikkui, { at: [0, 0.2, 0] });
    b.box(W + 0.1, 0.95, D + 0.1, P.yakisugi, { at: [0, 0.2, 0] });
    const f: Bx[] = [];
    for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) f.push([-W / 2 + (i * W) / 5, 0.2, (s * D) / 2, 0.16, H - 0.2, 0.2]);
    for (const s of [-1, 1]) for (const zz of [-D / 6, D / 6]) f.push([(s * W) / 2, 0.2, zz, 0.2, H - 0.2, 0.16]);
    for (const s of [-1, 1]) f.push([0, 2.2, (s * D) / 2, W, 0.14, 0.18], [0, H - 0.2, (s * D) / 2, W + 0.3, 0.2, 0.24]);
    boxes(b, f, wood);
    // to the yard: the entrance in the middle bay with a curtain, screens beside it; to the quay: screens and a barred window
    b.panel(1.7, 1.95, P.black, { at: [0, 0.2, D / 2 + 0.05], facing: '+z', depth: 0.02 });
    b.loose(() => b.noren(1.6, 0.6, P.norenIndigo, { at: [0, 1.55, D / 2 + 0.14], facing: '+z', crest: 'bars' }));
    for (const u of [-3.84, 1.92, 3.84]) b.lattice(1.6, 1.0, wood, { at: [u, 1.15, D / 2 + 0.03], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.shojiPaper });
    for (const u of [-1.92 - 0.42, -1.92 + 0.42]) b.lattice(0.82, 1.9, wood, { at: [u, 0.25, D / 2 + 0.05], facing: '+z', preset: 'shoji', lower: 0.3 });
    b.panel(1.7, 1.95, P.black, { at: [0, 0.2, -D / 2 - 0.05], facing: '-z', depth: 0.02 });
    for (const e of [-0.42, 0.42]) b.lattice(0.82, 1.9, wood, { at: [-1.92 + e, 0.25, -D / 2 - 0.05], facing: '-z', preset: 'shoji', lower: 0.3 });
    b.panel(1.7, 1.0, P.shikkui, { at: [1.92, 1.15, -D / 2], facing: '-z', depth: 0.04 });
    for (const u of [-3.84, 3.84]) b.lattice(1.6, 1.0, wood, { at: [u, 1.15, -D / 2 - 0.03], facing: '-z', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
    b.box(4.0, 0.12, 0.8, P.hinokiAged, { at: [-0.95, 0.35, -D / 2 - 0.55] });
    boxes(b, [[-2.8, 0, -D / 2 - 0.85, 0.12, 0.35, 0.12], [0.9, 0, -D / 2 - 0.85, 0.12, 0.35, 0.12]], wood);
    b.curvedRoof(W, D, 2.0, P.ibushiTile, {
      at: [0, H, 0], form: 'xieshan', overhang: 1.05, drop: 0.32, sag: 0.18, upturn: 0.08, sweep: 1, gableAt: 0.3, verge: 0.5,
      ridgeEnds: 'oni', ridgeH: 0.36, ridgeColor: P.ibushiTileOld, wall: P.shikkui, barge: wood, bargeH: 0.2, soffit: wood, segs: 3,
    });
  });
  b.collider(W, D, { at: [x, 0, z] });
}

/** The warehouse: a plastered storehouse of two storeys with a boarded foot and a tiled roof. */
function warehouse(b: Builder, x: number, z: number): void {
  const W = 11.6, D = 6.2, H = 4.7;
  b.group({ at: [x, 0, z] }, () => {
    b.box(W + 0.3, 0.45, D + 0.3, P.ishigaki, {});
    b.box(W, H - 0.4, D, P.shikkui, { at: [0, 0.4, 0] });
    b.box(W + 0.12, 1.9, D + 0.12, P.yakisugi, { at: [0, 0.42, 0] });
    b.box(W + 0.18, 0.1, D + 0.18, P.sugiBoard, { at: [0, 2.32, 0] });
    b.box(W + 0.3, 0.32, D + 0.3, P.shikkui, { at: [0, H - 0.32, 0] });
    for (const f of ['+z', '-z'] as const) {
      const s = f === '+z' ? 1 : -1;
      const zz = s * (D / 2 + 0.06);
      for (const u of [-3.0, 3.0]) {
        b.panel(2.1, 2.45, P.shikkui, { at: [u, 0.42, zz], facing: f, depth: 0.08 });
        b.panel(1.6, 2.15, P.black, { at: [u, 0.45, zz], facing: f, depth: 0.1 });
        // thick plastered leaves standing open
        for (const e of [-1, 1]) b.box(0.18, 2.15, 0.85, P.shikkuiAged, { at: [u + e * 1.0, 0.45, zz + s * 0.45], rotY: e * s * 0.35 });
        // a tiled hood
        b.eaveSkirt(2.6, 0.1, 0.9, 0.32, P.ibushiTile, { at: [u, 2.95, zz], only: [f], sag: 0, thick: 0.09, segs: 1, hips: false });
      }
      for (const u of [-4.8, 0, 4.8]) {
        b.panel(0.95, 0.85, P.shikkui, { at: [u, 3.25, s * (D / 2)], facing: f, depth: 0.09 });
        b.panel(0.65, 0.58, P.windowDark, { at: [u, 3.38, s * (D / 2)], facing: f, depth: 0.12 });
      }
    }
    b.curvedRoof(W, D, 2.0, P.ibushiTile, { at: [0, H, 0], form: 'xuanshan', overhang: 0.6, verge: 0.4, sag: 0.06, ridgeEnds: 'oni', ridgeH: 0.42, ridgeW: 0.3, ridgeColor: P.ibushiTileOld, soffit: P.shikkui, wall: P.shikkui, segs: 2 });
  });
  b.collider(W, D, { at: [x, 0, z] });
}

/** The harbour light (joyato): a stone tower carrying a timber lamp-room with paper panes under a tiled cap. */
function harbourLight(b: Builder, x: number, y: number, z: number): void {
  b.group({ at: [x, y, z] }, () => {
    b.stoneBase(1.5, 1.5, 0.9, P.ishigaki, { style: 'kirikomi', batter: 0.12, stone: 0.7, deck: false });
    b.box(1.25, 0.25, 1.25, tint(P.ishigaki, 0.06), { at: [0, 0.9, 0] });
    b.cyl(0.62, 2.5, tint(P.ishigaki, 0.02), { at: [0, 1.15, 0], rTop: 0.46, segs: 4, rotY: Math.PI / 4 });
    b.box(1.3, 0.2, 1.3, tint(P.ishigaki, 0.06), { at: [0, 3.65, 0] });
    const w = 0.82;
    boxes(b, [-1, 1].flatMap((s) => [-1, 1].map((t) => [(s * w) / 2, 3.85, (t * w) / 2, 0.1, 0.95, 0.1] as Bx)), P.sugiBoard);
    b.box(w - 0.04, 0.8, w - 0.04, P.windowLit, { at: [0, 3.92, 0], jitter: false });
    boxes(b, [[0, 4.3, 0, w + 0.06, 0.04, w + 0.06], [0, 3.9, 0, 0.05, 0.85, w + 0.06], [0, 3.9, 0, w + 0.06, 0.85, 0.05]], P.sugiBoard);
    b.curvedRoof(w, w, 0.62, P.ibushiTile, { at: [0, 4.78, 0], form: 'pyramid', sides: 4, overhang: 0.42, sag: 0.25, upturn: 0.06, sweep: 1, finial: 0.35, segs: 2, ridgeH: 0.1, ridgeW: 0.12 });
  });
  b.light([x, y, z], 7, 0xffa040);
  b.collider(1.7, 1.7, { at: [x, 0, z] });
}

/** Ichiban-maru, the first steamer on the lake: a small wooden paddle boat with a tall thin funnel. Bow at local +X. */
function paddleSteamer(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const w = WATER;
    const j = { jitter: false as const };
    b.group({ at: [x, 0, z] }, () => {
      hull(b, [
        [-7.0, 0.75, 0.3, w - 0.1, w + 1.05],
        [-4.5, 1.25, 0.8, w - 0.45, w + 0.85],
        [2.5, 1.25, 0.8, w - 0.45, w + 0.85],
        [5.4, 0.8, 0.35, w - 0.4, w + 1.0],
        [7.6, 0.08, 0.04, w + 0.1, w + 1.35],
      ], P.lacquerBlack, { deck: 0.1, deckColor: P.hinokiAged, rim: P.white });
      // the paddle boxes, half round, amidships on each side, with the wheels under them
      b.sym((s) => {
        b.vault(2.8, 0.75, P.white, { at: [-0.2, w + 0.55, s * 1.62], axis: 'z', squash: 0.85, segs: 10, ...j });
        b.vault(2.0, 0.78, P.bengara, { at: [-0.2, w + 0.6, s * 1.62], axis: 'z', squash: 0.8, segs: 8, ...j });
        b.box(3.2, 0.12, 0.8, P.sugiBoard, { at: [-0.2, w + 0.45, s * 1.62], ...j });
        for (let i = 0; i < 4; i++) b.box(0.1, 2.1, 0.6, P.bengara, { at: [-0.2, w + 0.55, s * 1.62], rot: [0, 0, (i * Math.PI) / 4], ...j });
      });
      // the funnel, stayed; the engine casing; a deck-house aft under an awning; one mast forward
      b.box(2.0, 0.7, 1.4, P.sugiBoard, { at: [0.2, w + 0.75, 0], ...j });
      b.cyl(0.24, 4.3, P.black, { at: [0.5, w + 1.4, 0], segs: 8, ...j });
      b.cyl(0.32, 0.22, P.black, { at: [0.5, w + 5.6, 0], segs: 8, ...j });
      b.cyl(0.26, 0.4, P.bengara, { at: [0.5, w + 4.5, 0], segs: 8, ...j });
      b.box(3.2, 1.55, 1.7, P.white, { at: [-3.4, w + 0.75, 0], ...j });
      b.box(3.7, 0.1, 2.2, P.sugiBoard, { at: [-3.4, w + 2.3, 0], ...j });
      boxes(b, [-1, 0, 1].flatMap((k) => [-1, 1].map((s) => [-3.4 + k, w + 1.35, s * 0.86, 0.5, 0.5, 0.05] as Bx)), P.windowDark);
      b.cyl(0.09, 5.6, P.hinokiAged, { at: [4.2, w + 0.8, 0], rTop: 0.05, segs: 5, ...j });
      for (const p of [-6.6, 7.2]) b.beam([4.2, w + 6.3, 0], [p, w + 1.3, 0], 0.03, 0.03, P.black, j);
      b.box(0.03, 0.55, 0.9, P.white, { at: [-6.95, w + 2.1, 0.45], ...j });
      b.box(0.05, 1.6, 0.05, P.hinokiAged, { at: [-6.95, w + 1.05, 0], ...j });
    });
  });
}

export const castleHarbour: BuildingDef = {
  id: 'castle-harbour',
  name: 'Castle-town harbour',
  style: 'Early Edo harbour works',
  date: 'c. 1610',
  summary:
    'When the castle town was laid out beside the lake, a harbour was laid out with it. Instead of a beach there is now a basin walled in stone by the same masons who built the castle, deep enough for a laden boat to lie at the quay and sheltered from the north-west wind of winter. ' +
    'The domain’s officers in the tiled office checked cargoes and passengers, tax rice waited in the plastered warehouse to be shipped to Otsu, and the lord’s own boats had sheds of their own. ' +
    'The harbours of Hikone domain were at Matsubara, Maibara and Nagahama, known together as the three harbours of Hikone, and for much of the period they were in dispute with the boatmen of Otsu over who might carry what.',
  materials: ['fieldstone fitted dry', 'cedar and pine', 'grey clay tiles', 'white lime plaster', 'charred cedar boards'],
  modelledOn:
    'Generic, in the manner of the three harbours of Hikone domain (Matsubara, Maibara and Nagahama), of which little is left to see. The cargo boat follows the full-size reconstruction in the Lake Biwa Museum, about 17 m long. The stone light is of a kind that still stands on the lake shore at Otsu, where the one from the ferry landing at Ishiba is dated 1845; a harbour light of 1610 would have been plainer',
  influences: ['castle-town'],
  lookFor: [
    { label: 'Stone basin', note: 'Walls of split stone fitted without mortar and leaning slightly back, as on the castle. The moles leave one narrow mouth to the lake.', at: [-3.0, -0.9, -2.45] },
    { label: 'Lake cargo boat (maruko-bune)', note: 'Built only on this lake: half a cedar log runs along each side at the waterline, and the bow is made of staves, like a barrel. There were more than 1,300 of them at the height of the trade.', at: [15.0, 0.3, -4.0] },
    { label: 'Harbour light (joyato)', note: 'A lamp of rapeseed oil behind paper panes on a stone tower at the end of the mole, lit every night to show boats the mouth.', at: [6.2, 4.6, -13.8] },
    { label: 'Boat sheds', note: 'Roofs on posts standing in the water, where the lord’s boats lay out of the sun and rain.', at: [-14.6, 3.6, -9.8] },
    { label: 'Warehouse', note: 'Thick clay walls under white plaster, with plastered door leaves, keep out fire and damp; charred boards protect the foot from the weather.', at: [13.0, 3.9, 8.6] },
  ],
  revisions: [
    { year: 1869, note: 'In the spring of 1869 the first steamer on the lake began to run between Otsu and the northern shore: Ichiban-maru, “Number One”, a small paddle boat built for the domain of Daishoji on the northern sea. Boatmen and innkeepers tried to stop it, and others soon copied it. It is shown at a new timber pier; its exact appearance here is a guess.' },
  ],
  build(b) {
    const packed = mix(P.earth, P.gravel, 0.5);
    basin(b);
    boatSheds(b);
    b.box(HX * 2, 0.04, HZ - 0.4, packed, { at: [0, 0, (HZ + 0.4) / 2], jitter: false });
    office(b, -1.6, 6.2);
    warehouse(b, 13.0, 5.4);
    harbourLight(b, 6.2, 0.25, -HZ + 1.2);

    // ---- the front: a boarded wall with a roofed gate for carts and packhorses, open for the day
    b.plasterWall(16.2, 1.9, { at: [-13.9, 0, 14.4], boards: P.yakisugi, boardsTo: 0.55 });
    b.plasterWall(16.2, 1.9, { at: [13.9, 0, 14.4], boards: P.yakisugi, boardsTo: 0.55 });
    const gate: Bx[] = [];
    for (const s of [-1, 1]) gate.push([s * 2.4, 0, 14.4, 0.32, 3.2, 0.32], [s * 2.4, 0, 13.4, 0.2, 2.5, 0.2], [s * 4.1, 0, 14.4, 2.9, 2.1, 0.12]);
    gate.push([0, 2.75, 14.4, 6.4, 0.32, 0.3]);
    boxes(b, gate, P.sugiBoard, { under: true });
    b.chidori(1.5, 6.6, 0.55, P.ibushiTile, { at: [0, 3.1, 14.2], facing: '+x', barge: P.sugiBoard, gegyo: false, wall: null, thick: 0.1 });
    b.sym((s) => b.box(0.1, 2.5, 1.9, P.sugiBoard, { at: [s * 2.15, 0.08, 13.3], jitter: false }));
    b.collider(16.2, 0.6, { at: [-13.9, 0, 14.4] });
    b.collider(16.2, 0.6, { at: [13.9, 0, 14.4] });
    b.collider(9.6, 9.8, { at: [-14.6, 0, -4.5] });

    // ---- cargo and people
    bales(b, [4.6, 0.04, 0.9], 7, 3, 1);
    bales(b, [9.2, 0.04, 0.9], 4, 2, 1);
    b.group({ at: [-17.4, 0.04, 5.8] }, () => {
      // masts, spars and oars under a lean-to; stone anchors and tubs
      boxes(b, [[-2.6, 0, -1, 0.14, 2.3, 0.14], [2.6, 0, -1, 0.14, 2.3, 0.14], [-2.6, 0, 1, 0.14, 2.7, 0.14], [2.6, 0, 1, 0.14, 2.7, 0.14]], P.sugiBoard);
      b.beam([0, 2.35, -1.5], [0, 2.8, 1.4], 6.2, 0.09, P.kokera);
      b.loose(() => { for (let i = 0; i < 4; i++) b.log(0.13, 5.6, tint(P.hinokiAged, i * 0.02), { at: [0.1 * i, 0.3 + (i % 2) * 0.26, -0.5 + i * 0.3], segs: 5 }); });
    });
    b.loose(() => { for (const [x, z] of [[-9.0, 2.6], [-8.0, 3.0]] as const) b.cyl(0.42, 0.6, P.hinokiAged, { at: [x, 0.04, z], segs: 8 }); });
    packhorse(b, [2.4, 0.04, 11.2], -Math.PI / 2 + 0.2);
    people(b, [[5.8, 0.04, 2.1], [1.7, 0.04, 11.0], [-1.0, 0.04, 1.6], [10.8, 0.04, -0.4], [-5.6, 0.04, 11.6]], [P.norenIndigo, P.norenBrown, P.cladGrey, P.reed]);
    pine(b, 6.5, [-19.2, 0, 11.4], { seed: 4, rotY: 0.6 });
    pine(b, 5.0, [-9.6, 0, 11.6], { seed: 7, rotY: 2.8 });
    
    // ---- boats: one loading at the quay, a ferry boat at the foot of the steps
    marukoBune(b, 10.0, -4.6, 0, { load: true });
    smallBoat(b, [16.6, WATER - 0.2, -8.0], 2.6, { L: 6.2 });
    // the revision is built last: until 1869 a second cargo boat setting out under sail, then the steamer at its pier
    if (!b.since(1869)) marukoBune(b, -0.8, -9.6, 0, { sail: true });
    else {
      paddleSteamer(b, -0.6, -9.9);
      const pier: Bx[] = [[-3.6, -0.02, -4.0, 1.7, 0.12, 4.0], [-1.6, -0.02, -6.9, 9.0, 0.12, 1.8]];
      boxes(b, pier, P.sugiBoard, { under: true });
      const pile: Bx[] = [];
      for (const z of [-3.6, -5.2]) for (const s of [-1, 1]) pile.push([-3.6 + s * 0.75, BED, z, 0.2, -BED + 0.02, 0.2]);
      for (const x of [-5.9, -3.0, -0.1, 2.7]) for (const s of [-1, 1]) pile.push([x, BED, -6.9 + s * 0.8, 0.22, -BED + (s < 0 ? 0.9 : 0.02), 0.22]);
      boxes(b, pile, P.oakDark);
      b.deck(1.7, 4.2, 0.1, { at: [-3.6, 0, -4.0] });
      b.deck(9.0, 1.8, 0.1, { at: [-1.6, 0, -6.9] });
      b.figure({ at: [-0.4, 0.1, -6.8], color: P.black });
      b.figure({ at: [1.0, 0.1, -7.0], color: P.norenBrown });
    }
  },
};
