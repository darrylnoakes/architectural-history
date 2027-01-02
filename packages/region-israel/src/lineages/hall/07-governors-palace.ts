import { P, camel, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, Sheet, archRow, arched, hole, oilLamp, op, pane, paving, rect, slab, wall, type Op, type Rect, type Side, type V3 } from './shared';

export const governorsPalace: BuildingDef = {
  id: 'governors-palace',
  name: 'Governor’s palace',
  style: 'Umayyad, dar al-imara',
  date: 'about 720',
  summary:
    'The governor of Filastin, one of the districts of Syria, lives and rules here in the name of the caliph in Damascus, and later of the caliphs of Baghdad and Cairo. The house stands against the prayer wall of the great mosque, so that he can walk through to lead the Friday prayer. ' +
    'Texts: al-Baladhuri, writing in the 800s, says that Sulayman, son of the caliph Abd al-Malik, founded Ramla while he was governor and built his palace first, then the mosque. Under the Fatimids of Cairo the governor of all Palestine sat at Ramla. ' +
    'Digs: no wall found at Ramla has been identified for certain as the palace, so the plan here comes from elsewhere. In the open view the roof of the audience hall is taken off.',
  materials: ['limestone and sandstone blocks', 'lime plaster and carved stucco', 'marble panels and columns', 'stone mosaic', 'timber and plaster roofs'],
  modelledOn:
    'Khirbat al-Minya by the Lake of Galilee, begun in the reign of al-Walid I (705 to 715): a rectangle of 66 by 73 metres with round towers, a domed gate, a court with porticoes and a hall of three aisles, with marble on the walls and mosaic on the floors. This palace is about two thirds of its size and has the hall opposite the gate. The apse is taken from Mshatta in Jordan',
  influences: [],
  lookFor: [
    { label: 'Domed gate', note: 'The one public entrance, through a square room under a dome with benches for those who waited. The guard decided who went further.', at: [0, 11.6, 15] },
    { label: 'Round towers', note: 'Half-round towers stand at the corners and along the walls, as on Roman frontier forts. They are too shallow to shoot from and mostly show rank.', at: [-20.6, 6, 18.2] },
    { label: 'Court with two storeys of arches', note: 'Porticoes on old columns run round all four sides, with rooms for the household and the clerks behind them on both floors.', at: [8.4, 5.6, 4.8] },
    { label: 'Audience hall', note: 'Three aisles lead the eye to an apse where the governor sat. The form came from the Roman basilica, already long used for churches.', at: [0, 2.2, -17.5] },
    { label: 'Marble and mosaic', note: 'Thin marble panels line the walls to the height of a man, and floors carry patterns like carpets, without people or animals.', at: [0, 0.3, -11.5] },
    { label: 'Door to the mosque', note: 'A private door in the back wall. A governor who came in beside the prayer niche did not have to push through the crowd.', at: [5.2, 1.8, -22.05] },
  ],
  build(b) {
    const cut = b.cutaway;
    const X = 20, Z0 = -22, Z1 = 18, T = 1.5, H = 8.8, F = 4.4;
    const stone = mix(P.melekeLimestone, P.nariChalk, 0.25), pl = P.limePlasterLevant, roof = mix(pl, P.nariChalk, 0.6), wood = P.cedarBeam, shade = tint(stone, -0.5), marble = P.marble, stucco = tint(pl, 0.02);
    const blk = { manner: 'block' as const, course: 0.75, stone: 1.9, upper: { from: 4.6, color: pl } };
    const slit = (s: Side, p: number, y: number): Op => op(s, p, 0.4, 1.1, y, { reveal: 0.35, color: shade });

    slab(b, rect(-23.6, 23.6, Z0, 23.6), 0.02, 0.05, mix(P.mudPlasterLevant, P.nariChalk, 0.5));
    paving(b, rect(-5, 5, Z1 + 1.6, 23.6), 0.06, tint(stone, -0.04), 1.6);

    // ---- the outer wall: blank below, a few slits above
    const g = 1.7; // half the width of the gate passage
    wall(b, rect(-X, -g - 1.4, Z1 - T, Z1), 0, H, stone, { ...blk, stones: 32, only: ['+z'], ops: [slit('+z', -15.2, 6), slit('+z', -10.4, 6)] });
    wall(b, rect(g + 1.4, X, Z1 - T, Z1), 0, H, stone, { ...blk, stones: 32, only: ['+z'], ops: [slit('+z', 15.2, 6), slit('+z', 10.4, 6)] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, H, stone, { ...blk, stones: 42, only: ['-z'], ops: [op('-z', 5.2, 1.3, 2.5, 0, { shape: 'round', color: wood, reveal: 0.35 }), ...[-15, -5, 13].map((p) => slit('-z', p, 6.2))] });
    for (const s of ['-x', '+x'] as const) wall(b, s === '-x' ? rect(-X, -X + T, Z0 + T, Z1 - T) : rect(X - T, X, Z0 + T, Z1 - T), 0, H, stone, { ...blk, stones: 42, only: [s], ops: [-17, -6.5, 2.5, 12.5].map((p) => slit(s, p, 6)) });
    // towers: corners, middles of the long sides, beside the gate. Those on the mosque's side hardly stand out
    const tower = (x: number, z: number, r: number, h = H + 0.9) => {
      b.lathe([[r * 1.08, 0], [r, 0.8], [r, 4.6]], stone, { at: [x, 0, z], segs: 12 });
      b.lathe([[r, 4.6], [r, h], [0, h + 0.02]], pl, { at: [x, 0, z], segs: 12 });
      b.collider(r * 1.8, r * 1.8, { at: [x, 0, z] });
    };
    for (const s of [-1, 1]) { tower(s * (X - 0.4), Z1 - 0.4, 2.1); tower(s * (X - 0.4), Z0 + 1.5, 2.0); tower(s * (X - 0.1), -9, 1.6); tower(s * (X - 0.1), 4.6, 1.6); tower(s * 12.6, Z1 - 0.1, 1.6); }
    // battlements, stepped
    const mer = new Sheet(), R = H + 0.35;
    const run = (n: number, f: (u: number) => [number, number], ax: boolean) => { for (let i = 0; i < n; i++) { const [x, z] = f((i + 0.5) / n); if ((!ax && (Math.abs(z + 9) < 2 || Math.abs(z - 4.6) < 2)) || (ax && z > 0 && Math.abs(Math.abs(x) - 12.6) < 2)) continue; mer.box(x, R, z, ax ? 1.0 : 0.45, 0.4, ax ? 0.45 : 1.0).box(x, R + 0.4, z, ax ? 0.45 : 0.45, 0.4, ax ? 0.45 : 0.45); } };
    for (const s of [-1, 1]) { run(8, (u) => [s * (4.6 + u * 13.2), Z1 - 0.24], true); run(14, (u) => [s * (X - 0.24), Z0 + 3.4 + u * 32], false); }
    run(13, (u) => [-17.6 + u * 35.2, Z0 + 0.24], true);
    mer.put(b, pl);

    // ---- the ranges behind the wall: solid, two storeys, flat roofs that people use
    const c = 8.4, zb = -6, zf = 9.2, gd = 2.7; // the court, and the depth of the porticoes
    const block = (r: Rect, h = H) => { slab(b, r, 0.05, h - 0.05, pl); b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] }); };
    const side = c + gd;
    for (const s of [-1, 1]) block(s < 0 ? rect(-X + T, -side, Z0 + T, Z1 - T) : rect(side, X - T, Z0 + T, Z1 - T));
    const zg = zf + gd;
    for (const s of [-1, 1]) block(s < 0 ? rect(-side, -g - 1.4, zg, Z1 - T) : rect(g + 1.4, side, zg, Z1 - T));
    // rooms beside the hall, where the porticoes of the sides end
    for (const s of [-1, 1]) block(s < 0 ? rect(-side, -c, Z0 + T, zb - gd) : rect(c, side, Z0 + T, zb - gd));
    // roof: one floor of plaster round the court and the hall, a parapet
    const deck = (r: Rect) => slab(b, r, H, 0.35, roof);
    deck(rect(-X, -c, Z0, Z1)); deck(rect(c, X, Z0, Z1)); deck(rect(-c, -g - 1.4, zf, Z1)); deck(rect(g + 1.4, c, zf, Z1)); deck(rect(-g - 1.4, g + 1.4, zf, 11.8));
    slab(b, rect(-c, c, zb - gd, zb), H, 0.35, roof);

    // ---- the porticoes, two storeys on all four sides of the court
    const arc = (len: number, n: number, at: V3, rotY: number) => {
      archRow(b, len, n, pl, { at, rotY, spring: 2.5, top: F, t: 0.5, pier: 0.62, k: 4 });
      archRow(b, len, n, pl, { at, rotY, spring: F + 2.3, top: H, t: 0.45, pier: 0.55, k: 4 });
      const cs = Math.cos(rotY), sn = Math.sin(rotY), rail = new Sheet();
      for (let i = 0; i < n; i++) {
        const u = -len / 2 + (len * (i + 0.5)) / n;
        rail.box(u, F + 0.2, 0, len / n - 0.5, 0.85, 0.16);
      }
      rail.put(b, stucco, { at, rotY });
      for (let i = 0; i <= n; i++) {
        const u = -len / 2 + (len * i) / n, x = at[0] + u * cs, z = at[2] - u * sn;
        if (i === 0 && rotY !== 0) continue;
        if (i === n && rotY !== 0) continue;
        b.cyl(0.23, 2.2, i % 2 ? marble : stone, { at: [x, 0.1, z], rTop: 0.2, segs: 6, jitter: false });
        b.box(0.62, 0.28, 0.62, marble, { at: [x, 2.25, z], jitter: false });
        b.cyl(0.18, 2.1, i % 2 ? stone : marble, { at: [x, F + 0.1, z], rTop: 0.16, segs: 6, jitter: false });
        b.box(0.5, 0.24, 0.5, marble, { at: [x, F + 2.08, z], jitter: false });
        b.collider(0.6, 0.6, { at: [x, 0, z] });
      }
    };
    arc(c * 2, 5, [0, 0, zf], 0); arc(c * 2, 5, [0, 0, zb], 0);
    arc(zf - zb, 4, [-c, 0, (zf + zb) / 2], Math.PI / 2); arc(zf - zb, 4, [c, 0, (zf + zb) / 2], Math.PI / 2);
    // floors of the upper porticoes
    for (const r of [rect(-side, -c, zb - gd, zg), rect(c, side, zb - gd, zg), rect(-c, c, zf, zg), rect(-c, c, zb - gd, zb)]) slab(b, r, F - 0.06, 0.26, wood);
    // doors behind the porticoes, both floors
    const dr = new Sheet(), fr = new Sheet();
    for (const y of [0.1, F + 0.2]) for (const z of [-3.6, 1.6, 6.8]) { dr.on('+x', -side, arched(z, y, 1.0, 2.1, 4), 0.06).on('-x', side, arched(z, y, 1.0, 2.1, 4), 0.06); fr.on('+x', -side, arched(z, y, 1.4, 2.35, 4), 0.03).on('-x', side, arched(z, y, 1.4, 2.35, 4), 0.03); }
    for (const x of [-7.4, 7.4]) { dr.on('-z', zg, arched(x, 0.1, 1.0, 2.1, 4), 0.06); fr.on('-z', zg, arched(x, 0.1, 1.4, 2.35, 4), 0.03); }
    fr.put(b, tint(P.frescoRed, 0.12)); dr.put(b, wood);

    // ---- the gate: a tall frame, the passage, the domed room over it
    const gf = Z1 + 1.1;
    archRow(b, 6.2, 1, stone, { at: [0, 0, Z1 + 0.2], spring: 3.4, top: H + 0.9, t: 1.8, pier: 2.8, k: 8, ring: stucco });
    b.sym((s) => { slab(b, s < 0 ? rect(-3.1, -g, Z1 - 0.7, gf) : rect(g, 3.1, Z1 - 0.7, gf), 0, 3.4, stone); b.collider(1.4, 1.8, { at: [s * 2.4, 0, Z1 + 0.2] }); });
    slab(b, rect(-3.3, 3.3, Z1 - 0.8, gf + 0.15), H + 0.9, 0.22, stone);
    // stucco: a band of lozenges, a row of small niches over the arch
    const st = new Sheet(), sd = new Sheet();
    for (let i = 0; i < 9; i++) { const x = -2.64 + i * 0.66; st.on('+z', gf, [[x - 0.28, 6.0], [x, 5.7], [x + 0.28, 6.0], [x, 6.3]], 0.05); }
    st.on('+z', gf, pane(0, 5.45, 6.0, 0.12), 0.05).on('+z', gf, pane(0, 6.44, 6.0, 0.12), 0.05);
    for (let i = 0; i < 5; i++) { const x = -2.3 + i * 1.15; st.on('+z', gf, arched(x, 6.95, 0.84, 1.75, 4), 0.04); sd.on('+z', gf, arched(x, 7.05, 0.58, 1.45, 4), 0.07); }
    st.put(b, stucco); sd.put(b, tint(P.frescoRed, 0.05), { glow: false });
    // passage walls, benches, floor, inner arch
    b.sym((s) => { slab(b, s < 0 ? rect(-g - 1.4, -g - 0.6, 11.8, Z1 - 0.7) : rect(g + 0.6, g + 1.4, 11.8, Z1 - 0.7), 0, H, pl); slab(b, s < 0 ? rect(-g - 0.6, -g, 12.4, 16.4) : rect(g, g + 0.6, 12.4, 16.4), 0.1, 0.45, marble); });
    archRow(b, (g + 1.4) * 2, 1, pl, { at: [0, 0, 11.95], spring: 2.7, top: H, t: 0.5, pier: 2.6, k: 6 });
    b.sym((s) => slab(b, s < 0 ? rect(-3.1, -1.8, 11.7, 12.2) : rect(1.8, 3.1, 11.7, 12.2), 0, 2.7, pl));
    slab(b, rect(-3.1, 3.1, 11.7, Z1 - 0.7), H, 0.5, pl);
    b.sym((s) => b.box(1.6, 3.6, 0.14, wood, { at: [s * 1.62, 0.1, Z1 - 1.5], rotY: Math.PI / 2, jitter: false }));
    const dz = 14.6;
    b.lathe([[3.1, 0], [3.1, 1.7], [3.25, 1.78], [3.25, 1.95], [2.95, 1.95]], pl, { at: [0, H + 0.5, dz], segs: 8, rotY: Math.PI / 8, jitter: false });
    b.lathe([[2.95, 0], [2.78, 1.05], [2.25, 1.98], [1.35, 2.62], [0, 2.86]], mix(pl, P.nariChalk, 0.25), { at: [0, H + 2.45, dz], segs: 14 });
    const dw = new Sheet(); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; const e = 3.1 * Math.cos(Math.PI / 8) + 0.03, sn = Math.sin(a), cs = Math.cos(a); dw.poly(...arched(0, H + 0.85, 0.7, 1.15, 4).map(([u, y]): V3 => [sn * e + cs * u, y, dz + cs * e - sn * u])); }
    dw.put(b, shade, { glow: false });

    // ---- the audience hall
    const hx = c, hz0 = -18.6, hz1 = zb - gd, HH = H - 0.2;
    block(rect(-hx, -2.9, Z0 + T, hz0)); block(rect(2.9, hx, Z0 + T, hz0));
    slab(b, rect(-2.9, 2.9, Z0 + T, Z0 + T + 0.2), 0, H, pl);
    slab(b, rect(-hx, hx, Z0, hz0 - 0.05), H, 0.35, roof);
    // the apse, sunk in the back range
    const seg = { segs: 10, start: Math.PI / 2, sweep: Math.PI, jitter: false } as const, ra = 1.75;
    b.lathe([[ra, 0.1], [ra, 1.9]], marble, { at: [0, 0, hz0], ...seg });
    b.lathe([[ra, 1.9], [ra, 4.4], [ra * 0.9, 5.05], [ra * 0.6, 5.75], [0, 6.15]], P.mosaicOchre, { at: [0, 0, hz0], ...seg });
    archRow(b, 5.8, 1, pl, { at: [0, 0, hz0 - 0.1], spring: 4.4, top: H, t: 0.5, pier: 2.3, k: 8, ring: P.mosaicBlue });
    b.sym((s) => slab(b, s < 0 ? rect(-2.9, -ra, hz0 - 0.35, hz0 + 0.15) : rect(ra, 2.9, hz0 - 0.35, hz0 + 0.15), 0, 4.4, pl));
    // front wall with three arched doors
    wall(b, rect(-hx, hx, hz1, hz1 + 0.6), 0, HH, pl, { ops: [hole('+z', 0, 2.4, 3.9, 0, 'round'), hole('+z', -5.4, 1.5, 2.9, 0, 'round'), hole('+z', 5.4, 1.5, 2.9, 0, 'round')] });
    // two rows of arches on marble columns
    const L = hz1 - hz0 - 0.15, zc = (hz0 + hz1) / 2 + 0.08;
    for (const s of [-1, 1]) {
      const x = s * 3.1;
      archRow(b, L, 3, pl, { at: [x, 0, zc], rotY: Math.PI / 2, spring: 3.6, top: HH - 0.4, t: 0.5, pier: 0.7, k: 6 });
      for (const i of [1, 2]) { const z = zc - L / 2 + (L * i) / 3; b.cyl(0.42, 0.25, stone, { at: [x, 0.1, z], segs: 8, jitter: false }); b.cyl(0.27, 2.75, marble, { at: [x, 0.35, z], rTop: 0.23, segs: 8, jitter: false }); b.lathe([[0.25, 0], [0.46, 0.42], [0.46, 0.5]], stone, { at: [x, 3.1, z], segs: 4, rotY: Math.PI / 4, jitter: false }); b.collider(0.7, 0.7, { at: [x, 0, z] }); }
    }
    // marble dado of upright panels, a stucco band, windows high up with grilles
    const m1 = new Sheet(), m2 = new Sheet(), sb = new Sheet(), gl = new Sheet();
    for (const s of ['+x', '-x'] as const) {
      const fc = s === '+x' ? -hx : hx;
      for (let i = 0; i < 9; i++) (i % 2 ? m1 : m2).on(s, fc, pane(hz0 + 0.55 + i * 1.07, 0.1, 1.0, 1.85), 0.04);
      sb.on(s, fc, pane(zc, 2.0, L, 0.4), 0.05);
      for (const z of [-16.4, -13.6, -10.8]) gl.on(s, fc, arched(z, 6.0, 1.0, 1.7, 6), 0.05);
    }
    for (const x of [-7, -5.2, 5.2, 7]) m1.on('+z', hz0, pane(x, 0.1, 1.6, 1.85), 0.05);
    m1.put(b, marble); m2.put(b, mix(marble, P.greyGranite, 0.35)); sb.put(b, tint(P.frescoOchre, 0.08)); gl.put(b, tint(stucco, -0.12), { glow: false });
    // mosaics: the nave as a carpet, the aisles in plain chequers
    slab(b, rect(-hx, hx, hz0 - 2, hz1), 0.05, 0.06, P.mosaicWhite);
    b.mosaicFloor(4.9, L - 0.4, { at: [0, 0.12, zc], field: 'plain', borders: ['line', 'meander', 'line'], borderW: 0.4, colors: [P.mosaicRed, P.mosaicBlack] });
    const f = new Flat();
    for (let i = 0; i < 3; i++) { const z = zc - 2.9 + i * 2.9; f.disc(P.mosaicBlack, 0, 0, z, 1.2, 8, 0.5).disc(P.mosaicOchre, 1, 0, z, 1.05, 8, 0.5).disc(P.mosaicWhite, 2, 0, z, 0.72, 8, 0.5).disc(P.mosaicRed, 3, 0, z, 0.4, 4); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) f.poly(i % 2 ? P.mosaicRed : P.mosaicBlue, 0, [[s * 5.7, hz0 + 1.2 + i * 1.5 - 0.6], [s * 5.7 + 0.9, hz0 + 1.2 + i * 1.5], [s * 5.7, hz0 + 1.2 + i * 1.5 + 0.6], [s * 5.7 - 0.9, hz0 + 1.2 + i * 1.5]]);
    f.put(b, [0, 0.16, 0]);
    // the governor's place: a platform with carpet and cushions
    slab(b, rect(-1.5, 1.5, hz0 - 1.2, hz0 + 0.9), 0.11, 0.35, marble);
    b.loose(() => { b.box(2.2, 0.06, 1.5, P.frescoRed, { at: [0, 0.46, hz0], jitter: false }); b.box(1.7, 0.3, 0.35, tint(P.egyptianBlue, -0.1), { at: [0, 0.5, hz0 - 0.65], jitter: false }); });
    b.sym((s) => { b.box(0.14, 1.3, 0.14, P.bronze, { at: [s * 2.0, 0.1, hz0 + 0.9], jitter: false }); oilLamp(b, [s * 2.0, 1.4, hz0 + 0.9], 3); });
    if (cut) for (const z of [-16.6, -13.7, -10.8]) b.box(hx * 2, 0.26, 0.26, wood, { at: [0, HH - 0.32, z], jitter: false });
    else { slab(b, rect(-hx, hx, hz0 - 0.05, hz1), HH - 0.1, 0.65, roof); slab(b, rect(-3.4, 3.4, hz0, hz1), H + 0.35, 0.5, pl); slab(b, rect(-3.5, 3.5, hz0 - 0.1, hz1 + 0.1), H + 0.85, 0.14, roof); }

    // ---- the court: paving and an eight-sided basin
    paving(b, rect(-side, side, zb - gd, zg), 0.05, tint(stone, -0.02), 1.7);
    b.lathe([[1.5, 0], [1.5, 0.5], [1.25, 0.5], [1.25, 0.2], [0, 0.2]], marble, { at: [0, 0.1, 1.6], segs: 8, rotY: Math.PI / 8, jitter: false });
    b.lathe([[1.24, 0], [0, 0]], P.water, { at: [0, 0.48, 1.6], segs: 8, rotY: Math.PI / 8 });
    b.collider(2.8, 2.8, { at: [0, 0, 1.6] });
    // awnings, bedding and small roofs above: the household's summer rooms
    b.loose(() => {
      b.box(3.4, 0.05, 2.6, P.linenSail, { at: [14.6, H + 2.4, 3], jitter: false }); for (const x of [13, 16.2]) for (const z of [1.8, 4.2]) b.box(0.09, 2.1, 0.09, wood, { at: [x, H + 0.35, z], jitter: false });
      b.box(2.6, 0.12, 1.6, P.frescoRed, { at: [14.6, H + 0.35, 3], jitter: false });
    });
    slab(b, rect(-17.4, -14.2, -4, -1), H + 0.35, 2.3, pl); slab(b, rect(-17.6, -14.0, -4.2, -0.8), H + 2.65, 0.2, roof); b.panel(0.9, 1.9, wood, { at: [-14.2, H + 0.35, -2.5], facing: '+x' });
    // before the gate
    oilLamp(b, [2.1, 2.6, gf + 0.1], 3); oilLamp(b, [-2.1, 2.6, gf + 0.1], 3);
    for (const z of [4.6, -0.8]) for (const s of [-1, 1]) oilLamp(b, [s * (side - 0.1), 2.6, z - 0.4], 2.2);
    camel(b, [9.5, 0.07, 21.6], Math.PI / 2); camel(b, [13.4, 0.07, 21.9], Math.PI / 2 - 0.1);
    donkey(b, [-9, 0.07, 21.4], -Math.PI / 2 + 0.2, { panniers: true });
    slab(b, rect(-9.4, -4.4, Z1 + 0.02, Z1 + 0.6), 0.07, 0.42, stone); slab(b, rect(4.4, 9.4, Z1 + 0.02, Z1 + 0.6), 0.07, 0.42, stone);

  },
};
