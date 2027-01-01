import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, amphora, awning, basket, boxes, flats, floors, goods, jarRow, leaves, mesh, person, shopWall, type Trade } from './shared';

const R = 3.5; // half the carriageway
const C = R + 0.45; // the line of the columns
const F = R + 4.3; // the shop fronts
const B = F + 5.2; // the back walls
const Z = 18; // half the length
const H = 6.4; // eaves of the shops
const COLS = Array.from({ length: 8 }, (_, i) => -16.8 + i * 4.8);
const SHOPS = [-14.2, -7.1, 0, 7.1, 14.2];

export const columnStreet: BuildingDef = {
  id: 'column-street',
  name: 'Colonnaded street',
  style: 'Roman, provincial',
  date: 'about 220',
  summary:
    'In 199 or 200 the emperor Septimius Severus made Lydda a city, called Diospolis, and a city was expected to have a street like this. Carts keep to the paved middle; people walk and buy in the shade on either side, under a tiled roof carried by columns. Behind are shops with lofts. ' +
    'Such streets have been dug at Beth Shean and at Sepphoris. None is known at Lydda, but the Madaba map, a church floor of about 550, shows the town with a curved colonnade in front of a large building. This length is modelled on those finds at a small town’s scale.',
  materials: ['limestone', 'hard limestone slabs', 'roof tiles', 'timber', 'mosaic', 'lime plaster'],
  lookFor: [
    { label: 'Ionic columns', note: 'The capital has a scroll on each side. The columns are about 5 m high and of local limestone; marble was for richer cities.', at: [-C, 5.1, 16.8] },
    { label: 'Slabs laid aslant', note: 'The paving runs slantwise from the middle, so that cart wheels never follow a joint. A covered drain lies under the centre line.', at: [0, 0.3, 11] },
    { label: 'Covered pavement', note: 'A lean-to roof of tiles joins the columns to the shops and keeps off sun and rain. The Greek word is stoa.', at: [-5.8, 6.2, 5] },
    { label: 'Mosaic pavement', note: 'Small stone cubes in a plain pattern. Shopkeepers or the city paid for such floors, one length at a time.', at: [5.8, 0.5, 12.6] },
    { label: 'Shop with a loft', note: 'One wide door to the street, a room about 5 m deep, and a window for the loft where the family or the goods were kept.', at: [-F, 4.9, 7.1] },
  ],
  influences: ['roman-city'],
  modelledOn: 'Generic, after the streets excavated at Beth Shean (Scythopolis) and Sepphoris, at a smaller scale',
  revisions: [
    { year: 550, note: 'By about 550 shopkeepers have walled up the spaces between half the columns and moved their counters out to the roadway. The same thing happened in many cities of the East under Byzantine rule, and imperial laws to limit it are known. The street is on its way to becoming a lane.' },
  ],
  build(b) {
    const late = b.since(550), cut = b.cutaway;
    const stone = P.melekeLimestone, wall = b.pick([P.limePlasterLevant, tint(P.limePlasterLevant, -0.02)]), tile = P.romanTile, slab = tint(P.mizziLimestone, -0.04);

    // ---- the roadway: slabs in a herring-bone from the drain, kerbs a step high
    b.box(R * 2, 0.06, Z * 2, slab, { ...Q });
    const j: number[] = [], bar = (x0: number, z0: number, x1: number, z1: number, w: number) => j.push(x0, 0.07, z0 + w, x1, 0.07, z1 + w, x1, 0.07, z1 - w, x0, 0.07, z0 + w, x1, 0.07, z1 - w, x0, 0.07, z0 - w);
    for (let i = 0; i < 34; i++) {
      const z = -Z + 0.6 + i * 1.02;
      bar(-R, z + 2.2, -0.35, z, 0.03); bar(0.35, z, R, z + 2.2, 0.03);
    }
    floors(b, [[-0.35, -0.31, -Z, Z], [0.31, 0.35, -Z, Z], ...[-1, 1].flatMap((s) => [1.4, 2.45].map((x): [number, number, number, number] => [s * x - 0.02, s * x + 0.02, -Z, Z]))], 0.068, tint(slab, -0.13));
    // the part of a joint that would run past the end is folded back by keeping it on the slab
    for (let i = 2; i < j.length; i += 3) j[i] = Math.min(Z, j[i]);
    mesh(b, j, tint(slab, -0.13));

    b.sym((s) => {
      const face = s > 0 ? '-x' : '+x', x = (u: number) => s * u;
      const span = (a: number, c: number): [number, number] => [Math.min(x(a), x(c)), Math.max(x(a), x(c))];
      // ---- the raised pavement, one with a mosaic
      boxes(b, [[...span(R, F), 0, 0.28, -Z, Z]], tint(stone, -0.05));
      if (s > 0) for (const z of [-12, 0, 12]) b.mosaicFloor(3.1, 11.7, { at: [x(6.05), 0.28, z], field: 'grid', cell: 1.5, borders: ['line'], colors: [P.mosaicRed, P.mosaicBlack] });
      else floors(b, Array.from({ length: 14 }, (_, i): [number, number, number, number] => [...span(R + 0.05, F), -16.9 + i * 2.6, -16.86 + i * 2.6]), 0.29, tint(stone, -0.14));

      // ---- columns, the beam they carry and the tiled lean-to
      for (const z of COLS) b.column(0.32, 4.95, stone, { at: [x(C), 0.28, z], order: 'ionic', segs: 8, rotY: Math.PI / 2 });
      boxes(b, [[...span(C - 0.3, C + 0.3), 5.23, 5.62, -Z + 0.6, Z - 0.6]], stone);
      boxes(b, [[...span(C - 0.42, C + 0.35), 5.62, 5.8, -Z + 0.5, Z - 0.5]], tint(stone, 0.03));
      const len = Z * 2 - 0.8, open = cut && s > 0 ? 11.6 : 0; // looked at closely, one end is open to show the mosaic
      const rz0 = -len / 2, rz1 = len / 2 - open;
      const T: number[] = [], U: number[] = [], xo = x(C - 0.75), xi = x(F), yo = 5.78, yi = 6.95;
      const quad = (p: number[], a: number[], c: number[], d: number[], e: number[]) => { if (s > 0) p.push(...a, ...c, ...d, ...a, ...d, ...e); else p.push(...a, ...d, ...c, ...a, ...e, ...d); };
      quad(T, [xo, yo + 0.12, rz1], [xi, yi + 0.12, rz1], [xi, yi + 0.12, rz0], [xo, yo + 0.12, rz0]);
      quad(U, [xo, yo, rz0], [xi, yi, rz0], [xi, yi, rz1], [xo, yo, rz1]);
      quad(T, [xo, yo + 0.12, rz0], [xo, yo, rz0], [xo, yo, rz1], [xo, yo + 0.12, rz1]);
      quad(T, [xo, yo, rz1], [xi, yi, rz1], [xi, yi + 0.12, rz1], [xo, yo + 0.12, rz1]);
      quad(T, [xi, yi, rz0], [xo, yo, rz0], [xo, yo + 0.12, rz0], [xi, yi + 0.12, rz0]);
      mesh(b, T, tile); mesh(b, U, P.cedarBeam);
      // rows of cover tiles
      const rows: number[] = [];
      for (let z = rz0 + 0.5; z < rz1; z += 1.05) quad(rows, [xo, yo + 0.17, z + 0.09], [xi, yi + 0.17, z + 0.09], [xi, yi + 0.17, z - 0.09], [xo, yo + 0.17, z - 0.09]);
      mesh(b, rows, tint(tile, -0.07));

      // ---- the shops: five wide doors, a loft window over each, one tiled roof
      const HH = H + 0.9;
      shopWall(b, -Z, Z, HH, wall, SHOPS.map((z) => ({ x: s > 0 ? z : -z, w: 2.7, h: 3.0, head: 'flat' as const })), [x(F), 0.28, 0], face, { t: 0.5, deep: 3.4, floor: tint(stone, -0.1) });
      flats(b, SHOPS.map((z) => [s > 0 ? z : -z, 4.1, 0.95, 1.0]), P.windowDark, [x(F), 0.28, 0], face, 0.04);
      flats(b, SHOPS.flatMap((z): [number, number, number, number][] => { const u = s > 0 ? z : -z; return [[u, 3.0, 3.3, 0.35], [u - 1.5, 0, 0.3, 3.0], [u + 1.5, 0, 0.3, 3.0], [u, 3.98, 1.2, 0.12], [u, 5.1, 1.2, 0.14]]; }), stone, [x(F), 0.28, 0], face, 0.05);
      flats(b, [[-Z, SHOPS[0] - 1.65], ...SHOPS.slice(0, 4).map((z, i) => [z + 1.65, SHOPS[i + 1] - 1.65]), [SHOPS[4] + 1.65, Z]].map(([a, c]): [number, number, number, number] => [(a + c) / 2, 0, c - a, 0.9]), P.frescoRed, [x(F), 0.28, 0], face, 0.008);
      boxes(b, [[...span(B - 0.5, B), 0, HH + 0.28, -Z, Z], [...span(F, B - 0.5), 0, HH + 0.28, Z - 0.5, Z], [...span(F, B - 0.5), 0, HH + 0.28, -Z, -Z + 0.5]], wall);
      b.gable(B - F, Z * 2, 1.35, tile, { at: [x((B + F) / 2), HH + 0.28, 0], ridge: 'z', overhang: 0.35, wall, thick: 0.14 });
      // the back lane: a door and two small windows to each shop, a stone footing
      const bf = s > 0 ? '+x' : '-x';
      flats(b, [[0, 0, Z * 2, 0.8]], P.mizziLimestone, [x(B), 0, 0], bf, 0.03);
      flats(b, SHOPS.flatMap((z): [number, number, number, number][] => [[z + 1.4, 2.6, 0.6, 0.7], [z - 1.2, 5.0, 0.6, 0.8]]), P.windowDark, [x(B), 0, 0], bf, 0.03);
      SHOPS.forEach((z, i) => { if (i % 2 === (s > 0 ? 0 : 1)) leaves(b, 1.0, 1.95, P.cedarBeam, [x(B), 0.05, z - 1.2], bf, 0.05); });
      for (const e of [1, -1]) flats(b, [[0, 4.2, 0.8, 1.0]], P.windowDark, [x((B + F) / 2), 0, e * Z], e > 0 ? '+z' : '-z', 0.03);

      // ---- goods: a stone counter across part of each door
      const trades: Trade[] = s > 0 ? ['jars', 'bread', 'glass', 'grain', 'copper'] : ['fruit', 'cotton', 'jars', 'leather', 'figs'];
      SHOPS.forEach((z, i) => {
        boxes(b, [[...span(F - 0.45, F + 0.2), 0.28, 1.1, z - 1.3, z + 0.85]], tint(stone, -0.03));
        goods(b, trades[i], [x(F - 0.12), 1.1, z - 0.2], face, 0, i);
        if (i % 2 === 0) person(b, [x(F + 0.8), 0.32, z - 0.1], [P.linenSail, 0x7d6a8a, 0x9a5a44][(i + (s > 0 ? 1 : 0)) % 3]);
      });
      b.collider(B - F, Z * 2, { at: [x((B + F) / 2), 0, 0] });
      for (const z of COLS) b.collider(0.7, 0.7, { at: [x(C), 0, z] });
      b.deck(F - R, Z * 2, 0.28, { at: [x((F + R) / 2), 0, 0] });
      // a hanging lamp or two under the roof
      for (const z of [-9.6, 9.6]) { b.box(0.16, 0.14, 0.16, P.windowLit, { at: [x(F - 0.35), 3.5, z + 1], ...Q }); b.light([x(F - 0.6), 0.28, z + 1], 2.8, 0xff9a48); }
    });
    // ---- passers-by
    donkey(b, [1.7, 0.06, 6.5], Math.PI, { panniers: true });
    [[-1.5, 13, P.linenSail], [-0.7, 13.7, 0x8a5a42], [5.4, 9.4, 0x5e7382], [-5.6, 2.3, P.linenSail], [5.7, -4.4, 0x9a5a44], [-1.8, -9.5, 0x6d7a55], [1.5, 3.9, P.linenSail]].forEach(([x, z, c]) => person(b, [x, Math.abs(x) > R ? 0.29 : 0.06, z], c));
    for (const [x, z] of [[-4.9, 11.2], [-4.9, 10.7], [-5.3, 10.95]]) amphora(b, [x, 0.29, z], 0.95, 0xb8835c);

    if (!late) return;
    // ---- about 550: walls of reused stone between the columns, doors in them, counters out on the roadway
    const infill = mix(P.fieldStone, stone, 0.35);
    ([[-1, 0], [-1, 1], [-1, 3], [-1, 5], [1, 2], [1, 3], [1, 6]] as const).forEach(([s, i], n) => {
      const z = COLS[i] + 2.4, face = s > 0 ? '-x' : '+x', h = 3.4 + (n % 3) * 0.35;
      b.box(0.5, h, 4.2, tint(infill, (n % 3) * 0.02 - 0.02), { at: [s * C, 0.28, z], ...Q });
      flats(b, [[0.6, 0.02, 1.9, 2.3]], 0x4a3d31, [s * (C - 0.25), 0.28, z], face, 0.03);
      flats(b, [[-0.9, 0.5, 0.5, 0.35], [-1.4, 1.2, 0.6, 0.3], [-1.2, 2.1, 0.45, 0.35], [1.8, 0.7, 0.35, 0.3], [0.6, 2.45, 2.2, 0.25]], tint(stone, 0.02), [s * (C - 0.25), 0.28, z], face, 0.02);
      boxes(b, [[s > 0 ? R - 1.1 : -R + 0.2, s > 0 ? R - 0.2 : -R + 1.1, 0.06, 0.85, z - 1.6, z + 0.9]], n % 2 ? P.stockadeTimber : infill);
      goods(b, (['bread', 'jars', 'grain', 'copper', 'fruit', 'figs', 'jars'] as Trade[])[n], [s * (R - 0.65), 0.85, z - 0.35], face, 0, n);
      b.group({ at: [s * (C - 0.25), 0, z], rotY: (-s * Math.PI) / 2 }, () => awning(b, -1.9, 1.9, 0, 3.1, 1.7, 2.45, [P.linenSail, 0xa86a4a, P.linenSail, 0x8a9a72][n % 4], { posts: 0.06 }));
      b.collider(0.6, 4.3, { at: [s * C, 0, z] });
      b.collider(0.9, 2.5, { at: [s * (R - 0.65), 0, z - 0.35] }); // the counter
    });
    jarRow(b, -5, -4.2, 3, 0.29, 16.4, 0.9, 0xb8835c);
    basket(b, [2.2, 0.06, -15.5], 0.3, 0x6b4a3a);
  },
};
