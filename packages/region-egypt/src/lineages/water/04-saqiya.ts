import { P, buffalo, donkey, mix, sycamoreFig, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, WATER, WELL_D, WELL_W, WELL_Z, boxes, canal, channel, digRect, floor, oxWheel, patch, pot, reeds, rows, shaft, sheet, squares, wheel, type Bx, type Rect } from './shared';

/*
 * Dug: the canal as before (2.3 m), and the brick well (2.6 m under x -7.05 to -0.15, z -5.95 to -0.65 less its
 * slopes). Water in both at -1.2.
 */
const OX = -3.6, OZ = 2.0;
const WZ = OZ - WELL_Z;
const WELL: Rect = [OX - WELL_W / 2, OX + WELL_W / 2, WZ - WELL_D / 2, WZ + WELL_D / 2];

export const saqiya: BuildingDef = {
  id: 'saqiya',
  name: 'Ox-wheel',
  style: 'Village waterworks',
  date: 'c. 1000',
  summary:
    'The saqiya lets an animal do the lifting. A blindfolded ox walks round and round on a platform of earth; a flat wheel with wooden pegs drives an upright one, and that turns the wheel that carries an endless rope of clay pots down into a brick well and up again. ' +
    'It runs all day and waters several times as much land as a shaduf, enough for a summer crop. The machine had been in Egypt since about the third century BC; by the Middle Ages it was a common sight along the valley, often shared by several families who took their turns by the hour. ' +
    'With the flood gone after 1964, canals held water in every season, fields were watered all year, and small diesel pumps soon replaced nearly all the wheels.',
  materials: ['mud brick', 'fired brick lining', 'acacia and palm wood', 'palm-fibre rope', 'clay pots'],
  modelledOn:
    'A general example. The type is drawn with every joint in the Description de l’Egypte, surveyed from 1798 to 1801, and recorded in many photographs up to the 1960s.',
  revisions: [
    { year: 1905, note: 'In the early twentieth century iron gears cast in Egyptian workshops replace the wooden wheels on many saqiyas, and metal buckets the clay pots. They grip better and waste less of the animal’s strength.' },
    { year: 1950, note: 'By 1950 a diesel engine drives a pump from a belt beside the old well. It lifts far more water in a day than the wheel did. The wheel stands idle, kept in case the engine fails.' },
  ],
  lookFor: [
    { label: 'Flat wheel', note: 'It turns with the post at the middle. The pegs under its rim push those of the upright wheel, which is all the gearing there is.', at: [-3.6, 1.95, 3.1] },
    { label: 'Chain of pots', note: 'Pots tied between two ropes go down empty and come up full. They tip as they pass over the top, into a wooden trough.', at: [-3.6, 2.0, -3.3] },
    { label: 'Well', note: 'A shaft lined with brick, down to the water in the ground. It fills again from below as fast as an ox can empty it.', at: [-2.5, 0.6, -3.3] },
    { label: 'Sycamore fig', note: 'Planted beside nearly every wheel. The animal works in its shade, and so does the boy who minds it, on his mat.', at: [-9.7, 5.0, 0.9] },
    { label: 'Channels', note: 'From the tank the water runs in mud channels to beds of clover and vegetables, opened and shut one after another with a hoe.', at: [4.2, 0.6, 4.5] },
  ],
  build(b) {
    const mud = mix(P.nileMud, P.mudBrickEgypt, 0.5), brick = mix(P.mudBrickEgypt, P.romanBrickEgypt, 0.35);
    const iron = b.since(1905), diesel = b.since(1950);
    canal(b);
    digRect(b, [WELL[0] - 2, WELL[1] + 2, WELL[2] - 2, WELL[3] + 2], 2.6);

    // ---- the well
    floor(b, [WELL[0] - 2.1, WELL[1] + 2.1, WELL[2] - 2.1, WELL[3] + 2.2], 0.08, 0.3, tint(P.mudBrickPale, -0.05), [WELL]);
    const yard = tint(P.mudBrickPale, -0.05);
    patch(b, [-14, WELL[0] - 2.1, -6.0, 8.9], 0.08, yard);
    patch(b, [WELL[0] - 2.1, 3.0, WELL[3] + 2.2, 8.9], 0.08, yard);
    patch(b, [WELL[1] + 2.1, 3.0, -6.0, WELL[3] + 2.2], 0.08, yard);
    shaft(b, WELL, -2.7, 0.1, P.romanBrickEgypt);
    sheet(b, WELL, WATER);
    const k = 0.34;
    boxes(b, [[OX, 0, WELL[2] - k / 2, WELL_W + 2 * k, 0.55, k], [WELL[0] - k / 2, 0, WZ, k, 0.55, WELL_D], [WELL[1] + k / 2, 0, WZ, k, 0.55, WELL_D]], brick, { jitter: false });
    b.collider(3.7, 2.1, { at: [OX, 0, WZ] });
    b.collider(8.6, 8.6, { at: [OX, 0, OZ] });
    b.deck(8.4, 8.4, 0.55, { at: [OX, 0, OZ] });

    // ---- the trough, the tank and the channels
    const tz = WELL[2] + 0.02;
    boxes(b, [[OX + 1.5, 1.02, tz, 3.4, 0.07, 0.44], [OX + 1.5, 1.05, tz - 0.24, 3.4, 0.24, 0.05], [OX + 1.5, 1.05, tz + 0.24, 3.4, 0.24, 0.05]], P.palmLog, { jitter: false });
    b.box(3.2, 0.03, 0.38, P.nileWater, { at: [OX + 1.5, 1.15, tz], mat: 'glass', jitter: false });
    const qx = 0.9, qz = -3.6;
    boxes(b, [[qx, 0, qz - 1.1, 2.6, 0.9, 0.3], [qx, 0, qz + 1.1, 2.6, 0.9, 0.3], [qx - 1.15, 0, qz, 0.3, 0.9, 1.9], [qx + 1.15, 0, qz, 0.3, 0.9, 1.9]], brick, { jitter: false });
    sheet(b, [qx - 1, qx + 1, qz - 0.95, qz + 0.95], 0.74);
    b.collider(2.6, 2.5, { at: [qx, 0, qz] });
    channel(b, [[qx + 1.2, qz], [3.6, qz], [3.6, 12.4]], 0.46, 0.62, mud, { y1: 0.34 });
    channel(b, [[3.9, 4.6], [13.4, 4.6]], 0.36, 0.36, mud, { y1: 0.24 });
    channel(b, [[3.3, 9.4], [-13.2, 9.4]], 0.36, 0.36, mud, { y1: 0.24 });

    // ---- the fields: clover and vegetables in pans, cane or millet behind
    const clover = mix(P.berseemGreen, P.olive, 0.35), veg = mix(P.reliefGreen, P.papyrusGreen, 0.4);
    squares(b, [4.9, 13.4, -2.4, 3.7], 4, 3, mud, [clover, tint(clover, 0.04), tint(clover, -0.03)]);
    squares(b, [4.9, 13.4, 5.5, 12.9], 4, 4, mud, [clover, veg, tint(mix(P.caneGreen, P.olive, 0.4), 0.03)]);
    patch(b, [-13.6, 2.7, 10.2, 13.6], 0.05, tint(P.floodSilt, 0.08));
    rows(b, [-13.4, 2.5, 10.3, 13.5], 4, 1.5, mix(P.caneGreen, P.olive, 0.4), { seg: 1.6 });

    // ---- shade, the boy's mat and jar, the next animal waiting
    sycamoreFig(b, 7.6, [-9.7, 0, 0.0], { seed: 4 });
    b.loose(() => {
      b.box(1.8, 0.05, 0.85, P.reedMat, { at: [-9.4, 0.02, 3.4], rotY: 0.3, jitter: false });
      b.log(0.12, 0.6, tint(P.reedMat, -0.12), { at: [-10.1, 0.06, 3.6], rotY: 1.87, segs: 6, jitter: false });
    });
    pot(b, 0.22, [-8.6, 0, 4.1]);
    pot(b, 0.22, [-9.0, 0, 4.5]);
    boxes(b, [[-11.9, 0, 5.6, 1.9, 0.5, 0.7]], mud, { jitter: false });
    b.loose(() => boxes(b, [[-11.9, 0.5, 5.6, 1.6, 0.06, 0.45]], clover, { jitter: false }));
    buffalo(b, [-11.8, 0, 7.2], Math.PI);
    donkey(b, [1.4, 0, 7.0], -0.6, { panniers: clover });
    // the canal path
    patch(b, [-14, 14, -7.4, -5.9], 0.04, tint(P.mudBrickPale, 0.01));
    for (const [x, z] of [[-12.6, -8.8], [-8.4, -8.9], [4.6, -8.9], [11.4, -8.8], [-5.8, -12.6], [1.2, -12.6], [8.8, -12.5]] as const) reeds(b, x, z, 8);

    // ================= what the revisions change
    oxWheel(b, [OX, 0, OZ], Math.PI, { iron, ox: !diesel, chain: !diesel, brick });
    if (diesel) pumpSet(b);
  },
};

