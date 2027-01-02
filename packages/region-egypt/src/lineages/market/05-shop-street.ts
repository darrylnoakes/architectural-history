import { P, car, donkey, lamp, mix, satelliteDish, tint, tukTuk, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, TUBE, acUnit, arc, awning, bales, band, basket, boxes, flats, floors, hangings, heap, jarRow, leaves, mesh, person, pierced, plate, poles, sack, strokes, tank, turn, type Box6, type Hole, type Pt } from './shared';

/*
 * A block 36 m long of five shops with flats over them, its front on z = ZF. The pavement and its
 * awning run along the front, a yard along the back. From 1938 the two shops on the right (x over
 * 3.6) give place to a cinema with a rounded corner.
 */
const W = 7.2, X = 18, ZF = 5, ZB = -8.6, ZR = 0.6;
const CX = 3.6, G = 4.5, H = 8.8, TOP = 9.7;
const SHOP = [-14.4, -7.2, 0, 7.2, 14.4];
const COPPER = 0xb8693c;
const PY = 0.18, PZ = 8.7;

/** The outline of the cinema, `o` metres larger all round on the street sides, with its corner on a curve. */
const plan = (o: number, z0 = ZB): Pt[] => [[CX + 0.02, z0], [X + o, z0], ...arc(X - 3.6, ZF - 3.6, 3.6 + o, 0, Math.PI / 2, 7), [CX + 0.02, ZF + o]];

function goods(b: Builder, i: number, x: number, coop: boolean, late: boolean): void {
  const y = PY + 0.02;
  const shelves = (ys: number[], cols: number[], h = 0.34) => {
    flats(b, ys.map((v): [number, number, number, number] => [0, v - 0.05, 5.8, 0.05]), P.cedarMast, [x, y, ZR], '+z', 0.1);
    b.loose(() => cols.forEach((c, k) => flats(b, ys.flatMap((v, j) => Array.from({ length: 4 }, (_, m): [number, number, number, number] => [-2.6 + ((m * cols.length + k + j) % (cols.length * 4)) * (5.2 / (cols.length * 4 - 1)), v, 5.2 / (cols.length * 4) * 0.8, h * (0.75 + ((k + j) % 3) * 0.12)])), c, [x, y, ZR], '+z', 0.12)));
  };
  const counter = (c: number, z = 2.8) => { boxes(b, [[x - 2.4, x + 1.2, y, y + 0.95, z - 0.35, z + 0.35]], c); boxes(b, [[x - 2.5, x + 1.3, y + 0.95, y + 1.02, z - 0.4, z + 0.4]], P.marble); b.collider(3.8, 0.8, { at: [x - 0.6, 0, z] }); };
  if (i === 0 && coop) { // everything the same, in heaps
    counter(P.doorTurquoise);
    shelves([1.2, 1.9, 2.6], [P.linenSail, P.white, P.linenSail], 0.45);
    bales(b, [[x - 2.4, y, 4.0, 0.9, 0.5, 0.7], [x - 2.4, y + 0.5, 4.0, 0.9, 0.5, 0.7], [x + 2.3, y, 3.9, 0.9, 0.5, 0.7]], P.palmLog, P.linenSail);
    for (let k = 0; k < 4; k++) sack(b, [x + 0.2 + (k % 2) * 0.6, y, 4.1 - Math.floor(k / 2) * 0.55], P.linenSail, k);
  } else if (i === 0) { // the grocer: tins, bottles, a barrel of olives, hams of cheese
    counter(P.mashrabiyaWood);
    shelves([1.2, 1.85, 2.5], [P.reliefRed, P.doorGreen, P.khedivalOchre, P.egyptianBlue]);
    b.loose(() => {
      b.cyl(0.36, 0.8, P.palmLog, { at: [x + 2.2, y, 4.2], segs: 8, ...Q }); b.cyl(0.32, 0.02, 0x4d5a2c, { at: [x + 2.2, y + 0.8, 4.2], segs: 8, ...Q });
    });
    sack(b, [x - 2.6, y, 4.1], P.linenSail); sack(b, [x - 2.0, y, 4.2], P.linenSail, 1);
    b.loose(() => [0, 1, 2].forEach((k) => b.cyl(0.22, 0.16, k % 2 ? 0xe8d18a : 0xd8b45e, { at: [x - 1.9 + k * 0.6, y + 1.02, 2.8], segs: 7, ...Q })));
  } else if (i === 1) { // cloth in bolts
    counter(P.cedarMast);
    shelves([0.7, 1.4, 2.1, 2.8], [P.reliefRed, P.egyptianBlue, P.linenSail, P.doorTurquoise, P.khedivalOchre], 0.5);
    b.group({ at: [x, 0, 0] }, () => hangings(b, -3.0, -0.6, 3.1, 4.2, [P.reliefRed, P.linenSail, P.faienceBlue, P.khedivalOchre], 1.6));
  } else if (i === 2) { // the cafe: tables of marble on iron, bentwood chairs
    counter(P.mashrabiyaWood, 1.9);
    shelves([1.5, 2.2], [P.faienceBlue, COPPER, P.linenSail], 0.3);
    const t: Pt[] = [[x - 2.3, 6.1], [x + 0.1, 6.4], [x + 2.4, 6.0], [x - 1.9, 3.6], [x + 1.9, 3.6]];
    b.loose(() => {
      for (const [u, v] of t) { b.cyl(0.34, 0.05, P.marble, { at: [u, PY + 0.7, v], segs: 6, ...Q }); b.cyl(0.05, 0.7, P.castIron, { at: [u, PY, v], segs: 4, ...Q }); }
    });
    b.loose(() => boxes(b, t.flatMap(([u, v]): Box6[] => [-1, 1].flatMap((s): Box6[] => [[u + s * 0.65 - 0.18, u + s * 0.65 + 0.18, PY + 0.42, PY + 0.48, v - 0.18, v + 0.18], [u + s * 0.83 - 0.02, u + s * 0.83 + 0.02, PY, PY + 0.9, v - 0.18, v + 0.18]])), late ? P.white : P.cedarMast));
    person(b, [x - 1.65, PY + 0.45, 6.1], 0x4a4038, { sit: true, head: late ? 0x2b2320 : P.reliefRed });
    person(b, [x + 1.75, PY + 0.45, 6.0], P.linenSail, { sit: true, head: P.white });
  } else if (i === 3) { // the ironmonger
    counter(P.palmLog);
    shelves([1.2, 1.9, 2.6], [P.iron, COPPER, P.tinRoof], 0.4);
    b.group({ at: [x, 0, 0] }, () => hangings(b, -2.8, -0.8, 3.0, 4.2, [COPPER, P.tinRoof, COPPER, P.iron], 0.6));
    b.loose(() => [0, 1, 2].forEach((k) => b.cyl(0.24, 0.4, P.tinRoof, { at: [x + 1.6 + k * 0.6, y, 4.1], rTop: 0.3, segs: 7, ...Q })));
  } else { // tobacco and newspapers
    counter(P.doorGreen);
    shelves([1.0, 1.6, 2.2, 2.8], [P.khedivalOchre, P.linenSail, P.reliefRed], 0.36);
    b.loose(() => flats(b, [[-2.4, 1.2, 0.5, 0.7], [-1.8, 1.2, 0.5, 0.7], [-1.2, 1.2, 0.5, 0.7]], P.linenSail, [x, 0, 3.2], '+z', 0.3));
  }
}

