import { P, cisternHead, donkey, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { beamEnds, drying, flatRoof, hole, jar, oilLamp, op, rect, slab, wall } from './shared';

export const patricianHouse: BuildingDef = {
  id: 'patrician-house',
  name: 'Patrician house',
  style: 'Late Bronze Age, Canaan under Egypt',
  date: 'about 1400 BC',
  summary:
    'The kings of Egypt take tribute from Canaan and leave its towns to local families. The richest of them live like this: a heavy block of mud brick on field stones, with walls more than a metre thick, twice as large as the houses round it. ' +
    'The hall below is a warehouse of grain, oil and wine in tall jars; the family lives above it. There is no cut stone and no carving: size and a second storey are the show. ' +
    'What excavation finds is the ground floor, the flat bases of the posts and the lowest steps of the stair. The upper rooms and the roof are worked out from the thickness of the walls and the burnt debris.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber posts and beams', 'brush and rolled earth'],
  modelledOn:
    'Two houses one above the other at Tel Batash (biblical Timnah), some twenty kilometres south of Lod, excavated by George Kelm and Amihai Mazar between 1977 and 1989: Building 475 of the 1400s BC and Building 315, built on its ruins and burnt in the 1300s BC. In the later one lay rows of shattered jars, some with charred wheat, and two skeletons were found with bronze arrowheads and spearheads. Who burnt it is not known. The size and the regular rows of posts are simplified here.',
  influences: ['egyptian-rule'],
  lookFor: [
    { label: 'Pillared hall', note: 'Two rows of timber posts on flat stone bases carry the floor above. The posts have rotted or burnt; the bases stay where they were set.', at: [3.3, 1.8, -3.6] },
    { label: 'Storage jars', note: 'Rows of pointed jars held grain, oil and wine. Taxes and tribute were counted in such goods, so a full store was wealth.', at: [5.0, 1.1, -7.4] },
    { label: 'Thick walls', note: 'Field stones below, sun-dried brick above, 1.2 metres through. Walls like these are the reason archaeologists give the house a second storey.', at: [7.05, 0.8, 0.4] },
    { label: 'Corner stair', note: 'A stair rises round the corner of the hall to the rooms where the family lived. Grain was kept in the space under the steps.', at: [-1.6, 1.6, -7.6] },
    { label: 'Living rooms above', note: 'Lighter, plastered rooms, open to the breeze. How they were divided is a guess.', at: [-3.5, 4.6, 2.05] },
    { label: 'Yard and cistern', note: 'Cisterns cut in the rock and lined with plaster spared the daily walk to the spring.', at: [3.6, 0.7, 6.2] },
  ],
  build(b) {
    const stone = b.pick([P.fieldStone, tint(P.fieldStone, 0.03), tint(P.mizziLimestone, -0.05)]);
    const mud = b.pick([P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.03), tint(P.mudPlasterLevant, 0.02)]);
    const X = 7, zF = 2, zB = -10, t = 1.2, f2 = 3.0, top = 5.9;
    const cut = b.cutaway;
    const masonry = { manner: 'rubble' as const, stones: 95, stone: 0.62 };
    const lay = { ...masonry, upper: { from: 1.1, color: mud } };
    const slot = (s: '+z' | '-z' | '+x' | '-x', p: number, y = 4.1) => op(s, p, 0.55, 0.75, y, { reveal: 0.4 });
    const vent = (s: '-z' | '+x' | '-x', p: number) => op(s, p, 0.3, 0.45, 2.0, { reveal: 0.4, color: tint(P.oakDark, -0.05) });
    // looked at closely, the right half of the house is cut down to its footings and the upper storey is gone from it
    const low = 1.1;

    slab(b, rect(-X + 0.3, X - 0.3, zB + 0.3, zF - 0.3), 0, 0.08, P.rendzinaSoil);

    // ---- the four walls
    wall(b, rect(-X, -X + t, zB, zF), 0, top, stone, { ...lay, only: ['-x', '+z'], ops: [vent('-x', -6.6), vent('-x', -1.4), slot('-x', -7.4), slot('-x', -4), slot('-x', -0.6)] });
    wall(b, rect(X - t, X, zB + t, zF), 0, cut ? low : top, stone, { ...lay, ...(cut ? { upper: undefined } : {}), only: cut ? ['+x', '-x', '+z'] : ['+x', '+z'], seed: 2, ops: cut ? [] : [vent('+x', -6.6), vent('+x', -1.4), slot('+x', -7.4), slot('+x', -4), slot('+x', -0.6)] });
    const back = (r: { x0: number; x1: number }, h: number, seed: number) => wall(b, rect(r.x0, r.x1, zB, zB + t), 0, h, stone, { ...lay, stones: 50, only: ['-z'], seed, ops: [vent('-z', r.x0 + 2.6), slot('-z', r.x0 + 2.0), ...(r.x1 - r.x0 > 6 ? [slot('-z', r.x0 + 6.4)] : [])].filter((q) => h > 5 || q.sill! < 3) });
    back({ x0: -X + t, x1: -2.4 }, top, 3);
    back({ x0: -2.4, x1: X }, cut ? 2.7 : top, 4);
    // the front, with its door under a beam
    wall(b, rect(-X + t, -2.4, zF - t, zF), 0, top, stone, { ...lay, stones: 34, only: ['+z'], seed: 5, ops: [slot('+z', -4.2)] });
    wall(b, rect(-2.4, 0.6, zF - t, zF), 0, cut ? f2 : top, stone, { ...lay, stones: 30, only: ['+z'], seed: 11, ops: [hole('+z', -1.2, 1.15, 1.95), ...(cut ? [] : [slot('+z', -1.2)])] });
    wall(b, rect(0.6, X - t, zF - t, zF), 0, cut ? low : top, stone, { ...lay, ...(cut ? { upper: undefined } : {}), stones: 60, only: ['+z'], seed: 6, ops: cut ? [] : [slot('+z', 1.6), slot('+z', 4.4)] });
    b.box(1.9, 0.22, t + 0.1, P.cedarBeam, { at: [-1.2, 1.95, zF - t / 2] });
    b.box(1.4, 0.12, t + 0.3, tint(stone, 0.05), { at: [-1.2, 0.02, zF - t / 2] });
    b.box(1.0, 1.8, 0.09, P.cedarBeam, { at: [-1.75, 0.1, zF - t - 0.5], rotY: 1.45 });

    // ---- the roof: trodden earth on beams, lived on in summer
    const roofMud = tint(mud, 0.015);
    if (cut) {
      flatRoof(b, rect(-X, -2.4, zB, zF), top, roofMud, { parapet: 0.55, pt: 0.4 });
      // the wall between the upper rooms, and the floor they stand on, cut through
      slab(b, rect(-X + t, -2.4, zB + t, zF - t), f2 - 0.35, 0.35, tint(mud, -0.05));
      wall(b, rect(-2.75, -2.4, zB + 3.6, zF - t), f2, top - f2, mud, { ops: [hole('+x', -1.0, 0.95, 1.9), hole('+x', -4.4, 0.95, 1.9)] });
      beamEnds(b, '+x', zB + 3.8, zF - t - 0.3, -2.4, f2 - 0.28, 9);
    } else {
      flatRoof(b, rect(-X, X, zB, zF), top, roofMud, { parapet: 0.55, pt: 0.4 });
    }
    beamEnds(b, '+z', -X + 0.7, cut ? -2.7 : X - 0.7, zF, top - 0.2, cut ? 7 : 19);
    beamEnds(b, '-z', -X + 0.7, cut ? -2.7 : X - 0.7, zB, top - 0.2, cut ? 7 : 19);
    roofRoller(b, [-4.6, top + 0.33, -1.6], 0.4);
    drying(b, [-4.4, top + 0.33, -5.6], 1.9, 1.5, tint(P.frescoRed, 0.03));
    // a light shelter of poles and brush where people slept in the hot months
    b.loose(() => {
      for (const x of [-6.0, -3.2]) for (const z of [-9.0, -7.2]) b.box(0.1, 1.9, 0.1, P.cedarBeam, { at: [x, top + 0.3, z], jitter: false });
      b.box(3.5, 0.16, 2.5, P.thatchOld, { at: [-4.6, top + 2.2, -8.1] });
    });

    // ---- the hall: posts on flat bases, beams, jars
    if (cut) {
      for (const x of [-1.6, 3.3]) {
        for (const z of [-7.0, -4.2, -1.4]) {
          b.cyl(0.42, 0.16, tint(stone, 0.06), { at: [x, 0.08, z], segs: 7 });
          b.cyl(0.19, f2 - 0.85, P.cedarBeam, { at: [x, 0.24, z], segs: 7 });
        }
        b.box(0.3, 0.26, 8.6, P.cedarBeam, { at: [x, f2 - 0.61, -4.3] });
      }
      for (let i = 0; i < 6; i++) b.box(5.2, 0.16, 0.16, P.cedarBeam, { at: [0.9, f2 - 0.35, -7.8 + i * 1.35], jitter: false });
      for (let i = 0; i < 7; i++) jar(b, [1.0 + i * 0.68, 0.08, -8.35], 1.05, i % 2 ? P.mudBrickCanaan : tint(P.mudBrickCanaan, 0.06));
      for (let i = 0; i < 6; i++) jar(b, [5.35, 0.08, -7.4 + i * 0.72], 1.0, i % 2 ? tint(P.mudBrickCanaan, 0.03) : tint(P.mudBrickCanaan, -0.03));
      // the stair along the back wall
      b.stairs(1.15, f2 - 0.1, 4.0, 12, tint(stone, 0.02), { at: [-1.45, 0.08, -8.2], rotY: Math.PI / 2 });
      oilLamp(b, [1.2, 1.1, zF - t - 0.05], 2.4);
      b.box(0.5, 0.16, 0.85, P.basaltGalilee, { at: [1.6, 0.08, -2.6], rotY: 0.5 });
    }

    // ---- the yard: a lower wall, the gate, the cistern, the oven
    const y1 = 10, yh = 2.1;
    const yard = { ...masonry, stones: 60, upper: { from: 0.8, color: mud } };
    wall(b, rect(-X, -X + 0.55, zF, y1), 0, yh, stone, { ...yard, only: ['-x', '+z'], seed: 7 });
    wall(b, rect(X - 0.55, X, zF, y1), 0, yh, stone, { ...yard, only: ['+x', '+z'], seed: 8 });
    wall(b, rect(-X + 0.55, X - 0.55, y1 - 0.55, y1), 0, yh, stone, { ...yard, stones: 80, only: ['+z'], seed: 9, ops: [hole('+z', 0.6, 1.5, 1.85)] });
    b.box(2.1, 0.2, 0.7, P.cedarBeam, { at: [0.6, 1.85, y1 - 0.275] });
    b.box(1.35, 1.75, 0.08, P.cedarBeam, { at: [-0.1, 0.06, y1 - 1.2], rotY: 1.4 });
    slab(b, rect(-X + 0.55, X - 0.55, zF, y1 - 0.55), 0, 0.06, tint(P.rendzinaSoil, -0.02));
    cisternHead(b, [3.6, 0.05, 6.2], 0.3, { r: 0.42, h: 0.5, color: tint(stone, 0.05) });
    tabun(b, [-5.3, 0.06, 7.8], 2.2, { color: tint(mud, -0.06), lit: true });
    // a lean-to for the animals against the side wall
    for (const z of [2.6, 5.4]) b.box(0.16, 2.0, 0.16, P.cedarBeam, { at: [-3.9, 0.05, z], jitter: false });
    b.box(2.9, 0.2, 3.5, P.thatchOld, { at: [-5.1, 2.05, 4.0], rot: [0, 0, 0.05] });
    b.box(0.6, 0.45, 2.0, tint(stone, 0.02), { at: [-6.05, 0.05, 4.0] });
    donkey(b, [-4.8, 0.06, 4.1], -1.3);
    for (let i = 0; i < 3; i++) jar(b, [5.6 - i * 0.62, 0.06, 2.45], 0.9, tint(P.mudBrickCanaan, 0.04));
  },
};
