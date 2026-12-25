import { P, bays, bracketBandHeight, mix, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import { CL_X, EARLY, HAKUHO_PAGODA, HAKUHO_PAGODA_AT, SIDES, Tri, barWindow, bonsho, cloisterFront, onSide, pagoda, plankDoors, posts, ringPts, walk } from './shared';

const KZ = -8.2, PLAT = 1.2, H = 4.3;
const xs = bays([3.0, 3.3, 3.6, 4.0, 3.6, 3.3, 3.0]), zs = bays([2.9, 2.9, 2.9, 2.9]);
const W = 23.8, D = 11.6;
const br = { size: 0.5, tiers: 3 as const, xs, zs, perBay: 0 };
const ROOF_Y = PLAT + H + bracketBandHeight(br);

export const tangHall: BuildingDef = {
  id: 'tang-hall',
  name: 'Temple with a Tang-style golden hall',
  style: 'Nara (Tenpyo)',
  date: 'c. 760',
  summary:
    'The precinct refounded on the pattern of the great temples of Nara, themselves built on that of Tang China. ' +
    'The old pagoda is kept, but the golden hall moves to the middle line and becomes the chief building: seven bays wide under one low hipped roof, with an open row of columns in front where the officiants stood. ' +
    'Bracket sets of three steps carry the eaves nearly three metres out, a stage beyond the simple arms of a century before. Behind are a larger lecture hall, a bell tower and a log-built treasure store. ' +
    'Temples of this rank leaned on the state and on their fields; as both failed in the ninth and tenth centuries, many in the provinces were not rebuilt when they burnt.',
  materials: ['timber, painted red', 'white plaster', 'grey clay tiles', 'granite platforms', 'bronze'],
  modelledOn:
    'The golden hall is a much reduced version of that of Toshodai-ji, Nara (late eighth century): seven bays by four, hipped, with its front row of columns open. The roof is kept low, as the original is thought to have been before it was raised in later repairs. No hall of this date stands in Omi.',
  lookFor: [
    { label: 'Open front row of columns', note: 'The first row stands free of the wall; each column swells slightly below the middle, and the bays narrow from the centre to the ends.', at: [-5.1, 3.4, KZ + D / 2 + 0.3] },
    { label: 'Three-stepped brackets (mitesaki)', note: 'Block and arm repeated three times, each step further out, so that the eave can reach far beyond the wall.', at: [2.0, ROOF_Y - 0.7, KZ + D / 2 + 1.2] },
    { label: 'Hipped roof with owl-tail finials (shibi)', note: 'Four plain slopes, the highest form of roof, with a curled fin of tile at each end of the ridge.', at: [6.2, ROOF_Y + 4.6, KZ] },
    { label: 'The pagoda of the older temple', note: 'Kept from the foundation of a century before: its brackets are simpler and its storeys narrow sharply.', at: [HAKUHO_PAGODA_AT[0], 7, HAKUHO_PAGODA_AT[2] + 2.6] },
    { label: 'Log-built store (azekura)', note: 'Three-sided timbers laid like a log cabin on tall posts, for the temple’s treasures and scriptures; the Shoso-in at Nara is the great survivor.', at: [18.8, 3.2, -21.6] },
  ],
  influences: ['grid-capital', 'tang-hall'],
  build(b) {
    const red = EARLY.red, tile = EARLY.tile, white = EARLY.plaster;
    b.box(CL_X * 2 - 3, 0.05, 32, EARLY.court, { at: [0, 0, 9] });
    pagoda(b, HAKUHO_PAGODA_AT, HAKUHO_PAGODA);
    b.collider(9.6, 9.6, { at: HAKUHO_PAGODA_AT });
    cloisterFront(b, -9);
    // the walks now turn in to meet the sides of the golden hall
    b.sym((s) => walk(b, s * (W / 2 + 1.6), -9, s * (CL_X + 1.2), -9, '-z'));

    // ---- the golden hall
    b.group({ at: [0, 0, KZ] }, () => {
      b.terrace(W + 3.4, D + 3.4, PLAT, EARLY.stone, { stairs: [{ side: '+z', w: 11 }, '-z'], stairW: 3.2, top: tint(EARLY.stone, 0.03) });
      const bd = 8.7; // the body stands behind the open front row
      b.box(W, H, bd, white, { at: [0, PLAT, -1.45] });
      const front: [number, number][] = xs.map((x) => [x, D / 2]);
      posts(b, front, 0.29, PLAT, H, red, 10, 0.05);
      posts(b, [...ringPts(xs, zs.slice(0, 4))], 0.25, PLAT, H, red, 7);
      b.box(W + 0.34, 0.34, 0.3, red, { at: [0, PLAT + H - 0.34, D / 2] });
      b.box(W + 0.3, 0.34, bd + 0.3, red, { at: [0, PLAT + H - 0.34, -1.45] });
      b.sym((s) => b.box(0.28, 0.34, 3, red, { at: [(s * W) / 2, PLAT + H - 0.34, D / 2 - 1.4] }));
      b.box(W + 0.26, 0.2, bd + 0.26, red, { at: [0, PLAT, -1.45] });
      b.group({ at: [0, 0, zs[3]] }, () => {
        for (const x of [-7.05, -3.8, 0, 3.8, 7.05]) plankDoors(b, x, PLAT + 0.2, x ? 2.6 : 3.1, 2.9, tint(red, 0.03), tint(red, -0.05));
        for (const x of [-10.35, 10.35]) barWindow(b, x, PLAT + 1.35, 1.8, 1.35, red);
      });
      b.group({ at: [0, 0, zs[0]], rotY: Math.PI }, () => {
        plankDoors(b, 0, PLAT + 0.2, 3.0, 2.9, tint(red, 0.03), tint(red, -0.05));
        for (const x of [-7.05, -3.8, 3.8, 7.05]) barWindow(b, x, PLAT + 1.35, 1.9, 1.35, red);
      });
      for (const s of [1, -1]) b.group({ at: [(s * W) / 2, 0, zs[2]], rotY: (s * Math.PI) / 2 }, () => barWindow(b, s * 1.45, PLAT + 1.35, 1.7, 1.35, red));
      b.bracketBand(W, D, red, { at: [0, PLAT + H, 0], ...br });
      // between the sets, short struts with a block, on white plaster
      const bh = bracketBandHeight(br);
      b.box(W - 0.1, bh, D - 0.1, white, { at: [0, PLAT + H, 0] });
      const S = new Tri();
      for (let i = 0; i < 7; i++) {
        const c = (xs[i] + xs[i + 1]) / 2;
        for (const z of [D / 2, -D / 2]) S.box(c - 0.1, c + 0.1, PLAT + H, PLAT + H + bh * 0.62, z - 0.12, z + 0.12);
      }
      S.put(b, red);
      b.curvedRoof(W, D, 3.7, tile, {
        at: [0, ROOF_Y, 0], form: 'hip', overhang: 2.9, drop: 0.75, sag: 0.18, upturn: 0.32, sweep: 1, reach: 0.4, horn: 0, segs: 4,
        ridgeEnds: 'owl', ridgeH: 0.52, ridgeW: 0.42, ridgeColor: EARLY.tileRidge, soffit: red, ribs: 0.75, ribColor: tint(tile, 0.05),
      });
    });
    b.collider(W, 8.7, { at: [0, 0, KZ - 1.45] });

    // ---- the lecture hall, close behind: broad, plain, hip-and-gable
    b.group({ at: [0, 0, -24.9] }, () => {
      const w = 23.6, d = 8, h = 3.7, base = 0.6;
      const lx = bays([3.2, 3.4, 3.4, 3.6, 3.4, 3.4, 3.2]), lz = bays([2.6, 2.8, 2.6]);
      b.terrace(w + 2.4, d + 1.8, base, EARLY.stone, { stairs: ['+z'], stairW: 3.4 });
      b.box(w, h, d, white, { at: [0, base, 0] });
      posts(b, ringPts(lx, lz), 0.2, base, h, red);
      b.box(w + 0.24, 0.26, d + 0.24, red, { at: [0, base + h - 0.26, 0] });
      for (const s of SIDES) {
        onSide(b, s, w, d, () => {
          if (s === '+x' || s === '-x') return barWindow(b, 0, base + 1.2, 1.7, 1.1, red);
          for (const x of [-6.9, 0, 6.9]) plankDoors(b, x, base, 2.5, 2.7, tint(red, 0.03), tint(red, -0.05));
          for (const x of [-10.2, -3.5, 3.5, 10.2]) barWindow(b, x, base + 1.2, 1.9, 1.1, red);
        });
      }
      b.curvedRoof(w, d, 3.0, tile, { at: [0, base + h + 0.1, 0], overhang: 1.9, drop: 0.55, gableAt: 0.36, verge: 0.8, sag: 0.18, upturn: 0.2, sweep: 1, horn: 0, segs: 3, ridgeEnds: 'oni', ridgeH: 0.46, ridgeColor: EARLY.tileRidge, soffit: red, barge: red, gegyo: false, wall: white });
      b.collider(w, d, { at: [0, 0, -24.9] });
    });

    // ---- the log-built store on posts (east), the bell tower (west)
    b.group({ at: [18.8, 0, -22.4] }, () => {
      const log = P.hinokiAged;
      b.raisedFloor(5.0, 4.2, 1.9, log, { r: 0.18, stones: EARLY.stone, xs: [-2.1, 0, 2.1], zs: [-1.7, 1.7] });
      for (let i = 0; i < 7; i++) {
        const k = i % 2 ? 0.06 : -0.04;
        b.box(4.5 + k, 0.32, 3.7 - k, tint(log, i % 2 ? 0.03 : -0.05), { at: [0, 1.9 + i * 0.32, 0], jitter: false });
      }
      b.panel(1.0, 1.6, tint(log, -0.12), { at: [0, 1.98, 1.87], facing: '+z', depth: 0.1 });
      b.curvedRoof(4.5, 3.7, 1.7, tile, { at: [0, 4.2, 0], form: 'hip', overhang: 0.95, drop: 0.3, sag: 0.15, upturn: 0.1, sweep: 1, horn: 0, segs: 2, ridgeEnds: 'oni', ridgeH: 0.32, ridgeColor: EARLY.tileRidge, soffit: log });
      b.collider(4.5, 3.7);
    });
    b.group({ at: [-18.8, 0, -22.4] }, () => {
      b.box(5.2, 0.5, 4.6, EARLY.stone);
      b.box(3.8, 2.4, 3.2, white, { at: [0, 0.5, 0] });
      const px = [-1.9, 1.9], pz = [-1.6, 1.6];
      posts(b, ringPts(px, pz), 0.16, 0.5, 5.0, red);
      b.panel(1.0, 1.8, red, { at: [0, 0.5, 1.6], facing: '+z' });
      b.box(5.0, 0.18, 4.4, red, { at: [0, 2.9, 0] });
      for (const y of [3.5, 3.8]) for (const s of [-1, 1]) {
        b.box(5.0, 0.08, 0.08, red, { at: [0, y, s * 2.15] });
        b.box(0.08, 0.08, 4.4, red, { at: [s * 2.45, y, 0] });
      }
      b.box(4.1, 0.24, 3.5, red, { at: [0, 5.26, 0] });
      bonsho(b, [0, 3.6, 0], 1.4, mix(P.bronze, P.copperGreen, 0.3));
      b.curvedRoof(3.8, 3.2, 1.7, tile, { at: [0, 5.5, 0], overhang: 1.3, drop: 0.4, gableAt: 0.34, verge: 0.5, sag: 0.16, upturn: 0.14, sweep: 1, horn: 0, segs: 2, ridgeEnds: 'oni', ridgeH: 0.32, ridgeColor: EARLY.tileRidge, soffit: red, barge: red, gegyo: false, wall: white });
      b.collider(3.8, 3.2);
    });
    // a bronze lantern on the middle line
    stoneLantern(b, 'kasuga', [0, 0.05, 9], { h: 2.6, color: mix(P.bronze, P.copperGreen, 0.4), lit: true });
    for (const [x, z, h] of [[9, 14, 6.5], [15.5, 7, 7.5]]) b.tree(h, { at: [x, 0, z], kind: 'round', color: mix(P.leafDark, P.leaf, 0.4) });
  },
};