export const shopStreet: BuildingDef = {
  id: 'shop-street',
  name: 'Row of shops by the station',
  style: 'Khedivial, Italianate; Art Deco cinema',
  date: 'about 1905; cinema 1938',
  summary:
    'The railway brought cotton money, tinned food and glass lamps, and this kind of block to sell them from: arched shops below, let by the month, and flats with shutters above. It is built like the new quarters of Cairo and Alexandria, in fired brick with stucco for stone. ' +
    'Shopkeepers came from all over. Greek grocers were found in quite small towns of Upper Egypt, beside Syrian traders and, at Luxor, Indian ones, until most left in the 1950s and 60s. ' +
    'The awning on iron columns does what the Roman colonnade did here long before. The block is generic; many towns between Minya and Aswan have one like it, and few are listed.',
  materials: ['fired brick', 'painted stucco', 'cast iron', 'pine shutters', 'reinforced concrete (the cinema)'],
  lookFor: [
    { label: 'Awning on iron columns', note: 'Thin columns of cast iron came by ship and rail in pieces. With a roof of boards they shade the whole pavement.', at: [-10.8, 3.9, 8.5] },
    { label: 'Round-arched shop fronts', note: 'The arches are Italian in taste. Folding shutters close them at night, as they closed the old market shops.', at: [-15.9, 3.4, 5.1] },
    { label: 'Flats above', note: 'Tall windows with slatted shutters let the air through and keep out the sun. Each flat has a narrow balcony over the awning.', at: [-7.2, 7.4, 5.4] },
    { label: 'Stucco for stone', note: 'Quoins, cornice and window heads are plaster on brick, moulded and painted. The back of the block shows what lies underneath.', at: [-17.9, 6.6, 4.9] },
    { label: 'The end of the row', note: 'At first two more shops. From 1938 it is a cinema, with a rounded corner, a tall fin with lights and coloured bands that nod to the finds from Tutankhamun’s tomb.', at: [13.4, 8.6, 5.2] },
  ],
  modelledOn: 'Generic: commercial blocks of the 1890s to 1910s in the railway towns of Upper Egypt',
  influences: ['tutankhamun-deco'],
  revisions: [
    { year: 1938, note: 'In 1938 the right-hand end is rebuilt as a small cinema in the Art Deco manner, in concrete. The street has electric light.' },
    { year: 1962, note: 'By 1962 the grocer has gone and the shop is a state cooperative with a plain sign, selling sugar, oil and cheap cloth at fixed prices.' },
    { year: 2005, note: 'By 2005 the cinema is a wedding hall with a tiled front and strings of lights. Dishes, tanks and air conditioners have settled on the old block.' },
  ],
  build(b) {
    const cin = b.since(1938), coop = b.since(1962), late = b.since(2005);
    const x1 = cin ? CX : X, n = cin ? 3 : 5;
    const wall = mix(P.khedivalOchre, P.stuccoIvory, late ? 0.2 : 0.38), trim = late ? tint(P.stuccoIvory, -0.06) : P.stuccoIvory;
    const brick = tint(P.romanBrickEgypt, 0.04), shut = late ? P.shutterGreenNile : tint(P.shutterGreenNile, 0.02);

    // ---- pavement and street edge
    b.box(X * 2 + 0.6, PY, PZ - ZR, tint(P.cliffLimestone, -0.04), { at: [0, 0, (PZ + ZR) / 2], ...Q });
    floors(b, Array.from({ length: 24 }, (_, i): [number, number, number, number] => [-X + i * 1.5, -X + i * 1.5 + 0.04, ZF, PZ]), PY + 0.006, tint(P.cliffLimestone, -0.14));
    boxes(b, [[-X - 0.3, X + 0.3, 0, PY + 0.02, PZ, PZ + 0.25]], P.greyGranite);
    b.deck(X * 2 + 0.6, PZ - ZF, PY, { at: [0, 0, (PZ + ZF) / 2] });

    // ---- the block: rooms behind the shops, the flats over them
    const w = x1 + X, m = (x1 - X) / 2;
    boxes(b, [[-X, x1, 0, G, ZB, ZR]], brick);
    boxes(b, [[-X, x1, G, H, ZB, ZF]], wall);
    // the back and the yard side are bare brick
    flats(b, [[0, G, w, H - G]], brick, [m, 0, ZB], '-z', 0.015);
    for (const s of cin ? [-1] : [-1, 1]) {
      const f = s > 0 ? '+x' : '-x';
      boxes(b, [[s > 0 ? X - 0.45 : -X, s > 0 ? X : -X + 0.45, 0, G, ZR, ZF - 0.01]], wall);
      b.collider(0.53, ZF - ZR, { at: [s * (X - 0.265), 0, (ZF + ZR) / 2] }); // the end wall, with the half pier of the front
      flats(b, [[0, 0, ZF - ZB, G]], wall, [s * X, 0, (ZF + ZB) / 2], f, 0.01);
      flats(b, [[0, G - 0.12, ZF - ZB, 0.24], [0, H - 0.3, ZF - ZB, 0.3], [0, PY, ZF - ZB, 0.7]], trim, [s * X, 0, (ZF + ZB) / 2], f, 0.05);
      const ws: [number, number, number, number][] = [-4.4, 0, 4.4].map((u) => [u, 5.5, 1.0, 1.9]);
      flats(b, ws, P.windowDark, [s * X, 0, (ZF + ZB) / 2], f, 0.03);
      flats(b, ws.flatMap(([u, v, a, h]): [number, number, number, number][] => [[u - a * 0.77, v, a / 2, h], [u + a * 0.77, v, a / 2, h]]), shut, [s * X, 0, (ZF + ZB) / 2], f, 0.07);
      flats(b, ws.map(([u, v, , h]): [number, number, number, number] => [u, v + h + 0.1, 1.5, 0.2]), trim, [s * X, 0, (ZF + ZB) / 2], f, 0.08);
    }
    // corners of moulded plaster
    const q: [number, number, number, number][] = [];
    for (const c of cin ? [-X + 0.35] : [-X + 0.35, X - 0.35]) for (let i = 0; i < 8; i++) q.push([c + (i % 2 ? 0 : 0.08) * Math.sign(-c), G + 0.15 + i * 0.52, i % 2 ? 0.55 : 0.75, 0.42]);
    flats(b, q, trim, [0, 0, ZF], '+z', 0.05);

    // ---- the shop fronts
    for (let i = 0; i < n; i++) {
      const x = SHOP[i], holes: Hole[] = [-1.72, 1.72].map((u) => ({ x: u, w: 2.7, h: 3.55, head: 'round' }));
      pierced(b, -W / 2, W / 2, G, 0.45, wall, holes, [x, 0, ZF], '+z', { skin: true });
      for (const u of [-1.72, 1.72]) {
        band(b, 2.7, 3.55, 'round', 0.2, trim, [x + u, 0, ZF], '+z', 0.05);
        const c = i === 0 && coop ? P.doorTurquoise : [P.shutterGreenNile, P.cedarMast, P.doorBlue, P.doorRed, P.shutterGreenNile][i];
        boxes(b, [-1, 1].flatMap((s): Box6[] => [0].map((k): Box6 => { const e = x + u + s * (1.42 + k * 0.05); return [e - 0.18, e + 0.18, PY, 2.5, ZF + 0.03, ZF + 0.15]; })), c);
      }
      const p: number[] = [], a = W / 2 - 0.12;
      for (const s of [-a, a]) p.push(x + s, 0, ZF - 0.4, x + s, 0, ZR, x + s, G, ZR, x + s, 0, ZF - 0.4, x + s, G, ZR, x + s, G, ZF - 0.4);
      mesh(b, p, tint(SHADE, 0.12));
      // the pier between the two arches; the pier and the wall towards the next shop
      b.collider(0.74, 0.45, { at: [x, 0, ZF - 0.225] });
      if (i < n - 1) { b.collider(1.06, 0.45, { at: [x + W / 2, 0, ZF - 0.225] }); b.collider(0.24, ZF - ZR, { at: [x + W / 2, 0, (ZF + ZR) / 2] }); }
      else if (cin) b.collider(0.53, 0.45, { at: [CX - 0.265, 0, ZF - 0.225] });
      flats(b, [[0, 0, W, G]], tint(SHADE, 0.05), [x, 0, ZR], '+z', 0.04);
      goods(b, i, x, coop, late);
      // a lamp in each shop
      if (cin) { b.box(1.2, 0.08, 0.12, late ? TUBE : P.windowLit, { at: [x, 3.6, 3.4], glow: true, ...Q }); b.light([x, PY, 5.4], 3.6, late ? 0xf2f6ff : 0xffdca8); }
      else { b.box(0.2, 0.3, 0.2, P.windowLit, { at: [x, 2.9, 4.0], ...Q }); b.light([x, PY, 5.4], 2.8, 0xffc070); }
      // the board over the shop, under the awning
      flats(b, [[0, 3.98, 5.6, 0.46]], i === 0 && coop ? P.white : [P.doorGreen, P.reliefRed, P.doorBlue, P.mashrabiyaWood, P.doorGreen][i], [x, 0, ZF], '+z', 0.07);
      strokes(b, i === 0 && coop ? 2.4 : 4.4, 0.28, i === 0 && coop ? P.doorBlue : P.stuccoIvory, [x, 4.07, ZF], '+z', 'sign' + i, { off: 0.1 });

      // the flat above: two tall windows with shutters, and a balcony
      const u2: [number, number, number, number][] = [-1.75, 1.75].map((u) => [u, G + 0.75, 1.1, 2.4]);
      flats(b, u2, P.windowDark, [x, 0, ZF], '+z', 0.03);
      flats(b, u2.flatMap(([u, v, k, h]): [number, number, number, number][] => [[u, v, 0.06, h], [u, v + h * 0.68, k, 0.07]]), trim, [x, 0, ZF], '+z', 0.045);
      boxes(b, u2.flatMap(([u, v, k, h]): Box6[] => [-1, 1].map((s): Box6 => { const c = x + u + s * (k / 2 + 0.3); return [c - 0.28, c + 0.28, v, v + h, ZF + 0.02, ZF + 0.09]; })), shut);
      flats(b, u2.flatMap(([u, v, k, h]): [number, number, number, number][] => [-1, 1].flatMap((s) => [0.2, 0.4, 0.6, 0.8].map((t): [number, number, number, number] => [u + s * (k / 2 + 0.3), v + h * t, 0.44, 0.05]))), tint(shut, -0.07), [x, 0, ZF + 0.09], '+z', 0.01);
      boxes(b, u2.flatMap(([u, v, k, h]): Box6[] => [[x + u - k / 2 - 0.35, x + u + k / 2 + 0.35, v + h + 0.12, v + h + 0.3, ZF, ZF + 0.18], [x + u - 1.0, x + u + 1.0, G + 0.55, G + 0.68, ZF, ZF + 0.75]]), trim);
      boxes(b, u2.flatMap(([u]): Box6[] => [[x + u - 1.0, x + u + 1.0, G + 1.52, G + 1.58, ZF + 0.69, ZF + 0.75]]), P.castIron);
      flats(b, u2.flatMap(([u]) => Array.from({ length: 8 }, (_, k): [number, number, number, number] => [u - 0.96 + k * 0.274, G + 0.68, 0.05, 0.86])), P.castIron, [x, 0, ZF + 0.72], '+z', 0);
    }
    // string course, cornice on small blocks, parapet with raised panels
    boxes(b, [[-X - 0.06, x1, G - 0.1, G + 0.1, ZF, ZF + 0.12], [-X - 0.3, x1, H, H + 0.2, ZF - 0.4, ZF + 0.45], [-X - 0.3, -X + 0.05, H, H + 0.2, ZB, ZF - 0.4]], trim);
    boxes(b, Array.from({ length: Math.round(w / 1.8) }, (_, i): Box6 => { const c = -X + 0.45 + i * 1.8; return [c - 0.1, c + 0.1, H - 0.3, H, ZF, ZF + 0.32]; }), trim);
    boxes(b, [[-X, x1, H + 0.2, TOP, ZF - 0.35, ZF], [-X, -X + 0.3, H + 0.2, TOP - 0.1, ZB, ZF - 0.35], [-X, x1, H, TOP - 0.1, ZB, ZB + 0.3], ...(cin ? [] : [[X - 0.3, X, H + 0.2, TOP - 0.1, ZB, ZF - 0.35] as Box6])], wall);
    boxes(b, SHOP.slice(0, n).map((x): Box6 => [x - 1.5, x + 1.5, TOP, TOP + (x === (cin ? -7.2 : 0) ? 0.9 : 0.35), ZF - 0.36, ZF + 0.03]), trim);
    floors(b, [[-X + 0.3, x1 - 0.02, ZB + 0.3, ZF - 0.35]], H + 0.03, tint(P.mudPlasterNile, 0.04));

    // ---- the awning on its iron columns
    awning(b, -X, x1, ZF + 0.1, 4.0 + 0.45 - 0.5, PZ - 0.15, 3.45, tint(P.cedarMast, 0.1), { stripe: P.cedarMast, valance: 0.35 });
    const cols = Array.from({ length: Math.round(w / 3.6) + 1 }, (_, i) => -X + 0.15 + (i * (w - 0.3)) / Math.round(w / 3.6));
    for (const c of cols) { turn(b, c, PZ - 0.3, PY, PY + 0.4, 0.17, 0.1, P.castIron, 5); turn(b, c, PZ - 0.3, PY + 0.4, 3.12, 0.075, 0.06, P.castIron, 5); }
    boxes(b, [[-X, x1, 3.27, 3.42, PZ - 0.37, PZ - 0.23], ...cols.map((c): Box6 => [c - 0.45, c + 0.45, 3.12, 3.27, PZ - 0.34, PZ - 0.26])], P.castIron);

    // ---- the back: windows, doors, a stair up to the flats, a yard
    for (let i = 0; i < n; i++) {
      const x = SHOP[i];
      flats(b, [[1.7, 5.6, 0.9, 1.5], [-1.7, 5.6, 0.9, 1.5]], P.windowDark, [x, 0, ZB], '-z', 0.03);
      flats(b, [[1.7, 1.9, 0.8, 0.8]], SHADE, [x, 0, ZB], '-z', 0.03);
      flats(b, [[1.7 - 0.7, 5.6, 0.42, 1.5], [1.7 + 0.7, 5.6, 0.42, 1.5], [-1.7 - 0.7, 5.6, 0.42, 1.5], [-1.7 + 0.7, 5.6, 0.42, 1.5]], shut, [x, 0, ZB], '-z', 0.06);
      leaves(b, 1.1, 2.2, P.cedarMast, [x + 1.4, 0.02, ZB], '-z');
    }
    boxes(b, [[-X, x1, G - 0.1, G + 0.06, ZB - 1.5, ZB], ...Array.from({ length: n * 2 + 1 }, (_, i): Box6 => { const c = -X + 0.1 + (i * (w - 0.2)) / (n * 2); return [c - 0.06, c + 0.06, 0, G - 0.1, ZB - 1.45, ZB - 1.33]; })], P.cedarMast);
    boxes(b, [[-X + 1.6, x1, G + 0.95, G + 1.02, ZB - 1.46, ZB - 1.38], ...Array.from({ length: Math.round(w / 1.8) - 1 }, (_, i): Box6 => { const c = -X + 1.7 + i * 1.8; return [c - 0.03, c + 0.03, G + 0.06, G + 0.95, ZB - 1.45, ZB - 1.39]; })], P.cedarMast);
    b.stairs(1.2, G + 0.06, 5.2, 14, P.cliffLimestone, { at: [-X + 5.8, 0, ZB - 2.2], rotY: Math.PI / 2, ...Q });
    b.collider(5.2, 1.2, { at: [-X + 5.8, 0, ZB - 2.2] });
    boxes(b, [[-X, -X + 0.3, 0, 2.2, -12.7, ZB], [X - 0.3, X, 0, 2.2, -12.7, ZB], [-X, -2, 0, 2.2, -12.7, -12.4], [0.4, X, 0, 2.2, -12.7, -12.4]], tint(P.mudBrickEgypt, 0.05));
    // the yard walls, open at the back gate
    for (const s of [-1, 1]) b.collider(0.3, ZB + 12.7, { at: [s * (X - 0.15), 0, (ZB - 12.7) / 2] });
    b.collider(X - 2, 0.3, { at: [-(X + 2) / 2, 0, -12.55] }); b.collider(X - 0.4, 0.3, { at: [(X + 0.4) / 2, 0, -12.55] });
    jarRow(b, -7.6, -6.2, 3, 0, -9.3, 0.9, 0xb58560);
    b.group({ at: [-8, 0, -11.4] }, () => hangings(b, -2.6, 2.6, 1.9, 0, [P.linenSail, P.white, P.doorTurquoise, P.linenSail, P.reliefRed], 0.9)); b.loose(() => poles(b, [[-10.7, 0, -11.4, 1.95], [-5.3, 0, -11.4, 1.95]]));
    heap(b, [2.2, 0, -10.8], 0.9, P.wheatStubble, 0.6);

    // ---- on the roof
    b.box(2.6, 2.2, 2.8, wall, { at: [-3.6, H, -5.4] });
    leaves(b, 0.9, 1.8, P.cedarMast, [-3.6, H + 0.04, -4.0], '+z');
    b.group({ at: [-11.5, 0, -2] }, () => hangings(b, -2.4, 2.4, H + 1.9, 0, [P.white, P.linenSail, P.egyptianBlue, P.white], 1.0)); b.loose(() => poles(b, [[-14, H, -2, 1.95], [-9, H, -2, 1.95]]));
    if (late) {
      for (const [x, z, r] of [[-15.6, -5.6, 0.4], [-7.4, -6, 0.9], [-0.6, -6.8, 0.2]] as const) satelliteDish(b, [x, H + 0.03, z], r + Math.PI, { r: 0.55 });
      tank(b, -10.4, H + 0.03, -6.6, P.white); tank(b, 1.2, H + 0.03, -2.6, P.doorBlue);
      for (const x of [-14.4, -7.2, 0]) acUnit(b, [x, 6.0, ZF], '+z');
      acUnit(b, [-3.4, 3.0, ZB], '-z');
      boxes(b, [[-X + 7.05, -X + 7.17, 0.2, H + 0.4, ZF, ZF + 0.12]], P.tinRoof);
    }

    // ---- the street
    const folk = (list: readonly (readonly [number, number, number, number])[]) => list.forEach(([x, z, c, h]) => person(b, [x, z < PZ ? PY : 0, z], c, { head: h }));
    if (!cin) {
      donkey(b, [-10.4, 0, 10.6], 1.3, { panniers: true });
      donkey(b, [10.2, 0, 10.8], -1.7, { saddle: P.reliefRed });
      folk([[-12, 10.8, P.linenSail, P.white], [-13.4, 7.2, 0x4a4038, P.reliefRed], [-5.6, 7.4, 0x3a3430, 0x3a3430], [-4.8, 7.6, 0x3a3430, 0x3a3430], [5.4, 7.0, 0x5a4a3c, P.linenSail], [8.4, 6.6, P.linenSail, P.white], [14.6, 7.2, P.egyptianBlue, P.white]]);
      lamp(b, 'gas', [-3.6, 0, 9.4], 0); lamp(b, 'gas', [10.8, 0, 9.4], 0);
      for (const x of [-3.6, 10.8]) b.light([x, 0, 9.6], 3.2, 0xffc070);
    } else {
      lamp(b, 'modern', [-17.4, 0, 9.3], 0);
      utilityPole(b, late ? 'concrete' : 'timber', [3.4, 0, 9.3], 0, { h: 8, lamp: true });
      b.collider(0.35, 0.35, { at: [3.4, 0, 9.3] });
      for (const x of [-17.0, 3.4]) b.light([x, 0, 10], 4.2, late ? 0xfff0d8 : 0xffdca8);
      if (!coop) { car(b, 'thirties', 0x23262b, [9.8, 0, 11.0], Math.PI / 2); b.collider(4.1, 1.9, { at: [9.8, 0, 11.0] }); donkey(b, [-10.4, 0, 10.8], 1.3, { panniers: true }); }
      else if (!late) { car(b, 'sixties', 0x9db3a8, [-4.6, 0, 11.0], Math.PI / 2); b.collider(4.0, 1.5, { at: [-4.6, 0, 11.0] }); folk([[-16.4, 6.6, 0x3a3430, 0x3a3430], [-15.8, 7.2, P.linenSail, P.white], [-15.2, 7.8, 0x5f7f9a, 0x2b2320]]); }
      else { car(b, 'modern', P.white, [-6.6, 0, 11.0], Math.PI / 2); b.collider(4.2, 1.75, { at: [-6.6, 0, 11.0] }); tukTuk(b, [0.6, 0, 10.8], Math.PI / 2); b.collider(2.6, 1.3, { at: [0.6, 0, 10.8] }); }
      folk(late ? [[-13.6, 7.4, 0x5b4f6b, P.reliefRed], [-5.4, 7.2, P.linenSail, P.white], [-4.6, 7.4, 0x3e5670, 0x2b2320]] : [[-13.4, 7.2, 0x4a4038, P.reliefRed], [-5.6, 7.4, 0x3a3430, 0x3a3430], [-4.4, 7.0, P.linenSail, P.white]]);
    }
    b.collider(w, ZR - ZB + 0.4, { at: [m, 0, (ZR + ZB) / 2] });

    // ---- the cinema, later the wedding hall
    if (cin) {
      const body = late ? tint(P.stuccoIvory, -0.03) : tint(P.stuccoIvory, 0.02), hc = 10.6;
      plate(b, plan(0), 0, hc, body);
      plate(b, plan(0.16), hc, 0.4, tint(body, -0.05));
      // coloured bands under the top, and long ribs along the upper wall
      [[9.75, P.egyptianBlue], [9.45, P.reliefRed], [9.15, P.khedivalOchre]].forEach(([y, c]) => plate(b, plan(0.05, ZB + 0.02), y, 0.2, c));
      for (const y of [5.4, 7.6]) plate(b, plan(0.12), y, 0.16, body);
      // the strip of windows between the ribs, broken by piers
      plate(b, plan(0.03, -1), 5.56, 2.04, late ? P.glassBlue : P.glassDark);
      boxes(b, [5.0, 6.6, 8.2, 9.8, 11.4].map((x): Box6 => [x - 0.12, x + 0.12, 5.56, 7.6, ZF, ZF + 0.1]), body);
      flats(b, [[5.8, 5.9, 1.1, 1.3], [9.0, 5.9, 1.1, 1.3]], P.windowDark, [0, 0, ZF], '+z', 0.05);
      // the canopy, and the doors under it
      plate(b, [[6.6, ZF - 1], [X - 2, ZF - 3.6], ...arc(X - 3.6, ZF - 3.6, 5.5, 0, Math.PI / 2, 7), [6.6, ZF + 1.9]], 3.6, 0.35, P.concreteWhite);
      flats(b, [[10.6, PY, 6.4, 2.9]], SHADE, [0, 0, ZF], '+z', 0.03);
      flats(b, [8.3, 9.8, 11.4, 12.9].map((x): [number, number, number, number] => [x, PY + 0.1, 1.2, 2.5]), late ? P.glassBlue : P.windowLit, [0, 0, ZF], '+z', 0.05);
      flats(b, [7.5, 9.05, 10.6, 12.15, 13.7].map((x): [number, number, number, number] => [x, PY, 0.2, 2.9]), P.khedivalOchre, [0, 0, ZF], '+z', 0.07);
      b.light([10.6, PY, 6.6], 5, 0xffe0a8);
      // posters, or tiles for the wedding hall
      if (!late) { [[5.0, P.reliefRed, P.khedivalOchre], [6.4, P.egyptianBlue, P.linenSail]].forEach(([x, c, d]) => { flats(b, [[x, 1.1, 1.1, 1.7]], c, [0, 0, ZF], '+z', 0.05); flats(b, [[x, 1.9, 0.7, 0.55], [x, 1.35, 0.8, 0.12]], d, [0, 0, ZF], '+z', 0.07); }); }
      else {
        flats(b, [[5.2, PY, 3.0, 3.3]], P.doorTurquoise, [0, 0, ZF], '+z', 0.05);
        flats(b, Array.from({ length: 12 }, (_, i): [number, number, number, number] => [4.1 + (i % 4) * 0.74, 0.5 + Math.floor(i / 4) * 0.95, 0.36, 0.45]), P.white, [0, 0, ZF], '+z', 0.07);
      }
      // the fin
      const fx = 13.6;
      bxFin(b, fx, late);
      // the side and the back: blank walls of the hall, with way out and pipes
      flats(b, [[1.6, 0.05, 1.8, 2.4]], P.doorRed, [X, 0, -4.4], '+x', 0.03); flats(b, [[0, 2.7, 2.6, 0.16]], P.concreteWhite, [X, 0, -6.0], '+x', 0.12);
      flats(b, [[0, 2.0, 0.12, hc - 2]], P.tinRoof, [X, 0, -7.6], '+x', 0.06);
      flats(b, [[-3.5, 0.05, 1.8, 2.4]], P.doorRed, [10.8, 0, ZB], '-z', 0.03); flats(b, [[4, 7.6, 0.9, 0.6], [2, 7.6, 0.9, 0.6]], SHADE, [10.8, 0, ZB], '-z', 0.03);
      b.box(3.2, 1.5, 2.6, body, { at: [8.2, hc + 0.4, -5.8] });
      b.collider(X - CX, ZF - ZB, { at: [(X + CX) / 2, 0, (ZF + ZB) / 2] });
      if (late) {
        for (let i = 0; i < 3; i++) acUnit(b, [X, 6.0, -2.2 - i * 1.6], '+x');
        satelliteDish(b, [15.4, hc + 0.42, -6.4], 3.4, { r: 0.6 }); tank(b, 12, hc + 0.42, -6.6, P.white);
        // strings of bulbs from the fin to the canopy, two painted chairs for the couple in the window
        b.loose(() => {
          for (const [x, c] of [[7.2, P.neonRed], [9.0, P.doorYellow], [10.8, P.neonBlue], [16.2, P.neonRed]] as const) for (let k = 1; k < 6; k++) { const t = k / 6; b.box(0.13, 0.13, 0.13, c, { at: [fx + (x - fx) * t, 11.2 + (3.95 - 11.2) * t - Math.sin(t * Math.PI) * 0.6, ZF + 1.1 + t * 0.9], glow: true, ...Q }); }
        });
        folk([[9.4, 7.8, P.white, P.white], [10.1, 7.8, 0x25282e, 0x2b2320], [7.6, 7.4, 0xb85c7a, 0x7a4a68], [12.4, 7.6, 0x3f6f7f, 0xc7a04a]]);
      } else folk([[9.2, 7.4, 0x4a4038, P.reliefRed], [10.4, 7.0, 0x6b7a8c, 0x2b2320], [12.0, 7.6, P.linenSail, P.white]]);
      basket(b, [5.6, PY, 7.6], 0.34, P.wheatRipe);
      person(b, [5.0, PY, 7.7], P.linenSail, { sit: true, head: P.white });
    }
  },
};

