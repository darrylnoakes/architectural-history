import { P, camel, cisternHead, donkey, mix, roofRoller, tabun, tint, waterJars, type BuildingDef } from '@ah/kit';
import { Sheet, beamEnds, drying, flatRoof, hole, jars, oilLamp, op, paving, rect, slab, strokes, wall, yard, type Op, type Rect, type Side, type V3 } from './shared';

export const assyrianResidency: BuildingDef = {
  id: 'assyrian-residency',
  name: 'House of an Assyrian official',
  style: 'Iron Age III, Assyrian court house',
  date: 'about 690 BC',
  summary:
    'An official of the king of Assyria governs the district from this house, collects its dues and has contracts written on clay. It is laid out the Assyrian way: rooms on all four sides of an open court, and a reception room behind a wide doorway between two stub towers. ' +
    'Texts: two clay tablets found at Gezer, dated 651 and 649 BC, record sales of property in Assyrian law and script. They name a mayor, probably of this town, who has an Egyptian name. The other names are mostly Mesopotamian or Aramaic, and one, Netanyahu, is Hebrew. ' +
    'Digs: no building at Gezer is known for certain to have been the official’s house. The plan is borrowed from Megiddo. In the open view the roofs of the reception room and the bathroom are taken off.',
  materials: ['mud brick on field stone', 'white lime plaster', 'dark paint at the foot of the walls', 'baked brick floors', 'timber and earth roofs'],
  modelledOn:
    'The houses with open courts of stratum III at Megiddo, seat of an Assyrian province, and the houses of officials in Assyria itself, at about half their size. The stepped battlements are known from Assyrian reliefs, not from a dig in this country',
  influences: ['assyrian-court'],
  lookFor: [
    { label: 'Open court', note: 'The square court takes up the middle of the house, and every range opens to it. Local houses had a yard to one side. This plan arrived with the empire.', at: [0, 0.4, 1.5] },
    { label: 'Doorway between stub towers', note: 'The widest door of the house, framed by two short towers. It told a visitor where the man of rank sat.', at: [0, 4.4, -4.6] },
    { label: 'Reception room', note: 'A long room entered from its broad side, with a floor of baked brick and a niche opposite the door for the official’s seat.', at: [0, 1.6, -12.0] },
    { label: 'Bathroom', note: 'A small room sealed with plaster and brick, with a niche for the washing and a drain running out through the wall. Such rooms stand beside the reception room in houses all over Assyria.', at: [9, 1.0, -9.2] },
    { label: 'Dark band', note: 'The foot of a white wall was often painted black or dark red, which hid the splashes of winter rain.', at: [-8, 0.5, 9.05] },
    { label: 'Clay tablets', note: 'Contracts were pressed into damp clay and often put in a clay envelope with the text again outside. The marks here are strokes only.', at: [-8.0, 1.1, -3.0] },
  ],
  build(b) {
    const cut = b.cutaway;
    const X = 12, Z0 = -17, Z1 = 9, T = 1.4, t = 1.0, LO = 4.0, RC = 5.4, ST = 6.9;
    const white = P.limePlasterLevant, dark = mix(P.basaltGalilee, P.frescoRed, 0.12), roof = mix(P.mudPlasterLevant, P.nariChalk, 0.35), wood = P.cedarBeam, foot = P.fieldStone, brick = P.mudBrickCanaan, shade = tint(white, -0.5), baked = mix(brick, P.frescoRed, 0.2);
    const vent = (s: Side, p: number, y = 2.7, w = 0.5, h = 0.65): Op => op(s, p, w, h, y, { reveal: 0.4, color: shade });

    yard(b, rect(-15.6, 15.6, -18.4, 18.4), mix(P.mudPlasterLevant, P.nariChalk, 0.4));
    slab(b, rect(-X + 0.2, X - 0.2, Z0 + 0.2, Z1 - 0.2), 0, 0.08, tint(P.mudPlasterLevant, 0.03));

    // ---- outer walls
    const D = 2.6; // the street door
    wall(b, rect(-X, X, Z1 - T, Z1), 0, LO, white, { ops: [hole('+z', D, 1.8, 2.6), vent('+z', -8.5), vent('+z', -4), vent('+z', 8.5)] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, LO, white, { ops: [-8, -2.6, 2.6, 8].map((p) => vent('-z', p)) });
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), 0, LO, white, { ops: [-13, -7, -1, 5].map((p) => vent('-x', p)) });
    wall(b, rect(X - T, X, Z0 + T, Z1 - T), 0, LO, white, { ops: [-13, -4, 1, 5].map((p) => vent('+x', p)) });
    const band = (r: Rect) => slab(b, r, 0, 0.95, dark);
    const e = 0.04;
    for (const [r, stone] of [[rect(-X - e, D - 0.9, Z1 - 0.1, Z1 + e), 1], [rect(D + 0.9, X + e, Z1 - 0.1, Z1 + e), 1], [rect(-X - e, X + e, Z0 - e, Z0 + 0.1), 1], [rect(-X - e, -X + 0.1, Z0 + 0.1, Z1 - 0.1), 1], [rect(X - 0.1, X + e, Z0 + 0.1, Z1 - 0.1), 1]] as const) if (stone) band(r);
    // shallow buttresses, in the manner of Mesopotamia
    const bt = new Sheet(), bf = new Sheet();
    const but = (x: number, z: number, along: 'x' | 'z') => { const w = along === 'x' ? 1.3 : 0.4, d = along === 'x' ? 0.4 : 1.3; bt.box(x, 0.95, z, w, LO - 0.95, d); bf.box(x, 0, z, w + 0.08, 0.95, d + 0.08); };
    for (const x of [-11.3, -6.2, -1.5, 6.1, 11.3]) but(x, Z1 + 0.05, 'x');
    for (const x of [-11.3, -5.3, 0, 5.3, 11.3]) but(x, Z0 - 0.05, 'x');
    for (const z of [-10, -4, 2]) for (const s of [-1, 1]) but(s * (X + 0.05), z, 'z');
    bt.put(b, white); bf.put(b, dark);

    // ---- court walls
    const c = 5, zb = -5, zf = 5.2; // court: |x| < c, zb < z < zf
    wall(b, rect(-c - t, c + t, zf, zf + t), 0, LO, white, { ops: [hole('-z', D, 1.8, 2.5), hole('-z', -3.4, 1.0, 2.0)] });
    wall(b, rect(-c - t, -c, zb, zf), 0, LO, white, { ops: [hole('+x', 3, 1.1, 2.1), hole('+x', -1.6, 1.1, 2.1)] });
    wall(b, rect(c, c + t, zb, zf), 0, LO, white, { ops: [hole('-x', 3, 1.1, 2.1), hole('-x', -1.6, 1.1, 2.1)] });
    for (const x of [-0.6]) wall(b, rect(x - 0.4, x + 0.4, zf + t, Z1 - T), 0, LO, white);
    for (const s of [-1, 1]) wall(b, s < 0 ? rect(-X + T, -c - t, 0.6, 1.3) : rect(c + t, X - T, 0.6, 1.3), 0, LO, white);

    // ---- the reception room, its doorway and the stub towers
    const rx = 6.4, rz0 = -12.6, rz1 = zb - 1.4;
    wall(b, rect(-rx - t, rx + t, rz1, zb), 0, RC, white, { ops: [hole('+z', 0, 3.4, 3.7)] });
    b.box(3.9, 0.36, 1.5, wood, { at: [0, 3.7, (rz1 + zb) / 2], jitter: false });
    wall(b, rect(-rx - t, rx + t, rz0 - t, rz0), 0, RC, white, { ops: [hole('+z', -4.6, 1.0, 2.0), op('+z', 0, 2.0, 2.8, 0, { reveal: 0.55, color: tint(white, -0.1) })] });
    wall(b, rect(-rx - t, -rx, rz0, rz1), 0, RC, white, { ops: [hole('-x', -9.4, 1.0, 2.0)] });
    wall(b, rect(rx, rx + t, rz0, rz1), 0, RC, white, { ops: [hole('+x', -9.4, 1.0, 2.0)] });
    b.sym((s) => {
      const r = s < 0 ? rect(-4.3, -1.75, zb, zb + 1.7) : rect(1.75, 4.3, zb, zb + 1.7);
      slab(b, r, 0.9, ST - 0.9, white);
      slab(b, rect(r.x0 - e, r.x1 + e, r.z0, r.z1 + e), 0, 0.95, dark);
      b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] });
    });
    // the tower heads run back over the wall, with stepped battlements
    const mer = new Sheet();
    const merlons = (r: Rect, y: number, n: number, m: number) => {
      const put = (x: number, z: number, ax: boolean) => mer.box(x, y, z, ax ? 0.62 : 0.4, 0.34, ax ? 0.4 : 0.62).box(x, y + 0.34, z, ax ? 0.3 : 0.4, 0.3, ax ? 0.4 : 0.3);
      for (let i = 0; i < n; i++) { const x = r.x0 + 0.31 + ((r.x1 - r.x0 - 0.62) * i) / (n - 1); put(x, r.z0 + 0.2, true); put(x, r.z1 - 0.2, true); }
      for (let i = 1; i < m; i++) { const z = r.z0 + 0.31 + ((r.z1 - r.z0 - 0.62) * i) / m; put(r.x0 + 0.2, z, false); put(r.x1 - 0.2, z, false); }
    };
    b.sym((s) => { const r = s < 0 ? rect(-4.3, -1.75, rz1, zb + 1.7) : rect(1.75, 4.3, rz1, zb + 1.7); slab(b, rect(r.x0, r.x1, r.z0, zb), RC, ST - RC, white); merlons(r, ST, 3, 3); });
    // the street door has its own low towers
    b.sym((s) => { const x = D + s * 1.75; slab(b, rect(x - 0.75, x + 0.75, Z1 - T, Z1 + 0.5), 0.9, 4.4, white); slab(b, rect(x - 0.79, x + 0.79, Z1, Z1 + 0.54), 0, 0.95, dark); merlons(rect(x - 0.75, x + 0.75, Z1 - T, Z1 + 0.5), 5.3, 2, 2); });
    b.box(2.3, 0.34, T + 0.2, wood, { at: [D, 2.6, Z1 - T / 2 + 0.05], jitter: false });
    mer.put(b, white);
    // floors
    const fl = paving;
    fl(b, rect(-rx, rx, rz0, rz1), 0.08, baked, 0.9);
    slab(b, rect(-1.6, 1.6, rz0, rz0 + 1.5), 0.14, 0.24, white);
    b.box(0.85, 0.45, 0.7, wood, { at: [0, 0.38, rz0 + 0.5], jitter: false });
    b.box(0.85, 0.75, 0.12, wood, { at: [0, 0.83, rz0 + 0.16], jitter: false });
    slab(b, rect(-rx, rx, rz0, rz0 + 0.04), 2.95, 0.16, P.egyptianBlue);
    slab(b, rect(-rx, rx, rz0, rz0 + 0.04), 3.2, 0.16, P.frescoRed);
    oilLamp(b, [-2.2, 0.95, rz0 + 0.5], 2.8); b.box(0.2, 0.85, 0.2, P.bronze, { at: [-2.2, 0.1, rz0 + 0.5], jitter: false });
    oilLamp(b, [2.2, 0.95, rz0 + 0.5], 2.8); b.box(0.2, 0.85, 0.2, P.bronze, { at: [2.2, 0.1, rz0 + 0.5], jitter: false });

    // ---- the bathroom, east of the reception room; its drain runs out through the wall
    const bz0 = -11.4, bz1 = -6.6;
    wall(b, rect(rx + t, X - T, bz1, bz1 + 0.7), 0, LO, white);
    wall(b, rect(rx + t, X - T, bz0 - 0.7, bz0), 0, LO, white);
    paving(b, rect(rx + t, X - T, bz0, bz1), 0.08, baked, 0.7);
    slab(b, rect(8.1, 9.9, bz0 + 1.1, bz0 + 2.7), 0.14, 0.05, white);
    b.cyl(0.16, 0.03, tint(brick, -0.5), { at: [9.0, 0.19, bz0 + 1.9], segs: 8, jitter: false });
    slab(b, rect(X - T, X + 1.3, bz0 + 1.75, bz0 + 2.05), 0.02, 0.06, foot);
    jars(b, [[7.9, 0.14, -7.2], [8.5, 0.14, -7.1]], 0.95);
    // rooms behind
    wall(b, rect(-2.8, -2.0, Z0 + T, rz0 - t), 0, LO, white);
    jars(b, [0, 1, 2, 3, 4, 5, 6, 7].map((i): V3 => [-1.2 + i * 0.7, 0.08, -15.2 + (i % 2) * 0.3]), 0.95);
    // the scribe's room in the west range: a table, tablets, a shelf
    b.loose(() => {
      b.box(1.6, 0.08, 0.7, wood, { at: [-8.2, 0.78, -3.0], jitter: false });
      b.sym((s) => b.box(0.1, 0.7, 0.6, wood, { at: [-8.2 + s * 0.65, 0.08, -3.0], jitter: false }));
      for (const x of [-8.7, -8.2, -7.75]) { b.box(0.3, 0.07, 0.38, brick, { at: [x, 0.86, -3.0], jitter: false }); }
    });

    // ---- roofs
    const rp = { top: roof, pt: 0.35, parapet: 0.45 };
    flatRoof(b, rect(-X, X, zf, Z1), LO, white, rp);
    b.sym((s) => flatRoof(b, s < 0 ? rect(-X, -c, -6.4, zf) : rect(c, X, -6.4, zf), LO, white, { ...rp, skip: ['+z'] }));
    slab(b, rect(-X, X, Z0, rz0 - t), LO, 0.3, cut ? white : white);
    slab(b, rect(-X + 0.3, X - 0.3, Z0 + 0.3, rz0 - t), LO + 0.3, 0.03, roof);
    const par = new Sheet();
    par.box(0, LO + 0.3, Z0 + 0.18, X * 2, 0.45, 0.36);
    for (const s of [-1, 1]) par.box(s * (X - 0.18), LO + 0.3, (Z0 + 0.36 - 6.4) / 2, 0.36, 0.45, -6.4 - Z0 - 0.36);
    par.put(b, white);
    slab(b, rect(-X, -rx - t, rz0 - t, -6.4), LO, 0.33, roof);
    if (cut) for (const z of [-8.4, -10.6]) b.box(rx * 2, 0.26, 0.26, wood, { at: [0, RC - 0.35, z], jitter: false });
    else { flatRoof(b, rect(-rx - t, rx + t, rz0 - t, rz1), RC, white, { ...rp, skip: ['+z'] }); slab(b, rect(rx + t, X, rz0 - t, -6.4), LO, 0.33, roof); }
    beamEnds(b, '-z', -10.6, 10.6, Z0, LO - 0.35, 9);
    beamEnds(b, '+z', -10, -0.8, Z1, LO - 0.35, 4);
    const ry = LO + 0.33;
    roofRoller(b, [-8.5, ry, 2], 0.7); roofRoller(b, [4, ry, 7.2], 1.8);
    drying(b, [8.6, ry, 1.6], 2.4, 3.0, P.frescoOchre); drying(b, [-8.6, ry, -2.4], 2.4, 1.8, tint(P.frescoRed, -0.06));
    jars(b, [[-9.8, ry, 7.9], [-9.1, ry, 8], [-8.4, ry, 7.9]], 0.8);
    // a stair in the court to the roof
    b.stairs(1.1, LO + 0.3, 5.4, 16, tint(white, -0.03), { at: [4.4, 0.08, 1.4], rotY: Math.PI });
    b.collider(1.1, 5.4, { at: [4.4, 0, 1.4] });

    // ---- the court
    paving(b, rect(-c, c, zb, zf), 0.08, mix(P.nariChalk, white, 0.3), 1.6);
    cisternHead(b, [-2.6, 0.14, 2.2], 0.3, { r: 0.42, h: 0.5, color: P.mizziLimestone });
    waterJars(b, [-4.4, 0.14, -2.9], Math.PI / 2, { n: 2 });
    b.box(1.0, 0.5, 1.4, baked, { at: [0, 0.14, 0], jitter: false });
    b.box(1.2, 0.1, 1.6, white, { at: [0, 0.64, 0], jitter: false });

    // ---- before the house: a stone with strokes, a train with tribute, oven and fodder
    slab(b, rect(D - 1.3, D + 1.3, Z1, Z1 + 1.1), 0.04, 0.1, foot);
    b.extrude([[-0.5, 0], [0.5, 0], [0.5, 1.7], [0.35, 1.98], [0, 2.1], [-0.35, 1.98], [-0.5, 1.7]], 0.3, P.basaltGalilee, { at: [-3.6, 0.3, 11.4], jitter: false });
    slab(b, rect(-4.4, -2.8, 11, 12.1), 0.04, 0.28, foot);
    strokes(b, 0.8, 4, 0.26, tint(P.basaltGalilee, 0.2), [-3.6, 0.5, 11.7]);
    oilLamp(b, [D - 1.0, 2.0, Z1 + 0.6], 2.4);
    camel(b, [8.8, 0.06, 13.2], -Math.PI / 2 + 0.2);
    donkey(b, [4.4, 0.06, 14.2], -Math.PI / 2, { panniers: true });
    donkey(b, [1.2, 0.06, 14.6], -Math.PI / 2 - 0.15, { panniers: true });
    jars(b, [0, 1, 2, 3].map((i): V3 => [6.2 + (i % 2) * 0.55, 0.06, 10.2 + (i >> 1) * 0.6]), 0.95);
    tabun(b, [-12.6, 0.06, 12.6], 2, { r: 0.5, lit: true });
    b.loose(() => { b.blob(0.9, P.frescoOchre, { at: [-9.2, 0.25, 12.8], stretch: [1.4, 0.6, 1], detail: 0 }); });
  },
};
