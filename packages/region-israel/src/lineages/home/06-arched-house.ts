import { P, cisternHead, donkey, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { SHADE, archFlats, archFrame, bx, crossArch, door, flight, hand, holes, jar, lampNiche, maybe, onFace, onPlane, oneOf, patches, paving, room, shelter, size, stoneSkin, tiledGable, trait, washing, yardWall, type Side } from './shared';

/** About AD 300: two storeys on a paved yard, the ground floor carried on round stone arches. */
export const archedHouse: BuildingDef = {
  id: 'arched-house',
  name: 'Arched house',
  style: 'Late Roman and Byzantine',
  date: 'about AD 300',
  summary:
    'A house in a small Roman city on the road from the coast to Jerusalem. Timber is dear, so round stone arches stand across the ground-floor rooms every two or three metres and carry a ceiling of stone slabs; stores, a beast or a shop are kept below and the family lives above. ' +
    'Rain from the roofs runs to a cistern under the paved yard. ' +
    'The evidence near by is thin: at Lod and Emmaus little more than foundations and mosaic floors are known. The arches and stairs follow towns like Shivta in the Negev, where houses still stand to the upper floor.',
  materials: ['limestone rubble', 'dressed limestone', 'lime plaster', 'stone slabs', 'terracotta roof tiles'],
  lookFor: [
    { label: 'Arches across the room', note: 'Each carries the ends of stone slabs, so the floor above needs no timber.', at: [3.9, 2.8, 2.4] },
    { label: 'Dressed door frame', note: 'Most of the wall is rubble under plaster. The money goes into the squared stones round the door.', at: [-2.2, 1.6, 7.7] },
    { label: 'Yard stair', note: 'Stone steps against the neighbour’s wall lead to the upper floor.', at: [-5.2, 2.0, 0.4] },
    { label: 'Tiled roof', note: 'A low roof in the Roman manner over the best rooms, and a flat terrace over the rest. Tiles are found, but which houses had them is seldom clear.', at: [0, 6.8, -5.0] },
    { label: 'Cistern head', note: 'Rope-worn stone over the tank below the paving.', at: [-1.2, 0.7, 1.2] },
  ],
  modelledOn: 'Generic: foundations at Lod and Emmaus for the setting, and the standing houses of Shivta and its neighbours in the Negev for the arches, slabs and stairs.',
  revisions: [
    { year: 760, note: 'By about 760, under the caliphs, the tiles are gone and every roof is flat. The arches on the yard have been rebuilt with a slight point, and a second cistern and a covered drain have been dug, as in the new city of Ramla near by. The pointed arch in an ordinary house is assumed from the great cistern at Ramla, usually dated to 789.' },
  ],
  build(b) {
    const s = hand(b), late = b.since(760), inner: Side = s > 0 ? '-x' : '+x', cut = b.cutaway;
    const wash = oneOf(b, 'wash', [P.limePlasterLevant, tint(P.limePlasterLevant, -0.05), mix(P.limePlasterLevant, P.mudPlasterLevant, 0.4), mix(P.limePlasterLevant, P.kurkarSandstone, 0.3)]);
    const stone = P.mizziLimestone, dressed = tint(P.melekeLimestone, -0.02), h1 = 3.35, h2 = size(b, 'h2', 2.6, 3.0, 2.8);
    const wx = s * size(b, 'wx', 1.3, 2.2, 1.7), zb = -7.8, zf = -3.1, wh = size(b, 'wh', 3.55, 3.9, 3.7), lay = { stone: 0.8, course: 0.42, rough: 0.8 };

    paving(b, -s * 5.8, wx, zf, 7.45, 0.03, mix(stone, P.nariChalk, 0.4), 1.5);

    // ---- the back range: ground floor, then the best rooms above
    const low = room(b, -5.95, 5.95, zb, zf, h1, wash, { lean: 0.004, foot: 0.5, stone, show: ['+z'], lay, parapet: 0.05, uneven: 0.01, dip: 0, key: 'low' });
    const up = room(b, -5.93, 5.93, zb + 0.02, zf - 0.02, h2 + (late ? 0.4 : 0), tint(wash, 0.015), { y0: h1 - 0.05, lean: 0.004, parapet: late ? 0.45 : 0.02, uneven: 0.02, dip: 0, key: 'up' });
    // ---- the wing toward the lane, one storey with a terrace
    const wing = room(b, wx, s * 5.95, zf - 0.02, 7.8, wh, tint(wash, -0.01), { lean: 0.006, foot: 0.5, stone, show: ['+z', inner], lay, parapet: 0.5, uneven: 0.03, dip: 0.02, t: 0.5, key: 'wing', ...(cut ? { open: 0.04, floor: tint(stone, -0.05), inside: tint(wash, -0.03) } : { floor: tint(P.limePlasterLevant, -0.06) }) });
    if (cut) {
      // arches across the wing, and some of the slabs they carry
      const xa = Math.min(wx, s * 5.95) + 0.5, xb = Math.max(wx, s * 5.95) - 0.5;
      for (const z of [-0.6, 2.0, 4.6]) b.group({ rotY: Math.PI / 2 }, () => crossArch(b, -z, xa, xb, wh - 0.75, 0.5, dressed));
      for (let i = 0; i < 6; i++) bx(b, xa + ((xb - xa) * i) / 6 + 0.02, xa + ((xb - xa) * (i + 1)) / 6 - 0.02, wh - 0.74, wh - 0.6, -3.0, -0.4 + (i % 3) * 0.05, tint(stone, (i % 3) * 0.02 - 0.02));
      for (const i of [0, 1, 2]) jar(b, [s * (5.0 - (i % 2) * 0.5), 0.05, 3.0 + i * 0.5], 0.27, i % 2 ? P.terracotta : tint(P.terracotta, 0.05), 1.4);
    }
    // ---- the lane front: blank wall, with the dressed door to the yard
    const dx = -s * size(b, 'door', 1.6, 3.4, 2.2), gy = size(b, 'gy', 2.7, 3.2, 2.95);
    yardWall(b, dx - 0.65, 7.55, Math.min(-s * 5.75, wx), 7.55, gy, wash, { t: 0.5, foot: 0.5, stone, show: 1, lay, key: 'a' });
    yardWall(b, Math.max(-s * 5.75, wx), 7.55, dx + 0.65, 7.55, gy, wash, { t: 0.5, foot: 0.5, stone, show: 1, lay, key: 'b' });
    yardWall(b, -s * 5.74, 7.8, -s * 5.74, zf, gy, wash, { stone, key: 'c' });
    bx(b, dx - 0.66, dx + 0.66, 2.35, gy + 0.02, 7.33, 7.77, wash);
    for (const [f, z] of [['+z', 7.8], ['-z', 7.3]] as const)
      onPlane(b, f, z, (u) => {
        door(b, u(dx), 0, 1.2, 2.05, { leaf: P.cedarBeam, jamb: dressed, lintel: dressed, jw: 0.28, out: 0.06 });
        if (f === '+z') { bx(b, u(dx) - 1.05, u(dx) + 1.05, 2.23, 2.35, -0.1, 0.2, tint(dressed, 0.03)); lampNiche(b, u(dx) + 1.25, 1.35); }
      });
    onFace(b, wing, '+z', () => {
      holes(b, [[wx + s * 1.3, 2.3, 0.45, 0.45], [wx + s * 3.0, 2.3, 0.45, 0.45]], dressed);
      patches(b, [[wx + s * 2.6, 0.9, 1.5, 0.9]], tint(stone, -0.02));
    });
    onFace(b, wing, inner, (u) => { holes(b, [[u(6.1), 2.0, 0.45, 0.45]], dressed); });

    // ---- the stair against the neighbour's wall, a landing on brackets and the doors above
    const top = h1 + 0.02;
    flight(b, 1.05, top, 4.4, 13, stone, [-s * 5.0, 0.03, 2.3]);
    bx(b, -s * 5.55, -s * 3.2, top - 0.2, top, zf - 0.05, -2.08, dressed);
    bx(b, -s * 3.6, -s * 3.2, 0, top - 0.2, zf, -2.2, stone);
    onFace(b, up, '+z', () => {
      door(b, -s * 4.3, 0.05, 0.9, 1.85, { jamb: dressed, lintel: dressed });
      holes(b, [[-s * 2.0, 1.1, 0.6, 0.65], [s * 0.2, 1.1, 0.6, 0.65]], dressed);
      door(b, s * 3.6, 0.05, 0.9, 1.8, { leaf: P.cedarBeam, jamb: dressed, lintel: dressed });
    });
    onFace(b, up, '-z', (u) => holes(b, [[u(-3.5), 1.3, 0.5, 0.5], [u(0.4), 1.3, 0.5, 0.5], [u(3.8), 1.3, 0.5, 0.5]], dressed));
    onFace(b, low, '-z', () => { stoneSkin(b, -5.8, 5.8, 0.02, 0.9, stone, { ...lay, stone: 1.1, off: 0.02, key: 'back' }); patches(b, [[2.2, 1.5, 2.4, 1.1], [-3.6, 1.2, 1.7, 1.0]], tint(stone, -0.02)); });

    // ---- the yard
    cisternHead(b, [-s * 1.2, 0.05, 1.2], 0, { r: 0.46, h: 0.55, color: dressed, trough: false });
    tabun(b, [-s * 3.6, 0.05, 5.9], s * 2.6, { r: 0.55, color: tint(P.mudBrickCanaan, 0.02), lit: true });
    b.light([-s * 3.2, 0, 5.3], 2.2, 0xff8a3c);
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2;
    for (let i = 0; i < n; i++) jar(b, [-s * (2.7 - i * 0.6), 0.05, -2.55], 0.27, i % 2 ? tint(P.terracotta, 0.05) : P.terracotta, 1.45);
    if (maybe(b, 'vine', 0.5)) shelter(b, wx - s * 2.5, wx - s * 0.3, 3.2, 6.4, 0.04, 2.35, P.vineLeaf, true);
    if (maybe(b, 'beast', 0.3, false)) donkey(b, [-s * 1.4, 0.05, 3.6], s * 0.6);
    if (maybe(b, 'line', 0.4, false) && !cut) washing(b, [s * 5.4, wing.roof + 1.7, 0.4], [s * 5.4, wing.roof + 1.7, 4.6], [0xd8cfb8, 0x8a4a38, 0xc9b27e], 'line', 1.7);

    // ---- what the caliphs' century changes
    const shape = late ? 'pointed' : 'round', aw = 1.7, ah = late ? 2.75 : 2.55;
    onFace(b, wing, inner, (u) => {
      const at = [u(-0.9), u(2.6)];
      archFlats(b, at.map((q) => [q, 0.03, aw, ah]), SHADE, shape, 0.06);
      for (const q of at) archFrame(b, q, 0.03, aw, ah, dressed, shape, 0.24, 0.1);
    });
    onFace(b, low, '+z', () => {
      archFlats(b, [[-s * 0.9, 0.03, 1.5, ah - 0.15]], SHADE, shape, 0.06);
      archFrame(b, -s * 0.9, 0.03, 1.5, ah - 0.15, dressed, shape, 0.22, 0.1);
    });
    if (!late) tiledGable(b, -5.9, 5.9, zb + 0.02, zf - 0.02, up.roof + 0.02, 1.15, P.romanTile, wash, 0.18, 14);
    else {
      cisternHead(b, [-s * 2.9, 0.05, 3.6], 0, { r: 0.4, h: 0.45, color: stone, square: true, trough: false });
      for (let i = 0; i < 5; i++) bx(b, -s * 2.05, -s * 1.6, 0.03, 0.1, -2.6 + i * 1.9, -0.85 + i * 1.9, tint(stone, i % 2 ? 0.05 : 0.02));
      if (maybe(b, 'mat', 0.6)) shelter(b, -s * 1.6, s * 1.6, -7.2, -4.6, up.roof, 1.75);
    }

    b.collider(11.9, 4.8, { at: [0, 0, -5.4] });
    b.collider(Math.abs(s * 5.95 - wx), 10.9, { at: [(s * 5.95 + wx) / 2, 0, 2.35] });
    b.collider(1.1, 4.4, { at: [-s * 5.0, 0, 0.1] });
    b.collider(0.5, 10.9, { at: [-s * 5.74, 0, 2.3] });
    const lo = Math.min(-s * 5.95, wx), hi = Math.max(-s * 5.95, wx);
    b.collider(dx - 0.7 - lo, 0.5, { at: [(lo + dx - 0.7) / 2, 0, 7.55] });
    b.collider(hi - dx - 0.7, 0.5, { at: [(hi + dx + 0.7) / 2, 0, 7.55] });
  },
};
