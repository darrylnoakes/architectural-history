import { P, donkey, mix, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { Sheet, beamEnds, drying, flatRoof, hole, jar, jars, oilLamp, op, pane, paving, rect, slab, wall, yard, type Op, type Side, type V3 } from './shared';

export const governorsResidence: BuildingDef = {
  id: 'governors-residence',
  name: 'Residence of Pharaoh’s governor',
  style: 'Late Bronze Age, Egyptian rule',
  date: 'about 1250 BC',
  summary:
    'An official in the name of the king of Egypt lives and works in this square house: he collects the grain and wine that the district owes, hears disputes and keeps the road open for messengers. Below are stores and a hall with two columns that rises through both floors; above are the living rooms and a porch open to the breeze. ' +
    'Texts: about 1350 BC three rulers of Gezer, Milkilu, one whose name is read Ba’lu-shipti or Ba’lu-danu, and Yapahu, wrote to Pharaoh on clay tablets found at Amarna in Egypt. They were local men who called themselves his servants. ' +
    'Digs: R. A. S. Macalister uncovered a large building at Gezer that some have taken for an Egyptian residence; others date it centuries earlier. It is not known that a governor lived there. In the open view the roof of the hall is taken off.',
  materials: ['mud brick laid on clean sand', 'mud plaster, whitewashed at the door', 'carved and painted limestone', 'cedar columns and beams'],
  modelledOn:
    'The residence at Aphek, 25 km to the north, excavated by Moshe Kochavi between 1972 and 1985: about 17 metres square, with walls 1.4 metres thick, two long stores, a stair and two wine presses outside. It burnt about 1230 BC, and a letter from Ugarit in Syria, asking an official named Haya about a delivery of wheat, lay in the ruins. Its ground floor was of stone. The mud brick on sand and the hall with two columns follow the governors’ houses at Beth Shean; the porch upstairs is inferred',
  influences: ['egyptian-rule'],
  lookFor: [
    { label: 'Painted door frame', note: 'Jambs and lintel of limestone painted in bands. At Beth Shean such stones carry the names and titles of Egyptian officers; here they are left blank.', at: [4.8, 3.0, 1.2] },
    { label: 'One door', note: 'There is a single way in, through a small paved lobby with a turn in it, and walls 1.4 metres thick. The house could be held by a few men.', at: [4.8, 1.2, 1.1] },
    { label: 'Hall of two columns', note: 'The middle room is higher than those round it and takes its light from openings over their roofs, as in the houses of officials in Egypt.', at: [0, 7.6, -8] },
    { label: 'Upper porch', note: 'Wooden columns with heads like a lotus bud, painted, under a plaster cornice. Upper floors are known at Aphek from what fell when the house burnt.', at: [-2.2, 5.6, 0.4] },
    { label: 'Wine press', note: 'Grapes were trodden on the plastered floor and the juice ran into the vat. The presses at Aphek stood just outside the residence and could fill far more jars than one household needed.', at: [-10.6, 0.8, 9] },
    { label: 'Grain bins', note: 'Round bins of mud brick, filled from the top and emptied through a hatch at the foot. This is the Egyptian way; local farmers mostly used pits.', at: [12.8, 2.4, -10] },
  ],
  build(b) {
    const cut = b.cutaway;
    const X = 9, Z0 = -17, Z1 = 1, T = 1.4, t = 0.9, LO = 3.7, UP = 6.9, HI = 8.3;
    const mud = mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.22), white = P.limePlasterLevant, roof = mix(P.mudPlasterLevant, P.nariChalk, 0.3), wood = P.cedarBeam, dark = tint(mud, -0.38);
    const sand = mix(P.nariChalk, P.frescoOchre, 0.22), stone = P.melekeLimestone;
    const vent = (s: Side, p: number, y: number, w = 0.55, h = 0.7): Op => op(s, p, w, h, y, { reveal: 0.4, color: dark });

    // ---- the ground: swept yard, and the clean sand of the foundation trench showing round the walls
    yard(b, rect(-16.6, 16.6, -18.2, 18.2), mix(P.mudPlasterLevant, P.nariChalk, 0.25));
    slab(b, rect(-X - 0.9, X + 0.9, Z0 - 0.9, Z1 + 0.9), 0.05, 0.03, sand);
    slab(b, rect(-X + 0.2, X - 0.2, Z0 + 0.2, Z1 - 0.2), 0.05, 0.05, tint(mud, 0.05));

    // ---- outer walls, plain and thick, with a slight batter shown at the corners
    wall(b, rect(-X, X, Z1 - T, Z1), 0, LO, mud, { ops: [hole('+z', 4.8, 1.3, 2.3), vent('+z', -6.2, 2.4), vent('+z', -1.6, 2.4)] });
    wall(b, rect(-X, X, Z0, Z0 + T), 0, UP, mud, { ops: [-6, -2, 2, 6].flatMap((p) => [vent('-z', p, 2.4), vent('-z', p, 5.1, 0.7, 0.9)]) });
    for (const s of ['-x', '+x'] as const) {
      const r = s === '-x' ? rect(-X, -X + T, Z0 + T, Z1 - T) : rect(X - T, X, Z0 + T, Z1 - T);
      wall(b, r, 0, UP, mud, { ops: [-13, -8, -3.6].flatMap((p) => [vent(s, p, 2.4), vent(s, p, 5.1, 0.7, 0.9)]) });
    }
    const q = Math.SQRT2;
    for (const x of [-X + 1.05, X - 1.05]) for (const z of [Z0 + 1.05, Z1 - 1.05]) b.lathe([[1.42 * q, 0], [1.14 * q, UP + 0.95], [0, UP + 0.95]], mud, { at: [x, 0.05, z], segs: 4, rotY: Math.PI / 4 });

    // ---- inside, ground floor: hall, two long stores (west and north), lobby and stair (east), guard room (front)
    const hx0 = -3.8, hx1 = 3.4, hz0 = -12.4, hz1 = -4.0;
    const hall: Op[] = [vent('-x', -8, 7.2, 1.2, 0.6)];
    wall(b, rect(hx0 - t, hx0, hz0 - t, hz1 + t), 0, HI, mud, { ops: [...hall, hole('-x', -6, 1.0, 1.9), op('-x', -10, 1.0, 1.9, LO + 0.2, { through: true })] });
    wall(b, rect(hx1, hx1 + t, hz0 - t, hz1 + t), 0, HI, mud, { ops: [vent('+x', -8, 7.2, 1.2, 0.6), hole('+x', -5.2, 1.0, 1.9)] });
    wall(b, rect(hx0, hx1, hz0 - t, hz0), 0, HI, mud, { ops: [hole('+z', 1.4, 1.0, 1.9)] });
    wall(b, rect(hx0, hx1, hz1, hz1 + t), 0, HI, mud, { ops: [op('+z', -0.2, 1.3, 2.1, LO + 0.2, { through: true }), op('+z', -2.2, 0.8, 1.0, 1.9 + 3.0, { through: true })] });
    wall(b, rect(hx1 + t, X - T, hz1, hz1 + 0.5), 0, LO, mud, { ops: [hole('+z', 5.8, 1.0, 2.0)] });
    slab(b, rect(hx0, hx1, hz0, hz1), 0.1, 0.03, tint(white, -0.05));
    paving(b, rect(3.6, X - T, hz1 + 0.5, Z1 - T), 0.08, stone, 0.8);

    // ---- upper floor and roofs round the hall
    const ring = [rect(-X + T, hx0 - t, Z0 + T, hz1 + t), rect(hx1 + t, X - T, Z0 + T, hz1 + t), rect(hx0 - t, hx1 + t, Z0 + T, hz0 - t)];
    for (const r of ring) slab(b, r, LO, 0.2, P.mudPlasterLevant);
    slab(b, rect(-X + 0.1, X - 0.1, hz1 + t, Z1 - 0.1), LO, 0.2, tint(white, -0.06));
    // the back of the porch
    wall(b, rect(-X + T, hx0 - t, hz1, hz1 + t), LO, UP - LO, mud, { ops: [op('+z', -6.2, 1.0, 1.9, 0.2, { color: wood })] });
    wall(b, rect(hx1 + t, X - T, hz1, hz1 + t), LO, UP - LO, mud, { ops: [op('+z', 6.0, 1.0, 1.9, 0.2, { color: wood })] });
    // walls and columns of the porch, its parapet, its cornice
    slab(b, rect(-X, X, Z1 - 0.6, Z1), LO, 1.05, mud);
    b.sym((s) => slab(b, s < 0 ? rect(-X, -6.4, Z1 - 0.6, Z1) : rect(6.4, X, Z1 - 0.6, Z1), LO + 1.05, UP - LO - 1.05, mud));
    for (const x of [-3.9, -1.3, 1.3, 3.9]) {
      b.cyl(0.17, 1.35, P.frescoRed, { at: [x, LO + 1.05, Z1 - 0.3], rTop: 0.14, segs: 7, jitter: false });
      b.lathe([[0.13, 0], [0.27, 0.22], [0.16, 0.5]], P.egyptianBlue, { at: [x, LO + 2.35, Z1 - 0.3], segs: 7 });
    }
    slab(b, rect(-6.4, 6.4, Z1 - 0.62, Z1 + 0.02), UP - 0.36, 0.36, white);
    const beads = new Sheet(), blue = new Sheet();
    for (let i = 0; i < 20; i++) (i % 2 ? beads : blue).on('+z', Z1 + 0.02, pane(-6.08 + i * 0.64, UP - 0.32, 0.34, 0.28));
    beads.put(b, P.frescoRed); blue.put(b, P.egyptianBlue);
    // roofs
    const pr = { top: roof, pt: 0.3, parapet: 0.4 };
    slab(b, rect(-X, X, hz1 + t, Z1), UP, 0.25, mud);
    slab(b, rect(-X + 0.05, X - 0.05, hz1 + t, Z1 - 0.05), UP + 0.25, 0.03, roof);
    for (const r of [rect(-X, hx0 - t, Z0, hz1 + t), rect(hx1 + t, X, Z0, hz1 + t), rect(hx0 - t, hx1 + t, Z0, hz0 - t)]) { slab(b, r, UP, 0.25, mud); slab(b, rect(r.x0 + 0.02, r.x1 - 0.02, r.z0 + 0.02, r.z1 - 0.02), UP + 0.25, 0.03, roof); }
    const par = new Sheet();
    const py = UP + 0.25, L = X * 2 - 4.2;
    par.box(0, py, Z1 - 0.2, L, 0.45, 0.35).box(0, py, Z0 + 0.2, L, 0.45, 0.35);
    for (const x of [-X + 0.2, X - 0.2]) par.box(x, py, (Z0 + Z1) / 2, 0.35, 0.45, Z1 - Z0 - 4.2);
    par.put(b, mud);
    if (cut) for (const z of [-10.4, -6]) b.box(hx1 - hx0, 0.26, 0.26, wood, { at: [(hx0 + hx1) / 2, HI - 0.3, z], jitter: false });
    else flatRoof(b, rect(hx0 - t, hx1 + t, hz0 - t, hz1 + t), HI, mud, pr);
    beamEnds(b, '+z', hx0 - 0.4, hx1 + 0.4, hz1 + t, HI - 0.3, 6);

    // ---- the hall itself: two columns, a painted dado, the governor's seat and table
    for (const x of [-1.9, 1.5]) {
      b.cyl(0.42, 0.18, stone, { at: [x, 0.13, -8.2], segs: 9, jitter: false });
      b.cyl(0.26, HI - 1.2, P.frescoRed, { at: [x, 0.31, -8.2], rTop: 0.21, segs: 8, jitter: false });
      b.lathe([[0.2, 0], [0.42, 0.35], [0.24, 0.72]], P.egyptianBlue, { at: [x, HI - 0.95, -8.2], segs: 8 });
      b.collider(0.6, 0.6, { at: [x, 0, -8.2] });
    }
    b.box(hx1 - hx0, 0.28, 0.34, wood, { at: [(hx0 + hx1) / 2, HI - 0.24, -8.2], jitter: false });
    slab(b, rect(hx0, hx0 + 0.03, hz0, hz1), 0.12, 1.1, white);
    slab(b, rect(hx0, 0.7, hz0, hz0 + 0.03), 0.12, 1.1, white);
    slab(b, rect(-3.2, -0.6, hz0 + 0.05, hz0 + 1.3), 0.12, 0.3, white);
    b.loose(() => {
      b.box(0.75, 0.45, 0.7, wood, { at: [-1.9, 0.42, hz0 + 0.65], jitter: false });
      b.box(0.75, 0.7, 0.12, wood, { at: [-1.9, 0.87, hz0 + 0.36], jitter: false });
    });
    oilLamp(b, [-0.4, 0.13, hz0 + 0.5], 2.6);
    // jars in the stores, seen through the doors
    const st: V3[] = [];
    for (let i = 0; i < 9; i++) st.push([-7.1, 0.1, -14.8 + i * 1.1]);
    jars(b, st, 1.0);

    // ---- the door
    const D = 4.8, face = Z1;
    b.sym((s) => b.box(0.42, 2.45, 0.22, stone, { at: [D + s * 0.87, 0.05, face + 0.08], jitter: false }));
    b.box(2.5, 0.55, 0.26, stone, { at: [D, 2.45, face + 0.1], jitter: false });
    b.box(2.7, 0.2, 0.42, white, { at: [D, 3.0, face + 0.16], jitter: false });
    const r1 = new Sheet(), r2 = new Sheet(), r3 = new Sheet();
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) [r1, r2, r3][i % 3].on('+z', face + 0.19, pane(D + s * 0.87, 0.35 + i * 0.35, 0.3, 0.13));
    r1.on('+z', face + 0.23, pane(D, 2.52, 2.3, 0.09)); r2.on('+z', face + 0.23, pane(D, 2.84, 2.3, 0.09));
    r1.put(b, P.frescoRed); r2.put(b, P.egyptianBlue); r3.put(b, P.frescoOchre);
    b.box(1.15, 2.2, 0.1, wood, { at: [D - 0.62, 0.1, face - T - 0.5], rotY: 1.35, jitter: false });
    slab(b, rect(D - 1.1, D + 1.1, face + 0.2, face + 1.4), 0.05, 0.1, stone);
    slab(b, rect(-5.4, 1.8, face, face + 0.55), 0.05, 0.42, tint(mud, 0.05));
    oilLamp(b, [D + 1.35, 1.8, face + 0.14], 2.4);

    // ---- on the roof
    roofRoller(b, [-6.4, UP + 0.29, -8], 0.3);
    drying(b, [6.5, UP + 0.29, -10], 2.0, 3.0, P.frescoOchre);
    drying(b, [-6.4, UP + 0.29, -13.4], 2.2, 1.8, tint(P.vineLeaf, -0.08));
    jars(b, [[-4, UP + 0.29, -15.8], [-3.3, UP + 0.29, -15.9], [-2.6, UP + 0.29, -15.8]], 0.85);

    // ---- the yard: wall and gate, wine press, grain bins, oven, donkeys bringing jars
    const yw = tint(mud, -0.03);
    for (const r of [rect(-16.6, -2, 17.7, 18.2), rect(2, 16.6, 17.7, 18.2), rect(-16.6, -16.1, 1.5, 17.7), rect(16.1, 16.6, 1.5, 17.7), rect(-16.6, -X, 1.0, 1.5), rect(X, 16.6, 1.0, 1.5)]) { slab(b, r, 0, 1.7, yw); b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] }); }
    b.sym((s) => b.box(0.9, 2.2, 0.8, yw, { at: [s * 2.2, 0, 17.95], jitter: false }));
    b.winePress(5.4, 6.6, { at: [-10.6, 0.05, 9.4], form: 'built', floor: P.cisternPlaster, h: 0.6, vats: 1, vat: 'square', vatDepth: 1.3 });
    jars(b, [0, 1, 2, 3, 4, 5, 6].map((i): V3 => [-6.4 + (i % 2) * 0.5, 0.06, 9.2 + i * 0.5]), 0.95);
    for (const [x, z] of [[12.8, -14.4], [12.8, -10], [12.8, -5.6]] as const) {
      b.lathe([[1.75, 0], [1.75, 1.5], [1.45, 2.6], [0.8, 3.2], [0.35, 3.4], [0.35, 3.55], [0, 3.55]], tint(mud, 0.03), { at: [x, 0.04, z], segs: 10 });
      b.collider(3.2, 3.2, { at: [x, 0, z] });
      b.box(0.1, 0.6, 0.6, wood, { at: [x - 1.72, 0.3, z], jitter: false });
    }
    // a kitchen garden in small banked squares, watered by hand: an Egyptian way too
    const bank = new Sheet(), leaf = new Sheet(), leaf2 = new Sheet();
    for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) {
      const x = -15.2 + i * 1.35, z = -14.4 + k * 1.35;
      bank.box(x, 0.05, z, 1.25, 0.14, 1.25);
      if ((i * 5 + k * 3) % 7) for (const u of [-0.3, 0.3]) ((k >> 1) % 2 ? leaf : leaf2).box(x + u, 0.19, z, 0.34, 0.22 + ((i + k) % 3) * 0.08, 1.0);
    }
    bank.put(b, tint(mud, -0.1)); leaf.put(b, P.vineLeaf); leaf2.put(b, tint(P.oliveLeaf, 0.02));
    b.stairs(0.7, 2.6, 2.6, 8, tint(mud, 0.02), { at: [12.8, 0.04, -2.6] });
    tabun(b, [13.6, 0.06, 4.4], 3.6, { r: 0.55, lit: true });
    b.box(1.1, 0.4, 0.6, P.basaltGalilee, { at: [11.6, 0.05, 3.6], rotY: 0.4, jitter: false });
    donkey(b, [2.6, 0.06, 8.2], 0.4, { panniers: true });
    donkey(b, [4.6, 0.06, 10.6], 0.7, { panniers: true });
    donkey(b, [6.0, 0.06, 13.4], 0.5, { panniers: true });
    for (let i = 0; i < 3; i++) jar(b, [1.4 + i * 0.55, 0.05, 2.2], 0.95);
  },
};
