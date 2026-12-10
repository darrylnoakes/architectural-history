import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { bicycle, flats, grille, pave } from './shared';

// stands alone on a plot 32 × 14: x from -16 to 16, z from -7 to 7
const L = 24; // the block: x from -12 to 12
const ZS = 5.0; // its south face (the front, with the balconies)
const ZN = -5.0; // its north face (the stair entries)
const PL = 0.45; // the plinth
const FH = 2.9; // storey height
const N = 6; // storeys
const TOP = PL + FH * N;
const STAIRS = [-6, 6];
const FLATS = [-9, -3, 3, 9];

type R = [number, number, number, number];

export const walkUp: BuildingDef = {
  id: 'walk-up',
  name: 'Six-storey walk-up',
  style: 'Commodity housing of the reform years',
  date: 'c. 1996',
  summary:
    'In the 1990s housing becomes something to buy: the allocation of flats by the work unit is wound down and ends in 1998, and developers build estates (xiaoqu) of walk-up blocks on the farmland outside the old town. ' +
    'This block of six storeys has two stair entries, each serving two flats a floor, on a concrete frame faced in white tile. Residents fit steel security grilles over every window and balcony, and air-conditioner boxes hang beside them. ' +
    'On top sits a grey pitched "hat" roof, of the kind the city came to require on blocks near the old town so that they would not look like flat concrete boxes beside its tiled roofs. A gatehouse and a bicycle shed complete the estate.',
  materials: ['reinforced concrete frame', 'white ceramic tile', 'cement render', 'steel security grilles', 'aluminium windows', 'grey concrete roof tiles'],
  modelledOn: 'Generic: the walk-up estates built round Suzhou and the other Jiangnan cities in the 1990s.',
  lookFor: [
    { label: 'Security grilles', note: 'Cages of steel bars over the windows and balconies, fitted by the owners themselves, on every floor.', at: [-9.7, PL + FH * 3 + 1.5, ZS + 1.4] },
    { label: '"Hat" roof', note: 'A pitched roof of grey tiles set on the flat top of the block, to fit it to the low tiled roofs of the old town.', at: [0, TOP + 1.6, 2.2] },
    { label: 'Air-conditioner boxes', note: 'Split air-conditioners spread through Chinese homes in the 1990s; their outdoor units hang on brackets on the facade.', at: [-1.0, PL + FH * 2 + 1.1, ZS + 0.3] },
    { label: 'Stair entry', note: 'Each stair serves two flats on every floor; there is no lift in a block of six storeys or fewer.', at: [-6, 2.4, ZN - 0.9] },
    { label: 'Gatehouse', note: 'Every estate is gated, with a guard at the entrance.', at: [14.3, 2.6, -2.0] },
  ],
  build(b) {
    const tile = b.pick([P.tileWhite, tint(P.tileWhite, -0.03), mix(P.tileWhite, P.cream, 0.35)]);
    const band = tint(P.tileMosaic, -0.03);
    const frame = P.aluminium;
    const bars = mix(P.steel, P.castIron, 0.45);
    const roofTile = b.pick([P.greyTile, tint(P.greyTile, 0.05)]);
    const zc = (ZS + ZN) / 2;
    const D = ZS - ZN;

    // ---- the ground round the block: paths, a strip of lawn, the estate fence
    pave(b, 32, 14, mix(P.paving, P.concrete, 0.5), [0, 0, 0]);
    b.box(L, 0.08, 1.6, P.grass, { at: [0, 0, 6.15], jitter: false });
    grille(b, 31.6, 1.6, [0, 0, 6.95], '+z', 120, 2, bars, 0, 0.035);

    // ---- the block: plinth, six storeys of white tile with bands at each floor
    b.box(L, PL, D, P.cementRender, { at: [0, 0, zc] });
    b.box(L, TOP - PL, D, tile, { at: [0, PL, zc] });
    for (let i = 1; i < N; i++) b.box(L + 0.06, 0.12, D + 0.06, band, { at: [0, PL + i * FH - 0.06, zc], jitter: false });
    b.box(L + 0.4, 0.45, D + 0.4, band, { at: [0, TOP, zc] }); // the eaves band

    // ---- the south front: a balcony and a bedroom window for each flat on each floor
    const glassS: R[] = [];
    const frameS: R[] = [];
    const grilleS: R[] = [];
    for (let i = 0; i < N; i++) {
      const y0 = PL + i * FH;
      for (const cx of FLATS) {
        const m = cx === -9 || cx === 3 ? -1 : 1;
        const bx = cx + m * 0.7;
        const wx = cx - m * 1.75;
        // balcony: slab, tiled parapet, the glass door behind it, the cage above the parapet
        b.box(3.4, 0.14, 1.3, P.concrete, { at: [bx, y0, ZS + 0.65], jitter: false });
        b.box(3.4, 1.05, 0.12, tile, { at: [bx, y0 + 0.14, ZS + 1.24], jitter: false });
        b.sym((k) => b.box(0.12, 1.05, 1.2, tile, { at: [bx + k * 1.64, y0 + 0.14, ZS + 0.66], jitter: false }));
        frameS.push([bx, y0 + 0.15, 2.6, 2.35]);
        glassS.push([bx - 0.65, y0 + 0.2, 1.2, 2.25], [bx + 0.65, y0 + 0.2, 1.2, 2.25]);
        for (let k = 0; k <= 8; k++) grilleS.push([bx - 1.7 + (3.4 * k) / 8, y0 + 1.19, 0.035, FH - 1.25]);
        grilleS.push([bx, y0 + FH - 0.1, 3.4, 0.04], [bx, y0 + 1.95, 3.4, 0.04]);
        // the bedroom window, with its own grille
        frameS.push([wx, y0 + 0.85, 1.6, 1.55]);
        glassS.push([wx - 0.37, y0 + 0.9, 0.68, 1.45], [wx + 0.37, y0 + 0.9, 0.68, 1.45]);
        // an air-conditioner box beside the window
        b.box(0.8, 0.55, 0.32, P.white, { at: [wx - m * 1.25, y0 + 0.9, ZS + 0.16], jitter: false });
        b.box(0.5, 0.42, 0.02, tint(P.white, -0.25), { at: [wx - m * 1.25, y0 + 0.96, ZS + 0.33], jitter: false });
      }
    }
    flats(b, frameS, frame, [0, 0, ZS], '+z', 0.02);
    flats(b, glassS, P.windowDark, [0, 0, ZS], '+z', 0.035);
    flats(b, grilleS, bars, [0, 0, ZS + 1.28], '+z', 0);
    // the bedroom window grilles: shallow cages on the wall
    const cageS: R[] = [];
    for (let i = 0; i < N; i++) {
      const y0 = PL + i * FH;
      for (const cx of FLATS) {
        const m = cx === -9 || cx === 3 ? -1 : 1;
        const wx = cx - m * 1.75;
        for (let k = 0; k <= 6; k++) cageS.push([wx - 0.85 + (1.7 * k) / 6, y0 + 0.8, 0.035, 1.65]);
        cageS.push([wx, y0 + 0.8, 1.7, 0.04], [wx, y0 + 2.41, 1.7, 0.04]);
      }
    }
    flats(b, cageS, bars, [0, 0, ZS + 0.32], '+z', 0);

    // ---- the north side: kitchen and bathroom windows under grilles, the two stair towers
    const glassN: R[] = [];
    const frameN: R[] = [];
    const cageN: R[] = [];
    for (let i = 0; i < N; i++) {
      const y0 = PL + i * FH;
      for (const cx of FLATS) {
        const m = cx === -9 || cx === 3 ? -1 : 1;
        const kx = cx + m * 0.6; // the kitchen
        const tx = cx - m * 1.6; // the bathroom
        // seen from the north the wall's x runs the other way
        frameN.push([-kx, y0 + 0.95, 1.5, 1.3], [-tx, y0 + 1.5, 0.7, 0.75]);
        glassN.push([-kx - 0.36, y0 + 1.0, 0.64, 1.2], [-kx + 0.36, y0 + 1.0, 0.64, 1.2], [-tx, y0 + 1.55, 0.6, 0.65]);
        for (let k = 0; k <= 5; k++) cageN.push([-kx - 0.8 + (1.6 * k) / 5, y0 + 0.9, 0.035, 1.42]);
        cageN.push([-kx, y0 + 0.9, 1.6, 0.04], [-kx, y0 + 2.28, 1.6, 0.04]);
        if (i % 2 === 0) b.box(0.8, 0.55, 0.32, P.white, { at: [kx + m * 1.25, y0 + 1.0, ZN - 0.16], jitter: false });
      }
    }
    flats(b, frameN, frame, [0, 0, ZN], '-z', 0.02);
    flats(b, glassN, P.windowDark, [0, 0, ZN], '-z', 0.035);
    flats(b, cageN, bars, [0, 0, ZN - 0.3], '-z', 0);
    for (const sx of STAIRS) {
      b.box(2.8, TOP - PL + 0.2, 0.5, tile, { at: [sx, PL, ZN - 0.25] });
      // stair windows at the half-landings, a vertical strip
      const sw: R[] = [];
      for (let i = 0; i < N - 1; i++) sw.push([-sx, PL + i * FH + FH / 2 + 0.6, 1.0, 1.1]);
      flats(b, sw, P.windowDark, [0, 0, ZN - 0.5], '-z', 0.03);
      // the entrance: a steel security door under a concrete canopy, two steps
      b.panel(1.3, 2.3, mix(P.doorRed, P.castIron, 0.45), { at: [sx, PL, ZN - 0.5], facing: '-z', depth: 0.06 });
      b.panel(0.3, 0.4, P.aluminium, { at: [sx + 0.95, PL + 1.2, ZN - 0.5], facing: '-z', depth: 0.05 });
      b.box(2.4, 0.15, 1.3, P.concrete, { at: [sx, PL + 2.6, ZN - 1.15] });
      b.box(0.22, 0.12, 0.05, P.windowLit, { at: [sx, PL + 2.55, ZN - 0.55], jitter: false });
      b.light([sx, 0, ZN - 1.5], 3.5, 0xffe6b8);
      b.box(2.0, 0.22, 0.9, P.concrete, { at: [sx, 0, ZN - 0.95] });
      // the red board of residents' notices beside the door
      b.panel(0.9, 0.6, P.sloganRed, { at: [sx - 1.0, 1.4, ZN - 0.5], facing: '-z', depth: 0.03 });
    }

    // ---- the ends: a window on each floor, and a drainpipe
    for (const k of [-1, 1]) {
      const r: R[] = [];
      for (let i = 0; i < N; i++) r.push([k * 1.5, PL + i * FH + 1.0, 1.0, 1.2]);
      flats(b, r, P.windowDark, [k * L / 2, 0, zc], k > 0 ? '+x' : '-x', 0.03);
      b.cyl(0.06, TOP, P.white, { at: [k * (L / 2 + 0.08), 0, ZS - 0.4], segs: 5, jitter: false });
    }

    // ---- the "hat": a pitched grey-tiled roof on the flat top, with white gable ends
    b.gable(L, D, 3.0, roofTile, { at: [0, TOP + 0.45, zc], overhang: 0.55, thick: 0.18, wall: tile });
    b.box(L + 1.2, 0.18, 0.32, P.greyTileLight, { at: [0, TOP + 0.45 + 3.0 + 0.12, zc], jitter: false });
    for (const k of [-1, 1]) b.panel(0.9, 0.9, P.windowDark, { at: [k * (L / 2 + 0.02), TOP + 1.0, zc], facing: k > 0 ? '+x' : '-x', shape: 'circle', depth: 0.03 });

    // ---- the bicycle shed at the west end: steel posts and a blue steel roof
    const shx = -14.2;
    for (const z of [-5.6, -1.6, 2.4]) for (const dx of [-1.3, 1.3]) b.box(0.08, 2.3, 0.08, P.steel, { at: [shx + dx, 0, z], jitter: false });
    b.shed(3.0, 8.6, 0.35, P.steelRoofBlue, { at: [shx, 2.2, -1.6], high: '+x' });
    for (let i = 0; i < 4; i++) bicycle(b, [shx - 0.2, 0, -4.8 + i * 1.9], i % 2 ? Math.PI / 2 : -Math.PI / 2);

    // ---- the gatehouse at the east end, and the barrier across the way in
    const gx = 14.3;
    b.box(2.6, 2.9, 3.0, tile, { at: [gx, 0, -2.0] });
    b.box(3.0, 0.2, 3.4, band, { at: [gx, 2.9, -2.0] });
    b.panel(2.0, 1.1, P.windowDark, { at: [gx - 1.3, 1.0, -2.0], facing: '-x', depth: 0.04 });
    b.panel(1.4, 1.1, P.windowDark, { at: [gx, 1.0, -0.5], facing: '+z', depth: 0.04 });
    b.panel(0.9, 2.1, P.aluminium, { at: [gx + 0.5, 0, -3.5], facing: '-z', depth: 0.04 });
    b.box(0.3, 1.0, 0.3, P.cladYellow, { at: [gx - 1.5, 0, -4.3] });
    b.box(0.1, 0.1, 2.5, P.sloganRed, { at: [gx - 1.5, 0.95, -5.55], jitter: false });
    // two camphor trees at the south corners, kept small enough to stay inside the plot
    b.tree(b.range(3.6, 4.0), { at: [-14.4, 0, 4.9], kind: 'round', color: P.leafDark });
    b.tree(b.range(3.6, 4.0), { at: [14.4, 0, 4.6], kind: 'round', color: P.leaf });
  },
};
