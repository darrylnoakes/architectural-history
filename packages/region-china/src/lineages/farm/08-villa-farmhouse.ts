import { P, bays, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { field, flats, patch } from './shared';

/*
 * The rich farmer's "villa" of the 1990s, on a plot of its own (30 × 26: x from -15 to 15, z from -13
 * to 13), the village road along the front (+Z). Three storeys faced in white tile under a hipped roof
 * of blue glazed tile with a steel ball on top, a columned porch carrying balconies over the middle
 * bay, a walled yard with a steel gate between two stone lions.
 */

const X = 0;
const Z = -3.0;
const XS = bays([3.8, 4.4, 3.8]);
const W = XS[3] - XS[0];
const D = 10.0;
const PL = 0.45; // plinth
const FH = 3.2; // storey
const TOP = PL + FH * 3;
const PROJ = 1.6; // the middle bay's porch and balconies
const FZ = Z + D / 2;
const BZ = Z - D / 2;

const TILE = P.tileWhite;
const GLASS = P.glassBlue;
const ALU = P.aluminium;
const GLAZE = mix(P.cladBlue, P.steelRoofBlue, 0.5); // blue glazed roof tile
const BAND = mix(P.cladBlue, P.tileWhite, 0.45); // the band of blue tile at each floor

/** A tall window of blue mirror glass in an aluminium frame with a transom. */
function blueWindow(b: Builder, w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x'): void {
  b.window(w, h, { at, facing, frame: ALU, glass: GLASS, mat: 'glass', bars: [2, 1], border: 0.08 });
  b.window(w, 0.01, { at: [at[0], at[1] + h * 0.72, at[2]], facing, frame: ALU, border: 0.0 });
}

/** A seated stone lion on a plinth, facing local +Z. */
function lion(b: Builder, at: [number, number, number], rotY: number): void {
  return b.lasting(() => {
    const stone = tint(P.jinshanGranite, 0.04);
    b.group({ at, rotY }, () => {
      b.box(0.9, 0.7, 1.2, tint(stone, -0.05), { at: [0, 0, 0] });
      b.box(0.7, 0.5, 1.0, stone, { at: [0, 0.7, -0.05] });
      b.blob(0.42, stone, { at: [0, 1.4, 0.1], stretch: [0.9, 1.1, 0.8], detail: 0 });
      b.blob(0.36, tint(stone, -0.03), { at: [0, 1.95, 0.22], stretch: [1.1, 1, 1], detail: 0 });
      b.box(0.5, 0.25, 0.2, stone, { at: [0, 1.78, 0.5] });
      b.sym((s) => b.box(0.14, 0.7, 0.16, stone, { at: [s * 0.2, 0.7, 0.4] }));
    });
  });
}

/** Balusters of a balcony front as flat pieces (two faces), `len` long, standing on `at`. */
function balusters(b: Builder, len: number, at: [number, number, number], facing: '+z' | '+x' | '-x', color: number): void {
  const r: [number, number, number, number][] = [];
  const n = Math.max(2, Math.round(len / 0.24));
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + 0.15 + ((len - 0.3) * i) / (n - 1);
    r.push([x, 0.1, 0.08, 0.14], [x, 0.24, 0.15, 0.36], [x, 0.6, 0.07, 0.12], [x, 0.72, 0.12, 0.2]);
  }
  const back = facing === '+z' ? '-z' : facing === '+x' ? '-x' : '+x';
  flats(b, r, color, at, facing, 0.0);
  flats(b, r, color, at, back, 0.0);
  b.group({ at, rotY: facing === '+z' ? 0 : Math.PI / 2 }, () => {
    b.box(len, 0.1, 0.18, color, { at: [0, 0.92, 0] });
    b.box(len, 0.1, 0.18, color, { at: [0, 0, 0] });
  });
}

