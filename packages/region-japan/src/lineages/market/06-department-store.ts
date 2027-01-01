import { P, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { shopMark, strokes } from './shared';

/*
 * The provincial department store of the 1930s, on a corner: the front is +Z, a side street runs along
 * +X, and the corner between them is rounded. It stands alone on 22 × 26 m. The railings, awnings, lamps and
 * roof signs, which the war and then the peace altered, are built last.
 */

const X0 = -10.6;
const X1 = 9.7; // the side-street front
const Z1 = 11.4; // the main front
const Z0 = -10.6;
const R = 5.0; // the rounded corner
const CX = X1 - R;
const CZ = Z1 - R;
const G = 4.3; // the ground floor
const F = 3.5;
const TOP = G + 3 * F; // 14.8
const TW = 4.2; // the stair tower at the left end of the front
const TX = X0 + TW / 2;

/** The outline of the block in plan, `o` further out than the walls, from its left front corner round the curve to the back. */
function outline(o: number, segs = 10): [number, number][] {
  const p: [number, number][] = [[X0 - o, Z0 - o], [X0 - o, Z1 + o]];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * (Math.PI / 2);
    p.push([CX + Math.sin(a) * (R + o), CZ + Math.cos(a) * (R + o)]);
  }
  p.push([X1 + o, Z0 - o]);
  return p;
}

function slab(b: Builder, o: number, h: number, y: number, color: number): void {
  b.extrude(outline(o).map(([x, z]) => [x, -z]), h, color, { at: [0, y + h / 2, 0], rot: [-Math.PI / 2, 0, 0] });
}

/** A band that follows the two street fronts and the curve between them, `t` proud of the wall, from x = `from` on the front to z = `to` on the side. */
function band(b: Builder, y: number, h: number, t: number, color: number, from = X0, to = Z0, glow?: boolean): void {
  const j = { jitter: false as const, glow };
  b.box(CX - from, h, t, color, { at: [(from + CX) / 2, y, Z1 + t / 2], ...j });
  b.box(t, h, CZ - to, color, { at: [X1 + t / 2, y, (CZ + to) / 2], ...j });
  const r = R + t;
  b.lathe([[r, 0], [r, h]], color, { at: [CX, y, CZ], start: 0, sweep: Math.PI / 2, segs: 10, ...j });
  b.lathe([[R - 0.02, h], [r, h]], color, { at: [CX, y, CZ], start: 0, sweep: Math.PI / 2, segs: 10, ...j });
}

/** Panes along a street front, each its own so that they light singly at night. */
function ribbon(b: Builder, y: number, h: number, from: number, to: number, dz = 0.03): void {
  const bay = 1.6;
  const run = (len: number, place: (s: number) => [number, number, number], facing: Facing) => {
    const n = Math.round(len / bay);
    for (let i = 0; i < n; i++) {
      const w = len / n;
      b.panel(w - 0.09, h, P.windowDark, { at: place((i + 0.5) * w), facing, depth: dz });
      b.panel(0.04, h, P.castIron, { at: place((i + 0.5) * w), facing, depth: dz + 0.03 });
    }
  };
  run(CX - from, (s) => [from + s, y, Z1], '+z');
  run(CZ - to, (s) => [X1, y, CZ - s], '+x');
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) / 5) * (Math.PI / 2);
    b.lathe([[R + dz, 0], [R + dz, h]], P.windowDark, { at: [CX, y, CZ], start: a - 0.15, sweep: 0.3, segs: 2 });
  }
}

