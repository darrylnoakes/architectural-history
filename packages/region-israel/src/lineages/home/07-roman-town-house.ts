import { P, cisternHead, donkey, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, beamEnds, bx, door, drying, flats, flight, floors, hand, holes, jar, ladder, lampNiche, maybe, onFace, onPlane, oneOf, patches, paving, quern, room, shelter, size, stoneSkin, trait, washing, yardWall, type Side } from './shared';

/** About AD 140: two households on one yard, behind a front range with a passage and a workshop on the lane. */
export const romanTownHouse: BuildingDef = {
  id: 'roman-town-house',
  name: 'House on a shared courtyard',
  style: 'Roman province of Syria Palaestina',
  date: 'about AD 140',
  summary:
    'After the revolt of 132 to 135 most people live below the mound, at the crossroads: Lydda, a town with famous Jewish teachers, which in 199 or 200 became a Roman city, Diospolis. Two families share this yard, its oven and its cistern. One lives over its workshop on the lane, the other in the low range at the back. ' +
    'The Mishnah, the collection of Jewish law put together about 200, has many rules for neighbours who share such a yard. ' +
    'No ordinary house of these years is known to us from Lydda itself. The form is put together from villages in Galilee, built here in plastered limestone rubble.',
  materials: ['limestone rubble', 'lime plaster', 'dressed limestone', 'timber beams and rolled mud'],
  lookFor: [
    { label: 'Passage from the lane', note: 'One door for all who live on the yard. The Mishnah says that neighbours can make each other pay for a gatehouse and its door.', at: [-1.2, 1.6, 7.8] },
    { label: 'Workshop', note: 'It opens to the lane, not the yard. By the Mishnah a neighbour may object to a shop in the yard, because the customers keep him awake.', at: [2.6, 1.6, 7.8] },
    { label: 'Rooms above', note: 'The family lives over its work, up a stone stair from the yard. A small house at Khirbet Shema’ in Galilee is restored in this way, with its workshop below; it may be later than this one.', at: [3.0, 4.6, 7.8] },
    { label: 'Window wall', note: 'A row of openings between a front and a back room lets light and air through. Here it also carries the roof beams. Known chiefly from Galilee and the Golan; its use here is assumed.', at: [-2.5, 1.6, -5.5] },
    { label: 'Shared yard', note: 'Cooking, washing and grinding are done here, in sight of the neighbours.', at: [0, 0.6, 0.6] },
  ],
  modelledOn:
    'Generic, from houses at Khirbet Shema’ and Meiron in Upper Galilee, dug by Eric Meyers and his colleagues in the 1970s, and the blocks of low houses round yards at Capernaum (Virgilio Corbo and Stanislao Loffreda). The excavators date the first large block at Meiron to between 135 and 250; Jodi Magness puts the houses there in the late fourth and early fifth centuries. A rich house of about 300, with mosaic floors, is known at Lod; for poorer ones we have found no published plan.',
  revisions: [
    { year: 230, note: 'By about 230 the two families have parted the yard with a wall. The Mishnah says that partners who want such a wall build it down the middle, each giving half the ground it stands on. The wall is drawn from that text, not from an excavated house, and its date is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, yard: Side = '-z';
    const wash = oneOf(b, 'wash', [mix(P.limePlasterLevant, P.mudPlasterLevant, 0.35), P.limePlasterLevant, mix(P.limePlasterLevant, P.kurkarSandstone, 0.25), tint(P.limePlasterLevant, -0.06)]);
    const stone = P.mizziLimestone, dressed = tint(P.melekeLimestone, -0.03), roofing = tint(P.mudPlasterLevant, 0.02), lay = { stone: 1.05, course: 0.42, rough: 0.9 };
    const zb = -7.8, zf = -2.9, zg = 3.2, zl = 7.75, px = -s * size(b, 'px', 0.7, 1.7, 1.2), h1 = 2.85, h2 = size(b, 'h2', 2.5, 2.9, 2.65), hs = size(b, 'hs', 2.9, 3.3, 3.05), hb = size(b, 'hb', 3.0, 3.35, 3.15);
    const pa = px + s * 0.75, pb = px - s * 0.75, mid = s * 0.9;

    paving(b, -5.9, 5.9, zf, zg, 0.03, mix(stone, P.nariChalk, 0.4), 1.6);
    floors(b, [[pb, pa, zg, 7.9]], 0.035, tint(stone, -0.06));

    // ---- the front range: a workshop with rooms over it, the passage, and a low store
    const W = room(b, pa, s * 5.95, zg, zl, h1, wash, { lean: 0.004, foot: 0.45, stone, show: ['+z', yard], lay, parapet: 0.05, uneven: 0.01, dip: 0, key: 'W' });
    const U = room(b, pa, s * 5.93, zg + 0.02, zl - 0.02, h2 + 0.3, tint(wash, 0.015), { y0: h1 - 0.05, lean: 0.006, parapet: 0.35, floor: roofing, key: 'U' });
    const S = room(b, pb, -s * 5.95, zg, zl, hs, tint(wash, -0.02), { foot: 0.45, stone, show: ['+z', yard], lay, floor: roofing, key: 'S' });
    bx(b, pb - s * 0.02, pa + s * 0.02, 2.3, 2.95, zg + 0.1, zl - 0.12, tint(wash, -0.01));
    const frame = { jamb: dressed, lintel: dressed, jw: 0.22 };
    onPlane(b, '+z', zl - 0.12, () => { door(b, px, 0, 1.06, 2.05, { ...frame, leaf: P.cedarBeam, out: 0.16 }); });
    onPlane(b, '-z', zg + 0.1, (u) => flats(b, [[u(px), 0, 1.5, 2.3]], SHADE));
    const wx = (pa + s * 5.95) / 2;
    onFace(b, W, '+z', () => {
      door(b, wx - s * 0.7, 0, 1.75, 2.0, frame);
      bx(b, wx - s * 0.7 - 0.85, wx - s * 0.7 + 0.2, 0, 0.75, 0.02, 0.4, tint(dressed, -0.03));
      lampNiche(b, wx + s * 0.75, 1.45);
      patches(b, [[wx + s * 1.9, 0.7, 1.2, 0.9]], tint(stone, -0.02));
    });
    onFace(b, U, '+z', () => { holes(b, [[wx - s * 1.7, 1.1, 0.6, 0.7], [wx + s * 1.1, 1.1, 0.6, 0.7]], dressed); beamEnds(b, U.x0 + 0.5, U.x1 - 0.5, h2 - 0.25, 1.15); });
    onFace(b, U, yard, (u) => { door(b, u(s * 5.0), 0.05, 0.85, 1.8, { ...frame, jw: 0.16, leaf: P.cedarBeam }); holes(b, [[u(s * 3.1), 1.1, 0.55, 0.65], [u(pa + s * 0.9), 1.1, 0.55, 0.65]], dressed); });
    onFace(b, W, yard, (u) => door(b, u(wx - s * 1.0), 0, 0.85, 1.75, { ...frame, jw: 0.16 }));
    onFace(b, S, '+z', () => holes(b, [[(pb - s * 5.95) / 2, 2.0, 0.45, 0.4]], dressed));
    onFace(b, S, yard, (u) => door(b, u(-s * 3.6), 0, 1.05, 1.8, { ...frame, jw: 0.16 }));

    // the stone stair against the neighbour's wall, up to the rooms over the workshop
    const top = h1 + 0.02;
    flight(b, 1.0, top, 3.7, 12, stone, [s * 5.0, 0.03, -1.55], Math.PI);
    bx(b, s * 4.5, s * 5.5, 0, top, 2.14, zg + 0.05, stone);

    // ---- the back range: the second household, two rooms with a window wall between them, and a store
    const rough = { foot: 0.45, stone, show: ['+z', '-z'] as Side[], lay };
    const A = room(b, -s * 5.95, mid, zb, zf, hb, wash, { ...rough, key: 'A', floor: roofing, ...(cut ? { open: 0.06, floor: tint(P.nariChalk, -0.04), inside: tint(P.limePlasterLevant, 0.01) } : {}) });
    const B = room(b, mid, s * 5.95, zb, zf, hb - 0.25, tint(wash, -0.03), { ...rough, key: 'B', floor: roofing });
    onFace(b, A, '+z', () => { door(b, -s * 1.3, 0, 0.95, 1.8, frame); holes(b, [[-s * 3.9, 1.6, 0.55, 0.6]], dressed); });
    onFace(b, B, '+z', () => { door(b, s * 2.6, 0, 0.85, 1.75, { ...frame, jw: 0.16, leaf: P.cedarBeam }); });
    onFace(b, A, '-z', (u) => holes(b, [[u(-s * 2.6), 2.0, 0.42, 0.42]], dressed));
    onFace(b, B, '-z', (u) => holes(b, [[u(s * 3.4), 1.8, 0.42, 0.42]], dressed));
    if (cut) {
      const xa = -s * 5.6, xb = mid - s * 0.33, z0 = -5.72, z1 = -5.32, n = 4, d = (xb - xa) / n;
      bx(b, xa, xb - d, 0.06, 0.8, z0, z1, stone);
      for (let i = 0; i <= n; i++) { const x = xa + d * i, w = i === 0 || i === n ? 0.18 : 0.21; bx(b, x - w, x + w, i >= n - 1 ? 0.06 : 0.8, 1.75, z0, z1, dressed); }
      bx(b, xa, xb, 1.75, 2.05, z0 - 0.02, z1 + 0.02, tint(dressed, -0.03));
      for (const k of [0, 1, 2]) b.beam([xa + d * (k + 0.6), 2.14, zb + 0.3], [xa + d * (k + 0.6), 2.14, zf - 0.3], 0.14, 0.14, P.cedarBeam, Q);
      for (const i of [0, 1, 2]) jar(b, [-s * (5.1 - i * 0.6), 0.06, -7.1], 0.26, i % 2 ? tint(P.terracotta, 0.05) : P.terracotta, 1.4);
      floors(b, [[-s * 5.3, -s * 3.4, -4.9, -3.6]], 0.08, P.reedMat);
      floors(b, [[-s * 5.1, -s * 3.6, -4.75, -3.75]], 0.095, P.frescoRed);
      bx(b, -s * 1.9, -s * 0.2, 0.06, 0.45, -7.4, -6.7, tint(wash, -0.03));
    } else if (maybe(b, 'crop', 0.6)) drying(b, -s * 3.2, -5.4, A.roof, 2.8, 2.2, oneOf(b, 'crop', [0x5b2b3c, P.barleyField, P.oliveLeaf]));
    if (maybe(b, 'loft', 0.35, false)) {
      const L = room(b, s * 2.6, s * 5.92, zb + 0.03, zf - 0.04, 2.35, wash, { y0: B.roof, parapet: 0.3, floor: roofing, key: 'L' });
      onFace(b, L, '+z', () => holes(b, [[s * 4.3, 0.95, 0.5, 0.6]], dressed));
      onFace(b, L, s > 0 ? '-x' : '+x', (u) => flats(b, [[u(-4.6), 0.05, 0.75, 1.6]], SHADE));
    }
    ladder(b, [s * 1.45, 0.05, zf + 1.05], [s * 1.45, hb + 0.2, zf + 0.12], 0.5, 6);

    // ---- the yard: side walls, oven, cistern, jars, a beast
    for (const k of [1, -1]) yardWall(b, k * 5.74, zg + 0.05, k * 5.74, zf - 0.05, 2.5, wash, { stone, key: `side${k}` });
    const ox = -s * 5.0;
    tabun(b, [ox, 0.05, -1.9], s * 0.9, { r: 0.52, color: tint(P.mudBrickCanaan, 0.02), lit: true });
    b.light([ox + s * 0.5, 0, -1.4], 2.2, 0xff8a3c);
    cisternHead(b, [px, 0.05, 1.75], 0, { r: 0.42, h: 0.5, color: dressed, trough: false });
    quern(b, [-s * 3.8, 0.05, -2.2], 1.3);
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2;
    for (let i = 0; i < n; i++) jar(b, [s * (3.6 + i * 0.55), 0.05, zf + 0.4], 0.25, i % 2 ? tint(P.terracotta, 0.05) : P.terracotta, 1.4);
    if (maybe(b, 'beast', 0.35)) donkey(b, [-s * 4.0, 0.05, 1.6], s * 1.9);
    if (maybe(b, 'awning', 0.4, false)) shelter(b, -s * 5.4, pb - s * 0.4, 3.7, 7.1, S.roof, 1.7);
    else if (maybe(b, 'line', 0.5)) washing(b, [-s * 5.3, S.roof + 1.65, 6.2], [pb - s * 0.5, S.roof + 1.65, 6.2], [0xd8cfb8, 0x8a4a38, 0xc9b27e], 'line', 1.65);

    // ---- later: the wall that parts the yard, down to the head of the cistern both still draw from
    if (b.since(230)) yardWall(b, mid - s * 0.35, zf + 0.02, px + s * 0.35, 1.0, 1.65, tint(stone, -0.04), { t: 0.45, stone, show: 2, all: true, lay: { stone: 0.95, course: 0.45, rough: 1 }, key: 'part' });
    onFace(b, A, '-z', () => stoneSkin(b, -1.5, 0.5, 0.5, 1.0, stone, { ...lay, off: 0.03, key: 'bare' }));

    b.collider(11.9, 4.9, { at: [0, 0, (zb + zf) / 2] });
    b.collider(Math.abs(s * 5.95 - pa), zl - zg, { at: [(s * 5.95 + pa) / 2, 0, (zl + zg) / 2] });
    b.collider(Math.abs(s * 5.95 + pb), zl - zg, { at: [(pb - s * 5.95) / 2, 0, (zl + zg) / 2] });
    b.collider(1.1, 4.8, { at: [s * 5.0, 0, 0.8] });
    for (const k of [1, -1]) b.collider(0.4, zg - zf, { at: [k * 5.74, 0, (zg + zf) / 2] });
  },
};
