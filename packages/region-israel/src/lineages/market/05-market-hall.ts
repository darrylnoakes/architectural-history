import { P, donkey, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, arc, awning, boxes, flats, floors, goods, leaves, mesh, person, plate, sack, strokes, type Box6, type Trade } from './shared';

const X = 14, Z = 10; // the hall, 28 x 20
const NX = 6; // bays along the front
const px = (i: number) => -X + 0.3 + (i * (X * 2 - 0.6)) / NX;
const AZ = 4.0; // half the high middle aisle
const LOW = 4.3, HIGH = 7.6;
const TX = 11.4, TZ = 9.4, TR = 4.2; // the rounded corner

/** A lorry of the 1930s or 40s, about 5.5 m long, nose to +X. About 90 triangles. */
function lorry(b: Builder, x: number, z: number, rotY: number, color: number, load?: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0.04, z], rotY }, () => {
      boxes(b, [[-2.7, 0.7, 0.85, 0.98, -0.95, 0.95], [-2.7, 0.7, 0.98, 1.4, -0.95, -0.88], [-2.7, 0.7, 0.98, 1.4, 0.88, 0.95], [-2.7, -2.63, 0.98, 1.4, -0.9, 0.9]], P.stockadeTimber);
      boxes(b, [[0.8, 1.9, 0.6, 2.1, -0.85, 0.85], [1.9, 2.9, 0.6, 1.35, -0.6, 0.6]], color);
      flats(b, [[1.35, 1.35, 0.7, 0.5]], P.windowDark, [0, 0, 0.86], '+z', 0.02, { glow: false });
      flats(b, [[-1.35, 1.35, 0.7, 0.5]], P.windowDark, [0, 0, -0.86], '-z', 0.02, { glow: false });
      flats(b, [[0, 1.4, 1.4, 0.5]], P.windowDark, [1.9, 0, 0], '+x', 0.02, { glow: false });
      for (const w of [-1.9, 2.1]) for (const s of [-1, 1]) b.log(0.42, 0.24, 0x1d1d1f, { at: [w, 0, s * 0.78], axis: 'z', segs: 8, ...Q });
      if (load !== undefined) boxes(b, [[-2.5, -0.9, 0.98, 1.7, -0.8, 0.8], [-0.8, 0.5, 0.98, 1.55, -0.8, 0.8]], load);
    });
  });
}

