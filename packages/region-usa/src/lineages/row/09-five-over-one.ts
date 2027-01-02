import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, quad, soup, wallBoxes, wallRects, windows, type BoxSpec, type Rect } from './shared';

const W = 25.2;
const D = 13.2;
const ZF = 5.9; // street front; a wide sidewalk before it
const ZB = ZF - D;
const ZC = (ZF + ZB) / 2;
const POD = 4.6; // the concrete podium: shops and parking
const FH = 3.05; // the timber-framed floors above
const FLOORS = 5;
const TOP = POD + FLOORS * FH;

type Clad = 'brick' | 'grey' | 'white' | 'metal';

/**
 * The cladding of one long face, bay by bay: brick veneer, fibre-cement panels in two tones and a
 * metal accent that steps forward. `at` is the middle of the wall at ground level.
 */
function cladFace(
  b: Builder,
  at: [number, number, number],
  facing: '+z' | '-z' | '+x' | '-x',
  len: number,
  pattern: Clad[],
  c: Record<Clad, number>,
  o: { frame: number; balconies: boolean; rail: number },
): void {
  const n = pattern.length;
  const bw = len / n;
  const panels: Record<Clad, Rect[]> = { brick: [], grey: [], white: [], metal: [] };
  const wins: Rect[] = [];
  const big: Rect[] = [];
  const proud: [number, number, number, number, number][] = [];
  const slabs: [number, number, number, number, number][] = [];
  const joints: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + (i + 0.5) * bw;
    const k = pattern[i];
    if (k === 'metal') {
      // the accent bays stand forward of the wall, with a big window and a balcony on alternate floors
      proud.push([u, POD, bw, FLOORS * FH, 0.45]);
      for (let f = 0; f < FLOORS; f++) {
        big.push([u, POD + f * FH + 0.5, bw - 0.9, 2.1]);
        if (o.balconies && f % 2 === 1) slabs.push([u, POD + f * FH + 0.02, bw - 0.4, 0.15, 1.5]);
      }
    } else {
      panels[k].push([u, POD, bw + 0.002, FLOORS * FH]);
      for (let f = 0; f < FLOORS; f++) {
        wins.push([u - bw * 0.22, POD + f * FH + 0.75, 0.95, 1.75], [u + bw * 0.22, POD + f * FH + 0.75, 0.95, 1.75]);
        if (k !== 'brick') joints.push([u, POD + f * FH - 0.02, bw, 0.04]);
      }
    }
  }
  for (const k of ['brick', 'grey', 'white'] as Clad[]) if (panels[k].length) wallRects(b, panels[k], c[k], at, facing, 0.02);
  wallRects(b, joints, tint(c.grey, -0.15), at, facing, 0.03);
  wallBoxes(b, proud, c.metal, at, facing);
  windows(b, at, facing, wins, { frame: o.frame, glass: P.glassDark, border: 0.06, push: 0.04, meeting: true });
  // the big windows sit on the face of the projecting bays
  const fa = facing === '+z' ? [0, 0.45] : facing === '-z' ? [0, -0.45] : facing === '+x' ? [0.45, 0] : [-0.45, 0];
  const at2: [number, number, number] = [at[0] + fa[0], 0, at[2] + fa[1]];
  windows(b, at2, facing, big, { frame: o.frame, glass: P.glassDark, bars: [2, 1], border: 0.07, push: 0.03 });
  if (slabs.length) {
    wallBoxes(b, slabs.map(([u, y, w, h, d]) => [u, y, w, h, d + 0.45] as [number, number, number, number, number]), P.concrete, at, facing);
    // a glass railing round each balcony
    const glass: Rect[] = slabs.map(([u, y, w]) => [u, y + 0.15, w, 1.0]);
    const at3: [number, number, number] = [at[0] + (fa[0] / 0.45) * 1.9, 0, at[2] + (fa[1] / 0.45) * 1.9];
    wallRects(b, glass, P.glassGreen, at3, facing, 0.0, 'glass');
    wallRects(b, slabs.map(([u, y, w]) => [u, y + 1.12, w, 0.05] as Rect), o.rail, at3, facing, 0.01);
  }
}

