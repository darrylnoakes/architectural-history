import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, STRAW, bench, bx, door, doorSide, drying, flats, flight, floors, jar, ladder, lampNiche, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oven, patches, quern, shelter, slits, stalks, trait } from './shared';

/** c. 1400 BC: front room, high room with a column, back room, kitchen yard. */
export const columnHouse: BuildingDef = {
  id: 'column-house',
  name: 'House with a columned room',
  style: 'New Kingdom vernacular',
  date: 'about 1400 BC',
  summary:
    'The same long plot, now roofed from the lane almost to its end. You pass through a low front room into the best room of the house, which is higher than the rest, so that light and air come in through slits above the neighbouring roof. ' +
    'Its ceiling rests on one column, a palm trunk on a round stone base, and a low brick dais along the wall is where the family sits with its guests. Behind are a room to sleep in and, last of all, an open yard with the kitchen. ' +
    'The front is whitewashed and the door frame painted red. Stone is used for a column base or a threshold, never for the walls.',
  materials: ['sun-dried mud brick', 'mud plaster and whitewash', 'palm logs', 'limestone column base', 'red ochre paint'],
  lookFor: [
    { label: 'High middle room', note: 'The walls rise above the roofs in front and behind.', at: [-2.4, 4.4, 3.4] },
    { label: 'Slit windows', note: 'Small openings above the front roof light the room and give no view of it from the lane.', at: [1.6, 3.6, 4.0] },
    { label: 'Column', note: 'A palm trunk on a limestone base, one to a room in ordinary houses. The model leaves out part of the roof to show it.', at: [0, 2.2, 1.7] },
    { label: 'Wind vent', note: 'A low triangular hood of mud and wood, open on its high side, catches the north wind and sends it down into the room. Two such hoods stand on a house painted in a tomb at Thebes.', at: [-1.9, 5.1, -0.5] },
    { label: 'Red door frame', note: 'Doors and frames at Deir el-Medina were often painted red.', at: [2.3, 2.0, 8.0] },
    { label: 'Kitchen yard', note: 'The oven and the quern stand at the back, under a roof of mats that lets the smoke out.', at: [2.6, 2.1, -6.6] },
  ],
  modelledOn:
    'Generic. The plan is that of the row houses of Deir el-Medina, about sixty kilometres up the river, and small houses at Amarna. Both were laid out by the state for its own workers, so houses in an ordinary town were probably less regular.',
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.4), P.mudBrickPale]);
    const white = oneOf(b, 'white', [2, 1, 0, 1, 2]); // 2 the front and the high room, 1 the front, 0 bare mud
    const front = white > 0 ? P.limewashNile : mud, high = white > 1 ? tint(P.limewashNile, -0.02) : mud;
    const paint = oneOf(b, 'paint', [P.reliefRed, P.reliefRed, P.reliefYellow, P.palmLog]);
    const hf = 2.95 + (b.variant ? trait(b, 'hf') * 0.3 : 0), hm = 4.45 + (b.variant ? trait(b, 'hm') * 0.55 : 0.1), hr = 3.05 + (b.variant ? trait(b, 'hr') * 0.4 : 0);
    const zf = 4 + (b.variant ? (trait(b, 'zf') - 0.5) * 0.8 : 0), zb = -1.6, zy = -4.7;

    // ---- the low front room
    const F = mudBlock(b, -4.5, 4.5, zf, 7.85, hf, front, { key: 'f', floor: tint(mud, -0.03) });
    onFace(b, F, '+z', () => {
      door(b, s * 2.3, 0, 0.95, 1.95, { leaf: tint(P.palmLog, -0.05), jamb: paint, jw: 0.2, out: 0.12 });
      logEnds(b, -3.9, 3.9, hf - 0.62, 0.95);
      slits(b, [[-s * 2.2, hf - 1.35, 0.45, 0.36]], 2);
      if (white) patches(b, [[-s * 0.5, 0.1, 2.2, 0.5], [-s * 3.4, 0.05, 1.6, 0.7]], mud);
      lampNiche(b, s * 1.2, 1.35);
    });
    if (maybe(b, 'seat', 0.6)) bench(b, Math.min(-s * 0.4, -s * 3.6), Math.max(-s * 0.4, -s * 3.6), 7.5, 7.95, 0.42, mud);

    // ---- the high room: in the cut-away form its roof is left off in front of the vent
    const cut = b.cutaway;
    const M = mudBlock(b, -4.5, 4.5, zb, zf, hm, high, { key: 'm', parapet: cut ? hm - 0.06 : 0.4, floor: cut ? tint(mud, 0.02) : tint(mud, -0.03) });
    const roof = hm - 0.4;
    if (cut) {
      bx(b, -4.15, 4.15, roof - 0.22, roof, zb + 0.3, 0.35, tint(mud, -0.03));
      for (let x = -3.6; x < 4; x += 0.9) b.log(0.08, 2.0, P.palmLog, { at: [x, roof - 0.36, 0.2], axis: 'z', segs: 5, ...Q });
      b.beam([-4.15, roof - 0.3, 1.2], [4.15, roof - 0.3, 1.2], 0.24, 0.24, P.palmLog, Q);
      b.cyl(0.42, 0.14, P.thebanLimestone, { at: [0, 0.06, 1.2], segs: 9, ...Q });
      b.cyl(0.2, roof - 0.62, P.palmLog, { at: [0, 0.2, 1.2], segs: 8, rTop: 0.17, ...Q });
      bench(b, -s * 4.1 < 0 ? -4.1 : 3.0, -s * 4.1 < 0 ? -3.0 : 4.1, -0.9, 3.2, 0.4, P.limewashNile, 0.06);
      jar(b, [s * 3.5, 0.06, 3.0], 0.26, P.terracotta, 1.3);
      floors(b, [[-0.7, 0.9, 2.0, 3.1]], 0.09, P.reedMat);
    }
    onFace(b, M, '+z', () => slits(b, [-1.7, 0, 1.7].map((x) => [x, hm - 1.1, 0.34, 0.5] as [number, number, number, number]), 1, paint));
    onFace(b, M, '-z', () => slits(b, [-1.2, 1.2].map((x) => [x, hm - 1.05, 0.34, 0.45] as [number, number, number, number]), 1));

    // ---- the back room, and the stair to the roofs from the yard
    const R = mudBlock(b, -4.5, 4.5, zy, zb, hr, mud, { key: 'r' });
    onFace(b, R, '-z', (u) => {
      door(b, u(s * 1.2), 0, 0.85, 1.75, { jamb: P.palmLog });
      logEnds(b, -3.9, 3.9, hr - 0.62, 1.0);
      slits(b, [[u(-s * 1.0), hr - 1.25, 0.4, 0.32]], 1);
    });
    for (const f of ['+x', '-x'] as const) {
      onFace(b, F, f, (u) => patches(b, [[u(6), 0.4, 1.9, 1.0]], tint(mud, -0.04)));
      onFace(b, M, f, (u) => patches(b, [[u(2.1), 0.5, 2.1, 1.2], [u(0.2), 2.5, 1.5, 0.8]], tint(mud, -0.05)));
      onFace(b, R, f, (u) => patches(b, [[u(-3.2), 0.3, 1.7, 0.9]], P.mudBrickEgypt));
    }
    flight(b, 0.85, R.roof, 2.7, 9, mud, [-s * 3.75, 0, zy - 2.75], Math.PI);
    ladder(b, [-s * 2.9, R.roof, zb - 1.0], [-s * 2.9, hm + 0.3, zb + 0.02]);

    // ---- on the roofs: the vents (their mouths to the north), jars, a shelter, fuel
    const vents = maybe(b, 'vents', 0.35, false) ? 2 : 1;
    for (let i = 0; i < vents; i++) b.malqaf(1.25, 1.15, high, { at: [-s * (1.9 - i * 2.6), roof, -0.5], facing: '+z', kind: 'vent', bars: P.palmLog, ...Q });
    const up = oneOf(b, 'roof', ['mats', 'shelter', 'jars', 'mats']);
    if (up === 'shelter') shelter(b, -1.6, 1.6, zf + 0.7, 7.2, F.roof, 1.75);
    if (up === 'mats') drying(b, s * 0.6, (zf + 7.9) / 2, F.roof, 2.6, 1.8, oneOf(b, 'crop', [0x7a3f28, P.wheatStubble, P.reliefYellow]));
    for (let i = 0; i < 2; i++) jar(b, [-s * (3.7 - i * 0.5), F.roof, 5.0], 0.2 + i * 0.03, i ? P.terracotta : P.egyptianAlabaster, 1.3);
    if (maybe(b, 'fuel', 0.6)) stalks(b, [s * 2.4, R.roof, -3.4], 2.2, 4, STRAW);

    // ---- the kitchen yard
    floors(b, [[-4.4, 4.4, -7.9, zy + 0.1]], 0.02, tint(P.desertSand, -0.13));
    const yh = 1.95;
    mudWall(b, 4.32, -7.8, 4.32, zy, yh, mud);
    mudWall(b, -4.32, zy, -4.32, -7.8, yh, mud);
    mudWall(b, 4.4, -7.75, -4.4, -7.75, yh, mud);
    b.group({ at: [0, 0, -7.92], rotY: Math.PI }, () => door(b, 0.6, 0, 0.8, 1.6, { leaf: P.palmLog, jamb: tint(mud, 0.04), lintel: P.palmLog }));
    b.group({ at: [0, 0, -7.58] }, () => flats(b, [[-0.6, 0, 0.8, 1.6]], SHADE, 0.02));
    oven(b, [s * 3.35, 0, -6.6], 0.52, -s * 1.2, tint(P.mudBrickEgypt, -0.05), true);
    if (maybe(b, 'mat', 0.6)) shelter(b, Math.min(s * 1.7, s * 4.2), Math.max(s * 1.7, s * 4.2), -7.5, -5.4, 0, 2.05);
    quern(b, [s * 1.9, 0, -6.9]);
    jar(b, [-s * 1.9, 0, -5.2], 0.28, P.mudBrickPale, 1.2);
    if (maybe(b, 'ass', 0.3, false)) donkey(b, [-s * 1.2, 0, -6.6], s * 1.4);

    b.collider(9, 12.6, { at: [0, 0, 1.6] });
    b.sym((k) => b.collider(0.4, 3.2, { at: [k * 4.3, 0, -6.3] }));
    b.collider(9, 0.4, { at: [0, 0, -7.75] });
  },
};
