import { P, car, solarHeater, spread, tint, utilityPole, type BuildingDef } from '@ah/kit';
import { Q, plate, table, type Pt } from './shared';

/*
 * The block is W x D about (BX, BZ), its front corner at +X rounded off with radius R. `edge(o)` is the
 * line of that corner, o metres outside the wall: windows, balconies and later infill all follow it.
 */
const W = 16, D = 11, R = 3.8, S = 3.2, BX = -7.4, BZ = -7.6;
const XR = BX + W / 2, XL = BX - W / 2, ZF = BZ + D / 2, ZB = BZ - D / 2, TOP = S * 3 + 0.3;
const FROM = BX - 0.6, TO = BZ - 1.4;

function edge(o: number, x0 = FROM, z1 = TO): Pt[] {
  const cx = XR - R, cz = ZF - R, n = 9, out: Pt[] = [[x0, ZF + o]];
  for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2); out.push([cx + Math.sin(a) * (R + o), cz + Math.cos(a) * (R + o)]); }
  return [...out, [XR + o, z1]];
}
const band = (a: number, c: number, x0 = FROM, z1 = TO): Pt[] => [...edge(a, x0, z1), ...edge(c, x0, z1).reverse()];

export const gardenHotel: BuildingDef = {
  id: 'garden-hotel',
  name: 'Garden hotel and café',
  style: 'International Style',
  date: '1935',
  summary:
    'In the 1930s a small hotel in a growing country town lives as much from its café as from its dozen rooms. The clean white block, the flat roof and the long balconies come from central Europe by way of Tel Aviv, and reinforced concrete lets the corner turn in a curve with hardly a wall in it. ' +
    'In the garden are a tiled dance floor, wicker chairs and strings of electric lamps. ' +
    'British officers, Jewish and Arab merchants, orange growers and drivers might all be found at its tables, though less often together after the Arab revolt began in 1936.',
  materials: ['reinforced concrete frame', 'silicate brick and hollow block', 'cream lime and cement plaster', 'steel windows', 'terrazzo'],
  modelledOn: 'Generic. Its forms are those of the small blocks of Tel Aviv of 1933 to 1937; cafés with garden terraces and afternoon dances are recorded there, and the model supposes a smaller one in this town.',
  influences: ['white-city'],
  revisions: [
    { year: 1949, note: 'Between 1948 and the end of 1951 the Jewish population of Israel about doubled, and rooms of every kind were used for immigrants. The model supposes the hotel taken as an office and dormitory: iron beds, washing lines and two huts stand in the café garden.' },
    { year: 1970, note: 'Now flats. The balconies have been closed in with shutters and sheets to gain a room, each owner in his own way, and there are solar water heaters on the roof and cars in the garden.' },
  ],
  lookFor: [
    { label: 'Rounded corner', note: 'Balconies sweep round the corner without a post. Only a concrete slab held from behind can do this.', at: [XR + 0.3, 4.4, ZF + 0.3] },
    { label: 'Stair window', note: 'A tall strip of glass in steel bars lights the staircase and marks the way in.', at: [BX - 4.6, 6.6, ZF + 0.2] },
    { label: 'Roof terrace', note: 'A frame of thin concrete beams (pergola) gives broken shade. Guests sat here for the evening breeze.', at: [BX + 2.6, TOP + 2.7, BZ + 0.6] },
    { label: 'Dance floor', note: 'A round floor of polished terrazzo under the lamps, with a low stand for a band.', at: [8.6, 0.6, 2.8] },
  ],
  build(b) {
    const wall = P.whiteCityPlaster, cream = P.whiteCityCream, y1949 = b.since(1949), y1970 = b.since(1970);
    b.box(33.6, 0.05, 29.6, tint(P.hamraSoil, 0.06), { ...Q });
    b.box(33, 0.05, 13, y1970 ? P.asphalt : P.gravel, { at: [0, 0.03, 7.2], ...Q });
    // ---- the block
    const cx = XR - R, body: Pt[] = [[XL, ZF], ...edge(0, cx, ZF - R), [XR, ZB], [XL, ZB]];
    plate(b, body, 0, TOP, wall);
    const inner: Pt[] = [[XL + 0.2, ZF - 0.2], ...edge(-0.2, cx, ZF - R), [XR - 0.2, ZB + 0.2], [XL + 0.2, ZB + 0.2]];
    plate(b, [...body, body[0], inner[0], ...inner.slice().reverse()], TOP, 0.85, wall);
    plate(b, inner, TOP, 0.03, tint(P.concrete, 0.06));
    plate(b, [[XL - 0.03, ZF + 0.03], ...edge(0.03, cx, ZF - R), [XR + 0.03, ZB - 0.03], [XL - 0.03, ZB - 0.03]], 0, 0.45, tint(P.concrete, -0.04));
    // ---- glass behind the balconies, and the balconies
    for (let i = 0; i < 3; i++) {
      const y = i * S + 0.3, e = edge(0.05);
      plate(b, band(0.05, -0.2), y + (i ? 0.05 : 0.1), 2.35, P.windowDark);
      for (const [k, p] of e.entries()) if (k % 2 === 1 || k === 0 || k === e.length - 1) b.box(0.09, 2.35, 0.09, cream, { at: [p[0], y + 0.05, p[1]], ...Q });
      if (!i) continue;
      plate(b, band(1.5, -0.2), y - 0.18, 0.18, wall);
      plate(b, band(1.5, 1.37), y + 0.2, 0.75, wall);
      for (const p of edge(1.43).filter((_, k) => k % 3 === 0 || k === 10)) b.box(0.07, 0.24, 0.07, P.iron, { at: [p[0], y, p[1]], ...Q });
      for (const [x, z, w, d] of [[FROM, ZF + 0.72, 0.13, 1.44], [XR + 0.72, TO, 1.44, 0.13]] as const) b.box(w, 0.95, d, wall, { at: [x, y, z], ...Q });
      // a thin iron rail
      plate(b, band(1.46, 1.41), y + 1.08, 0.05, P.shutterBlueLevant);
    }
    plate(b, band(1.5, -0.2), 3 * S + 0.16, 0.14, wall);
    // ---- the entrance and the stair
    b.stairWindow(1.4, 5.9, { at: [BX - 4.6, 3.3, ZF], surround: cream });
    b.box(1.7, 2.3, 0.08, P.stockadeTimber, { at: [BX - 4.6, 0.3, ZF + 0.02], ...Q }).box(0.9, 1.6, 0.05, P.windowDark, { at: [BX - 4.6, 0.75, ZF + 0.06], ...Q });
    b.box(3, 0.14, 1.7, wall, { at: [BX - 4.6, 2.75, ZF + 0.85], ...Q });
    b.box(2.6, 0.3, 1.2, P.terrazzo, { at: [BX - 4.6, 0, ZF + 0.6], ...Q });
    b.box(2.6, 0.5, 0.1, cream, { at: [BX - 4.6, 2.95, ZF + 1.6], ...Q });
    if (!y1970) { b.box(0.3, 0.16, 0.3, P.windowLit, { at: [BX - 4.6, 2.6, ZF + 0.8], ...Q }); b.light([BX - 4.6, 0, ZF + 2], 3.6); }
    // ---- the other sides
    for (let i = 0; i < 3; i++) {
      const y = i * S + 1.35;
      b.window(1.3, 1.25, { at: [BX - 7, y, ZF], frame: cream, bars: [2, 1] });
      for (const z of [-3.2, 0.4, 3.6]) b.window(1.5, 1.25, { at: [XL, y, BZ + z], facing: '-x', frame: cream, bars: [2, 1] });
      for (const x of i ? [-5.6, -1.8, 2, 5.8] : [-5.6, -1.8, 5.8]) b.window(x === 2 ? 0.7 : 1.5, x === 2 ? 0.7 : 1.25, { at: [BX + x, y + (x === 2 ? 0.5 : 0), ZB], facing: '-z', frame: cream });
      b.window(1.5, 1.25, { at: [XR, y, BZ - 3.4], facing: '+x', frame: cream, bars: [2, 1] });
    }
    b.panel(1, 2.1, P.shutterBlueLevant, { at: [BX + 2, 0.1, ZB], facing: '-z' });
    // ---- the roof: head of the stair, water tank, pergola
    b.box(3.6, 2.5, 4, wall, { at: [BX - 4.8, TOP, BZ + 1.6], ...Q }).box(4, 0.15, 4.4, wall, { at: [BX - 4.8, TOP + 2.5, BZ + 1.6], ...Q });
    b.panel(0.9, 2, P.shutterBlueLevant, { at: [BX - 3, TOP, BZ + 1.8], facing: '+x' });
    b.cyl(0.8, 1.2, P.tinSheet, { at: [BX - 4.8, TOP + 2.65, BZ + 1.2], segs: 10, ...Q });
    for (const x of [-0.6, 2.6, 5.8]) for (const z of [-1.6, 2.6]) b.box(0.2, 2.5, 0.2, wall, { at: [BX + x, TOP, BZ + z], ...Q });
    for (const z of [-1.6, 2.6]) b.box(7.2, 0.25, 0.2, wall, { at: [BX + 2.6, TOP + 2.5, BZ + z], ...Q });
    for (const x of spread(8, -0.8, 6)) b.box(0.12, 0.2, 5.4, wall, { at: [BX + x, TOP + 2.75, BZ + 0.5], ...Q });
    // ---- the garden: hedge wall, ficus trees
    for (const [x, w] of [[-13.4, 6], [2.6, 17.6]] as const) { b.box(w, 0.6, 0.3, wall, { at: [x, 0, 14.3], ...Q }); b.lasting(() => { b.box(w, 0.7, 0.55, P.leafDark, { at: [x, 0.5, 14.3], ...Q }); }); }
    b.box(0.3, 1.1, 29, wall, { at: [16.5, 0, 0], ...Q }).box(33, 1.1, 0.3, wall, { at: [0, 0, -14.6], ...Q }).box(0.3, 1.1, 14.5, wall, { at: [-16.6, 0, 7.2], ...Q });
    b.lasting(() => {
      for (const [x, z, h] of [[14, 9.6, 6.4], [13.4, -3.6, 7], [5, -11.4, 6], [-14, 9.4, 5.8]] as const) {
        b.cyl(0.24, h * 0.5, 0x8d857a, { at: [x, 0, z], rTop: 0.18, segs: 6, ...Q });
        b.blob(h * 0.34, P.leafDark, { at: [x, h * 0.68, z], stretch: [1.15, 0.85, 1.15], ...Q }).blob(h * 0.2, tint(P.leafDark, 0.03), { at: [x + h * 0.2, h * 0.58, z + 0.5], ...Q });
      }
    });
    b.cyl(3.7, 0.12, P.terrazzo, { at: [8.6, 0.06, 2.8], segs: 24, ...Q });
    if (!y1970) {
      b.cyl(3.2, 0.02, tint(P.ablaqRed, 0.08), { at: [8.6, 0.17, 2.8], segs: 24, ...Q }).cyl(2.9, 0.02, P.terrazzo, { at: [8.6, 0.185, 2.8], segs: 24, ...Q });
      b.box(4.2, 0.45, 2.4, P.stockadeTimber, { at: [9.4, 0.05, -2.6], ...Q });
      b.box(4.4, 2.8, 0.12, cream, { at: [9.4, 0.05, -3.8], ...Q }).box(4.6, 0.12, 2.6, cream, { at: [9.4, 2.85, -2.7], ...Q });
    }
    // ---- strings of lamps between poles
    const poles: Pt[] = [[4.2, 7.2], [13, 7.2], [13, -1.2], [4.2, -1.2]];
    if (!y1970) for (const [i, p] of poles.entries()) {
      const q = poles[(i + 1) % 4];
      b.cyl(0.05, 3.6, P.iron, { at: [p[0], 0, p[1]], segs: 5, ...Q });
      const at = (t: number): [number, number, number] => [p[0] + (q[0] - p[0]) * t, 3.55 - Math.sin(t * Math.PI) * 0.55, p[1] + (q[1] - p[1]) * t];
      b.loose(() => { for (let k = 0; k < 4; k++) b.beam(at(k / 4), at((k + 1) / 4), 0.025, 0.025, P.iron, Q); });
      b.loose(() => { if (!y1949) for (let k = 0; k < 6; k++) { const v = at((k + 0.5) / 6); b.box(0.15, 0.18, 0.15, P.windowLit, { at: [v[0], v[1] - 0.2, v[2]], ...Q }); } });
    }
    if (!y1949) {
      b.light([8.6, 0.2, 2.8], 7);
      const wicker = 0xc9a873;
      for (const [i, [x, z]] of ([[-6.6, 1.6], [-3, 2.6], [0.4, 1.8], [-5, 5.6], [-1.2, 6.6], [2, 5.4], [3.4, 9.6], [7.2, 9.6], [11, 9.8], [-3.4, 9.8]] as const).entries()) table(b, [x, 0.06, z], P.white, wicker, 3, i * 0.9);
      b.loose(() => { for (const [x, z, c] of [[-3, 2.6, P.ablaqRed], [-1.2, 6.6, P.shutterBlueLevant], [7.2, 9.6, P.ablaqRed]] as const) b.cyl(0.035, 2.3, P.white, { at: [x, 0, z], segs: 5, ...Q }).cone(1.35, 0.55, c, { at: [x, 2.1, z], segs: 8, ...Q }); });
      car(b, 'thirties', 0x3b4a44, [-10.4, 0.08, 10.6], Math.PI / 2);
      b.light([-3, 0, 4], 5);
    } else if (!y1970) {
      // beds under the trees, washing, two canvas-roofed huts, a bench for those who wait
      b.loose(() => {
        for (const [i, x] of [-4.6, -2.8, -1, 0.8].entries()) b.box(0.85, 0.4, 1.9, P.iron, { at: [x, 0.06, 4.2], ...Q }).box(0.8, 0.12, 1.85, i % 2 ? P.linenSail : 0x7d8790, { at: [x, 0.46, 4.2], ...Q });
        for (const z of [8.4, 10.4]) {
          for (const x of [-7, 1]) b.box(0.08, 2.1, 0.08, P.stockadeTimber, { at: [x, 0.06, z], ...Q });
          b.box(8, 0.02, 0.02, P.iron, { at: [-3, 2.05, z], ...Q });
          for (const [i, x] of spread(7, -6.2, 0.2).entries()) b.box(0.7, 0.9 + (i % 3) * 0.15, 0.03, [P.white, 0x8fa3b0, P.linenSail, P.khakiCanvas][(i + z) % 4 | 0], { at: [x, 1.1 - (i % 3) * 0.15, z], ...Q });
        }
        for (const z of [2.6, 9.6]) b.box(4.4, 2, 3.2, P.stockadeTimber, { at: [9, 0.06, z], ...Q }).gable(4.4, 3.2, 0.9, P.khakiCanvas, { at: [9, 2.06, z], overhang: 0.2, thick: 0.06, wall: P.stockadeTimber }).panel(0.8, 1.8, P.doorGreenLevant, { at: [6.8, 0.1, z], facing: '-x' });
        b.box(4, 0.42, 0.45, P.stockadeTimber, { at: [BX + 0.4, 0.06, ZF + 2.6], ...Q });
      });
    } else {
      // balconies closed in, each in its own way
      const e = edge(1.42), part = (i0: number, i1: number): Pt[] => [...e.slice(i0, i1 + 1), ...edge(1.3).slice(i0, i1 + 1).reverse()];
      for (const [fl, i0, i1, c] of [[1, 0, 2, P.asbestosSheet], [1, 2, 7, 0xb9b49f], [1, 9, 11, P.shutterBlueLevant], [2, 1, 4, 0x9fae9c], [2, 4, 9, P.asbestosSheet], [2, 9, 11, 0xcfc6ae]] as const) {
        const y = fl * S + 1.25;
        plate(b, part(i0, i1), y, S - 1.4, c);
        plate(b, [...edge(1.45).slice(i0, i1 + 1), ...edge(1.4).slice(i0, i1 + 1).reverse()], y + 0.45, 0.8, P.windowDark);
      }
      for (const [i, x] of [-0.4, 1.8, 4].entries()) solarHeater(b, [BX + x, TOP + 0.03, BZ - 3.6], 0, { upright: i === 1 });
      car(b, 'sixties', 0x9db0b6, [-3, 0.08, 7.6], 0.1);
      car(b, 'sixties', 0xb4a386, [0.6, 0.08, 7.8], 0.05);
      utilityPole(b, 'concrete', [15, 0, 13], 0, { h: 8 });
    }
    b.collider(W, D, { at: [BX, 0, BZ] });
  },
};