export const fiveOverOne: BuildingDef = {
  id: 'five-over-one',
  name: 'Five-over-one apartments',
  style: 'Contemporary podium building',
  date: 'c. 2019',
  summary:
    'In the 2010s young people came back to the old steel towns, and developers met them with a building type seen in every American city: the "five-over-one", five storeys of light timber framing over a ground floor of concrete. ' +
    'Building codes let light wood framing rise only about five storeys, and the concrete podium, which counts as a separate building for fire safety, carries shops on the street and parking behind. ' +
    'Wood framing is cheap and fast, so the boxes are dressed to look less like boxes: the long walls are broken into panels of brick veneer, fibre-cement board and metal in several colours, with projecting bays, balconies and a roof deck for the tenants. ' +
    'It is workers’ housing of a new kind, rented by the month to nurses, warehouse staff and office workers rather than mill hands.',
  materials: ['timber frame', 'concrete podium', 'brick veneer', 'fibre-cement panels', 'metal panels', 'vinyl windows'],
  lookFor: [
    { label: 'Concrete podium', note: 'The ground floor is concrete: shops on the street and a garage behind, under the timber floors.', at: [-6.0, 2.4, ZF + 0.3] },
    { label: 'Mixed cladding', note: 'Brick veneer, fibre-cement board and metal panels in turn, to break up the bulk of one big timber box.', at: [-9.0, 11.0, ZF + 0.1] },
    { label: 'Projecting bays', note: 'Metal-clad bays stand forward of the wall with larger windows and balconies.', at: [-4.7, 14.0, ZF + 0.5] },
    { label: 'Roof deck', note: 'A shared terrace with a pergola and planters on the flat roof, among the condensers of the air conditioning.', at: [-6.0, TOP + 1.6, ZC] },
    { label: 'Garage entrance', note: 'Parking for the tenants is hidden inside the podium, entered from the side street.', at: [-W / 2 - 0.1, 2.2, ZB + 3.5] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, P.brickDark, mix(P.brickRed, P.brickDark, 0.5)]);
    const grey = b.pick([P.cladGrey, mix(P.cladGrey, P.concrete, 0.5)]);
    const white = b.pick([P.cladWhite, P.concreteWhite]);
    const metal = b.pick([P.cladYellow, P.cladBlue, mix(P.rust, P.brickOrange, 0.35), P.cladGreen]);
    const frame = P.black;
    const c: Record<Clad, number> = { brick, grey, white, metal };
    const flip = b.variant !== 0 && b.chance(0.5);

    // the mass: a concrete podium and the timber floors over it
    b.box(W, POD, D, P.concrete, { at: [0, 0, ZC] });
    b.box(W, FLOORS * FH, D, grey, { at: [0, POD, ZC] });
    b.box(W + 0.3, 0.35, D + 0.3, P.concreteWhite, { at: [0, POD - 0.2, ZC] });
    b.collider(W, D, { at: [0, 0, ZC] });

    // cladding on all four faces
    const front: Clad[] = ['brick', 'brick', 'metal', 'white', 'white', 'brick', 'brick', 'metal'];
    if (flip) front.reverse();
    cladFace(b, [0, 0, ZF], '+z', W, front, c, { frame, balconies: true, rail: frame });
    cladFace(b, [0, 0, ZB], '-z', W, ['grey', 'white', 'grey', 'metal', 'grey', 'white', 'grey', 'grey'], c, { frame, balconies: false, rail: frame });
    cladFace(b, [W / 2, 0, ZC], '+x', D, ['brick', 'metal', 'brick', 'brick'], c, { frame, balconies: false, rail: frame });
    cladFace(b, [-W / 2, 0, ZC], '-x', D, ['grey', 'white', 'white', 'grey'], c, { frame, balconies: false, rail: frame });

    // parapet and roof: white membrane, a parapet with a metal cap
    boxes(b, [[0, TOP, ZF - 0.12, W + 0.04, 0.9, 0.25], [0, TOP, ZB + 0.12, W + 0.04, 0.9, 0.25], [W / 2 - 0.12, TOP, ZC, 0.25, 0.9, D - 0.5], [-W / 2 + 0.12, TOP, ZC, 0.25, 0.9, D - 0.5]], grey);
    boxes(b, [[0, TOP + 0.9, ZF - 0.12, W + 0.1, 0.08, 0.32], [0, TOP + 0.9, ZB + 0.12, W + 0.1, 0.08, 0.32], [W / 2 - 0.12, TOP + 0.9, ZC, 0.32, 0.08, D - 0.5], [-W / 2 + 0.12, TOP + 0.9, ZC, 0.32, 0.08, D - 0.5]], P.aluminium);
    b.box(W - 0.5, 0.05, D - 0.5, P.concreteWhite, { at: [0, TOP, ZC] });
    // the roof deck: decking, planters, a pergola and a glass balustrade
    const dx0 = -W / 2 + 1.0;
    const dx1 = -1.0;
    const dz0 = ZB + 1.5;
    const dz1 = ZF - 1.0;
    b.box(dx1 - dx0, 0.12, dz1 - dz0, P.cedar, { at: [(dx0 + dx1) / 2, TOP, (dz0 + dz1) / 2] });
    const pergola: BoxSpec[] = [];
    for (const px of [dx0 + 0.6, dx0 + 4.6]) for (const pz of [dz0 + 0.8, dz0 + 4.4]) pergola.push([px, TOP + 0.12, pz, 0.15, 2.5, 0.15]);
    for (let k = 0; k < 8; k++) pergola.push([dx0 + 2.6, TOP + 2.62, dz0 + 0.6 + k * 0.55, 4.6, 0.12, 0.08]);
    for (const pz of [dz0 + 0.8, dz0 + 4.4]) pergola.push([dx0 + 2.6, TOP + 2.5, pz, 4.4, 0.14, 0.12]);
    boxes(b, pergola, P.black);
    const plant: BoxSpec[] = [];
    for (let k = 0; k < 4; k++) plant.push([dx0 + 7.0 + k * 1.5, TOP + 0.12, dz1 - 0.4, 1.0, 0.5, 0.5]);
    boxes(b, plant, P.cladGrey);
    for (let k = 0; k < 4; k++) b.blob(0.42, P.leaf, { at: [dx0 + 7.0 + k * 1.5, TOP + 0.85, dz1 - 0.4], detail: 0 });
    b.loose(() => {
      b.box(2.2, 0.75, 0.9, P.cedar, { at: [dx0 + 3.0, TOP + 0.12, dz0 + 2.6] });
    });
    const glass: number[] = [];
    for (const [a, c2] of [[[dx0, dz0], [dx1, dz0]], [[dx1, dz0], [dx1, dz1]]] as const) {
      quad(glass, [a[0], TOP + 0.12, a[1]], [c2[0], TOP + 0.12, c2[1]], [c2[0], TOP + 1.2, c2[1]], [a[0], TOP + 1.2, a[1]]);
    }
    soup(b, glass, P.glass, { mat: 'glass' });
    // the stair and lift tower, and rows of condensers for the flats' heat pumps
    b.box(3.2, 3.0, 4.2, grey, { at: [2.4, TOP, ZC - 1.0] });
    b.box(3.4, 0.15, 4.4, P.aluminium, { at: [2.4, TOP + 3.0, ZC - 1.0] });
    b.panel(1.0, 2.1, P.black, { at: [0.8, TOP + 0.05, ZC - 1.0], facing: '-x', depth: 0.05 });
    const units: BoxSpec[] = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) units.push([5.4 + i * 1.15, TOP + 0.05, ZB + 1.6 + j * 2.4, 0.9, 0.8, 0.45]);
    boxes(b, units, P.aluminium);

    // the ground floor on the street: shopfronts, a café's tables, the lobby door under a canopy
    const shop: Rect[] = [];
    const lobbyU = flip ? 6.8 : -6.8;
    for (const u of [-10.4, -6.8, -3.2, 0.4, 4.0, 7.6, 11.0]) if (Math.abs(u - lobbyU) > 1.0) shop.push([u, 0.3, 3.0, 3.4]);
    windows(b, [0, 0, ZF], '+z', shop, { frame: P.black, glass: P.glassDark, bars: [2, 1], border: 0.08, mat: 'glass' });
    windows(b, [lobbyU, 0, ZF], '+z', [[0, 0.05, 2.4, 3.2]], { frame: P.aluminium, glass: P.glassDark, bars: [3, 1], border: 0.08, mat: 'glass' });
    b.box(4.0, 0.2, 1.6, P.black, { at: [lobbyU, 3.6, ZF + 0.8] });
    wallRects(b, [[lobbyU, 3.85, 3.0, 0.45]], metal, [0, 0, ZF], '+z', 0.05);
    wallRects(b, shop.map(([u]) => [u, 3.85, 2.6, 0.4] as Rect), P.black, [0, 0, ZF], '+z', 0.05);
    wallRects(b, shop.filter((_, i) => i % 2 === 0).map(([u]) => [u, 3.93, 1.8, 0.24] as Rect), P.white, [0, 0, ZF], '+z', 0.06);
    // the sidewalk, street trees in their pits, café tables, a bike rack
    patch(b, W + 0.4, 8 - ZF + 0.3, P.concrete, [0, (ZF - 0.3 + 8) / 2], 0.08);
    // planters along the curb, and a bike rack
    for (const tx of [-9.0, 0.0, 9.0]) {
      b.box(2.4, 0.5, 0.8, P.cladGrey, { at: [tx, 0.08, 7.3] });
      b.lasting(() => {
        b.blob(0.55, P.hedge, { at: [tx - 0.5, 0.75, 7.3], stretch: [1.3, 0.8, 0.9], detail: 0 });
        b.blob(0.5, tint(P.hedge, 0.05), { at: [tx + 0.6, 0.72, 7.3], stretch: [1.2, 0.8, 0.9], detail: 0 });
      });
    }
    for (let k = 0; k < 4; k++) b.beam([-4.2 + k * 0.7, 0.08, 7.1], [-4.2 + k * 0.7, 0.85, 7.1], 0.05, 0.05, P.stainless);
    const caf = flip ? -9.0 : 9.0;
    b.loose(() => {
      for (const k of [-1.6, 1.6]) {
        b.cyl(0.35, 0.05, P.black, { at: [caf + k, 0.72, 7.0], segs: 8 });
        b.cyl(0.04, 0.72, P.black, { at: [caf + k, 0.08, 7.0], segs: 5 });
      }
    });
    // the side street: the podium's garage entrance and its ventilation screens
    b.panel(5.0, 3.2, P.windowDark, { at: [-W / 2, 0.05, ZB + 3.5], facing: '-x', depth: 0.04 });
    const grille: Rect[] = [];
    for (let k = 0; k < 14; k++) grille.push([ZB + 3.5 - ZC - 2.4 + k * 0.37, 0.1, 0.06, 3.05]);
    wallRects(b, grille, P.steel, [-W / 2, 0, ZC], '-x', 0.06);
    const screens: Rect[] = [];
    for (const u of [-3.6, 0.4, 3.6]) screens.push([u, 1.0, 2.4, 2.6]);
    wallRects(b, screens, P.cladGrey, [0, 0, ZB], '-z', 0.04);
    wallRects(b, [[-4.0, 1.0, 3.0, 2.6], [1.5, 1.0, 3.0, 2.6]], P.cladGrey, [W / 2, 0, ZC], '+x', 0.04);
  },
};
