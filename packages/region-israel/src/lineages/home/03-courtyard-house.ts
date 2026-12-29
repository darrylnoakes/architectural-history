import { P, cisternHead, donkey, goat, mix, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { beamEnds, door, drying, flats, hand, holes, jar, ladder, lampNiche, maybe, onFace, oneOf, patches, paving, quern, room, shelter, size, trait, type Side } from './shared';

/** About 1750 BC: rooms on three sides of a paved yard, blank to the lane. */
export const courtyardHouse: BuildingDef = {
  id: 'courtyard-house',
  name: 'Canaanite courtyard house',
  style: 'Middle and Late Bronze Age',
  date: 'about 1750 BC',
  summary:
    'People have come back to the mound, and behind the new earth rampart ground is short. So the house fills its plot, leans on its neighbours and turns inwards: rooms of mud brick on three sides of a paved yard, with only a door to the lane. ' +
    'The yard is where the family cooks, grinds, weaves and draws water from a cistern cut in the rock below. A ladder leads to the flat roofs, where people slept in summer. ' +
    'Babies who died were often buried in jars under the floors. The walls are found to knee height at best, and the rest is worked out from them.',
  materials: ['sun-dried mud brick', 'field stone', 'mud plaster', 'timber beams, brush and rolled mud'],
  lookFor: [
    { label: 'Blank front', note: 'No window looks on the lane, only a door. The house takes its light and air from the yard.', at: [-3.2, 1.6, 7.9] },
    { label: 'Paved yard', note: 'Field-stone slabs laid with a fall, so that rain runs to the cistern.', at: [0.6, 0.2, -0.6] },
    { label: 'Cistern mouth', note: 'A pierced stone over a bottle-shaped tank in the rock. Lime plaster to make such tanks watertight was coming into use in this age.', at: [1.8, 0.7, 1.9] },
    { label: 'Clay oven', note: 'Flat bread was slapped on the hot inner wall. Country people here still baked in such an oven, a tabun or tannur, in the twentieth century.', at: [1.9, 0.8, -2.5] },
    { label: 'Living on the roof', note: 'A mat on poles for shade, jars, and a stone roller to press the mud flat after rain.', at: [-0.6, 4.4, -5.8] },
  ],
  modelledOn:
    'Generic, from houses excavated at Megiddo, at Tell Beit Mirsim (W. F. Albright, 1926 to 1932) and in the fields dug at Gezer. Nothing of the roofs or of any window survives.',
  revisions: [
    { year: -1300, note: 'By about 1300 BC, under Egyptian rule, there is an upper room of thin brick walls over the back of the house. Upper storeys are inferred from thick walls, stairs and fallen floors.' },
  ],
  build(b) {
    const s = hand(b), inner: Side = s > 0 ? '+x' : '-x', outer: Side = s > 0 ? '-x' : '+x';
    const mud = oneOf(b, 'mud', [mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.25), tint(P.mudPlasterLevant, -0.03), mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.6), tint(P.mudPlasterLevant, 0.02)]);
    const stone = P.fieldStone, H = size(b, 'h', 2.85, 3.3, 3.05), foot = 0.7;
    const wx = -s * size(b, 'wing', 2.1, 2.9, 2.4); // the yard face of the long wing
    const ex = s * size(b, 'east', 2.7, 3.7, 3.1); // the yard face of the low side
    const zb = -7.8, zy0 = -3.9, zy1 = 3.9;

    paving(b, wx, ex, zy0, zy1, 0.03, mix(stone, P.nariChalk, 0.3), 1.3);

    // ---- one room across the back, two down the long side, a low store on the other, and the entrance range
    const back = room(b, -5.95, 5.95, zb, zy0, H + 0.15, mud, { foot, stone, show: ['+z'], key: 'back' });
    const wing = room(b, -s * 5.95, wx, zy0 - 0.02, zy1 + 0.02, H - 0.1, tint(mud, -0.015), { foot, stone, show: [inner], key: 'wing' });
    const low = room(b, ex, s * 5.95, zy0 - 0.02, zy1 + 0.02, size(b, 'low', 2.3, 2.65, 2.45), tint(mud, 0.015), { foot, stone, show: [outer], parapet: 0.25, key: 'low' });
    const front = room(b, -5.95, 5.95, zy1, 7.8, H + size(b, 'fh', -0.35, 0.2, -0.05), mud, { foot, stone, show: ['+z'], key: 'front' });
    const dx = s * size(b, 'door', -0.6, 1.4, 0.5);
    onFace(b, front, '+z', () => {
      door(b, dx, 0, 1.05, 1.75, { leaf: P.cedarBeam, jamb: tint(stone, 0.05), lintel: P.cedarBeam, jw: 0.22 });
      lampNiche(b, dx + s * 1.0, 1.25);
      patches(b, [[-s * 3.6, 0.95, 2.4, 1.0], [s * 4.2, 1.3, 1.7, 0.8]], tint(mud, -0.045));
      beamEnds(b, -5.4, 5.4, front.h - 0.62, 1.55);
    });
    onFace(b, front, '-z', (u) => { door(b, u(dx * 0.6), 0, 1.0, 1.75, { jamb: tint(stone, 0.05) }); beamEnds(b, u(wx) - s * 0.4, u(ex) + s * 0.4, front.h - 0.62, 1.6); });
    onFace(b, back, '+z', () => {
      door(b, -s * 0.9, 0, 0.95, 1.7, { jamb: tint(stone, 0.05) });
      holes(b, [[s * 1.5, 1.75, 0.45, 0.4]]);
      beamEnds(b, wx + s * 0.4, ex - s * 0.4, back.h - 0.62, 1.3);
    });
    onFace(b, back, '-z', (u) => { patches(b, [[u(2.5), 1.0, 2.6, 1.1], [u(-3.3), 1.6, 1.8, 0.8]], tint(mud, -0.05)); holes(b, [[u(-0.6), 2.0, 0.4, 0.35]]); });
    onFace(b, wing, inner, (u) => {
      for (const z of [-2.1, 1.7]) door(b, u(z), 0, 0.85, 1.65, { jamb: tint(stone, 0.05), leaf: z > 0 && maybe(b, 'leaf', 0.5) ? P.cedarBeam : undefined });
      beamEnds(b, u(-3.5), u(3.5), wing.h - 0.62, 1.5);
    });
    onFace(b, low, outer, (u) => door(b, u(-0.6), 0, 1.5, 1.6, { jamb: P.cedarBeam }));

    // ---- the yard
    tabun(b, [ex - s * 0.95, 0.05, -2.9], -s * 0.9, { r: 0.55, color: tint(P.mudBrickCanaan, -0.02), lit: true });
    b.light([ex - s * 1.4, 0, -2.4], 2.2, 0xff8a3c);
    cisternHead(b, [ex - s * 1.3, 0.04, 1.9], 0, { r: 0.42, h: 0.5, color: tint(P.mizziLimestone, -0.02), trough: false });
    quern(b, [wx + s * 1.9, 0.05, -2.9], 0.7);
    const jars = b.variant ? 2 + Math.floor(trait(b, 'jars') * 3) : 3;
    for (let i = 0; i < jars; i++) jar(b, [wx + s * (0.45 + (i % 2) * 0.45), 0.05, -0.8 + i * 0.42], 0.25, i % 2 ? P.terracotta : tint(P.mudPlasterLevant, 0.03), 1.25);
    const beast = oneOf(b, 'beast', ['goat', 'none', 'donkey', 'none']);
    if (beast === 'goat') goat(b, [ex - s * 0.9, 0.05, 3.2], -s * 1.3);
    if (beast === 'donkey') donkey(b, [ex - s * 1.5, 0.05, 3.2], -s * 1.4);
    const lz = size(b, 'ladder', -3.2, -2.9, -3.0);
    ladder(b, [wx + s * 1.35, 0.05, lz + 0.9], [wx + s * 1.35, back.h + 0.45, zy0 + 0.12]);

    // ---- the roofs
    if (maybe(b, 'crop', 0.6)) drying(b, -s * 4.2, 0.8, wing.roof, 2.2, 3.4, oneOf(b, 'crop', [P.barleyField, 0x6d3b32, P.mosaicOchre, P.oliveLeaf]));
    if (maybe(b, 'crop2', 0.4, false)) drying(b, s * 3.6, 5.9, front.roof, 3, 2, P.barleyField);
    const sx = -s * size(b, 'shelter', 0.4, 3, 0.6);
    if (!b.since(-1300)) {
      if (maybe(b, 'mat', 0.75)) shelter(b, sx - 1.5, sx + 1.5, -7.2, -4.8, back.roof, 1.75);
    } else {
      const w = size(b, 'up', 4.4, 6.6, 5.4), ux = s * (5.95 - w);
      const up = room(b, s * 5.93, ux, zb + 0.02, zy0 - 0.02, 2.55, tint(mud, 0.025), { y0: back.roof, parapet: 0.22, t: 0.24, key: 'upper' });
      onFace(b, up, '+z', () => { holes(b, [[s * (5.95 - w / 2) + 0.9, 0.95, 0.6, 0.7], [s * (5.95 - w / 2) - 0.9, 0.95, 0.6, 0.7]], P.cedarBeam); beamEnds(b, ux + s * 0.5, s * 5.4, 2.1, 1.5, 0.18); });
      onFace(b, up, '-z', (u) => holes(b, [[u(s * (5.95 - w / 2)), 1.1, 0.5, 0.5]]));
      onFace(b, up, outer, (u) => flats(b, [[u(-5.4), 0.05, 0.85, 1.6]], 0x3d342c));
      if (maybe(b, 'mat', 0.75)) shelter(b, -s * 5.3, -s * 3.0, -7.0, -4.8, back.roof, 1.7);
    }
    roofRoller(b, [-s * 4.3, front.roof, 5.6], 0.4 + trait(b, 'roller'));
    for (const i of [0, 1]) jar(b, [s * (4.9 - i * 0.65), front.roof, 4.9], 0.24, i ? P.terracotta : undefined);

    b.collider(11.9, 3.9, { at: [0, 0, -5.85] });
    b.collider(Math.abs(wx + s * 5.95), 7.8, { at: [(wx - s * 5.95) / 2, 0, 0] });
    b.collider(Math.abs(s * 5.95 - ex), 7.8, { at: [(ex + s * 5.95) / 2, 0, 0] });
    b.collider(11.9, 3.9, { at: [0, 0, 5.85] });
  },
};
