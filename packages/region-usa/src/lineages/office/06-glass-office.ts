import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { HZ, Soup, Face, bays, patch, rects, ribs, streetTree } from './shared';

// a glass box on the street front (+Z), a brick-clad core on its east side, a planted roof
const X0 = -11;
const X1 = 8.4; // the glass part
const CORE = [8.4, 11.6] as const; // the core: stairs, elevators, washrooms
const Z0 = -11.5;
const Z1 = 6.5;
const G = 5.6; // the ground floor: restaurants
const FL = 4.0;
const N = 9; // office floors above
const ROOF = G + N * FL; // 41.6
const SET = 4.0; // the top floor is set back from the front, behind a planted terrace

const glassC = mix(P.glass, P.glassDark, 0.15);
const slab = P.concreteWhite;
const fin = P.aluminium;
const core = mix(P.brickRed, P.terracotta, 0.25); // terracotta rainscreen panels, in the colour of the old downtown

export const glassOffice: BuildingDef = {
  id: 'glass-office',
  name: 'Glass office building',
  style: 'Contemporary',
  date: 'c. 2015',
  summary:
    'After the mills closed, offices and shops followed the people out to the highways, and downtown emptied. ' +
    'A state law of 2009 let Allentown set aside a zone of about 50 hectares in which most state and local taxes paid by the businesses there go to pay off the buildings they move into, and from 2014 office towers of clear glass went up along Hamilton Street, with a hockey arena, apartments and parking garages beside them. ' +
    'This one is a glass box of ten storeys whose aluminium fins cut the low sun, with a core clad in terracotta-red panels, a planted roof that soaks up rain and keeps the building cool, and restaurants on the sidewalk to bring people back on foot. ' +
    'Whether such schemes revive a town or only move its offices around is still argued over.',
  materials: ['steel frame', 'low-iron glass curtain wall', 'aluminium fins', 'terracotta rainscreen panels', 'planted roof'],
  lookFor: [
    { label: 'Curtain wall', note: 'The outer wall is only glass in a light aluminium grid hung from the floor edges: it carries nothing but itself.', at: [-4.0, 22, Z1 + 0.5] },
    { label: 'Aluminium fins', note: 'Upright fins on the street and side fronts shade the glass from low morning and evening sun, cutting the cost of cooling.', at: [X0 - 0.5, 18, 0.0] },
    { label: 'Planted roof', note: 'Sedum and grasses on the roof and a terrace with trees on the top floor: they hold back rainwater and insulate the offices.', at: [-3.0, ROOF + 1.2, Z1 - SET / 2] },
    { label: 'Sidewalk restaurants', note: 'Tables and umbrellas outside the glass ground floor: the tax scheme wanted people on the street again, not only in their cars.', at: [-6.0, 2.0, 10.0] },
    { label: 'Terracotta core', note: 'Stairs, elevators and restrooms are gathered in a solid tower at one side, clad in red panels that answer the brick of the older buildings.', at: [CORE[1] + 0.3, 30, 0] },
  ],
  modelledOn:
    'The office buildings put up on Hamilton Street, Allentown, from 2014 under the Neighborhood Improvement Zone (the City Center buildings and their neighbours), in general terms; the fins, the terracotta core and the planted roof are generic features of the type',
  build(b) {
    const S = new Soup(b);
    const xc = (X0 + X1) / 2;
    const W = X1 - X0;
    const D = Z1 - Z0;
    const zc = (Z0 + Z1) / 2;

    // ---- the sidewalk: brick pavers, a granite curb, street trees in grilles
    patch(b, 23.8, HZ - Z1 + 0.2, mix(P.brickRed, P.paving, 0.35), [0, (Z1 - 0.2 + HZ) / 2], 0.1);
    b.box(23.8, 0.16, 0.25, P.granite, { at: [0, 0, HZ - 0.25], jitter: false });
    patch(b, 23.8, Z1 - Z0 + 1.0, P.paving, [0, (Z0 - 1.0 + Z1) / 2], 0.06);
    for (const x of [-8.5, 3.5]) streetTree(b, [x, HZ - 2.2], 5.5);

    // ---- the ground floor: restaurants behind glass, set back under the floor above
    S.box(glassC, X0 + 0.8, X1, 0.1, G, Z0, Z1 - 1.2, ['bottom', 'top'], 'glass');
    const gf = new Face([xc + 0.4, 0, Z1 - 1.2], '+z');
    const mull: [number, number, number, number, number][] = bays(7, W - 0.8).map((u) => [u - (W - 0.8) / 14, 0.1, 0.1, G - 0.1, 0.08]);
    ribs(S, P.castIron, gf, mull);
    rects(S, P.castIron, gf, [[0, 3.6, W - 0.8, 0.1]], 0.08);
    for (const x of [-7.0, 1.5]) b.panel(1.8, 2.5, P.castIron, { at: [x, 0.1, Z1 - 1.2], facing: '+z', depth: 0.1 });
    // columns at the front edge carrying the floors
    for (const u of bays(4, W)) b.box(0.5, G, 0.5, slab, { at: [xc + u, 0.1, Z1 - 0.35] });

    // ---- the office floors: a glass box with white slab edges and aluminium fins
    const y0 = G;
    const top = ROOF - FL; // the setback top floor sits on this
    S.box(glassC, X0, X1, y0, top, Z0, Z1, ['top'], 'glass');
    S.box(glassC, X0, X1, top, ROOF, Z0, Z1 - SET, ['bottom', 'top'], 'glass');
    const fronts: { f: Face; len: number; fins: boolean; y1: number; n: number }[] = [
      { f: new Face([xc, 0, Z1], '+z'), len: W, fins: true, y1: top, n: 13 },
      { f: new Face([xc, 0, Z1 - SET], '+z'), len: W, fins: false, y1: ROOF, n: 13 },
      { f: new Face([X0, 0, zc], '-x'), len: D, fins: true, y1: top, n: 12 },
      { f: new Face([xc, 0, Z0], '-z'), len: W, fins: false, y1: ROOF, n: 9 },
    ];
    for (const { f, len, fins, y1, n } of fronts) {
      const ys0 = f === fronts[1].f ? top : y0;
      const lines: [number, number, number, number][] = [];
      for (let y = ys0; y < y1 - 0.1; y += FL) lines.push([0, y, len, 0.45]);
      rects(S, slab, f, lines, 0.04);
      const mul: [number, number, number, number][] = [];
      for (const u of bays(n, len)) mul.push([u - len / n / 2, ys0, 0.06, y1 - ys0]);
      rects(S, fin, f, mul, 0.05);
      if (fins) {
        const fl: [number, number, number, number, number][] = [];
        for (let i = 1; i < n; i += 1) fl.push([-len / 2 + (i * len) / n, ys0, 0.1, y1 - ys0 + 0.4, 0.7]);
        ribs(S, fin, f, fl, true);
      }
    }
    // slab edges round the setback, on the side of the top floor
    const sideTop = new Face([X0, 0, zc - SET / 2], '-x');
    rects(S, slab, sideTop, [[0, top, D - SET, 0.45]], 0.04);

    // ---- the core: a solid tower of terracotta panels, standing above the roof
    const cw = CORE[1] - CORE[0];
    const cx = (CORE[0] + CORE[1]) / 2;
    const ctop = ROOF + 3.6;
    S.box(core, CORE[0], CORE[1], 0.1, ctop, Z0, Z1 - 0.8, ['bottom']);
    for (const { f, len } of [
      { f: new Face([CORE[1], 0, zc - 0.4], '+x'), len: D - 0.8 },
      { f: new Face([cx, 0, Z1 - 0.8], '+z'), len: cw },
      { f: new Face([cx, 0, Z0], '-z'), len: cw },
    ]) {
      const joints: [number, number, number, number][] = [];
      for (let y = 1.2; y < ctop; y += 1.2) joints.push([0, y, len, 0.05]);
      rects(S, tint(core, -0.12), f, joints, 0.02);
    }
    // a slot of glass up the core's street end (the stair), and the core's side window strips
    rects(S, glassC, new Face([cx, 0, Z1 - 0.8], '+z'), [[0, G, 1.2, ROOF - G]], 0.04, 'glass');
    rects(S, glassC, new Face([CORE[1], 0, zc - 0.4], '+x'), [[-3, G, 0.8, ROOF - G], [5, G, 0.8, ROOF - G]], 0.04, 'glass');

    // ---- the roofs: sedum over the office floors, a terrace with planters on the setback
    S.box(mix(P.grass, P.grassDry, 0.4), X0 + 0.3, X1 - 0.2, ROOF, ROOF + 0.35, Z0 + 0.3, Z1 - SET - 0.3, ['bottom']);
    S.box(P.paving, X0 + 0.2, X1, top, top + 0.15, Z1 - SET, Z1 - 0.1, ['bottom']);
    // a glass balustrade round the terrace
    const bal = new Face([xc, 0, Z1 - 0.1], '+z');
    rects(S, mix(P.glass, P.white, 0.3), bal, [[0, top + 0.15, W - 0.2, 1.1]], 0.0, 'glass');
    S.box(fin, X0 + 0.1, X1, top + 1.25, top + 1.32, Z1 - 0.15, Z1 - 0.05, []);
    for (const [x, z] of [[-8.6, Z1 - 1.4], [-3.0, Z1 - 2.4], [3.4, Z1 - 1.4]] as [number, number][]) {
      b.box(1.6, 0.6, 1.6, P.concreteDark, { at: [x, top + 0.15, z] });
      b.loose(() => {
        b.tree(3.0, { kind: 'round', at: [x, top + 0.75, z] });
      });
    }
    // grasses in long planters on the main roof, and the plant behind a screen
    for (const z of [Z0 + 2.5, Z0 + 6.0]) S.box(P.hedge, X0 + 1.5, X0 + 9, ROOF + 0.35, ROOF + 0.75, z - 0.5, z + 0.5, ['bottom']);
    S.box(P.cladGrey, -1.0, 6.4, ROOF + 0.35, ROOF + 3.0, Z0 + 1.0, Z0 + 7.0, ['bottom']);
    const scr = new Face([2.7, 0, Z0 + 7.0], '+z');
    const louv: [number, number, number, number][] = [];
    for (let y = ROOF + 0.6; y < ROOF + 2.9; y += 0.3) louv.push([0, y, 7.2, 0.08]);
    rects(S, tint(P.cladGrey, 0.15), scr, louv, 0.03);
    // solar panels on the sedum
    for (const x of [-9.0, -6.4]) b.box(2.2, 0.08, 4.0, P.solar, { at: [x, ROOF + 0.7, Z0 + 4.5], rot: [0.3, 0, 0], jitter: false });

    // ---- the sidewalk restaurants: tables and umbrellas, a low planter rail
    b.loose(() => {
      for (const [x, z] of [[-9.0, 9.2], [-6.0, 10.4], [-3.0, 9.2], [0.2, 10.4]] as [number, number][]) {
        b.cyl(0.4, 0.75, P.castIron, { at: [x, 0.1, z], segs: 8, rTop: 0.42 });
        b.cyl(0.04, 2.3, P.aluminium, { at: [x, 0.1, z], segs: 4 });
        b.cone(1.4, 0.55, P.cream, { at: [x, 2.2, z], segs: 8 });
        for (const a of [0, Math.PI]) b.box(0.42, 0.45, 0.42, P.castIron, { at: [x + Math.cos(a) * 0.75, 0.1, z + Math.sin(a) * 0.75] });
      }
    });
    for (const x of [-10.8, 1.8]) b.box(0.4, 0.7, 4.0, P.concreteDark, { at: [x, 0.1, 9.6] });
    // bicycle hoops
    for (const x of [5.6, 6.6, 7.6]) {
      for (const z of [9.3, 9.9]) b.box(0.05, 0.8, 0.05, P.stainless, { at: [x, 0.1, z], jitter: false });
      b.box(0.05, 0.05, 0.65, P.stainless, { at: [x, 0.88, 9.6], jitter: false });
    }

    S.flush();
    b.collider(CORE[1] - X0 + 0.8, D, { at: [(X0 + CORE[1]) / 2, 0, zc] });
  },
};
