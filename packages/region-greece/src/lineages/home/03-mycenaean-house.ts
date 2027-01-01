import { P, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, beamEnds, bx, door, drying, fire, flats, floors, hand, holes, jar, maybe, onFace, oneOf, room, shelter, size, stoneSkin, trait, yardWall, type Rect } from './shared';

/** About 1400 BC: porch, hall with a hearth and back room in line, and a corridor with stores beside them. After Panagia House I at Mycenae. */
export const mycenaeanHouse: BuildingDef = {
  id: 'mycenaean-house',
  name: 'House below the citadel',
  style: 'Mycenaean',
  date: 'about 1400 BC',
  summary:
    'A household of the town outside the citadel walls. Porch, hall and back room lie one behind the other on a straight line, as in the palace on the rock but much smaller. ' +
    'A corridor runs along one side to the store rooms. The round end and the steep thatch are gone. ' +
    'Beams are built into the walls, perhaps to let a wall give a little in an earthquake.',
  materials: ['rubble in clay', 'sun-dried mud brick', 'timber', 'clay and lime plaster', 'reeds and clay'],
  lookFor: [
    { label: 'Porch and hall in line', note: 'You pass through the porch into the hall. A round hearth was found in the middle of the main room in houses of this kind.', at: [-1.9, 1.4, 3.1] },
    { label: 'Side corridor', note: 'A passage beside the hall leads to the stores, so nobody had to carry jars through the main room.', at: [1.55, 1.2, 3.1] },
    { label: 'Timber lacing', note: 'Long beams laid in the wall tie the stones and bricks together. Larger Mycenaean buildings have them; in this small house they are assumed.', at: [-4.2, 1.2, 3.05] },
    { label: 'Low clay roof', note: 'Its form is argued. Most scholars draw flat roofs of clay on reeds; tiles from a few sites, most of all Thebes, have led some to propose low pitched ones.', at: [-2.0, 3.35, -2.0] },
  ],
  modelledOn:
    'The core of House I of the Panagia Houses at Mycenae, of the 1200s BC, dug under George Mylonas and published by Ione Mylonas Shear in 1987: a court, a porch, a main room with a hearth, a room behind, and a long corridor beside them. A newer study reads the three Panagia Houses as one large household. The size is reduced a little and the upper walls and roof are reconstructed. That a house of 1400 BC looked the same is assumed.',
  revisions: [
    { year: -1190, note: 'The palaces have burnt, but the town goes on: at Tiryns the lower town was built up again in the decades after. Here the hall has been put back with rougher walls, bare of plaster, and one store has been left without its roof. What happened to this one house is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(-1190), z0 = -6.2, z1 = 2.8;
    const lime = oneOf(b, 'lime', [mix(P.limewash, P.mudPlaster, 0.62), mix(P.limewash, P.mudPlaster, 0.35), P.mudPlaster]), mud = mix(P.mudPlaster, P.mudbrick, 0.4), stone = oneOf(b, 'stone', [mix(P.rubble, P.citadelStone, 0.4), P.rubble, P.citadelStone]);
    const H = size(b, 'h', 3.1, 3.6, 3.4), L = H - 0.75, foot = 0.8, clay = tint(mud, 0.05), earth = mix(P.earth, P.mudPlaster, 0.45), wall = late ? mix(P.mudbrick, P.rubble, 0.35) : lime;
    const xa = -s * 5, xb = s * 1.0, xc = s * 5, zp = 0.9; // the hall from xa to xb, the corridor and the stores from xb to xc
    const base = { foot, stone, parapet: 0.1, uneven: 0.03, lean: 0.004, t: 0.5, floor: clay, lay: { stone: 0.7, course: 0.27 } }, inside = { open: 0.06, inside: tint(P.limewash, -0.03) };

    floors(b, [[-5.1, 5.1, z1 - 2.0, 7.2]], 0.03, earth);
    // ---- the hall and the room behind it, under the higher roof; the porch is open to the front
    const Hh = late ? H - 0.35 : H, Hw = cut ? 2.3 : Hh, Lw = cut ? 2.2 : L;
    const hall = room(b, xa, xb, z0 + 2.4, zp, Hw, wall, { ...base, ...(cut ? { ...inside, floor: late ? earth : tint(P.limewash, -0.08) } : {}), key: 'hall' });
    const back = room(b, xa, xb, z0, z0 + 2.42, Hw - (cut ? 0.05 : 0.12), tint(wall, -0.015), { ...base, show: ['-z'], ...(cut ? { ...inside, floor: earth } : {}), key: 'back' });
    onFace(b, hall, '+z', () => { door(b, -s * 2.0, 0, 1.15, 2.0, { jamb: P.oak }); if (!late) flats(b, [[-s * 2.0, 0.02, 5.0, 0.55]], P.frescoOchre, 0.02); });
    onFace(b, back, '-z', (u) => holes(b, [[u(-s * 3.2), 1.55, 0.4, 0.4], [u(-s * 0.8), 1.55, 0.4, 0.4]]));
    for (const x of [xa + s * 0.28, xb - s * 0.28]) bx(b, x - 0.28, x + 0.28, 0, Hh - 0.35, zp - 0.1, z1, wall), bx(b, x - 0.32, x + 0.32, 0, foot, zp, z1 + 0.04, stone);
    for (const x of [-3.0, -1.0]) {
      bx(b, s * x - 0.24, s * x + 0.24, 0, 0.1, z1 - 0.55, z1 - 0.07, stone);
      b.cyl(0.13, Hh - 0.6, late ? P.oak : P.frescoRed, { at: [s * x, 0.1, z1 - 0.31], rTop: 0.17, segs: 7, ...Q });
    }
    bx(b, xa, xb, Hh - 0.52, Hh - 0.3, z1 - 0.5, z1 - 0.1, P.oak);
    if (!cut) {
      bx(b, xa - s * 0.12, xb + s * 0.12, Hh - 0.3, Hh - 0.06, zp - 0.05, z1 + 0.25, clay);
      b.group({ at: [0, 0, z1 + 0.05] }, () => beamEnds(b, Math.min(xa, xb) + 0.4, Math.max(xa, xb) - 0.4, Hh - 0.42, 0.9, 0.16));
    }
    // ---- the corridor and two stores
    const ruin = late ? 1.5 : Lw;
    const cor = room(b, xb + s * 0.02, s * 2.3, z0 + 0.03, z1 - 0.2, Lw, tint(lime, -0.02), { ...base, show: [], ...(cut ? { ...inside, floor: earth } : {}), t: 0.12, key: 'cor' });
    const st1 = room(b, s * 2.28, xc, -1.9, z1 - 0.2, Lw, tint(lime, 0.01), { ...base, show: ['+z'], ...(cut ? { ...inside, floor: earth } : {}), key: 'st1' });
    const st2 = room(b, s * 2.28, xc, z0 + 0.03, -1.88, ruin, late ? mud : tint(lime, -0.01), { ...base, show: [], uneven: late ? 0.5 : 0.03, ...(cut || late ? { ...inside, floor: earth } : {}), key: 'st2' });
    onFace(b, cor, '+z', () => door(b, s * 1.66, 0, 0.85, 1.8, { leaf: P.oak, jamb: P.oak }));
    onFace(b, st1, '+z', () => { holes(b, [[s * 3.7, 1.75, 0.4, 0.4]]); if (!cut) beamEnds(b, Math.min(s * 2.7, s * 4.7), Math.max(s * 2.7, s * 4.7), L - 0.45, 0.8); });
    onFace(b, st1, '+z', () => flats(b, [[s * 3.65, 1.15, 2.6, 0.14]], P.oak, 0.03));
    if (!late) onFace(b, st2, '-z', (u) => holes(b, [[u(s * 3.6), 1.55, 0.4, 0.4]]));

    // ---- beams laid in the walls, on the side and the back of the hall
    const side = s > 0 ? '-x' : '+x';
    onFace(b, hall, side, (u) => {
      const z = u((hall.z0 + hall.z1) / 2), D = hall.z1 - hall.z0, r: Rect[] = [[z, 1.25, D - 0.1, 0.15], [z, 2.0, D - 0.1, 0.15]];
      for (let i = 0; i < 4; i++) r.push([z - D / 2 + 0.2 + ((D - 0.4) * i) / 3, foot, 0.15, Hw - foot - 0.4]);
      flats(b, r, P.oak, 0.03);
      stoneSkin(b, z - D / 2 + 0.05, z + D / 2 - 0.05, 0.02, foot, stone, { stone: 0.75, course: 0.4, key: 'hs' });
    });
    for (const x of [xa + s * 0.28, xb - s * 0.28]) for (const y of [1.25, 2.3]) bx(b, x - 0.3, x + 0.3, y, y + 0.15, zp + 0.1, z1 + 0.025, P.oak);
    if (late) onFace(b, hall, '+z', () => stoneSkin(b, Math.min(xa, xb) + 0.6, -s * 2.0 - 0.75, 0.1, 2.2, stone, { stone: 0.5, course: 0.34, key: 'rough' }));

    if (cut) {
      b.cyl(0.85, 0.14, late ? mud : tint(P.limewash, -0.03), { at: [-s * 2.0, 0.06, -1.5], segs: 14, ...Q });
      if (!late) b.cyl(0.72, 0.02, P.frescoRed, { at: [-s * 2.0, 0.2, -1.5], segs: 14, ...Q });
      b.cyl(0.55, 0.04, 0x4d443c, { at: [-s * 2.0, 0.2, -1.5], segs: 12, ...Q });
      bx(b, -s * 4.4, -s * 3.9, 0.06, 0.46, -2.6, 0, tint(P.limewash, -0.04));
      b.loose(() => { for (let i = 0; i < 2; i++) pithos(b, [s * 4.1, 0.06, -0.9 + i * 1.25], 0, { h: 1.15, lid: i === 1 }); });
      if (!late) for (let i = 0; i < 4; i++) jar(b, [s * (3.0 + (i % 2) * 0.9), 0.06, -5.0 + Math.floor(i / 2) * 1.2], 0.26, i % 2 ? P.terracotta : 0xd9c08f, 1.2);
      b.loose(() => { floors(b, [[-s * 4.2, -s * 2.8, z0 + 0.6, z0 + 1.7]], 0.1, 0x8a5a46); });
    } else if (maybe(b, 'crop', 0.5)) drying(b, s * 3.6, 0.4, st1.roof + 0.04, 1.9, 2.0, oneOf(b, 'what', [P.barleyField, 0x5b2b3c]));

    // ---- the cooking yard
    const w = { foot: 0.6, stone, t: 0.42 }, gx = -s * 0.6;
    yardWall(b, -5.1, 7.0, gx - 0.65, 7.0, 1.35, mud, { ...w, show: -1, key: 'a' });
    yardWall(b, gx + 0.65, 7.0, 5.1, 7.0, 1.35, mud, { ...w, show: -1, key: 'b' });
    for (const x of [5.0, -5.0]) yardWall(b, x, z1 - 0.3, x, 7.2, 1.3, mud, { ...w, key: `s${x}` });
    const fx = s * 3.2, fz = 5.3;
    fire(b, [fx, 0.03, fz], 0.3);
    b.loose(() => { for (let i = 0; i < 3; i++) { const q = (i / 3) * Math.PI * 2; b.beam([fx + Math.cos(q) * 0.33, 0.05, fz + Math.sin(q) * 0.33], [fx + Math.cos(q) * 0.2, 0.62, fz + Math.sin(q) * 0.2], 0.07, 0.07, 0x7a4a38, Q); } });
    jar(b, [fx, 0.55, fz], 0.3, 0x7a4a38);
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2;
    for (let i = 0; i < n; i++) jar(b, [s * (4.3 - i * 0.55), 0.04, 3.4 + (i % 2) * 0.2], 0.24, i % 2 ? P.terracotta : 0xd9c08f, 1.3);
    if (maybe(b, 'shade', 0.5, false)) shelter(b, -s * 4.6, -s * 2.4, 4.6, 6.5, 0.03, 2.0);
    b.collider(6.1, 7.1, { at: [-s * 2, 0, (z0 + zp) / 2] });
    b.collider(4.0, 8.8, { at: [s * 3, 0, (z0 + z1 - 0.2) / 2] });
    for (const x of [5, -5]) b.collider(0.4, 4.4, { at: [x, 0, 5.0] });
    b.collider(gx - 0.65 + 5.1, 0.4, { at: [(gx - 5.75) / 2, 0, 7] });
    b.collider(5.1 - gx - 0.65, 0.4, { at: [(gx + 5.75) / 2, 0, 7] });
  },
};
