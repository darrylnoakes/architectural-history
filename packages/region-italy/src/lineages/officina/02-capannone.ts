import { P, car, lamp, tint, type BuildingDef, type Builder } from '@ah/kit';
import { forklift, lin, meshFence, pallet } from './shared';

/*
 * The small firm's shed, c. 1968. Plot 40 × 28 (x ±20, z ±14): the precast shed fills the back of
 * the lot, the two-storey office and flat stand across its front left corner, and the yard runs
 * along the front and the right-hand side to a sliding gate on the street.
 */

const X0 = -19; // shed, west wall
const X1 = 11; // shed, east wall
const Z0 = -13.5; // back wall
const Z1 = 4.5; // front wall
const BAY = 6; // column grid
const HP = 5.4; // top of the wall panels
const HW = 6.4; // top of the strip window
const HE = 7.2; // top of the edge beam
const TOOTH = 4.5; // depth of each saw tooth
const TH = 1.8; // height of the glazed face of each tooth

/**
 * One wall of ribbed precast panels between two columns, from a to b along the wall, with the strip
 * window and the edge beam above. `axis` is the direction the wall runs; `c` the fixed coordinate.
 */
function panelBay(b: Builder, axis: 'x' | 'z', c: number, a: number, e: number, out: 1 | -1, conc: number, o?: { door?: number; doorW?: number; doorH?: number }) {
  const L = e - a;
  const m = (a + e) / 2;
  const at = (u: number, y: number, off = 0): [number, number, number] => (axis === 'x' ? [u, y, c + out * off] : [c + out * off, y, u]);
  const face = axis === 'x' ? (out > 0 ? '+z' : '-z') : out > 0 ? '+x' : '-x';
  const box = (len: number, h: number, t: number, color: number, u: number, y: number, off: number) =>
    axis === 'x' ? b.box(len, h, t, color, { at: at(u, y, off) }) : b.box(t, h, len, color, { at: at(u, y, off) });
  const rib = tint(conc, 0.05);
  const dw = o?.doorW ?? 0;
  const dc = o?.door ?? m;
  if (dw > 0) {
    // panels either side of a big doorway and a panel over it
    const l0 = dc - dw / 2 - a;
    const l1 = e - (dc + dw / 2);
    if (l0 > 0.05) box(l0, HP, 0.22, conc, a + l0 / 2, 0, 0);
    if (l1 > 0.05) box(l1, HP, 0.22, conc, e - l1 / 2, 0, 0);
    const dh = o?.doorH ?? 5.0;
    box(dw, HP - dh, 0.22, conc, dc, dh, 0);
  } else box(L, HP, 0.22, conc, m, 0, 0);
  // vertical ribs on the panels
  for (const u of lin(Math.round(L / 1.2), a + 0.6, e - 0.6)) {
    if (dw > 0 && Math.abs(u - dc) < dw / 2 + 0.1) continue;
    box(0.16, HP - 0.3, 0.1, rib, u, 0.3, 0.14);
  }
  // the strip window under the eaves and the edge beam over it
  b.panel(L - 0.5, HW - HP, P.windowDark, { at: at(m, HP, 0.11), facing: face, depth: 0.04 });
  for (const u of lin(4, a + L / 4, e - L / 4)) b.panel(0.08, HW - HP, P.aluminium, { at: at(u, HP, 0.11), facing: face, depth: 0.07 });
  box(L, HE - HW, 0.4, tint(conc, 0.06), m, HW, 0.05);
}

