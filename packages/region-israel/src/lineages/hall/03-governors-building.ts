import { P, donkey, mix, roofRoller, tabun, tint, waterJars, type BuildingDef } from '@ah/kit';
import { Sheet, beamEnds, drying, flatRoof, hole, jars, oilLamp, op, pane, quoins, rect, rim, slab, wall, yard, type Op, type Side, type V3 } from './shared';

export const governorsBuilding: BuildingDef = {
  id: 'governors-building',
  name: 'The king’s building by the gate',
  style: 'Iron Age II, royal building of dressed stone',
  date: 'about 960 BC',
  summary:
    'Officers of the king in the hills, of Jerusalem and later of Israel, work and store supplies in this building beside the town gate. Dressed blocks are kept for the corners, the doors and the tower, with field stone between them and mud brick above. ' +
    'Texts: the First Book of Kings says that Pharaoh burnt Gezer and gave it as a dowry to his daughter, Solomon’s wife, and that Solomon built it anew. No text of the time itself names the builder. ' +
    'Digs: a public building of about 19 by 12 metres stood just west of the gate of Gezer in the 900s BC. Visitors’ books call it Solomon’s palace; its finders say only that it was official. Some scholars put the royal buildings called Solomonic in the 800s BC and not the 900s. In the open view the roof of the rooms behind the court is taken off.',
  materials: ['dressed limestone in headers and stretchers', 'field stone', 'mud brick, plastered', 'cedar and oak beams', 'crushed chalk paving'],
  modelledOn:
    'The building west of the gate at Gezer, called Palace 10,000 by William Dever and fully excavated by Steven Ortiz and Samuel Wolff between 2006 and 2017: at least fifteen small rooms round a court, partly divided by a wall of dressed blocks. The porch and the upper floor are inferred. The volute capitals are not from Gezer, where none has been found, but from Megiddo, Hazor, Samaria and Ramat Rahel, and most of those are later than 900 BC',
  influences: ['phoenician-ashlar', 'volute-capital'],
  lookFor: [
    { label: 'Volute capital', note: 'Two curls rising from a triangle, probably a palm tree made simple. Capitals like this come from royal buildings at Megiddo, Hazor, Samaria and near Jerusalem. None is known from Gezer.', at: [-2.7, 3.3, -3.0] },
    { label: 'Headers and stretchers', note: 'Blocks laid with two short ends and one long side in turn, so that the wall is tied through. The Bible credits masons from Phoenicia, and the fashion is seen on both sides of the border.', at: [9.55, 3.6, -5.0] },
    { label: 'Stair tower', note: 'The model supposes a tower at this corner, covering the gate. It holds the stair to the upper floor.', at: [6.9, 6.2, -2.6] },
    { label: 'Row of long rooms', note: 'Narrow rooms side by side, as wide as a roof beam could cross. They were nearly empty when the building fell; one held a finely cut ivory game board.', at: [-4, 1.2, -13.6] },
    { label: 'Chalk court', note: 'Crushed chalk, wetted and beaten, sets almost like plaster. People from the villages waited here with what they owed.', at: [-3, 0.3, 5] },
  ],
  revisions: [
    { year: -920, note: 'About 925 BC the building was thrown down, in its excavators’ view in the campaign of Pharaoh Shoshenq, the Shishak of the Bible. At Gezer ordinary houses were then built over it. Here it is repaired for the king of Israel instead, which is a supposition: thinner walls, patches of field stone, one capital lost and a lower tower.' },
  ],
  build(b) {
    const cut = b.cutaway, patched = b.since(-920);
    const X = 9.5, Z0 = -17, Z1 = -3, T = 1.1, t = 0.8, LO = 3.6, UP = 6.5, TW = patched ? 7.6 : 9.2;
    const ash = P.melekeLimestone, field = P.fieldStone, plaster = mix(P.mudPlasterLevant, P.limePlasterLevant, 0.35), mud = P.mudBrickCanaan;
    const upper = patched ? mix(mud, plaster, 0.45) : plaster, roof = mix(P.mudPlasterLevant, P.nariChalk, 0.4), wood = P.cedarBeam, chalk = mix(P.nariChalk, P.limePlasterLevant, 0.4), dark = tint(plaster, -0.42);
    const vent = (s: Side, p: number, y: number, w = 0.5, h = 0.7): Op => op(s, p, w, h, y, { reveal: 0.35, color: dark });
    const hs = { manner: 'header-stretcher' as const, course: 0.5, stone: 1.15 };

    yard(b, rect(-15.8, 15.8, -18.2, 18.2), mix(P.mudPlasterLevant, P.nariChalk, 0.3));
    slab(b, rect(-10.4, 10.4, Z1, 13.6), 0.05, 0.05, chalk);
    slab(b, rect(-X + 0.2, X - 0.2, Z0 + 0.2, Z1 - 0.05), 0.05, 0.06, tint(chalk, -0.05));

    // ---- front: ashlar, with the porch between a wall and the tower
    const px0 = -5.4, px1 = 4.2, pz = Z1 - 3.4; // the porch: from px0 to px1, back wall at pz
    wall(b, rect(-X, px0, Z1 - T, Z1), 0, LO, ash, { ...hs, stones: 60, only: ['+z', '+x'], ops: [vent('+z', -7.4, 2.2)] });
    wall(b, rect(px0 - T, px0, pz, Z1 - T), 0, LO, plaster);
    wall(b, rect(px0, px1, pz - t, pz), 0, LO, plaster, { ops: [hole('+z', -0.6, 1.7, 2.4), vent('+z', -3.4, 2.1), vent('+z', 2.4, 2.1)] });
    // piers under volute capitals, and half-capitals against the ends
    const pier = 2.35, px = patched ? [-2.7] : [-2.7, 1.5];
    for (const x of px) { b.voluteCapital(1.25, ash, { at: [x, 0.1, Z1 - 0.45], pier, pierW: 0.62, h: 0.55, t: 0.5 }); b.collider(0.7, 0.7, { at: [x, 0, Z1 - 0.45] }); }
    if (patched) { wall(b, rect(1.1, 1.9, Z1 - 0.8, Z1 - 0.1), 0, LO - 0.7, field, { manner: 'rubble', stones: 24, jitter: false }); }
    slab(b, rect(px0 - 0.2, px1 + 0.2, Z1 - 0.8, Z1 - 0.1), LO - 0.6, 0.42, wood);

    // ---- the tower at the south-east corner, all of dressed stone
    const tr = rect(px1, X + 0.35, -10.2, Z1 + 0.35);
    const th = 1.0, lo = patched ? 5.4 : TW;
    const tow = (r: ReturnType<typeof rect>, only: Side[], ops: Op[] = [], n = 90) => {
      wall(b, r, 0, lo, ash, { ...hs, stones: n, only, ops });
      if (patched) wall(b, r, lo, TW - lo, upper, {});
    };
    tow(rect(tr.x0, tr.x1, tr.z1 - th, tr.z1), ['+z'], [vent('+z', 7, 2.3), vent('+z', 7, 5.0)]);
    tow(rect(tr.x1 - th, tr.x1, tr.z0, tr.z1 - th), ['+x'], [vent('+x', -6.6, 3.1), ...(patched ? [] : [vent('+x', -6.6, 6.6)])], 100);
    tow(rect(tr.x0, tr.x0 + th, tr.z0, tr.z1 - th), ['-x'], [hole('-x', -5.1, 0.9, 1.9), op('-x', -8.6, 0.9, 1.9, LO + 0.35, { through: true })], 70);
    tow(rect(tr.x0 + th, tr.x1 - th, tr.z0, tr.z0 + th), ['-z'], [], 40);
    b.stairs(1.5, 3.0, 4.6, 11, ash, { at: [8.0, 0.1, -6.8] });
    b.collider(1.5, 4.6, { at: [8, 0, -6.8] });
    slab(b, rect(tr.x0 + th, tr.x1 - th, tr.z0 + th, tr.z1 - th), TW - 0.9, 0.25, roof);
    // stepped battlements
    const mer = new Sheet(), W = tr.x1 - tr.x0, D = tr.z1 - tr.z0;
    if (!patched) {
      for (let i = 0; i < 5; i++) for (const z of [tr.z0 + 0.25, tr.z1 - 0.25]) { const x = tr.x0 + 0.45 + ((W - 0.9) * i) / 4; mer.box(x, TW, z, 0.8, 0.4, 0.5).box(x, TW + 0.4, z, 0.4, 0.35, 0.5); }
      for (let i = 1; i < 5; i++) for (const x of [tr.x0 + 0.25, tr.x1 - 0.25]) { const z = tr.z0 + 0.45 + ((D - 0.9) * i) / 5; mer.box(x, TW, z, 0.5, 0.4, 0.8).box(x, TW + 0.4, z, 0.5, 0.35, 0.4); }
      mer.put(b, ash);
    } else rim(b, tr, TW, 0.35, 0.4, upper);

    // ---- sides and back: rubble between dressed corners, brick above
    const rb = { manner: 'rubble' as const, stones: 56 };
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), 0, LO, field, { ...rb, only: ['-x'], ops: [vent('-x', -13, 2.2), vent('-x', -8, 2.2)] });
    wall(b, rect(X - T, X, Z0 + T, tr.z0), 0, LO, field, { ...rb, stones: 26, only: ['+x'], ops: [vent('+x', -13, 2.2)] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, LO, field, { ...rb, stones: 76, only: ['-z'], ops: [-6.5, -2.2, 2.2, 6.5].map((p) => vent('-z', p, 2.2)) });
    quoins(b, -X, Z0, -1, -1, LO, ash);
    quoins(b, X, Z0, 1, -1, LO, ash);
    quoins(b, -X, Z1, -1, 1, LO, ash);

    // ---- inside: a broad room behind the porch, then four long rooms side by side
    const lz = -11.2;
    wall(b, rect(-X + T, X - T, lz - t, lz), 0, LO, plaster, { ops: [-6.4, -2.0, 2.0, 6.4].map((p) => hole('+z', p, 0.95, 1.9)) });
    for (const x of [-4.2, 0, 4.2]) wall(b, rect(x - 0.35, x + 0.35, Z0 + T, lz - t), 0, LO, plaster);
    wall(b, rect(-5.7, -5.0, lz, pz - t), 0, LO, plaster, { ops: [hole('+x', -9.2, 0.95, 1.9)] });
    const store: V3[] = [];
    for (let i = 0; i < 5; i++) store.push([-7.9, 0.11, -15.2 + i * 0.72], [-3.6, 0.11, -15.2 + i * 0.72], [7.7, 0.11, -15.2 + i * 0.72]);
    jars(b, store, 0.95, P.mudBrickCanaan);
    slab(b, rect(0.6, 1.4, -15.6, -12.4), 0.1, 0.5, ash);
    slab(b, rect(2.8, 3.6, -15.6, -12.4), 0.1, 0.5, ash);

    // ---- the upper floor: mud brick, plastered, over the west side and behind the porch; terraces round it
    const y0 = LO + 0.3;
    const ur = rect(-X, px1, -11.6, Z1);
    slab(b, rect(-X, px1, -11.6, Z1), LO, 0.3, wood);
    const u = 0.75;
    wall(b, rect(ur.x0, ur.x1, ur.z1 - u, ur.z1), y0, UP - y0, upper, { ops: [-7.4, -4.0, -0.6, 2.6].map((p) => op('+z', p, 0.8, 1.0, 1.0, { color: dark })) });
    wall(b, rect(ur.x0, ur.x1, ur.z0, ur.z0 + u), y0, UP - y0, upper, { ops: [op('-z', -6.5, 0.9, 1.9, 0.03, { color: wood }), vent('-z', -2.6, 1.3), vent('-z', 1.4, 1.3)] });
    wall(b, rect(ur.x0, ur.x0 + u, ur.z0 + u, ur.z1 - u), y0, UP - y0, upper, { ops: [-9.4, -5.6].map((p) => vent('-x', p, 1.2, 0.7, 0.9)) });
    wall(b, rect(ur.x1 - u, ur.x1, ur.z0 + u, tr.z0), y0, UP - y0, upper);
    flatRoof(b, rect(ur.x0, ur.x1 - 0.01, ur.z0, ur.z1), UP, upper, { top: roof, parapet: 0.4, pt: 0.35 });
    beamEnds(b, '+z', -8.8, 3.4, Z1, UP - 0.28, 9, wood);
    if (patched) {
      const pch = new Sheet();
      pch.on('+z', Z1, [[-9.3, 4.2], [-8.1, 4.0], [-7.9, 5.0], [-9.0, 5.5]]).on('+z', Z1, [[0.4, 4.0], [1.6, 4.1], [1.5, 4.7], [0.5, 4.9]]).on('-x', -X, [[-9, 4.2], [-6.8, 4.1], [-7.1, 5.2], [-8.7, 5.4]]).on('-z', -11.6, [[-1.4, 4.2], [0.3, 4.1], [0.1, 5.4], [-1.2, 5.6]]);
      pch.put(b, tint(mud, -0.06));
    }
    // the low back range
    if (cut) { for (const x of [-6.5, -2.1, 2.1, 6.5]) b.box(0.24, 0.24, lz - Z0 - T, wood, { at: [x + 0.8, LO - 0.26, (Z0 + T + lz) / 2], jitter: false }); rim(b, rect(-X, X, Z0, -11.6), LO, 0.12, 0.4, ash, ['+z']); }
    else { flatRoof(b, rect(-X, X, Z0, -11.61), LO, plaster, { top: roof, parapet: 0.45, pt: 0.35, skip: ['+z'] }); roofRoller(b, [-3.4, LO + 0.33, -14.4], 0.5); drying(b, [4.6, LO + 0.33, -14.2], 2.4, 2.0, P.frescoOchre); }
    if (cut) slab(b, rect(px1, X - T, -11.6, tr.z0), LO - 0.02, 0.3, roof);
    else slab(b, rect(px1, X, -11.62, tr.z0), LO, 0.33, roof);
    roofRoller(b, [-6.6, UP + 0.33, -7.4], 1.0);
    jars(b, [[2.9, UP + 0.33, -10.4], [2.2, UP + 0.33, -10.5]], 0.8);

    // ---- doors, lamps, the seat of the officer in the porch
    b.box(0.82, 2.3, 0.1, wood, { at: [-1.4, 0.1, pz - t - 0.4], rotY: 1.35, jitter: false });
    slab(b, rect(px0, px1, pz, pz + 0.55), 0.1, 0.42, ash);
    b.box(0.7, 0.45, 0.65, wood, { at: [3.1, 0.52, pz + 0.34], jitter: false });
    slab(b, rect(-1.5, 0.3, pz, pz + 0.56), 0.1, 0.43, chalk);
    oilLamp(b, [2.0, 0.54, pz + 0.25], 2.5);
    oilLamp(b, [px1 - 0.1, 2.1, Z1 + 0.5], 2.4);

    // ---- the court: low wall with a gate towards the street, scale stone, oven, donkeys, jars
    const cw = { manner: 'rubble' as const, stones: 30 };
    const cr = 13.4;
    wall(b, rect(-10.6, -1.7, cr, cr + 0.6), 0, 1.6, field, { ...cw, only: ['+z'] });
    wall(b, rect(1.7, 10.6, cr, cr + 0.6), 0, 1.6, field, { ...cw, only: ['+z'] });
    wall(b, rect(-10.6, -10.0, Z1, cr), 0, 1.6, field, { ...cw, only: ['-x'] });
    wall(b, rect(10.0, 10.6, Z1 + 0.35, cr), 0, 1.6, field, { ...cw, only: ['+x'] });
    b.sym((s) => { slab(b, s < 0 ? rect(-2.4, -1.5, cr - 0.15, cr + 0.75) : rect(1.5, 2.4, cr - 0.15, cr + 0.75), 0, 2.3, ash); });
    slab(b, rect(-1.5, 1.5, cr, cr + 0.6), 0.06, 0.08, ash);
    b.cyl(0.55, 0.7, ash, { at: [-6.2, 0.1, 3.4], segs: 9 });
    b.loose(() => {
      b.beam([-6.2, 0.8, 3.4], [-6.2, 2.1, 3.4], 0.1, 0.1, wood);
      b.beam([-7.0, 2.1, 3.4], [-5.4, 2.1, 3.4], 0.08, 0.08, wood);
      for (const s of [-1, 1]) { b.beam([-6.2 + s * 0.78, 2.1, 3.4], [-6.2 + s * 0.78, 1.45, 3.4], 0.03, 0.03, P.linenSail); b.cyl(0.24, 0.08, P.bronze, { at: [-6.2 + s * 0.78, 1.38, 3.4], segs: 7 }); }
    });
    jars(b, [0, 1, 2, 3, 4, 5].map((i): V3 => [-8.8 + (i % 2) * 0.55, 0.1, -0.6 + i * 0.5]), 0.95);
    waterJars(b, [8.9, 0.1, 1.2], -Math.PI / 2, { n: 2 });
    tabun(b, [8.6, 0.1, 11.2], -2.2, { r: 0.5, lit: true });
    const sacks = new Sheet();
    for (let i = 0; i < 7; i++) sacks.box(-7.6 + (i % 4) * 0.75 + (i > 3 ? 0.35 : 0), 0.1 + (i > 3 ? 0.4 : 0), 8.6 + (i % 2) * 0.08, 0.66, 0.4, 0.5);
    b.loose(() => { sacks.put(b, tint(P.linenSail, -0.12)); });
    donkey(b, [2.4, 0.1, 6.4], Math.PI + 0.3, { panniers: true });
    donkey(b, [4.8, 0.1, 7.6], Math.PI - 0.2, { panniers: true });
  },
};
