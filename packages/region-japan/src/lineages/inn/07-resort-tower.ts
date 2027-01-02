import { P, car, lamp, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Quads, boat, jetty, lakeEdge } from './shared';

/*
 * Stands alone, 62 x 46: the approach and doors on the land side (+Z), the lake along the back (-Z).
 * The model digs its own strip of lake from z = -23 to the quay at z = -18.4. The tower is a slab
 * bent to an arc whose outer, convex side faces the lake, so that every guest room has the view; the
 * corridor side, towards the town, is plainer. Seventeen storeys stand for the real thirty-eight.
 *
 * To keep it cheap each face is one full-height skin of metal with one band of glass a storey.
 */

const ZC = 19.0; // centre of the arcs
const RO = 33.5; // lake face: z = -14.5 in the middle
const RI = 24.5; // land face: z = -5.5 in the middle
const HALF = 0.62; // half the angle of the arc
const BASE = 6.4; // the open lobby storeys below the rooms
const FL = 3.05;
const NF = 17;
const SEG = 12;

/** A band of the arc's skin between two heights and two angles; r is its radius. */
function arc(q: Quads, r: number, y0: number, y1: number, a0: number, a1: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n;
    const s = a0 + ((a1 - a0) * (i + 1)) / n;
    const x0 = Math.sin(p) * r, z0 = ZC - Math.cos(p) * r;
    const x1 = Math.sin(s) * r, z1 = ZC - Math.cos(s) * r;
    q.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]);
  }
}

/** The solid between the two arcs, from y0 to y1: both faces, the ends, top and underside. */
function slab(b: Builder, r0: number, r1: number, half: number, y0: number, y1: number, color: number, n = SEG, glass = false): void {
  const q = new Quads();
  arc(q, r1, y0, y1, -half, half, n);
  arc(q, r0, y0, y1, -half, half, n);
  for (const a of [-half, half]) {
    const s = Math.sin(a), c = Math.cos(a);
    q.quad([s * r0, y0, ZC - c * r0], [s * r1, y0, ZC - c * r1], [s * r1, y1, ZC - c * r1], [s * r0, y1, ZC - c * r0]);
  }
  for (const y of [y0, y1]) for (let i = 0; i < n; i++) {
    const p = -half + (2 * half * i) / n, s = -half + (2 * half * (i + 1)) / n;
    q.quad([Math.sin(p) * r0, y, ZC - Math.cos(p) * r0], [Math.sin(p) * r1, y, ZC - Math.cos(p) * r1], [Math.sin(s) * r1, y, ZC - Math.cos(s) * r1], [Math.sin(s) * r0, y, ZC - Math.cos(s) * r0]);
  }
  b.add(q.geometry(), color, { jitter: false, mat: glass ? 'glass' : 'matte' });
}