/** The diesel on its block, the belt to a pump at the lip of the well, a tin roof on four posts. */
function pumpSet(b: Builder): void {
  const x = -9.3, z = -3.6, J = { jitter: false }, red = P.redBrickInfill;
  const M = new Bag(), B = new Bag();
  boxes(b, [[x, 0, z, 3.0, 0.3, 2.2], [-5.6, 0.02, z + 0.1, 0.7, 0.62, 1.0]], P.concrete, J);
  // engine: crankcase, upright cylinder, hopper, two flywheels
  boxes(b, [[x, 0.3, z, 0.95, 0.6, 0.6], [x + 0.1, 0.9, z, 0.5, 0.55, 0.45]], P.doorGreen, J);
  b.cyl(0.05, 1.5, P.rust, { at: [x - 0.3, 0.9, z], segs: 6, ...J });
  b.box(0.45, 0.4, 0.7, P.postRed, { at: [x - 1.0, 0.3, z - 0.5], ...J });
  for (const s of [1, -1]) wheel(M, (u, v, w) => [x + u, 0.85 + v, z + s * 0.42 + w], 0.5, 0.14, 0.1, { spokes: 4, n: 12 });
  // the pump, its suction pipe in the well, its delivery to the tank
  wheel(M, (u, v, w) => [-5.6 + u, 0.95 + v, z + 0.42 + w], 0.24, 0.14, 0.12, { n: 8 });
  M.put(b, P.castIron, J);
  b.log(0.32, 0.4, P.steel, { at: [-5.6, 0.62, z + 0.05], axis: 'z', segs: 10, ...J });
  b.beam([-5.6, 0.95, z + 0.05], [WELL[0] + 0.35, 0.95, z + 0.2], 0.17, 0.17, P.rust, J);
  b.beam([WELL[0] + 0.35, 1.0, z + 0.2], [WELL[0] + 0.35, -1.9, z + 0.2], 0.17, 0.17, P.rust, J);
  b.beam([-5.6, 1.2, z - 0.1], [-5.6, 1.42, z - 1.05], 0.14, 0.14, P.rust, J);
  b.beam([-5.6, 1.42, z - 1.05], [0.6, 1.25, z - 1.05], 0.14, 0.14, P.rust, J);
  b.beam([0.6, 1.28, z - 1.05], [0.6, 0.85, z - 0.55], 0.14, 0.14, P.rust, J);
  for (const y of [1, -1]) B.quad([x, 0.85 + y * 0.5, z + 0.36], [-5.6, 0.95 + y * 0.24, z + 0.36], [-5.6, 0.95 + y * 0.24, z + 0.48], [x, 0.85 + y * 0.5, z + 0.48]);
  B.put(b, P.oakDark, J);
  const posts: Bx[] = [];
  for (const u of [-1.4, 1.4]) for (const v of [-1.0, 1.0]) posts.push([x + u, 0, z + v, 0.28, 2.3, 0.28]);
  boxes(b, posts, red, J);
  b.box(3.6, 0.08, 2.9, P.giSheetRust, { at: [x, 2.33, z], rot: [0.08, 0, 0], ...J });
  b.collider(3.2, 2.4, { at: [x, 0, z] });
}
