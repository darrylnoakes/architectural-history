import { P, cisternHead, goat, roofRoller, tabun, tint, waterJars, type BuildingDef } from '@ah/kit';

/**
 * EXEMPLAR for the Israel region. Read this file (and georgian-chapel.ts in region-england) before
 * writing a building: it shows the conventions every generator follows (front faces +Z, `at` is the
 * base centre, card text style, feature anchors) and how the Levantine primitives fit together.
 *
 * Settle two things before you start: WHAT IT IS BUILT OF and HOW WE KNOW.
 *  - Before the Romans a house is field stone below and mud brick above, plastered with mud, under a flat
 *    roof of beams, brush and rolled earth. `b.ashlar` with manner 'rubble' and `upper` gives both materials
 *    in one call. Squared stone belongs to the crown ('header-stretcher', before 586 BC) and later to
 *    temples and the rich ('drafted' and 'block'). Nothing above the ground is arched or vaulted before the
 *    Hellenistic age, city gates of about 1750 BC excepted.
 *  - Of nearly everything older than 700 AD only the lowest metre or two is ever dug up. Say on the card
 *    which part was found and which part is worked out from it. Where scholars disagree, say so.
 *  - Before about 700 BC dates are approximate: write "about".
 *
 * What changes LATER: from about 1100 AD the house of the hills is a cube of stone under a cross vault
 * (`b.crossVault`, roof 'domed'), so almost nothing here applies: see `vault-demo` in kit-demo.ts. From
 * about 1870 it has a central hall, a triple-arched window and red tiles: see `colony-demo`.
 */
