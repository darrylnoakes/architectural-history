import { P, cisternHead, donkey, mix, oliveTree, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { beamEnds, drying, flatRoof, hole, jar, jars, oilLamp, op, paving, post, rect, rim, slab, wall, yard, type Op, type Rect, type Side, type V3 } from './shared';

export const rulerPalace: BuildingDef = {
  id: 'ruler-palace',
  name: 'House of the town’s ruler',
  style: 'Middle Bronze Age, Canaanite palace round a court',
  date: 'about 1700 BC',
  summary:
    'The ruler of a walled Canaanite town lives here with his household, his stores and his scribe, if he has one, and rules in his own name. Thick mud-brick walls on stone footings are plastered and whitewashed; the rooms stand round a paved court, and a porch on two wooden columns leads to the hall where he sits. ' +
    'Texts: Egyptian lists of the 1800s BC name rulers of towns in this country, and none of them is certainly Gezer. The name of the man who sat here is not known. ' +
    'Digs: parts of a large building of this time were found on the mound of Gezer, too little to give a plan. The plan here follows palaces dug at other towns. In the open view the roofs of the hall and the stores are taken off.',
  materials: ['mud brick on field stone', 'lime plaster and whitewash', 'red earth paint', 'cedar and local timber', 'earth roofs'],
  modelledOn:
    'No single building: the general plan of Middle Bronze Age palaces in Canaan, above all those of Aphek, 25 km to the north, and Lachish. Both were larger than this one, and parts of both are still not dug. The upper floor, the columns’ colour and the painted band are inferred',
  influences: [],
  lookFor: [
    { label: 'Court', note: 'The rooms take their light and air from the court, laid with lime plaster. People wait here, grain is measured and bread is baked.', at: [0, 0.6, 5.5] },
    { label: 'Porch on two columns', note: 'Two columns of cedar on stone bases mark the way to the hall. Cedar came from Lebanon, by sea to the coast and then by cart or donkey, so it showed what a house could afford.', at: [2.2, 3.0, -3.4] },
    { label: 'Hall', note: 'A bench of brick and plaster runs along the walls, with a higher seat in the middle of the back wall. Here the ruler heard cases and received messengers.', at: [0, 1.5, -13.4] },
    { label: 'Stores', note: 'Rows of tall jars for wine, oil and grain, each about as much as a man could carry. What the town paid its ruler was paid in such things: there was no money.', at: [10.6, 1.2, -2.0] },
    { label: 'Walls of mud brick', note: 'They are 1.6 metres thick on a stone footing that keeps the damp out. The whitewash is renewed after the winter rain, which would otherwise wash the brick away.', at: [-15.05, 2.4, 6.0] },
    { label: 'Upper floor', note: 'A stair in the west range climbs to the rooms of the family. Thick walls and stair wells are the evidence for upper floors; the rooms themselves have never survived.', at: [-11, 5.6, -9] },
  ],
  build(b) {
    const cut = b.cutaway;
    const X = 15, Z0 = -16, Z1 = 16, T = 1.6, t = 1.15;
    const white = P.limePlasterLevant, foot = P.fieldStone, dirt = P.mudPlasterLevant, red = P.frescoRed, wood = P.cedarBeam;
    const roof = mix(dirt, P.nariChalk, 0.35);
    const LO = 3.7, HALL = 5.3, UP = 6.9;
    // court, side ranges, back range
    const cx = 6.6, cz0 = -3.4, cz1 = 9.8, hz = -7.2;
    const base = { manner: 'rubble' as const, stones: 46, upper: { from: 0.65, color: white } };
    const vent = (s: Side, p: number, y: number): Op => op(s, p, 0.55, 0.65, y, { reveal: 0.4, color: tint(white, -0.55) });

    yard(b, rect(-X - 1, X + 1, Z1 - 0.2, 18.8), mix(dirt, P.nariChalk, 0.5));
    slab(b, rect(-X + 0.3, X - 0.3, Z0 + 0.3, Z1 - 0.3), 0, 0.06, tint(dirt, 0.04));

    // ---- outer walls
    const gate = 1.0;
    wall(b, rect(-X, X, Z1 - T, Z1), 0, LO, foot, { ...base, only: ['+z'], stones: 60, ops: [hole('+z', gate, 1.9, 2.6), ...[-11, -6.5, 7, 11.5].map((p) => vent('+z', p, 2.6))] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, HALL, foot, { ...base, only: ['-z'], stones: 60, ops: [-4, 0, 4].map((p) => vent('-z', p, 4.0)) });
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), 0, LO, foot, { ...base, only: ['-x'], stones: 56, ops: [-9, -3, 3, 9].map((p) => vent('-x', p, 2.6)) });
    wall(b, rect(X - T, X, Z0 + T, Z1 - T), 0, LO, foot, { ...base, only: ['+x'], stones: 56, ops: [-11, -5, 1, 7].map((p) => vent('+x', p, 2.6)) });
    // the red band, painted a little above the footing
    const band = (r: Rect) => slab(b, r, 1.05, 0.32, red);
    band(rect(-X - 0.03, gate - 1.15, Z1 - 0.1, Z1 + 0.03));
    band(rect(gate + 1.15, X + 0.03, Z1 - 0.1, Z1 + 0.03));
    band(rect(-X - 0.03, X + 0.03, Z0 - 0.03, Z0 + 0.1));
    for (const s of [-1, 1]) band(s < 0 ? rect(-X - 0.03, -X + 0.1, Z0 + 0.1, Z1 - 0.1) : rect(X - 0.1, X + 0.03, Z0 + 0.1, Z1 - 0.1));

    // ---- walls round the court and between the rooms
    const inX = X - T, inZ0 = Z0 + T, inZ1 = Z1 - T;
    wall(b, rect(-inX, inX, cz1, cz1 + t), 0, LO, white, { ops: [hole('-z', gate, 1.9, 2.5), hole('-z', -9.8, 1.0, 1.9), hole('-z', 10.2, 1.0, 1.9)] });
    for (const x of [-3.2, 4.2]) wall(b, rect(x - 0.45, x + 0.45, cz1 + t, inZ1), 0, LO, white, { ops: [hole('+x', 12.6, 1.0, 1.9)] });
    wall(b, rect(-cx - t, -cx, inZ0, cz1), 0, HALL, white, { ops: [hole('+x', 6.6, 1.1, 2.0), hole('+x', -1.2, 1.1, 2.0), hole('+x', -5.2, 1.0, 2.0), op('+x', 2.8, 0.7, 0.8, 4.0, { color: tint(white, -0.55) })] });
    wall(b, rect(cx, cx + t, inZ0, cz1), 0, LO, white, { ops: [hole('-x', 6.6, 1.1, 2.0), hole('-x', 0.4, 1.1, 2.0), hole('-x', -11, 1.0, 1.9)] });
    wall(b, rect(cx, cx + t, inZ0, hz), LO, HALL - LO, white);
    wall(b, rect(-cx, cx, hz, hz + t), 0, HALL, white, { ops: [hole('+z', 0, 2.2, 2.9), vent('+z', -4.4, 3.8), vent('+z', 4.4, 3.8)] });
    // west range: rooms and the stair; east range: two long stores
    for (const z of [-8.2, 1.2, 4.6]) wall(b, rect(-inX, -cx - t, z - 0.4, z + 0.4), 0, LO, white, { ops: z > 4 ? [] : [hole('+z', -10.6, 1.0, 1.9)] });
    for (const z of [-7.6, 3.2]) wall(b, rect(cx + t, inX, z - 0.4, z + 0.4), 0, LO, white);

    // ---- the upper floor over the west range and its roofs
    const up = rect(-X, -cx, Z0, 1.6);
    wall(b, rect(up.x0, up.x1, up.z0, up.z0 + 0.8), LO, UP - LO, white, { ops: [vent('-z', -10.8, 5.0)] });
    wall(b, rect(up.x0, up.x1, up.z1 - 0.8, up.z1), LO, UP - LO, white, { ops: [op('+z', -9.4, 1.0, 2.0, 0.05, { color: wood })] });
    wall(b, rect(up.x0, up.x0 + 0.8, up.z0 + 0.8, up.z1 - 0.8), LO, UP - LO, white, { ops: [-11, -6, -1.5].map((p) => vent('-x', p, 1.4)) });
    wall(b, rect(up.x1 - 0.8, up.x1, up.z0 + 0.8, up.z1 - 0.8), LO, UP - LO, white, { ops: [-1.0].map((p) => op('+x', p, 0.9, 1.0, 1.7, { color: tint(white, -0.55) })) });
    slab(b, rect(up.x0 + 0.1, up.x1 - 0.1, up.z0 + 0.1, up.z1 - 0.1), LO, 0.12, dirt);
    flatRoof(b, up, UP, white, { top: roof, parapet: 0.45, pt: 0.4 });
    beamEnds(b, '-x', -13.5, 0, -X, UP - 0.25, 8);
    beamEnds(b, '+z', -13.6, -7.6, 1.6, UP - 0.25, 5);
    // terrace over the rest of the west range, the front range, the stores
    flatRoof(b, rect(-X, -cx, 1.6, Z1), LO, white, { top: roof, skip: ['-z', '+x'], pt: 0.4 });
    flatRoof(b, rect(-cx, X, cz1, Z1), LO, white, { top: roof, skip: ['-x'], pt: 0.4 });
    slab(b, rect(-cx - 0.4, -cx, 1.6, cz1), LO + 0.3, 0.45, white);
    beamEnds(b, '+z', -13.5, 13.5, Z1, LO - 0.3, 13);
    if (cut) for (const z of [-7.6, 3.2]) b.beam([cx + t, LO - 0.15, z + 1.6], [inX, LO - 0.15, z + 1.6], 0.24, 0.24, wood);
    else flatRoof(b, rect(cx, X, Z0, cz1), LO, white, { top: roof, skip: ['-z', '+z'], pt: 0.4 });

    // ---- the porch and the hall
    for (const x of [-2.2, 2.2]) { post(b, [x, 0.06, cz0], LO - 0.1, 0.3, red, { head: wood }); b.collider(0.7, 0.7, { at: [x, 0, cz0] }); }
    b.box(cx * 2, 0.36, 0.5, wood, { at: [0, LO - 0.04, cz0], jitter: false });
    slab(b, rect(-cx, cx, hz + t, cz0 + 0.45), LO + 0.32, 0.26, white);
    slab(b, rect(-cx, cx, hz + t, cz0 + 0.4), LO + 0.58, 0.03, roof);
    slab(b, rect(-cx, cx, hz + t, hz + t + 0.05), 0.06, 0.9, red);
    slab(b, rect(-1.35, 1.35, hz + t, hz + t + 0.07), 0.06, 0.96, white);
    if (cut) for (const z of [-9.4, -11.8]) b.box(cx * 2, 0.3, 0.3, wood, { at: [0, HALL - 0.45, z], jitter: false });
    else { flatRoof(b, rect(-cx - 0.01, X, Z0, hz + t), HALL, white, { top: roof, pt: 0.4, skip: ['-x'] }); }
    if (cut) rim(b, rect(-cx, cx, Z0, hz + t), HALL, 0.25, 0.5, white, ['-x', '+x']);
    slab(b, rect(-cx, cx, inZ0, hz), 0.06, 0.03, tint(white, -0.05));
    for (const s of [-1, 1]) slab(b, s < 0 ? rect(-cx, -cx + 0.7, inZ0, hz) : rect(cx - 0.7, cx, inZ0, hz - 0.01), 0.09, 0.45, white);
    slab(b, rect(-cx + 0.7, cx - 0.7, inZ0, inZ0 + 0.7), 0.09, 0.45, white);
    slab(b, rect(-1.5, 1.5, inZ0, inZ0 + 1.5), 0.09, 0.3, white);
    slab(b, rect(-0.8, 0.8, inZ0 + 0.02, inZ0 + 0.95), 0.39, 0.55, red);
    slab(b, rect(-0.8, 0.8, inZ0, inZ0 + 0.22), 0.94, 0.75, red);
    slab(b, rect(-cx, cx, inZ0, inZ0 + 0.04), 2.1, 0.3, red);
    b.cyl(0.5, 0.12, P.fieldStone, { at: [0, 0.09, -10.2], segs: 10 });
    oilLamp(b, [2.3, 0.54, inZ0 + 0.35], 2.6);
    oilLamp(b, [-2.3, 0.54, inZ0 + 0.35], 2.6);

    // ---- stores: rows of jars standing in the earth floor
    const rows: V3[] = [];
    for (const [z0, n] of [[-13.6, 7], [-6.4, 10], [4.2, 6]] as const) for (let i = 0; i < n; i++) for (const x of [8.4, 12.7]) rows.push([x + (i % 3) * 0.05, 0.06, z0 + i * 0.88]);
    for (let i = 0; i < 9; i++) rows.push([10.4 + (i % 2) * 0.6, 0.06, -5.8 + i * 0.8]);
    jars(b, rows.filter((_, i) => i % 7 !== 3), 1.0);
    jars(b, rows.filter((_, i) => i % 7 === 3), 0.95, tint(P.mudBrickCanaan, 0.08));

    // ---- the court
    paving(b, rect(-cx, cx, cz0 - 0.4, cz1), 0.05, tint(white, -0.045), 2.2);
    cisternHead(b, [3.9, 0.1, 6.8], 0, { r: 0.42, h: 0.5, color: P.nariChalk });
    tabun(b, [-5.3, 0.1, 8.5], 2.2, { r: 0.5, lit: true });
    b.box(0.9, 0.5, 0.5, P.basaltGalilee, { at: [-3.9, 0.1, 8.9], jitter: false });
    b.sym((s) => slab(b, s < 0 ? rect(-cx, -cx + 0.55, 1.2, 5.6) : rect(cx - 0.55, cx, 1.2, 5.6), 0.1, 0.42, white));
    b.stairs(1.2, LO + 0.3, 5.2, 15, tint(white, -0.03), { at: [-cx + 0.65, 0.06, 0.4 - 1.0], rotY: 0 });
    b.collider(1.2, 5.2, { at: [-cx + 0.65, 0, -0.6] });

    // ---- the roofs lived on
    const ry = LO + 0.33;
    roofRoller(b, [-10.5, ry, 11.2], 0.4);
    drying(b, [-11.4, ry, 7.2], 2.4, 1.8, P.frescoOchre);
    drying(b, [10.5, ry, 12.9], 2.6, 1.6, tint(P.frescoRed, -0.08));
    for (let i = 0; i < 4; i++) jar(b, [-8.2 - i * 0.6, ry, 14.9], 0.8, tint(P.mudBrickCanaan, 0.04));
    roofRoller(b, [-11.5, UP + 0.33, -6], 1.2);
    b.box(2.6, 0.08, 1.4, P.linenSail, { at: [-9.5, ry, 4.4], jitter: false });

    // ---- before the gate
    b.box(0.95, 2.45, 0.12, wood, { at: [gate - 1.0, 0.06, Z1 - T - 0.5], rotY: 1.4, jitter: false });
    b.box(3.0, 0.32, T + 0.3, wood, { at: [gate, 2.6, Z1 - T / 2], jitter: false });
    slab(b, rect(gate - 1.4, gate + 1.4, Z1, Z1 + 0.8), 0.04, 0.12, foot);
    slab(b, rect(-9.5, -2.5, Z1 + 0.03, Z1 + 0.6), 0.05, 0.42, white);
    donkey(b, [6.6, 0.05, 17.7], Math.PI / 2, { panniers: true });
    donkey(b, [9.7, 0.05, 17.5], Math.PI / 2 + 0.1, { panniers: true });
    for (let i = 0; i < 4; i++) jar(b, [3.4 + i * 0.55, 0.05, 16.6], 0.95);
    oilLamp(b, [gate + 1.25, 2.0, Z1 + 0.15], 2.4);
    oilLamp(b, [-1.2, 1.9, hz + t + 0.1], 2.6);
    oliveTree(b, 2.6, [4.6, 0.08, 1.2], { seed: 4 });
  },
};
