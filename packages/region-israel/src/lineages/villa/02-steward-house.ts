import { P, cisternHead, donkey, goat, roofRoller, tabun, tint, waterJars, type BuildingDef } from '@ah/kit';
import { beamEnds, drying, flatRoof, hole, jar, oilLamp, op, pergola, quoins, rect, slab, wall, type Op, type Side } from './shared';

export const stewardHouse: BuildingDef = {
  id: 'steward-house',
  name: 'Steward’s house',
  style: 'Iron Age II, kingdom of Judah',
  date: 'about 720 BC',
  summary:
    'The man who gathers the king’s oil and wine here lives in the common house of the country, only larger: rows of stone pillars below, the family’s rooms above, and a narrow court between them that lets in the light. ' +
    'Cut stone belongs to the crown, so his rank shows in a few dressed blocks at the corners and the door, a second storey over the whole house, a plastered tub and a paved yard. ' +
    'A large house of this plan, burnt in the 700s BC, has been dug at Gezer; none is known at Lod or Ramla. The type is best known from sites in the hills and the north. What is found is the ground floor. The upper storey, the lattice and the roof are worked out.',
  materials: ['field stone', 'sun-dried mud brick', 'dressed limestone at corners and door', 'mud plaster', 'timber and rolled earth'],
  modelledOn:
    'Large houses on the four-room plan at Tell en-Nasbeh, Shechem and Hazor, of about 900 to 586 BC. This one is an invented example. Storage jars with a stamp on the handle that reads, in Hebrew, “belonging to the king”, of about 700 BC, have been found all over Judah, some 37 of them, by one count, at Gezer.',
  influences: ['phoenician-ashlar'],
  lookFor: [
    { label: 'Dressed corners', note: 'Squared limestone blocks, long and short in turn, strengthen the corners. Whole walls of such stone were for palaces and gates.', at: [-6.6, 4.2, 3.65] },
    { label: 'Lattice window', note: 'A screen of thin olive-wood bars in the room over the door. The Book of Judges speaks of a woman looking out through a lattice; none survives from here.', at: [0, 4.7, 3.65] },
    { label: 'Pillars and court', note: 'Stone pillars open the side rooms to a narrow court. Animals and stores were kept below, as in a farmer’s house.', at: [2.1, 1.6, -3.4] },
    { label: 'Plastered tub', note: 'A tub of stone or clay for washing was a luxury. A few have been found in large houses and forts of this age.', at: [-3.9, 0.8, 0.9] },
    { label: 'Stamped jars', note: 'Big jars of one standard shape carried the oil and wine of royal estates. A stamp was pressed into some handles before firing; the marks are too small to show here.', at: [5.35, 1.0, -4.6] },
    { label: 'Paved yard', note: 'A paved yard with a cistern and a separate store. Deliveries could be counted here without letting anyone into the house.', at: [-1.4, 0.2, 7.4] },
  ],
  build(b) {
    const stone = b.pick([P.mizziLimestone, P.fieldStone, tint(P.mizziLimestone, -0.04)]);
    const mud = b.pick([tint(P.mudPlasterLevant, 0.03), P.mudPlasterLevant, tint(P.mudPlasterLevant, 0.05)]);
    const cutStone = P.melekeLimestone;
    const X = 6.5, zF = 3.5, zB = -11.5, t = 0.75, px = 2.1, zc0 = -7, zc1 = -0.5, f2 = 2.9, top = 5.6;
    const cut = b.cutaway, low = 1.2, right = cut ? low : top;
    const lay = { manner: 'rubble' as const, stones: 62, stone: 0.6, upper: { from: 1.2, color: mud } };
    const bare = { ...lay, upper: undefined };
    const win = (s: Side, p: number, y = 3.8): Op => op(s, p, 0.5, 0.8, y, { reveal: 0.3 });
    const wins = (s: Side, ps: number[]) => ps.map((p) => win(s, p));

    // ---- floors
    slab(b, rect(-X + 0.2, X - 0.2, zB + 0.2, zF - 0.2), 0, 0.08, P.rendzinaSoil);

    // ---- outer walls
    wall(b, rect(-X, -X + t, zB, zF), 0, top, stone, { ...lay, only: ['-x', '+z'], ops: wins('-x', [-9.4, -5, -2, 1.4]) });
    wall(b, rect(X - t, X, zB, zF), 0, right, stone, { ...(cut ? bare : lay), only: cut ? ['+x', '-x', '+z'] : ['+x', '+z'], seed: 2, ops: cut ? [] : wins('+x', [-9.4, -5, -2, 1.4]) });
    wall(b, rect(-X + t, px, zB, zB + t), 0, top, stone, { ...lay, stones: 32, only: ['-z'], seed: 3, ops: wins('-z', [-3.6, 0]) });
    wall(b, rect(px, X - t, zB, zB + t), 0, cut ? 2.6 : top, stone, { ...lay, stones: 30, only: ['-z'], seed: 4, ops: cut ? [] : wins('-z', [3.7]) });
    wall(b, rect(-X + t, px, zF - t, zF), 0, top, stone, { ...lay, stones: 32, only: ['+z'], seed: 5, ops: [hole('+z', 0, 1.25, 2.0), win('+z', -3.9), op('+z', 0, 1.5, 1.25, 3.75, { reveal: 0.3 })] });
    wall(b, rect(px, X - t, zF - t, zF), 0, right, stone, { ...(cut ? bare : lay), stones: 34, only: ['+z'], seed: 6, ops: cut ? [] : [win('+z', 3.9)] });

    // ---- the only cut stone: corners and door
    for (const [x, z, h] of [[X, zF, right], [-X, zF, top], [X, zB, cut ? low : top], [-X, zB, top]] as const) quoins(b, x, z, Math.sign(x), z > 0 ? 1 : -1, Math.min(h, top), cutStone);
    b.sym((s) => { for (let i = 0; i < 4; i++) b.box(i % 2 ? 0.55 : 0.36, 0.48, 0.3, i % 2 ? cutStone : tint(cutStone, -0.03), { at: [s * (0.625 + (i % 2 ? 0.275 : 0.18)), i * 0.5, zF - 0.06], jitter: false }); });
    b.box(2.3, 0.42, 0.34, tint(cutStone, 0.02), { at: [0, 2.0, zF - 0.06], jitter: false });
    b.box(1.5, 0.14, t + 0.4, cutStone, { at: [0, 0.03, zF - t / 2 + 0.1] });
    b.box(1.1, 1.85, 0.08, P.cedarBeam, { at: [-0.62, 0.1, zF - t - 0.55], rotY: 1.45 });
    // the lattice, flush with the wall
    b.jali(1.5, 1.25, P.cedarBeam, { at: [0, 3.75, zF - 0.06], pattern: 'diagonal', cell: 0.24, bar: 0.045, border: 0.09, backing: null });

    // ---- the rows of pillars, and the upper walls round the court
    const run = zc1 - zc0, row = { axis: 'z' as const, n: 5, size: 0.46, lintel: 'timber' as const };
    b.pillarRow(run, 2.1, stone, { at: [-px, 0.08, (zc0 + zc1) / 2], ...row, between: 'none', seed: 3 });
    b.pillarRow(run, 2.1, stone, { at: [px, 0.08, (zc0 + zc1) / 2], ...row, between: 'troughs', gaps: [2], lintel: cut ? 'none' : 'timber', seed: 4 });
    const up = (r: ReturnType<typeof rect>, ops: Op[]) => wall(b, r, f2, top - f2, mud, { ops });
    slab(b, rect(-X + t, -px + 0.23, zc0, zc1), f2 - 0.45, 0.45, tint(mud, -0.05));
    up(rect(-px - 0.2, -px + 0.2, zc0, zc1), [win('+x', -5.4), win('+x', -2.2)]);
    if (!cut) {
      slab(b, rect(px - 0.23, X - t, zc0, zc1), f2 - 0.45, 0.45, tint(mud, -0.05));
      up(rect(px - 0.2, px + 0.2, zc0, zc1), [win('-x', -5.4), win('-x', -2.2)]);
    }
    // the broad room behind the court, and the rooms over the entrance
    wall(b, rect(-X + t, X - t, zc0 - 0.55, zc0), 0, f2, stone, { ...lay, stones: 20, only: ['+z'], seed: 8, ops: [hole('+z', 0, 1.0, 1.9)] });
    up(rect(-X + t, px + 0.2, zc0 - 0.4, zc0), [win('+z', -1), win('+z', 1)]);
    slab(b, rect(-X + t, X - t, zB + t, zc0), f2 - 0.3, 0.3, tint(mud, -0.05));
    if (!cut) up(rect(px + 0.2, X - t, zc0 - 0.4, zc0), []);
    slab(b, rect(-X + t, cut ? px : X - t, zc1, zF - t), f2 - 0.3, 0.3, tint(mud, -0.05));
    up(rect(-X + t, cut ? px : X - t, zc1, zc1 + 0.4), [win('-z', 0)]);
    beamEnds(b, '-z', -1.6, 1.6, zc1, f2 - 0.32, 5);
    beamEnds(b, '+z', -1.6, 1.6, zc0, f2 - 0.32, 5);

    // ---- the roof, a ring round the court
    const mudTop = tint(mud, 0.01), r = { parapet: 0.5, pt: 0.32 };
    if (cut) {
      flatRoof(b, rect(-X, px + 0.2, zB, zc0), top, mudTop, { ...r, skip: ['+z'] });
      flatRoof(b, rect(-X, px, zc1, zF), top, mudTop, { ...r, skip: ['-z'] });
    } else {
      flatRoof(b, rect(-X, X, zB, zc0), top, mudTop, { ...r, skip: ['+z'] });
      flatRoof(b, rect(-X, X, zc1, zF), top, mudTop, { ...r, skip: ['-z'] });
      flatRoof(b, rect(px - 0.2, X, zc0, zc1), top, mudTop, { ...r, skip: ['+z', '-z'] });
    }
    flatRoof(b, rect(-X, -px + 0.2, zc0, zc1), top, mudTop, { ...r, skip: ['+z', '-z'] });
    slab(b, rect(-px + 0.2, px - 0.2, zc0 - 0.32, zc0), top + 0.3, 0.5, mudTop);
    slab(b, rect(-px + 0.2, px - 0.2, zc1, zc1 + 0.32), top + 0.3, 0.5, mudTop);
    beamEnds(b, '+z', -X + 0.9, cut ? 1.6 : X - 0.9, zF, top - 0.2, cut ? 7 : 10);
    roofRoller(b, [-4.4, top + 0.33, -3.4], 1.3);
    drying(b, [-4.2, top + 0.33, 1.4], 1.9, 1.4, P.mosaicOchre);
    pergola(b, rect(-5.6, -1.2, -10.7, -8.2), top + 0.3, 2.0);

    // ---- life below
    b.group({ at: [-3.9, 0.08, 0.9] }, () => {
      // the tub: an oval of plaster with a dark hollow
      const pl = P.limePlasterLevant;
      b.lathe([[0.5, 0], [0.56, 0.5], [0.46, 0.5], [0.4, 0.14], [0.0, 0.14]], pl, { segs: 12, rot: [0, 0, 0] });
    });
    tabun(b, [0.9, 0.08, -5.9], 0, { color: tint(mud, -0.08), lit: true });
    if (cut) {
      for (let i = 0; i < 6; i++) jar(b, [5.35, 0.08, -6.4 + i * 0.7], 0.85, i % 2 ? P.mudBrickCanaan : tint(P.mudBrickCanaan, 0.05));
      goat(b, [3.9, 0.1, -3.0], 2.2);
      oilLamp(b, [-1.7, 1.5, zc0 + 0.12], 2.2);
      b.box(0.4, 0.15, 0.7, P.basaltGalilee, { at: [-0.8, 0.08, -2.4], rotY: 0.3 });
    }

    // ---- the yard: paved, with an outside stair, a store and the cistern
    const y1 = 11.5, yh = 2.0, pave = tint(P.nariChalk, -0.04);
    slab(b, rect(-X + 0.5, X - 0.5, zF, y1 - 0.5), 0, 0.07, tint(pave, -0.05));
    b.ashlar(X * 2 - 1.2, y1 - zF - 0.6, 0, pave, { at: [0, 0.09, y1 - 0.6], rot: [-Math.PI / 2, 0, 0], manner: 'rubble', course: 0.75, stone: 1.2, stones: 60 });
    const yard = { manner: 'rubble' as const, stones: 36, stone: 0.7, upper: { from: 0.9, color: mud } };
    wall(b, rect(-X, -X + 0.5, zF, y1), 0, yh, stone, { ...yard, only: ['-x', '+z'], seed: 11 });
    wall(b, rect(-X + 0.5, 2.4, y1 - 0.5, y1), 0, yh, stone, { ...yard, only: ['+z'], seed: 12, ops: [hole('+z', -0.8, 1.7, 1.9)] });
    b.box(2.3, 0.2, 0.62, P.cedarBeam, { at: [-0.8, 1.88, y1 - 0.25] });
    // the store: one long room with a lower roof
    wall(b, rect(2.4, X, 5.4, y1), 0, 2.5, stone, { ...yard, stones: 50, only: ['+x', '+z'], seed: 13, ops: [op('-x', 8.4, 1.0, 1.8, 0, { color: P.cedarBeam, reveal: 0.25 }), op('+x', 8.4, 0.4, 0.4, 1.7), op('+z', 4.4, 0.4, 0.4, 1.7)] });
    flatRoof(b, rect(2.4, X, 5.4, y1), 2.5, mudTop, { parapet: 0.3, pt: 0.28 });
    beamEnds(b, '-x', 6, 10.9, 2.4, 2.3, 8);
    quoins(b, X, y1, 1, 1, 2.5, cutStone);
    wall(b, rect(X - 0.5, X, zF, 5.4), 0, yh, stone, { ...yard, stones: 20, only: ['+x'], seed: 14 });
    // the stair up the left side to the upper floor
    b.stairs(1.15, f2, 4.4, 13, tint(stone, 0.02), { at: [-5.3, 0.05, 6.75] });
    slab(b, rect(-5.95, -4.6, zF, 4.6), 0, f2 + 0.05, tint(stone, 0.02));
    b.panel(0.95, 1.85, P.cedarBeam, { at: [-5.25, f2 + 0.05, zF], depth: 0.07 });
    b.collider(1.3, 5.5, { at: [-5.3, 0, 6.2] });
    cisternHead(b, [-3.0, 0.07, 9.4], 0.2, { r: 0.42, h: 0.5, color: cutStone });
    donkey(b, [0.9, 0.09, 9.0], 2.3, { panniers: true });
    waterJars(b, [1.6, 0.09, 4.05], 0, { kind: 'zir', n: 2 });
    b.light([0, 0, 4.6], 2.4, 0xffb060);
    oilLamp(b, [1.35, 1.45, zF + 0.1], 0.1);
  },
};