export const villaFarmhouse: BuildingDef = {
  id: 'villa-farmhouse',
  name: 'Farmer’s villa',
  style: 'Township-enterprise years, southern Jiangsu',
  date: 'c. 1997',
  summary:
    'In the 1990s the villages of southern Jiangsu grew rich on their township and village factories, and families who had built two storeys in the 1980s built again, higher and grander, often with the money of sons in the factories. ' +
    'The "villa" (bieshu) is three storeys of brick and concrete faced in white ceramic tile, with windows of blue mirror glass in aluminium, Roman columns at the door carrying balconies, and a hipped roof of glazed tile crowned with a polished steel ball. ' +
    'It stands in a walled yard behind a steel gate guarded by a pair of stone lions. From the 2000s many such houses were pulled down when the land was taken for development zones and the families moved into flats.',
  materials: ['brick and reinforced concrete', 'white ceramic tile', 'blue reflective glass', 'aluminium window frames', 'blue glazed roof tiles', 'stainless steel'],
  modelledOn:
    'No particular house. The type is the third generation of rural housing in the Wuxi, Suzhou and Changzhou countryside, built from the late 1980s to the early 2000s.',
  influences: ['industrial-park'],
  lookFor: [
    { label: 'White tile facing', note: 'Small white ceramic tiles, easy to wash and never needing paint, with bands of blue at each floor: the dress of the new prosperity, in town and country alike.', at: [X + XS[0] + 0.6, PL + FH * 1.5, FZ + 0.1] },
    { label: 'Blue mirror glass', note: 'Reflective blue glass in aluminium frames, the most up-to-date material of the 1990s.', at: [X + (XS[2] + XS[3]) / 2, PL + FH + 1.2, FZ + 0.12] },
    { label: 'Roman columns and balconies', note: 'A porch of round columns with classical capitals carries a stack of balconies over the front door: a borrowed Western grandeur.', at: [X - 2.0, PL + 1.6, FZ + PROJ] },
    { label: 'Glazed-tile roof with a steel ball', note: 'A hipped roof of blue glazed tile, a material once kept for palaces and temples, topped with a polished steel ball on a spike.', at: [X, TOP + 3.4, Z] },
    { label: 'Gate with stone lions', note: 'A pair of carved lions guards the gate, as they once guarded yamen and the houses of officials.', at: [X - 2.3, 1.6, 11.2] },
  ],
  build(b) {
    const concrete = tint(P.concrete, 0.05);
    const render = tint(P.whiteRender, -0.02);
    const stone = tint(P.jinshanGranite, 0.06);

    // ---- the yard: concrete, a strip of grass and shrubs along the wall
    patch(b, 27.0, 13.6, concrete, [0, 5.0], 0.06);
    b.deck(27.0, 13.6, 0.06, { at: [0, 0, 5.0] });
    patch(b, 3.6, 2.0, concrete, [0, 12.8], 0.06);

    // ---- the house: three storeys, white tile, blue bands at the floors, granite plinth
    b.box(W + 0.12, PL, D + 0.12, stone, { at: [X, 0, Z] });
    b.box(W, TOP - PL, D, TILE, { at: [X, PL, Z] });
    for (let f = 1; f <= 3; f++) b.box(W + 0.06, 0.3, D + 0.06, BAND, { at: [X, PL + FH * f - 0.3, Z], jitter: false });
    // the tile joints, a faint grid on the front and the sides
    const grid = (len: number): [number, number, number, number][] => {
      const r: [number, number, number, number][] = [];
      for (let y = PL + 0.6; y < TOP - 0.2; y += 0.6) r.push([0, y, len - 0.04, 0.025]);
      for (let x = -len / 2 + 0.6; x < len / 2 - 0.1; x += 0.6) r.push([x, PL, 0.025, TOP - PL - 0.05]);
      return r;
    };
    const joint = tint(TILE, -0.07);
    flats(b, grid(W), joint, [X, 0, BZ], '-z', 0.015);
    flats(b, grid(D), joint, [X + W / 2, 0, Z], '+x', 0.015);
    flats(b, grid(D), joint, [X - W / 2, 0, Z], '-x', 0.015);
    // the roof: a hip of blue glazed tile on a moulded cornice, a steel ball on a spike at the top
    b.box(W + 0.7, 0.35, D + 0.7, render, { at: [X, TOP, Z] });
    b.hip(W + 0.4, D + 0.4, 3.0, GLAZE, { at: [X, TOP + 0.35, Z], overhang: 0.55, ridge: 4.0 });
    b.box(4.3, 0.18, 0.3, tint(GLAZE, 0.08), { at: [X, TOP + 3.3, Z] });
    b.cyl(0.04, 1.4, P.stainless, { at: [X, TOP + 3.4, Z], segs: 6 });
    b.sphere(0.32, P.stainless, { at: [X, TOP + 4.1, Z], segs: 10, mat: 'glass' });
    b.sym((s) => b.sphere(0.16, P.stainless, { at: [X + s * 2.1, TOP + 3.6, Z], segs: 8, mat: 'glass' }));

    // ---- the middle bay: a porch of Roman columns carrying two balconies and a gable at the top
    const mx = X + (XS[1] + XS[2]) / 2;
    const mw = XS[2] - XS[1];
    b.sym((s) => b.column(0.22, FH - 0.2, P.whiteRender, { at: [mx + s * (mw / 2 - 0.2), PL, FZ + PROJ - 0.3], order: 'ionic' }));
    b.box(mw + 0.3, PL, PROJ + 0.6, stone, { at: [mx, 0, FZ + (PROJ + 0.6) / 2] });
    b.stairs(mw - 0.6, PL, 0.9, 3, stone, { at: [mx, 0, FZ + PROJ + 1.05] });
    for (let f = 1; f <= 2; f++) {
      const y = PL + FH * f;
      b.box(mw + 0.3, 0.22, PROJ + 0.1, render, { at: [mx, y - 0.22, FZ + PROJ / 2] });
      balusters(b, mw + 0.2, [mx, y, FZ + PROJ - 0.05], '+z', render);
      b.sym((s) => balusters(b, PROJ - 0.1, [mx + s * (mw / 2 + 0.05), y, FZ + PROJ / 2], '+x', render));
    }
    // over the top balcony, a pediment-like gable of glazed tile on two square piers
    b.sym((s) => b.box(0.35, FH - 0.2, 0.35, render, { at: [mx + s * (mw / 2 - 0.05), PL + FH * 2, FZ + PROJ - 0.2] }));
    b.box(mw + 0.4, 0.3, PROJ + 0.3, render, { at: [mx, TOP - 0.2, FZ + PROJ / 2] });
    b.gable(mw + 0.4, PROJ + 1.6, 1.5, GLAZE, { at: [mx, TOP + 0.1, FZ + 0.2], ridge: 'z', overhang: 0.25, wall: render });
    b.sphere(0.2, P.stainless, { at: [mx, TOP + 1.8, FZ + PROJ + 0.9], segs: 8, mat: 'glass' });
    // the front door: double leaves of glass and steel, with a fanlight; doors onto the balconies above
    b.panel(2.4, 2.75, ALU, { at: [mx, PL, FZ], facing: '+z', depth: 0.05 });
    b.panel(2.1, 2.1, P.stainless, { at: [mx, PL, FZ], facing: '+z', depth: 0.08, mat: 'glass' });
    b.panel(0.04, 2.1, tint(P.stainless, -0.2), { at: [mx, PL, FZ], facing: '+z', depth: 0.1 });
    b.panel(2.1, 0.5, GLASS, { at: [mx, PL + 2.2, FZ], facing: '+z', depth: 0.08, mat: 'glass', shape: 'segmental' });
    for (let f = 1; f <= 2; f++) blueWindow(b, 2.2, 2.4, [mx, PL + FH * f, FZ + 0.02], '+z');

    // ---- the side bays: big windows of blue glass front and back, smaller on the ends
    for (let f = 0; f < 3; f++) {
      const y = PL + FH * f + 0.9;
      for (const i of [0, 2]) {
        const cx = X + (XS[i] + XS[i + 1]) / 2;
        blueWindow(b, 2.4, 1.8, [cx, y, FZ + 0.02], '+z');
        blueWindow(b, 1.6, 1.5, [cx, y + 0.2, BZ - 0.02], '-z');
      }
      blueWindow(b, 1.4, 1.5, [mx, y + 0.2, BZ - 0.02], '-z');
      b.sym((s) => blueWindow(b, 1.2, 1.5, [X + s * (W / 2 + 0.02), y + 0.2, Z + 1.6], s > 0 ? '+x' : '-x'));
    }
    // air-conditioner boxes on the back and the end
    for (const [x, y] of [[XS[0] + 1.0, PL + FH + 0.6], [XS[2] + 2.6, PL + FH * 2 + 0.6], [XS[2] + 1.0, PL + 0.6]] as const) {
      b.box(0.85, 0.6, 0.32, P.white, { at: [X + x, y, BZ - 0.2] });
      b.box(0.9, 0.05, 0.4, P.steel, { at: [X + x, y - 0.06, BZ - 0.2] });
    }
    b.panel(1.0, 2.2, ALU, { at: [X + XS[0] + 1.2, PL, BZ - 0.02], facing: '-z', depth: 0.06 });
    b.collider(W + 0.3, D + 0.3, { at: [X, 0, Z] });

    // ---- the single-storey side range: the old kitchen with a gas bottle, and a garage
    const kx = X + W / 2 + 3.2;
    b.box(5.2, 3.2, 7.0, TILE, { at: [kx, 0, Z + 0.5] });
    b.box(5.4, 0.25, 7.2, render, { at: [kx, 3.2, Z + 0.5] });
    b.box(5.4, 0.7, 0.2, render, { at: [kx, 3.45, Z + 4.0] });
    b.panel(2.8, 2.5, P.steel, { at: [kx - 0.6, 0, Z + 4.0], facing: '+z', depth: 0.06 });
    flats(b, Array.from({ length: 9 }, (_, i) => [kx - 0.6, 0.15 + i * 0.27, 2.7, 0.03] as [number, number, number, number]), tint(P.steel, -0.15), [0, 0, Z + 4.0], '+z', 0.08);
    blueWindow(b, 1.2, 1.2, [kx + 1.7, 1.1, Z + 4.02], '+z');
    b.collider(5.4, 7.2, { at: [kx, 0, Z + 0.5] });

    // ---- the yard wall: rendered piers, a low wall and a railing; the gate with its lions
    const wallZ = 11.8;
    const wx0 = -13.6;
    const wx1 = 13.6;
    const gw = 4.0;
    const railing = (x0: number, x1: number, z0: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const alongX = Math.abs(z1 - z0) < 1e-6;
      const at: [number, number, number] = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
      b.box(alongX ? len : 0.3, 0.8, alongX ? 0.3 : len, render, { at });
      b.box(alongX ? len : 0.36, 0.08, alongX ? 0.36 : len, stone, { at: [at[0], 0.8, at[2]] });
      const r: [number, number, number, number][] = [];
      const n = Math.round(len / 0.18);
      for (let i = 0; i <= n; i++) r.push([-len / 2 + (len * i) / n, 0.88, 0.04, 0.9]);
      r.push([0, 1.7, len, 0.06]);
      flats(b, r, P.castIron, [at[0], 0, at[2]], alongX ? '+z' : '+x', 0.0);
      const np = Math.max(1, Math.round(len / 3.2));
      for (let i = 0; i <= np; i++) {
        const f = i / np;
        b.box(0.45, 1.95, 0.45, render, { at: [x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f] });
      }
      b.collider(alongX ? len : 0.4, alongX ? 0.4 : len, { at });
    };
    railing(wx0, -gw / 2 - 0.5, wallZ, wallZ);
    railing(gw / 2 + 0.5, wx1, wallZ, wallZ);
    const backZ = -11.2;
    railing(wx0, wx0, wallZ, backZ);
    railing(wx1, wx1, wallZ, backZ);
    railing(wx0, wx1, backZ, backZ);
    // behind the house, the family still keeps a vegetable plot and a path round to the back door
    patch(b, 1.6, 2.4, concrete, [X + XS[0] + 1.2, BZ - 1.2], 0.05);
    field(b, X + XS[0] + 2.4, X + XS[3] - 0.6, backZ + 0.8, BZ - 0.9, 'ploughed');
    for (let i = 0; i < 10; i++) b.blob(0.3, tint(P.leaf, 0.06 + (i % 2) * 0.05), { at: [X + XS[0] + 3.0 + i * 0.9, 0.28, BZ - 1.4 - (i % 2) * 0.9], stretch: [1, 0.6, 1], detail: 0 });
    // the gate piers, the lamps on them, the steel gate leaves standing open, the lions in front
    b.sym((s) => {
      const px = s * (gw / 2 + 0.35);
      b.box(0.8, 2.8, 0.8, render, { at: [px, 0, wallZ] });
      b.box(0.95, 0.2, 0.95, stone, { at: [px, 2.8, wallZ] });
      b.sphere(0.28, P.windowLit, { at: [px, 3.28, wallZ], segs: 8 });
      b.light([px, 0, wallZ + 0.8], 4.5, 0xfff0d0);
      b.group({ at: [s * (gw / 2 - 0.05), 0, wallZ - 0.2], rotY: s * -1.2 }, () => {
        const r: [number, number, number, number][] = [];
        for (let i = 0; i <= 9; i++) r.push([-s * (0.1 + i * 0.2), 0.1, 0.05, 2.1]);
        r.push([-s * 0.95, 0.1, 1.9, 0.08], [-s * 0.95, 1.1, 1.9, 0.08], [-s * 0.95, 2.15, 1.9, 0.1]);
        flats(b, r, P.stainless, [0, 0, 0], '+z', 0, { mat: 'glass' });
      });
      lion(b, [s * (gw / 2 + 0.35), 0, wallZ + 1.0], s * 0.15);
    });

    // ---- in the yard: the family's car, potted plants and shrubs, a satellite-free TV aerial
    car(b, 'modern', mix(P.white, P.aluminium, 0.3), [-6.0, 0.06, 6.2], 0.1);
    b.lasting(() => { for (const x of [-12.4, -10.0, 9.4, 12.2]) b.blob(0.7, P.hedge, { at: [x, 0.6, 10.6], stretch: [1.2, 0.9, 1], detail: 0 }); });
    b.loose(() => {
      for (const x of [mx - 2.0, mx + 2.0]) {
        b.cyl(0.32, 0.5, P.terracotta, { at: [x, 0.06, FZ + PROJ + 1.9], segs: 8, rTop: 0.38 });
        b.blob(0.5, P.leafDark, { at: [x, 0.95, FZ + PROJ + 1.9], detail: 0 });
      }
    });
    b.tree(7, { at: [11.0, 0, 7.4], kind: 'round' });
    b.cyl(0.04, 3.0, P.steel, { at: [X - 4.0, TOP + 0.35, Z - 2.5], segs: 4 });
    b.box(1.4, 0.04, 0.04, P.aluminium, { at: [X - 4.0, TOP + 3.0, Z - 2.5] });
  },
};