export const marketHall: BuildingDef = {
  id: 'market-hall',
  name: 'Municipal market hall',
  style: 'International Style, provincial',
  date: 'about 1935',
  summary:
    'Under the British Mandate the municipalities wanted food sold where it could be washed down, inspected and taxed. The answer was a hall of reinforced concrete: open at the sides, high in the middle, with rows of tiled stalls to rent, a cold store and a yard for carts and lorries. ' +
    'Concrete does in one frame what the old suq needed thick walls and a vault for, and the strip of glass under the roof takes the place of its light holes. ' +
    'Growers from the Arab villages and from the Jewish colonies both sold in the towns’ markets, except in the years of strikes and boycotts. The hall is generic. The best known of the period, the Talpiot market in Haifa by Moshe Gerstel (1937 to 1940), is three floors high under a glass roof.',
  materials: ['reinforced concrete', 'cream plaster', 'white glazed tiles', 'steel windows', 'timber crates'],
  lookFor: [
    { label: 'Clerestory', note: 'The middle aisle stands higher than the sides, and a strip of window on each side lights the stalls and lets hot air out.', at: [-4, 6.4, AZ + 0.2] },
    { label: 'Thin flat roof', note: 'A slab of reinforced concrete about 20 cm thick, carried past the posts to throw shade.', at: [-9, 4.6, 11.0] },
    { label: 'Rounded corner', note: 'The market office turns the corner in a curve with a band of windows, a favourite form of the 1930s. The clock above told buyers when the bell would ring.', at: [13.6, 6.0, 12.9] },
    { label: 'Tiled stalls', note: 'Twenty counters faced with white tiles and sloped to a gutter, so that they could be hosed clean each evening.', at: [-7.0, 1.3, 6.8] },
    { label: 'Cold store', note: 'Thick walls lined with cork, and ice made by an electric compressor. Electricity reached many towns of the plain in the 1920s and 1930s.', at: [-9.5, 3.4, -14.2] },
  ],
  influences: ['white-city'],
  modelledOn: 'Generic; the municipal markets of the 1930s in the towns of the coastal plain',
  revisions: [
    { year: 1950, note: 'From 1949 food was rationed in the new state, in the years called the austerity. A rail keeps the queue in line and a board shows what each coupon will buy that week. Most of the Arab growers and stallholders had been expelled or had fled in 1948; many of those who sell now are new immigrants. Rationing was relaxed by steps and ended in 1959.' },
    { year: 1990, note: 'By about 1990 the market has spilled out into the street under a tin canopy, with cheap clothes and housewares beside the vegetables. Weekly shopping has gone to the supermarket.' },
  ],
  build(b) {
    const rail = b.since(1950), tin = b.since(1990), cut = b.cutaway;
    const wall = P.whiteCityCream, green = P.doorGreenLevant, conc = tint(wall, -0.05), tile = P.tileWhite;
    // ---- ground: pavement round the hall, a yard behind
    floors(b, [[-19.6, 19.6, 10.2, 16.6]], 0.04, P.paving);
    floors(b, [[-19.6, 19.6, -16.6, -10.2]], 0.03, mix(P.hamraSoil, P.wadiGravel, 0.72));
    floors(b, [[-19.6, -14.2, -10.2, 10.2], [14.2, 19.6, -10.2, 10.2]], 0.035, tint(P.paving, -0.04));
    b.box(X * 2 + 0.6, 0.16, Z * 2 + 0.6, P.concrete, { ...Q });
    floors(b, Array.from({ length: 7 }, (_, i): [number, number, number, number] => [-X + i * 4.6, -X + i * 4.6 + 0.04, -Z, Z]), 0.17, P.concreteDark);

    // ---- the frame: posts, beams, the low side roofs and the high middle one
    const posts: Box6[] = [];
    for (let i = 0; i <= NX; i++) for (const z of [-Z + 0.3, -AZ, AZ, Z - 0.3]) {
      if (i === NX && z > AZ) continue; // the rounded corner stands here
      const h = Math.abs(z) === AZ ? HIGH : LOW;
      posts.push([px(i) - 0.18, px(i) + 0.18, 0.16, h, z - 0.18, z + 0.18]);
      b.collider(0.4, 0.4, { at: [px(i), 0, z] });
    }
    boxes(b, posts, conc);
    const span = (s: number, a: number, c: number): [number, number] => [Math.min(s * a, s * c), Math.max(s * a, s * c)];
    for (const s of [1, -1]) {
      if (cut && s > 0) { // the front aisle is open to the view, all but the beams
        boxes(b, [[-X, TX - 3, LOW - 0.35, LOW, Z - 0.42, Z - 0.18], ...Array.from({ length: NX }, (_, i): Box6 => [px(i) - 0.12, px(i) + 0.12, LOW - 0.35, LOW, AZ, Z - 0.3])], conc);
      } else {
        b.box(X * 2 + 1.6, 0.22, Z - AZ + 1.2, wall, { at: [0, LOW, s * ((AZ + Z + 1.2) / 2)], ...Q });
        boxes(b, [[-X - 0.82, X + 0.82, LOW - 0.02, LOW + 0.3, ...span(s, Z + 1.12, Z + 1.24)]], green);
        boxes(b, Array.from({ length: NX + 1 }, (_, i): Box6 => [px(i) - 0.12, px(i) + 0.12, LOW - 0.35, LOW, ...span(s, AZ, Z - 0.1)]), conc);
      }
      // the clerestory: a low wall, a strip of panes, the edge of the roof
      const f = s > 0 ? '+z' : '-z';
      boxes(b, [[-X, X, LOW + 0.2, 5.6, ...span(s, AZ - 0.1, AZ + 0.1)], [-X, X, 7.1, HIGH, ...span(s, AZ - 0.1, AZ + 0.1)]], wall);
      flats(b, Array.from({ length: NX }, (_, i): [number, number, number, number] => [(px(i) + px(i + 1)) / 2, 5.6, 4.2, 1.5]), P.windowDark, [0, 0, s * AZ], f, 0.0);
      flats(b, Array.from({ length: NX * 4 }, (_, i): [number, number, number, number] => [-X + 0.6 + ((i + 0.5) * (X * 2 - 1.2)) / (NX * 4) + 0.55, 5.6, 0.07, 1.5]), P.whiteCityPlaster, [0, 0, s * AZ], f, 0.03);
      flats(b, Array.from({ length: NX * 4 }, (_, i): [number, number, number, number] => [-X + 0.6 + ((i + 0.5) * (X * 2 - 1.2)) / (NX * 4) - 0.55, 5.6, 0.07, 1.5]), P.whiteCityPlaster, [0, 0, -s * AZ].map((v, k) => (k === 2 ? s * (AZ - 0.02) : v)) as [number, number, number], s > 0 ? '-z' : '+z', 0.03);
    }
    if (cut) boxes(b, Array.from({ length: NX + 1 }, (_, i): Box6 => [px(i) - 0.13, px(i) + 0.13, HIGH - 0.45, HIGH, -AZ, AZ]), conc);
    if (!cut) {
      b.box(X * 2 + 1.4, 0.2, AZ * 2 + 1.6, wall, { at: [0, HIGH, 0], ...Q });
      floors(b, [[-X - 0.5, X + 0.5, -AZ - 0.6, AZ + 0.6]], HIGH + 0.21, tint(P.concrete, 0.03));
      boxes(b, [-8, 0, 8].map((x): Box6 => [x - 0.5, x + 0.5, HIGH + 0.2, HIGH + 0.75, -0.5, 0.5]), P.tinSheet);
    }
    for (const s of [1, -1]) { // the ends of the middle aisle: a gate below, a big window above
      const f = s > 0 ? '+x' : '-x';
      flats(b, [[0, LOW + 0.2, AZ * 2, HIGH - LOW - 0.2]], wall, [s * X, 0, 0], f, 0);
      flats(b, [[0, LOW + 0.2, AZ * 2, HIGH - LOW - 0.2]], wall, [s * X, 0, 0], s > 0 ? '-x' : '+x', 0);
      flats(b, [-2, 0, 2].map((u): [number, number, number, number] => [u, 5.3, 1.5, 1.7]), P.windowDark, [s * X, 0, 0], f, 0.03);
      boxes(b, [[Math.min(s * X, s * (X + 0.7)), Math.max(s * X, s * (X + 0.7)), LOW, LOW + 0.2, -AZ - 0.4, AZ + 0.4]], green);
    }

    // ---- the rounded corner: the office over a corner shop, a band of glass, a fin with a clock
    const ring = (r: number) => arc(TX, TZ, r, -0.55, Math.PI + 0.1, 12);
    plate(b, ring(TR), 0.05, 7.0, wall);
    plate(b, ring(TR + 0.35), 3.3, 0.2, green);
    plate(b, ring(TR + 0.3), 7.05, 0.22, wall);
    // bands lie on the same facets as the wall: facets i0 to i1 of twelve
    const wrap = (r: number, i0: number, i1: number, y0: number, y1: number, color: number) => {
      const p: number[] = [], q = ring(r);
      for (let i = i0; i < i1; i++) { const [a, c] = [q[i], q[i + 1]]; p.push(c[0], y0, c[1], a[0], y0, a[1], a[0], y1, a[1], c[0], y0, c[1], a[0], y1, a[1], c[0], y1, c[1]); }
      mesh(b, p, color);
    };
    wrap(TR + 0.03, 1, 11, 4.6, 5.9, P.windowDark);
    for (const [x, z] of ring(TR + 0.04).slice(1)) b.box(0.08, 1.3, 0.08, P.whiteCityPlaster, { at: [x, 4.6, z], ...Q });
    for (const [i0, i1] of [[0, 3], [5, 7], [9, 12]]) wrap(TR + 0.03, i0, i1, 0.05, 0.9, tint(green, 0.02));
    wrap(TR + 0.04, 3, 5, 0.2, 2.9, SHADE); wrap(TR + 0.04, 7, 9, 0.2, 2.9, SHADE);
    b.box(0.5, 4.0, 2.4, wall, { at: [TX, 7.2, TZ + 1.4], ...Q });
    for (const f of ['+x', '-x'] as const) {
      const s = f === '+x' ? 1 : -1;
      b.panel(1.7, 1.7, P.white, { at: [TX + s * 0.25, 9.1, TZ + 1.4], facing: f, shape: 'circle', depth: 0.08 });
      flats(b, [[0, 9.93, 0.09, 0.62], [0.2, 9.9, 0.42, 0.1]], P.black, [TX + s * 0.25, 0, TZ + 1.4], f, 0.11);
    }
    b.panel(1.7, 1.7, P.white, { at: [TX, 9.1, TZ + 2.6], facing: '+z', shape: 'circle', depth: 0.08 });
    flats(b, [[0, 9.93, 0.09, 0.62], [0.2, 9.9, 0.42, 0.1]], P.black, [TX, 0, TZ + 2.6], '+z', 0.11);
    b.collider(TR * 2, TR * 1.5, { at: [TX, 0, TZ + 1.1] });

    // ---- the stalls: four rows of five, back to back
    const trades: Trade[] = ['fruit', 'fruit', 'jars', 'fruit', 'grain', 'fruit', 'bread', 'fruit', 'soap', 'fruit'];
    const rows = [[7.3, 1], [1.9, 1], [-1.9, -1], [-7.3, -1]] as const, xs = [-11.6, -7.0, -2.4, 2.2, 6.4];
    boxes(b, rows.flatMap(([z]) => xs.map((x): Box6 => [x - 1.7, x + 1.7, 0.16, 0.98, z - 0.55, z + 0.55])), tile);
    flats(b, xs.map((x): [number, number, number, number] => [x, 0.75, 3.4, 0.1]), green, [0, 0, rows[0][0] + 0.55], '+z', 0.012);
    flats(b, xs.map((x): [number, number, number, number] => [-x, 0.75, 3.4, 0.1]), green, [0, 0, rows[3][0] - 0.55], '-z', 0.012);
    rows.forEach(([z, s], r) => xs.forEach((x, i) => {
      const k = r * 3 + i;
      if (!(r === 3 && i % 2)) goods(b, trades[k % 10], [x - 0.5, 0.16, z], s > 0 ? '+z' : '-z', 0.82, k);
      if (k % 3 === 0) person(b, [x + 0.6, 0.17, z - s * 1.0], [P.linenSail, 0x5e7382, 0x6b6f58, 0x8a5a42][k % 4], { head: [P.white, 0x3b2c22, 0xb23b32][k % 3] });
      b.collider(3.4, 1.1, { at: [x, 0, z] });
    }));
    // buyers, and lamps hung from the beams
    [[-9.4, 9.4], [-4.6, 9.0], [0.3, 8.8], [-8.8, 0], [-0.4, 0.3], [4.4, -0.2]].forEach(([x, z], i) => person(b, [x, 0.17, z], [0x8a5a42, P.linenSail, 0x4f6a86, 0x3a3430, P.linenSail, 0x7a6a4c][i], { head: [0x3b2c22, P.white, 0x3b2c22, 0x3a3430][i % 4] }));
    for (const x of [-9.3, 0, 9.3]) { b.cone(0.4, 0.25, green, { at: [x, 4.2, 0], segs: 7, ...Q }); b.box(0.2, 0.16, 0.2, P.windowLit, { at: [x, 4.06, 0], ...Q }); b.beam([x, 4.4, 0], [x, HIGH, 0], 0.03, 0.03, P.iron, Q); b.light([x, 0.17, 0], 6, 0xffe2b0); }

    // ---- behind: the cold store, a porter's room, the cart yard with its wall
    b.box(9.4, 4.4, 4.6, tint(wall, -0.015), { at: [-9.5, 0, -14.2], ...Q });
    boxes(b, [[-14.4, -4.6, 4.4, 4.62, -16.7, -11.7]], wall);
    flats(b, [[0, 3.6, 9.4, 0.35]], green, [-9.5, 0, -11.9], '+z', 0.02); flats(b, [[0, 3.6, 9.4, 0.35]], green, [-9.5, 0, -16.5], '-z', 0.02);
    leaves(b, 1.7, 2.3, P.whiteCityPlaster, [-6.6, 0.05, -11.9], '+z', 0.06);
    flats(b, [[-1.8, 2.5, 0.8, 0.5], [1.4, 2.5, 0.8, 0.5]], P.windowDark, [-9.5, 0, -16.5], '-z', 0.03);
    boxes(b, [[-12.6, -10.8, 0.05, 1.3, -11.8, -11.0]], P.steel);
    b.collider(1.8, 0.8, { at: [-11.7, 0, -11.4] }); // the compressor
    b.collider(9.4, 4.6, { at: [-9.5, 0, -14.2] });
    boxes(b, [[-4.6, 8.4, 0, 1.9, -16.7, -16.4], [13.4, 19.7, 0, 1.9, -16.7, -16.4], [19.4, 19.7, 0, 1.9, -16.4, -10.6]], tint(wall, -0.04));
    b.collider(13, 0.3, { at: [1.9, 0, -16.5] }); b.collider(6.3, 0.3, { at: [16.5, 0, -16.5] });
    b.collider(0.3, 5.8, { at: [19.55, 0, -13.5] });
    lorry(b, 4.0, -13.6, 0, 0x4f6a5c, P.stockadeTimber);
    b.collider(5.6, 1.9, { at: [4.1, 0, -13.6] });
    // a two-wheeled cart resting on its shafts, and the beast that drew it
    b.collider(2.4, 1.9, { at: [14.8, 0, -13.9] }); // the cart's bed and wheels; the shafts lie low
    b.loose(() => {
      boxes(b, [[13.6, 16.0, 0.75, 0.86, -14.6, -13.2], [13.6, 16.0, 0.86, 1.25, -14.6, -14.52], [13.6, 16.0, 0.86, 1.25, -13.28, -13.2]], P.stockadeTimber);
      for (const z of [-14.75, -13.05]) b.log(0.62, 0.1, P.cedarBeam, { at: [14.8, 0.02, z], axis: 'z', segs: 10, ...Q });
      for (const z of [-14.4, -13.4]) b.beam([13.6, 0.8, z], [11.9, 0.1, z], 0.08, 0.08, P.cedarBeam, Q);
    });
    donkey(b, [17.4, 0.03, -13.8], 1.2);
    b.loose(() => { boxes(b, [[-3.6, -2.7, 0.03, 0.4, -12.2, -11.5], [-3.5, -2.6, 0.4, 0.77, -12.15, -11.5], [-2.5, -1.6, 0.03, 0.4, -12.2, -11.5]], P.stockadeTimber); });
    sack(b, [-1.0, 0.03, -11.9], tint(P.linenSail, -0.1)); sack(b, [-0.3, 0.03, -12.0], tint(P.linenSail, -0.13), 1);

    if (rail && !tin) {
      // ---- the queue rail and the notice of the week's ration
      boxes(b, [[-12.6, -3.0, 0.95, 1.02, 13.0, 13.07], [-12.6, -3.0, 0.95, 1.02, 14.2, 14.27], ...Array.from({ length: 5 }, (_, i): Box6[] => [[-12.6 + i * 2.4 - 0.03, -12.6 + i * 2.4 + 0.03, 0.04, 1, 13.0, 13.07], [-12.6 + i * 2.4 - 0.03, -12.6 + i * 2.4 + 0.03, 0.04, 1, 14.2, 14.27]]).flat()], P.steel);
      for (let i = 0; i < 8; i++) person(b, [-11.8 + i * 1.12, 0.04, 13.62 + (i % 2) * 0.1], [0x4f6a86, 0x8a7a5a, P.linenSail, 0x6d4a50, 0x5b6b58][i % 5], { head: [0x3b2c22, 0xd9cfb4, 0x7a4a3a][i % 3] });
      boxes(b, [[-1.9, -1.82, 0.04, 2.3, 12.9, 12.98], [-0.1, -0.02, 0.04, 2.3, 12.9, 12.98]], P.cedarBeam);
      b.box(1.9, 1.2, 0.06, P.white, { at: [-0.96, 1.05, 13.0], ...Q });
      strokes(b, 1.5, 0.95, P.concreteDark, [-0.96, 1.15, 13.03], '+z', 'ration', { off: 0.02 });
    }
    if (tin) {
      // ---- the canopy over the street in front, racks of clothes, crates, tube lights
      const cx0 = -19, cx1 = 6.4;
      for (let i = 0; i < 5; i++) b.box((cx1 - cx0) / 5 - 0.06, 0.06, 4.6, i === 3 ? P.giSheetRust : tint(P.tinSheet, (i % 3) * 0.03 - 0.03), { at: [cx0 + ((i + 0.5) * (cx1 - cx0)) / 5, 3.25, 14.1], rot: [0.09, 0, 0], ...Q });
      boxes(b, Array.from({ length: 6 }, (_, i): Box6[] => { const x = cx0 + 0.2 + (i * (cx1 - cx0 - 0.4)) / 5; return [[x - 0.05, x + 0.05, 0.04, 3.05, 16.1, 16.2], [x - 0.05, x + 0.05, 0.04, 3.4, 11.95, 12.05]]; }).flat(), P.iron);
      for (let i = 0; i < 5; i++) {
        const x = cx0 + 2.6 + i * 5.08;
        b.collider(2.8, 1, { at: [x, 0, 13.9] });
        b.loose(() => { boxes(b, [[x - 1.4, x + 1.4, 0.7, 0.78, 13.4, 14.4], [x - 1.35, x - 1.25, 0.04, 0.7, 13.5, 14.3], [x + 1.25, x + 1.35, 0.04, 0.7, 13.5, 14.3]], P.steel); });
        goods(b, i % 2 ? 'cotton' : 'fruit', [x, 0, 13.9], '+z', 0.78, i);
        if (i % 2 === 0) flats(b, [[0, 0, 1.4, 0.07]], P.windowLit, [x, 2.95, 14.4], '+z', 0);
        if (i < 4) person(b, [x + 2.3, 0.04, 13.4 + (i % 2) * 1.4], [0x3c5a80, 0x9b2f2b, 0x5b6066, 0xc9a24a][i], { head: 0x3b2c22 });
      }
      b.light([-9, 0.04, 14.4], 6, 0xe9f4ff); b.light([1, 0.04, 14.4], 5, 0xe9f4ff);
    } else awning(b, -13.4, -9.2, 11.25, 4.0, 12.7, 3.3, 0x7f9a86, { stripe: P.linenSail });
  },
};