export const resortTower: BuildingDef = {
  id: 'resort-tower',
  name: 'Lakeside hotel tower',
  style: 'Bubble-era high-rise',
  date: '1989',
  summary:
    'In the bubble of the late 1980s land and money seemed to have no limit, and a law of 1987 favoured resorts. Railway and property groups put up big hotels like this one on lakes, coasts and ski slopes. ' +
    'It is a thin slab bent to a curve so that every room looks at the water, sheathed in aluminium and glass, with a lobby several storeys high, halls for weddings and conferences, a pool and a pier. ' +
    'It opened just before the crash, at a height nothing else in the town approaches. The model is reduced: about 60 m and 17 floors of rooms, where the real tower has 38 storeys and stands more than twice as high.',
  materials: ['steel frame', 'aluminium panels', 'glass', 'granite paving', 'concrete'],
  modelledOn:
    'The Otsu Prince Hotel, now the Lake Biwa Otsu Prince Hotel, by Tange Kenzo (April 1989): 38 storeys and about 137 m, the tallest building in Shiga, with 529 rooms all facing the lake. The curved slab, the high lobby, the lake-shaped pool and the pier are taken from it; the height is roughly halved, and the cladding and the low wing are generic.',
  lookFor: [
    { label: 'Curved slab', note: 'One room deep, with the corridor on the landward side. Bending the slab gives each room a slightly different view of the lake.', at: [0, 34, -15.2] },
    { label: 'Curtain wall', note: 'Aluminium panels and bands of glass hung on the frame. They keep out the weather and carry nothing.', at: [9.0, 26, -3.0] },
    { label: 'High lobby', note: 'A glass hall several storeys tall, where the guest coming in from the drive sees straight through to the water.', at: [0, 5.0, 1.8] },
    { label: 'Pool in the shape of the lake', note: 'The outdoor pool, open in summer, has the outline of Lake Biwa: broad to the north, narrow to the south.', at: [23.4, 0.7, -9.0] },
    { label: 'Pier', note: 'A landing for excursion boats, so that guests can go straight from the lobby on to the lake.', at: [-20.5, 1.0, -20.8] },
  ],
  build(b) {
    const metal = b.pick([tint(P.aluminium, 0.05), tint(P.aluminium, 0.03)]);
    const trim = tint(P.aluminium, -0.08);
    const Q = { jitter: false };
    lakeEdge(b, 62, -23, -18.4, { stone: P.concreteWhite, top: P.paving });
    b.box(61.6, 0.05, 38.6, P.grass, { at: [0, 0, 3.2], ...Q });
    b.box(61.6, 0.08, 3.0, P.paving, { at: [0, 0, -14.9], ...Q });

    // ---- the tower: the lobby storeys in glass behind deep piers, then the floors of rooms
    const top = BASE + NF * FL;
    slab(b, RI + 0.7, RO - 0.7, HALF - 0.02, 0, BASE, P.glass, SEG, true);
    const pier = new Quads();
    for (const a of linspace(9, -HALF + 0.03, HALF - 0.03)) for (const r of [RI + 0.3, RO - 0.3]) {
      const x = Math.sin(a) * r, z = ZC - Math.cos(a) * r;
      pier.slab(x - 0.35, x + 0.35, 0, BASE, z - 0.35, z + 0.35);
    }
    b.add(pier.geometry(), metal, Q);
    slab(b, RI, RO, HALF, BASE, top, metal);
    // one band of glass a storey on both faces: deep on the lake side, shallow on the corridor side
    const lake = new Quads();
    const land = new Quads();
    for (let k = 0; k < NF; k++) {
      const y = BASE + k * FL;
      arc(lake, RO + 0.05, y + 0.75, y + 2.75, -HALF + 0.03, HALF - 0.03, SEG);
      arc(land, RI - 0.05, y + 1.05, y + 2.35, -HALF + 0.1, -0.09, 5);
      arc(land, RI - 0.05, y + 1.05, y + 2.35, 0.09, HALF - 0.1, 5);
    }
    b.add(lake.geometry(), P.glass, { mat: 'glass', ...Q });
    b.add(land.geometry(), P.glass, { mat: 'glass', ...Q });
    // slim upright ribs between the rooms on the lake side, the full height
    const ribs = new Quads();
    for (let i = 0; i <= 24; i++) {
      const a = -HALF + 0.03 + ((2 * HALF - 0.06) * i) / 24;
      const s = Math.sin(a), c = Math.cos(a), r0 = RO, r1 = RO + 0.28;
      const u = 0.09 * c, v = 0.09 * s;
      ribs.quad([s * r1 - u, BASE, ZC - c * r1 - v], [s * r1 + u, BASE, ZC - c * r1 + v], [s * r1 + u, top, ZC - c * r1 + v], [s * r1 - u, top, ZC - c * r1 - v]);
      for (const e of [1, -1]) ribs.quad([s * r0 + e * u, BASE, ZC - c * r0 + e * v], [s * r1 + e * u, BASE, ZC - c * r1 + e * v], [s * r1 + e * u, top, ZC - c * r1 + e * v], [s * r0 + e * u, top, ZC - c * r0 + e * v]);
    }
    b.add(ribs.geometry(), tint(metal, 0.03), Q);
    // the lift core on the landward side, a plain shaft with a slot of glass
    b.box(5.6, top + 3.4, 3.0, metal, { at: [0, 0, -4.6], ...Q });
    b.panel(1.5, top - BASE - 1, P.glass, { at: [0, BASE + 0.5, -3.1], facing: '+z', mat: 'glass' });
    // stair slots up the narrow ends
    b.sym((s) => {
      const r = (RI + RO) / 2;
      b.group({ at: [s * Math.sin(HALF) * r, BASE, ZC - Math.cos(HALF) * r], rotY: s > 0 ? Math.PI / 2 - HALF : -Math.PI / 2 + HALF }, () => b.panel(1.3, NF * FL - 1.2, P.glassDark, { at: [0, 0.6, 0], mat: 'glass', depth: 0.05 }));
    });

    // ---- the crown: a lounge glazed all round under a thin lid, plant behind it
    slab(b, RI + 0.8, RO - 0.4, HALF - 0.02, top, top + 2.8, P.glass, SEG, true);
    slab(b, RI, RO + 0.3, HALF, top + 2.8, top + 3.6, metal);
    slab(b, RI + 2.2, RO - 2.6, HALF - 0.16, top + 3.6, top + 5.0, trim, 6);
    for (const a of [-HALF + 0.05, HALF - 0.05, 0]) {
      const x = Math.sin(a) * (RI + 4), z = ZC - Math.cos(a) * (RI + 4);
      b.box(0.16, a ? 0.9 : 1.6, 0.16, P.steel, { at: [x, top + (a ? 3.6 : 5.0), z], ...Q });
      b.box(0.34, 0.3, 0.34, P.neonRed, { at: [x, top + (a ? 4.5 : 6.6), z], ...Q });
    }

    // ---- the lobby hall and the drive under its canopy
    b.box(17, 7.4, 6.6, P.glass, { at: [0, 0, -1.8], mat: 'glass' });
    b.box(18.2, 0.7, 7.8, metal, { at: [0, 7.4, -1.7] });
    const mull = new Quads();
    for (const x of linspace(9, -8.5, 8.5)) mull.slab(x - 0.09, x + 0.09, 0, 7.4, 1.5, 1.66, false);
    mull.slab(-8.5, 8.5, 3.5, 3.66, 1.5, 1.64, false);
    b.add(mull.geometry(), trim, Q);
    b.box(15, 0.55, 8.0, metal, { at: [0, 4.4, 6.0] });
    b.box(14.0, 0.06, 7.2, P.windowLit, { at: [0, 4.35, 6.0], ...Q });
    b.sym((s) => b.cyl(0.38, 4.4, P.stainless, { at: [s * 5.8, 0, 8.8], segs: 8 }));
    b.cyl(1.3, 2.9, P.glassDark, { at: [0, 0, 2.0], segs: 8, mat: 'glass' });
    b.light([0, 0, 6], 9, 0xfff0d0);

    // ---- the low wing: banquet halls and restaurants on the left, two storeys, stone below glass above
    const wx = -20.6, ww = 19.4, wz = 4.6, wd = 16.6;
    b.box(ww, 8.6, wd, P.concreteWhite, { at: [wx, 0, wz] });
    b.box(ww + 0.5, 0.7, wd + 0.5, metal, { at: [wx, 8.6, wz] });
    for (const [z, f] of [[wz + wd / 2, '+z'], [wz - wd / 2, '-z']] as const) {
      b.panel(ww - 1.6, 2.7, P.glass, { at: [wx, 5.1, z], facing: f, mat: 'glass' });
      b.panel(ww - 5, 2.5, P.glassDark, { at: [wx, 0.6, z], facing: f, mat: 'glass' });
      const m = new Quads();
      for (const x of linspace(9, -ww / 2 + 0.9, ww / 2 - 0.9)) m.slab(x - 0.12, x + 0.12, 0, 8.6, 0, 0.3, false);
      b.group({ at: [wx, 0, z], rotY: f === '+z' ? 0 : Math.PI }, () => b.add(m.geometry(), metal, Q));
    }
    b.panel(wd - 3, 2.7, P.glass, { at: [wx - ww / 2, 5.1, wz], facing: '-x', mat: 'glass' });
    b.panel(3.4, 3.2, P.cladGrey, { at: [wx - ww / 2, 0, wz + 3], facing: '-x' });
    for (const x of [-26, -21.5]) b.box(3.2, 1.5, 2.6, P.cladGrey, { at: [x, 9.3, wz - 3.5] });
    b.pyramid(5, 5, 2.4, P.glass, { at: [-16.4, 9.3, 6.4], mat: 'glass' });

    // ---- the pool on the right, in the outline of the lake, its long axis along Z
    const shape: [number, number][] = [[-0.9, 5.6], [0.3, 5.7], [0.7, 3.4], [1.3, 1.6], [3.4, 0.2], [4.3, -2.2], [3.9, -5.0], [2.0, -6.4], [-0.6, -6.0], [-2.6, -4.0], [-3.1, -1.4], [-1.9, 1.0], [-1.0, 3.0]];
    // north, the broad end, lies towards the water
    const px = 23.4, pz = -5.6;
    b.box(14.0, 0.12, 15.4, P.concreteWhite, { at: [px, 0, pz], ...Q });
    const poly = (g: number, y: number, h: number, c: number, glass = false) =>
      b.extrude(shape.map(([x, z]) => [x * g, -z * g] as [number, number]), h, c, { at: [px, y, pz], rot: [-Math.PI / 2, 0, 0], ...Q, mat: glass ? 'glass' : 'matte' });
    poly(1.08, 0.15, 0.3, P.tileWhite);
    poly(1.0, 0.2, 0.26, tint(P.water, 0.06), true);
    for (let i = 0; i < 5; i++) {
      b.box(0.65, 0.3, 1.7, P.white, { at: [29.2, 0.12, -11 + i * 2.6], ...Q });
      if (i % 2) continue;
      b.cyl(0.05, 2.2, P.white, { at: [28.4, 0.12, -9.8 + i * 2.6], segs: 5 });
      b.cone(1.2, 0.5, [P.totanBlue, P.white, P.cladYellow][i / 2], { at: [28.4, 2.1, -9.8 + i * 2.6], segs: 8 });
    }
    b.box(5.0, 2.6, 2.4, P.concreteWhite, { at: [20.4, 0, 4.0] });
    b.box(5.6, 0.25, 3.0, metal, { at: [20.4, 2.6, 4.0] });

    // ---- the pier, and an excursion launch alongside
    jetty(b, -20.5, -17.6, -22.8, 2.6, P.concreteWhite, { y: 0.15 });
    b.sym((s) => {
      const q = new Quads();
      for (const z of [-18.8, -20.7, -22.6]) q.slab(-20.5 + s * 1.22 - 0.04, -20.5 + s * 1.22 + 0.04, 0.15, 1.1, z - 0.04, z + 0.04);
      q.slab(-20.5 + s * 1.22 - 0.03, -20.5 + s * 1.22 + 0.03, 1.05, 1.12, -22.7, -18.6);
      b.add(q.geometry(), P.white);
    });
    boat(b, 8.0, 2.4, [-13.4, -1.4, -21.0], Math.PI / 2, P.white);
    b.box(4.2, 1.1, 1.7, P.white, { at: [-13.0, -0.95, -21.0] });
    b.box(4.0, 0.5, 1.74, P.glassDark, { at: [-13.0, -0.5, -21.0], ...Q });

    // ---- the approach: drive, planted island, cars, a coach, lamps and young pines
    b.box(17, 0.1, 7.2, P.tarmac, { at: [0, 0, 6.2], ...Q });
    b.sym((s) => b.box(5.4, 0.1, 13.2, P.tarmac, { at: [s * 9.6, 0, 16.4], ...Q }));
    b.box(24.6, 0.1, 4.6, P.tarmac, { at: [0, 0, 12.0], ...Q });
    b.box(12.6, 0.4, 6.6, P.concreteWhite, { at: [0, 0, 18.6] });
    b.box(12.0, 0.45, 6.0, P.moss, { at: [0, 0, 18.6], ...Q });
    b.box(15.4, 0.09, 13.0, P.tarmac, { at: [21.6, 0, 14.2], ...Q });
    const lines = new Quads();
    for (const x of linspace(6, 15.6, 28.6)) lines.slab(x - 0.06, x + 0.06, 0.09, 0.11, 9.0, 13.2).slab(x - 0.06, x + 0.06, 0.09, 0.11, 16.0, 20.2);
    b.add(lines.geometry(), P.white, Q);
    for (const [x, z, c] of [[16.9, 11.2, P.white], [19.5, 11.2, P.black], [24.7, 11.2, P.white], [22.1, 18.0, P.cladGrey]] as const) car(b, 'modern', c, [x, 0.09, z], Math.PI);
    car(b, 'modern', P.black, [-2.4, 0.1, 6.6], Math.PI / 2);
    b.loose(() => {
      b.group({ at: [-9.6, 0.1, 15.6] }, () => {
        b.box(2.4, 2.9, 10.4, P.white, { at: [0, 0.45, 0] });
        b.box(2.44, 1.0, 10.0, P.windowDark, { at: [0, 1.95, 0.1], ...Q, glow: false });
        b.box(2.44, 0.3, 10.4, P.totanBlue, { at: [0, 1.0, 0], ...Q });
        for (const z of [-3.4, 3.2]) b.sym((s) => b.log(0.48, 0.3, 0x1d1d1f, { at: [s * 1.05, 0, z], segs: 7 }));
      });
    });
    // the name on a low wall, as blocks, and three flagpoles
    b.box(6.4, 1.3, 0.35, P.granite, { at: [0, 0.4, 20.9] });
    for (const x of linspace(6, -2.3, 2.3)) b.box(0.55, 0.6, 0.06, P.windowLit, { at: [x, 0.75, 21.1], ...Q });
    for (const x of [-4.6, 0, 4.6]) {
      b.cyl(0.07, 9, P.aluminium, { at: [x, 0.4, 18.2], segs: 5 });
      b.loose(() => { b.box(1.7, 1.1, 0.03, [P.white, P.totanBlue, P.moss][Math.round(x / 4.6) + 1], { at: [x + 0.95, 8.1, 18.2], ...Q }); });
    }
    for (const [x, z] of [[-13.2, 9.8], [13.2, 9.8], [-13.4, 21.4], [13.0, 21.4]] as const) lamp(b, 'modern', [x, 0, z], x > 0 ? -Math.PI / 2 : Math.PI / 2);
    for (const [x, z, h] of [[-28.4, 18, 6], [-24, 20, 5.4], [-19, 17.6, 6.4], [-28.5, -9, 6], [-24.6, -12.4, 5.2], [14.6, 1.0, 5], [29.6, 6.0, 5.4]] as const) b.tree(h, { at: [x, 0, z], kind: 'round', color: x < -26 ? P.leaf : P.leafDark });

    b.collider(34, 9, { at: [0, 0, -9.0] });
    b.collider(17, 7, { at: [0, 0, -2] });
    b.collider(ww, wd, { at: [wx, 0, wz] });
    b.collider(7.4, 12, { at: [px + 0.6, 0, pz] });
    b.collider(2.5, 10.4, { at: [-9.6, 0, 15.6] });
  },
};
