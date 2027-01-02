import { P, cisternHead, donkey, mix, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { Sheet, beamEnds, drying, flatRoof, hole, jars, oilLamp, op, paving, post, rect, rim, slab, wall, yard, type Op, type Side, type V3 } from './shared';

export const hasmoneanHouse: BuildingDef = {
  id: 'hasmonean-house',
  name: 'Simon’s house',
  style: 'Hellenistic, Hasmonean strong house',
  date: 'about 140 BC',
  summary:
    'The commander of the garrison at Gazara, as Gezer was now called, lives here in the name of the Hasmonean ruler in Jerusalem, who was also high priest. The house is a plain strong block with a tower outside and plastered rooms and baths within. ' +
    'Texts: the First Book of Maccabees says that Simon took the town about 142 BC, put out its people, settled others who kept the Law and built himself a dwelling there, and that his son John lived in it as commander of the army. A block found at Gezer has a line of Greek scratched on it, in which one Pampras wishes that fire may pursue the palace of Simon. ' +
    'Digs: R. A. S. Macalister, who found the block in 1904 or 1905, thought he had also found the palace, but the walls he took for it are now known to be a much older gate, usually dated to the 900s BC. No building on the mound can be shown to be this one. In the open view the roofs of the hall and the baths are taken off.',
  materials: ['limestone blocks with rough faces and sunk margins', 'reused older foundations', 'white plaster, some moulded', 'cisterns and baths lined with grey plaster', 'timber and plaster roofs'],
  modelledOn:
    'No single building. The manner follows Hasmonean and other Hellenistic buildings in Judaea: the block courts, baths and moulded plaster of the winter palace at Jericho, and forts with corner towers. This house is far smaller than the palace at Jericho',
  influences: [],
  lookFor: [
    { label: 'Corner tower', note: 'It looks over the gate and the road from the coast. Gazara mattered to the Hasmoneans because it opened the way to the harbour of Jaffa.', at: [8, 9.6, 4] },
    { label: 'Blocks with sunk margins', note: 'The edges are cut flat for a close joint and the middle is left rough, which saved work and looked strong. The manner came in under the Greek kings.', at: [-4, 2.2, 7.05] },
    { label: 'Older foundations', note: 'The lowest courses belong to earlier walls on the plot. Builders on a mound always had old stone under their feet.', at: [-11.4, 0.4, -4] },
    { label: 'Porch of four columns', note: 'Drums of stone thickened with plaster to look like marble columns, in the Greek fashion that the Hasmoneans shared with the kings they fought.', at: [-1.7, 3.2, -6.0] },
    { label: 'Ritual bath', note: 'A stepped pool cut into the ground and lined with plaster, for the washing that the Law requires. Pools of this kind first appear in these years, and several were dug at Gezer.', at: [-7.9, 0.6, -0.6] },
    { label: 'Plastered hall', note: 'Panels moulded in white plaster imitate squared stone. There are no people or animals in the decoration.', at: [0, 2.2, -15.5] },
  ],
  build(b) {
    const cut = b.cutaway;
    const X = 11, Z0 = -17, Z1 = 7, T = 1.3, t = 0.8, LO = 4.2, HL = 5.2, TW = 10.4;
    const stone = P.mizziLimestone, old = P.fieldStone, pl = P.limePlasterLevant, roof = mix(pl, P.nariChalk, 0.6), wood = P.cedarBeam, shade = tint(pl, -0.52), pale = P.melekeLimestone;
    const dr = { manner: 'drafted' as const, boss: 'rough' as const, course: 0.62, stone: 1.25 };
    const vent = (s: Side, p: number, y = 2.9, w = 0.5, h = 0.75): Op => op(s, p, w, h, y, { reveal: 0.4, color: shade });

    yard(b, rect(-15.8, 15.8, -18.4, 18.4), mix(P.mudPlasterLevant, P.nariChalk, 0.45));
    // floors, leaving the bath's own rock and paving free
    const earth = tint(P.nariChalk, -0.05);
    slab(b, rect(-5.6, X - 0.3, Z0 + 0.3, Z1 - 0.3), 0.05, 0.05, earth);
    slab(b, rect(-X + 0.3, -5.6, Z0 + 0.3, -5.4), 0.05, 0.05, earth);
    slab(b, rect(-X + 0.3, -5.6, 3.4, Z1 - 0.3), 0.05, 0.05, earth);
    // the older foundations: broad, and not quite in line with the new walls
    const f = new Sheet();
    f.box(-1.4, 0, Z0 - 0.05, 20.4, 0.62, 0.9).box(-X - 0.05, 0, -6.4, 0.9, 0.62, 18.6).box(X + 0.02, 0, -8, 0.8, 0.55, 14);
    f.put(b, old);

    // ---- outer walls: drafted blocks all round
    const D = 0;
    wall(b, rect(-X, 5, Z1 - T, Z1), 0, LO, stone, { ...dr, stones: 50, only: ['+z'], ops: [hole('+z', D, 1.7, 2.7), vent('+z', -8), vent('+z', -4.2)] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, HL, stone, { ...dr, stones: 44, only: ['-z'], ops: [-8.4, -3, 3, 8.4].map((p) => vent('-z', p, 3.6)) });
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), 0, LO, stone, { ...dr, stones: 38, only: ['-x'], ops: [-13.4, -7.4, -0.6, 4].map((p) => vent('-x', p)) });
    wall(b, rect(X - T, X, Z0 + T, 1), 0, LO, stone, { ...dr, stones: 28, only: ['+x'], ops: [-13.4, -8.4, -3].map((p) => vent('+x', p)) });
    b.box(2.5, 0.42, 0.2, pale, { at: [D, 2.7, Z1 + 0.06], jitter: false });
    b.sym((s) => b.box(0.36, 2.7, 0.18, pale, { at: [D + s * 1.03, 0.05, Z1 + 0.05], jitter: false }));
    b.box(0.82, 2.55, 0.12, wood, { at: [D - 0.8, 0.1, Z1 - T - 0.45], rotY: 1.4, jitter: false });

    // ---- the corner tower
    const tr = rect(4.9, X + 0.4, 0.9, Z1 + 0.4);
    for (const [s, r, n] of [['+z', rect(tr.x0, tr.x1, tr.z1 - 1, tr.z1), 46], ['+x', rect(tr.x1 - 1, tr.x1, tr.z0, tr.z1 - 1), 40], ['-z', rect(tr.x0, tr.x1 - 1, tr.z0, tr.z0 + 1), 24], ['-x', rect(tr.x0, tr.x0 + 1, tr.z0 + 1, tr.z1 - 1), 24]] as const) {
      const mid = s.endsWith('z') ? 8.1 : 4.2;
      wall(b, r, 0, TW, stone, { ...dr, manner: s === '-x' || s === '-z' ? 'plain' : 'drafted', stones: n, only: [s], ops: s === '-x' ? [hole('-x', 4.6, 1.0, 2.0), op('-x', 3.4, 1.0, 1.9, LO + 0.35, { color: wood }), vent('-x', 4.2, 8)] : s === '-z' ? [vent('-z', mid, 7.6)] : [vent(s, mid, 3.2), vent(s, mid, 5.6), vent(s, mid, 8)] });
    }
    slab(b, rect(tr.x0 + 1, tr.x1 - 1, tr.z0 + 1, tr.z1 - 1), TW - 0.3, 0.3, roof);
    slab(b, rect(tr.x0 - 0.15, tr.x1 + 0.15, tr.z1 - 0.5, tr.z1 + 0.15), TW, 0.22, pale);
    slab(b, rect(tr.x0 - 0.15, tr.x1 + 0.15, tr.z0 - 0.15, tr.z0 + 0.5), TW, 0.22, pale);
    b.sym((s) => slab(b, s < 0 ? rect(tr.x0 - 0.15, tr.x0 + 0.5, tr.z0 + 0.5, tr.z1 - 0.5) : rect(tr.x1 - 0.5, tr.x1 + 0.15, tr.z0 + 0.5, tr.z1 - 0.5), TW, 0.22, pale));
    const m = new Sheet();
    for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4; for (const z of [tr.z0 + 0.25, tr.z1 - 0.25]) m.box(tr.x0 + u * 6.5, TW + 0.22, z, 0.95, 0.85, 0.5); for (const x of [tr.x0 + 0.25, tr.x1 - 0.25]) if (i % 3) m.box(x, TW + 0.22, tr.z0 + u * 6.5, 0.5, 0.85, 0.95); }
    m.put(b, stone);

    // ---- walls inside
    const c = 5.2, cz0 = -6.2, cz1 = 2.4; // the court
    const pz = -9.4; // front of the hall
    wall(b, rect(-X + T, 4.9, cz1, cz1 + t), 0, LO, pl, { ops: [hole('-z', D, 1.7, 2.5), hole('-z', 3.4, 1.0, 2.0)] });
    for (const x of [-2.6, 2.2]) wall(b, rect(x - 0.35, x + 0.35, cz1 + t, Z1 - T), 0, LO, pl, { ops: [hole('+x', 4.4, 1.0, 2.0)] });
    wall(b, rect(-c - t, -c, pz, cz1), 0, cut ? 1.5 : LO, pl, { ops: [hole('+x', 1.4, 1.0, cut ? 1.45 : 2.0), hole('+x', -7.8, 1.0, cut ? 1.45 : 2.0)] });
    wall(b, rect(c, c + t, pz, 0.9), 0, LO, pl, { ops: [hole('-x', -1.2, 1.0, 2.0), hole('-x', -7.8, 1.0, 2.0)] });
    wall(b, rect(-X + T, X - T, pz - t, pz), 0, HL, pl, { ops: [hole('+z', 0, 2.0, 3.0), op('+z', -3.2, 0.9, 1.3, 1.6, { through: true }), op('+z', 3.2, 0.9, 1.3, 1.6, { through: true }), hole('+z', 8.2, 1.0, 2.0)] });
    const hx = 6.3;
    b.sym((s) => wall(b, s < 0 ? rect(-hx - 0.7, -hx, Z0 + T, pz - t) : rect(hx, hx + 0.7, Z0 + T, pz - t), 0, HL, pl, { ops: [hole('+x', -12.2, 1.0, 2.0)] }));
    b.sym((s) => slab(b, s < 0 ? rect(-X, -X + T, Z0 + T, pz) : rect(X - T, X, Z0 + T, pz), LO, HL - LO, stone));
    wall(b, rect(-X + T, -c - t, -5.6, -5.0), 0, cut ? 1.5 : LO, pl);

    // ---- the porch: four columns, plaster over drums
    for (const x of [-4.3, -1.5, 1.5, 4.3]) { post(b, [x, 0.1, cz0], LO - 0.45, 0.32, pl, { head: pale, foot: pale, segs: 10 }); b.collider(0.75, 0.75, { at: [x, 0, cz0] }); }
    slab(b, rect(-c, c, cz0 - 0.35, cz0 + 0.35), LO - 0.35, 0.5, pl);
    slab(b, rect(-c, c, cz0 - 0.4, cz0 + 0.42), LO + 0.15, 0.14, pale);
    slab(b, rect(-c, c, pz, cz0 + 0.3), LO + 0.29, 0.12, roof);
    slab(b, rect(-c, -1.2, pz, pz + 0.05), 0.1, 1.1, P.frescoRed); slab(b, rect(1.2, c, pz, pz + 0.05), 0.1, 1.1, P.frescoRed);

    // ---- the hall: moulded plaster panels, a bench, tables of stone
    const zb = Z0 + T, zf = pz - t;
    slab(b, rect(-hx, hx, zb, zf), 0.1, 0.04, tint(pl, -0.04));
    for (let i = 0; i < 7; i++) b.panel(1.5, 1.5, i % 2 ? pl : tint(P.frescoOchre, 0.12), { at: [-5.4 + i * 1.8, 1.15, zb], depth: 0.09 });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) b.panel(1.6, 0.5, tint(pl, 0.03), { at: [-5.4 + i * 1.8 + (j ? 0.45 : -0.1), 2.85 + j * 0.62, zb], depth: 0.08 });
    slab(b, rect(-hx, hx, zb, zb + 0.22), 4.15, 0.18, pale);
    slab(b, rect(-hx, hx, zb, zb + 0.65), 0.14, 0.42, pl);
    b.loose(() => { b.box(1.5, 0.08, 0.8, P.nariChalk, { at: [0, 0.8, -13], jitter: false }); b.box(0.3, 0.68, 0.3, P.nariChalk, { at: [0, 0.14, -13], jitter: false }); });
    oilLamp(b, [0.3, 0.88, -13], 3); oilLamp(b, [-3.4, 0.56, zb + 0.3], 2.4);
    // the bath-tub room, east: a plastered tub, a basin, jars of water
    slab(b, rect(7.0, 7.9, zb + 0.4, zb + 2.0), 0.1, 0.62, pl); slab(b, rect(7.15, 7.75, zb + 0.55, zb + 1.85), 0.72, 0.02, P.cisternPlaster);
    jars(b, [[9.2, 0.1, -15], [9.2, 0.1, -14.3], [9.2, 0.1, -13.6]], 0.95);
    jars(b, [0, 1, 2, 3, 4, 5].map((i): V3 => [-9.2 + (i % 2) * 0.6, 0.1, -15.2 + i * 0.65]), 0.95);

    // ---- the ritual bath in the west range, two metres deep
    b.mikveh(1.6, 3.6, 2.0, { at: [-7.85, 0.02, -1.0], water: 1.0, margin: 1.8, paving: tint(P.nariChalk, 0.02), color: stone });

    // ---- roofs
    const rp = { top: roof, pt: 0.35, parapet: 0.55 };
    flatRoof(b, rect(-X, 4.9, cz1, Z1), LO, pl, { ...rp, skip: ['+x'] });
    flatRoof(b, rect(c, X, pz, 0.9), LO, pl, { ...rp, skip: ['+z', '-z'] });
    if (!cut) flatRoof(b, rect(-X, -c, pz, cz1), LO, pl, { ...rp, skip: ['+z', '-z'] });
    if (cut) { for (const z of [-11.8, -14]) b.box(hx * 2, 0.28, 0.28, wood, { at: [0, HL - 0.35, z], jitter: false }); rim(b, rect(-X, X, Z0, pz), HL, 0.16, 0.45, pale, ['-x', '+x']); }
    else flatRoof(b, rect(-X, X, Z0, pz), HL, pl, rp);
    beamEnds(b, '+z', -9.6, 3.8, Z1 + 0.02, LO - 0.32, 7);
    const ry = LO + 0.33;
    roofRoller(b, [-7.4, ry, 4.8], 0.4); roofRoller(b, [8, ry, -3], 1.4);
    drying(b, [-3.2, ry, 4.6], 2.6, 1.8, tint(P.frescoRed, -0.1)); drying(b, [8.1, ry, -6.6], 2.4, 2.4, P.frescoOchre);
    jars(b, [[1.6, ry, 5.9], [2.3, ry, 5.8], [3, ry, 5.9]], 0.8);

    // ---- the court
    paving(b, rect(-c, c, pz, cz1), 0.1, tint(pale, -0.03), 1.4);
    cisternHead(b, [2.6, 0.16, -1.6], 0, { r: 0.45, h: 0.55, color: pale });
    b.stairs(1.0, LO + 0.3, 5.0, 15, stone, { at: [4.65, 0.1, -3.0], rotY: Math.PI });
    b.collider(1.0, 5, { at: [4.65, 0, -3.0] });
    oilLamp(b, [-1.2, 2.0, pz + 0.12], 2.6);

    // ---- outside: boundary stone of the town, mounting block, oven, donkeys, a stack of sling stones for the guard
    slab(b, rect(-1.5, 1.5, Z1 + 0.1, Z1 + 1.1), 0.05, 0.12, pale);
    slab(b, rect(-9.6, -2.6, Z1 + 0.1, Z1 + 0.65), 0.05, 0.42, stone);
    oilLamp(b, [1.45, 2.0, Z1 + 0.15], 2.5);
    // a low wall of field stone round the front yard
    const lw = new Sheet();
    lw.box(-9, 0, 17.6, 13.4, 1.2, 0.6).box(9, 0, 17.6, 13.4, 1.2, 0.6).box(-15.4, 0, 12.1, 0.6, 1.2, 10.4).box(15.4, 0, 12.1, 0.6, 1.2, 10.4);
    for (const s of [-1, 1]) { lw.box(s * 2.1, 0, 17.6, 0.8, 1.7, 0.9); b.collider(13.4, 0.6, { at: [s * 9, 0, 17.6] }); b.collider(0.6, 10.4, { at: [s * 15.4, 0, 12.1] }); }
    lw.put(b, old);
    const sl = new Sheet();
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) for (let j = 0; j < 3 - k; j++) sl.box(12.6 + (i + k / 2) * 0.32, 0.06 + k * 0.26, 9.6 + (j + k / 2) * 0.32, 0.26, 0.26, 0.26);
    sl.put(b, pale);
    donkey(b, [-6.4, 0.06, 11.4], Math.PI / 2 + 0.2, { panniers: true }); donkey(b, [-3.2, 0.06, 12.2], Math.PI / 2, { panniers: true });
    tabun(b, [-13.4, 0.06, 9.8], 2.4, { r: 0.5, lit: true });
    jars(b, [0, 1, 2, 3, 4].map((i): V3 => [2.6 + i * 0.55, 0.05, Z1 + 0.95]), 0.9);
  },
};
