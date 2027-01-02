import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { flats, opening, pot } from '../home/shared';
import { HALF, Q, SHADE, backFields, bunds, cart, crop, crops, door, edge, hearth, mirror, mudOf, oneOf, stack, trait, yardWall, type Crop } from './shared';

/** c. AD 90: the farm that fed the brick town. The town builds in brick; the farmer builds in mud. */
export const farmstead: BuildingDef = {
  id: 'farmstead',
  name: 'Mud farmstead with a ring well',
  style: 'Kushan and Gupta vernacular',
  date: 'c. AD 90',
  summary:
    'The town near by is now a capital of kings, built largely of baked brick, and somebody has to feed it. The farmer builds in mud: rooms and a cattle shed round a yard, under roofs of thatch, with baked clay kept for the few things that must stay dry or clean. ' +
    'Grain is trodden out by oxen walking round a post, stored in a clay bin on legs, and taxed, by the law books of the time, at a sixth of the crop or thereabouts. ' +
    'Hardly any farm of these centuries has been dug here. The parts are taken from village scenes carved on stone railings, from clay models and from finds in the town, and the whole changed so little that it stands for about a thousand years.',
  materials: ['mud and chopped straw', 'grass thatch', 'clay tiles', 'rings of baked clay', 'wood and bamboo'],
  lookFor: [
    { label: 'Ring well', note: 'Rings of baked clay stacked one on another line a narrow shaft. Many have been found in this district. Water comes up by hand in a pot, enough for the house, the animals and a garden plot.', at: [5.4, 0.75, 12.2] },
    { label: 'Clay granary', note: 'A bin of mud and straw on legs, with a thatched cap, out of reach of damp and rats.', at: [-1.2, 2.2, 7] },
    { label: 'Threshing floor', note: 'A circle plastered with mud and dung. Oxen tied to the post walk round and round, treading the grain out of the straw.', at: [10.9, 0.3, 6.2] },
    { label: 'Thatched gable', note: 'Carved reliefs of about this time or a little earlier, at Sanchi above all, show huts and houses under curved and pitched roofs, though in this dry country the flat earth roof wins in the end.', at: [-8, 4.4, 5.4] },
    { label: 'Solid-wheeled cart', note: 'Wheels of three planks pegged together. Heavy, slow, and within the skill of any village carpenter.', at: [-1.2, 1.25, 13.4] },
  ],
  modelledOn: 'A generic farm: no complete one is known here. Ring wells are common finds at Mathura and Sonkh.',
  revisions: [
    { year: 700, note: 'The town seems to have shrunk to a part of its old size, and its ruins are a quarry. Big ancient bricks, carried home from the mounds, now ring the well and frame the door.' },
  ],
  build(b) {
    const m = mirror(b);
    const mud = mudOf(b);
    const hero = b.variant === 0;
    const thatch = oneOf(b, 'thatch', [P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5)]);
    const late = b.since(700);

    // yard and threshing floor
    m.flat([[-15.4, 1.2, 1, 15], [-5.4, -3, 15, HALF]], 0.045, tint(P.dungFloor, 0.04));
    b.cyl(3.7, 0.08, tint(P.gobarPlaster, 0.03), { at: m.p(10.9, 0, 6.2), segs: 16, ...Q });

    // the main room, a side room under tiles or thatch, a cattle shed open to the yard
    const w = hero ? 7.4 : 6.2 + trait(b, 'w') * 2.4;
    const c = -8;
    m.mud(c - w / 2, c + w / 2, 0, 2.5, 1.6, 6, mud);
    b.gable(w - 0.1, 4.3, 2.0, thatch, { at: m.p(c, 2.5, 3.8), overhang: 0.6, thick: 0.34, wall: tint(mud, 0.02), ...Q });
    b.beam(m.p(c - w / 2 - 0.5, 4.95, 3.8), m.p(c + w / 2 + 0.5, 4.95, 3.8), 0.5, 0.22, tint(thatch, -0.09), Q);
    door(b, m, c + 0.8, 5.95, '+z', P.oakDark);
    opening(b, 0.35, 0.4, 'flat', SHADE, m.p(c - 1.8, 1.55, 5.95), '+z', 0.02);
    opening(b, 0.35, 0.4, 'flat', SHADE, m.p(c + 1.4, 1.65, 1.64), '-z', 0.02);
    m.solid(c - w / 2, c + w / 2, 1.6, 6);
    const tiled = hero || trait(b, 'tile') < 0.35;
    m.mud(-15.2, -11.8, 0, 2.2, 7.4, 11.4, tint(mud, 0.03));
    b.gable(3.3, 3.9, tiled ? 1.15 : 1.6, tiled ? P.khaprail : tint(thatch, 0.04), { at: m.p(-13.5, 2.2, 9.4), ridge: 'z', overhang: 0.45, thick: tiled ? 0.14 : 0.3, wall: tint(mud, 0.03), ...Q });
    door(b, m, -11.85, 9.4, '+x', P.oak, 0.8, 1.7);
    m.solid(-15.2, -11.8, 7.4, 11.4);
    const shed = hero || trait(b, 'shed') < 0.7;
    if (shed) {
      m.mud(-3.1, 1, 0, 2, 1.6, 2, mud, 0.05);
      for (const x of [-2.9, -1, 0.8]) b.cyl(0.1, 1.75, P.oakDark, { at: m.p(x, 0, 4.7), segs: 5, ...Q });
      b.extrude([[-1.8, 2.55], [1.7, 1.7], [1.7, 1.95], [-1.8, 2.85]], 4.6, tint(thatch, -0.05), { at: m.p(-1, 0, 3.2), rotY: -Math.PI / 2, ...Q });
      cow(b, m.p(-0.2, 0.05, 3.6), m.r(0.3), { color: 0xc8b8a0 });
      m.solid(-3.1, 1, 1.6, 4.8);
    }

    // the yard wall, low and round-topped
    const wall = tint(mud, -0.02);
    yardWall(b, m, 'x', -15.4, -5.5, 15, 1.4, wall);
    yardWall(b, m, 'x', -2.9, 1.4, 15, 1.4, wall);
    yardWall(b, m, 'z', 11.4, 14.8, -15.2, 1.4, wall);
    yardWall(b, m, 'z', shed ? 5.4 : 1.6, 14.8, 1.2, 1.4, wall);

    // the granary on its legs
    const [gx, gz] = [-1.2, 7];
    for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) m.box(gx + x - 0.14, gx + x + 0.14, 0, 0.6, gz + z - 0.14, gz + z + 0.14, tint(mud, -0.05));
    b.lathe([[0.85, 0], [1.1, 0.7], [0.95, 1.7], [0, 1.7]], tint(mud, 0.06), { at: m.p(gx, 0.6, gz), segs: 10, ...Q });
    b.lathe([[1.3, 0], [0.7, 0.55], [0, 1.0]], thatch, { at: m.p(gx, 2.2, gz), segs: 10, ...Q });
    opening(b, 0.4, 0.4, 'flat', P.oakDark, m.p(gx, 1.5, gz + 1.03), '+z', 0.03);
    b.collider(2, 2, { at: m.p(gx, 0, gz) });
    hearth(b, m, -7.4, 8.6, mud);
    pot(b, m.p(-10.8, 0.05, 6.6), 0.3, P.terracotta);
    pot(b, m.p(-10.2, 0.05, 6.5), 0.23, tint(P.terracotta, 0.05));

    // the threshing floor: post, straw, two oxen going round, the winnowed heap
    b.cyl(0.1, 1.5, P.oakDark, { at: m.p(10.9, 0.05, 6.2), segs: 5, ...Q });
    b.loose(() => b.lathe([[2.7, 0], [2.3, 0.22], [1.0, 0.2], [0.7, 0]], tint(P.wheatRipe, 0.05), { at: m.p(10.9, 0.07, 6.2), segs: 12, ...Q }));
    const a = hero ? 1.9 : trait(b, 'turn') * 6;
    b.group({ at: m.p(10.9, 0.22, 6.2), rotY: m.r(a) }, () => {
      cow(b, [1.35, 0, 0], 0, { color: 0xddd6c8 });
      cow(b, [2.2, 0, 0.05], 0, { color: 0xb48a66 });
      b.loose(() => b.beam([0, 0.95, 0], [2.3, 1.38, 0.72], 0.06, 0.06, 0x9a865c, Q));
    });
    b.loose(() => {
      b.cone(0.9, 0.7, P.wheatRipe, { at: m.p(14.6, 0, 9.4), segs: 7, ...Q });
      b.cone(0.62, 0.5, 0xe2c987, { at: m.p(13.4, 0, 10.2), segs: 7, ...Q });
    });
    if (hero || trait(b, 'stack') < 0.7) stack(b, m.p(14.4, 0, 2.6), 1.3, 2.9, P.thatch);
    if (hero || trait(b, 'cart') < 0.55) cart(b, m.p(-1.1, 0, 12.9), m.r(3.3), true, trait(b, 'load') < 0.4 ? P.thatch : undefined);
    else neem(b, 6.5, m.p(-1, 0, 11.8), { seed: b.seed });

    // the fields behind, and a watered garden plot by the well
    edge(b, m, -5.6, -2.8);
    backFields(b, m, ['barley', 'mustard', 'wheat', 'gram', 'millet', 'ploughed'] as Crop[], -16, -0.4, hero ? 4 : 3 + Math.floor(trait(b, 'n') * 3));
    crop(b, m, [8, 16, 11.8, 16], crops(b, 'plot', ['fodder', 'gram', 'wheat'], 1)[0], b.seed + 9);
    bunds(b, m, [[7.7, 11.4, 16.3, 11.4], [7.7, 11.4, 7.7, 16.3]], 0.14, 0.45);

    // the well last, because the later bricks change it
    const [wx, wz] = [5.4, 12.2];
    b.cyl(1.35, 0.1, tint(P.dungFloor, 0.02), { at: m.p(wx, 0, wz), segs: 10, ...Q });
    b.lathe([[0.56, 0], [0.56, 0.26], [0.5, 0.28], [0.56, 0.3], [0.56, 0.56], [0.42, 0.56], [0.42, 0.2]], P.terracotta, { at: m.p(wx, 0.08, wz), segs: 10, ...Q });
    b.cyl(0.43, 0.04, 0x2a3032, { at: m.p(wx, 0.28, wz), segs: 10, ...Q });
    pot(b, m.p(wx + 0.95, 0.1, wz + 0.2), 0.24, P.terracotta);
    if (late) {
      b.lathe([[1.15, 0], [1.15, 0.34], [0.6, 0.34]], P.kushanBrick, { at: m.p(wx, 0.06, wz), segs: 10, ...Q });
      flats(b, [[0, 0, 1.6, 2.2]], P.kushanBrick, m.p(c + 0.8, 0, 5.93), '+z', 0.012);
      m.box(c + 0.1, c + 1.5, 0, 0.16, 5.95, 6.45, P.kushanBrick);
    }
  },
};
