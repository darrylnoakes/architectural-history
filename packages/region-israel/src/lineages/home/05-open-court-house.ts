import { P, cisternHead, donkey, goat, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, beamEnds, bx, door, drying, flats, floors, hand, holes, jar, ladder, lampNiche, maybe, onFace, onPlane, oneOf, pit, room, shelter, size, trait, yardWall, type Side } from './shared';

/** About 450 BC: rooms on three sides of an open yard; two centuries later a stair round a pillar and rooms cut in the chalk below. */
export const openCourtHouse: BuildingDef = {
  id: 'open-court-house',
  name: 'Open-court house',
  style: 'Persian and Hellenistic',
  date: 'about 450 BC',
  summary:
    'Few people seem to have lived on the mound in the century after the Babylonians. Under the kings of Persia, and then of Egypt and Syria, a small place grew up there again. The rows of stone pillars are gone: the rooms now stand round an open yard, each with its own door to it, and the work of the day is done outside. ' +
    'We know of no Persian-period house plan from Gezer, and this first form is borrowed from buildings nearer the coast, not all of them certainly homes. ' +
    'Houses of the third and second centuries BC are much better known, from Maresha, a day’s walk to the south.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber beams and rolled mud', 'soft chalky limestone (from about 225 BC)'],
  lookFor: [
    { label: 'Open court', note: 'The rooms take their light and air from the yard. The lane gets a blank wall and one door.', at: [0.4, 0.4, 2.2] },
    { label: 'Rooms on three sides', note: 'Each opens straight to the yard. Which was the kitchen, the store or the bedroom is known only where pots or an oven were left in place.', at: [2.3, 1.6, -1.2] },
    { label: 'Brick on stone', note: 'A footing of field stones keeps the damp out of walls of sun-dried brick, as in the houses before.', at: [4.1, 0.5, 7.7] },
    { label: 'Clay oven', note: 'Bread was baked in clay ovens like this. Its place in the yard is assumed.', at: [1.6, 0.6, 5.9] },
  ],
  modelledOn:
    'Generic. The yard with rooms on three sides follows Persian-period buildings such as one at Tel Ya’oz, near the lower Sorek. Its plan is partly reconstructed; the excavators call it a private house, but another scholar suspects an official’s. The mud brick is assumed. The later changes follow the houses dug at Maresha by Amos Kloner. At Gezer, Steven Ortiz and Samuel Wolff (2006 to 2009) found walls of at least three Hellenistic buildings, but no floors: an earlier dig had removed them. Between these and the house burnt in the eighth century BC they found only scraps of building, a silo, pits and dog burials.',
  revisions: [
    {
      year: -225,
      note: 'By about 225 BC the back of the house has been rebuilt in blocks of soft limestone, with an upper room. The stair to it winds round a pillar in the corner of the yard, as in a house at Maresha. Steps in the yard go down to a store and a cistern cut in the chalk. At Maresha such caves also held oil presses, baths and niches for pigeons; here the cave, and the date of the change, are assumed.',
    },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(-225), inA: Side = s > 0 ? '-x' : '+x', inB: Side = s > 0 ? '+x' : '-x';
    const mud = oneOf(b, 'mud', [mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.22), P.mudPlasterLevant, tint(P.mudPlasterLevant, 0.03), mix(P.mudPlasterLevant, P.limePlasterLevant, 0.35)]);
    const stone = oneOf(b, 'stone', [P.fieldStone, mix(P.fieldStone, P.mizziLimestone, 0.6), tint(P.fieldStone, 0.03)]), chalk = mix(P.nariChalk, P.limePlasterLevant, 0.35);
    const H = size(b, 'h', 2.75, 3.15, 2.95), foot = 0.6, lay = { stone: 1.2, course: 0.32 }, zf = -3.3, ax = s * 2.35, bx0 = -s * 2.75;
    const wz = size(b, 'wing', 1.8, 4.6, 3.1), earth = mix(P.rendzinaSoil, mud, 0.3), dig = cut && late;

    // the yard; opened, from 225 BC, the ground round the cave is laid by `cutPits`
    if (!dig) floors(b, [[bx0, ax, zf - 0.1, 7.3], [-s * 5.7, bx0, wz - 0.1, 7.3]], 0.03, earth);
    else floors(b, [[bx0, ax, zf - 0.1, -0.4], [bx0, ax, 6.0, 7.3], [-s * 5.7, bx0, wz - 0.1, 7.3]], 0.05, earth);

    // ---- a wing to the lane on one side, a shorter one on the other
    const wood = { jamb: P.cedarBeam };
    const A = room(b, ax, s * 5.95, zf - 0.02, 7.7, H - 0.15, mud, { foot, stone, show: ['+z', inA], lay, key: 'A', ...(cut ? { open: 0.09, floor: tint(earth, 0.04), inside: tint(mud, 0.05) } : {}) });
    const B = room(b, -s * 5.95, bx0, zf - 0.02, wz, H - 0.3, tint(mud, -0.015), { foot, stone, show: ['+z', inB], lay, key: 'B' });
    onFace(b, A, '+z', (u) => { holes(b, [[u(s * 4.15), 1.95, 0.45, 0.4]]); beamEnds(b, u(s * 2.9), u(s * 5.4), H - 0.72, 0.85); });
    onFace(b, A, inA, (u) => { door(b, u(-1.2), 0, 0.85, 1.65, wood); door(b, u(4.4), 0, 0.85, 1.65, wood); holes(b, [[u(1.6), 1.7, 0.4, 0.4]]); });
    onFace(b, B, inB, (u) => { if (!late) door(b, u(-1.2), 0, 0.85, 1.65, wood); door(b, u(wz - 0.9), 0, 0.85, 1.65, { ...wood, leaf: P.cedarBeam }); });
    if (cut) {
      // two rooms with their things: jars, a bench, a mat, a loom leaning on the wall
      bx(b, ax + s * 0.36, s * 5.6, 0.09, 1.5, 2.5, 2.85, mud);
      bx(b, s * 5.15, s * 5.6, 0.09, 0.5, 3.0, 7.2, tint(mud, -0.03));
      b.loose(() => {
        floors(b, [[s * 3.2, s * 4.9, 5.2, 6.8]], 0.11, P.reedMat);
        floors(b, [[s * 3.4, s * 4.7, 5.35, 6.65]], 0.125, 0x7d4438);
      });
      for (const i of [0, 1, 2]) jar(b, [s * (5.2 - (i % 2) * 0.55), 0.09, -2.6 + i * 0.45], 0.25, i % 2 ? P.terracotta : tint(P.mudPlasterLevant, 0.02), 1.4);
      b.loose(() => {
        for (const k of [0, 1]) b.beam([s * (3.4 + k * 1.3), 0.09, 1.85], [s * (3.4 + k * 1.3), 1.9, 2.4], 0.07, 0.07, P.cedarBeam, Q);
        b.beam([s * 3.25, 1.85, 2.39], [s * 4.85, 1.85, 2.39], 0.08, 0.08, P.cedarBeam, Q);
        b.box(1.1, 1.25, 0.03, 0xb99a72, { at: [s * 4.05, 0.62, 2.0], rot: [0.295, 0, 0], ...Q });
      });
    } else if (maybe(b, 'crop', 0.6)) drying(b, s * 4.15, 5.0, A.roof, 2.3, 2.6, oneOf(b, 'crop', [P.barleyField, 0x5b2b3c, P.mosaicOchre]));

    // ---- the back range: brick, and from 225 BC limestone with an upper room
    const back = late
      ? room(b, -5.95, 5.95, -7.75, zf, H, tint(chalk, -0.05), { foot: 0.02, stone: chalk, show: ['+z', '-z'], all: true, lay: { stone: 1.25, course: 0.62, rough: 0.5 }, key: 'late', parapet: 0.3, floor: tint(mud, 0.02) })
      : room(b, -5.95, 5.95, -7.75, zf, H, tint(mud, 0.015), { foot, stone, show: ['+z', '-z'], lay, key: 'back' });
    const pale = { jamb: tint(chalk, 0.03), lintel: tint(chalk, 0.03), jw: 0.18 };
    onFace(b, back, '+z', () => { door(b, s * 1.2, 0, 0.95, 1.75, late ? pale : wood); if (!late) holes(b, [[-s * 0.9, 1.85, 0.4, 0.4]]); lampNiche(b, s * 0.35, 1.25); });
    onFace(b, back, '-z', (u) => holes(b, [[u(-s * 3.4), 1.95, 0.42, 0.42], [u(s * 2.6), 1.95, 0.42, 0.42]], late ? chalk : P.cedarBeam));

    // ---- the lane: a wall with the one door
    const gx = -s * size(b, 'gate', -0.6, 2.6, 0.9), gy = 2.15, lo = Math.min(-s * 5.75, ax), hi = Math.max(-s * 5.75, ax);
    yardWall(b, gx - 0.6, 7.3, lo, 7.3, gy, mud, { foot, stone, show: 1, lay, key: 'a' });
    yardWall(b, hi, 7.3, gx + 0.6, 7.3, gy, mud, { foot, stone, show: 1, lay, key: 'b' });
    yardWall(b, -s * 5.74, wz - 0.1, -s * 5.74, 7.5, gy, mud, { foot, stone, key: 'c' });
    for (const f of ['+z', '-z'] as const) onPlane(b, f, 7.3 + (f === '+z' ? 0.02 : -0.02), (u) => door(b, u(gx), 0, 1.15, 1.8, { leaf: P.cedarBeam, out: 0.2 }));

    // ---- the yard
    tabun(b, [s * 1.6, 0.04, 6.0], -s * 2.2, { r: 0.52, color: tint(P.mudBrickCanaan, 0.02), lit: true });
    b.light([s * 1.2, 0, 5.6], 2.2, 0xff8a3c);
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2;
    for (let i = 0; i < n; i++) jar(b, [s * (1.95 - (i % 2) * 0.1), 0.04, 0.4 + i * 0.6], 0.25, i % 2 ? tint(P.mudPlasterLevant, 0.02) : P.terracotta, 1.4);
    if (maybe(b, 'beast', 0.35, false)) donkey(b, [-s * 4.3, 0.04, 6.1], s * 1.4);
    else goat(b, [-s * 4.4, 0.04, 6.0], s * 1.2, { color: oneOf(b, 'goat', [0x3b332d, 0x8d7a62]) });
    if (maybe(b, 'mat', 0.5, false)) shelter(b, -s * 5.5, bx0 - s * 0.3, -2.6, wz - 0.8, B.roof, 1.6);

    // ---- up to the roof: at first by a ladder, later by a stair round a pillar
    if (!late) {
      ladder(b, [-s * 1.6, 0.03, zf + 1.15], [-s * 1.6, H + 0.35, zf + 0.12], 0.5, 6);
      pit(b, [-s * 1.0, 0.02, 3.4], 0.55, stone, P.wattle);
    } else {
      const cx = -s * 1.45, cz = zf + 1.22, top = back.roof + 0.12, w = 0.8;
      // twelve steps, two to a square, from the front of the pillar round its outer side to the roof
      const way: [number, number, 'x' | 'z'][] = [[1, 1, 'x'], [0, 1, 'x'], [-1, 1, 'x'], [-1, 0, 'z'], [-1, -1, 'z'], [0, -1, 'x']];
      way.forEach(([i, j, along], k) => {
        for (const q of [0, 1]) {
          const x = cx + s * i * w, z = cz + j * w, e = (q ? 1 : -1) * (w / 4), up = i < 1 && j < 0 && along === 'x' ? 1 : -1;
          const X = along === 'x' ? x + s * e * up : x, Z = along === 'z' ? z - e : z, dx = along === 'x' ? w / 4 : w / 2, dz = along === 'z' ? w / 4 : w / 2;
          bx(b, X - dx, X + dx, 0, (top * (k * 2 + q + 1)) / 12, Z - dz, Z + dz, tint(chalk, (k + q) % 2 ? -0.02 : 0.015));
        }
      });
      bx(b, cx - 0.4, cx + 0.4, 0, top + 0.75, cz - 0.4, cz + 0.4, tint(chalk, -0.035));
      const U = room(b, s * 5.92, s * size(b, 'uw', 0.2, 1.6, 0.6), -7.72, zf - 0.03, 2.5, tint(P.limePlasterLevant, -0.03), { y0: back.roof, parapet: 0.3, floor: tint(mud, 0.03), t: 0.28, key: 'U' });
      onFace(b, U, inA, (u) => flats(b, [[u(-5.0), 0.05, 0.8, 1.65]], SHADE));
      onFace(b, U, '+z', () => { holes(b, [[s * 2.4, 0.95, 0.5, 0.6], [s * 4.3, 0.95, 0.5, 0.6]], chalk); beamEnds(b, Math.min(U.x0, U.x1) + 0.6, Math.max(U.x0, U.x1) - 0.6, 2.05, 1.1); });
      onFace(b, U, '-z', (u) => holes(b, [[u(s * 3.3), 1.05, 0.45, 0.5]], chalk));
      if (cut) {
        b.cutPits([{ x: -s * 0.35, z: 2.75, w: 1.9, d: 3.6, depth: 2.2, steps: { side: '+z', w: 0.8, at: -s * 0.5, riser: 0.245, tread: 0.3 }, color: P.chalkCut }], { paving: mix(P.nariChalk, P.rendzinaSoil, 0.4), rough: false });
        for (const i of [0, 1]) jar(b, [s * (0.0 + i * 0.35), -2.19, 1.35 + i * 0.5], 0.23, i ? P.terracotta : undefined, 1.4);
      } else {
        bx(b, -s * 0.35 - 1.0, -s * 0.35 + 1.0, 0, 0.16, 2.2, 4.5, tint(chalk, -0.03));
        floors(b, [[-s * 0.35 - 0.6, -s * 0.35 + 0.6, 3.0, 4.3]], 0.175, SHADE);
      }
      cisternHead(b, [-s * 2.0, 0.04, 5.6], 0, { r: 0.38, h: 0.45, color: chalk, trough: false });
    }

    b.collider(11.9, 4.5, { at: [0, 0, -5.52] });
    b.collider(3.6, 11, { at: [s * 4.15, 0, 2.2] });
    b.collider(3.2, wz - zf, { at: [-s * 4.35, 0, (wz + zf) / 2] });
    if (late) b.collider(2.4, 2.4, { at: [-s * 1.45, 0, zf + 1.22] });
    b.collider(0.4, 7.5 - wz, { at: [-s * 5.74, 0, (wz + 7.5) / 2] });
    b.collider(gx - 0.6 - lo, 0.4, { at: [(lo + gx - 0.6) / 2, 0, 7.3] });
    b.collider(hi - gx - 0.6, 0.4, { at: [(hi + gx + 0.6) / 2, 0, 7.3] });
  },
};