export const fourRoomHouse: BuildingDef = {
  id: 'four-room-house',
  name: 'Four-room house',
  style: 'Iron Age II, kingdom of Judah',
  date: 'about 800 BC',
  summary:
    'A farming family’s house in a small walled town. Two rows of stone pillars split the ground floor into three long spaces, with a fourth room across the back, which gives the type its modern name. ' +
    'A great many have been excavated, from the twelfth or eleventh century BC until Judah fell in 586 BC. ' +
    'What is found is the stone: footings, pillars, floors, ovens and sometimes the foot of a stair. The brick walls, the upper storey and the roof are worked out from fallen brick, roof plaster and the thickness of the walls. ' +
    'Many scholars think the family ate and slept upstairs, with animals and stores below. Whether the middle space was a yard or had a roof is still argued; it is left open here. This is an invented example, drawn after houses at sites such as Tell Beit Mirsim, Beersheba and Tell en-Nasbeh.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber beams, brush and rolled earth', 'clay'],
  lookFor: [
    { label: 'Stone pillars', note: 'Each is a single roughly squared stone, taller than most people. They carried the rooms above and let light and air through to the side spaces.', at: [1.75, 1.5, 1.6] },
    { label: 'Cobbled side room', note: 'One side space is often paved with cobbles, with troughs between the pillars. It is usually taken for a stable for a few goats or a donkey.', at: [3.2, 0.3, 2.2] },
    { label: 'Two kinds of wall', note: 'Field stones keep the foot of the wall dry; above them is sun-dried brick under mud plaster. The brick is mostly gone when a house is dug, so its height is an estimate.', at: [-3.4, 0.95, 6.05] },
    { label: 'Broad room', note: 'The room across the back is reached from the middle space. Rows of big storage jars are often found in it.', at: [0, 1.4, -2.3] },
    { label: 'Clay oven', note: 'Bread was baked on the hot inner wall of a small clay dome. Ovens and grinding stones are common finds in the middle space, or just outside.', at: [-0.95, 0.5, 3.6] },
    { label: 'Roof roller', note: 'After rain the earth roof was rolled hard again with a stone cylinder. Such rollers have been found in the ruins of houses, and were still used in villages in the twentieth century.', at: [-3.1, 5.35, 1.5] },
  ],
  build(b) {
    // ---- dimensions (metres). Everything hangs on the two rows of pillars and the reach of a beam, 2.5 m or so
    const X = 5, Z = 6; // half the plot: the outer faces of the walls
    const t = 0.65; // outer walls
    const px = 1.75; // the pillar rows
    const zb = -2.5; // front face of the wall of the broad room
    const post = 1.85; // pillars
    const floor2 = 2.4; // top of the upper floor
    const top = 4.75; // underside of the roof
    const front = 2.75; // the wall before the open middle is one storey high
    const stone = b.pick([P.mizziLimestone, P.fieldStone, tint(P.mizziLimestone, -0.03)]);
    const mud = b.pick([P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.025), tint(P.mudPlasterLevant, 0.02)]);
    const earth = tint(P.rendzinaSoil, -0.01);
    // looked at closely, the animals' wing is cut down to show the plan; in the town the house is whole
    const cut = b.cutaway ? 1.45 : top;
    const whole = (s: number) => s < 0 || cut === top;

    // ---- floors: beaten earth, and cobbles on the animals' side. A skin of rubble (d = 0) laid on its back is a cobbled floor
    b.box(X * 2 - 0.4, 0.08, Z * 2 - 0.4, earth);
    b.ashlar(2.2, 7.4, 0, stone, { at: [3.25, 0.09, 5.2], rot: [-Math.PI / 2, 0, 0], manner: 'rubble', course: 0.42, stone: 0.42, stones: 110 });

    // ---- the outer walls: stone to a metre, brick above, small windows high up only. `only` leaves the hidden faces plain
    const wall = { manner: 'rubble' as const, upper: { from: 1, color: mud }, stones: 170, jitter: false };
    b.sym((s) => {
      const side = s > 0 ? ('+x' as const) : ('-x' as const);
      const h = whole(s) ? top : cut;
      b.ashlar(t, h, Z * 2 - t, stone, { at: [s * (X - t / 2), 0, -t / 2], ...wall, only: whole(s) ? [side] : ['+x', '-x'], openings: whole(s) ? [-3.6, 0.2, 3.4].map((x) => ({ side, x, sill: 3.4, w: 0.4, h: 0.55, reveal: 0.25 })) : [] });
      // the front of each wing goes up two storeys, the middle only one
      b.ashlar(X - px - 0.1, h, t, stone, { at: [s * (X + px + 0.1) / 2, 0, Z - t / 2], ...wall, stones: 40, only: ['+z', '+x', '-x'], openings: whole(s) ? [{ sill: 3.4, w: 0.45, h: 0.55, reveal: 0.25 }] : [], seed: s + 3 });
    });
    b.ashlar(X * 2, top, t, stone, { at: [0, 0, -Z + t / 2], ...wall, only: ['-z'], openings: [-2.6, 2.6].map((x) => ({ side: '-z' as const, x, sill: 3.4, w: 0.45, h: 0.55, reveal: 0.25 })) });
    b.ashlar(px * 2 + 0.2, front, t, stone, { at: [0, 0, Z - t / 2], ...wall, stones: 50, only: ['+z', '-z'], openings: [{ w: 1.05, h: 1.95, through: true }], seed: 9 });
    // the door: a timber beam over it, a stone sill, and the leaf standing open
    b.box(1.6, 0.18, t + 0.08, P.cedarBeam, { at: [0, 1.95, Z - t / 2] });
    b.box(1.15, 0.12, t + 0.2, tint(stone, 0.04), { at: [0, 0.04, Z - t / 2] });
    b.box(0.95, 1.85, 0.07, P.cedarBeam, { at: [-0.62, 0.1, Z - t - 0.45], rotY: 1.35 });

    // ---- the pillars, with troughs between them on the animals' side and a low wall on the other. A gap in each row lets you through
    const run = Z - t - zb;
    const row = { axis: 'z' as const, n: 6, size: 0.42, lintel: 'timber' as const };
    b.pillarRow(run, post, stone, { at: [px, 0.08, zb + run / 2], ...row, between: 'troughs', gaps: [0, 3], seed: 2 });
    b.pillarRow(run, post, stone, { at: [-px, 0.08, zb + run / 2], ...row, between: 'wall', gaps: [2], seed: 5 });

    // ---- the wall of the broad room, up through both storeys. The upper doorway is where the ladder arrives
    b.ashlar(X * 2 - t * 2, top, 0.55, stone, { at: [0, 0, zb - 0.275], ...wall, stones: 60, only: ['+z'], openings: [{ w: 0.95, h: 1.8 }, { x: 0.85, sill: floor2 + 0.05, w: 0.9, h: 1.7 }], seed: 6 });

    // ---- the upper floor over the wings and its walls towards the middle, of brick
    b.sym((s) => {
      if (!whole(s)) return;
      b.box(X - px, floor2 - post - 0.28, run + 0.1, tint(mud, -0.05), { at: [s * (X + px) / 2 - s * 0.1, post + 0.28, zb + run / 2] });
      b.box(0.36, top - floor2, run, mud, { at: [s * px, floor2, zb + run / 2], jitter: false });
      for (const z of [-0.6, 3.1]) b.window(0.55, 0.7, { at: [s * (px - 0.18), floor2 + 1.05, z], facing: s > 0 ? '-x' : '+x', bars: [1, 1], frame: P.cedarBeam });
      // beam ends show under it
      for (let i = 0; i < 9; i++) b.box(0.5, 0.14, 0.14, P.cedarBeam, { at: [s * (px - 0.12), post + 0.27, zb + 0.5 + i * ((run - 1) / 8)] });
    });

    // ---- the roof: beams, brush and rolled earth, a low parapet on the outer edges, thin projecting eaves inside
    const roof = top + 0.3;
    const plaster = { jitter: false as const };
    b.sym((s) => {
      if (!whole(s)) return;
      const w = X - px + 0.3;
      b.box(w, 0.3, run + t, mud, { ...plaster, at: [s * (X - w / 2), top, zb + (run + t) / 2] });
      b.box(0.28, 0.45, Z - zb, mud, { ...plaster, at: [s * (X - 0.14), roof - 0.01, (Z + zb) / 2] });
      b.box(w - 0.28, 0.45, 0.28, mud, { ...plaster, at: [s * (X - 0.28 - (w - 0.28) / 2), roof - 0.01, Z - 0.14] });
    });
    b.box(X * 2, 0.3, Z + zb, mud, { ...plaster, at: [0, top, (-Z + zb) / 2] });
    b.box(X * 2 - 0.56, 0.45, 0.28, mud, { ...plaster, at: [0, roof - 0.01, -Z + 0.14] });
    b.sym((s) => b.box(0.28, 0.45, Z + zb, mud, { ...plaster, at: [s * (X - 0.14), roof - 0.01, (-Z + zb) / 2] }));
    for (let i = 0; i < 6; i++) b.box(0.13, 0.13, 0.4, P.cedarBeam, { at: [-1.25 + i * 0.5, top - 0.14, zb + 0.18] });
    roofRoller(b, [-3.1, roof, 1.5], 0.3);

    // ---- a ladder from the middle space to the upper doorway
    const foot = 1.35, y1 = floor2 + 0.75;
    b.loose(() => {
      for (const x of [0.62, 1.08]) b.beam([x, 0.05, zb + foot], [x, y1, zb + 0.06], 0.07, 0.07, P.cedarBeam);
      for (let i = 1; i < 9; i++) { const k = i / 9; b.box(0.5, 0.05, 0.06, P.cedarBeam, { at: [0.85, 0.05 + (y1 - 0.05) * k, zb + foot + (0.06 - foot) * k] }); }
    });

    // ---- the household: an oven, the mouth of the cistern, a grinding stone, jars, goats
    tabun(b, [-0.95, 0.08, 3.6], 0.7, { color: tint(mud, -0.06), lit: true });
    cisternHead(b, [0.55, 0.05, 2.1], 0, { r: 0.36, h: 0.42, color: tint(stone, 0.02), trough: false });
    b.loose(() => {
      b.box(0.34, 0.14, 0.62, P.basaltGalilee, { at: [-0.95, 0.08, 0.6], rotY: 0.4 });
      b.box(0.16, 0.08, 0.3, tint(P.basaltGalilee, 0.06), { at: [-0.95, 0.22, 0.6], rotY: 1.9 });
    });
    waterJars(b, [-3.2, 0.08, 0.6], Math.PI / 2, { kind: 'zir', n: 4 });
    goat(b, [3.4, 0.12, 3.4], 2.4);
    goat(b, [3.1, 0.12, 0.6], 0.4, { grazing: true });

    // ---- walls are solid; the doorway, the middle and the side spaces can be walked through
    b.sym((s) => {
      b.collider(t, Z * 2, { at: [s * (X - t / 2), 0, 0] });
      b.collider(X - 0.55, t, { at: [s * (X + 0.55) / 2, 0, Z - t / 2] });
      b.collider(X - 0.5, 0.55, { at: [s * (X + 0.5) / 2, 0, zb - 0.275] });
      for (let i = 0; i < 6; i++) b.collider(0.42, 0.42, { at: [s * px, 0, zb + 0.21 + (i * (run - 0.42)) / 5] });
    });
    b.collider(X * 2, t, { at: [0, 0, -Z + t / 2] });
  },
};
