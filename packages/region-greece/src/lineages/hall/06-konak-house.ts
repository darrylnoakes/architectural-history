import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Sheet, arched, pane, quoins, rect, slab, slope, wall, hole, type Side, type V3 } from './shared';

/* A governor's house of the Ottoman Balkans, 28 x 14 m under the walls. The council room fills the right-hand end above. */
export const konakHouse: BuildingDef = {
  id: 'konak-house',
  name: 'The governor’s konak',
  style: 'Ottoman official house',
  date: 'about 1720',
  summary:
    'After the reconquest of 1715 the sultan’s officers rule the Morea again. A house like this one is home, office and court together: horses, guards and prisoners below, and above them, in light timber rooms, the governor hears petitions about tax and land. Muslims and Christians both climb the stair, though Christians paid a tax of their own and their word weighed less in the judge’s court. ' +
    'Texts: in 1805 Edward Dodwell saw the bey of Corinth’s large house at the north-east edge of the town, with a garden of cypresses. ' +
    'Remains: none here. The plan and the look are borrowed from governors’ houses elsewhere in the Ottoman Balkans.',
  materials: ['rubble with dressed corners', 'timber frame with lath and plaster', 'curved clay tiles', 'wooden shutters', 'iron bars'],
  modelledOn:
    'No single house. The pasha of the Morea sat at Nafplio and from the 1780s at Tripolitsa, and we know of nothing left of his palace there',
  influences: ['ottoman-house'],
  lookFor: [
    { label: 'Council room', note: 'The largest room, lifted a step at the end, with cushions along three sides. People of rank sat, petitioners stood at the lower end.', at: [11, 5.6, -6] },
    { label: 'Rooms carried over the yard', note: 'Three bays stand out on curved struts. They give shade below and a view along the street to whoever sits in the window.', at: [0, 5.6, 2.2] },
    { label: 'Petitioners’ stair', note: 'An outside stair to the gallery, so that visitors never passed through the stable or the family’s rooms.', at: [-6.2, 2.6, 3.2] },
    { label: 'Barred window', note: 'The lock-up, a store with one high opening. Its place under the council room is assumed.', at: [7.2, 2.3, 1.1] },
    { label: 'Stone below, timber above', note: 'Thick walls for theft and damp, a light frame for summer air. A timber frame also bends in an earthquake where a stone wall cracks.', at: [-13.2, 3.2, 1.1] },
  ],
  build(b) {
    const cut = b.cutaway, X = 14, Z1 = 1.0, Z0 = -13, T = 0.75, F = 3.2, FL = 0.3, U = 6.35, cz = (Z0 + Z1) / 2;
    const stone = P.rubble, wood = P.oak, silver = P.oakSilver, pl = P.limewash, tile = P.coppi, xc = 6.0, trim = tint(P.porosStone, 0.02);
    const LOW = 1.0;

    // ---- yard, garden wall, gate
    slab(b, rect(-17.4, 17.4, -14.6, 18.6), 0, 0.05, mix(P.earth, P.gravel, 0.45));
    const yw = (r: ReturnType<typeof rect>, h = 2.3) => { slab(b, r, 0, h, tint(stone, -0.03)); b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] }); const cp = new Sheet(); cp.box((r.x0 + r.x1) / 2, h, (r.z0 + r.z1) / 2, r.x1 - r.x0 + 0.2, 0.14, r.z1 - r.z0 + 0.2, true); cp.put(b, tile); };
    yw(rect(-17.4, -16.8, 0.4, 18)); yw(rect(16.8, 17.4, 0.4, 18)); yw(rect(-17.4, -2.4, 18, 18.6)); yw(rect(2.4, 17.4, 18, 18.6)); yw(rect(-16.8, -14, 0.4, 1)); yw(rect(14, 16.8, 0.4, 1));
    b.sym((s) => { b.box(0.8, 3.0, 0.9, trim, { at: [s * 2.0, 0, 18.3], jitter: false }); b.box(1.5, 2.5, 0.1, wood, { at: [s * 1.52, 0.05, 17.25], rotY: Math.PI / 2 - s * 0.15, jitter: false }); b.collider(0.8, 0.9, { at: [s * 2, 0, 18.3] }); });
    b.box(4.8, 0.3, 1.0, wood, { at: [0, 3.0, 18.3], jitter: false }); b.gable(5.0, 1.7, 0.55, tile, { at: [0, 3.3, 18.3], overhang: 0.2 });

    // ---- ground floor in rubble: guard, passage, stable, lock-up
    const rub = { manner: 'rubble' as const, course: 0.5, stone: 0.8 }, dk = tint(stone, -0.55);
    slab(b, rect(-X, X, Z0, Z1), 0, 0.12, tint(P.cobble, -0.02));
    wall(b, rect(-X, X, Z1 - T, Z1), 0, F, stone, { ...rub, stones: 110, only: ['+z'], ops: [hole('+z', -1.2, 2.4, 2.6, 0, 'round'), hole('+z', 10.8, 1.9, 2.4, 0, 'round'), { s: '+z', p: 7.2, w: 0.9, h: 0.7, sill: 1.9, color: dk }, { s: '+z', p: -10.5, w: 0.7, h: 0.8, sill: 1.6, color: dk }, { s: '+z', p: 3.6, w: 0.7, h: 0.8, sill: 1.6, color: dk }] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, F, stone, { ...rub, stones: 70, only: ['-z'], ops: [-10, -5, 0, 5, 10].map((p) => ({ s: '-z' as Side, p, w: 0.6, h: 0.7, sill: 1.7, color: dk })) });
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), 0, F, stone, { ...rub, stones: 50, only: ['-x'], ops: [-9, -3].map((p) => ({ s: '-x' as Side, p, w: 0.6, h: 0.7, sill: 1.7, color: dk })) });
    wall(b, rect(X - T, X, Z0 + T, Z1 - T), 0, cut ? LOW : F, stone, { ...rub, stones: cut ? 20 : 50, only: ['+x'], ops: cut ? [] : [-9, -3].map((p) => ({ s: '+x' as Side, p, w: 0.6, h: 0.7, sill: 1.7, color: dk })) });
    for (const sx of [-1, 1]) for (const z of [Z0, Z1]) quoins(b, sx * X, z, sx, z === Z1 ? 1 : -1, cut && sx > 0 ? LOW : F, trim, 0, 0.5);
    slab(b, rect(8.6, 9.0, Z0 + T, Z1 - T), 0, F, stone); slab(b, rect(5.4, 5.8, Z0 + T, Z1 - T), 0, F, stone); slab(b, rect(5.8, 8.6, -4.4, -4.0), 0, F, stone);
    const bars = new Sheet(); for (let i = -2; i <= 2; i++) bars.box(7.2 + i * 0.17, 1.88, Z1 - 0.06, 0.045, 0.74, 0.045); for (const y of [2.1, 2.35]) bars.box(7.2, y, Z1 - 0.06, 0.9, 0.04, 0.05); bars.put(b, P.iron);
    const rg = new Sheet(); for (const [x, w, h] of [[-1.2, 2.4, 2.6], [10.8, 1.9, 2.4]] as const) { const o = arched(x, 0, w + 0.6, h + 0.3, 8), i = arched(x, 0, w, h, 8); for (let k = 1; k < o.length - 1; k++) rg.on('+z', Z1, [i[k], o[k], o[k + 1], i[k + 1]], 0.05); rg.on('+z', Z1, [i[0], o[0], o[o.length - 1], i[i.length - 1]].reverse() as [number, number][], 0.05); }
    rg.put(b, trim);
    b.box(1.1, 2.0, 0.08, wood, { at: [-2.2, 0.12, Z1 - T - 0.5], rotY: 1.2, jitter: false });
    // stalls, a manger, straw
    const st = new Sheet(); for (const z of [-10, -7.4, -4.8, -2.2]) st.box(10.1, 0.12, z, 2.0, 1.1, 0.12); st.box(9.35, 0.12, -6.2, 0.6, 0.8, 11.4); st.put(b, wood);
    b.loose(() => { slab(b, rect(9.9, 13.2, -12.1, 0), 0.12, 0.05, tint(P.thatch, -0.05)); }); donkey(b, [11.4, 0.17, -3.5], -Math.PI / 2, {}); donkey(b, [11.4, 0.17, -8.7], -Math.PI / 2, {});

    // ---- upper floor: timber and plaster
    slab(b, rect(-X - 0.15, X + 0.15, Z0 - 0.15, Z1 + 0.15), F, FL, wood);
    const y = F + FL, h = U - y, ts = 0.24;
    const W = (r: ReturnType<typeof rect>, hh = h, ops: Parameters<typeof wall>[5] = {}) => wall(b, r, y, hh, pl, { solid: false, ...ops });
    const bays: [number, number, number][] = [[-9.6, 4.6, 1.3], [1.6, 4.4, 1.3], [10.4, 6.0, 1.6]];
    const gx0 = -7.1, gx1 = -0.8; // the open gallery at the head of the stair
    W(rect(-X, gx0, Z1 - ts, Z1)); W(rect(gx1, X, Z1 - ts, Z1)); W(rect(-X, X, Z0, Z0 + ts)); W(rect(-X, -X + ts, Z0 + ts, Z1 - ts)); W(rect(X - ts, X, Z0 + ts, Z1 - ts), cut ? 0.55 : h);
    W(rect(gx0, gx1, -2.9, -2.9 + ts), h, { ops: [hole('+z', -2.4, 1.1, 2.1)] }); W(rect(gx0 - ts, gx0, -2.9, Z1 - ts)); W(rect(gx1, gx1 + ts, -2.9, Z1 - ts), h, { ops: [hole('-x', -1.2, 1.1, 2.1)] });
    W(rect(xc - ts, xc, Z0 + ts, Z1 - ts), h, { ops: [hole('+x', -1.6, 1.1, 2.1)] }); W(rect(-X + ts, xc - ts, -7.2, -7.2 + ts), h, { ops: [hole('+z', -2.4, 1.1, 2.1)] });
    // gallery posts and rail
    const gp = new Sheet(); for (const x of [gx0 + 0.1, -5.0, -2.9, gx1 - 0.1]) gp.box(x, y, Z1 - 0.15, 0.18, h, 0.18); gp.box((gx0 + gx1) / 2, U - 0.22, Z1 - 0.15, gx1 - gx0, 0.22, 0.22, true).box(-6.05, y + 0.85, Z1 - 0.15, 1.9, 0.09, 0.1).box(-1.85, y + 0.85, Z1 - 0.15, 1.9, 0.09, 0.1); for (let i = 0; i < 7; i++) gp.box(-6.85 + i * 0.27, y, Z1 - 0.15, 0.05, 0.85, 0.05).box(-2.65 + i * 0.27, y, Z1 - 0.15, 0.05, 0.85, 0.05);
    gp.put(b, wood);
    // the frame showing in the plaster: sill, head and posts
    const fr = new Sheet(), sh = new Sheet();
    const shut = (s: Side, face: number, p: number) => { fr.on(s, face, pane(p, y + 0.75, 1.16, 1.5), 0.03); sh.on(s, face, pane(p - 0.255, y + 0.83, 0.48, 1.34), 0.055).on(s, face, pane(p + 0.255, y + 0.83, 0.48, 1.34), 0.055); };
    for (const yy of [y + 0.0, U - 0.16]) { fr.on('+z', Z1, pane((-X + gx0) / 2, yy, X + gx0, 0.16), 0.035).on('+z', Z1, pane((X + gx1) / 2, yy, X - gx1, 0.16), 0.035).on('-z', Z0, pane(0, yy, X * 2, 0.16), 0.035).on('-x', -X, pane(cz, yy, Z1 - Z0, 0.16), 0.035); if (!cut || yy < U - 1) fr.on('+x', X, pane(cz, yy, Z1 - Z0, 0.16), 0.035); }
    for (const p of [-11.4, -8.4, -5.4, -2.4, 0.6, 3.6, 7.6, 10.2, 12.6]) shut('-z', Z0, p);
    for (const p of [-10.6, -8, -5.4, -2.8]) { shut('-x', -X, p); if (!cut) shut('+x', X, p); }
    shut('+z', Z1, -12.95); shut('+z', Z1, 5.2);
    fr.put(b, silver); sh.put(b, P.shutterGreen, { glow: false });
    for (const [x, w, out] of bays) b.sachnisi(w, h - 0.05, out, pl, { at: [x, y, Z1], windows: Math.round(w / 1.1), sideWindows: 1, kind: 'shutters', roof: false, timber: silver });

    // ---- council room: raised end, cushions on three sides, a brazier; the family's room and the clerk's
    const rs = rect(xc + 0.02, X - ts, Z0 + ts, -4.6); slab(b, rs, y, 0.22, tint(wood, 0.12)); b.loose(() => { slab(b, rect(xc + 1.1, X - 1.2, Z0 + 1.3, -5.0), y + 0.22, 0.03, P.frescoRed); slab(b, rect(xc + 1.5, X - 1.6, Z0 + 1.7, -5.4), y + 0.25, 0.015, tint(P.egyptianBlue, -0.05)); });
    const cu = new Sheet(), cb = new Sheet();
    cu.box((xc + X) / 2 - 0.1, y + 0.22, Z0 + ts + 0.42, X - xc - 0.4, 0.34, 0.8).box(xc + 0.42, y + 0.22, -8.3, 0.8, 0.34, 6.8).box(X - ts - 0.42, y + 0.22, -8.3, 0.8, 0.34, 6.8);
    for (let i = 0; i < 6; i++) cb.box(xc + 0.95 + i * 1.2, y + 0.56, Z0 + ts + 0.12, 1.05, 0.42, 0.2); for (let i = 0; i < 5; i++) { cb.box(xc + 0.12, y + 0.56, -10.9 + i * 1.3, 0.2, 0.42, 1.1); if (!cut) cb.box(X - ts - 0.12, y + 0.56, -10.9 + i * 1.3, 0.2, 0.42, 1.1); }
    b.loose(() => { cu.put(b, tint(P.frescoRed, 0.06)); cb.put(b, P.frescoOchre); });
    b.loose(() => { b.cyl(0.38, 0.4, P.bronze, { at: [9.9, y + 0.26, -7.6], rTop: 0.5, segs: 10, jitter: false }); }); b.light([9.9, 0, -7.6], 4, 0xffb868);
    b.box(0.14, 2.6, 0.14, wood, { at: [xc + 1.6, y, -4.6], jitter: false }); b.box(0.14, 2.6, 0.14, wood, { at: [X - 1.4, y, -4.6], jitter: false });
    b.loose(() => { slab(b, rect(-13.4, -8, -12.4, -7.8), y, 0.24, tint(P.frescoOchre, -0.05)); slab(b, rect(1, 5, -6.5, -0.2), y, 0.03, tint(P.frescoRed, 0.1)); b.box(1.2, 0.35, 0.6, wood, { at: [3.6, y + 0.03, -3], jitter: false }); });

    // ---- the roof: a low hip with wide eaves over the projecting rooms
    const ez = (Z1 - Z0) / 2 + 1.75, c: [number, number] = [0, cz], y0 = U + 0.12, rise = 2.75, R = X + 1.0, rl = 8.0;
    const xr = 5.7;
    const S = (s: Side, a: [number, number], i: [number, number], D: number) => slope(b, s, c, { D, D1: s.endsWith('z') ? 0 : rl, y0, y1: y0 + rise, a, i, step: 0.72, color: tile, under: silver });
    S('+z', cut ? [-R, xr] : [-R, R], cut ? [-rl, xr] : [-rl, rl], ez); S('-z', cut ? [-R, xr] : [-R, R], cut ? [-rl, xr] : [-rl, rl], ez);
    slope(b, '-x', c, { D: R, D1: rl, y0, y1: y0 + rise, a: [-ez, ez], i: [0, 0], step: 0.72, color: tile, under: silver });
    if (!cut) slope(b, '+x', c, { D: R, D1: rl, y0, y1: y0 + rise, a: [-ez, ez], i: [0, 0], step: 0.72, color: tile, under: silver });
    const rid = (p: V3, q: V3) => b.beam(p, q, 0.3, 0.16, tint(tile, 0.05), { jitter: false }), yr = y0 + rise + 0.2;
    rid([-rl, yr, cz], [cut ? xr : rl, yr, cz]); for (const s of [-1, 1]) { rid([-R, y0 + 0.2, cz + s * ez], [-rl, yr, cz]); if (!cut) rid([R, y0 + 0.2, cz + s * ez], [rl, yr, cz]); }
    if (cut) { const g = new Sheet(); g.box(xr - 0.1, y0 - 0.1, cz, 0.18, 0.22, ez * 2 - 0.4, true).box(xr - 0.1, y0, cz, 0.18, rise, 0.18); for (const z of [-4, 4]) g.box(xr - 0.1, y0, cz + z, 0.16, rise * (1 - 4 / ez), 0.16); g.put(b, wood); }
    else { slab(b, rect(-R + 0.5, R - 0.5, cz - ez + 0.5, cz + ez - 0.5), U + 0.02, 0.08, silver); }
    for (const [x, z] of [[-10, -9], [1.5, -10.2]] as const) { b.box(0.8, 2.6, 0.65, P.brickRed, { at: [x, y0 + 0.9, z], jitter: false }); b.box(0.95, 0.14, 0.8, trim, { at: [x, y0 + 3.5, z], jitter: false }); b.pyramid(0.9, 0.75, 0.3, tile, { at: [x, y0 + 3.75, z] }); b.sym((s) => b.box(0.1, 0.14, 0.6, P.brickRed, { at: [x + s * 0.32, y0 + 3.62, z], jitter: false })); }

    // ---- the petitioners' stair, up to the gallery
    b.stairs(1.5, y, 5.4, 15, trim, { at: [-3.95, 0, Z1 + 2.7], jitter: false }); b.collider(1.7, 5.4, { at: [-3.95, 0, Z1 + 2.7] });
    b.sym((s) => { b.beam([-3.95 + s * 0.72, 0.95, Z1 + 5.3], [-3.95 + s * 0.72, y + 0.9, Z1 + 0.1], 0.08, 0.08, wood, { jitter: false }); for (const [z, yy] of [[5.2, 0.1], [3.4, 1.35], [1.6, 2.5]] as const) b.box(0.08, 1.0, 0.08, wood, { at: [-3.95 + s * 0.72, yy, Z1 + z], jitter: false }); });

    // ---- the yard: plane tree with a bench round it, well, cypresses, a mounting block
    b.tree(9.5, { at: [12, 0.05, 13], kind: 'round', color: P.leaf }); b.cyl(1.5, 0.42, trim, { at: [12, 0.05, 13], segs: 10, jitter: false }); b.collider(2.8, 2.8, { at: [12, 0, 13] });
    for (const z of [6, 10.5, 15]) b.tree(6.5, { at: [-15.4, 0.05, z], kind: 'cypress' });
    b.cyl(0.8, 0.75, trim, { at: [-9.4, 0.05, 10.8], segs: 10, jitter: false }); b.cyl(0.52, 0.02, P.water, { at: [-9.4, 0.8, 10.8], segs: 10, jitter: false }); b.collider(1.6, 1.6, { at: [-9.4, 0, 10.8] });
    b.box(0.8, 0.5, 0.5, trim, { at: [2.6, 0.05, 6.4], jitter: false }); donkey(b, [4.6, 0.05, 7.4], 0.6, { panniers: true });
  },
};
