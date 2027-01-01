import { P, citrusTree, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bx, flats, floors, rounds, solid, type Rect } from './shared';

/*
 * The front to +Z. A hall 16 x 32 m with blank sides, a middle strip of its roof on rails, and before
 * it a front block that climbs in steps to a tall fin. Cut open, the sliding roof is run back and
 * the fixed strip on the right is off, to show the seats and the screen.
 */
const X0 = -8, X1 = 8, Z0 = -18.4, ZA = 9.6, ZF = 14; // hall from Z0 to ZA, front block to ZF
const H = 8.4;
const PORTS = [-0.5, 1.4, 3.3, 5.2];

export const cinema: BuildingDef = {
  id: 'cinema',
  name: 'Picture house',
  style: 'International Style, with Art Deco touches',
  date: '1934',
  summary:
    'Films came to the country before 1914, and with sound in the 1930s every town wanted its own picture house. Under the British Mandate both Arab and Jewish owners built them, in concrete and pale plaster. ' +
    'The money went on the front, which steps up to a fin tall enough to be seen down the street. The hall behind is a plain box without windows. It had no cooling, so a strip of the roof ran on rails and was opened on summer nights. ' +
    'The films were in English, Arabic and other languages, and in the early years the translation was thrown on a narrow strip beside the picture.',
  materials: ['reinforced concrete', 'cream plaster', 'steel doors and rails', 'asbestos-cement sheet', 'terrazzo'],
  influences: ['white-city'],
  modelledOn:
    'No single building. The stepped front and fin follow the Alhambra at Jaffa (1937, architect Elias al-Mor), which had about a thousand seats and still stands. The size is that of a smaller town’s cinema. The opening roof was known at Tel Aviv, on the Mograbi among others.',
  revisions: [
    { year: 1950, note: 'Most of the town’s Arab inhabitants were expelled in July 1948, on the Israeli army’s order. By 1950 the seats are filled by new immigrants, many of whom do not share a language. A loudspeaker on the roof announces the film.' },
    { year: 1985, note: 'Television, whose general service began here in 1968, has emptied the hall. By 1985 the roof is fixed shut and a furniture dealer has cut shop windows in the front.' },
  ],
  lookFor: [
    { label: 'Fin', note: 'A thin upright slab with a blank sign down its edge, the landmark of the street. Lamps lit it at night.', at: [-3.1, 14.4, 15.35] },
    { label: 'Rounded canopy', note: 'A concrete slab without posts, curved at the corner, with rows of bulbs under it. It keeps the queue out of the sun and draws the eye to the doors.', at: [1.2, 4.1, 17.3] },
    { label: 'Porthole windows', note: 'Round windows were borrowed from ocean liners, the most modern things of the day.', at: [5.2, 7.2, 14.2] },
    { label: 'Sliding roof', note: 'The middle strip of the roof rolled back along two rails. A bright moon was bad for business.', at: [0, 10.4, -14] },
    { label: 'Seed kiosk', note: 'Sunflower seeds were cracked all through the film, and the floor was swept of husks afterwards.', at: [10.4, 2.6, 13] },
  ],
  build(b) {
    const cut = b.cutaway, y50 = b.since(1950), shop = b.since(1985);
    const cream = shop ? tint(P.whiteCityCream, -0.09) : P.whiteCityCream, trim = tint(cream, -0.1), red = 0x9c4b3c;
    // ---- pavement and side lanes
    floors(b, [[-12.6, 12.6, -19.6, 19.4]], 0.05, tint(P.paving, 0.02));

    // ---- the hall: four walls, the fixed edges of the roof, and the rolling strip
    const t = 0.35;
    bx(b, X0, X0 + t, 0, H, Z0, ZA, cream);
    bx(b, X1 - t, X1, 0, H, Z0, ZA, cream);
    bx(b, X0 + t, X1 - t, 0, H + 1.3, Z0, Z0 + t, cream);
    bx(b, X0 + t, X1 - t, 0, H + 0.35, ZA - 0.3, ZA, cream);
    solid(b, X0, X1, Z0, ZF);
    // piers down the sides, and exits with a small hood
    b.sym((s) => {
      const f = s > 0 ? '+x' : '-x';
      for (let i = 0; i < 6; i++) bx(b, s > 0 ? X1 : X0 - 0.22, s > 0 ? X1 + 0.22 : X0, 0, H - 0.5, Z0 + 2.5 + i * 4.7 - 0.2, Z0 + 2.5 + i * 4.7 + 0.2, trim);
      flats(b, [[-6.2, 0.05, 1.7, 2.3], [7.8, 0.05, 1.7, 2.3]], P.doorGreenLevant, [s * X1, 0, -4.4], f, 0.04);
      for (const z of [-4.4 + s * 6.2, -4.4 - s * 7.8]) bx(b, s > 0 ? X1 : X0 - 0.8, s > 0 ? X1 + 0.8 : X0, 2.55, 2.67, z - 1.2, z + 1.2, trim);
      flats(b, Array.from({ length: 5 }, (_, i): Rect => [-9.4 + i * 4.7, 7.1, 1.1, 0.35]), SHADE, [s * X1, 0, -4.35], f, 0.04);
    });
    const rx = 3.7, grey = P.asbestosSheet;
    bx(b, X0, -rx, H, H + 0.35, Z0 + t, ZA, tint(cream, -0.04));
    if (!cut) bx(b, rx, X1, H, H + 0.35, Z0 + t, ZA, tint(cream, -0.04));
    b.sym((s) => bx(b, s * rx - 0.12, s * rx + 0.12, H + 0.35, H + 0.6, Z0 + 0.4, ZA, P.iron));
    // two shallow slopes of sheet, in four lengths that roll one behind another
    const n = 4, len = (ZA - Z0 - 0.6) / n;
    for (let i = 0; i < n; i++) {
      const z = cut && !shop ? Z0 + 0.4 + len / 2 + i * 0.6 : Z0 + 0.4 + len * (i + 0.5);
      if (cut && shop && i > 1) continue;
      b.gable(rx * 2 + 0.3, len - 0.08, 0.8, i % 2 ? grey : tint(grey, -0.05), { at: [0, H + 0.6 + (cut && !shop ? i * 0.12 : 0), z], ridge: 'z', overhang: 0.12, thick: 0.1, ...Q });
    }
    if (shop) for (const [x, z] of [[-6, -4], [-6, 0], [-6, 4]]) bx(b, x - 0.7, x + 0.7, H + 0.35, H + 1.4, z - 0.5, z + 0.5, P.aluminium);

    // ---- the front block, climbing from right to left in three steps to the fin
    bx(b, -10.5, 9.4, 0, 6, ZA, ZF, cream);
    bx(b, -10.5, 6.2, 6, 8.9, ZA, ZF, cream);
    bx(b, -10.5, 1.6, 8.9, 10.9, ZA, ZF, cream);
    for (const [x, y] of [[9.4, 6], [6.2, 8.9], [1.6, 10.9]]) bx(b, x === 9.4 ? 6.2 : x === 6.2 ? 1.6 : -10.5, x + 0.12, y, y + 0.16, ZA - 0.05, ZF + 0.12, trim);
    // a rounded corner on the left, like the bow of a ship
    b.lathe([[2.2, 0], [2.2, 10.9], [0, 10.9]], cream, { at: [-10.5, 0, ZF - 2.2], segs: 7, start: -Math.PI / 2, sweep: Math.PI / 2, ...Q });
    bx(b, -12.7, -10.5, 0, 10.9, ZA, ZF - 2.2, cream);
    solid(b, -12.7, 9.4, ZA, ZF);
    // the fin and its blank sign
    bx(b, -3.5, -2.7, 4.2, 15.4, ZA + 0.8, ZF + 1.1, cream);
    b.sym((s) => bx(b, s > 0 ? -2.7 : -3.62, s > 0 ? -2.58 : -3.5, 6.2, 14.7, ZF - 1.2, ZF + 0.8, shop ? P.cladBlue : red));
    bx(b, -3.3, -2.9, 5.6, 15, ZF + 1.1, ZF + 1.2, shop ? P.cladYellow : P.windowLit, shop ? {} : { glow: true });
    // three long grooves run round the front, as speed lines
    for (const y of [9.3, 9.75, 10.2]) { flats(b, [[-7, y, 7, 0.14], [-0.55, y, 4.1, 0.14]], trim, [0, 0, ZF], '+z', 0.03); }
    rounds(b, PORTS.map((x): Rect => [x, 6.6, 1.15, 0]), 'disc', trim, [0, 0, ZF], '+z', 0.03);
    rounds(b, PORTS.map((x): Rect => [x, 6.72, 0.91, 0]), 'disc', P.windowDark, [0, 0, ZF], '+z', 0.05);
    flats(b, [[-7.2, 6.4, 6, 1.3]], trim, [0, 0, ZF], '+z', 0.03);
    flats(b, Array.from({ length: 5 }, (_, i): Rect => [-9.55 + i * 1.18, 6.5, 1.08, 1.1]), P.windowDark, [0, 0, ZF], '+z', 0.05);
    // the canopy with its bulbs
    const cy = 3.7, cz = ZF + 3.4;
    b.extrude([[-2.6, 0], [7.2, 0], [7.2, 1.2], ...Array.from({ length: 6 }, (_, i): [number, number] => [5 + Math.cos((i / 5) * Math.PI / 2) * 2.2, 1.2 + Math.sin((i / 5) * Math.PI / 2) * 2.2]), [-2.6, 3.4]], 0.42, shop ? P.cladBlue : cream, { at: [0, cy + 0.21, ZF], rot: [Math.PI / 2, 0, 0], ...Q });
    if (!shop) for (let j = 0; j < 2; j++) floors(b, Array.from({ length: 7 }, (_, i): [number, number, number, number] => [-1.6 + i * 1.25 - 0.13, -1.6 + i * 1.25 + 0.13, ZF + 1 + j * 1.4 - 0.13, ZF + 1 + j * 1.4 + 0.13]), cy - 0.02, P.windowLit);
    b.light([2.2, 0.05, cz - 1.2], 6, 0xffd08a);
    // three double doors up two steps, the ticket window, poster boxes
    bx(b, -2.4, 7, 0.05, 0.2, ZF, ZF + 1, trim);
    bx(b, -2.4, 7, 0.2, 0.35, ZF, ZF + 0.5, trim);
    if (shop) {
      flats(b, [[2.3, 0.4, 8.6, 2.9]], P.aluminium, [0, 0, ZF], '+z', 0.05);
      flats(b, [-0.6, 2.3, 5.2].map((x): Rect => [x, 0.5, 2.7, 2.7]), P.glassDark, [0, 0, ZF], '+z', 0.07);
      flats(b, [[-7.2, 0.6, 6, 2.8]], P.glassDark, [0, 0, ZF], '+z', 0.07);
      flats(b, [[2.3, 4.5, 7, 1.2]], P.cladYellow, [0, 0, ZF], '+z', 0.08);
      flats(b, [[-6.6, 1, 2.6, 0.9], [-0.6, 0.9, 1.8, 0.8], [5.2, 0.9, 1.8, 1.1]], 0x9a6a4a, [0, 0, ZF], '+z', 0.09); // sofas in the window
    } else {
      flats(b, [-0.4, 2.3, 5].map((x): Rect => [x, 0.35, 2.1, 2.6]), red, [0, 0, ZF], '+z', 0.05);
      flats(b, [-0.4, 2.3, 5].flatMap((x): Rect[] => [[x - 0.5, 1.1, 0.7, 1.5], [x + 0.5, 1.1, 0.7, 1.5]]), P.windowDark, [0, 0, ZF], '+z', 0.07);
      flats(b, [-9.4, -7.2, -5].map((x): Rect => [x, 1, 1.7, 2.4]), P.iron, [0, 0, ZF], '+z', 0.05);
      const post = y50 ? [0x6f8f9e, 0xc79a45, 0x8d5a55] : [0xb8653f, 0x5f8a80, 0xd2b25e];
      [-9.4, -7.2, -5].forEach((x, i) => flats(b, [[x, 1.15, 1.4, 2.1]], post[i], [0, 0, ZF], '+z', 0.07));
      flats(b, [[-9.4, 1.5, 0.9, 0.8], [-7.2, 2.2, 1.1, 0.6], [-5, 1.4, 0.8, 1.1]], mix(cream, P.black, 0.2), [0, 0, ZF], '+z', 0.09);
      flats(b, [[8.1, 1.1, 0.9, 1]], P.windowDark, [0, 0, ZF], '+z', 0.05);
    }
    // the back of the block above the hall: the projection box and its flue
    bx(b, -2.4, 2.4, H + 1.6, 11.6, ZA - 2.2, ZA + 0.4, tint(cream, -0.03));
    b.cyl(0.18, 1.6, P.iron, { at: [1.6, 11.6, ZA - 0.8], segs: 6, ...Q });
    // an iron ladder up the rear wall
    for (const x of [5.4, 5.9]) bx(b, x - 0.03, x + 0.03, 0, H + 1.6, Z0 - 0.16, Z0 - 0.1, P.iron);
    flats(b, Array.from({ length: 12 }, (_, i): Rect => [-5.65, 0.5 + i * 0.75, 0.5, 0.05]), P.iron, [0, 0, Z0], '-z', 0.13);
    flats(b, [[0, 0.05, 2.6, 2.8]], P.doorGreenLevant, [0, 0, Z0], '-z', 0.04);
    if (y50) {
      b.cyl(0.05, 1.5, P.iron, { at: [4, 9.06, ZF - 1], segs: 5, ...Q });
      b.sym((s) => b.cone(0.42, 0.8, P.aluminium, { at: [4 + s * 0.15, 10.5, ZF - 1], rot: [0, 0, s * 1.57], segs: 8, ...Q }));
    }

    // ---- the kiosk, a bench and two orange trees in the side lane
    if (!shop) {
      bx(b, 9.8, 11.8, 0, 1.1, 11.4, 13.4, P.doorGreenLevant);
      bx(b, 9.9, 11.7, 1.1, 2.3, 11.5, 13.3, SHADE);
      b.box(2.7, 0.12, 2.8, cream, { at: [10.8, 2.3, 12.5], ...Q });
      b.loose(() => { b.box(0.5, 0.25, 0.4, 0xd8c79a, { at: [10.4, 1.1, 13.3], ...Q }); });
      b.sphere(0.11, P.windowLit, { at: [10.8, 2.15, 13.7], segs: 6, ...Q });
      b.light([10.8, 0.05, 14.4], 2.4, 0xffd08a);
      solid(b, 9.8, 11.8, 11.4, 13.4);
    }
    for (const z of [2, -9]) citrusTree(b, 2.8, [11, 0, z], { fruit: true });

    // ---- inside: seats on a slope of terrazzo, the screen and the strip beside it
    if (cut) {
      bx(b, X0 + t, X1 - t, 0.05, 0.12, Z0 + t, ZA, tint(red, 0.05));
      if (!shop) {
        for (let r = 0; r < 14; r++) for (const [x, w] of [[-4.6, 4.6], [0.9, 4.4], [5.8, 2.8]]) {
          const z = -10.6 + r * 1.35, y = 0.1 + r * 0.09;
          bx(b, x - w / 2, x + w / 2, y, y + 0.45, z, z + 0.45, P.cedarBeam);
          bx(b, x - w / 2, x + w / 2, y + 0.45, y + 0.95, z + 0.38, z + 0.46, P.cedarBeam);
        }
        bx(b, X0 + t, X1 - t, 0.05, 1, Z0 + t, Z0 + 3, tint(P.cedarBeam, -0.05));
        flats(b, [[0, 1.8, 9.4, 5.6]], P.black, [0, 0, Z0 + t], '+z', 0.05);
        flats(b, [[0, 2, 9, 5.2]], P.white, [0, 0, Z0 + t], '+z', 0.07);
        flats(b, [[6.2, 2, 1, 5.2]], P.whiteCityPlaster, [0, 0, Z0 + t], '+z', 0.07);
        flats(b, Array.from({ length: 6 }, (_, i): Rect => [6.2, 2.5 + i * 0.8, 0.7, 0.1]), P.iron, [0, 0, Z0 + t], '+z', 0.09);
      } else for (let i = 0; i < 10; i++) bx(b, -6 + (i % 4) * 3.4, -4 + (i % 4) * 3.4, 0.12, 0.85, -14 + Math.floor(i / 4) * 5, -13 + Math.floor(i / 4) * 5, [0x9a6a4a, 0x6f7f8c, 0xb08c5a][i % 3]);
    }
  },
};