export const departmentStore: BuildingDef = {
  id: 'department-store',
  name: 'Provincial department store',
  style: 'Pre-war modern',
  date: '1933',
  summary:
    'Four storeys of reinforced concrete on a street of two-storey timber shops, with a curved corner, long ribbons of steel windows and a sign that could be read from the station. ' +
    'It was not a branch from Kyoto or Osaka but an answer to them: local shopkeepers put up the money and took counters in it. ' +
    'People came to ride the lift, eat Western food in the canteen and take the children up to the roof garden, where a little shrine to Inari, the god of trade, looked over the tiles to the castle. Customers by now kept their shoes on.',
  materials: ['reinforced concrete', 'cream render and tile', 'steel windows', 'plate glass', 'terrazzo'],
  modelledOn: 'The idea and date are those of the Marubishi store in Hikone, opened in October 1933 by ten local shopkeepers and reckoned the first department store in Shiga; it had three storeys, with a Western restaurant at the top, was used as a war workshop, reopened in December 1955 as a co-operative and stood until 2008. The design here is generic for the 1930s, not a copy.',
  revisions: [
    { year: 1942, note: 'War: the lift was stopped, the metal railings and the sign on the roof were given up for scrap, the awnings came down and paper was pasted across the glass against bomb blast. Goods were rationed, and by the end the floors were a war workshop.' },
    { year: 1955, note: 'Open again as a co-operative of small shops, with a neon sign, new railings and a merry-go-round on the roof.' },
  ],
  lookFor: [
    { label: 'Rounded corner', note: 'The front turns into the side street in a curve, which only a concrete frame makes easy; the entrance is under it.', at: [8.6, 9.4, 10.3] },
    { label: 'Ribbon windows', note: 'Bands of steel-framed glass running round the building, possible because the posts behind, and not the wall, carry the floors.', at: [-1.5, 9.2, 11.7] },
    { label: 'Porthole windows', note: 'Round windows light the stair, a borrowing from ocean liners that was in fashion everywhere in the 1930s.', at: [-9.1, 12.5, 11.8] },
    { label: 'Vertical sign', note: 'A tall fin at the end of the front, lettered down its length and lit at night. Here loose strokes stand for the name.', at: [-6.1, 13.4, 12.6] },
    { label: 'Roof garden with a shrine', note: 'Benches, a pergola and a small shrine of Inari with its red gate: department stores made the roof a place for families.', at: [-6.4, 17.0, -5.6] },
  ],
  build(b) {
    const body = b.variant === 0 ? P.danchiCream : b.pick([P.cream, tint(P.cementRender, 0.12), P.danchiCream]);
    const trim = tint(body, -0.1);
    const tile = P.tileBrown;
    const j = { jitter: false as const };
    const signSeed = Math.floor(b.rand() * 60);

    // ---- the block, a plinth, a floor band above and below each ribbon of glass, a parapet
    slab(b, 0, TOP, 0, body);
    b.box(21.8, 0.12, 25.8, P.paving, { at: [0, 0, 0], ...j });
    band(b, 0.12, 0.55, 0.06, P.granite, X0 + TW);
    for (let f = 0; f < 3; f++) {
      const y = G + f * F;
      band(b, y + 0.72, 0.14, 0.14, trim, X0 + TW);
      ribbon(b, y + 0.86, 1.6, X0 + TW + 0.2, Z0 + 0.6);
      band(b, y + 2.46, 0.14, 0.14, trim, X0 + TW);
    }
    band(b, TOP - 0.25, 0.3, 0.28, trim, X0 + TW);
    // the roof deck, sunk behind a parapet
    slab(b, -0.02, 0.06, TOP, P.concreteDark);
    band(b, TOP, 0.6, 0.01, body, X0 + TW);
    band(b, TOP, 0.6, -0.18, body, X0 + TW);
    b.box(0.2, 0.6, Z1 - Z0, body, { at: [X0 + 0.1, TOP, (Z0 + Z1) / 2] });
    b.box(X1 - X0, 0.6, 0.2, body, { at: [(X0 + X1) / 2, TOP, Z0 + 0.1] });

    // ---- the ground floor: plate glass between tiled piers, the entrance in the curve under a round canopy
    band(b, G - 0.75, 0.42, 0.1, tile, X0 + TW);
    for (let i = 0; i < 4; i++) {
      const w = (CX - X0 - TW) / 4;
      const x = X0 + TW + (i + 0.5) * w;
      b.panel(w - 0.5, 2.55, P.glassDark, { at: [x, 0.75, Z1], facing: '+z', depth: 0.04 });
      b.box(0.42, G - 0.75, 0.16, tile, { at: [x - w / 2 + 0.05, 0.12, Z1 + 0.04] });
      // the display: a figure or a stand of goods 
      const c = [P.cladRed, P.doorBlue, P.cream, P.doorGreen][i];
      b.box(0.34, 1.2, 0.05, c, { at: [x - 0.35, 0.95, Z1 + 0.05], ...j });
      b.box(0.5, 0.6, 0.05, [P.white, P.doorYellow, P.bengara, P.gold][i], { at: [x + 0.35, 0.85, Z1 + 0.05], ...j });
    }
    for (let i = 0; i < 6; i++) {
      const w = (CZ - Z0) / 6;
      const z = CZ - (i + 0.5) * w;
      if (i < 4) b.panel(w - 0.5, 2.55, P.glassDark, { at: [X1, 0.75, z], facing: '+x', depth: 0.04 });
      else b.panel(w - 0.8, 2.7, i === 4 ? P.doorGreen : P.steel, { at: [X1, 0.15, z], facing: '+x', depth: 0.06 });
      b.box(0.16, G - 0.75, 0.42, tile, { at: [X1 + 0.04, 0.12, z + w / 2 - 0.05] });
    }
    for (const a of [0.26, 0.785, 1.31]) {
      b.lathe([[R + 0.05, 0], [R + 0.05, 2.7]], a === 0.785 ? P.windowLit : P.glassDark, { at: [CX, 0.4, CZ], start: a - 0.21, sweep: 0.42, segs: 3, ...j });
      b.group({ at: [CX, 0, CZ], rotY: a }, () => {
        for (const s of [-1, 0, 1]) b.box(0.09, 2.8, 0.1, P.bronze, { at: [s * 0.52, 0.35, R + 0.08], ...j });
      });
    }
    for (const [r, y] of [[1.25, 0.12], [0.85, 0.24]] as const) b.cyl(R + r, 0.12, P.granite, { at: [CX, y, CZ], segs: 28, ...j });
    b.lathe([[R - 0.3, 0], [R + 1.25, 0.05], [R + 1.25, 0.28], [R - 0.3, 0.36]], trim, { at: [CX, G - 0.85, CZ], start: 0.05, sweep: Math.PI / 2 - 0.1, segs: 10 });
    b.light([CX + 4.2, 0.1, CZ + 4.2], 6.5, 0xffd9a0);

    // ---- the stair tower: a taller block, portholes down one side, a tall slot of glass blocks
    b.box(TW, TOP + 3.2, 5.6, body, { at: [TX, 0, Z1 - 2.6] });
    b.box(TW + 0.3, 0.25, 5.9, trim, { at: [TX, TOP + 3.2, Z1 - 2.6] });
    for (let f = 0; f < 4; f++) b.window(1.25, 1.25, { at: [TX - 0.6, G + 0.6 + f * F, Z1 + 0.2], facing: '+z', shape: 'circle', frame: trim, border: 0.14 });
    b.panel(0.55, TOP - G - 0.6, P.glassDark, { at: [TX + 1.0, G + 0.5, Z1 + 0.2], facing: '+z', depth: 0.05 });
    for (let y = G + 1.2; y < TOP - 0.6; y += 0.9) b.panel(0.55, 0.06, trim, { at: [TX + 1.0, y, Z1 + 0.2], facing: '+z', depth: 0.07 });
    b.panel(1.7, 2.6, tile, { at: [TX, 0.15, Z1 + 0.2], facing: '+z', depth: 0.05 });
    b.panel(1.2, 2.25, P.glassDark, { at: [TX, 0.15, Z1 + 0.2], facing: '+z', depth: 0.09 });
    b.box(2.3, 0.16, 1.1, trim, { at: [TX, 2.95, Z1 + 0.6] });
    // ---- the vertical sign, a fin standing out from the edge of the tower
    const fx = X0 + TW + 0.12;
    b.box(0.34, 9.6, 1.05, tint(body, 0.03), { at: [fx, G + 1.4, Z1 + 0.62] });

    // ---- the back and the blind side: render, plain steel windows, a fire stair, a service yard
    for (let f = 0; f < 4; f++) {
      const y = f === 0 ? 1.6 : G + (f - 1) * F + 1.0;
      for (const x of [-8, -4.6, 5.2, 8]) b.window(1.5, 1.4, { at: [x, y, Z0], facing: '-z', frame: P.castIron, bars: [2, 1], border: 0.07 });
      for (const z of [-7.5, -3.5, 0.5, 4.5]) if (f > 0) b.window(1.2, 1.3, { at: [X0, y, z], facing: '-x', frame: P.castIron, bars: [2, 1], border: 0.07 });
      if (f > 0) {
        b.box(3.2, 0.12, 1.2, P.castIron, { at: [0.6, G + (f - 1) * F, Z0 - 0.65] });
        b.panel(0.9, 2.0, P.steel, { at: [-0.4, G + (f - 1) * F + 0.12, Z0], facing: '-z', depth: 0.05 });
        const y0 = f === 1 ? 0.1 : G + (f - 2) * F;
        b.beam([f % 2 ? -0.6 : 1.8, y0, Z0 - 0.95], [f % 2 ? 1.8 : -0.6, G + (f - 1) * F, Z0 - 0.95], 0.6, 0.12, P.castIron);
      }
    }
    b.panel(2.4, 2.7, P.steel, { at: [-4.2, 0.1, Z0], facing: '-z', depth: 0.08 });
    b.box(6.6, 1.8, 0.2, P.mortarGrey, { at: [-7.4, 0, -12.8] });
    b.box(2.4, 1.0, 1.3, P.sugiBoard, { at: [6.4, 0.1, -11.9] });
    b.box(0.6, TOP + 2.2, 0.6, P.mortarGrey, { at: [9.0, 0, Z0 - 0.35] });

    // ---- the roof garden: lift house, water tank, pergola, planting, the shrine of Inari
    const y = TOP + 0.06;
    b.box(3.6, 3.3, 3.4, body, { at: [3.4, y, -7.9] });
    b.box(3.9, 0.2, 3.7, trim, { at: [3.4, y + 3.3, -7.9] });
    b.panel(1.0, 2.1, P.doorGreen, { at: [2.7, y, -6.2], facing: '+z' });
    b.window(1.0, 1.0, { at: [4.3, y + 1.1, -6.2], facing: '+z', frame: P.castIron });
    b.cyl(1.0, 1.6, P.steel, { at: [3.4, y + 3.5, -8.0], segs: 10 });
    // the shrine, on its own bed of gravel in the back corner
    b.box(5.4, 0.1, 4.6, P.rakedGravel, { at: [-7.4, y, -7.9], ...j });
    b.torii(1.5, 1.9, P.shuNuri, { at: [-7.4, y + 0.1, -6.0], cap: P.black, base: P.black });
    b.box(1.7, 0.45, 1.3, P.ishigaki, { at: [-7.4, y + 0.1, -9.0] });
    b.box(0.95, 0.95, 0.8, P.shuNuri, { at: [-7.4, y + 0.55, -9.0] });
    b.panel(0.6, 0.65, P.white, { at: [-7.4, y + 0.65, -8.6], facing: '+z' });
    b.gable(1.1, 1.0, 0.5, P.copperGreen, { at: [-7.4, y + 1.5, -9.0], overhang: 0.32, thick: 0.08, wall: P.shuNuri });
    for (const s of [-1, 1]) {
      b.box(0.22, 0.34, 0.24, P.ishigaki, { at: [-7.4 + s * 0.75, y + 0.1, -7.5] });
      b.cone(0.11, 0.36, P.white, { at: [-7.4 + s * 0.75, y + 0.44, -7.5], segs: 5 });
    }
    // the pergola and benches, tubs of shrubs along the parapet
    for (const x of [-4.4, -1.6]) for (const z of [-1.4, 2.6]) b.box(0.14, 2.3, 0.14, P.white, { at: [x, y, z] });
    for (const x of [-4.4, -1.6]) b.box(0.12, 0.16, 5.0, P.white, { at: [x, y + 2.3, 0.6] });
    for (let i = 0; i < 6; i++) b.box(3.8, 0.12, 0.1, P.white, { at: [-3.0, y + 2.46, -1.5 + i * 0.84] });
    b.box(2.9, 0.12, 4.0, P.leaf, { at: [-3.0, y + 2.56, 0.6] });
    b.loose(() => { for (const z of [-0.6, 1.8]) b.box(1.7, 0.42, 0.4, P.sugiBoard, { at: [-3.0, y, z] }); });
    for (const [x, z] of [[-9.6, -2.0], [-9.6, 2.4], [0.6, -9.6], [7.8, -9.4], [8.7, -4.6], [8.7, 0.4]] as const) {
      b.box(0.9, 0.45, 0.9, P.terracotta, { at: [x, y, z] });
      b.lasting(() => { b.blob(0.62, P.leafDark, { at: [x, y + 0.85, z] }); });
    }
    // the telescope towards the castle
    b.cyl(0.05, 1.2, P.castIron, { at: [6.6, y, 7.4], segs: 5 });
    b.beam([6.3, y + 1.2, 7.1], [6.9, y + 1.42, 7.7], 0.12, 0.12, P.bronze);

    // ================================================================ what 1942 took and 1955 put back
    const war = b.since(1942) && !b.since(1955);
    const peace = b.since(1955);
    // the railing round the roof
    if (!war) {
      const rail = peace ? P.totanBlue : P.castIron;
      for (const h of [0.95, 1.3]) band(b, TOP + h, 0.05, 0.04, rail, X0 + TW, Z0);
      const post = (x: number, z: number) => b.box(0.05, 0.75, 0.05, rail, { at: [x, TOP + 0.6, z], ...j });
      for (let x = X0 + TW + 0.4; x < CX; x += 1.5) post(x, Z1 - 0.02);
      for (let z = CZ; z > Z0; z -= 1.5) post(X1 - 0.02, z);
      for (const a of [0.3, 0.63, 0.95, 1.27]) post(CX + Math.sin(a) * R, CZ + Math.cos(a) * R);
    } else {
      // posts of timber and a straw rope in its place
      const post = (x: number, z: number) => b.box(0.1, 0.8, 0.1, P.sugiBoard, { at: [x, TOP + 0.6, z], ...j });
      for (let x = X0 + TW + 0.4; x < CX; x += 2.6) post(x, Z1 - 0.08);
      for (let z = CZ; z > Z0; z -= 2.6) post(X1 - 0.08, z);
      band(b, TOP + 1.2, 0.06, 0.03, P.reed, X0 + TW, Z0);
    }
    if (!war) {
      // awnings over the show windows, the shop's mark over the curve, the strokes of the sign alight
      const aw = peace ? [P.cladBlue, P.white] : [P.doorGreen, P.cream];
      for (let i = 0; i < 4; i++) {
        const w = (CX - X0 - TW) / 4;
        const x = X0 + TW + (i + 0.5) * w;
        b.panel(w - 0.8, 0.08, P.windowLit, { at: [x, 3.1, Z1], facing: '+z', depth: 0.06 });
        b.loose(() => { for (let k = 0; k < 4; k++) b.beam([x - w / 2 + 0.35 + (k + 0.5) * ((w - 0.5) / 4), 3.5, Z1 + 0.06], [x - w / 2 + 0.35 + (k + 0.5) * ((w - 0.5) / 4), 2.85, Z1 + 1.15], (w - 0.5) / 4, 0.04, aw[k % 2], j); });
      }
      for (const f of ['+x', '-x'] as const) {
        const x = fx + (f === '+x' ? 0.17 : -0.17);
        strokes(b, 0.86, 8.6, peace ? P.neonRed : P.windowLit, signSeed, { at: [x, G + 1.9, Z1 + 0.62], facing: f, n: 7, vertical: true, weight: 0.2 });
      }
      for (const a of [0.5, 1.07]) {
        b.sphere(0.2, P.windowLit, { at: [CX + Math.sin(a) * (R + 1.1), G - 0.98, CZ + Math.cos(a) * (R + 1.1)], segs: 7, ...j });
      }
      b.group({ at: [CX, 0, CZ], rotY: Math.PI / 4 }, () => shopMark(b, 'diamond', 1.0, peace ? P.neonRed : P.gold, { at: [0, G + 0.38, R + 0.06] }));
      b.light([-1, 0.1, Z1 + 1.4], 5, 0xffd9a0);
    } else {
      // paper strips across the show windows and the ribbons
      for (let i = 0; i < 4; i++) {
        const w = (CX - X0 - TW) / 4;
        const x = X0 + TW + (i + 0.5) * w;
        b.loose(() => { for (const s of [-1, 1]) b.box(3.2, 0.07, 0.03, P.white, { at: [x, 1.95, Z1 + 0.1], rot: [0, 0, s * 0.95], ...j }); });
      }
      b.loose(() => { for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) b.box(1.9, 0.05, 0.03, P.white, { at: [X0 + TW + 1.05 + k * 1.7, G + f * F + 1.62, Z1 + 0.09], rot: [0, 0, k % 2 ? 0.75 : -0.75], ...j }); });
      // sandbags at the door and a water tank against fire
      b.loose(() => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) b.box(0.7, 0.26, 0.4, P.reed, { at: [-5.6 + k * 0.72 + r * 0.36, 0.12 + r * 0.26, Z1 + 0.85], ...j }); });
      b.box(1.5, 0.8, 0.9, P.concrete, { at: [0.4, 0.12, Z1 + 0.9], ...j });
      b.box(1.3, 0.04, 0.7, P.water, { at: [0.4, 0.86, Z1 + 0.9], mat: 'glass', ...j });
    }
    // the sign on the roof, above the curve: lamps in the 1930s, a neon one from 1955
    if (!war) {
      b.group({ at: [CX - 0.6, TOP + 0.1, CZ - 0.6], rotY: Math.PI / 4 }, () => {
        const st = P.castIron;
        for (const x of [-2.4, 0, 2.4]) {
          b.box(0.1, peace ? 3.6 : 2.3, 0.1, st, { at: [x, 0, 0], ...j });
          b.beam([x, peace ? 3.0 : 1.9, 0], [x, 0, -1.4], 0.07, 0.07, st, j);
        }
        for (const h of peace ? [1.3, 3.5] : [1.2, 2.2]) b.box(5.2, 0.08, 0.08, st, { at: [0, h, 0], ...j });
        if (peace) {
          b.box(5.2, 2.0, 0.06, P.black, { at: [0, 1.4, 0.03], ...j });
          strokes(b, 4.6, 1.1, P.neonRed, signSeed + 1, { at: [0, 1.95, 0.08], n: 4, weight: 0.15 });
          b.box(4.9, 0.09, 0.05, P.neonBlue, { at: [0, 1.6, 0.09], ...j });
          b.box(4.9, 0.09, 0.05, P.neonBlue, { at: [0, 3.2, 0.09], ...j });
        } else strokes(b, 4.8, 1.0, P.windowLit, signSeed + 1, { at: [0, 1.2, 0.06], n: 4, weight: 0.17 });
      });
    }
    if (peace) {
      // the merry-go-round: a striped tent over four small cars
      b.group({ at: [2.4, y, 0.4] }, () => {
        b.cyl(2.0, 0.18, P.doorYellow, { segs: 12, ...j });
        b.cyl(0.14, 2.6, P.white, { segs: 6, ...j });
        for (let k = 0; k < 8; k++) b.lathe([[2.1, 2.2], [0.02, 3.0]], k % 2 ? P.white : P.cladRed, { start: (k * Math.PI) / 4, sweep: Math.PI / 4, segs: 1, ...j });
        for (let k = 0; k < 4; k++) b.box(0.55, 0.5, 0.9, [P.cladRed, P.cladBlue, P.doorYellow, P.cladGreen][k], { at: [Math.sin((k * Math.PI) / 2) * 1.35, 0.25, Math.cos((k * Math.PI) / 2) * 1.35], rotY: (k * Math.PI) / 2 + Math.PI / 2, ...j });
      });
      for (let k = 0; k < 9; k++) b.sphere(0.09, P.windowLit, { at: [-4.4 + k * 1.1, TOP + 2.6 - Math.sin((k / 8) * Math.PI) * 0.4, 7.4], segs: 4, ...j });
      for (const x of [-4.4, 4.4]) b.box(0.07, 2.6, 0.07, P.steel, { at: [x, TOP, 7.4], ...j });
    }

    b.collider(X1 - X0, Z1 - Z0 - 1.5, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2 - 0.75] });
    b.collider(CX - X0, 1.6, { at: [(X0 + CX) / 2, 0, Z1 - 0.8] });
  },
};
