import { P, cow, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, TUBE, acUnit, awning, bicycle, boxes, bx, corbels, diamonds, eave, flame, flats, floors, heap, leaves, mesh, oneOf, opening, person, pierced, stock, strokes, tank, trait, wire, type Box6, type Hole, type Trade } from './shared';

/*
 * One front 32 m long from party wall to party wall: a great archway into the court and four
 * shop-houses of one design, two or three arches each. The front wall is at z = 11.2, the platform and
 * the balcony come forward of it, the street begins at 14. Several of these stand in a row and some
 * are kept for good, so the front has the triangles and everything behind it is plain.
 */
const ZF = 11.2; // face of the stone front
const ZI = 4.6; // back of the front range
const FL = 0.55; // platform and shop floors
const H1 = 4.05; // balcony floor
const H2 = 7.7; // roof of two storeys
const H3 = 10.9; // roof of three
const BZ = ZF + 1.15; // outer face of the balcony
const GAP = 4.4; // the archway's bay
const HW = (32 - GAP) / 4; // one shop-house, 6.9 m

const TRADES: Trade[] = ['brass', 'sweets', 'beads', 'cloth', 'images', 'flowers', 'cloth', 'fruit', 'brass', 'sweets'];

interface House { x0: number; x1: number; mid: number; n: number; three: boolean }

