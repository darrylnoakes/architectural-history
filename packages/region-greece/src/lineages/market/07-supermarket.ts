import { P, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, awning, boxes, cars, crowd, flats, floors, goods, mesh, smallTree, strokes, type Box6 } from './shared';

/*
 * 40 x 34 m with its car park. The shed is x -19.5 to 19.5, z -16.5 to 1.5; its glazed front looks at the car park.
 */
const X = 19.4, ZB = -16.5, ZF = 1.5, H = 5.4;

export const supermarket: BuildingDef = {
  id: 'supermarket',
  name: 'Supermarket',
  style: 'Late 20th century, commercial',
  date: '1992',
  summary:
    'A steel shed with a flat front of glass and coloured panels, set behind its own car park. Shops of this kind stand on the roads out of Greek towns and are made to be reached by car. Goods come by lorry to a door at the back and are paid for once, at a row of tills. ' +
    'The old way of buying went on beside it. A street market, the laiki, comes to each quarter one day a week with fruit, vegetables and fish; the first was opened in Athens in 1929. Three of its stalls stand at the edge of the car park. ' +
    'This is no particular shop. The strokes on the sign stand for a name and spell nothing.',
  materials: ['steel frame', 'profiled metal sheet', 'plate glass', 'concrete', 'asphalt'],
  lookFor: [
    { label: 'Sign band', note: 'A strip of plain colour along the front, taller than the shed behind it. From the road it hides the roof and says what kind of place this is.', at: [-6, 5.6, 2.1] },
    { label: 'Shed behind', note: 'Steel frames every six metres and thin sheet between them. No column stands among most of the shelves, so they can be moved.', at: [19.4, 3.2, -8] },
    { label: 'Trolley bay', note: 'A steel hoop and a rail. The shop lends the cart and the customer does the carrying.', at: [8.2, 1.3, 5.4] },
    { label: 'Olive trees', note: 'Thin young trees in squares cut in the asphalt. They give little shade.', at: [-3.4, 2.2, 9.6] },
    { label: 'Street market', note: 'Poles, a cloth and crates, much like the booths of the first market in this series.', at: [-15.6, 2.3, 12.6] },
  ],
  modelledOn: 'Generic, after shops on the edge of Greek towns in the 1990s.',
  revisions: [{ year: 2012, note: 'About 2012 solar panels are laid on the roof. From 2009 homes and small firms in Greece could sell current from their roofs at a fixed price.' }],
  build(b) {
    const cut = b.cutaway, sheet = tint(P.cladWhite, -0.05), band = 0xc8612f, W = X * 2;
    floors(b, [[-20, 20, -17, 17]], 0.02, P.asphalt);
    floors(b, [[-20, 20, ZF, 4.2]], 0.05, P.paving);
    // lines of the bays, two rows with a lane between
    const line: [number, number, number, number][] = [];
    for (let i = 0; i <= 9; i++) line.push([-4.6 + i * 2.6, -4.5 + i * 2.6, 11.6, 16.3]);
    for (let i = 0; i <= 3; i++) line.push([11 + i * 2.6, 11.1 + i * 2.6, 4.6, 8.0]);
    floors(b, line, 0.045, P.white);
    // ---- slab, walls, frames
    b.box(W + 0.2, 0.12, ZF - ZB + 0.1, P.concrete, { at: [0, 0, (ZF + ZB) / 2], ...Q });
    const low = 1.15, cx = 1.5; // where the building is opened, right of x = cx
    const wall = (x0: number, x1: number, y1: number, z0: number, z1: number): Box6 => [x0, x1, 0.12, y1, z0, z1];
    boxes(b, [wall(-X, -X + 0.18, H, ZB, ZF - 0.3), wall(-X, cx, H, ZB, ZB + 0.18), wall(cx, X, H, ZB, ZB + 0.18), wall(X - 0.18, X, cut ? low : H, ZB, ZF - 0.3)], sheet);
    // the ribs of the sheet
    const rib = (n: number, w: number, h: number): [number, number, number, number][] => Array.from({ length: n }, (_, i): [number, number, number, number] => [-w / 2 + (w * (i + 0.5)) / n, 0.9, 0.09, h - 0.9]);
    flats(b, rib(16, 17.4, H), tint(sheet, -0.09), [-X, 0, (ZB + ZF) / 2 - 0.2], '-x', 0.02);
    if (!cut) flats(b, rib(16, 17.4, H), tint(sheet, -0.09), [X, 0, (ZB + ZF) / 2 - 0.2], '+x', 0.02);
    flats(b, rib(36, W, H), tint(sheet, -0.09), [0, 0, ZB], '-z', 0.02);
    flats(b, [[0, 0.12, 17.6, 0.75]], P.concreteDark, [-X, 0, (ZB + ZF) / 2 - 0.2], '-x', 0.025); flats(b, [[0, 0.12, 17.6, 0.75]], P.concreteDark, [X, 0, (ZB + ZF) / 2 - 0.2], '+x', 0.025); flats(b, [[0, 0.12, W, 0.75]], P.concreteDark, [0, 0, ZB], '-z', 0.025);
    // loading door and a small door at the back
    flats(b, [[8, 0.12, 3.4, 3.6], [2.6, 0.12, 1.0, 2.1]], P.steel, [0, 0, ZB], '-z', 0.05);
    flats(b, Array.from({ length: 8 }, (_, i): [number, number, number, number] => [8, 0.5 + i * 0.42, 3.4, 0.04]), tint(P.steel, -0.12), [0, 0, ZB], '-z', 0.06);
    const frames = [-13, -6.8, -0.6, 5.6, 11.8];
    boxes(b, frames.flatMap((x): Box6[] => [[x - 0.12, x + 0.12, 0.12, H, ZB + 0.2, ZB + 0.5], [x - 0.12, x + 0.12, 0.12, H, ZF - 0.75, ZF - 0.45]]), P.steel);
    for (const x of frames) { b.beam([x, H - 0.05, ZB + 0.3], [x, H + 0.65, (ZB + ZF) / 2], 0.18, 0.42, P.steel, Q); b.beam([x, H + 0.65, (ZB + ZF) / 2], [x, H - 0.05, ZF - 0.5], 0.18, 0.42, P.steel, Q); }

    // ---- roof: sheet in two slopes, off on the right when opened
    const zc = (ZB + ZF) / 2, roof = (x0: number, x1: number): void => {
      const pts: [number, number][] = [[ZB - 0.15, 0.2], [zc, 1.0], [ZF - 0.3, 0.2], [ZF - 0.3, 0.08], [zc, 0.88], [ZB - 0.15, 0.08]];
      b.extrude(pts.map(([z, y]): [number, number] => [-z, y]), x1 - x0, P.zinc, { at: [(x0 + x1) / 2, H, 0], rot: [0, Math.PI / 2, 0], ...Q });
      const n = Math.round((x1 - x0) / 2.1);
      for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; b.beam([x, H + 0.22, ZB - 0.1], [x, H + 1.02, zc], 0.07, 0.06, tint(P.zinc, -0.07), Q); b.beam([x, H + 1.02, zc], [x, H + 0.22, ZF - 0.35], 0.07, 0.06, tint(P.zinc, -0.07), Q); }
    };
    roof(-X, cut ? cx : X);
    // gable ends
    for (const s of [-1, 1]) if (!(cut && s > 0)) b.extrude([[-ZB, 0], [-zc, 0.88], [-(ZF - 0.3), 0]].map(([z, y]): [number, number] => [z, y]), 0.16, sheet, { at: [s * (X - 0.09), H, 0], rot: [0, Math.PI / 2, 0], ...Q });

    // ---- the front: glass to 3.2 m, the band above it, a canopy at the doors
    boxes(b, [[-X, X, 3.25, 6.9, ZF - 0.3, ZF + 0.25]], sheet);
    boxes(b, [[-X + 0.02, X - 0.02, 4.3, 6.55, ZF + 0.25, ZF + 0.31]], band);
    boxes(b, [[-X, X, 4.05, 4.2, ZF + 0.25, ZF + 0.31]], 0x2f5a3a);
    b.box(7.2, 2.7, 0.24, P.white, { at: [-6, 4.05, ZF + 0.38], ...Q });
    strokes(b, 5.6, 1.4, band, [-6, 4.7, ZF + 0.5], '+z', 'super', { off: 0.02 });
    const doors: [number, number] = [-7.6, -4.4], g: [number, number, number, number][] = [];
    for (let i = 0; i < 13; i++) { const x = -X + 1.55 + i * 2.99; if (x > doors[0] - 1.2 && x < doors[1] + 1.2) continue; g.push([x, 0.5, 2.75, 2.7]); }
    boxes(b, [[-X, doors[0] - 0.5, 0.12, 0.5, ZF - 0.25, ZF], [doors[1] + 0.5, X, 0.12, 0.5, ZF - 0.25, ZF]], P.concreteDark);
    flats(b, g, P.glass, [0, 0, ZF], '+z', -0.1, { mat: 'glass' });
    boxes(b, g.map(([x]): Box6 => [x + 1.4, x + 1.52, 0.5, 3.25, ZF - 0.18, ZF - 0.02]).concat([[-X, -X + 0.14, 0.12, 3.25, ZF - 0.2, ZF], [X - 0.14, X, 0.12, 3.25, ZF - 0.2, ZF], [doors[0] - 0.62, doors[0] - 0.45, 0.12, 3.25, ZF - 0.2, ZF + 0.02], [doors[1] + 0.45, doors[1] + 0.62, 0.12, 3.25, ZF - 0.2, ZF + 0.02]]), P.steel);
    boxes(b, [[-10, -2, 3.0, 3.25, ZF + 0.25, 4.0]], P.cladWhite);
    boxes(b, [[-9.7, -9.5, 0.05, 3.0, 3.6, 3.8], [-2.5, -2.3, 0.05, 3.0, 3.6, 3.8]], P.steel);
    if (!cut) boxes(b, [[-X + 0.2, X - 0.2, 0.12, 0.13, ZF - 3, ZF - 0.3]], tint(P.cladWhite, -0.1));
    // dark of the shop behind the doors when closed is the shop itself: shelves stand there in both forms

    // ---- inside: tiles, aisles of shelves, cold cases along the back, tills behind the glass
    floors(b, [[-X + 0.2, X - 0.2, ZB + 0.2, ZF - 0.3]], 0.135, tint(P.cladWhite, -0.06));
    const goodsCol = [0xb9433a, 0xd9c04a, 0x3f7a5a, 0x3c6a9a, 0xd98a3a];
    const packs: Box6[][] = goodsCol.map(() => []), racks: Box6[] = [];
    for (let a = 0; a < 7; a++) {
      const x = -16 + a * 4.6 + (a > 3 ? 0.4 : 0);
      racks.push([x - 0.06, x + 0.06, 0.13, 1.95, -13.2, -5.4], [x - 0.55, x + 0.55, 0.13, 0.32, -13.2, -5.4], [x - 0.4, x + 0.4, 1.0, 1.05, -13.2, -5.4], [x - 0.4, x + 0.4, 1.9, 1.95, -13.2, -5.4]);
      if (x > cx - 1 || a === 3) for (let k = 0; k < 6; k++) { packs[(a + k) % 5].push([x - 0.36, x + 0.36, 1.05, 1.35 + (k % 3) * 0.12, -13.1 + k * 1.3, -12.0 + k * 1.3]); packs[(a + k + 2) % 5].push([x - 0.5, x + 0.5, 0.32, 0.72 + (k % 2) * 0.1, -13.1 + k * 1.3, -12.0 + k * 1.3], [x - 0.34, x + 0.34, 1.95, 2.12, -13.0 + k * 1.3, -12.2 + k * 1.3]); }
    }
    boxes(b, racks, P.cladWhite); b.loose(() => { packs.forEach((l, i) => boxes(b, l, goodsCol[i])); });
    boxes(b, [[-15, 17, 0.13, 1.0, ZB + 0.35, ZB + 1.35], [-15, 17, 1.75, 2.1, ZB + 0.35, ZB + 0.95]], P.cladWhite);
    boxes(b, [[-14.9, 16.9, 1.0, 1.04, ZB + 0.45, ZB + 1.25]], 0x9fc2cf);
    const tills: Box6[] = [], belts: Box6[] = [];
    for (let i = 0; i < 6; i++) { const x = 0.6 + i * 2.7; tills.push([x - 0.35, x + 0.35, 0.13, 0.9, -2.9, -0.8]); belts.push([x - 0.25, x + 0.25, 0.9, 0.94, -2.8, -1.7], [x - 0.2, x + 0.2, 0.9, 1.3, -1.3, -1.0]); }
    boxes(b, tills, 0x7d8890); boxes(b, belts, P.iron);
    // light strips hung from the frames
    boxes(b, [[-15, cut ? cx : 17, H - 0.55, H - 0.48, -9.4, -9.2], [-15, cut ? cx : 17, H - 0.55, H - 0.48, -3.2, -3.0]], P.windowLit, { glow: true });

    // ---- outside: trolley bays, cars, thin olives in squares, lamps
    for (const x of [8.2, -1.0]) {
      boxes(b, [[x - 1.05, x - 0.99, 0.05, 1.15, 4.4, 4.46], [x + 0.99, x + 1.05, 0.05, 1.15, 4.4, 4.46], [x - 1.05, x - 0.99, 0.05, 1.15, 7.3, 7.36], [x + 0.99, x + 1.05, 0.05, 1.15, 7.3, 7.36], [x - 1.05, x - 0.99, 1.1, 1.16, 4.4, 7.36], [x + 0.99, x + 1.05, 1.1, 1.16, 4.4, 7.36]], band);
      const cart: Box6[] = [], grip: Box6[] = [];
      for (let k = 0; k < 6; k++) { const z = 4.7 + k * 0.36; for (const s of [-0.5, 0.5]) { cart.push([x + s - 0.27, x + s + 0.27, 0.5, 0.95, z, z + 0.05]); grip.push([x + s - 0.28, x + s + 0.28, 0.98, 1.02, z + 0.1, z + 0.14]); } }
      cart.push([x - 0.77, x - 0.73, 0.5, 0.93, 4.7, 6.9], [x + 0.73, x + 0.77, 0.5, 0.93, 4.7, 6.9], [x - 0.77, x - 0.23, 0.48, 0.52, 4.7, 6.9], [x + 0.23, x + 0.77, 0.48, 0.52, 4.7, 6.9]);
      b.loose(() => { boxes(b, cart, P.steel); boxes(b, grip, 0xb9433a); });
    }
    cars(b, [[-3.3, 14.0], [-0.7, 14.0], [4.5, 14.0], [9.7, 14.0], [12.3, 14.0], [17.4, 14.0], [12.35, 6.4], [17.5, 6.4]], 0.04);
    for (const [x, z] of [[-3.4, 9.8], [4.4, 9.8], [12.2, 9.8], [18.9, 10.6], [-19, 6.0]]) { boxes(b, [[x - 0.6, x + 0.6, 0.03, 0.12, z - 0.6, z + 0.6]], mix(P.terraRossa, P.soil, 0.4)); smallTree(b, x, z, 3.0, P.oliveLeaf); }
    lamp(b, 'modern', [8.3, 0, 9.8], Math.PI); lamp(b, 'modern', [-7.4, 0, 10.4], Math.PI);

    // ---- the weekly market at the edge: three stalls
    const cloths = [0xd9d4c4, 0x3f7a5a, 0xc8612f];
    b.loose(() => {
      [-17.4, -14.2, -11.0].forEach((x, i) => {
        awning(b, x - 1.4, x + 1.4, 11.0, 2.55, 13.6, 2.15, cloths[i], { sag: 0.1, posts: 2, valance: 0.18, stripe: i === 1 ? P.white : undefined });
        boxes(b, [[x - 1.2, x + 1.2, 0.72, 0.78, 12.2, 13.2], [x - 1.15, x - 1.05, 0.03, 0.72, 12.3, 13.1], [x + 1.05, x + 1.15, 0.03, 0.72, 12.3, 13.1]], P.pine);
        goods(b, 'fruit', [x, 0, 12.7], '+z', 0.78, i);
      });
    });
    crowd(b, [[-17.2, 11.6, 0x3c5a80, 0x3b2c22], [-14.0, 11.6, 0xb9433a, 0x5a4a3a], [-11.2, 11.7, 0x3f7a5a, 0x3b2c22], [-16.6, 14.6, 0x2f2a28, 0x2f2a28], [-13.2, 14.4, 0xd9c04a, 0x5a4a3a], [-5.9, 3.0, 0x5b6066, 0x3b2c22], [-6.6, 6.2, 0xb9433a, 0x5a4a3a], [3.3, 7.2, 0x3c5a80, 0x3b2c22], [3.9, -3.6, 0xd9c04a, 0x5a4a3a, 0.13], [9.4, -4.0, 0x3f7a5a, 0x3b2c22, 0.13], [6.6, -8.6, 0x5b6066, 0x9a9a98, 0.13]]);
    b.collider(W, ZF - ZB, { at: [0, 0, zc] });

    if (b.since(2012)) {
      const cells: number[] = [], rows: [number, number][] = [[zc + 1.2, ZF - 1.6]];
      const frame: number[] = [], y = (z: number): number => H + 0.2 + 0.8 * (1 - Math.abs(z - zc) / (z > zc ? ZF - 0.3 - zc : zc - ZB + 0.15)) + 0.12;
      const q = (l: number[], x0: number, x1: number, z0: number, z1: number, up: number): void => { l.push(x0, y(z1) + up, z1, x1, y(z1) + up, z1, x1, y(z0) + up, z0, x0, y(z1) + up, z1, x1, y(z0) + up, z0, x0, y(z0) + up, z0); };
      for (const [z0, z1] of rows) for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) {
        const x0 = -X + 1.0 + i * 2.08, d = (z1 - z0) / 3; if (cut && x0 + 1.9 > cx) continue;
        q(frame, x0, x0 + 1.96, z0 + j * d, z0 + j * d + d - 0.12, 0); q(cells, x0 + 0.06, x0 + 1.9, z0 + j * d + 0.06, z0 + j * d + d - 0.18, 0.03);
      }
      mesh(b, frame, P.steel); mesh(b, cells, P.solar);
    }
  },
};