/** The upright fin of the cinema with its lights; the wedding hall paints it. */
function bxFin(b: Builder, x: number, late: boolean): void {
  const c = late ? P.doorTurquoise : mix(P.stuccoIvory, P.khedivalOchre, 0.4);
  boxes(b, [[x - 0.22, x + 0.22, 3.95, 13.4, ZF - 0.6, ZF + 1.3], [x - 0.3, x + 0.3, 13.4, 13.7, ZF - 0.7, ZF + 1.4]], c);
  for (const s of [-1, 1]) boxes(b, [[x + s * 0.24 - 0.02, x + s * 0.24 + 0.02, 4.4, 13.0, ZF + 1.0, ZF + 1.12], [x + s * 0.24 - 0.02, x + s * 0.24 + 0.02, 4.4, 13.0, ZF + 0.1, ZF + 0.22]], late ? P.neonBlue : P.neonRed, { glow: true });
  boxes(b, Array.from({ length: 6 }, (_, i): Box6 => [x - 0.25, x + 0.25, 5.6 + i * 1.2, 6.2 + i * 1.2, ZF + 0.4, ZF + 0.85]), late ? P.neonRed : P.windowLit, { glow: true });
  b.light([x, 0.18, ZF + 2.6], 3.6, late ? 0xa8c8ff : 0xff9a80);
}
