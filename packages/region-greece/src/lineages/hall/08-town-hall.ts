import { P, flagMast, lamp, mix, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Sheet, Windows, hole, pane, paving, rect, slab, slope, wall, type Rect, type Side } from './shared';

/* A town hall of the 1880s, 20 x 15 m: a type, not a building. The council room is on the right above. */
export const townHall: BuildingDef = {
  id: 'town-hall',
  name: 'Town hall',
  style: 'Athenian neoclassicism',
  date: 'about 1885',
  summary:
    'Mayor, council and clerks work here in the years of the prime minister Charilaos Trikoupis, when railways, roads and the canal were being built on borrowed money. All grown men could vote. Women first voted in town elections in 1934, and then only those over thirty who could read. ' +
    'The new kingdom dressed its public buildings in the forms of ancient Greece, as they had been studied in Munich and Berlin and brought back by the court’s architects. ' +
    'Remains: this is a type. No town hall of this date is confirmed at Corinth, and the room plan is assumed.',
  materials: ['rubble walls with coloured lime plaster', 'marble columns, steps and sills', 'iron balcony', 'clay tiles with upright end tiles'],
  modelledOn:
    'Town halls of its time in general. That of Argos was put up in 1830 for law courts, elders and a prison, and given its present dress in 1889',
  influences: ['munich-athens'],
  lookFor: [
    { label: 'Temple front', note: 'Four Ionic columns of marble and a gable: the ancient temple turned into a porch for petitions and speeches.', at: [-3.2, 3.6, 7.2] },
    { label: 'Balcony', note: 'Results, wars and visitors were announced from here to a full square.', at: [0, 6.5, 7.4] },
    { label: 'Clock', note: 'Exact time began to matter to a whole town once trains ran by it. The railway reached Corinth in 1885.', at: [0, 11.55, 4.6] },
    { label: 'Upright tiles along the eaves', note: 'Antefixes, copied from ancient roofs. Potters pressed them in moulds.', at: [-7.8, 10.5, 4.5] },
    { label: 'Council room', note: 'A long table, a rail, and benches for whoever wished to listen.', at: [6.9, 6.7, -3] },
  ],
  revisions: [
    { year: 1928, note: 'The earthquake of 22 April 1928 cracks the walls and throws down the clock. Iron ties are put through the corners, and the gable is closed with plain plaster. That it was mended and not pulled down is our assumption: most of the town fell, and we found no record of a town hall that stood.' },
    { year: 1941, note: 'German parachute troops took the canal bridge on 26 April 1941. Italian and German garrisons held the town until October 1944, when the retreating Germans blew in the sides of the canal and blocked it with wreckage. The shutters are closed and a foreign army’s cloth, shown plain, hangs from the staff. The town hall of Argos housed the Italian command.' },
    { year: 1946, note: 'The shutters are open again and the town’s own cloth is back on the staff.' },
  ],
  build(b) {
    const cut = b.cutaway, quake = b.since(1928), war = b.since(1941) && !b.since(1946);
    const X = 10, Z1 = 4, Z0 = -11, T = 0.6, PL = 1.0, F1 = 4.5, U1 = PL + F1, TOP = U1 + 4.4, cz = (Z0 + Z1) / 2, xc = 3.9;
    const wallC = P.intonacoOchre, trim = P.marble, white = P.stucco, tile = tint(P.romanTile, 0.02), wood = P.oak, iron = P.iron, LOW = 0.9;

    // ---- square and garden
    slab(b, rect(-17.4, 17.4, -13.6, 19.4), 0, 0.05, mix(P.gravel, P.earth, 0.3)); paving(b, rect(-3.4, 3.4, 8.6, 19.4), 0.04, tint(trim, -0.09), 1.1);
    b.sym((s) => { const r = s < 0 ? rect(-16.4, -4.6, 9.4, 17.6) : rect(4.6, 16.4, 9.4, 17.6); slab(b, r, 0.05, 0.12, P.leaf); const k = new Sheet(); k.box((r.x0 + r.x1) / 2, 0.05, r.z0, r.x1 - r.x0, 0.24, 0.2).box((r.x0 + r.x1) / 2, 0.05, r.z1, r.x1 - r.x0, 0.24, 0.2).box(r.x0, 0.05, 13.5, 0.2, 0.24, 8.2).box(r.x1, 0.05, 13.5, 0.2, 0.24, 8.2); k.put(b, trim); });

    // ---- plinth and walls
    slab(b, rect(-X - 0.12, X + 0.12, Z0 - 0.12, Z1 + 0.12), 0, PL, tint(P.citadelStone, 0.08));
    b.collider(X * 2, Z1 - Z0, { at: [0, 0, cz] });
    const H = TOP - PL, W = (r: Rect, h = H, o: Parameters<typeof wall>[5] = {}) => wall(b, r, PL, h, wallC, { solid: false, ...o });
    W(rect(-X, cut ? xc : X, Z1 - T, Z1), H, { ops: [hole('+z', 0, 1.7, 3.2)] }); if (cut) { W(rect(xc, X, Z1 - T, Z1), LOW); }
    W(rect(-X, X, Z0, Z0 + T)); W(rect(-X, -X + T, Z0 + T, Z1 - T)); W(rect(X - T, X, Z0 + T, Z1 - T), cut ? LOW : H);
    slab(b, rect(-X + T, X - T, Z0 + T, Z1 - T), PL, 0.05, P.terrazzo); slab(b, rect(-X + T, X - T, Z0 + T, Z1 - T), U1 - 0.2, 0.25, wood);
    W(rect(-xc, -xc + 0.3, Z0 + T, Z1 - T), H - 0.05); wall(b, rect(xc - 0.3, xc, Z0 + T, Z1 - T), PL, H - 0.05, P.intonacoCream, { solid: false, ops: [hole('+x', 0, 1.1, 2.3), hole('+x', 0, 1.1, 2.3, F1 + 0.05)] });
    // corner strips, string course, cornice
    const m = new Sheet(), x2 = cut ? xc : X;
    const corner = (x: number, z: number, h: number) => { const sx = Math.sign(x), sz = z > cz ? 1 : -1; m.box(x - sx * 0.35 + sx * 0.05, PL, z + sz * 0.04, 0.8, h, 0.1).box(x + sx * 0.04, PL, z - sz * 0.35, 0.1, h, 0.7); };
    corner(-X, Z1, H - 0.5); corner(-X, Z0, H - 0.5); corner(X, Z0, H - 0.5); corner(X, Z1, cut ? LOW : H - 0.5);
    for (const [y, h, e] of [[U1 - 0.18, 0.3, 0.14], [TOP - 0.55, 0.2, 0.12], [TOP - 0.3, 0.3, 0.42]] as const) { m.box((x2 - X - e) / 2, y, Z1 + e / 2, x2 + X + e, h, e, true).box(0, y, Z0 - e / 2, X * 2 + e * 2, h, e, true).box(-X - e / 2, y, cz, e, h, Z1 - Z0, true); if (!cut) m.box(X + e / 2, y, cz, e, h, Z1 - Z0 + e * 2, true); }
    m.put(b, white);

    // ---- windows; opened, those of the right-hand rooms go with the wall
    const w = new Windows(), lf = war ? 'shut' as const : 'open' as const, ped = new Sheet();
    const win = (s: Side, f: number, p: number) => { w.add(s, f, p, PL + 1.05, 1.1, 2.1, { leaf: lf, bars: 2 }); w.add(s, f, p, U1 + 0.95, 1.1, 2.15, { leaf: lf, bars: 2 }); const q = s === '+z' || s === '+x' ? 1 : -1, ax = s.endsWith('z'); ped.box(ax ? p : f + q * 0.12, U1 + 3.24, ax ? f + q * 0.12 : p, ax ? 1.7 : 0.24, 0.14, ax ? 0.24 : 1.7, true); };
    for (const p of [-8.1, -5.4, 5.4, 8.1]) if (!cut || p < 0) win('+z', Z1, p);
    for (const p of [-7.6, -4.6, -1.5, 1.5, 4.6, 7.6]) win('-z', Z0, p);
    for (const p of [-8.6, -5.2, -1.8, 1.6]) { win('-x', -X, p); if (!cut) win('+x', X, p); }
    const dr = new Sheet(), dg = new Sheet();
    for (const x of [-2.35, 2.35]) { w.add('+z', Z1, x, PL + 0.75, 0.95, 2.4, { leaf: 'none', bars: 2 }); }
    for (const x of [-2.35, 0, 2.35]) { dr.on('+z', Z1, pane(x, U1 + 0.14, 1.5, 3.1), 0.045); (war ? dr : dg).on('+z', Z1, pane(x, U1 + 0.16, 1.15, 2.85), 0.07); ped.box(x, U1 + 3.24, Z1 + 0.12, 1.8, 0.14, 0.24, true); }
    w.put(b, white, P.white, P.shutterGreen); ped.put(b, white); dr.put(b, white); dg.put(b, P.windowDark, { mat: 'glass' });
    if (war) { const sh = new Sheet(); for (const x of [-2.35, 0, 2.35]) sh.on('+z', Z1, pane(x - 0.29, U1 + 0.16, 0.55, 2.85), 0.09).on('+z', Z1, pane(x + 0.29, U1 + 0.16, 0.55, 2.85), 0.09); sh.put(b, P.shutterGreen, { glow: false }); }
    b.sym((s) => b.box(0.8, 3.15, 0.1, wood, { at: [s * 0.95, PL + 0.05, Z1 - T - 0.45], rotY: Math.PI / 2, jitter: false }));

    // ---- the porch, the balcony on it
    const pz = Z1 + 2.7, ph = F1 - 0.85, cs = orderSize(ph, { order: 'ionic' }), pxs = [-3.6, -1.35, 1.35, 3.6];
    slab(b, rect(-4.4, 4.4, Z1, pz + 0.55), 0, PL, trim); b.stairs(7.6, PL, 1.75, 6, trim, { at: [0, 0, pz + 0.55 + 0.875], jitter: false }); b.sym((s) => b.box(0.55, 0.8, 1.75, trim, { at: [s * 4.1, 0, pz + 1.42], jitter: false }));
    pxs.forEach((x, i) => { b.orderColumn(cs.r * 1.1, ph, trim, { order: 'ionic', detail: i === 2 ? 'high' : 'normal', at: [x, PL, pz] }); b.collider(0.6, 0.6, { at: [x, 0, pz] }); });
    b.sym((s) => b.box(0.55, ph, 0.2, trim, { at: [s * 3.6, PL, Z1 + 0.1], jitter: false }));
    b.entablature([-3.6, 3.6], 0.7, trim, { order: 'ionic', at: [0, PL + ph, pz], zs: [Z1 - pz + 0.1, 0], only: ['+z', '+x', '-x'], t: 0.5, detail: 'low', paint: false });
    slab(b, rect(-4.05, 4.05, Z1, pz + 0.4), PL + ph + 0.66, 0.2, trim);
    b.ironBalcony(7.9, 2.95, iron, { at: [0, PL + ph + 0.87, Z1 + 0.02], brackets: 0, spacing: 0.24, slab: trim });

    // ---- the gable over the middle, with the clock
    const gy = TOP;
    slab(b, rect(-4.1, 4.1, Z1 - 0.6, Z1 + 0.42), gy, 0.35, white);
    b.pediment(8.4, 1.75, white, { at: [0, gy + 0.35, Z1 + 0.3], d: 0.9, ornaments: 'palmette', ornament: tile, field: quake ? tint(white, -0.05) : tint(wallC, 0.08) });
    b.tileRoof(8.1, 3.4, 1.62, tile, { at: [0, gy + 0.38, Z1 - 1.45], ridge: 'z', detail: 'low', wall: false, overhang: 0.05 });
    if (!quake) { const d = (r: number): [number, number][] => Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * 6.2832) * r, gy + 1.12 + Math.sin((i / 14) * 6.2832) * r]); const a = new Sheet().on('+z', Z1 + 0.3, d(0.62), 0.07), c = new Sheet().on('+z', Z1 + 0.3, d(0.52), 0.1), h = new Sheet().on('+z', Z1 + 0.3, pane(0, gy + 1.12, 0.06, 0.42), 0.12).on('+z', Z1 + 0.3, pane(0.13, gy + 1.09, 0.26, 0.06), 0.12); a.put(b, iron); c.put(b, P.white, { glow: false }); h.put(b, P.black, { glow: false }); }
    else { const t = new Sheet(); for (const y of [U1 + 0.2, TOP - 0.9]) for (const x of [-9.4, ...(cut ? [] : [9.4])]) t.box(x, y - 0.4, Z1 + 0.14, 0.1, 0.9, 0.06).box(x, y, Z1 + 0.14, 0.7, 0.1, 0.06); for (const x of [-9.4, 9.4]) t.box(x, U1 - 0.2, Z0 - 0.14, 0.1, 0.9, 0.06).box(x, U1 + 0.2, Z0 - 0.14, 0.7, 0.1, 0.06); t.put(b, iron); }

    // ---- roof: a low hip, end tiles along the eaves
    const e = 0.5, D = (Z1 - Z0) / 2 + e, R = X + e, rl = 3.4, y0 = TOP + 0.02, rise = 2.25, o = { y0, y1: y0 + rise, color: tile, step: 0.75, under: wood };
    slope(b, '+z', [0, cz], { ...o, D, D1: 0, a: [-R, cut ? xc : R], i: [-rl, rl] }); slope(b, '-z', [0, cz], { ...o, D, D1: 0, a: [-R, cut ? xc : R], i: [-rl, rl] });
    slope(b, '-x', [0, cz], { ...o, D: R, D1: rl, a: [-D, D], i: [0, 0] }); if (!cut) slope(b, '+x', [0, cz], { ...o, D: R, D1: rl, a: [-D, D], i: [0, 0] });
    b.box(rl * 2 + 0.3, 0.2, 0.32, tint(tile, 0.05), { at: [0, y0 + rise + 0.1, cz], jitter: false });
    for (const sz of [-1, 1]) for (const sx of cut ? [-1] : [-1, 1]) b.beam([sx * R, y0 + 0.2, cz + sz * D], [sx * rl, y0 + rise + 0.2, cz], 0.28, 0.14, tint(tile, 0.05), { jitter: false });
    const an = new Sheet(); const ant = (s: Side, f: number, p: number) => an.on(s, f, [[p - 0.13, y0 + 0.05], [p + 0.13, y0 + 0.05], [p + 0.17, y0 + 0.33], [p, y0 + 0.52], [p - 0.17, y0 + 0.33]], 0.02);
    for (let p = -9.9; p < (cut ? xc : 10); p += 0.75) { if (Math.abs(p) > 4.3) ant('+z', cz + D, p); ant('-z', cz - D, p); }
    for (let p = Z0 - 0.1; p < Z1 + 0.3; p += 0.75) { ant('-x', -R, p); if (!cut) ant('+x', R, p); }
    an.put(b, tint(tile, 0.09));

    // ---- rooms on the right: council above, tax and register office below
    const f = new Sheet(), g = new Sheet(), y = U1 + 0.05;
    f.box(6.9, y + 0.7, -4.6, 1.5, 0.09, 4.4, true); for (const [dx, dz] of [[-0.6, -2], [0.6, -2], [-0.6, 2], [0.6, 2]]) f.box(6.9 + dx, y, -4.6 + dz, 0.12, 0.7, 0.12);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { f.box(6.9 + s * 1.2, y, -6.2 + i * 0.85, 0.42, 0.45, 0.42).box(6.9 + s * 1.38, y + 0.45, -6.2 + i * 0.85, 0.06, 0.5, 0.42); }
    f.box(6.9, y, -9.4, 1.0, 0.75, 0.6).box(6.7, y, -1.4, 4.4, 0.95, 0.08); for (const z of [0, 1.1, 2.2]) f.box(6.7, y, z, 4.2, 0.42, 0.35);
    f.box(6.4, PL + 0.05, -1.8, 4.4, 1.0, 0.6).box(8.2, PL + 0.05, -5, 1.5, 0.75, 0.8).box(5.2, PL + 0.05, -5, 1.5, 0.75, 0.8).box(7, PL + 0.05, -10.1, 5, 2.4, 0.4); b.loose(() => { f.put(b, wood); });
    for (let i = 0; i < 9; i++) g.box(4.9 + i * 0.52, PL + 0.6, -9.88, 0.36, 0.4, 0.06).box(4.9 + i * 0.52, PL + 1.4, -9.88, 0.36, 0.4, 0.06); b.loose(() => { g.put(b, P.linenSail, { glow: false }); });
    b.light([6.9, 0, -3], 4, 0xffd9a0);

    // ---- in the garden: staff, blocks for the busts, lamps, trees
    flagMast(b, 9, [9.4, 0.05, 7.6], { color: P.white, pennants: [war ? P.frescoRed : P.shutterBlueLevant], len: 1.7 });
    b.lasting(() => { b.sym((s) => { b.box(0.7, 1.35, 0.7, trim, { at: [s * 6.6, 0.15, 11.4], jitter: false }); b.box(0.85, 0.12, 0.85, trim, { at: [s * 6.6, 1.5, 11.4], jitter: false }); b.box(0.42, 0.62, 0.36, tint(trim, -0.05), { at: [s * 6.6, 1.62, 11.4], jitter: false }); lamp(b, 'gas', [s * 4.0, 0.05, 15.4], 0); b.light([s * 4, 0, 15.4], 4, 0xffcf8a); }); });
    for (const [x, z] of [[-14, 11.8], [-10.6, 15.4], [14, 11.8], [10.6, 15.4]] as const) b.tree(4.6, { at: [x, 0.15, z], kind: 'round', color: P.citrusLeaf });
    b.sym((s) => b.tree(8, { at: [s * 14.6, 0.05, -11], kind: 'cypress' }));
  },
};
