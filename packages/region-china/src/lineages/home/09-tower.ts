import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { flats, grille, pave } from './shared';

// stands alone on a plot 30 × 30: x from -15 to 15, z from -15 to 15
const XE = 9; // the tower: x from -9 to 9
const ZS = 2; // its south face (balconies, bay windows, the lobby door)
const ZN = -11; // its north face (kitchens, the core)
const W = XE * 2;
const D = ZS - ZN;
const ZC = (ZS + ZN) / 2;
const G = 4.5; // the lobby storey
const FH = 2.95; // a typical storey
const NU = 29; // storeys above the lobby: thirty in all
const TOP = G + NU * FH; // the roof, about 90 m
const CROWN = 2; // the top two storeys stand behind the fins
const FIN_TOP = TOP + 5.5;
const BALC = [-6.6, 6.6]; // the living-room balconies
const BAYS = [-2.0, 2.0]; // the bedroom bay windows

type R = [number, number, number, number];

export const tower: BuildingDef = {
  id: 'tower',
  name: 'Thirty-storey tower',
  style: 'Commodity housing of the 2010s',
  date: 'c. 2012',
  summary:
    'By the 2010s the walk-ups have given way to towers. Developers build gated compounds (xiaoqu) of residential towers of thirty storeys or so in the new districts, on land the city has leased to them, and families buy a flat as the main store of their savings. ' +
    'The structure is shear walls of reinforced concrete; two flats on each floor share a core of lifts and stairs. The tower is faced in beige render or panels made to look like stone, with bay windows to the bedrooms (in many cities they were not counted in the floor area, so developers added them freely) and glass balconies to the living rooms. A crown of fins hides the lift machinery and the water tanks. ' +
    'At its foot are a lobby of polished stone, a gatehouse with a guard and a barrier, and a landscaped garden with a small pavilion, a nod to the gardens of the old city.',
  materials: ['reinforced concrete shear walls', 'beige render or stone-like panels', 'polished granite', 'aluminium windows', 'glass balustrades', 'aluminium fins'],
  modelledOn: 'Generic: the tower compounds built in the new districts of Suzhou and the other Jiangnan cities around 2010.',
  lookFor: [
    { label: 'Crown of fins', note: 'A screen of fins round the top two storeys, hiding the lift machine room and the water tanks on the roof; lit at night.', at: [0, TOP + 2.5, ZS + 0.6] },
    { label: 'Bay windows', note: 'Each bedroom has a window that juts out from the wall, with a deep sill to sit on.', at: [BAYS[1], G + FH * 12 + 1.5, ZS + 0.7] },
    { label: 'Glass balconies', note: 'The living rooms open onto balconies with glass balustrades; many owners later glaze them in.', at: [BALC[0], G + FH * 9 + 0.8, ZS + 1.6] },
    { label: 'Lobby', note: 'A double-height entrance hall faced in polished granite, with a guard desk and the lifts behind.', at: [0, 2.5, ZS + 2.0] },
    { label: 'Token pavilion', note: 'A small pavilion with an upturned roof beside a pool: the compound’s nod to the classical garden.', at: [0, 3.0, 11.6] },
  ],
  build(b) {
    // which side the garden and pavilion are on (s) and which the gate and drive (g): fixed by the plot
    const s = b.variant === 0 || b.seed % 2 === 0 ? -1 : 1;
    const g = -s;
    const render = b.pick([0xd9c9a8, mix(P.travertine, P.sandstone, 0.3), mix(P.limestone, P.cream, 0.4)]);
    const band = tint(render, -0.12);
    const stone = b.pick([mix(P.jinshanGranite, P.granite, 0.5), tint(P.jinshanGranite, -0.12)]);
    const polished = tint(stone, -0.22);
    const fin = b.pick([P.aluminium, mix(P.aluminium, P.gold, 0.22)]);
    const louvre = mix(P.aluminium, P.steel, 0.5);
    const iron = mix(P.steel, P.castIron, 0.55);
    const floorY = (i: number) => G + i * FH;

    // ---- the ground: paving everywhere, the drive on the gate side, lawns on the garden side
    pave(b, 30, 30, mix(P.paving, P.concrete, 0.4), [0, 0, 0]);
    b.box(4.8, 0.06, 29.8, mix(P.asphalt, P.concrete, 0.3), { at: [g * 12, 0, 0], jitter: false });
    b.box(21, 0.08, 11.4, P.grass, { at: [s * 4.5, 0, 9.0], jitter: false });
    b.box(5.6, 0.08, 13, P.grass, { at: [s * 12, 0, ZC], jitter: false });
    // the path from the lobby across the garden to the drive
    b.box(2.4, 0.1, 7.0, P.paving, { at: [0, 0, ZS + 3.4], jitter: false });
    b.box(9.6, 0.1, 1.6, P.paving, { at: [g * 4.8, 0, 9.9], jitter: false });

    // ---- the tower: a base of two storeys in granite, render above
    b.box(W, G + FH, D, stone, { at: [0, 0, ZC] });
    b.box(W, TOP - G - FH, D, render, { at: [0, G + FH, ZC] });
    b.box(W + 0.12, 0.3, D + 0.12, polished, { at: [0, G + FH - 0.15, ZC], jitter: false });
    // the stone strip up the middle of the front, running into the crown
    b.box(1.0, FIN_TOP - G - FH, 0.35, stone, { at: [0, G + FH, ZS + 0.17] });

    // floor bands on all four faces (one piece a face)
    const bandsX: R[] = [];
    const bandsZ: R[] = [];
    for (let i = 2; i < NU; i++) {
      bandsX.push([0, floorY(i) - 0.06, W, 0.12]);
      bandsZ.push([0, floorY(i) - 0.06, D, 0.12]);
    }
    flats(b, bandsX, band, [0, 0, ZS], '+z', 0.015);
    flats(b, bandsX, band, [0, 0, ZN], '-z', 0.015);
    flats(b, bandsZ, band, [XE, 0, ZC], '+x', 0.015);
    flats(b, bandsZ, band, [-XE, 0, ZC], '-x', 0.015);

    // ---- the south front
    const paneS: R[] = [];
    const louvreS: R[] = [];
    const glassFront: R[] = [];
    const railS: R[] = [];
    for (let i = 0; i < NU - CROWN; i++) {
      const y0 = floorY(i);
      for (const bx of BALC) {
        // balcony slab, the glass balustrade with its rail, the glazed doors behind
        b.box(4.3, 0.16, 1.5, render, { at: [bx, y0, ZS + 0.75], jitter: false });
        glassFront.push([bx, y0 + 0.16, 4.2, 1.05]);
        railS.push([bx, y0 + 1.19, 4.3, 0.06]);
        paneS.push([bx - 1.0, y0 + 0.2, 1.9, 2.35], [bx + 1.0, y0 + 0.2, 1.9, 2.35]);
        louvreS.push([bx + (bx < 0 ? 2.65 : -2.65), y0 + 0.25, 0.85, 1.0]);
      }
      if (i === 0) for (const x of BAYS) paneS.push([x, y0 + 0.7, 2.4, 1.7]); // no bay at the first floor
    }
    flats(b, paneS, P.windowDark, [0, 0, ZS], '+z', 0.03);
    flats(b, louvreS, louvre, [0, 0, ZS], '+z', 0.03);
    flats(b, glassFront, P.glass, [0, 0, ZS + 1.47], '+z', 0, { mat: 'glass', glow: false });
    flats(b, railS, P.aluminium, [0, 0, ZS + 1.49], '+z', 0);
    for (const bx of BALC) {
      for (const k of [-1, 1]) {
        const side: R[] = [];
        for (let i = 0; i < NU - CROWN; i++) side.push([0, floorY(i) + 0.16, 1.45, 1.05]);
        flats(b, side, P.glass, [bx + k * 2.1, 0, ZS + 0.75], k > 0 ? '+x' : '-x', 0, { mat: 'glass', glow: false });
      }
    }
    // the bay windows: one projecting strip up the face, with a window and a sill band on each floor
    const bayFront: R[] = [];
    const bayBand: R[] = [];
    const baySide: R[] = [];
    for (let i = 1; i < NU - CROWN; i++) {
      const y0 = floorY(i);
      for (const x of BAYS) {
        bayFront.push([x, y0 + 0.55, 2.4, 1.95]);
        bayBand.push([x, y0 - 0.06, 2.8, 0.12]);
      }
      baySide.push([0, y0 + 0.55, 0.4, 1.95]);
    }
    for (const x of BAYS) {
      b.box(2.8, (NU - CROWN - 1) * FH, 0.6, render, { at: [x, floorY(1), ZS + 0.3] });
      b.box(2.9, 0.35, 0.7, polished, { at: [x, floorY(1) - 0.35, ZS + 0.35], jitter: false });
      for (const k of [-1, 1]) flats(b, baySide, P.windowDark, [x + k * 1.4, 0, ZS + 0.3], k > 0 ? '+x' : '-x', 0.02);
    }
    flats(b, bayFront, P.windowDark, [0, 0, ZS + 0.6], '+z', 0.02);
    flats(b, bayBand, band, [0, 0, ZS + 0.6], '+z', 0.03);

    // ---- the north face: bedrooms, kitchens and the core (the wall frame's x runs west here)
    const paneN: R[] = [];
    const louvreN: R[] = [];
    for (let i = 0; i < NU - CROWN; i++) {
      const y0 = floorY(i);
      paneN.push([0, y0 + 1.5, 0.9, 1.0]); // the stair
      for (const k of [-1, 1]) {
        paneN.push([k * 3.8, y0 + 0.9, 1.6, 1.4], [k * 7.2, y0 + 0.8, 1.8, 1.6]);
        louvreN.push([k * 5.6, y0 + 0.3, 0.9, 0.95]);
      }
    }
    flats(b, paneN, P.windowDark, [0, 0, ZN], '-z', 0.03);
    flats(b, louvreN, louvre, [0, 0, ZN], '-z', 0.03);
    // the back door of the lobby, for the fire lane and the bins
    b.panel(1.8, 2.4, polished, { at: [0, 0, ZN], facing: '-z', depth: 0.06 });
    b.box(3.0, 0.2, 1.4, P.aluminium, { at: [0, 2.7, ZN - 0.7], jitter: false });

    // ---- the ends: two bedroom windows a floor
    for (const k of [-1, 1]) {
      const r: R[] = [];
      for (let i = 0; i < NU - CROWN; i++) r.push([-3.0, floorY(i) + 0.8, 1.8, 1.6], [3.4, floorY(i) + 0.8, 1.6, 1.6]);
      flats(b, r, P.windowDark, [k * XE, 0, ZC], k > 0 ? '+x' : '-x', 0.03);
    }

    // ---- the lobby: a glass front between granite walls, a canopy on two posts, steps
    flats(b, [[0, 0.15, 6.0, 4.0]], P.glassDark, [0, 0, ZS], '+z', 0.04, { mat: 'glass' });
    flats(b, [[-0.8, 0.15, 1.5, 2.4], [0.8, 0.15, 1.5, 2.4]], P.aluminium, [0, 0, ZS], '+z', 0.05);
    flats(b, [[-6.6, 0.9, 3.4, 2.6], [6.6, 0.9, 3.4, 2.6]], P.windowDark, [0, 0, ZS], '+z', 0.03);
    b.box(7.4, 0.35, 3.4, polished, { at: [0, 4.05, ZS + 1.7] });
    b.sym((k) => b.cyl(0.12, 4.05, P.steel, { at: [k * 3.3, 0, ZS + 3.1], segs: 6, jitter: false }));
    b.box(5.0, 0.15, 1.4, stone, { at: [0, 0, ZS + 0.7], jitter: false });
    b.box(0.5, 0.06, 0.06, P.windowLit, { at: [0, 3.98, ZS + 2.6], jitter: false });
    b.light([0, 3.2, ZS + 2.2], 6, 0xfff0d0);

    // ---- the roof and the crown: a machine room, and fins on all four sides joined by a ring
    const crown: R[] = [];
    for (let i = NU - CROWN; i < NU; i++) crown.push([0, floorY(i) + 0.3, W - 1.6, 2.35]);
    const crownZ: R[] = [];
    for (let i = NU - CROWN; i < NU; i++) crownZ.push([0, floorY(i) + 0.3, D - 1.6, 2.35]);
    flats(b, crown, P.windowDark, [0, 0, ZS], '+z', 0.03);
    flats(b, crown, P.windowDark, [0, 0, ZN], '-z', 0.03);
    flats(b, crownZ, P.windowDark, [XE, 0, ZC], '+x', 0.03);
    flats(b, crownZ, P.windowDark, [-XE, 0, ZC], '-x', 0.03);
    b.box(W + 0.2, 1.1, D + 0.2, render, { at: [0, TOP, ZC] });
    b.box(7.0, 4.0, 5.0, render, { at: [0, TOP, ZC - 1.0] });
    b.box(3.0, 1.8, 2.4, P.concrete, { at: [s * 4.5, TOP + 1.1, ZC - 2.5] });
    const finY = floorY(NU - CROWN) - 0.2;
    const finH = FIN_TOP - finY;
    for (let i = 0; i < 12; i++) {
      const x = -8.25 + i * 1.5;
      b.box(0.16, finH, 0.7, fin, { at: [x, finY, ZS + 0.35], jitter: false });
      b.box(0.16, finH, 0.7, fin, { at: [x, finY, ZN - 0.35], jitter: false });
    }
    for (let i = 0; i < 9; i++) {
      const z = ZN + 0.75 + i * ((D - 1.5) / 8);
      for (const k of [-1, 1]) b.box(0.7, finH, 0.16, fin, { at: [k * (XE + 0.35), finY, z], jitter: false });
    }
    b.box(W + 1.4, 0.45, 0.7, fin, { at: [0, FIN_TOP - 0.45, ZS + 0.35], jitter: false });
    b.box(W + 1.4, 0.45, 0.7, fin, { at: [0, FIN_TOP - 0.45, ZN - 0.35], jitter: false });
    for (const k of [-1, 1]) b.box(0.7, 0.45, D, fin, { at: [k * (XE + 0.35), FIN_TOP - 0.45, ZC], jitter: false });
    // the line of light along the crown, on at night
    b.box(W + 1.4, 0.08, 0.06, P.white, { at: [0, FIN_TOP - 0.55, ZS + 0.72], jitter: false, glow: true });
    b.box(W + 1.4, 0.08, 0.06, P.white, { at: [0, FIN_TOP - 0.55, ZN - 0.72], jitter: false, glow: true });

    // ---- the gate on the drive: stone piers, the guard's house, a barrier
    const gx0 = g * 9.5;
    const gx1 = g * 14.6;
    for (const x of [gx0, gx1]) b.box(0.8, 2.4, 0.8, polished, { at: [x, 0, 14.55] });
    b.panel(0.6, 0.9, P.gold, { at: [gx0, 1.1, 14.95], facing: '+z', depth: 0.03 });
    const hx = g * 7.6;
    b.box(2.6, 2.8, 3.0, render, { at: [hx, 0, 12.8] });
    b.box(3.0, 0.22, 3.4, stone, { at: [hx, 2.8, 12.8], jitter: false });
    b.panel(2.0, 1.1, P.windowDark, { at: [hx + g * 1.3, 1.0, 12.8], facing: g > 0 ? '+x' : '-x', depth: 0.04 });
    b.panel(1.4, 1.1, P.windowDark, { at: [hx, 1.0, 14.3], facing: '+z', depth: 0.04 });
    b.panel(0.9, 2.1, P.aluminium, { at: [hx, 0, 11.3], facing: '-z', depth: 0.04 });
    b.box(0.3, 1.0, 0.3, P.cladYellow, { at: [g * 10.0, 0, 13.6] });
    b.box(4.2, 0.1, 0.1, mix(P.sloganRed, P.white, 0.25), { at: [g * 12.2, 0.95, 13.6], jitter: false });

    // ---- the fence round the compound (iron railings on a low kerb), open at the gate
    const lo = Math.min(gx0, gx1) - 0.4;
    const hi = Math.max(gx0, gx1) + 0.4;
    const runs: [number, number][] = [[-15, lo], [hi, 15]].filter(([a, c]) => c - a > 0.5) as [number, number][];
    for (const [a, c] of runs) {
      grille(b, c - a, 1.8, [(a + c) / 2, 0, 14.9], '+z', Math.round((c - a) / 0.5), 2, iron, 0, 0.04);
    }
    grille(b, 30, 1.8, [0, 0, -14.9], '-z', 60, 2, iron, 0, 0.04);
    for (const k of [-1, 1]) grille(b, 29.8, 1.8, [k * 14.9, 0, 0], k > 0 ? '+x' : '-x', 60, 2, iron, 0, 0.04);
    for (const [x, z] of [[-14.75, -14.75], [14.75, -14.75], [-14.75, 14.75], [14.75, 14.75]] as const) {
      if (Math.abs(x - gx1) < 0.6) continue;
      b.box(0.5, 2.0, 0.5, stone, { at: [x, 0, z] });
    }

    // ---- the garden: a pool with a stone kerb, the pavilion beside it, trees and shrubs, lamps
    const px = s * 9.5;
    const pz = 7.0;
    b.box(5.2, 0.22, 3.2, P.water, { at: [px, 0, pz], jitter: false });
    for (const k of [-1, 1]) {
      b.box(5.8, 0.35, 0.3, P.jinshanGranite, { at: [px, 0, pz + k * 1.75], jitter: false });
      b.box(0.3, 0.35, 3.2, P.jinshanGranite, { at: [px + k * 2.75, 0, pz], jitter: false });
    }
    const pv = 11.6;
    b.box(3.6, 0.3, 3.6, P.jinshanGranite, { at: [px, 0, pv] });
    b.pillars([px - 1.25, px + 1.25], [pv - 1.25, pv + 1.25], 0.11, 2.55, mix(P.doorRed, P.tungOilWood, 0.4), { at: [0, 0.3, 0], segs: 6 });
    b.curvedRoof(3.0, 3.0, 1.4, P.greyTile, { at: [px, 2.85, pv], form: 'pyramid', overhang: 0.55, sag: 0.3, upturn: 0.45, segs: 3 });
    b.tree(b.range(5.0, 5.6), { at: [s * 12.6, 0, 3.4], kind: 'round', color: P.leafDark });
    b.tree(b.range(4.5, 5.5), { at: [s * 3.4, 0, 12.6], kind: 'round', color: P.leaf });
    b.tree(b.range(4.8, 5.4), { at: [s * 12.6, 0, -3.0], kind: 'round', color: P.leaf });
    b.tree(b.range(4.8, 5.4), { at: [s * 12.6, 0, -9.5], kind: 'round', color: P.leafDark });
    for (const [x, z] of [[s * 6.4, 10.6], [s * 7.0, 13.4], [s * 12.4, 12.8], [s * 2.6, 5.0]]) {
      b.tree(b.range(1.0, 1.4), { at: [x, 0, z], kind: 'bush', color: P.hedge });
    }
    for (const x of [s * 1.8, g * 4.0]) {
      b.cyl(0.05, 3.2, iron, { at: [x, 0, 8.6], segs: 5, jitter: false });
      b.box(0.24, 0.3, 0.24, P.windowLit, { at: [x, 3.2, 8.6], jitter: false });
    }
    b.light([s * 1.8, 3.0, 8.6], 5, 0xffe2b0);
  },
};
