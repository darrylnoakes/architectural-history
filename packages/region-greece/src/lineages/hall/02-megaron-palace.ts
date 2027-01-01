import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, PAL, PH, Sheet, palaceWall, palaceWalls, pane, rect, slab, type Rect, type Side } from './shared';

/*
 * The great hall of Tiryns and the parts next to it, on a plot of 34 x 37 m. Hall, anteroom and porch are at full size
 * after Doerpfeld (hall 11.81 x 9.75 to 9.86 m); the court and the wings are drawn together and made regular.
 */
export const megaronPalace: BuildingDef = {
  id: 'megaron-palace',
  name: 'The king’s hall',
  style: 'Mycenaean palace',
  date: 'about 1350 BC',
  summary:
    'A ruler called the wanax, by the clay tablets of the time, receives, feasts and sacrifices here. Whoever comes to him crosses a court with columns, a porch, an anteroom and at last the hall with its great round hearth. The rooms round it hold oil, wine, bronze and cloth, counted by scribes. Much of the work was done by dependants of the palace, and tablets from Pylos name others by a word for slave or servant. ' +
    'Remains: at Tiryns the walls stand about knee to waist high. Floors, hearth, column bases and pieces of wall painting were found there. Heights, roofs and the upper parts are restored, and the wings are simplified. Whether the hall had a raised lantern to let out the smoke, as here, is argued.',
  materials: ['rubble laced with timber', 'sun-dried brick', 'painted lime stucco', 'limestone and poros bases', 'wooden columns', 'roofs of beams, reeds and clay'],
  modelledOn:
    'The great megaron of Tiryns, dug by Heinrich Schliemann and Wilhelm Dörpfeld in 1884 and 1885 and studied since by the German Archaeological Institute. The other palaces of the region were at Mycenae and Midea; no palace is known at Corinth',
  influences: ['minoan-court'],
  lookFor: [
    { label: 'Porch, anteroom, hall', note: 'Three rooms in one line, each entered through the last. The anteroom has three doors side by side.', at: [0, 2.4, 0.3] },
    { label: 'Round hearth', note: 'About 3.3 metres across, of plastered clay with a painted rim, between four columns that carry the roof.', at: [0, 1.3, -11.7] },
    { label: 'Columns narrower at the foot', note: 'Wooden shafts that swell upwards, a form taken from Crete. Only their stone bases are left, so the taper is known from pictures and carvings.', at: [-2.45, 3.6, 5.0] },
    { label: 'The throne', note: 'It stood against the right-hand wall, on a painted patch of floor, facing the fire. The seat itself is lost; this one is a plain guess.', at: [4.3, 1.75, -11.7] },
    { label: 'Bath with a one-slab floor', note: 'A single block of limestone of more than 20 tonnes, polished and drained through a hole in the wall. A passage leads to it from the anteroom.', at: [-10.4, 0.9, -2.2] },
    { label: 'Round altar', note: 'It stands in the court in line with the hall, so that sacrifice and throne faced each other.', at: [0, 1.2, 13.0] },
  ],
  build(b) {
    const cut = b.cutaway, { X, Z0, Z1, hx, t, cx, court, cz, hall, ante, porch, floor: FL } = PAL, o = hx + t;
    const LOW = 1.15, wood = P.oak, roofC = mix(P.mudPlaster, P.rendzinaSoil, 0.4), red = P.frescoRed, blue = P.egyptianBlue, ochre = P.frescoOchre, st = P.stucco;

    // ---- ground, floors
    slab(b, rect(-X - 0.6, X + 0.6, Z0 - 0.6, 19.8), 0, 0.05, mix(P.earth, P.mudPlaster, 0.5));
    slab(b, rect(-X + 0.6, X - 0.6, Z0 + 0.6, porch[1]), 0.05, 0.07, tint(P.mudPlaster, 0.03));
    slab(b, rect(-court, court, porch[1], cz), 0.05, 0.07, tint(st, -0.09));
    slab(b, rect(court, X - 0.6, porch[1], Z1 - 0.3), 0.05, 0.05, P.mudPlaster); slab(b, rect(-X + 0.6, -court, porch[1], Z1 - 0.3), 0.05, 0.05, P.mudPlaster);
    slab(b, rect(-hx - 0.1, hx + 0.1, Z0 + 0.1, porch[1]), 0.05, FL - 0.05, st);
    slab(b, rect(-hx - 0.95, hx + 0.95, porch[1], porch[1] + 0.45), 0.05, 0.27, P.porosStone); slab(b, rect(-hx - 0.95, hx + 0.95, porch[1] + 0.45, porch[1] + 0.9), 0.05, 0.12, P.porosStone);
    b.deck(hx * 2, porch[1] - Z0, FL, { at: [0, 0, (porch[1] + Z0) / 2] });

    // ---- walls: opened, the great hall loses its right side and its cross walls, and the right wing is cut low
    for (const w of palaceWalls) palaceWall(b, w, { h: cut && w.zone !== 'left' && w.zone !== 'court' ? LOW : undefined });
    // timbers laid in the walls, seen as bands; bands of colour along the court
    const lace = new Sheet(), band = new Sheet(), bandB = new Sheet();
    const back = (y: number) => (cut ? pane(-0.5, y, o * 2 - 1, 0.16) : pane(0, y, o * 2, 0.16));
    for (const y of [1.25, 2.45]) { lace.on('-x', -X, pane((Z0 + Z1) / 2, y, Z1 - Z0, 0.16), 0.03).on('-z', Z0, pane(-11.4, y, 11, 0.16), 0.03).on('+z', Z1, pane(-9.2, y, 15.4, 0.16), 0.03).on('+z', Z1, pane(9.2, y, 15.4, 0.16), 0.03); lace.on('-z', Z0, back(y), 0.03); if (!cut) lace.on('+x', X, pane((Z0 + Z1) / 2, y, Z1 - Z0, 0.16), 0.03).on('-z', Z0, pane(11.4, y, 11, 0.16), 0.03); }
    lace.on('-z', Z0, back(4.2), 0.03).on('-x', -o, pane(-6.6, 4.2, 24, 0.16), 0.03);
    if (!cut) lace.on('+x', o, pane(-6.6, 4.2, 24, 0.16), 0.03);
    for (const s of [1, -1]) if (s < 0 || !cut) { const f: Side = s > 0 ? '-x' : '+x', x = s * court; for (const [z, l] of [[7.1, 2.1], [11.8, 4.4], [16.2, 2.0]]) { band.on(f, x, pane(z, 0.12, l, 0.7), 0.03); bandB.on(f, x, pane(z, 0.82, l, 0.14), 0.035); } }
    for (const s of [1, -1]) { band.on('+z', porch[1] + 0.7, pane(s * 8.7, 0.12, 2.2, 0.7), 0.03); bandB.on('+z', porch[1] + 0.7, pane(s * 8.7, 0.82, 2.2, 0.14), 0.035); }
    lace.put(b, wood); band.put(b, tint(red, 0.06), { glow: false }); bandB.put(b, blue, { glow: false });
    // squared timber ends of the porch walls, on poros
    for (const s of [1, -1]) { const h = cut && s > 0 ? LOW : PH.meg; b.box(t + 0.12, h - 0.6, 0.35, wood, { at: [s * (hx + t / 2), 0.6, porch[1] + 0.08], jitter: false }); b.box(t + 0.2, 0.6, 0.45, P.porosStone, { at: [s * (hx + t / 2), 0, porch[1] + 0.1], jitter: false }); }

    // ---- painted walls inside: fields of colour, where figures were painted
    const pa = { dado: new Sheet(), line: new Sheet(), field: new Sheet(), blue: new Sheet() };
    const paint = (s: Side, face: number, p0: number, p1: number) => {
      const c = (p0 + p1) / 2, l = p1 - p0, n = Math.max(2, Math.round(l / 1.5));
      for (let i = 0; i < n; i++) (i % 2 ? pa.dado : pa.field).on(s, face, pane(p0 + (l * (i + 0.5)) / n, FL, (l / n) - 0.1, 0.8), 0.03);
      pa.line.on(s, face, pane(c, FL + 0.86, l, 0.12), 0.03).on(s, face, pane(c, FL + 2.75, l, 0.12), 0.03).on(s, face, pane(c, FL + 4.2, l, 0.2), 0.03);
      pa.blue.on(s, face, pane(c, FL + 1.05, l, 1.6), 0.025); pa.field.on(s, face, pane(c, FL + 2.95, l, 0.35), 0.03);
    };
    paint('+x', -hx, hall[0], hall[1]); paint('+z', hall[0], -hx, hx); paint('+x', -hx, ante[0], -3.2); paint('+x', -hx, porch[0], porch[1]);
    if (!cut) { paint('-x', hx, hall[0], hall[1]); }
    pa.dado.put(b, ochre, { glow: false }); pa.line.put(b, red, { glow: false }); pa.field.put(b, tint(red, 0.2), { glow: false }); pa.blue.put(b, tint(blue, 0.2), { glow: false });

    // ---- painted floor in squares
    const f = new Flat(), sq = (r: Rect, nx: number, nz: number, c: number[]) => {
      const w = (r.x1 - r.x0) / nx, d = (r.z1 - r.z0) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = r.x0 + i * w, z = r.z0 + j * d; if (Math.hypot(x + w / 2, z + d / 2 - PAL.hearth[1]) < 1.9) continue; f.rect(c[(i + j) % c.length], 0, x + 0.05, x + w - 0.05, z + 0.05, z + d - 0.05); }
    };
    sq(rect(-hx + 0.1, hx - 0.1, hall[0] + 0.1, hall[1] - 0.1), 9, 11, [tint(blue, 0.28), tint(red, 0.3), tint(st, -0.03)]);
    sq(rect(-hx + 0.1, hx - 0.1, ante[0] + 0.1, ante[1] - 0.1), 6, 3, [tint(st, -0.1), tint(ochre, 0.14)]);
    f.rect(red, 1, 2.9, 4.8, -12.9, -10.5).rect(ochre, 2, 3.05, 4.8, -12.75, -10.65);
    f.put(b, [0, FL + 0.012, 0]);
    // the anteroom's sills of coloured stone
    for (const x of [-3.1, 0, 3.1]) slab(b, rect(x - 0.85, x + 0.85, ante[1], porch[0]), 0.05, FL - 0.02, P.marbleRed);
    slab(b, rect(-1, 1, hall[1], ante[0]), 0.05, FL - 0.02, P.porosStone);

    // ---- hearth, columns, throne
    const HM = PH.meg - FL - 0.35;
    b.megaronHearth(PAL.hr, { at: [PAL.hearth[0], FL, PAL.hearth[1]], spacing: PAL.sp, h: HM, colR: 0.27 });
    b.megaronHearth(1, { hearth: false, columns: [[-1.75, porch[1] - 0.45], [1.75, porch[1] - 0.45]], at: [0, FL, 0], h: HM, colR: 0.28 });
    const s2 = PAL.sp / 2, bm = new Sheet(), by = PH.meg - 0.35;
    for (const s of [1, -1]) { bm.box(s * s2, by, PAL.hearth[1], 0.4, 0.35, PAL.sp + 0.4, true); bm.box(0, by, PAL.hearth[1] + s * s2, PAL.sp - 0.4, 0.35, 0.4, true); }
    bm.box(cut ? -1.75 : 0, by, porch[1] - 0.45, cut ? 8.3 : hx * 2 + 1, 0.35, 0.5, true);
    bm.box(12.2, PH.wing - 0.3, -7.0, 4.2, 0.3, 0.32, true);
    bm.put(b, wood);
    b.loose(() => { b.cone(0.5, 0.7, P.windowLit, { at: [0, FL + 0.2, PAL.hearth[1]], segs: 7 }); }); b.light([0, 0, PAL.hearth[1]], 7, 0xffa858);
    const [tx, tz] = PAL.throne;
    b.box(1.0, 0.12, 1.3, P.porosStone, { at: [tx + 0.1, FL, tz], jitter: false }); b.loose(() => { b.box(0.72, 0.42, 0.8, wood, { at: [tx + 0.1, FL + 0.12, tz], jitter: false }); b.box(0.12, 1.0, 0.8, wood, { at: [tx + 0.42, FL + 0.54, tz], jitter: false }); }); b.box(0.6, 0.08, 0.7, red, { at: [tx + 0.06, FL + 0.54, tz], jitter: false });

    b.megaronHearth(1, { hearth: false, columns: [[10.6, -7.0], [13.8, -7.0]], at: [0, 0.12, 0], h: PH.wing - 0.42, colR: 0.2 });
    // ---- the smaller hall in the right wing, stores, the bath
    b.megaronHearth(0.85, { at: [12.2, 0.12, -14.2], columns: [] });
    slab(b, rect(cx + 0.7, X - 0.7, Z0 + 0.7, -10.6), 0.05, 0.08, tint(st, -0.04));
    const pith = (x: number, z: number, h: number) => b.lathe([[h * 0.13, 0], [h * 0.33, h * 0.45], [h * 0.31, h * 0.75], [h * 0.19, h * 0.92], [h * 0.23, h]], tint(P.terracotta, 0.02), { at: [x, 0.08, z], segs: 8 });
    b.loose(() => { for (let i = 0; i < 4; i++) { pith(15.6, 13.1 + i * 1.25, 1.35 - (i % 2) * 0.15); pith(15.6, 7.0 + i * 1.2, 1.2 + (i % 2) * 0.12); } });
    b.loose(() => { for (let i = 0; i < 3; i++) { pith(11.4 + i * 1.2, 16.6, 1.25); pith(-15.5, -16.8 + i * 1.3, 1.3); pith(12 + i * 1.2, 1.5, 1.0); } });
    b.box(0.5, 0.45, 3.4, tint(st, -0.06), { at: [10.95, 0.1, 8.7], jitter: false });
    slab(b, rect(-12.4, -8.35, -4.15, 0.15), 0.05, 0.2, P.citadelStone);
    b.loose(() => { b.box(1.5, 0.55, 0.75, tint(P.terracotta, 0.12), { at: [-11.3, 0.25, -3.4], jitter: false }); b.box(1.3, 0.04, 0.55, P.water, { at: [-11.3, 0.78, -3.4], jitter: false }); });
    const slots = new Flat(); for (const x of [-12.1, -10.4, -8.7]) slots.disc(tint(P.citadelStone, -0.35), 0, x, -0.15, 0.07, 6); slots.rect(tint(P.citadelStone, -0.25), 0, -12.35, -11.9, -2.3, -2.15); slots.put(b, [0, 0.262, 0]);

    // ---- the court: altar, columns on three sides
    const [ax, az] = [PAL.altar[0], 13.0];
    b.lasting(() => { b.cyl(1.15, 0.65, P.porosStone, { at: [ax, 0.1, az], segs: 16, jitter: false }); b.cyl(0.6, 0.08, tint(P.citadelStone, -0.3), { at: [ax, 0.75, az], segs: 12, jitter: false }); b.collider(2.1, 2.1, { at: [ax, 0, az] }); });
    const ch = PH.wing - 0.12 - 0.3, cols: [number, number][] = [];
    for (const s of [1, -1]) for (const z of [7.6, 11.4, 15.1]) cols.push([s * 7.7, z]);
    cols.push([-3.6, 15.1], [3.6, 15.1]);
    b.megaronHearth(1, { hearth: false, columns: cols, at: [0, 0.12, 0], h: ch, colR: 0.21 });
    for (const [x, z] of cols) b.collider(0.5, 0.5, { at: [x, 0, z] });
    // the gate, with two columns before it
    b.megaronHearth(1, { hearth: false, columns: [[-2.1, 19.0], [2.1, 19.0]], at: [0, 0.05, 0], h: ch + 0.05, colR: 0.21 });
    for (const s of [1, -1]) b.box(0.24, 2.6, 0.9, wood, { at: [s * 1.2, 0.05, (cz + Z1) / 2], jitter: false });
    b.box(2.7, 0.24, 0.9, wood, { at: [0, 2.6, (cz + Z1) / 2], jitter: false });
    const lf = new Sheet(); lf.box(-0.98, 0.1, 17.0, 0.1, 2.45, 1.15).box(0.98, 0.1, 17.0, 0.1, 2.45, 1.15); lf.put(b, tint(wood, -0.05));

    // ---- roofs: beams, reeds and clay, with the ends of the beams showing
    const cb = new Sheet(), roof = new Sheet(), top = new Sheet(), logs = new Sheet();
    for (const s of [1, -1]) cb.box(s * 7.7, PH.wing - 0.3, 10.3, 0.34, 0.3, 9.9, true);
    cb.box(0, PH.wing - 0.3, 15.1, 15.1, 0.3, 0.34, true); cb.box(0, PH.wing - 0.3, 19.0, 5.0, 0.3, 0.34, true); cb.put(b, wood);
    const flat = (r: Rect, y: number, h = 0.32, ends: Side[] = []) => {
      const w = r.x1 - r.x0, d = r.z1 - r.z0, mx = (r.x0 + r.x1) / 2, mz = (r.z0 + r.z1) / 2;
      roof.box(mx, y, mz, w, h, d, true); top.box(mx, y + h, mz, w - 0.5, 0.05, d - 0.5);
      for (const e of ends) { const ax = e.endsWith('z'), l = ax ? w : d, n = Math.round(l / 0.8), face = e === '+z' ? r.z1 : e === '-z' ? r.z0 : e === '+x' ? r.x1 : r.x0; for (let i = 0; i < n; i++) logs.on(e, face, pane((ax ? r.x0 : r.z0) + ((i + 0.5) * l) / n, y + 0.06, 0.2, 0.18), 0.02); }
    };
    const e = 0.2;
    // left wing, in three parts: opened, the bath stands without its roof
    flat(rect(-X - e, -o, Z0 - e, -4.5), PH.wing, 0.32, ['-x', '-z']); flat(rect(-X - e, -o, 0.5, porch[1] + 0.7), PH.wing, 0.32, ['-x']);
    flat(rect(-X - e, -12.8, -4.5, 0.5), PH.wing, 0.32, ['-x']); if (!cut) flat(rect(-12.8, -o, -4.5, 0.5), PH.wing);
    flat(rect(-X - e, -court, porch[1] + 0.7, Z1 + e), PH.wing, 0.32, ['-x', '+z']);
    flat(rect(-court, -7.45, porch[1] + 0.7, Z1 + e), PH.wing, 0.32, ['+x', '+z']); flat(rect(7.45, court, porch[1] + 0.7, Z1 + e), PH.wing, 0.32, ['-x', '+z']);
    flat(rect(-7.45, 7.45, 14.85, Z1 + e), PH.wing, 0.32, ['-z', '+z']); flat(rect(-2.6, 2.6, Z1 + e, 19.4), PH.wing, 0.32, ['+z']);
    if (!cut) { flat(rect(o, X + e, Z0 - e, -6.6), PH.wing, 0.32, ['+x', '-z', '+z']); flat(rect(o, cx + 1.0, -6.6, -0.1), PH.wing); flat(rect(o, X + e, -0.1, porch[1] + 0.7), PH.wing, 0.32, ['+x', '-z']); flat(rect(court, X + e, porch[1] + 0.7, Z1 + e), PH.wing, 0.32, ['+x', '+z']); }
    else flat(rect(o, court, porch[1] - 0.0, porch[1] + 0.7), PH.wing, 0.32);
    if (!cut) {
      const q = s2 + 0.35, hz = PAL.hearth[1], y = PH.meg, L = 1.05;
      flat(rect(-o - e, o + e, hz + q, porch[1] + 0.35), y, 0.36, ['+z', '+x', '-x']); flat(rect(-o - e, o + e, Z0 - e, hz - q), y, 0.36, ['-z', '+x', '-x']);
      flat(rect(-o - e, -q, hz - q, hz + q), y, 0.36, ['-x']); flat(rect(q, o + e, hz - q, hz + q), y, 0.36, ['+x']);
      const lp = new Sheet(); for (const a of [-1, -0.33, 0.33, 1]) for (const c of [-1, -0.33, 0.33, 1]) if (Math.abs(a) === 1 || Math.abs(c) === 1) lp.box(a * s2, y - 0.05, hz + c * s2, 0.24, L + 0.1, 0.24);
      lp.put(b, red); flat(rect(-q - 0.25, q + 0.25, hz - q - 0.25, hz + q + 0.25), y + L, 0.3, ['+z', '-z', '+x', '-x']);
    }
    roof.put(b, tint(st, -0.05)); top.put(b, roofC); logs.put(b, wood);
  },
};
