import { P, car, linspace, pine, stoneLantern, tint, type Builder, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { Quads, boat, bush, jetty, lakeEdge, pent, plainRoof, railing, screens } from './shared';

/*
 * Stands alone, 66 x 38, the drive and door on the land side (+Z) and the lake along the back (-Z).
 * The model digs its own strip of lake from z = -19 to the quay at z = -14.6. A long three-storey
 * concrete block with a taller middle and a cross wing at each end, all under hip-and-gable roofs;
 * the ballroom and a sun terrace project towards the water; a boathouse stands at the quay.
 */

/** A row of tall steel windows in a white wall, one piece for frames and one for glass. */
function windows(b: Builder, xs: number[], y: number, w: number, h: number, z: number, facing: '+z' | '-z' | '+x' | '-x', at: [number, number]): void {
  const f = new Quads();
  const g = new Quads();
  for (const x of xs) {
    f.rect(x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.1, y + h + 0.1, 0.02);
    g.rect(x - w / 2, x - 0.03, y, y + h, 0.04).rect(x + 0.03, x + w / 2, y, y + h, 0.04);
  }
  const rot = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[facing];
  b.group({ at: [at[0], 0, at[1]], rotY: rot }, () => {
    b.add(f.geometry(), P.oakDark, { at: [0, 0, z], jitter: false });
    b.add(g.geometry(), P.windowDark, { at: [0, 0, z], jitter: false });
  });
}

export const lakeHotel: BuildingDef = {
  id: 'lake-hotel',
  name: 'Lakeside hotel for foreign tourists',
  style: 'Pre-war Showa, concrete in Momoyama dress',
  date: '1934',
  summary:
    'In 1930 the government set up a tourist bureau in the Railway Ministry to bring in foreign money, and with cheap public loans a group of Western-style hotels went up at beauty spots. This one, on Lake Biwa, was built under the same policy. ' +
    'Inside were beds, baths, a ballroom and Western cooking. Outside, the reinforced concrete was dressed as Japan was expected to look: white walls, deep tiled roofs with great gables, and a curved gable over the door, borrowed from castles and palaces of about 1600. ' +
    'It was for foreigners and the well-to-do. After the surrender of 1945 it was requisitioned for the occupation forces for some years.',
  materials: ['reinforced concrete', 'white render', 'grey clay tiles', 'timber windows', 'granite'],
  modelledOn:
    'The Biwako Hotel at Yanagasaki, Otsu (October 1934), designed by Okada Shin’ichiro and, after his death, finished by his brother Okada Shogoro; now the Biwako Otsukan. Its three storeys over a basement, long white block, tiled gables and place on the shore are followed; the plan, the terrace and the boathouse are simplified or generic.',
  lookFor: [
    { label: 'Curved gable over the entrance (karahafu)', note: 'The mark of a lord’s gate, here cast in concrete above a drive for motor cars.', at: [0, 6.0, 15.4] },
    { label: 'Hip-and-gable roofs', note: 'Real tiles on a concrete frame. The flat modern wall below has no use for such deep eaves: they are there for the look.', at: [-22.8, 13.2, 7.4] },
    { label: 'Rows of tall windows', note: 'The first window frames were of timber. Behind the Japanese roof is a Western hotel: a corridor down the middle and a room with a bath behind each pair of windows.', at: [12.2, 5.8, 5.2] },
    { label: 'Sun terrace', note: 'Tea and dancing in summer on the lake side, in front of the ballroom.', at: [9.0, 2.0, -10.6] },
    { label: 'Boathouse', note: 'Rowing boats and a motor launch for the guests; a small tiled roof to match the hotel.', at: [-24.4, 4.2, -13.6] },
  ],
  revisions: [
    { year: 2002, note: 'The hotel moved into the centre of Otsu in 1998. The city bought and repaired the old building and opened it in 2002 as a public hall, with an English garden beside it.' },
  ],
  build(b) {
    const wall = P.whiteRender;
    const trim = tint(P.whiteRender, -0.07);
    const tile = P.ibushiTile;
    const Q = { jitter: false };
    const roof: CurvedRoofOpts = {
      overhang: 1.5, drop: 0.45, sag: 0.18, upturn: 0.12, sweep: 1, gableAt: 0.24, verge: 0.8, segs: 3, thick: 0.24,
      ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.6, ridgeW: 0.42, ridgeColor: P.ibushiTileOld, soffit: P.shikkui, wall: P.shikkui, barge: P.oakDark, bargeH: 0.36,
    };
    const face = -14.6;
    lakeEdge(b, 66, -19, face, { stone: P.granite, top: P.grass });
    b.box(65.6, 0.05, 31.0, P.grass, { at: [0, 0, 3.2], ...Q });

    // ---- the long block, three storeys on a granite base
    const F = [1.0, 4.6, 7.9], eave = 10.6;
    const D = 11.0, z0 = -0.6; // z -6.1 .. 4.9
    const L = 38;
    b.box(L, eave, D, wall, { at: [0, 0, z0] });
    b.box(L + 0.3, 0.9, D + 0.3, P.granite, { at: [0, 0, z0] });
    plainRoof(b, L, D, 3.6, [0, eave, z0], { overhang: 1.05, verge: 0, bulge: -0.16, thick: 0.26, ridgeH: 0.55 });
    const side = linspace(5, 8.2, 16.6);
    for (const f of ['+z', '-z'] as const) {
      const xs = [...side, ...side.map((x) => -x)];
      F.forEach((y, k) => windows(b, xs, y + 0.85, 1.15, k === 0 ? 2.0 : 1.65, D / 2, f, [0, z0]));
      // timber-like bands and posts in relief, as on a castle palace
      for (const s of [1, -1]) {
        const z = z0 + (f === '+z' ? 1 : -1) * (D / 2 + 0.04);
        b.box(11.6, 0.2, 0.1, trim, { at: [s * 12.6, F[1] - 0.05, z] });
        b.box(11.6, 0.2, 0.1, trim, { at: [s * 12.6, F[2] - 0.05, z] });
      }
    }

    // ---- the middle: higher, its gables facing the ends, with a triangular gable over each front
    const mw = 13.0, md = 13.4, me = 12.6;
    b.box(mw, me, md, wall, { at: [0, 0, z0] });
    b.box(mw + 0.3, 0.9, md + 0.3, P.granite, { at: [0, 0, z0] });
    b.curvedRoof(mw, md, 4.5, tile, { at: [0, me, z0], ...roof, overhang: 1.3 });
    for (const s of [1, -1]) {
      const f = s > 0 ? ('+z' as const) : ('-z' as const);
      b.chidori(6.4, 4.6, 2.5, tile, { at: [0, me + 0.1, z0 + s * 5.9], facing: f, barge: P.oakDark, bargeH: 0.3, wall: P.shikkui, grid: P.oakDark, soffit: P.shikkui, ridge: P.ibushiTileOld });
      F.forEach((y, k) => k > 0 && windows(b, [-4.4, -1.5, 1.5, 4.4], y + 0.8, 1.5, k === 2 ? 2.5 : 1.8, md / 2, f, [0, z0]));
      b.box(mw, 0.22, 0.12, trim, { at: [0, F[1] - 0.05, z0 + s * (md / 2 + 0.04)] });
      b.box(mw, 0.22, 0.12, trim, { at: [0, F[2] - 0.05, z0 + s * (md / 2 + 0.04)] });
    }

    // ---- a cross wing at each end, its great gable to the front and to the lake
    for (const s of [1, -1]) {
      const x = s * 22.8, w = 8.6, d = 15.4;
      b.box(w, eave, d, wall, { at: [x, 0, z0] });
      b.box(w + 0.3, 0.9, d + 0.3, P.granite, { at: [x, 0, z0] });
      b.curvedRoof(w, d, 3.7, tile, { at: [x, eave, z0], ...roof, ridge: 'z', soffit: undefined });
      for (const f of ['+z', '-z'] as const) {
        F.forEach((y, k) => windows(b, [-2.2, 0, 2.2], y + 0.85, 1.35, k === 0 ? 2.0 : 1.65, d / 2, f, [x, z0]));
        const z = z0 + (f === '+z' ? 1 : -1) * (d / 2);
        // a small balcony with a red-brown rail on the top floor
        b.box(6.8, 0.14, 1.0, trim, { at: [x, F[2] - 0.05, z + (f === '+z' ? 0.5 : -0.5)] });
        railing(b, 6.7, 0.85, P.bengara, [x, F[2] + 0.08, z + (f === '+z' ? 0.92 : -0.92)], f, { rails: 2, spacing: 1.7 });
        b.box(w, 0.2, 0.1, trim, { at: [x, F[1] - 0.05, z + (f === '+z' ? 0.04 : -0.04)] });
      }
      F.forEach((y, k) => windows(b, linspace(5, -5.8, 5.8), y + 0.85, 1.1, k === 0 ? 2.0 : 1.65, w / 2, s > 0 ? '+x' : '-x', [x, z0]));
    }
    // chimney of the boiler house
    b.box(1.5, 17.6, 1.5, wall, { at: [-9.4, 0, -4.4] });
    b.box(1.8, 0.4, 1.8, trim, { at: [-9.4, 17.4, -4.4] });

    // ---- the entrance: a deep porch for motor cars under the undulating gable
    const pf = z0 + md / 2; // 6.1
    b.karahafu(9.4, 9.0, 1.7, tile, { at: [0, 4.4, pf + 4.3], barge: P.oakDark, bargeH: 0.4, wall: P.shikkui, soffit: P.shikkui, ridge: P.ibushiTileOld, ridgeH: 0.4, thick: 0.26 });
    for (const z of [pf + 2.4, pf + 7.6]) b.sym((s) => {
      b.box(0.62, 4.3, 0.62, wall, { at: [s * 3.6, 0, z] });
      b.box(0.9, 0.7, 0.9, P.granite, { at: [s * 3.6, 0, z] });
    });
    for (const z of [pf + 2.4, pf + 7.6]) b.box(8.2, 0.5, 0.5, P.oakDark, { at: [0, 3.95, z] });
    b.sym((s) => b.box(0.4, 0.45, 8.0, P.oakDark, { at: [s * 3.6, 3.95, pf + 4.2] }));
    b.box(6.0, 0.5, 1.7, P.granite, { at: [0, 0, pf + 0.8] });
    b.box(7.0, 0.25, 2.4, P.granite, { at: [0, 0, pf + 1.0] });
    b.panel(4.4, 2.9, P.windowLit, { at: [0, 0.5, pf], depth: 0.03, glow: true });
    screens(b, 4.4, 2.9, P.oakDark, [0, 0.5, pf + 0.05], '+z', { leaves: 4, cells: [2, 4], lower: 0.25, pane: P.windowDark });
    b.sym((s) => windows(b, [s * 4.8], 1.7, 1.5, 2.1, 0, '+z', [0, pf]));
    b.sphere(0.32, P.windowLit, { at: [0, 3.5, pf + 5], segs: 7 });
    b.light([0, 0, pf + 5], 7, 0xffd9a0);

    // ---- the lake side: the ballroom with a wall of tall windows, flat-roofed as an upper terrace
    const bx = 9.0, bw = 17.0, bz1 = -6.0, bz0 = -9.6;
    b.box(bw, 4.5, bz1 - bz0, wall, { at: [bx, 0, (bz0 + bz1) / 2] });
    b.box(bw + 0.5, 0.3, bz1 - bz0 + 0.4, trim, { at: [bx, 4.5, (bz0 + bz1) / 2] });
    railing(b, bw, 0.85, P.bengara, [bx, 4.8, bz0 + 0.1], '-z', { rails: 2, spacing: 1.9 });
    pent(b, bw + 0.9, 1.1, 0.5, tile, [bx, 4.4, bz0], '-z', { under: P.shikkui, thick: 0.16 });
    windows(b, linspace(7, -7.2, 7.2), 0.9, 1.7, 2.5, 0, '-z', [bx, bz0]);
    // the sun terrace, a step above the lawn, with parasols and tables
    b.box(30, 0.55, 2.8, P.granite, { at: [6.0, 0, -11.0] });
    b.box(29.6, 0.04, 2.5, P.paving, { at: [6.0, 0.55, -11.0], ...Q });
    b.deck(30, 2.8, 0.58, { at: [6, 0, -11] });
    b.loose(() => {
      for (const x of [-7.4, 0.2, 5.0, 9.8, 14.6, 19.4]) {
        b.cyl(0.04, 2.1, P.white, { at: [x, 0.58, -11.2], segs: 5 });
        b.cone(1.15, 0.45, x % 2 > 1 ? P.doorRed : P.cream, { at: [x, 2.45, -11.2], segs: 8 });
        b.cyl(0.5, 0.05, P.white, { at: [x, 1.25, -11.2], segs: 8 });
      }
    });
    b.box(6.0, 0.3, 0.6, P.granite, { at: [6, 0, -12.6] });

    // ---- boathouse and jetty
    const ox = -24.4;
    b.box(6.6, 3.1, 0.2, wall, { at: [ox, 0, -11.2] });
    b.sym((s) => b.box(0.2, 5.4, 7.0, wall, { at: [ox + s * 3.3, -2.3, -14.6] }));
    b.box(6.4, 0.5, 0.2, trim, { at: [ox, 2.6, -18.0] });
    plainRoof(b, 6.6, 7.0, 1.7, [ox, 3.1, -14.6], { ridge: 'z', overhang: 0.6, verge: 0.4, wall, bulge: -0.05 });
    b.panel(1.1, 2.0, P.oakDark, { at: [ox, 0, -11.1] });
    boat(b, 4.6, 1.5, [ox + 1.2, -1.4, -16.4], 0, P.white, { inside: P.cedar });
    jetty(b, -16.6, -14.2, -18.8, 1.6, P.sugiBoard);
    boat(b, 3.6, 1.2, [-14.6, -1.4, -16.6], 0.1, P.white, { inside: P.cedar });
    boat(b, 3.6, 1.2, [-12.9, -1.4, -16.4], -0.1, P.giyofuBlue, { inside: P.cedar });

    // ---- the drive, cars, pines, lanterns
    b.box(12, 0.09, 12.6, P.gravel, { at: [0, 0, 12.6], ...Q });
    b.box(62, 0.08, 4.0, P.gravel, { at: [0, 0, 16.8], ...Q });
    car(b, 'thirties', P.black, [0.2, 0.08, pf + 5.0], Math.PI / 2);
    car(b, 'thirties', tint(P.doorBlue, -0.05), [16.0, 0.08, 16.6], Math.PI / 2);
    pine(b, 7.0, [-11.6, 0, 10.6], { seed: 3, rotY: 0.5 });
    pine(b, 6.2, [12.4, 0, 10.2], { seed: 7, rotY: 2.4 });
    pine(b, 7.4, [-30.0, 0, 9.0], { seed: 9, rotY: 0.1 });
    pine(b, 6.0, [-29.6, 0, -7.4], { seed: 5, rotY: 1.0 });
    pine(b, 5.0, [-9.0, 0, -9.6], { seed: 6, rotY: 3.4 });
    b.sym((s) => stoneLantern(b, 'kasuga', [s * 7.0, 0, 12.6], { h: 2.2, lit: true }));
    for (const x of [-18, -15, 17, 20, 26, -26]) bush(b, x, 11.6 + (Math.abs(x) % 4) * 0.6, 0.88);

    // ---- beside it on the right: a lawn with a pine and a bench, later the English garden
    if (b.since(2002)) {
      b.box(4.4, 0.08, 20, P.paving, { at: [30.4, 0, 0], ...Q });
      const beds = [P.cladRed, P.shuNuri, P.white, P.glazeYellow, P.wukangStone, P.cladRed];
      b.lasting(() => {
        beds.forEach((c, i) => {
          b.box(1.5, 0.35, 2.6, P.hedge, { at: [29.4 + (i % 2) * 2.1, 0, -8.4 + i * 3.3], ...Q });
          b.box(1.2, 0.18, 2.3, c, { at: [29.4 + (i % 2) * 2.1, 0.33, -8.4 + i * 3.3], ...Q });
        });
      });
      for (const z of [-3.5, 0, 3.5]) {
        b.sym((s) => b.box(0.1, 2.4, 0.1, P.white, { at: [30.4 + s * 1.9, 0, z + 1.2], ...Q }));
        b.box(4.0, 0.1, 0.1, P.white, { at: [30.4, 2.4, z + 1.2], ...Q });
      }
      b.box(1.2, 1.5, 0.12, P.norenIndigo, { at: [-7.6, 0.2, 15.0], ...Q });
      b.box(0.9, 0.12, 0.05, P.white, { at: [-7.6, 1.3, 15.07], ...Q });
      b.box(2.4, 0.5, 0.06, P.stainless, { at: [5.4, 0.5, pf + 1.9], ...Q });
    } else {
      b.box(1.8, 0.08, 0.5, P.white, { at: [30.2, 0.42, -4], ...Q });
      b.sym((s) => b.box(0.1, 0.42, 0.5, P.white, { at: [30.2 + s * 0.7, 0, -4], ...Q }));
      bush(b, 30.4, 4.0, 0.95);
      bush(b, 30.0, 0.6, 0.8);
    }

    b.collider(L, D, { at: [0, 0, z0] });
    b.collider(mw, md, { at: [0, 0, z0] });
    b.sym((s) => b.collider(8.6, 15.4, { at: [s * 22.8, 0, z0] }));
    b.collider(bw, bz1 - bz0, { at: [bx, 0, (bz0 + bz1) / 2] });
    b.collider(6.8, 3.4, { at: [ox, 0, -12.8] });
  },
};