export const carvedBazaar: BuildingDef = {
  id: 'carved-bazaar',
  name: 'Bazaar with a carved stone front',
  style: 'Mathura street architecture',
  date: 'c. 1815',
  summary:
    'The street front this town is known for. After 1804 came a long peace in which the town grew richer, and bankers and temples built shops to let in the buff sandstone of the Bharatpur quarries, which the local carvers cut like wood. ' +
    'F. S. Growse, magistrate here in the 1870s, gives the recipe: “a grand central archway and arcades on both sides let out as shops on the ground floor”, and above them “projecting balconies supported on quaint corbels”, pierced tracery, and broad eaves painted underneath. ' +
    'By his account the main streets were first opened out in 1843, to an average of 24 feet, and paved with stone flags from November 1857; barefoot pilgrims complained that the flags were cold in winter and hot long after sunset in summer. ' +
    'Behind the stone are plain brick rooms round a court.',
  materials: ['buff sandstone from Bharatpur', 'lakhauri brick and lime plaster', 'timber shutters', 'painted lime under the eaves', 'cotton awnings'],
  lookFor: [
    { label: 'Cusped arches', note: 'Each shop is one arch cut in scallops. In the seventeenth century the shape belonged above all to the emperor’s palaces.', at: [12.55, 3.2, ZF + 0.1] },
    { label: 'Balcony on corbels', note: 'Stone brackets carry the upper floor out over the platform, so that the house gains a gallery without using any of the street.', at: [-12.55, 3.6, 12.2] },
    { label: 'Pierced panels (jali)', note: 'Stone slabs cut through in small patterns let in air and let the household see out without being seen.', at: [-11.7, 4.5, BZ + 0.1] },
    { label: 'Painted eaves', note: 'The underside of the sloping eave, which people below look up at, is painted, here with bands of flowers.', at: [6, 7.4, 12.9] },
    { label: 'Central archway', note: 'The way through to the court, where goods are stored and where the owner, or a temple, lives behind the rents.', at: [0, 6.0, BZ + 0.35] },
  ],
  modelledOn: 'Generic, after Growse’s description of the main streets of Mathura in Mathura: A District Memoir (third edition 1883).',
  revisions: [
    { year: 1890, note: 'By about 1890 kerosene lanterns hung on brackets along the front, and sheets of corrugated iron had replaced some of the cloth awnings.' },
    { year: 1965, note: 'By 1965 many arches had been squared up for rolling steel shutters, with painted signboards over them, tube lights and a neon sign, and electric wires ran along the balcony.' },
    { year: 2000, note: 'By 2000 printed hoardings hid part of the first floor, with bundles of cables, air conditioners and black water tanks round what could still be seen of the carving.' },
  ],
  build(b) {
    const hero = b.variant === 0;
    const st = oneOf(b, 'stone', hero ? [P.buffSandstone] : [P.buffSandstone, tint(P.buffSandstone, 0.04), mix(P.buffSandstone, P.sikriRed, 0.2), mix(P.buffSandstone, P.dholpurBeige, 0.6), mix(P.buffSandstone, P.sikriRed, 0.5)]);
    const lite = tint(st, 0.05), dark = tint(st, -0.07), hole = mix(st, SHADE, 0.82);
    const wall = oneOf(b, 'lime', [P.limewashOld, P.limewash, mix(P.limewash, P.ochreWash, 0.35), mix(P.limewashOld, P.pinkWash, 0.5)]);
    const wood = oneOf(b, 'wood', [P.doorGreen, P.oakDark, P.doorBlue, P.lacquerBrown]);
    const paint = oneOf(b, 'paint', [mix(P.distemperBlue, P.glazeBlue, 0.3), P.limewash, P.distemperGreen, P.distemperPink]);
    const cloth = [P.white, P.cream, P.sindoor, P.marigold, P.distemperBlue, P.saffron];
    const c0 = hero ? 0 : Math.floor(trait(b, 'cloth') * 6);
    const k0 = hero ? 0 : Math.floor(trait(b, 'trades') * 10);
    const old = !b.since(1890);

    // ---- where things are: the archway in the middle, houses of two or three arches either side
    const pos = 2;
    const gx = -16 + pos * HW + GAP / 2, g0 = gx - GAP / 2, g1 = gx + GAP / 2;
    const tall = hero ? [true, false, false, true] : [0, 1, 2, 3].map((i) => trait(b, 'tall' + i) < 0.5);
    if (!hero && tall.every((t) => t === tall[0])) tall[Math.floor(trait(b, 'odd') * 4) % 4] = !tall[0];
    const houses: House[] = [];
    let x = -16;
    for (let i = 0; i < 5; i++) {
      if (i === pos) { x += GAP; continue; }
      const j = houses.length;
      houses.push({ x0: x, x1: x + HW, mid: x + HW / 2, n: hero ? [2, 3, 2, 3][j] : j === 3 || trait(b, 'n' + j) < 0.5 ? 3 : 2, three: tall[j] });
      x += HW;
    }
    // the runs of front either side of the archway
    const runs = [[-16, g0], [g1, 16]].filter(([a, c]) => c - a > 1);
    const shops: { x: number; w: number; bw: number; house: number }[] = [];
    houses.forEach((h, j) => { for (let i = 0; i < h.n; i++) { const bw = HW / h.n; shops.push({ x: h.x0 + (i + 0.5) * bw, w: Math.min(2.35, bw - 0.62), bw, house: j }); } });

    // ---- the front range: open shops on a platform, a plain block over them, blank party walls
    for (const [a, c] of runs) {
      bx(b, a, c, 0, H2, ZI, ZF - 3.2, wall, {});
      bx(b, a, c, 0, FL, ZF - 3.2, ZF, dark);
      bx(b, a, c, H1 - 0.45, H2, ZF - 3.2, ZF - 0.35, wall, {});
      flats(b, [[0, FL, c - a, H1 - FL - 0.45]], SHADE, [(a + c) / 2, 0, ZF - 3.2], '+z', 0.02);
      const sh = shops.filter((s) => s.x > a && s.x < c);
      const lines = [a, ...sh.map((s) => s.x + s.bw / 2)];
      boxes(b, lines.map((l): Box6 => [Math.max(a, l - 0.14), Math.min(c, l + 0.14), FL, H1 - 0.45, ZF - 3.2, ZF - 0.35]), wall);
      pierced(b, a, c, H1 - FL, 0.35, st, sh.map((s): Hole => ({ x: s.x, w: s.w, h: 2.75, head: 'cusped' })), [0, FL, ZF], '+z', { skin: true });
      // the platform in front, with its moulded edge, and pilasters between the arches
      bx(b, a, c, 0, FL - 0.1, ZF, ZF + 1.35, dark);
      bx(b, a, c, FL - 0.1, FL, ZF, ZF + 1.42, lite);
      boxes(b, lines.map((l): Box6 => [Math.max(a, l - 0.13), Math.min(c, l + 0.13), FL, H1 - 0.55, ZF, ZF + 0.12]), lite);
      // rosettes in the shoulders of the arches
      diamonds(b, sh.flatMap((s): [number, number, number, number][] => [[s.x - s.w * 0.44, FL + 2.72, 0.24, 0.24], [s.x + s.w * 0.44, FL + 2.72, 0.24, 0.24]]), hole, [0, 0, ZF]);
      // the upper storey's own front, set back behind the gallery
      bx(b, a, c, H1, H2, ZF - 0.35, ZF - 0.02, st);
      const steps = sh.filter((_, i) => i % 3 === 1);
      boxes(b, steps.map((s): Box6 => [s.x - 0.55, s.x + 0.55, 0, 0.28, ZF + 1.42, ZF + 1.8]), dark);
    }

    // ---- the gallery: corbels, floor, pierced panels, a cusped arcade, the painted eave
    const jali = oneOf(b, 'jali', [0, 1, 2]);
    houses.forEach((h, j) => {
      const n = h.n === 2 ? 3 : 4, w = HW / n;
      const xs = Array.from({ length: n * 2 + 1 }, (_, i) => h.x0 + 0.12 + (i * (HW - 0.24)) / (n * 2));
      corbels(b, xs.filter((_, i) => h.n === 3 ? i % 2 === 0 : i !== 1 && i !== 5), H1 - 0.12, ZF, 1.02, 0.72, lite, 0.2);
      bx(b, h.x0, h.x1, H1 - 0.12, H1 + 0.02, ZF, BZ + 0.05, lite);
      const holes: Hole[] = Array.from({ length: n }, (_, i) => ({ x: h.x0 + (i + 0.5) * w, w: w - 0.36, h: 1.95, head: 'cusped', sill: 0.95 }));
      pierced(b, h.x0, h.x1, 3.2, 0.16, st, holes, [0, H1 + 0.02, BZ], '+z', { skin: true });
      for (const [xx, f] of [[h.x0, '-x'], [h.x1, '+x']] as const) if (Math.abs(xx) < 15.9) {
        // returns, seen where a gallery ends at the archway
        flats(b, [[0, 0, BZ - ZF, 0.9], [0, 2.7, BZ - ZF, 0.5]], st, [xx + (f === '+x' ? -0.01 : 0.01), H1 + 0.02, (BZ + ZF) / 2], f, 0);
      }
      flats(b, [[0, 0.88, HW, 0.1], [0, 3.02, HW, 0.12]], lite, [h.mid, H1 + 0.02, BZ], '+z', 0.04);
      // the pierced panels: three patterns, one to a plot
      const cells: [number, number, number, number][] = [];
      const cols = jali === 2 ? 5 : b.variant ? 3 : 4, rows = jali === 1 || b.variant ? 2 : 3;
      for (let i = 0; i < n; i++) for (let u = 0; u < cols; u++) for (let v = 0; v < rows; v++) {
        const cw = (w - 0.4) / cols, ch = 0.66 / rows, odd = jali === 2 && v % 2 ? 0.5 : 0;
        if (odd && u === cols - 1) continue;
        cells.push([-HW / 2 + (i + 0.5) * w + (u + odd - (cols - 1) / 2) * cw, 0.13 + (v + 0.5) * ch, cw * 0.74, ch * 0.84]);
      }
      diamonds(b, cells, hole, [h.mid, H1 + 0.02, BZ], '+z', 0.015);
      // behind the arches: doors, some with screens in the arch itself
      const drs: [number, number, number, number][] = [], win: [number, number, number, number][] = [], scr: number[] = [];
      for (let i = 0; i < n; i++) {
        const u = -HW / 2 + (i + 0.5) * w;
        ((i + j) % 2 ? drs : win).push([u, 0.03, w - 0.75, 2.2]);
        if ((i + j * 2 + jali) % 3 === 0) scr.push(h.mid + u);
      }
      flats(b, drs, wood, [h.mid, H1 + 0.02, ZF - 0.02], '+z', 0.02);
      flats(b, win, P.windowDark, [h.mid, H1 + 0.02, ZF - 0.02], '+z', 0.02);
      for (const u of scr) {
        opening(b, w - 0.36, 1.95, 'cusped', lite, [u, H1 + 0.97, BZ - 0.12], '+z', 0);
        const d: [number, number, number, number][] = [];
        for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) d.push([(p - 1) * (w - 0.36) * 0.28, 0.27 + q * 0.43, (w - 0.36) * 0.23, 0.35]);
        diamonds(b, d, hole, [u, H1 + 0.97, BZ - 0.12], '+z', 0.012);
      }
    });
    const flowers = (xa: number, xc: number, y: number, z: number) => {
      const m = Math.round((xc - xa) / 0.5), r: [number, number, number, number][][] = [[], []];
      for (let i = 0; i < m; i++) r[i % 2].push([xa + ((i + 0.5) * (xc - xa)) / m, y, 0.3, 0.22]);
      diamonds(b, r[0], P.sindoor, [0, 0, z]);
      diamonds(b, r[1], P.glazeTileGreen, [0, 0, z]);
    };
    for (const [a, c] of runs) {
      bx(b, a, c, H2 - 0.45, H2, ZF - 0.02, BZ, lite); // the slab over the gallery
      flats(b, [[0, 0, c - a, 0.36]], paint, [(a + c) / 2, H2 - 0.42, BZ], '+z', 0.02);
      flowers(a, c, H2 - 0.24, BZ + 0.01);
      eave(b, a, c, H2 + 0.02, BZ, 1.0, st, { drop: 0.36, under: paint, brackets: Math.round((c - a) / 2.3) });
    }

    // ---- above: a third storey on some houses, a pierced parapet on the rest
    houses.forEach((h, j) => {
      const top = h.three ? H3 : H2;
      const fz = h.three ? ZF : BZ;
      if (h.three) {
        bx(b, h.x0, h.x1, H2 + 0.03, H3, ZI + 1.6, ZF, wall, {});
        flats(b, [[0, 0.03, HW, H3 - H2 - 0.03]], st, [h.mid, H2, ZF], '+z', 0.03);
        floors(b, [[h.x0, h.x1, ZF, BZ]], H2 + 0.05, dark);
        for (const u of [-HW / 3, 0, HW / 3]) {
          opening(b, 1.15, 2.0, 'cusped', u ? wood : P.windowDark, [h.mid + u, H2 + 0.35, ZF], '+z', 0.05);
          flats(b, [[-0.75, 0, 0.14, 2.45], [0.75, 0, 0.14, 2.45]], lite, [h.mid + u, H2 + 0.3, ZF], '+z', 0.06);
          flats(b, [[0, 0.35, 0.8, 1.0]], P.windowDark, [h.mid + u, H2, ZI + 1.6], '-z', 0.03);
        }
        // a low railing on the roof of the gallery
        bx(b, h.x0, h.x1, H2 + 0.05, H2 + 0.7, BZ - 0.12, BZ, st);
        diamonds(b, Array.from({ length: 14 }, (_, i): [number, number, number, number] => [-HW / 2 + ((i + 0.5) * HW) / 14, 0.37, 0.34, 0.42]), hole, [h.mid, H2 + 0.02, BZ], '+z', 0.012);
        eave(b, h.x0, h.x1, H3 + 0.03, ZF, 0.85, st, { brackets: 5 });
        for (const f of [ZI + 1.6]) bx(b, h.x0, h.x1, H3, H3 + 0.8, f, f + 0.2, wall);
        bx(b, h.x0, h.x0 + 0.2, H3, H3 + 0.8, ZI + 1.8, ZF - 0.2, wall);
        bx(b, h.x1 - 0.2, h.x1, H3, H3 + 0.8, ZI + 1.8, ZF - 0.2, wall);
        floors(b, [[h.x0, h.x1, ZI + 1.6, ZF]], H3 + 0.02, tint(P.limewashOld, -0.07));
        bx(b, h.x0, h.x1, H2, H2 + 0.7, ZI, ZI + 0.2, wall);
      } else {
        bx(b, h.x0, h.x0 + 0.2, H2, H2 + 0.8, ZI + 0.2, BZ - 0.2, wall);
        bx(b, h.x1 - 0.2, h.x1, H2, H2 + 0.8, ZI + 0.2, BZ - 0.2, wall);
        bx(b, h.x0, h.x1, H2, H2 + 0.8, ZI, ZI + 0.2, wall);
        floors(b, [[h.x0, h.x1, ZI, BZ]], H2 + 0.03, tint(P.limewashOld, -0.07 + (j % 2) * 0.02));
      }
      // the parapet: sunk arches with a coping
      bx(b, h.x0, h.x1, top, top + 0.85, fz - 0.2, fz, st);
      bx(b, h.x0, h.x1, top + 0.85, top + 0.95, fz - 0.26, fz + 0.06, lite);
      for (let i = 0; i < 6; i++) opening(b, 0.8, 0.56, 'four', hole, [h.x0 + ((i + 0.5) * HW) / 6, top + 0.16, fz], '+z', 0.015);
    });

    // ---- the archway: a tall frame of stone standing forward, doors folded back in the passage
    const GH = 8.9, GZ = BZ + 0.25;
    pierced(b, g0, g1, GH, 1.5, st, [{ x: gx, w: 2.9, h: 5.9, head: 'cusped' }], [0, 0, GZ], '+z');
    for (const [za, zc] of [[ZI, GZ - 1.5]]) {
      bx(b, g0, gx - 1.6, 0, GH, za, zc, wall, {});
      bx(b, gx + 1.6, g1, 0, GH, za, zc, wall, {});
      bx(b, gx - 1.6, gx + 1.6, 6.0, GH, za, zc, wall, {});
    }
    floors(b, [[gx - 1.6, gx + 1.6, ZI, GZ + 0.6]], 0.05, dark);
    flats(b, [[-1.95, 0.5, 0.18, 6.6], [1.95, 0.5, 0.18, 6.6], [0, 7.0, 4.1, 0.18]], lite, [gx, 0, GZ], '+z', 0.05);
    diamonds(b, [[-1.35, 6.3, 0.6, 0.6], [1.35, 6.3, 0.6, 0.6], [0, 6.6, 0.5, 0.3]], dark, [gx, 0, GZ], '+z', 0.03);
    flats(b, [[0, 7.3, 4.0, 0.7]], paint, [gx, 0, GZ], '+z', 0.03);
    flowers(g0 + 0.2, g1 - 0.2, 7.65, GZ + 0.01);
    for (const s of [-1, 1] as const) {
      leaves(b, 1.4, 3.6, wood, [gx + s * 1.6, 0.05, GZ - 2.6], s > 0 ? '-x' : '+x', 0.05);
      opening(b, 0.55, 1.4, 'cusped', hole, [gx + s * 1.78 , 2.0, GZ], '+z', 0.055);
    }
    eave(b, g0 - 0.15, g1 + 0.15, GH + 0.03, GZ, 0.75, st, { brackets: 5, drop: 0.26 });
    bx(b, g0, g1, GH, GH + 0.85, GZ - 0.25, GZ, st);
    bx(b, g0, g1, GH, GH + 0.85, ZI, ZI + 0.2, wall);
    floors(b, [[g0, g1, ZI, GZ]], GH + 0.02, tint(P.limewashOld, -0.05));
    // a kiosk with a curved roof over it
    for (const u of [-0.75, 0.75]) boxes(b, [-0.75, 0.75].map((v): Box6 => [gx + u - 0.1, gx + u + 0.1, GH, GH + 2.0, GZ - 1.4 + v - 0.1, GZ - 1.4 + v + 0.1]), lite);
    const bow = [[-1.35, -0.32], [-0.7, 0.12], [0, 0.27], [0.7, 0.12], [1.35, -0.32]];
    b.extrude([...bow.map(([u, v]): [number, number] => [u, v]), ...bow.slice().reverse().map(([u, v]): [number, number] => [u, v + 0.14])], 2.7, st, { at: [gx, GH + 2.0, GZ - 1.4], ...Q });
    b.extrude([[-0.8, 0.2], [0.8, 0.2], [0.55, 0.62], [0, 0.85], [-0.55, 0.62]], 1.7, lite, { at: [gx, GH + 2.0, GZ - 1.4], ...Q });
    for (const v of [-0.5, 0, 0.5]) b.cone(0.08, 0.4, P.gold, { at: [gx, GH + 2.84, GZ - 1.4 + v], segs: 4, ...Q });

    // ---- behind: the court, its side ranges, the back range on the lane. All plain
    const back = trait(b, 'back') < 0.5;
    const yb = back ? H2 : H1;
    bx(b, -16, 16, 0, yb, -14, -7.6, tint(wall, -0.02), {});
    const rng: [number, number, number][] = [[-16, -10.4, H1], [10.4, 16, back ? H1 : H2]];
    for (const [a, c, y] of rng) {
      bx(b, a, c, 0, y, -7.6, ZI, wall, {});
      floors(b, [[a, c, -7.6, ZI]], y + 0.02, tint(P.limewashOld, -0.05));
      const o = a < 0 ? a : c - 0.2;
      bx(b, o, o + 0.2, y, y + 0.8, -7.6, ZI, wall);
      const i = a < 0 ? c : a, f = a < 0 ? '+x' : '-x';
      for (const z of [-5.6, -1.5, 2.6]) opening(b, 1.7, 2.7, 'four', SHADE, [i, 0.1, z], f, 0.03);
      if (y > H1) flats(b, [-4.1, 0, 4.1].map((u): [number, number, number, number] => [u, 5.0, 1.0, 1.5]), wood, [i, 0, -1.5], f, 0.03);
    }
    floors(b, [[-16, 16, -14, -7.6]], yb + 0.02, tint(P.limewashOld, -0.06));
    boxes(b, [[-16, 16, yb, yb + 0.8, -14, -13.8], [-16, -15.8, yb, yb + 0.8, -13.8, -7.6], [15.8, 16, yb, yb + 0.8, -13.8, -7.6]], wall);
    floors(b, [[-10.4, 10.4, -7.6, ZI]], 0.04, mix(dark, P.sand, 0.3));
    for (const u of [-7.8, -3.9, 0, 3.9, 7.8]) {
      opening(b, 1.7, 2.7, 'four', SHADE, [u, 0.1, -7.6], '+z', 0.03);
      if (Math.abs(u - gx) > 2.6) opening(b, 1.5, 2.5, 'four', wood, [u, 0.1, ZI], '-z', 0.03);
      if (back) flats(b, [[0, 5.0, 1.0, 1.5]], u ? wood : P.windowDark, [u, 0, -7.6], '+z', 0.03);
    }
    flats(b, houses.flatMap((h): [number, number, number, number][] => [[-h.mid - 1.4, 5.0, 0.9, 1.4], [-h.mid + 1.4, 5.0, 0.9, 1.4]]).filter(([u]) => Math.abs(u) < 10), P.windowDark, [0, 0, ZI], '-z', 0.03);
    flats(b, [-12, -6, 6, 12].map((u): [number, number, number, number] => [u, 2.6, 0.7, 0.5]), P.windowDark, [0, 0, -14], '-z', 0.03);
    for (const u of [-9, 0, 9]) leaves(b, 1.1, 2.0, wood, [u, 0.05, -14], '-z', 0.03);
    if (back) flats(b, [-11, -5.5, 0, 5.5, 11].map((u): [number, number, number, number] => [u, 5.0, 0.8, 1.2]), P.windowDark, [0, 0, -14], '-z', 0.03);
    b.cyl(0.16, 1.9, P.bark, { at: [3.6, 0, -2.4], segs: 5 });
    b.blob(1.5, P.leafDark, { at: [3.6, 2.9, -2.4], detail: 1, stretch: [1, 0.85, 1] });
    boxes(b, [[-7.6, -6.4, 0.04, 0.9, -3.4, -2.2], [-6.3, -5.4, 0.04, 0.7, -3.3, -2.5]], P.jurakuWall);

    // ---- the shops: one shut with boards, the others open to the street
    const shut = Math.floor(trait(b, 'shut') * shops.length);
    const steel = (i: number) => i !== shut && (i * 7 + k0) % 5 === 1;
    shops.forEach((s, i) => {
      if (i === shut) return leaves(b, s.w, 2.4, wood, [s.x, FL, ZF - 0.36], '+z', 0.03);
      if (b.since(1965) && steel(i)) return;
      const t = TRADES[(i + k0) % 10];
      stock(b, t, s.x, s.w * 0.98, FL + 0.01, ZF - 3.16, ZF - 0.3, 'g' + i);
      if (i % 2 === 0) {
        // some goods brought out on the platform
        const c = [P.marigold, P.sindoor, P.glazeTileGreen, P.white, P.saffron, P.glazeBlue], k = i + k0;
        boxes(b, [[s.x - s.w * 0.45, s.x + s.w * 0.45, FL, FL + 0.38, ZF + 0.35, ZF + 1.05]], P.oak);
        for (const u of [0, 1, 2]) heap(b, [s.x + (u - 1) * s.w * 0.29, FL + 0.38, ZF + 0.7], 0.27, c[(k + u * 2) % 6], 0.7);
      }
      if (i % 3 === 0) person(b, [s.x + s.w * 0.3, FL, ZF - 1.0], [P.white, P.cream, P.saffron][(i + k0) % 3], { sit: true, head: [P.sindoor, P.white, P.norenIndigo][i % 3] });
    });
    // saris hung out from the gallery over a cloth shop
    const sari = shops.findIndex((_, i) => TRADES[(i + k0) % 10] === 'cloth' && i !== shut && !steel(i));
    if (sari >= 0) [P.sindoor, P.marigold, P.glazeBlue, P.distemperPink].forEach((c, i) => flats(b, [[(i - 1.5) * 0.5, 2.0 - (i % 2) * 0.25, 0.42, 1.35 + (i % 2) * 0.25]], c, [shops[sari].x, FL, ZF + 0.5], '+z', 0));

    // ---- in the street: a bull, buyers, a pilgrim or two
    const sx = hero ? -11.6 : -12 + trait(b, 'bull') * 6;
    cow(b, [sx, 0, 13.5], Math.PI / 2, { color: 0xd9d2c4, lying: !hero && trait(b, 'lie') < 0.5 });
    person(b, [gx + 1.0, 0, 13.6], P.saffron, { head: P.saffron });
    person(b, [gx - 0.2, 0.05, 11.6], P.white, { head: P.white });
    person(b, [7.0, 0, 13.4], P.sindoor, { head: P.sindoor });
    person(b, [7.8, 0, 13.6], P.white, { head: P.marigold, top: P.cream });

    // ---------------------------------------------------------------- what changes with the years
    const sheet = (i: number) => i !== shut && (i + c0) % 3 === 0;
    const cloths = (i: number) => i !== shut && (i + c0) % 3 === 1;
    shops.forEach((s, i) => {
      if (cloths(i)) awning(b, s.x - s.bw * 0.46, s.x + s.bw * 0.46, ZF + 0.14, 3.3, 13.8, 2.55, cloth[(i + c0) % 6], { posts: 0, sag: 0.1, ...(i % 2 ? { stripe: P.norenIndigo } : {}) });
      if (!sheet(i)) return;
      if (old) awning(b, s.x - s.bw * 0.46, s.x + s.bw * 0.46, ZF + 0.14, 3.35, 13.8, 2.6, cloth[(i + c0 + 2) % 6], { posts: 0, sag: 0.1 });
      else {
        // corrugated iron on two poles
        const p: number[][] = [[], []], n = 8;
        for (let u = 0; u < n; u++) {
          const a = s.x - s.bw * 0.46 + (u * s.bw * 0.92) / n, c = a + (s.bw * 0.92) / n;
          p[u % 2].push(a, 3.35, ZF + 0.14, a, 2.7, 13.75, c, 2.7, 13.75, a, 3.35, ZF + 0.14, c, 2.7, 13.75, c, 3.35, ZF + 0.14);
        }
        mesh(b, p[0], P.giSheet);
        mesh(b, p[1], b.since(1965) ? P.giSheetRust : tint(P.giSheet, -0.08));
        boxes(b, [[s.x - s.bw * 0.44, s.x - s.bw * 0.44 + 0.07, 0, 2.72, 13.6, 13.67], [s.x + s.bw * 0.44 - 0.07, s.x + s.bw * 0.44, 0, 2.72, 13.6, 13.67]], P.oakSilver);
      }
    });

    // light: oil in the shops, then kerosene lanterns, then tubes and bulbs
    if (old) shops.forEach((s, i) => { if (i % 2 === 0 && i !== shut) flame(b, [s.x - s.w * 0.32, 2.35, ZF + 0.12], 3.2, FL + 0.01); });
    else if (!b.since(1965)) {
      shops.forEach((s, i) => {
        if (i % 2 || i === shut) return;
        const u = s.x - s.bw / 2 + (Math.abs(s.x - s.bw / 2) > 15.8 ? 0.2 : 0);
        boxes(b, [[u - 0.03, u + 0.03, 3.0, 3.06, ZF + 0.1, ZF + 0.75]], P.castIron);
        b.box(0.2, 0.3, 0.2, P.windowLit, { at: [u, 2.62, ZF + 0.66], ...Q });
        b.cone(0.2, 0.14, P.castIron, { at: [u, 2.92, ZF + 0.66], segs: 4, ...Q });
        b.light([u, 0, ZF + 1.9], 4.2, 0xffb060);
      });
    }
    if (b.since(1965)) modern(b, shops.map((s) => ({ ...s })), steel, shut, houses, gx, k0, H1, BZ);

    // ---- walkers
    for (const [a, c] of runs) b.collider(c - a, ZF - ZI, { at: [(a + c) / 2, 0, (ZF + ZI) / 2] });
    for (const s of [-1, 1]) b.collider(0.7, GZ - ZI, { at: [gx + s * 1.85, 0, (GZ + ZI) / 2] });
    b.collider(32, 6.4, { at: [0, 0, -10.8] });
    for (const s of [-1, 1]) b.collider(5.6, 12.2, { at: [s * 13.2, 0, -1.5] });
    for (const [a, c] of runs) b.deck(c - a, 1.42, FL, { at: [(a + c) / 2, 0, ZF + 0.71] });
  },
};

