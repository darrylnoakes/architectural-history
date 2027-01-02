import { P, car, mix, tint, tonga, type BuildingDef } from '@ah/kit';
import { Q, SHADE, TUBE, arc, awning, bicycle, boxes, bx, diamonds, flats, floors, heap, leaves, mesh, person, plate, ribbon, strokes, type Box6, type Pt } from './shared';

/*
 * A picture house on its own plot, 30 x 40. A cement front block (z 5..12.4) stands before a plain
 * brick hall with a tin roof (z -19..5); the forecourt and the road are at +Z. The projector is over
 * the entrance and the screen at the far end.
 */
const ZW = 12; // front of the wings
const HX = 10.8; // half the width of the hall
const ZB = -19;
const EY = 8.2; // eaves of the hall
const RY = 11.2; // ridge

/** The sign: abstract strokes on a grid three wide and five high. They stand for a name and spell nothing. */
const GLYPHS: string[][] = [
  ['011', '010', '111', '010', '110'], ['101', '111', '001', '111', '101'], ['110', '011', '010', '110', '011'], ['010', '111', '101', '111', '010'],
  ['111', '010', '011', '010', '111'], ['100', '111', '101', '111', '001'], ['011', '110', '011', '110', '011'],
];

export const cinema: BuildingDef = {
  id: 'cinema',
  name: 'Cinema',
  style: 'Art Deco',
  date: 'c. 1938',
  summary:
    'The first Indian talking picture was shown in Bombay in 1931, and within a few years the talkies had reached towns of this size. The hall itself is a brick shed with a tin roof and rows of benches; the money went on the front. ' +
    'Its cement steps, fins and rounded corners follow the new cinemas of Bombay, such as the Regal of 1933, which had them from Paris and New York. ' +
    'Seats were sold by class, the cheapest nearest the screen, and women often had a queue of their own. No particular cinema is copied here: the records of those in Mathura have not been checked. ' +
    'A report by Al Jazeera in 2021 put the single-screen cinemas of India at roughly 9,700 in 2009 and 6,300 in 2019.',
  materials: ['brick', 'cement render', 'reinforced concrete canopy', 'corrugated iron on steel trusses', 'painted canvas and board'],
  lookFor: [
    { label: 'Stepped front', note: 'The front rises in steps to the middle, like a skyscraper drawn small. Behind it is only a staircase and the projector room.', at: [4.2, 13.2, 12.6] },
    { label: 'Fins', note: 'Thin upright ribs of cement carry the eye up to the mast.', at: [0.9, 12.4, 13.05] },
    { label: 'Canopy', note: 'A curved slab of reinforced concrete shelters the crowd and carries the name.', at: [3.8, 4.4, 16.5] },
    { label: 'Painted hoarding', note: 'A new film meant a new picture, painted by hand on canvas or board. Only colours are shown here.', at: [9.0, 6.2, 12.3] },
    { label: 'Booking window', note: 'Tickets were sold through a small hole in a cage of iron bars. The rails keep the women’s queue apart.', at: [4.7, 1.6, 12.75] },
  ],
  modelledOn: 'Generic: a small-town cinema of the 1930s and 1940s in northern India.',
  influences: ['art-deco'],
  revisions: [
    { year: 1975, note: 'By 1975 a wider screen filled the end of the hall, the front was repainted, and a tin-roofed stand held some 300 cycles.' },
    { year: 2008, note: 'Closed in 2008, as television, video and then the multiplex took its audience: shutters down, hoardings bare, and rent earned by a mobile-phone mast on the roof.' },
  ],
  build(b) {
    const mid = b.since(1975), shut = b.since(2008);
    const wall = shut ? mix(P.cream, P.concreteDark, 0.35) : mid ? P.distemperPink : P.cream;
    const trim = shut ? tint(P.concreteDark, 0.05) : mid ? P.distemperBlue : P.brickRed;
    const brick = mix(P.rajBrick, P.cementPatch, 0.45);

    floors(b, [[-14.8, 14.8, ZB, 19.8]], 0.03, mix(P.sand, P.concreteDark, 0.3));
    floors(b, [[-6.4, 6.4, 12, 17]], 0.05, P.concrete);

    // ---- the hall: four brick walls with piers, open inside
    boxes(b, [[-HX, -HX + 0.4, 0, EY, ZB, 5], [HX - 0.4, HX, 0, EY, ZB, 5]], brick);
    for (const [z, t] of [[ZB, 0.4], [4.6, 0.4]]) b.extrude([[-HX + 0.4, 0], [HX - 0.4, 0], [HX - 0.4, EY], [0, RY], [-HX + 0.4, EY]], t, brick, { at: [0, 0, z + t / 2], ...Q });
    const piers: Box6[] = [];
    for (let z = -18.6; z < 4; z += 4.4) piers.push([-HX - 0.3, -HX, 0, EY - 0.7, z, z + 0.6], [HX, HX + 0.3, 0, EY - 0.7, z, z + 0.6]);
    boxes(b, [...piers, [-7, -6.4, 0, 9, ZB - 0.3, ZB], [6.4, 7, 0, 9, ZB - 0.3, ZB]], tint(brick, -0.03));
    for (const s of [-1, 1] as const) {
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-11.7, 1.5]) leaves(b, 1.8, 2.4, shut ? P.giSheetRust : P.doorGreen, [s * HX, 0.05, z], f, 0.03);
      flats(b, [10.9, 6.5, 2.1, -2.3, -6.7].map((u): [number, number, number, number] => [s * u, 6.2, 1.2, 0.8]), SHADE, [s * HX, 0, -5.2], f, 0.02);
    }
    leaves(b, 1.6, 2.4, P.doorGreen, [0, 0.05, ZB], '-z', 0.03);
    b.cyl(0.65, 0.12, P.castIron, { at: [4.2, 6.6, ZB - 0.08], rot: [Math.PI / 2, 0, 0], segs: 10, ...Q });

    // tin roof; one part of it is lifted off to show the hall
    const slope = (s: number, z0: number, z1: number) => {
      const p: number[][] = [[], []], n = Math.round((z1 - z0) / 1.0);
      for (let i = 0; i < n; i++) {
        const a = z0 + ((z1 - z0) * i) / n, c = z0 + ((z1 - z0) * (i + 1)) / n, x = s * (HX + 0.5), y = EY - 0.14, q = p[(i + (s > 0 ? 1 : 0)) % 2];
        const v = [[0, RY + 0.08, a], [x, y, a], [x, y, c], [0, RY + 0.08, c]];
        for (const k of [0, 1, 2, 0, 2, 3]) q.push(...v[k]);
      }
      mesh(b, p[0], mid ? mix(P.giSheet, P.giSheetRust, 0.35) : P.giSheet);
      mesh(b, p[1], mid ? P.giSheetRust : tint(P.giSheet, -0.05));
    };
    slope(-1, ZB - 0.4, 5);
    slope(1, ZB - 0.4, ZB + 1.6);
    if (!b.cutaway) slope(1, ZB + 1.6, 5);
    for (const z of [-15, -10.5, -6, -1.5]) boxes(b, [[-HX + 0.4, HX - 0.4, EY - 0.1, EY + 0.08, z - 0.06, z + 0.06], [-0.08, 0.08, EY, RY - 0.1, z - 0.06, z + 0.06]], P.castIron);
    // inside: benches in front, chairs behind on a raised floor, the balcony, the screen
    floors(b, [[-HX + 0.4, HX - 0.4, ZB + 0.4, 4.6]], 0.06, P.concreteDark);
    boxes(b, [[-HX + 0.4, HX - 0.4, 0, 1.0, -2.5, 4.6]], P.concrete);
    b.loose(() => {
      const rows: Box6[] = [];
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) rows.push([s > 0 ? 0.8 : -9, s > 0 ? 9 : -0.8, 0.05, 0.5, -13.5 + i * 1.5, -13.1 + i * 1.5]);
      boxes(b, rows, P.oak);
      boxes(b, [0, 1, 2, 3].flatMap((i) => [-1, 1].map((s): Box6 => [s > 0 ? 0.8 : -9, s > 0 ? 9 : -0.8, 1.0, 1.9, -1.8 + i * 1.5, -1.2 + i * 1.5])), P.brickRed);
    });
    boxes(b, [[-HX + 0.4, HX - 0.4, 0, 1.1, ZB + 0.4, ZB + 2.6]], P.oakDark);
    const sw = mid ? 8.2 : 5;
    boxes(b, [[-sw - 0.4, sw + 0.4, 1.7, 7.1, ZB + 0.6, ZB + 0.8]], P.black);
    flats(b, [[0, 2.1, sw * 2, 4.6]], shut ? P.concreteDark : P.white, [0, 0, ZB + 0.8], '+z', 0.03, shut ? {} : { glow: false });

    // ---- the front block: wings with rounded corners, the middle rising in steps
    const wing: Pt[] = [[-14, 5], [14, 5], [14, 9], ...arc(11, 9, 3, 0.25, Math.PI / 2, 5), ...arc(-11, 9, 3, Math.PI / 2, Math.PI - 0.25, 5), [-14, 9]];
    plate(b, wing, 0, 8.0, wall);
    const face = (o: number): Pt[] => [[14 + o, 5], [14 + o, 9], ...arc(11, 9, 3 + o, 0.25, Math.PI / 2, 5), [6, 12 + o]];
    const flip = (l: Pt[]): Pt[] => l.map(([x, z]): Pt => [-x, z]).reverse();
    for (const l of [face(0.04), flip(face(0.04))]) {
      // streamlines round the corners, and a ledge over the shops
      const r = l.slice().reverse();
      for (const y of [6.9, 7.25, 7.6]) ribbon(b, r, y, 0.14, trim);
      ribbon(b, r, 0, 0.5, trim);
    }
    for (const s of [-1, 1]) {
      const l = s > 0 ? face(0.9) : flip(face(0.9));
      const back: Pt[] = s > 0 ? [[6, 11.8], [13.8, 11.8], [13.8, 5]] : [[-13.8, 5], [-13.8, 11.8], [-6, 11.8]];
      plate(b, [...l, ...back], 3.5, 0.16, trim);
    }
    floors(b, [[-10.5, 10.5, 5, 11.8]], 8.02, P.concrete);
    boxes(b, [[-6.2, 6.2, 0, 10.6, 5, 12.4], [-4.3, 4.3, 10.6, 13.2, 5.6, 12.7], [-2.4, 2.4, 13.2, 15.4, 6.4, 12.9]], wall);
    boxes(b, [[-4.3, 4.3, 5.2, 10.6, 12.4, 12.7], [-2.4, 2.4, 5.2, 13.2, 12.7, 12.9]], tint(wall, 0.02));
    boxes(b, [[-6.25, 6.25, 10.6, 10.8, 4.95, 12.5], [-4.35, 4.35, 13.2, 13.4, 5.55, 12.8], [-2.45, 2.45, 15.4, 15.6, 6.35, 13.0]], trim);
    boxes(b, [-1.8, -0.9, 0, 0.9, 1.8].map((x): Box6 => [x - 0.1, x + 0.1, 5.2, 16.2 - Math.abs(x) * 0.35, 12.9, 13.35]), trim);
    flats(b, [-3.4, 3.4].flatMap((x) => [5.6, 7.2, 8.8].map((y): [number, number, number, number] => [x, y, 0.9, 1.1])), P.windowDark, [0, 0, 12.7], '+z', 0.03, shut ? { glow: false } : {});
    flats(b, [-5.3, 5.3].map((x): [number, number, number, number] => [x, 5.2, 0.12, 5.2]), trim, [0, 0, 12.4], '+z', 0.03);
    flats(b, [[-3.5, 14.2, 0.9, 0.7]], P.windowDark, [0, -2, 5.6], '-z', 0.03);
    b.cyl(0.1, 4.2, P.steel, { at: [0, 15.6, 11.6], rTop: 0.04, segs: 6, ...Q });
    b.cyl(0.32, 0.1, P.steel, { at: [0, 18.4, 11.6], segs: 8, ...Q });

    // ---- under the canopy: doors, booking cage, rails
    const cz = ZW + 0.4;
    flats(b, [[-2.5, 0.1, 1.7, 2.8], [0, 0.1, 1.7, 2.8], [2.5, 0.1, 1.7, 2.8]], P.lacquerBrown, [0, 0, cz], '+z', 0.03);
    flats(b, [-2.5, 0, 2.5].map((x): [number, number, number, number] => [x, 1.4, 1.2, 1.1]), shut ? SHADE : P.windowLit, [0, 0, cz], '+z', 0.05);
    if (shut) flats(b, Array.from({ length: 12 }, (_, i): [number, number, number, number] => [0, 0.1 + i * 0.25, 7.2, 0.18]), P.giSheetRust, [0, 0, cz], '+z', 0.12);
    flats(b, [[4.9, 1.1, 1.5, 1.4]], SHADE, [0, 0, cz], '+z', 0.03);
    boxes(b, [...Array.from({ length: 7 }, (_, i): Box6 => [4.17 + i * 0.24, 4.21 + i * 0.24, 1.1, 2.5, cz + 0.22, cz + 0.26]), [4.1, 5.7, 1.0, 1.1, cz, cz + 0.4], [4.1, 5.7, 2.5, 2.56, cz, cz + 0.28]], P.castIron);
    boxes(b, [4.2, 5.6].flatMap((x): Box6[] => [[x - 0.03, x + 0.03, 0.95, 1.0, cz + 0.5, 17.2], [x - 0.03, x + 0.03, 0.05, 0.95, 14.6, 14.66], [x - 0.03, x + 0.03, 0.05, 0.95, 17.1, 17.16]]), P.castIron);
    const can: Pt[] = [[-6.2, 12.4], ...Array.from({ length: 13 }, (_, i): Pt => { const a = Math.PI - (i / 12) * Math.PI; return [Math.cos(a) * 6.2, 13.6 + Math.sin(a) * 3.2]; }), [6.2, 12.4]];
    plate(b, can, 4.15, 0.5, tint(wall, 0.03));
    ribbon(b, can.slice(1, -1).map(([x, z]): Pt => [x * 1.008, z + 0.03]), 4.3, 0.18, trim);
    for (const x of [-3.6, 3.6]) b.cyl(0.16, 4.15, trim, { at: [x, 0.05, 15.6], segs: 8, ...Q });

    // the name: strokes of neon that stand for writing and say nothing
    const u = 0.27, lw = u * 4;
    const px: Box6[] = [];
    GLYPHS.forEach((g, i) => g.forEach((row, r) => {
      const x0 = (i - GLYPHS.length / 2) * lw + u * 0.5, y = 4.75 + (4 - r) * u;
      const m = /1+/g;
      for (let k = m.exec(row); k; k = m.exec(row)) px.push([x0 + k.index * u, x0 + (k.index + k[0].length) * u, y, y + u, 16.1, 16.25]);
    }));
    boxes(b, px, shut ? P.giSheetRust : P.neonRed, shut ? { glow: false } : {});
    boxes(b, [[-3.9, 3.9, 4.65, 4.72, 16.1, 16.2]], P.castIron);

    // ---- hoardings on the wings: colour only, no faces and no words
    for (const s of [-1, 1]) {
      const x = s * 8.6, y = 4.3, z = ZW + 0.12;
      boxes(b, [[x - 2.5, x + 2.5, y, y + 2.45, z, z + 0.1]], shut ? P.oakSilver : s > 0 ? (mid ? P.hoardingYellow : P.saffron) : mid ? P.tarpBlue : P.glazeTileGreen);
      if (shut) {
        flats(b, [[-1.2, 0.2, 1.7, 1.5], [1.1, 1.0, 1.4, 1.2]], mix(P.cream, P.concreteDark, 0.3), [x, y, z + 0.1], '+z', 0.02);
        continue;
      }
      const sun = arc(0, 0, 0.8, 0, Math.PI * 2, 12), p: number[] = [];
      for (let i = 0; i < 12; i++) p.push(0, 0, 0.02, sun[i][0], sun[i][1], 0.02, sun[i + 1][0], sun[i + 1][1], 0.02);
      mesh(b, p, s > 0 ? P.hoardingRed : P.hoardingYellow, [x - s * 1.0, y + 1.45, z + 0.1]);
      mesh(b, [-2.5, 0, 0.03, 2.5, 0, 0.03, 0.6, 1.3, 0.03], s > 0 ? P.norenIndigo : P.hoardingRed, [x, y, z + 0.1]);
      mesh(b, [-0.2, 0, 0.04, 2.5, 0, 0.04, 2.5, 1.7, 0.04], s > 0 ? P.distemperPink : P.white, [x, y, z + 0.1]);
      diamonds(b, [[1.3, 2.0, 0.5, 0.6]], P.white, [x, y, z + 0.1], '+z', 0.05);
    }

    // ---- the shops in the wings, two a side
    const goods = [P.marigold, P.sindoor, P.glazeTileGreen, P.white];
    [-10, -7.6, 7.6, 10].forEach((x, i) => {
      flats(b, [[0, 0.4, 2.0, 2.7]], shut && i !== 2 ? P.giSheetRust : SHADE, [x, 0, ZW], '+z', 0.03);
      flats(b, [[0, 3.1, 2.1, 0.36]], [P.hoardingRed, P.tarpBlue, P.islamicGreen, P.hoardingRed][i], [x, 0, ZW], '+z', 0.05);
      strokes(b, 2.0, 0.34, P.white, [x, 3.11, ZW], '+z', 'cs' + i, { off: 0.07 });
      if (shut && i !== 2) return;
      b.loose(() => boxes(b, [[x - 0.95, x + 0.95, 0.03, 0.8, ZW + 0.05, ZW + 0.75]], P.oak));
      for (const k of [-0.6, 0, 0.6]) heap(b, [x + k, 0.8, ZW + 0.4], 0.24, goods[(i + Math.round(k * 2 + 2)) % 4], 0.8);
      b.loose(() => flats(b, [[0, 1.7, 1.7, 0.3], [0, 2.3, 1.7, 0.3]], goods[i], [x, 0, ZW], '+z', 0.05));
      if (mid) { boxes(b, [[x - 0.6, x + 0.6, 2.98, 3.04, ZW + 0.1, ZW + 0.18]], TUBE, { glow: true }); b.light([x, 0, ZW + 1.4], 2.6, 0xdcecff); } else {
        b.loose(() => {
          b.box(0.12, 0.16, 0.12, P.windowLit, { at: [x, 2.7, ZW + 0.3], ...Q });
          b.light([x, 0, ZW + 1.3], 2.4, 0xffc878);
        });
      }
    });
    if (!shut) {
      awning(b, -11.1, -6.5, ZW + 0.9, 3.4, 15.0, 2.6, mid ? P.tarpBlue : P.white, { posts: 0.03, ...(mid ? {} : { stripe: P.sindoor }) });
      for (const x of [-3, 0, 3]) { b.box(0.3, 0.1, 0.3, P.windowLit, { at: [x, 4.05, 14.6], ...Q }); b.light([x, 0.05, 15], 3.6, 0xffd08a); }
      b.light([0, 0, 18], 5, 0xff6a50);
      // the queues, and what brought them
      for (let i = 0; i < 4; i++) person(b, [4.9, 0.05, 13.4 + i * 0.95], [P.sindoor, P.distemperPink, P.marigold, P.glazeTileGreen][i], { head: [P.sindoor, P.distemperPink, P.marigold, P.glazeTileGreen][i] });
      for (let i = 0; i < 4; i++) person(b, [6.5 + (i % 2) * 0.15, 0.05, 13.2 + i * 0.9], P.white, { head: [P.oakDark, P.white, P.oakDark, P.saffron][i], top: [P.white, P.distemperBlue, P.cream, P.white][i] });
      person(b, [-2.2, 0.05, 14.4], P.white, { head: P.oakDark, top: P.cream });
      // a snack seller
      b.loose(() => boxes(b, [[-5.6, -4.3, 0.6, 0.72, 17.4, 18.2], [-5.4, -5.3, 0, 0.6, 17.5, 17.6], [-4.6, -4.5, 0, 0.6, 18, 18.1]], P.oak));
      heap(b, [-5.2, 0.72, 17.8], 0.25, P.marigold); heap(b, [-4.7, 0.72, 17.8], 0.22, P.cream);
      person(b, [-3.8, 0, 17.8], P.cream, { head: P.white });
      if (mid) car(b, 'sixties', P.cream, [11.5, 0.03, 16.6], -Math.PI / 2);
      else { tonga(b, [-10.4, 0, 17.6], Math.PI / 2); car(b, 'thirties', P.black, [11.4, 0.03, 16.8], -Math.PI / 2); }
    } else {
      boxes(b, [[-14.6, -6.6, 0, 1.2, 19.4, 19.6], [6.6, 14.6, 0, 1.2, 19.4, 19.6]], P.cementPatch);
      b.lasting(() => b.blob(0.9, P.leafDark, { at: [-9, 0.5, 16.6], detail: 0, stretch: [1.4, 0.7, 1], ...Q }));
      b.light([7.6, 0, 13.6], 3, 0xdcecff);
      person(b, [7.2, 0, 13.6], P.distemperBlue, { sit: true, head: P.oakDark });
      // the phone mast on the wing
      const mx = -9.2, mz = 8, h = 13;
      const legs: Box6[] = [];
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.beam([mx + sx * 0.9, 8, mz + sz * 0.9], [mx + sx * 0.25, 8 + h, mz + sz * 0.25], 0.09, 0.09, P.steel, Q);
      for (let i = 0; i < 6; i++) {
        const y = 8 + i * 2.1, r = 0.9 - (0.65 * i * 2.1) / h, y2 = y + 2.1, r2 = r - (0.65 * 2.1) / h;
        for (const s of [-1, 1]) {
          b.beam([mx - r * s, y, mz + r * s], [mx + r2 * s, y2, mz + r2 * s], 0.05, 0.05, P.steel, Q);
          b.beam([mx + r * s, y, mz - r * s], [mx + r2 * s, y2, mz + r2 * s], 0.05, 0.05, P.steel, Q);
        }
      }
      for (const [dx, dz] of [[0.55, 0], [-0.35, 0.5], [-0.35, -0.5]]) legs.push([mx + dx - 0.12, mx + dx + 0.12, 18.6, 20.6, mz + dz - 0.12, mz + dz + 0.12]);
      boxes(b, legs, P.cladWhite);
      boxes(b, [[mx - 0.12, mx + 0.12, 21, 21.25, mz - 0.12, mz + 0.12]], P.neonRed);
      boxes(b, [[-7.4, -5.9 - 0.4, 8, 9.6, 6, 8]], P.cladWhite);
    }

    // ---- the cycle stand down the left side: a rail in the open, then a long tin shed
    if (!mid) {
      boxes(b, [[-14.6, -14.5, 0.8, 0.88, -6, 3.6], [-14.6, -14.5, 0, 0.8, -6, -5.9], [-14.6, -14.5, 0, 0.8, 3.5, 3.6]], P.oakSilver);
      for (let i = 0; i < 6; i++) bicycle(b, [-13.8, 0.03, -5 + i * 1.5], 0.1, i % 3 ? P.black : P.doorGreen);
    } else {
      mesh(b, [-14.9, 2.3, 4.6, -11.2, 2.9, 4.6, -11.2, 2.9, -18.5, -14.9, 2.3, 4.6, -11.2, 2.9, -18.5, -14.9, 2.3, -18.5], shut ? P.giSheetRust : P.giSheet);
      mesh(b, [-14.9, 2.28, -18.5, -11.2, 2.88, -18.5, -11.2, 2.88, 4.6, -14.9, 2.28, -18.5, -11.2, 2.88, 4.6, -14.9, 2.28, 4.6], P.giSheetRust);
      for (let z = -18.2; z < 5; z += 4.5) b.cyl(0.05, 2.35, P.oakSilver, { at: [-14.7, 0, z], segs: 4, ...Q });
      if (!shut) for (let i = 0; i < 17; i++) bicycle(b, [-13.6 + (i % 2) * 0.35, 0.03, 4 - i * 1.3], 0.1, [P.black, P.doorGreen, P.black, P.brickRed][i % 4]);
    }

    b.collider(HX * 2, 24, { at: [0, 0, -7] });
    b.collider(28, 7, { at: [0, 0, 8.6] });
    b.collider(3.6, 23, { at: [-13.1, 0, -7] });
  },
};
