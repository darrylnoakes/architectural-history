import { P, cisternHead, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, bed, beamEnds, bx, door, drying, fire, floors, hand, holes, jar, ladder, maybe, onFace, onPlane, oneOf, quern, room, shelter, size, stoneSkin, table, trait, trodden } from './shared';

/** About 650 BC: rooms on three sides of a small court floored with crushed stone, under flat clay roofs. After house walls in the Potters' Quarter and by the Sacred Spring at Corinth. */
export const smallCourtHouse: BuildingDef = {
  id: 'small-court-house',
  name: 'House round a small court',
  style: 'Archaic',
  date: 'about 650 BC',
  summary:
    'Corinth is rich, ruled by one family and then by tyrants, and its pots go to every port in the west. Its houses are still small and plain. ' +
    'The single oval room of the old villages has become several square ones, side by side, and each opens on a court with a well. ' +
    'Work and family share the space: at Corinth metal was smelted in houses of the 600s BC, and later bronze was cast in a court. Tiles are new and made for temples. When ordinary houses first had them is not certain.',
  materials: ['rubble and poros', 'sun-dried mud brick', 'clay plaster', 'crushed limestone', 'timber, reeds and clay'],
  lookFor: [
    { label: 'Court of crushed stone', note: 'A floor of pounded limestone or poros, white and hard underfoot. It was found in a house of the 600s BC by the Sacred Spring and in later ones.', at: [-1.2, 0.3, -0.6] },
    { label: 'Well in the corner', note: 'In the Potters’ Quarter the well stood in a corner of the court, close to the store room.', at: [1.75, 0.8, 1.3] },
    { label: 'Rooms side by side', note: 'You reach each room from the court, not through another room. This was new in the 700s and 600s BC.', at: [-1.6, 1.4, -2.45] },
    { label: 'Flat clay roof', note: 'Inferred. No roof of such a house has been found. Tiles were still new and used on temples, which leaves clay or thatch.', at: [2.6, 3.1, -4.4] },
  ],
  modelledOn:
    'A house in the Potters’ Quarter at Corinth, found under a small shrine and cleared again by Charles Williams in 1980 and 1981. About 12 m from north to south as measured on the published plan, it had a court of about 4.5 m with a well, and a single row of rooms on three sides. The fourth side had fallen over the cliff. It was pulled down after 450 BC and the date it was built is not given. One of two houses of the 600s BC by the Sacred Spring, dug in 1970, had the same kind of floor. The street door, the wall on the lost side and everything above the footings are reconstructed.',
  revisions: [
    { year: -520, note: 'A bronze caster works in the court. Small burnt pits, a drip of bronze and an old roof tile used as a stand for the crucible were found in a court of the 500s BC by the Sacred Spring, and a piece of a clay mould in a well near it. That a family still lived round such a court is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(-520), X = 5.05, zb = -6.3, zr = -2.4, za = 2.1, zf = 5.95, xi = s * 2.4;
    const mud = oneOf(b, 'mud', [mix(P.mudPlaster, P.limewash, 0.42), P.mudPlaster, mix(P.mudPlaster, P.intonacoOchre, 0.22), mix(P.mudPlaster, P.mudbrick, 0.35)]), stone = oneOf(b, 'stone', [P.porosStone, mix(P.porosStone, P.rubble, 0.5), P.rubble]);
    const H = size(b, 'h', 2.7, 3.1, 2.9), hw = (h: number) => (cut ? Math.min(h, 2.1) : h), wood = P.oak, earth = mix(P.earth, mud, 0.45), clay = tint(mud, 0.05), white = mix(P.porosStone, P.limewash, 0.5);
    const base = { foot: 0.6, stone, parapet: 0.1, uneven: 0.03, lean: 0.004, t: 0.45, floor: clay, show: [], ...(cut ? { open: 0.06, inside: tint(mud, 0.05), floor: earth } : {}) };
    const lay = { rough: 0.7, stone: 0.95, course: 0.3 }, lo = Math.min, hi = Math.max;

    floors(b, [[-X + 0.1, X - 0.1, zr - 0.2, zf - 0.2]], 0.03, earth);
    floors(b, [[lo(-s * 4.65, xi), hi(-s * 4.65, xi), zr, za]], 0.05, white);

    // ---- two rooms at the back, one narrow room down the side, a store and a small room by the lane
    const split = s * size(b, 'split', -0.6, 0.6, 0.2), pa = -s * 2.6, pb = -s * 0.9;
    const A = room(b, split, s * X, zb, zr, hw(H), mud, { ...base, key: 'A' });
    const B = room(b, -s * X, split - s * 0.02, zb + size(b, 'back', 0, 0.5, 0.25), zr, hw(H - size(b, 'step', 0.15, 0.4, 0.25)), tint(mud, -0.015), { ...base, key: 'B' });
    const C = room(b, xi, s * X, zr + 0.02, za, cut ? 1.5 : 2.35, tint(mud, 0.01), { ...base, key: 'C' });
    const D = room(b, pb, s * X, za + 0.02, zf, cut ? 1.2 : H - 0.3, tint(mud, -0.01), { ...base, key: 'D' });
    const E = room(b, -s * X, pa, za + 0.02, zf, cut ? 1.2 : H - size(b, 'step2', 0.35, 0.6, 0.45), mud, { ...base, key: 'E' });
    // the lost side: a wall, with a mat roof over the cooking place
    bx(b, -s * X, -s * (X - 0.42), 0, 0.6, zr, za, tint(stone, -0.05));
    bx(b, -s * (X - 0.02), -s * (X - 0.4), 0.6, 2.05, zr, za, mud);
    // the passage from the lane, roofed, with the only door
    bx(b, pa, pb, cut ? 1.95 : 2.05, cut ? 2.1 : 2.45, zf - 0.42, zf - 0.02, mud);
    if (!cut) bx(b, pa, pb, 2.3, 2.48, za + 0.1, zf - 0.02, clay);
    onPlane(b, '+z', zf - 0.2, () => door(b, (pa + pb) / 2, 0.03, 1.15, 1.92, { leaf: oneOf(b, 'leaf', [wood, P.oakDark, P.oakSilver]), jamb: wood, jw: 0.2 }));

    // ---- openings
    const beams = (r: typeof A, side: '+z' | '-z') => { if (!cut) onFace(b, r, side, () => beamEnds(b, r.x0 + 0.5, r.x1 - 0.5, r.h - 0.42, 1.2, 0.16, P.oakSilver)); };
    for (const [r, k] of [[D, 'd'], [E, 'e']] as const) onFace(b, r, '+z', () => { stoneSkin(b, r.x0 + 0.06, r.x1 - 0.06, 0.02, 0.6, stone, { ...lay, key: k }); if (!cut) holes(b, [[(r.x0 + r.x1) / 2 + s * 0.5, 1.75, 0.35, 0.3]], wood); });
    for (const [r, k] of [[A, 'a'], [B, 'b']] as const) {
      onFace(b, r, '-z', (u) => { stoneSkin(b, u(r.x1) + 0.06, u(r.x0) - 0.06, 0.02, 0.6, stone, { ...lay, stone: 1.3, key: k }); holes(b, [[u((r.x0 + r.x1) / 2), 1.5, 0.38, 0.32]], wood); });
      beams(r, '+z');
    }
    beams(D, '+z');
    onFace(b, A, '+z', () => door(b, s * 1.3, 0.04, 0.85, 1.65));
    onFace(b, B, '+z', () => door(b, -s * 2.0, 0.04, 0.9, 1.7, { leaf: wood }));
    onFace(b, C, s > 0 ? '-x' : '+x', (u) => door(b, u(-1.2), 0.04, 0.8, cut ? 1.44 : 1.6, { lintel: cut ? mud : wood }));
    onFace(b, D, '-z', (u) => door(b, u(s * 0.4), 0.04, 0.85, cut ? 1.1 : 1.6, { leaf: wood, lintel: cut ? mud : wood }));

    // ---- the court
    cisternHead(b, [s * 1.75, 0.05, 1.35], 0, { r: 0.36, h: 0.62, color: P.porosStone, trough: false });
    shelter(b, -s * 4.55, -s * 3.0, -1.9, 0.6, 0.05, 1.95);
    fire(b, [-s * 3.9, 0.05, -0.7], 0.3);
    jar(b, [-s * 4.2, 0.05, 0.2], 0.22, 0x6b4a3c);
    if (!late) quern(b, [-s * 1.0, 0.05, 0.2], 0.4);
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 3, cream = 0xe0cc98;
    for (let i = 0; i < n; i++) jar(b, [s * (0.3 - i * 0.5), 0.05, zr + 0.4], 0.17, i % 2 ? P.terracotta : cream, 1.2);
    if (maybe(b, 'ladder', 0.6)) ladder(b, [-s * 0.3, 0.05, -1.5], [-s * 0.45, H + 0.3, zr + 0.05], 0.45, 5);
    if (!cut && maybe(b, 'crop', 0.5)) drying(b, s * 2.8, -4.3, A.roof + 0.04, 2.0, 1.6, oneOf(b, 'what', [P.barleyField, 0x5b2b3c]));

    if (cut) {
      // living room with a hearth, a sleeping room, the loom, the store with its jars
      b.cyl(0.5, 0.1, stone, { at: [-s * 2.3, 0.06, -4.2], segs: 9, ...Q });
      fire(b, [-s * 2.3, 0.08, -4.2], 0.26);
      bx(b, -s * 4.55, -s * 4.05, 0.06, 0.42, -5.4, -3.0, clay);
      table(b, -s * 0.9, -5.2, 0.9, 0.5, 0.06, 0.5);
      bed(b, s * 3.6, s * 4.5, zb + 0.55, zb + 2.4, 0.06, 0x8a3f35);
      bed(b, s * 0.9, s * 2.6, zb + 0.5, zb + 1.3, 0.06, P.frescoOchre, s > 0 ? '-x' : '+x');
      b.loose(() => { for (const z of [-1.7, -0.3]) b.beam([s * 4.1, 0.06, z], [s * 4.5, 1.8, z], 0.08, 0.08, wood, Q); });
      b.loose(() => { b.beam([s * 4.48, 1.72, -1.85], [s * 4.48, 1.72, -0.15], 0.09, 0.09, wood, Q); });
      b.loose(() => { for (let i = 0; i < 5; i++) b.beam([s * 4.12, 0.4, -1.55 + i * 0.26], [s * 4.44, 1.68, -1.55 + i * 0.26], 0.02, 0.02, 0xe6dcc6, Q); });
      b.loose(() => { pithos(b, [s * 4.0, 0.06, 5.0], 0, { h: 1.15, lid: true }); });
      for (let i = 0; i < 3; i++) jar(b, [s * (2.9 - i * 0.75), 0.06, 5.1], 0.24, i % 2 ? cream : P.terracotta, 1.35);
      // small painted pots on a shelf in the room by the lane
      bx(b, -s * 4.55, -s * 3.1, 0.75, 0.82, za + 0.5, za + 0.85, P.pine);
      b.loose(() => { for (let i = 0; i < 3; i++) b.cyl(0.07, 0.18, i % 2 ? 0x5a3a2c : cream, { at: [-s * (3.3 + i * 0.36), 0.82, za + 0.67], rTop: 0.11, segs: 6, ...Q }); });
    }

    if (late) {
      // the caster: burnt pits in the floor, a crucible on an old tile, a mould, a basket of charcoal
      for (const [x, z, r] of [[-1.5, 0.6, 0.2], [-0.8, 1.2, 0.15], [-2.0, 1.4, 0.17], [-0.5, 0.2, 0.13]] as const) {
        trodden(b, s * x, z, r * 1.6, r * 1.6, 0.062, 0x8a5a44, 8);
        trodden(b, s * x, z, r, r, 0.07, 0x2f2925, 8);
      }
      b.loose(() => { b.group({ at: [s * 0.4, 0.05, 0.75], rotY: 0.4 }, () => { bx(b, -0.3, 0.3, 0, 0.05, -0.24, 0.24, P.corinthTile); for (const x of [0.27, -0.27]) bx(b, x - 0.03, x + 0.03, 0.05, 0.1, -0.24, 0.24, P.corinthTile); b.cyl(0.08, 0.13, 0x6b4a3c, { at: [0, 0.05, 0], rTop: 0.12, segs: 6, ...Q }); }); });
      b.loose(() => { b.cone(0.13, 0.22, P.windowLit, { at: [-s * 1.5, 0.07, 0.6], segs: 5, ...Q }); });
      b.light([-s * 1.5, 0.3, 0.6], 2.2, 0xff8a3c);
      b.loose(() => { for (let i = 0; i < 2; i++) bx(b, -s * (2.75 + i * 0.3) - 0.1, -s * (2.75 + i * 0.3) + 0.1, 0.05, 0.4, 1.35, 1.5, 0xc79a72); });
      b.loose(() => { b.cyl(0.2, 0.28, P.wattle, { at: [-s * 3.7, 0.05, 1.4], rTop: 0.25, segs: 5, ...Q }); });
      b.loose(() => { b.cyl(0.21, 0.02, 0x2f2925, { at: [-s * 3.7, 0.33, 1.4], segs: 5, ...Q }); });
    }
    b.collider(X * 2, zr - zb, { at: [0, 0, (zr + zb) / 2] });
    b.collider(X - 2.4, za - zr, { at: [s * (X + 2.4) / 2, 0, (za + zr) / 2] });
    b.collider(X + 0.9, zf - za, { at: [(pb + s * X) / 2, 0, (za + zf) / 2] });
    b.collider(X - 2.6, zf - za, { at: [(pa - s * X) / 2, 0, (za + zf) / 2] });
    b.collider(0.42, za - zr, { at: [-s * (X - 0.21), 0, (za + zr) / 2] });
    b.collider(1.7, 0.4, { at: [(pa + pb) / 2, 0, zf - 0.2] });
  },
};
