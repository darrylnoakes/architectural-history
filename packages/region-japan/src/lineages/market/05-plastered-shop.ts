import { P, curvedRoofHeight, pine, stoneLantern, tint, utilityPole, type Builder, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { FRONT, MARKS, bicycle, lantern, shopMark, strokes, well } from './shared';

/*
 * The tiled shop-house. The house, its fire walls, the garden wall and the storehouses are the same in
 * every year; the right-hand front bays, the lamp, the pole and the paving are the revisions (built last,
 * without jitter).
 */

const KEN = 1.97;
const ZF = FRONT;
const X0 = -12.54; // the left wall of the shop
const N = 8;
const W = N * KEN; // 15.76
const XC = X0 + W / 2;
const X1 = X0 + W; // 3.22
const D = 10.4;
const ZB = ZF - D;
const H1 = 2.75;
const EAVE = 4.55;
const RISE = 2.75;
const bay = (i: number) => X0 + (i + 0.5) * KEN;

/** The raised, plastered gable wall that stands above the roof at the end of a house, with a tiled coping and a flank running out under the eave. */
function udatsu(b: Builder, x: number): void {
  const half = D / 2 + 0.72;
  const up = 0.5;
  const y0 = EAVE - 0.3 + up;
  const top = EAVE + RISE + 0.28 + up;
  const zc = (ZF + ZB) / 2;
  b.extrude([[-D / 2, 0], [D / 2, 0], [D / 2, H1 + 0.55], [half, H1 + 0.55], [half, y0], [0, top], [-half, y0], [-half, H1 + 0.55], [-D / 2, H1 + 0.55]], 0.3, P.shikkui, { at: [x, 0, zc], rotY: Math.PI / 2 });
  for (const k of [-1, 1]) {
    b.beam([x, y0 + 0.06, zc + k * (half + 0.08)], [x, top + 0.06, zc], 0.46, 0.13, P.ibushiTile);
    b.beam([x, y0 + 0.17, zc + k * (half + 0.08)], [x, top + 0.17, zc], 0.17, 0.12, P.ibushiTileOld);
    b.box(0.3, 0.34, 0.1, P.ibushiTileOld, { at: [x, y0 - 0.02, zc + k * (half + 0.12)] });
  }
}

/** A storehouse (kura): thick white plaster over an earth wall, charred boards round the foot, a tiled roof, a heavy door on the side `door`. */
function kura(b: Builder, x: number, z: number, w: number, d: number, h: number, door: 1 | -1): void {
  const ridgeX = w >= d;
  b.box(w + 0.35, 0.4, d + 0.35, P.ishigaki, { at: [x, 0, z] });
  b.box(w, h, d, P.shikkui, { at: [x, 0.4, z] });
  b.box(w + 0.1, 1.5, d + 0.1, P.yakisugi, { at: [x, 0.4, z] });
  b.box(w + 0.14, 0.09, d + 0.14, P.oakDark, { at: [x, 1.88, z] });
  b.box(w + 0.26, 0.22, d + 0.26, P.shikkui, { at: [x, 0.4 + h - 0.2, z] });
  b.curvedRoof(w, d, 0.3 * Math.min(w, d), P.ibushiTile, { at: [x, 0.4 + h, z], form: 'xuanshan', ridge: ridgeX ? 'x' : 'z', mukuri: 0.05, overhang: 0.55, verge: 0.32, thick: 0.13, segs: 2, ridgeEnds: 'oni', ridgeH: 0.32, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.shikkui, wall: P.shikkui });
  const f = z + (door * d) / 2;
  const o = door > 0 ? '+z' : '-z';
  b.panel(1.5, 2.15, P.timberBlack, { at: [x, 0.45, f + door * 0.05], facing: o, depth: 0.05 });
  b.sym((s) => b.box(0.8, 2.2, 0.2, P.shikkui, { at: [x + s * 1.18, 0.45, f + door * 0.16] }));
  for (const k of [1, -1]) {
    const zz = z + (k * d) / 2;
    b.panel(0.7, 0.75, P.timberBlack, { at: [x, h - 0.75, zz], facing: k > 0 ? '+z' : '-z', depth: 0.05 });
    b.box(1.3, 0.09, 0.42, P.ibushiTile, { at: [x, h + 0.08, zz + k * 0.2], rot: [k * 0.35, 0, 0] });
    b.box(0.5, 0.8, 0.12, P.shikkui, { at: [x + 0.62, h - 0.78, zz + k * 0.07] });
  }
}

export const plasteredShop: BuildingDef = {
  id: 'plastered-shop',
  name: 'Tiled and plastered shop-house',
  style: 'Late Edo',
  date: 'c. 1760',
  summary:
    'The house of a merchant who had done well, probably by trading in distant provinces while his family stayed here. The light pantile had made a tiled roof affordable, and fear of fire made it wise: tile above, thick lime plaster over the upper storey and the eaves, and a raised plastered wall at each end to hold off a neighbour’s fire. ' +
    'Below, the front is still timber, now a fine lattice that lets the clerks see out and nobody see in. ' +
    'It is a quiet, low front, as rank demanded; the money is behind it, in the reception rooms, the garden and the white storehouses.',
  materials: ['cypress and cedar', 'bengara red-brown stain', 'white lime plaster', 'grey pantiles', 'charred boards', 'stone'],
  modelledOn: 'Generic, after the merchants’ streets of Omihachiman and Hino, where tiled houses with lattice fronts, plastered slot windows and pines looking over the garden wall still stand, many of them of the nineteenth century.',
  revisions: [
    { year: 1892, note: 'Two bays of the lattice were taken out for a glass show-case, plate glass being still an imported luxury, and an oil lamp in a glass box was hung over the front.' },
    { year: 1926, note: 'Electric light, first seen in the province at Otsu in 1897, had reached the street; now a pole stood at the kerb with a street lamp on it, enamelled signs were nailed to the front, and the shop delivered by bicycle.' },
    { year: 1999, note: 'The street was widened and repaved, the wires were put away, and the houses along it were restored or rebuilt with lattice and white plaster in the Edo manner, as on Yumekyobashi Castle Road in Hikone, where the work began in 1985. The shop now sells to visitors.' },
  ],
  lookFor: [
    { label: 'Raised fire wall (udatsu)', note: 'A plastered gable wall carried up through the roof with its own tiled coping. It cost a good deal, and to be unable to “raise one’s udatsu” still means to get nowhere in life.', at: [3.14, 6.6, 9.6] },
    { label: 'Slot windows (mushiko-mado)', note: 'The low upper storey is lit through thick plastered bars, which burn less easily than wood.', at: [-7.7, 4.0, 11.8] },
    { label: 'Fine lattice (koshi)', note: 'Thin upright bars stained with bengara, a red iron oxide mixed with soot: from inside you can see out, from the street hardly in.', at: [-10.6, 1.7, 12.1] },
    { label: 'Folding bench', note: 'A bench that folds up against the lattice, for showing goods and for sitting out on summer evenings.', at: [-9.2, 0.6, 12.6] },
    { label: 'Pine over the wall (mikoshi-no-matsu)', note: 'A trained pine leaning over the garden wall to the street, a mark of the merchant houses of Omihachiman.', at: [8.0, 4.4, 10.4] },
    { label: 'White storehouses (kura)', note: 'Walls of earth up to about 30 cm thick under lime plaster, with doors that close like a safe’s: stock, deeds and heirlooms went in when the fire bell rang.', at: [8.6, 4.2, -5.4] },
  ],
  influences: ['pantile'],
  build(b) {
    const wood = b.pick([P.bengara, tint(P.bengara, -0.05), P.oakDark]);
    const cloths = [P.norenIndigo, P.norenBrown, P.kawaraBrown, P.doorGreen];
    const cloth = b.variant === 0 ? P.norenIndigo : b.pick(cloths);
    const mark = b.variant === 0 ? 'ring' : b.pick(MARKS);
    const signSeed = Math.floor(b.rand() * 50);
    const pineSeed = 2 + Math.floor(b.rand() * 5);

    // ---- the ground of the plot: beaten earth, and a strip of stone under the eaves
    b.box(25.6, 0.03, 24.2, tint(P.gravel, -0.02), { at: [0, 0, -0.6], jitter: false });

    // ---- the house: body, white upper storey, tiled roof between the two fire walls
    b.box(W - 0.2, EAVE, D, P.jurakuWall, { at: [XC, 0, (ZF + ZB) / 2] });
    b.box(W - 0.2, EAVE - H1 - 0.05, 0.14, P.shikkui, { at: [XC, H1 + 0.05, ZF] });
    b.box(W - 0.2, 1.0, 0.1, P.sugiBoard, { at: [XC, 0, ZB - 0.03] });
    const roof: CurvedRoofOpts = { form: 'xuanshan', ridge: 'x', mukuri: 0.08, overhang: 0.72, verge: 0.02, thick: 0.14 };
    b.curvedRoof(W - 0.2, D, RISE, P.ibushiTile, { at: [XC, EAVE, (ZF + ZB) / 2], ...roof, segs: 3, ridgeEnds: 'none', ridgeH: 0.4, ridgeW: 0.28, ridgeColor: P.ibushiTileOld, soffit: P.shikkui });
    udatsu(b, X0);
    udatsu(b, X1);
    b.sym((s) => b.box(0.08, 1.7, D - 0.1, P.yakisugi, { at: [s > 0 ? X1 + 0.17 : X0 - 0.17, 0.1, (ZF + ZB) / 2] }));
    // a smoke vent (kemuri-dashi) over the kitchen passage
    const vy = EAVE + curvedRoofHeight(D, RISE, 1.5, roof);
    b.box(1.5, 0.75, 1.1, P.sugiBoard, { at: [bay(6.6), vy - 0.25, (ZF + ZB) / 2 - 1.5] });
    b.gable(1.5, 1.1, 0.32, P.ibushiTile, { at: [bay(6.6), vy + 0.5, (ZF + ZB) / 2 - 1.5], overhang: 0.25, thick: 0.1 });
    // ---- the front pent roof of tile
    b.eaveSkirt(W - 0.3, D, 1.12, 0.46, P.ibushiTile, { at: [XC, H1 - 0.15, (ZF + ZB) / 2], only: ['+z'], sag: 0, thick: 0.1, segs: 2, soffit: P.sugiBoard, rafters: 0.98 });
    // ---- slot windows
    for (const i of [0.5, 2.5, 4.5, 6.5]) {
      b.lattice(2.0, 0.66, P.shikkui, { at: [bay(i), H1 + 0.72, ZF + 0.07], facing: '+z', preset: 'mushiko' });
    }
    // ---- the frame of the ground floor
    b.box(W - 0.3, 0.24, 0.24, wood, { at: [XC, H1 - 0.42, ZF + 0.04] });
    b.box(W - 0.3, 0.16, 0.34, P.ishigaki, { at: [XC, 0, ZF + 0.04] });
    for (const i of [0, 3, 5, 7, 8]) b.box(0.16, H1 - 0.4, 0.22, wood, { at: [Math.min(X1 - 0.25, Math.max(X0 + 0.25, X0 + i * KEN)), 0.1, ZF + 0.04] });
    // bays 0 to 2: the projecting lattice, over a boarded foot, with the bench before it
    b.box(3 * KEN - 0.4, 0.5, 0.3, wood, { at: [bay(1) + 0.05, 0.16, ZF + 0.12] });
    for (const i of [0, 1, 2]) b.lattice(KEN - 0.1, 1.62, wood, { at: [bay(i) + (i === 0 ? 0.1 : 0) - (i === 0 ? 0 : 0), 0.66, ZF + 0.18], facing: '+z', preset: 'koshi', cells: [14, 1], bar: 0.05, border: 0.07 });
    b.box(2.6, 0.06, 0.5, P.hinokiAged, { at: [bay(1.1), 0.46, ZF + 0.62] });
    for (const s of [-1, 1]) b.box(0.07, 0.46, 0.4, wood, { at: [bay(1.1) + s * 1.1, 0, ZF + 0.62] });
    // bays 3 and 4: the way into the shop, dark within, a floor edge and a screen
    b.box(2 * KEN - 0.2, H1 - 0.6, 0.06, P.black, { at: [X0 + 4 * KEN, 0.16, ZF + 0.02], jitter: false });
    b.box(2 * KEN - 0.2, 0.4, 0.2, P.hinokiAged, { at: [X0 + 4 * KEN, 0.16, ZF + 0.04] });
    b.lattice(KEN - 0.2, 1.5, wood, { at: [bay(3), 0.56, ZF + 0.05], facing: '+z', preset: 'shoji', lower: 0.2 });
    // bay 7: the passage door
    b.box(KEN - 0.35, H1 - 0.6, 0.08, P.sugiBoard, { at: [bay(7) - 0.05, 0.16, ZF + 0.04] });
    b.lattice(0.8, 1.7, wood, { at: [bay(7) + 0.25, 0.2, ZF + 0.08], facing: '+z', pattern: 'bars', backing: P.windowDark, cells: [6, 1], lower: 0.3 });
    // the signboard on the pent roof, under its own small roof, and one hung edge-on
    b.group({ at: [X0 + 4 * KEN, H1 + 0.12, ZF + 0.8] }, () => {
      b.box(2.5, 0.72, 0.09, P.keyaki);
      b.box(2.74, 0.09, 0.4, P.ibushiTile, { at: [0, 0.76, 0] });
      shopMark(b, mark, 0.46, P.gold, { at: [-0.86, 0.36, 0.05] });
      strokes(b, 1.5, 0.5, P.black, signSeed, { at: [0.35, 0.11, 0.05], n: 3 });
    });

    // ---- the back of the house: kitchen door, screens, a veranda to the yard under a tiled pent
    b.eaveSkirt(W - 0.3, D, 1.3, 0.5, P.ibushiTile, { at: [XC, H1 - 0.15, (ZF + ZB) / 2], only: ['-z'], sag: 0, thick: 0.1, segs: 2, soffit: P.sugiBoard });
    b.box(4 * KEN, 0.45, 0.95, P.hinokiAged, { at: [X0 + 4.6 * KEN, 0, ZB - 0.5] });
    for (const i of [2, 3, 4, 5, 6]) b.lattice(KEN - 0.2, 1.75, wood, { at: [bay(i), 0.45, ZB - 0.08], facing: '-z', preset: 'shoji', cells: [4, 5], lower: 0.18 });
    b.panel(1.4, 1.9, P.black, { at: [bay(7) - 0.1, 0.05, ZB - 0.08], facing: '-z', depth: 0.04 });
    for (const i of [2.5, 5]) b.lattice(1.4, 0.6, P.shikkui, { at: [bay(i), H1 + 0.7, ZB], facing: '-z', preset: 'mushiko' });

    // ---- the wing of reception rooms, behind the left bays, looking on to the garden court
    const wx = X0 + 3.0;
    b.box(5.6, 3.1, 6.2, P.jurakuWall, { at: [wx, 0, -2.3] });
    b.box(5.64, 0.9, 6.24, P.sugiBoard, { at: [wx, 0, -2.3] });
    b.curvedRoof(5.6, 6.2, 1.7, P.ibushiTile, { at: [wx, 3.1, -2.3], form: 'xuanshan', ridge: 'z', mukuri: 0.06, overhang: 0.55, verge: 0.4, thick: 0.13, segs: 2, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.22, ridgeColor: P.ibushiTileOld, wall: P.shikkui });
    b.box(0.95, 0.45, 5.6, P.hinokiAged, { at: [wx + 3.3, 0, -2.4] });
    for (const z of [-4.3, -2.4, -0.5]) b.lattice(1.75, 1.75, wood, { at: [wx + 2.82, 0.45, z], facing: '+x', preset: 'shoji', cells: [4, 5], lower: 0.18 });

    // ---- two white storehouses across the back
    kura(b, 8.8, -8.4, 7.0, 5.0, 4.7, 1);
    kura(b, -1.0, -9.6, 5.6, 4.2, 4.1, 1);
    // ---- the yard: well, wood stack, privy, back fence
    well(b, [2.4, 0.03, -3.6], P.oakSilver, { roof: P.ibushiTile });
    b.box(1.3, 2.0, 1.2, P.sugiBoard, { at: [-11.4, 0, -7.4] });
    b.gable(1.3, 1.2, 0.35, P.ibushiTile, { at: [-11.4, 2.0, -7.4], overhang: 0.2, thick: 0.1 });
    b.loose(() => { for (let r = 0; r < 3; r++) b.box(2.6, 0.28, 0.5, tint(P.bark, r * 0.03), { at: [-7.6, 0.03 + r * 0.28, -11.8] }); });
    b.plasterWall(25.2, 1.8, { at: [0, 0, -12.45], t: 0.3, footing: 0.25, color: P.shikkuiAged });
    b.plasterWall(22.4, 1.8, { at: [12.52, 0, -0.9], facing: '+x', t: 0.3, footing: 0.25, color: P.shikkuiAged });
    b.plasterWall(7.2, 1.8, { at: [-12.52, 0, -8.8], facing: '-x', t: 0.3, footing: 0.25, color: P.shikkuiAged });

    // ---- the garden wall to the street, boarded below, and the pine that looks over it
    const gw = 12.67 - (X1 + 0.15);
    b.plasterWall(gw, 2.15, { at: [X1 + 0.15 + gw / 2, 0, ZF - 0.05], t: 0.3, footing: 0.3, boards: P.yakisugi, boardsTo: 0.6 });
    pine(b, 6.0, [6.6, 0, 7.4], { seed: pineSeed, rotY: -0.5, lean: 0.32 });
    b.box(8.2, 0.05, 9.4, P.moss, { at: [8.1, 0.01, 6.0], jitter: false });
    for (const [x, z] of [[4.8, 2.4], [5.7, 3.3], [6.7, 4.0], [7.9, 4.3], [9.1, 4.0]] as const) b.cyl(0.36, 0.09, P.ishigaki, { at: [x, 0.03, z], segs: 7 });
    stoneLantern(b, 'yukimi', [10.4, 0.05, 6.4], { lit: true });
    for (const [x, z, r] of [[11.0, 5.0, 0.6], [11.4, 7.6, 0.8], [4.6, 8.6, 0.7], [9.4, 9.8, 0.75], [10.9, 2.6, 0.7]] as const) b.blob(r, r > 0.72 ? P.leafDark : P.hedge, { at: [x, r * 0.5, z], stretch: [1.15, 0.8, 1.05] });
    for (const [x, z, r] of [[9.9, 7.4, 0.42], [11.3, 6.2, 0.36]] as const) b.blob(r, P.ishigaki, { at: [x, r * 0.5, z], detail: 0 });
    b.tree(5.4, { at: [10.2, 0, 0.6], color: P.leafAutumn });

    // ================================================================ the revisions, built last
    const j = { jitter: false as const };
    const old = !b.since(1892) || b.since(1999);
    const sx = X0 + 6 * KEN;
    if (old) {
      // bays 5 and 6: the same lattice as on the left
      b.box(2 * KEN - 0.2, 0.5, 0.3, wood, { at: [sx, 0.16, ZF + 0.12], ...j });
      for (const i of [5, 6]) b.lattice(KEN - 0.12, 1.62, wood, { at: [bay(i), 0.66, ZF + 0.18], facing: '+z', preset: 'koshi', cells: [14, 1], bar: 0.05, border: 0.07, ...j });
    } else {
      // a glazed show-case standing forward of the posts
      b.box(2 * KEN - 0.3, 0.6, 0.7, P.oakDark, { at: [sx, 0.12, ZF + 0.4], ...j });
      b.box(2 * KEN - 0.34, 1.5, 0.1, P.cream, { at: [sx, 0.72, ZF + 0.14], ...j });
      b.box(2 * KEN - 0.3, 0.14, 0.72, P.oakDark, { at: [sx, 2.2, ZF + 0.4], ...j });
      for (let i = 0; i <= 3; i++) b.box(0.06, 1.5, 0.06, P.oakDark, { at: [sx - KEN + 0.2 + (i * (2 * KEN - 0.4)) / 3, 0.72, ZF + 0.71], ...j });
      b.loose(() => {
        for (const [i, c] of [P.bengara, P.norenIndigo, P.gold, P.leafDark, P.cream].entries()) {
          b.box(0.42, 0.5 + (i % 2) * 0.35, 0.05, c, { at: [sx - 1.4 + i * 0.7, 1.05, ZF + 0.24], ...j });
          b.box(0.5, 0.2, 0.3, tint(c, 0.05), { at: [sx - 1.4 + i * 0.7, 0.73, ZF + 0.44], ...j });
        }
      });
      b.box(2 * KEN - 0.5, 0.08, 0.05, P.windowLit, { at: [sx, 2.1, ZF + 0.3], ...j });
      b.light([sx, 0, ZF + 1.0], 3, 0xffd090);
    }
    // the shop curtain and the long curtain at the passage: renewed in 1999 in another colour
    const nc = b.since(1999) ? (cloth === P.norenBrown ? P.norenIndigo : P.norenBrown) : cloth;
    b.loose(() => b.noren(2 * KEN - 0.3, 0.75, nc, { at: [X0 + 4 * KEN, H1 - 1.16, ZF + 0.2], facing: '+z', crest: 'none', panels: 6 }));
    for (const k of [-1, 0, 1]) shopMark(b, mark, 0.4, P.shikkui, { at: [X0 + 4 * KEN + k * 1.2, H1 - 0.8, ZF + 0.36] });
    b.loose(() => b.noren(KEN - 0.5, 1.5, nc, { at: [bay(7) - 0.05, 0.85, ZF + 0.2], facing: '+z', crest: 'none', panels: 3 }));
    shopMark(b, mark, 0.75, P.shikkui, { at: [bay(7) - 0.05, 1.7, ZF + 0.36] });

    if (!b.since(1892)) {
      lantern(b, [X0 + 5 * KEN, H1 - 0.32, ZF + 0.62], { light: 3 });
    } else if (!b.since(1926)) {
      // an oil lamp in a glass box on an iron bracket
      b.box(0.05, 0.05, 0.9, P.castIron, { at: [X0 + 5 * KEN, H1 - 0.2, ZF + 0.6], ...j });
      b.cyl(0.14, 0.38, P.windowLit, { at: [X0 + 5 * KEN, H1 - 0.7, ZF + 0.95], rTop: 0.2, segs: 4, ...j });
      b.cone(0.26, 0.16, P.castIron, { at: [X0 + 5 * KEN, H1 - 0.32, ZF + 0.95], segs: 4, ...j });
      b.light([X0 + 5 * KEN, 0, ZF + 1.0], 4.5, 0xffb060);
    }
    if (b.since(1926) && !b.since(1999)) {
      // the electric age: a pole with a lamp, a glass globe at the door, enamelled signs, a bicycle
      utilityPole(b, 'timber', [3.9, 0, 12.2], Math.PI / 2, { h: 8, lamp: false });
      b.beam([3.9, 4.6, 12.2], [3.2, 4.9, 12.5], 0.05, 0.05, P.castIron, j);
      b.cone(0.26, 0.14, P.castIron, { at: [3.2, 4.72, 12.5], segs: 7, ...j });
      b.sphere(0.13, P.windowLit, { at: [3.2, 4.68, 12.5], segs: 6, ...j });
      b.light([3.2, 0, 12.7], 6, 0xffd9a0);
      b.box(0.05, 0.05, 0.9, P.castIron, { at: [X0 + 5 * KEN, H1 - 0.2, ZF + 0.6], ...j });
      b.sphere(0.2, P.windowLit, { at: [X0 + 5 * KEN, H1 - 0.45, ZF + 0.95], segs: 7, ...j });
      b.light([X0 + 5 * KEN, 0, ZF + 1.0], 5, 0xffd9a0);
      for (const [x, c] of [[3.75, P.doorBlue], [4.45, P.vendingRed], [5.15, P.doorYellow]] as const) {
        b.box(0.55, 1.05, 0.04, c, { at: [x, 1.0, ZF + 0.14], ...j });
        b.box(0.4, 0.12, 0.05, P.white, { at: [x, 1.7, ZF + 0.15], ...j });
        b.cyl(0.14, 0.05, P.white, { at: [x, 1.4, ZF + 0.15], segs: 9, rot: [Math.PI / 2, 0, 0], ...j });
      }
      bicycle(b, [7.6, 0.03, 12.35], 0.05);
    }
    if (b.since(1999)) {
      // new granite paving along the front, a lantern-shaped street lamp, planters, a stand of postcards
      b.box(25.8, 0.06, 1.25, P.granite, { at: [0, 0, 12.35], ...j });
      for (let i = 0; i < 12; i++) b.box(0.04, 0.065, 1.25, P.cladGrey, { at: [-11.8 + i * 2.15, 0, 12.35], ...j });
      b.box(0.14, 3.0, 0.14, P.timberBlack, { at: [5.2, 0.05, 12.6], ...j });
      b.box(0.4, 0.62, 0.4, P.windowLit, { at: [5.2, 3.05, 12.6], ...j });
      b.box(0.56, 0.1, 0.56, P.timberBlack, { at: [5.2, 3.67, 12.6], ...j });
      for (const k of [-1, 1]) b.box(0.05, 0.62, 0.42, P.timberBlack, { at: [5.2 + k * 0.2, 3.05, 12.6], ...j });
      b.light([5.2, 0, 12.6], 6, 0xffe0b0);
      for (const x of [8.2, 10.4]) {
        b.box(1.2, 0.45, 0.5, P.timberBlack, { at: [x, 0.05, 12.2], ...j });
        b.lasting(() => { b.box(1.05, 0.4, 0.4, P.leafDark, { at: [x, 0.48, 12.2], ...j }); });
      }
      b.loose(() => {
        b.box(0.5, 1.5, 0.4, P.hinokiAged, { at: [bay(4) + 0.6, 0.05, ZF + 0.75], ...j });
        for (const y of [0.7, 1.05, 1.35]) b.box(0.44, 0.2, 0.06, P.white, { at: [bay(4) + 0.6, y, ZF + 0.96], ...j });
      });
      lantern(b, [X0 + 5 * KEN, H1 - 0.32, ZF + 0.62], { light: 4 });
    }

    b.collider(W, D, { at: [XC, 0, (ZF + ZB) / 2] });
    b.collider(5.6, 6.2, { at: [wx, 0, -2.3] });
    b.collider(7, 5, { at: [8.8, 0, -8.4] });
    b.collider(5.6, 4.2, { at: [-1.0, 0, -9.6] });
    b.collider(gw, 0.4, { at: [X1 + 0.15 + gw / 2, 0, ZF - 0.05] });
    b.collider(25.2, 0.4, { at: [0, 0, -12.45] });
    b.collider(0.4, 22.4, { at: [12.6, 0, -0.9] });
  },
};
