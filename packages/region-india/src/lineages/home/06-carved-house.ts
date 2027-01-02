import { P, cow, mix, tint, type BuildingDef } from '@ah/kit';
import { A, F, H1, H2, Q, SHADE, band, framed, bicycle, bx, corbels, diamonds, doorcase, eave, flats, floors, leaves, nicheLamp, oneOf, opening, parapet, patches, shell, shellOf, tank, trait, washing, wire } from './shared';

/** c. 1820: the same brick house given a front of carved stone, or a new one built the same way. */
export const carvedHouse: BuildingDef = {
  id: 'carved-house',
  name: 'House with a carved stone front',
  style: 'Mathura street architecture',
  date: 'c. 1820',
  summary:
    'The front the town became known for. After 1803 the roads were safer, pilgrims came in greater numbers and money went into houses, and the town’s stone carvers faced plain brick with buff sandstone: a cusped door, a balcony the whole width of the house on deep corbels, pierced screens, a broad eave painted with flowers beneath. ' +
    'Behind the stone nothing has changed, and the same small court lies at the end of the same dark passage. ' +
    'F. S. Growse, the British magistrate who wrote the town’s history in the 1870s, said that of the fine buildings on the main streets all but two had gone up in the seventy years of British rule. This is a modest one, a single slice of what a banker’s mansion does at three times the width.',
  materials: ['buff sandstone', 'lakhauri brick and lime behind', 'lime plaster', 'timber doors', 'painted lime under the eave'],
  lookFor: [
    { label: 'Cusped arch', note: 'An arch cut in scallops. The palaces of Shah Jahan made it the fashion, and by now it belongs to every merchant’s door.', at: [-0.8, 2.75, 7.85] },
    { label: 'Balcony on corbels', note: 'Stone brackets, each block reaching beyond the one below, carry a gallery over the lane without using up any ground.', at: [-2.1, 2.95, 8.5] },
    { label: 'Pierced panels (jali)', note: 'Slabs cut through in patterns give shade, air and privacy. Growse admired their “infinite variety”.', at: [1.4, 3.95, 8.65] },
    { label: 'Painted eave', note: 'Slabs of stone keep sun and rain off the front. The underside, which people in the lane look up at, is painted with bright flowers.', at: [0, 5.75, 8.5] },
    { label: 'Plain brick behind', note: 'The carving is a skin on the lane front only. The sides and back are the same plastered brick as before.', at: [3.4, 4.6, 4.5] },
  ],
  modelledOn: 'Generic, after Growse’s description of the street fronts of Mathura in Mathura: A District Memoir (third edition 1883).',
  revisions: [
    { year: 1910, note: 'About 1910 a balcony of cast iron, bought ready made, was set above the stone one, and coloured glass was put in over the door.' },
    { year: 1965, note: 'By 1965 part of the ground floor had been let as a shop with a rolling steel shutter, and broken stone was made good with patches of grey cement.' },
    { year: 2005, note: 'By 2005 an extra floor of concrete and bare brick stood on the roof with a black plastic water tank, and the cables of the whole lane were looped across the carving.' },
  ],
  build(b) {
    const m = shellOf(b);
    const { x0, x1, w, dx, s, wall } = m;
    shell(b, m);
    const px = (x0 + x1) / 2;
    const three = trait(b, 'storeys') < 0.45;
    const st = oneOf(b, 'buff', [P.buffSandstone, tint(P.buffSandstone, 0.04), mix(P.buffSandstone, P.sikriRed, 0.18), mix(P.buffSandstone, P.dholpurBeige, 0.6), mix(P.buffSandstone, P.sikriRed, 0.55)]);
    const lite = tint(st, 0.05), dark = tint(st, -0.06);
    const hole = mix(st, SHADE, 0.85);
    const wood = oneOf(b, 'leaf', [P.oakDark, P.doorGreen, P.oak, P.doorBlue, P.lacquerBrown]);
    const T = 0.2, z = F + T; // the stone skin
    const H3 = 8.9;
    const top = three ? H3 : H2;

    // ---- a third storey, on some houses
    if (three) {
      bx(b, x0, x1, H2 + 0.03, H3, A + 2.45, F, wall, Q);
      floors(b, [[x0, x1, A + 2.45, F]], H3 + 0.02, m.roof);
      parapet(b, x0, x1, A + 2.45, F, H3, 0.8, wall, ['+x', '-x', '-z']);
      for (const x of [-1.6, 0, 1.6]) opening(b, 0.7, 1.7, 'four', x ? wood : P.windowDark, [px + x, H2 + 0.05, A + 2.45], '-z');
    }

    // ---- the ground floor: stone skin, pilasters, the door and its neighbours
    bx(b, x0, x1, 0, top, F, z, st);
    const ph = 0.6;
    for (const [a, c] of [[x0 + 0.03, dx - 0.85], [dx + 0.85, x1 - 0.03]] as const) if (c - a > 0.4) {
      bx(b, a, c, 0, ph, F, F + 1.1, dark, Q);
      bx(b, a - 0.03, c + 0.03, ph - 0.1, ph, F, F + 1.16, lite, Q);
    }
    b.box(1.6, 0.2, 0.95, dark, { at: [dx, 0, z + 0.42], ...Q });
    b.box(1.6, 0.2, 0.5, dark, { at: [dx, 0.2, z + 0.2], ...Q });
    doorcase(b, 2.0, 2.6, 0.22, lite, 1.2, 2.2, 'cusped', [dx, 0.4, z], '+z');
    band(b, 1.2, 2.2, 'cusped', 0.09, dark, [dx, 0.4, z + 0.22], '+z', 0.015);
    leaves(b, 1.2, 1.75, wood, [dx, 0.4, z], '+z', 0.02);
    diamonds(b, [[-0.78, 2.3, 0.22, 0.22], [0.78, 2.3, 0.22, 0.22], [0, 2.48, 0.3, 0.14], [-0.8, 1.3, 0.14, 0.5], [0.8, 1.3, 0.14, 0.5]], dark, [dx, 0.4, z + 0.22], '+z', 0.015);
    // the wall on the other side of the door: one or two cusped bays, open as a shop or closed with shutters
    const e0 = s > 0 ? x0 + 0.2 : dx + 1.05, e1 = s > 0 ? dx - 1.05 : x1 - 0.2;
    const n = e1 - e0 > 3.4 ? 2 : 1;
    const bw = (e1 - e0) / n;
    const bays: number[] = [];
    for (let i = 0; i < n; i++) bays.push(e0 + (i + 0.5) * bw);
    const open = trait(b, 'shop') < 0.5;
    const ow = Math.min(1.7, bw - 0.55);
    bays.forEach((x) => {
      framed(b, ow, 2.05, 'cusped', 0.12, lite, open ? SHADE : wood, [x, ph, z], '+z', 0.03);
      if (!open) flats(b, [[0, 0.05, 0.05, 1.5], [0, 0.8, ow * 0.9, 0.05]], tint(wood, -0.08), [x, ph, z], '+z', 0.042);
    });
    for (const x of [e0 - 0.08, e1 + 0.08, ...(n > 1 ? [e0 + bw] : [])]) bx(b, x - 0.1, x + 0.1, 0.3, H1 - 0.35, z, z + 0.09, lite, Q);
    nicheLamp(b, [dx + s * 1.3 > x1 - 0.2 || dx + s * 1.3 < x0 + 0.2 ? dx - s * 1.03 : dx + s * 1.3, 1.5, z + 0.1], '+z');

    // ---- the balcony: corbels, floor, panels of pierced stone between posts
    const y1 = H1 + 0.15, bd = 0.95;
    const cn = Math.round(w / (b.variant ? 1.5 : 1.15));
    const xs: number[] = [];
    for (let i = 0; i <= cn; i++) xs.push(x0 + 0.12 + ((w - 0.24) * i) / cn);
    corbels(b, xs, y1 - 0.12, z, bd * 0.92, 0.68, lite, 0.18);
    bx(b, x0, x1, y1 - 0.12, y1, F, z + bd, lite, Q);
    bx(b, x0 + 0.02, x1 - 0.02, y1, y1 + 0.78, z + bd - 0.09, z + bd, st, Q);
    for (const x of [x0 + 0.05, x1 - 0.05]) bx(b, x - 0.05, x + 0.05, y1, y1 + 0.78, z, z + bd - 0.09, st, Q);
    bx(b, x0, x1, y1 + 0.78, y1 + 0.87, z + bd - 0.14, z + bd + 0.03, lite, Q);
    const pn = w > 8 ? 5 : w > 7 ? 4 : 3;
    const pw = (w - 0.2) / pn;
    const eY = 5.95; // the eave springs here
    const holes: [number, number, number, number][] = [];
    const star = trait(b, 'jali') < 0.5;
    for (let i = 0; i <= pn; i++) {
      const x = x0 + 0.1 + i * pw;
      bx(b, x - 0.08, x + 0.08, y1, eY - 0.42, z + bd - 0.17, z + bd - 0.01, lite, Q);
      if (i === pn) break;
      const cols = star && !b.variant ? 5 : 4, rows = star && !b.variant ? 3 : 2;
      for (let u = 0; u < cols; u++) for (let v = 0; v < rows; v++) holes.push([x - px + pw / 2 + (u - (cols - 1) / 2) * ((pw - 0.3) / cols), 0.14 + ((v + 0.5) * 0.52) / rows, ((pw - 0.3) / cols) * 0.72, (0.52 / rows) * 0.82]);
      // behind it the arches of the upper room, some filled with screens
      const c = x + pw / 2, aw = Math.min(1.15, pw - 0.45);
      const scr = (i + (star ? 0 : 1)) % 2 === 0;
      if (scr) opening(b, aw + 0.16, 2.03, 'cusped', lite, [c, y1 + 0.02, z], '+z', 0.03);
      else framed(b, aw, 1.95, 'cusped', 0.1, lite, wood, [c, y1 + 0.02, z], '+z', 0.03);
      if (scr) {
        const d: [number, number, number, number][] = [];
        for (let u = 0; u < 3; u++) for (let v = 0; v < (b.variant ? 3 : 4); v++) d.push([(u - 1) * aw * 0.29, 0.75 + v * (b.variant ? 0.36 : 0.27), aw * 0.22, b.variant ? 0.27 : 0.2]);
        diamonds(b, d, P.windowDark, [c, y1 + 0.02, z], '+z', 0.035);
      }
    }
    diamonds(b, holes, hole, [px, y1, z + bd], '+z', 0.012);
    bx(b, x0, x1, eY - 0.42, eY - 0.22, z + bd - 0.2, z + bd, lite, Q);

    // ---- the eave, painted beneath
    const paint = oneOf(b, 'paint', [P.limewash, P.distemperGreen, P.distemperPink, P.distemperBlue]);
    eave(b, x0 - (w > 8.9 ? 0 : 0.0), x1, eY + 0.12, F, 1.42, st, { drop: 0.42, under: paint });
    const fl: [number, number, number, number][][] = [[], []];
    const fn = Math.round(w / 0.42);
    for (let i = 0; i < fn; i++) fl[i % 2].push([-w / 2 + ((i + 0.5) * w) / fn, 0.12, 0.26, 0.2]);
    bx(b, x0, x1, eY - 0.34, eY - 0.05, z, z + 0.04, paint, Q); // the frieze behind
    diamonds(b, fl[0], P.sindoor, [px, eY - 0.31, z + 0.04], '+z', 0.012);
    diamonds(b, fl[1], P.glazeTileGreen, [px, eY - 0.31, z + 0.04], '+z', 0.012);

    // ---- above it: the third storey's front, or the parapet
    if (three) {
      const k = pn;
      for (let i = 0; i < k; i++) {
        const x = x0 + ((i + 0.5) * w) / k;
        opening(b, 0.98, 1.66, 'cusped', lite, [x, H2 + 0.7, z + 0.015], '+z', 0.012);
        opening(b, 0.78, 1.55, 'cusped', i % 2 ? P.windowDark : wood, [x, H2 + 0.7, z + 0.015], '+z', 0.03);
      }
      eave(b, x0, x1, H3 + 0.02, F, 0.85, st, { brackets: cn + 1 });
    }
    // on some houses the stone stops at the second storey and the rest of the front is limewashed
    const plain = three && trait(b, 'plain') < 0.55;
    const ps = plain ? oneOf(b, 'plaster', [P.limewash, P.distemperBlue, P.distemperPink, P.cream]) : st;
    if (plain) bx(b, x0, x1, H2 + 0.13, top, z, z + 0.015, ps, Q);
    bx(b, x0, x1, top, top + 0.85, F - 0.02, z, ps);
    bx(b, x0 - 0.02, x1 + 0.02, top + 0.85, top + 0.94, F - 0.06, z + 0.05, lite, Q);
    const pc: [number, number, number, number][] = [];
    const pm = Math.round(w / 0.75);
    const par = Math.floor(trait(b, 'parapet') * 3);
    if (par === 0) {
      for (let i = 0; i < pm; i++) pc.push([-w / 2 + ((i + 0.5) * w) / pm, 0.44, 0.44, 0.44]);
      diamonds(b, pc, hole, [px, top, z], '+z', 0.012);
    } else if (par === 1) {
      // sunk panels with a cusped head
      for (let i = 0; i < pn + 1; i++) opening(b, (w / (pn + 1)) * 0.7, 0.6, 'cusped', tint(ps, -0.12), [x0 + ((i + 0.5) * w) / (pn + 1), top + 0.12, z], '+z', 0.012);
    } else {
      // pierced panels in two rows
      for (let i = 0; i < pm * 2; i++) for (let v = 0; v < 2; v++) pc.push([-w / 2 + ((i + 0.5) * w) / (pm * 2), 0.28 + v * 0.3, 0.26, 0.25]);
      diamonds(b, pc, hole, [px, top, z], '+z', 0.012);
    }
    patches(b, [[-w * 0.3, 0.9], [w * 0.3, 2.2]], tint(st, -0.09), [px, 0, z], '+z', 0.4);
    if (trait(b, 'wash') < 0.45) washing(b, [px - 1.4, H2 + 1.75, A + 2.6], [px + 1.3, H2 + 1.75, A + 2.7], 'cloth');
    const lane = trait(b, 'lane');
    if (lane < 0.3) cow(b, [(e0 + e1) / 2, 0, F + 1.42], -Math.PI / 2, { lying: true });

    // ---- 1910: a cast-iron balcony over the stone one, coloured glass over the door
    const iy = H2 + 0.2;
    if (b.since(1910)) {
      const ic = oneOf(b, 'iron', [P.shutterGreen, P.castIron, P.doorGreen, P.doorBlue]);
      const i0 = x0 + 0.35, i1 = x1 - 0.35, iz = z + 0.98;
      bx(b, i0, i1, iy, iy + 0.08, z, iz, tint(ic, 0.05), Q);
      const bars: [number, number, number, number][] = [[0, 0.86, i1 - i0, 0.05], [0, 0.1, i1 - i0, 0.05], [0, 0.66, i1 - i0, 0.03]];
      const k = Math.round((i1 - i0) / (b.variant ? 0.5 : 0.3));
      for (let i = 0; i <= k; i++) bars.push([-(i1 - i0) / 2 + ((i1 - i0) * i) / k, 0.1, 0.035, 0.78]);
      flats(b, bars, ic, [px, iy, iz], '+z', 0);
      const ends: [number, number, number, number][] = [[0, 0.86, 0.95, 0.05], [0, 0.1, 0.95, 0.05]];
      for (let i = 0; i < 5; i += b.variant ? 2 : 1) ends.push([-0.45 + i * 0.225, 0.1, 0.035, 0.78]);
      flats(b, ends, ic, [i0, iy, z + 0.48], '-x', 0);
      flats(b, ends, ic, [i1, iy, z + 0.48], '+x', 0);
      for (const x of [i0 + 0.04, px, i1 - 0.04]) b.box(0.07, 2.25, 0.07, ic, { at: [x, iy, iz - 0.03], ...Q });
      b.box(i1 - i0 + 0.3, 0.05, 1.15, P.giSheet, { at: [px, iy + 2.25, z + 0.55], rot: [0.12, 0, 0], ...Q });
      const g: [number, number, number, number][] = [[-0.3, 0, 0.24, 0.3], [0, 0, 0.26, 0.38], [0.3, 0, 0.24, 0.3]];
      [P.glazeTileGreen, P.sindoor, P.glazeTileYellow].forEach((c, i) => flats(b, [g[i]], c, [dx, 2.18, z], '+z', 0.05, { glow: i === 2 }));
    }

    // ---- 1965: a rolling shutter, cement patches, a painted board, a lamp
    const sx = bays[0];
    if (b.since(1965)) {
      const sw = ow + 0.45;
      bx(b, sx - sw / 2, sx + sw / 2, ph, ph + 2.35, z, z + 0.13, P.cementPatch, Q);
      const r: [number, number, number, number][] = [];
      for (let i = 0; i < 9; i++) r.push([0, 0.06 + i * 0.21, sw - 0.24, 0.17]);
      flats(b, r, oneOf(b, 'shutter', [P.steel, P.tarpBlue, P.doorGreen, P.giSheet]), [sx, ph, z + 0.13], '+z', 0.02);
      bx(b, sx - sw / 2 - 0.05, sx + sw / 2 + 0.05, ph + 2.0, ph + 2.4, z + 0.13, z + 0.22, oneOf(b, 'board', [P.hoardingRed, P.hoardingYellow, P.tarpBlue, P.islamicGreen]), Q);
      patches(b, [[-w * 0.36, 2.4], [w * 0.2, 0.75], [w * 0.38, 2.5]], P.cementPatch, [px, 0, z], '+z', 0.55, 0.06);
      b.box(0.9, 0.05, 0.05, P.windowLit, { at: [sx, ph + 2.55, z + 0.2], ...Q });
      b.light([sx, 0, z + 1.0], 3.4, 0xe8f2ff);
      if (lane >= 0.3 && lane < 0.45) bicycle(b, [dx - s * 1.7, 0, F + 1.42], 0.05);
    }

    // ---- 2005: another floor on the roof, a tank, the cables
    if (b.since(2005)) {
      const y = top + 0.03, zb = three ? A + 2.7 : A + 0.4;
      const a = m.s > 0 ? (three ? x0 + 0.3 : x0 + 2.2) : x0 + 0.3, c = m.s > 0 ? x1 - 0.3 : three ? x1 - 0.3 : x1 - 2.2;
      const mid = (a + c) / 2;
      bx(b, a, c, y, y + 2.6, zb, F - 0.9, P.rajBrick, Q);
      for (const [f, k] of [['+z', F - 0.9], ['-z', zb]] as const) flats(b, [a + 0.11, mid, c - 0.11].map((x): [number, number, number, number] => [(f === '+z' ? 1 : -1) * (x - mid), 0, 0.26, 2.6]), P.rccGrey, [mid, y, k], f, 0.03);
      for (const x of b.variant ? [a, c] : [a, mid, c]) for (const f of [F - 0.9, zb]) {
        b.box(0.05, 0.55, 0.05, P.rust, { at: [x, y + 2.75, f], ...Q });
      }
      bx(b, a - 0.35, c + 0.35, y + 2.6, y + 2.75, zb - 0.3, F - 0.3, P.rccGrey, Q);
      for (const x of [(a + mid) / 2, (mid + c) / 2]) {
        flats(b, [[0, 0, 0.95, 1.1]], P.windowDark, [x, y + 1.0, F - 0.9], '+z', 0.03);
        flats(b, [[-0.24, 0, 0.03, 1.1], [0, 0, 0.03, 1.1], [0.24, 0, 0.03, 1.1], [0, 0.5, 0.95, 0.03]], P.doorBlue, [x, y + 1.0, F - 0.9], '+z', 0.06);
      }
      tank(b, [mid + (m.s > 0 ? 0.8 : -0.8), y + 2.75, (zb + F - 0.9) / 2], 0.55, 0.45);
      for (let i = 0; i < 4; i += b.variant === 0 ? 1 : 2) wire(b, [-4.5, 5.15 - i * 0.13, z + bd + 0.35], [4.5, 5.25 - i * 0.16, z + bd + 0.3], 0.22 + i * 0.12, 0.035);
      b.box(0.5, 0.7, 0.2, P.concreteDark, { at: [dx - s * 1.05, 1.7, z + 0.2], ...Q });
      wire(b, [dx - s * 1.05, 2.4, z + 0.3], [dx - s * 0.6, 5.0, z + bd + 0.3], 0, 0.05);
    }
  },
};