export const capannone: BuildingDef = {
  id: 'capannone',
  name: 'Small firm’s factory shed (capannone)',
  style: 'Precast concrete industrial',
  date: 'c. 1968',
  summary:
    'From the boom years on, much of Italy’s manufacturing was done by small family firms making shoes, furniture, knitwear, ceramics and machine parts, above all in what the sociologist Arnaldo Bagnasco in 1977 called the “Third Italy” of the centre and north-east. ' +
    'Each firm wanted a shed of its own, and builders sold them almost ready-made: precast concrete columns and beams set up by crane, walls of ribbed concrete panels, and a saw-tooth roof whose glazed faces let in an even light. ' +
    'The owner often lived over the shop, in a flat above the office at the front. ' +
    'From 1971 the law let councils lay out whole zones for such firms (the PIP of law 865), and the towns of central Italy were soon ringed with them.',
  materials: ['precast reinforced concrete', 'fibre-cement roof sheets', 'steel window frames', 'brick', 'render'],
  lookFor: [
    { label: 'Saw-tooth roof', note: 'Each tooth of the roof has a sloping back and an upright glazed face, so daylight falls evenly over the benches below.', at: [-4, 8.6, 0.2] },
    { label: 'Precast frame and ribbed panels', note: 'Columns, beams and wall panels were cast in a factory and lifted into place, so a shed could go up in weeks.', at: [-19.3, 3.0, -4.5] },
    { label: 'Strip window', note: 'A continuous band of windows just under the eaves lights the work without taking space from the walls.', at: [5, 6.0, 4.8] },
    { label: 'Office with the owner’s flat', note: 'The firm’s office is on the ground floor and the family lives above it, with a balcony over the yard.', at: [-13, 4.6, 11.3] },
    { label: 'Forklift and pallets', note: 'Goods move on wooden pallets lifted by a forklift truck, through a wide door straight into the yard.', at: [3, 2.6, 9] },
  ],
  build(b) {
    const conc = b.pick([P.concrete, tint(P.concrete, 0.04), P.concreteWhite]);
    const col = tint(conc, -0.07);
    const roof = tint(P.concrete, -0.12);

    b.box(40, 0.04, 28, P.tarmac, { at: [0, 0, 0], jitter: false });

    // ---- the shed: the frame of columns, ribbed wall panels between them, the strip window
    const xs = lin(Math.round((X1 - X0) / BAY) + 1, X0, X1);
    const zs = lin(Math.round((Z1 - Z0) / BAY) + 1, Z0, Z1);
    for (const x of xs) for (const z of [Z0, Z1]) b.box(0.55, HE, 0.55, col, { at: [x, 0, z] });
    for (const z of zs.slice(1, -1)) for (const x of [X0, X1]) b.box(0.55, HE, 0.55, col, { at: [x, 0, z] });
    for (let i = 0; i < xs.length - 1; i++) {
      const [a, e] = [xs[i] + 0.28, xs[i + 1] - 0.28];
      const door = i === xs.length - 2 ? { door: (a + e) / 2, doorW: 4.6, doorH: 4.9 } : i === xs.length - 3 ? { door: e - 1.4, doorW: 1.2, doorH: 2.1 } : undefined;
      panelBay(b, 'x', Z1, a, e, 1, conc, door);
      panelBay(b, 'x', Z0, a, e, -1, conc, i === 1 ? { door: (a + e) / 2, doorW: 1.2, doorH: 2.1 } : undefined);
    }
    for (let i = 0; i < zs.length - 1; i++) {
      const [a, e] = [zs[i] + 0.28, zs[i + 1] - 0.28];
      panelBay(b, 'z', X0, a, e, -1, conc);
      panelBay(b, 'z', X1, a, e, 1, conc, i === 1 ? { door: (a + e) / 2, doorW: 4.0, doorH: 4.5 } : undefined);
    }
    // the big doors: a sliding door of ribbed steel on the front, another on the side yard
    const fdx = (xs[xs.length - 2] + xs[xs.length - 1]) / 2;
    b.box(4.4, 4.9, 0.12, P.cladGrey, { at: [fdx, 0, Z1 + 0.02] });
    for (const y of lin(6, 0.6, 4.4)) b.box(4.4, 0.06, 0.06, tint(P.cladGrey, -0.1), { at: [fdx, y, Z1 + 0.1], jitter: false });
    b.box(9.6, 0.12, 0.14, P.iron, { at: [fdx - 2.3, 5.0, Z1 + 0.18] }); // the track it slides on
    b.panel(1.0, 2.1, P.cladGrey, { at: [xs[xs.length - 2] - 0.28 - 1.4, 0, Z1 - 0.05], facing: '+z' });
    b.panel(1.0, 2.1, P.cladGrey, { at: [(xs[1] + xs[2]) / 2, 0, Z0 + 0.05], facing: '-z' });
    const sdz = (zs[1] + zs[2]) / 2;
    b.box(0.12, 4.5, 3.9, P.cladGrey, { at: [X1 + 0.02, 0, sdz] });
    for (const y of lin(5, 0.6, 3.8)) b.box(0.06, 0.06, 3.8, tint(P.cladGrey, -0.1), { at: [X1 + 0.1, y, sdz], jitter: false });

    // ---- the saw-tooth roof: sloping backs of fibre-cement, upright glazed faces toward the front
    const W = X1 - X0;
    const cx = (X0 + X1) / 2;
    const teeth = Math.round((Z1 - Z0) / TOOTH);
    for (let i = 0; i < teeth; i++) {
      const zf = Z0 + (i + 1) * TOOTH;
      b.shed(W + 0.3, TOOTH, TH, roof, { at: [cx, HE, zf - TOOTH / 2], high: '+z' });
      b.box(W + 0.3, 0.25, 0.3, tint(conc, 0.06), { at: [cx, HE + TH, zf - 0.15] }); // the precast beam carrying the ridge
      for (let k = 0; k < xs.length - 1; k++) b.panel(BAY - 0.5, TH - 0.35, P.glassDark, { at: [(xs[k] + xs[k + 1]) / 2, HE + 0.1, zf + 0.01], facing: '+z', depth: 0.04 });
    }
    b.cyl(0.22, HE + TH + 2.2, P.steel, { at: [X0 - 0.5, 0, -10.5], segs: 8 }); // a flue from the boiler
    b.box(0.9, 0.5, 0.5, P.steel, { at: [X0 - 0.3, 3.2, -10.5] });

    // ---- the office and the owner's flat across the front corner
    const ox0 = X0;
    const ox1 = -7;
    const oz0 = Z1;
    const oz1 = 11;
    const ocx = (ox0 + ox1) / 2;
    const ow = ox1 - ox0;
    const od = oz1 - oz0;
    const ocz = (oz0 + oz1) / 2;
    const render = b.pick([P.intonacoCream, P.pinkWash, P.whiteRender]);
    const klinker = b.pick([P.brickBuff, P.brickOrange]);
    const g = 3.2;
    const f = 3.0;
    b.box(ow, g, od, klinker, { at: [ocx, 0, ocz] });
    b.box(ow, f, od, render, { at: [ocx, g, ocz] });
    b.box(ow + 0.2, 0.25, od + 0.2, P.concreteWhite, { at: [ocx, g - 0.1, ocz] }); // floor slab edge
    b.box(ow + 0.4, 0.3, od + 0.4, P.concreteWhite, { at: [ocx, g + f, ocz] });
    b.hip(ow + 1.4, od + 1.4, 1.4, P.coppi, { at: [ocx, g + f + 0.25, ocz] });
    b.chimney(0.6, 1.6, 0.6, render, { at: [ocx + 3, g + f + 0.6, ocz - 1] });
    // office windows and the glazed door below; the flat's windows with roller-shutter boxes above
    const shutter = (x: number, y: number, w: number, h: number, face: '+z' | '-x' | '+x', z: number) => {
      b.window(w, h, { at: [x, y, z], facing: face, frame: P.aluminium, bars: [2, 1] });
      b.panel(w + 0.1, 0.3, P.white, { at: [x, y + h, z], facing: face, depth: 0.12 });
    };
    b.panel(2.0, 2.4, P.glassDark, { at: [ocx + 3.5, 0, oz1 + 0.01], facing: '+z' });
    b.panel(0.08, 2.4, P.aluminium, { at: [ocx + 3.5, 0, oz1 + 0.03], facing: '+z', depth: 0.08 });
    b.box(3.2, 0.15, 1.4, P.concreteWhite, { at: [ocx + 3.5, 2.7, oz1 + 0.7] }); // canopy over the door
    for (const x of [-4.4, -1.3, 1.0]) shutter(ocx + x, 0.9, 2.0, 1.4, '+z', oz1);
    for (const x of [-4.0, -0.5, 3.6]) shutter(ocx + x, g + 0.9, 1.4, 1.5, '+z', oz1);
    b.panel(1.0, 2.2, P.glassDark, { at: [ocx + 1.6, g + 0.15, oz1 + 0.01], facing: '+z' }); // balcony door
    for (const z of [ocz - 1.3, ocz + 1.5]) {
      shutter(ox1, 0.9, 1.6, 1.4, '+x', z);
      shutter(ox1, g + 0.9, 1.3, 1.5, '+x', z);
      shutter(ox0, g + 0.9, 1.3, 1.5, '-x', z);
    }
    // the balcony along the front, with a railing of steel bars and flower boxes
    b.box(ow - 1.0, 0.18, 1.2, P.concreteWhite, { at: [ocx, g, oz1 + 0.6] });
    b.box(ow - 1.0, 0.06, 0.06, P.castIron, { at: [ocx, g + 1.15, oz1 + 1.17] });
    for (const x of lin(16, ocx - ow / 2 + 0.6, ocx + ow / 2 - 0.6)) b.box(0.04, 0.95, 0.04, P.castIron, { at: [x, g + 0.18, oz1 + 1.17], jitter: false });
    for (const x of [ocx - 3, ocx + 3]) {
      b.box(1.2, 0.3, 0.3, P.terracotta, { at: [x, g + 1.15, oz1 + 1.1] });
      b.lasting(() => { b.blob(0.3, P.leaf, { at: [x, g + 1.5, oz1 + 1.1], stretch: [1.8, 0.7, 0.8] }); });
    }
    // the firm's name board over the office door
    b.panel(5.0, 0.6, P.cladBlue, { at: [ocx + 2.8, 2.85, oz1 + 0.01], facing: '+z' });
    b.panel(3.6, 0.12, P.white, { at: [ocx + 2.8, 3.1, oz1 + 0.02], facing: '+z', depth: 0.08 });
    // a strip of garden in front of the office
    b.box(ow, 0.12, 2.0, P.grass, { at: [ocx, 0, 12.4], jitter: false });
    b.lasting(() => { b.box(ow, 0.6, 0.5, tint(P.hedge, -0.03), { at: [ocx - 1, 0.12, 13.0] }); });
    for (const x of [ocx - 4.5, ocx + 4.2]) b.tree(1.8, { at: [x, 0.12, 12.0], kind: 'bush', color: P.leafDark });

    // ---- the street front: a low wall with steel railings, and the sliding gate
    const fz = 13.6;
    const g0 = 1.0;
    const g1 = 9.0;
    b.box(g0 + 20, 0.5, 0.3, P.concreteWhite, { at: [(g0 - 20) / 2, 0, fz] });
    b.box(20 - g1, 0.5, 0.3, P.concreteWhite, { at: [(g1 + 20) / 2, 0, fz] });
    b.group({ at: [0, 0.5, 0] }, () => {
      meshFence(b, -20, fz, g0, fz, P.doorGreen, 1.3);
      meshFence(b, g1, fz, 20, fz, P.doorGreen, 1.3);
    });
    for (const x of [g0, g1]) b.box(0.4, 2.0, 0.4, P.concreteWhite, { at: [x, 0, fz] });
    // the gate leaf, slid back behind the railing on its track
    b.box(g1 - g0 + 0.5, 0.06, 0.12, P.iron, { at: [(g0 + g1) / 2 - 4, 0, fz - 0.35], jitter: false });
    b.group({ at: [g0 - (g1 - g0) / 2 + 0.3, 0, fz - 0.35] }, () => {
      b.box(g1 - g0, 0.1, 0.08, P.doorGreen, { at: [0, 0.15, 0] });
      b.box(g1 - g0, 0.1, 0.08, P.doorGreen, { at: [0, 1.8, 0] });
      for (const x of lin(14, -(g1 - g0) / 2 + 0.1, (g1 - g0) / 2 - 0.1)) b.box(0.05, 1.65, 0.05, P.doorGreen, { at: [x, 0.15, 0], jitter: false });
      b.log(0.12, 0.08, P.iron, { at: [-(g1 - g0) / 2 + 0.5, 0, 0], axis: 'z', segs: 6 });
      b.log(0.12, 0.08, P.iron, { at: [(g1 - g0) / 2 - 0.5, 0, 0], axis: 'z', segs: 6 });
    });
    // side and back boundaries: plain mesh on posts
    meshFence(b, 20, fz, 20, -14, P.doorGreen);
    meshFence(b, 20, -14, -20, -14, P.doorGreen);
    meshFence(b, -20, -14, -20, fz, P.doorGreen);

    // ---- the yard: a forklift with a pallet, stacks of pallets, a lean-to, the owner's car
    b.group({ at: [3, 0, 8.6], rotY: 0.5 }, () => {
      forklift(b, [0, 0, 0], 0);
      pallet(b, [0, 0.25, 1.6], 1.0, P.sand);
    });
    const loads = [P.sand, P.cladWhite, tint(P.oak, 0.2)];
    for (let i = 0; i < 6; i++) {
      const x = 13.0 + (i % 2) * 1.4;
      const z = 1.5 - Math.floor(i / 2) * 1.1;
      pallet(b, [x, 0, z], b.pick([0.8, 1.1, 1.3]), b.pick(loads));
    }
    for (let k = 0; k < 6; k++) pallet(b, [16.8, k * 0.15, 3.0], 0, 0);
    // a steel lean-to along the side yard over stock waiting to go out
    for (const z of [-12.5, -8.5, -4.5]) b.box(0.18, 4.6, 0.18, P.steel, { at: [16.6, 0, z] });
    b.beam([X1 + 0.2, 5.4, -8.5], [16.9, 4.6, -8.5], 9.0, 0.12, tint(P.concrete, -0.05));
    for (let i = 0; i < 4; i++) pallet(b, [13.4 + (i % 2) * 1.5, 0, -11 + Math.floor(i / 2) * 3], 1.2, b.pick(loads));
    b.loose(() => {
      b.box(2.2, 1.4, 4.0, P.cladYellow, { at: [17.6, 0, -1.6] }); // a skip
    });
    lamp(b, 'modern', [10.4, 0, 12.6], Math.PI);
    car(b, 'sixties', b.pick([P.cream, P.doorBlue, P.cladRed]), [-4.2, 0, 9.4], 0);

    b.collider(W, Z1 - Z0, { at: [cx, 0, (Z0 + Z1) / 2] });
    b.collider(ow, od, { at: [ocx, 0, ocz] });
  },
};