/** Everything of 1965 and 2000: steel shutters and signboards, tubes, a neon sign, wires; then hoardings, cables, coolers and tanks. */
function modern(b: Builder, shops: { x: number; w: number; bw: number }[], steel: (i: number) => boolean, shut: number, houses: House[], gx: number, k0: number, y1: number, bz: number): void {
  const paint = [P.hoardingRed, P.tarpBlue, P.islamicGreen, P.hoardingYellow, P.white];
  const late = b.since(2000);
  shops.forEach((s, i) => {
    if (i === shut) return;
    if (steel(i)) {
      // the arch squared up in cement and shut with steel
      const w = s.bw - 0.34;
      bx(b, s.x - w / 2, s.x + w / 2, FL, FL + 2.95, ZF - 0.02, ZF + 0.14, P.cementPatch);
      const c = oneOf(b, 'sh' + i, [P.steel, P.tarpBlue, P.doorGreen, P.giSheet]);
      flats(b, [[0, 0.03, w - 0.3, 2.5]], tint(c, -0.09), [s.x, FL, ZF + 0.14], '+z', 0.015);
      flats(b, Array.from({ length: 10 }, (_, k): [number, number, number, number] => [0, 0.06 + k * 0.25, w - 0.32, 0.18]), c, [s.x, FL, ZF + 0.14], '+z', 0.03);
    }
    const c = paint[(i * 2 + k0) % 5];
    const y = 3.42;
    boxes(b, [[s.x - s.bw * 0.44, s.x + s.bw * 0.44, y, y + 0.62, ZF + 1.2, ZF + 1.3]], c);
    strokes(b, s.bw * 0.84, 0.56, c === P.white || c === P.hoardingYellow ? P.hoardingRed : P.white, [s.x, y + 0.02, ZF + 1.3], '+z', 'sg' + i);
    // a tube under every other board, a bare bulb in the shops between
    if (i % 2 === 0 || late) {
      boxes(b, [[s.x - 0.6, s.x + 0.6, y - 0.12, y - 0.05, ZF + 1.2, ZF + 1.27]], TUBE, { glow: true });
      // the pools overlap, so one lamp in two throws light on the street
      if (i % 2 === 0) b.light([s.x, 0, ZF + 2.1], 3.8, 0xdcecff);
    } else {
      b.box(0.1, 0.14, 0.1, P.windowLit, { at: [s.x, 2.75, ZF + 0.5], ...Q });
      b.light([s.x, FL, ZF + 0.8], 2.2, 0xffc878);
    }
  });
  // a neon sign standing out from the front beside the archway
  const nx = gx + 2.0, nz = bz + 0.3;
  boxes(b, [[nx - 0.07, nx + 0.07, 4.3, 6.9, nz, nz + 0.75]], P.black);
  for (const s of [-1, 1] as const) {
    const f = s > 0 ? '+x' : '-x';
    flats(b, [[0, 0.1, 0.66, 0.05], [0, 2.45, 0.66, 0.05], [-0.31, 0.1, 0.05, 2.4], [0.31, 0.1, 0.05, 2.4]], P.neonRed, [nx + s * 0.07, 4.3, nz + 0.375], f, 0.02);
    flats(b, [[0, 0.45, 0.35, 0.07], [-0.12, 0.5, 0.07, 0.45], [0, 1.15, 0.35, 0.07], [0.12, 1.2, 0.07, 0.4], [0, 1.85, 0.35, 0.07]], P.neonBlue, [nx + s * 0.07, 4.3, nz + 0.375], f, 0.02);
  }
  // the wires of 1965: two, on insulators along the gallery
  for (const k of [0, 1]) for (let u = -16; u < 16; u += 8) wire(b, [u, 6.95 - k * 0.25, bz + 0.3], [u + 8, 6.95 - k * 0.25, bz + 0.3], 0.18, 0.03);
  bicycle(b, [gx - 3.2, 0, 13.35], 0.06);
  if (!late) return;

  // 2000: printed hoardings on frames before the gallery, colour shapes and strokes only
  const n = b.variant === 0 ? [1, 3] : [Math.floor(trait(b, 'hd') * 4), (Math.floor(trait(b, 'hd') * 4) + 2) % 4];
  n.forEach((j, i) => {
    const h = houses[j], w = i ? 4.4 : 5.8, c = paint[(i + k0 + 1) % 4], y = y1 + 0.35, H = i ? 2.1 : 2.6, z = bz + 0.36;
    boxes(b, [[h.mid - w / 2, h.mid + w / 2, y, y + H, z, z + 0.08]], c);
    diamonds(b, [[-w * 0.3, H * 0.52, w * 0.3, H * 0.86]], P.hoardingYellow, [h.mid, y, z + 0.08], '+z', 0.012);
    diamonds(b, [[-w * 0.3, H * 0.52, w * 0.17, H * 0.5]], P.white, [h.mid, y, z + 0.08], '+z', 0.02);
    strokes(b, w * 0.56, H * 0.4, P.white, [h.mid + w * 0.16, y + H * 0.48, z + 0.08], '+z', 'h' + i, { off: 0.012 });
    strokes(b, w * 0.5, H * 0.24, P.black, [h.mid + w * 0.16, y + H * 0.14, z + 0.08], '+z', 'i' + i, { off: 0.012 });
  });
  // cables looped in bundles from house to house
  for (let k = 0; k < (b.variant ? 3 : 6); k++) {
    let u = -16;
    for (let q = 0; u < 15.9; q++) {
      const v = Math.min(16, u + 4 + ((k * 3 + q * 5) % 4) * 1.6);
      wire(b, [u, 3.95 + ((k + q) % 3) * 0.12, bz + 0.18 + (k % 3) * 0.05], [v, 3.95 + ((k + q + 1) % 3) * 0.12, bz + 0.18 + (k % 3) * 0.05], 0.16 + ((k * 2 + q) % 4) * 0.13, 0.04);
      u = v;
    }
  }
  boxes(b, [[gx - 2.1, gx - 1.65, 1.9, 2.7, bz + 0.25, bz + 0.45]], P.concreteDark);
  acUnit(b, [houses[1].mid + 1.6, 5.4, bz], '+z');
  acUnit(b, [houses[3].mid - 1.4, 6.0, bz], '+z');
  houses.forEach((h, j) => {
    const y = h.three ? H3 : H2;
    if (j % 2 === 0 || h.three) tank(b, [h.mid + (j % 2 ? 1.5 : -1.5), y + 0.03, 8.4]);
  });
  // a room of bare brick added on one roof
  const add = houses.find((h) => !h.three);
  if (add) {
    bx(b, add.x0 + 0.6, add.x1 - 0.6, H2 + 0.03, H2 + 2.8, 5.2, 9.4, P.rajBrick);
    bx(b, add.x0 + 0.4, add.x1 - 0.4, H2 + 2.8, H2 + 2.95, 5.0, 9.9, P.rccGrey);
    flats(b, [[-1.5, 0.95, 1.0, 1.1], [1.5, 0.95, 1.0, 1.1]], P.windowDark, [add.mid, H2, 9.4], '+z', 0.03);
    flats(b, [[0, 0.05, 0.9, 2.0]], P.doorBlue, [add.mid, H2, 9.4], '+z', 0.03);
  }
}
