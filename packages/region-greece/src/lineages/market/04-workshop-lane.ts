import { P, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, boxes, crowd, drums, floors, goods, jarRow, person, pierced, pot, stones, type Box6 } from './shared';

const EARTH = mix(P.rendzinaSoil, P.cobble, 0.35);

interface Shop { x: number; z: number; rot: number; w: number; h: number; seed: number; fill: () => void; burnt?: boolean; tile?: number }

/**
 * One shop, w x 5 m, its front along +Z in its own frame: a wide opening whose lower shutter drops to make the
 * counter and whose upper one is propped up, and a door beside it.
 */
function shop(b: Builder, s: Shop): void {
  const { w, h } = s, D = 5, T = 0.45, wall = P.rubble, burnt = !!s.burnt;
  const ox = -0.55, ow = w - 2.05, dx = w / 2 - 0.85;
  b.group({ at: [s.x, 0.04, s.z], rotY: s.rot }, () => {
    pierced(b, -w / 2, w / 2, h, T, wall, [{ x: ox, w: ow, h: 1.55, sill: 0.85, head: 'flat' }, { x: dx, w: 0.95, h: 2.15, head: 'flat' }], [0, 0, D / 2]);
    boxes(b, [[-w / 2, -w / 2 + T, 0, h, -D / 2 + T, D / 2 - T], [w / 2 - T, w / 2, 0, h, -D / 2 + T, D / 2 - T], [-w / 2, w / 2, 0, h, -D / 2, -D / 2 + T]], wall);
    stones(b, -w / 2, w / 2, 0, h, wall, [0, 0, D / 2], '+z', { stone: 0.8, course: 0.42, seed: s.seed, marbles: 0.1, holes: [[ox, 0.8, ow, 1.7], [dx, 0, 0.95, 2.2]] });
    stones(b, -D / 2, D / 2, 0, h, wall, [w / 2, 0, 0], '+x', { stone: 0.95, course: 0.5, seed: s.seed + 3, marbles: 0.08 });
    stones(b, -D / 2, D / 2, 0, h, wall, [-w / 2, 0, 0], '-x', { stone: 1.2, course: 0.6, seed: s.seed + 4, marbles: 0.08 });
    stones(b, -w / 2, w / 2, 0, h, wall, [0, 0, -D / 2], '-z', { stone: 0.95, course: 0.5, seed: s.seed + 5, marbles: 0.08 });
    // timber: lintels, the counter shutter and the one propped above it
    boxes(b, [[ox - ow / 2 - 0.2, ox + ow / 2 + 0.2, 2.4, 2.58, D / 2 - 0.3, D / 2 + 0.05], [dx - 0.6, dx + 0.6, 2.15, 2.32, D / 2 - 0.3, D / 2 + 0.05]], burnt ? 0x2b2521 : P.oak);
    if (!burnt) {
      boxes(b, [[ox - ow / 2, ox + ow / 2, 0.79, 0.86, D / 2 - 0.4, D / 2 + 0.62]], P.pine);
      for (const k of [-1, 1]) b.beam([ox + k * (ow / 2 - 0.1), 0.3, D / 2 + 0.03], [ox + k * (ow / 2 - 0.1), 0.78, D / 2 + 0.52], 0.06, 0.06, P.oak, Q);
      b.box(ow, 0.06, 0.8, P.oak, { at: [ox, 2.42, D / 2 + 0.4], rot: [-0.28, 0, 0], ...Q });
    }
    floors(b, [[-w / 2 + T, w / 2 - T, -D / 2 + T, D / 2 - T]], 0.02, tint(EARTH, 0.05));
    s.fill();
    if (burnt) { // the roof has gone: soot over the openings, black beams, ash
      boxes(b, [[ox - ow / 2 - 0.05, ox + ow / 2 + 0.05, 2.6, h - 0.02, D / 2, D / 2 + 0.045], [dx - 0.5, dx + 0.5, 2.34, h - 0.15, D / 2, D / 2 + 0.045], [ox - ow / 2 - 0.3, ox - ow / 2, 1.5, 2.9, D / 2, D / 2 + 0.042]], 0x3a332e);
      b.beam([-w / 2 + 0.3, h, 1.2], [w / 2 - 0.7, 0.3, 0.3], 0.18, 0.18, 0x2b2521, Q);
      b.beam([-0.6, h, -D / 2 + 0.2], [0.2, 0.25, 1.3], 0.18, 0.18, 0x2b2521, Q);
      boxes(b, [[-w / 2 - 0.05, w / 2 + 0.05, h, h + 0.16, -1.1, -0.92]], 0x2b2521);
      b.blob(0.9, 0x4a433d, { at: [0.2, 0.05, -0.6], stretch: [1.5, 0.35, 1.2], detail: 1, ...Q });
      b.blob(0.6, tint(P.coppi, -0.08), { at: [-0.8, 0.05, 0.9], stretch: [1.4, 0.4, 1], detail: 1, ...Q });
    } else if (!b.cutaway) b.tileRoof(w + 0.1, D + 0.1, 0.95, s.tile ?? P.coppi, { at: [0, h, 0], system: 'laconian', overhang: 0.35, wall, detail: 'low' });
    else boxes(b, [-1.5, 0, 1.5].map((z): Box6 => [-w / 2, w / 2, h - 0.16, h + 0.02, z - 0.08, z + 0.08]), P.oak);
  });
  b.collider(w, D, { at: [s.x, 0, s.z], rotY: s.rot }); // outside the group: colliders do not follow it
}
const shelf = (b: Builder, w: number, y: number, cols: number[], r = 0.13): void => {
  boxes(b, [[-w / 2, w / 2, y, y + 0.05, -2.04, -1.68]], P.pine);
  const n = Math.floor(w / 0.34);
  b.loose(() => { for (let i = 0; i < n; i++) b.cyl(r * 0.45, 0.12, cols[i % cols.length], { at: [-w / 2 + 0.2 + i * 0.34, y + 0.05, -1.86], rTop: r, segs: 6, ...Q }); });
};

export const workshopLane: BuildingDef = {
  id: 'workshop-lane',
  name: 'Lane of shops in the old forum',
  style: 'Middle Byzantine',
  date: '11th and 12th century',
  summary:
    'For more than four centuries no large building rose in the old forum of Corinth. From the middle of the 11th century it filled again, with narrow crooked lanes, small shops and workshops, built largely of stones from the ruins around them. The people here called themselves Romans; “Byzantine” is a later name. ' +
    'Robert Scranton published these remains in 1957. Glazed bowls, glass vessels and thousands of coins show how busy the place was: about half of the Byzantine coins found from 1936 to 1939 are of two emperors, Alexius I and Manuel I. ' +
    'The Arab geographer al-Idrisi, writing in 1154, calls Corinth large and prosperous.',
  materials: ['rubble in clay and lime', 'reused marble and poros', 'oak and pine', 'curved clay tiles'],
  lookFor: [
    { label: 'Shutter as counter', note: 'The lower half drops to make a counter and the upper half is propped up as a shade. The woodwork is assumed, after shops of later centuries.', at: [-13.6, 1.2, -2.6] },
    { label: 'Old marbles in new walls', note: 'White blocks and column drums from the Roman forum, set among field stones. Good stone lay ready to hand.', at: [-1.2, 1.6, 8.0] },
    { label: 'Glazed bowls', note: 'White slip, scratched patterns and a clear or green glaze. Much of this pottery was made in Corinth itself.', at: [-13.4, 1.9, -7.0] },
    { label: 'Dye vats', note: 'Cloth is dipped and hung to drip. Corinth was known for silk and other textiles; that a dyer worked in this lane is assumed.', at: [4.0, 1.3, -6.1] },
    { label: 'Arch over the lane', note: 'It props two leaning walls apart and carries nothing. The arch is assumed.', at: [11.55, 3.3, 0.2] },
  ],
  influences: ['venetian-merchants'],
  modelledOn:
    'The shops and lanes over the Roman forum of Corinth, after Robert Scranton, Corinth XVI (1957). Eight shops of a usual size are shown; the plan of this lane is made up.',
  revisions: [
    { year: 1147, note: 'In 1147 the fleet of Roger II, the Norman king of Sicily, plundered Corinth and carried off silk workers. Two shops are shown burnt. That the fire reached this lane is assumed; digging has not proved it.' },
  ],
  build(b) {
    const raid = b.since(1147);
    floors(b, [[-18, 18, -9, 9]], 0.02, EARTH);
    floors(b, [[-18, -8, -2.6, 0.6], [-8, 2, -1.9, 1.0], [2, 10, -2.4, 0.4], [10, 18, -1.6, 1.4]], 0.035, tint(P.cobble, 0.03));

    // ---- the far side of the lane: five shops looking this way
    shop(b, { x: -13.8, z: -5.4, rot: 0.05, w: 5, h: 3.1, seed: 2, fill: () => {
      shelf(b, 3.9, 1.1, [0x7f9a5c, 0xd8c793, 0xa9743f]); shelf(b, 3.9, 1.65, [0xd8c793, 0x7f9a5c]);
      b.loose(() => { for (let i = 0; i < 6; i++) b.cyl(0.08, 0.13, [0x7f9a5c, 0xd8c793, 0xb98b3e][i % 3], { at: [-1.7 + i * 0.42, 0.86, 2.6], rTop: 0.17, segs: 7, ...Q }); });
      person(b, [-0.6, 0.02, 1.3], 0x5e7382, { head: P.linenSail });
    } });
    shop(b, { x: -8.3, z: -4.9, rot: -0.06, w: 5, h: 3.4, seed: 7, fill: () => { // the money changer
      b.loose(() => {
        boxes(b, [[-1.6, 0.4, 0.86, 0.93, 1.95, 2.9]], 0x6d4a3a);
        for (let i = 0; i < 7; i++) b.cyl(0.06, 0.04 + (i % 3) * 0.05, i % 2 ? P.bronze : 0xc9a24a, { at: [-1.4 + i * 0.27, 0.93, 2.4 + (i % 2) * 0.22], segs: 6, ...Q });
        boxes(b, [[0.9, 1.7, 0.02, 0.6, -1.8, -1.2]], P.oakDark);
        boxes(b, [[-1.02, -0.98, 0.93, 1.45, 2.1, 2.14], [-1.25, -0.75, 1.42, 1.46, 2.1, 2.14]], P.bronze);
      });
      person(b, [-0.5, 0.02, 1.3], 0x7a3f4a, { head: 0x3b2c22 });
    } });
    shop(b, { x: -2.6, z: -5.3, rot: 0.04, w: 5, h: 3.0, seed: 11, tile: tint(P.coppi, 0.03), fill: () => { goods(b, 'glass', [-0.6, 0, 2.5], '+z', 0.86); shelf(b, 3.8, 1.3, [0x7fb0a4, 0x8fb7c4], 0.1); person(b, [0.4, 0.02, 0.6], 0x7e8f6a); } });
    shop(b, { x: 3.4, z: -5.0, rot: -0.03, w: 5.4, h: 3.3, seed: 15, fill: () => { // the dyer
      for (const [x, z, c] of [[-1.3, -1, 0x4a2f5c], [0.1, -1.2, 0x8a2f2a], [1.4, -0.9, 0x2f4a6a]]) {
        b.cyl(0.55, 0.85, tint(P.rubble, -0.04), { at: [x, 0.02, z], segs: 9, ...Q });
        b.cyl(0.43, 0.03, c, { at: [x, 0.87, z], segs: 9, ...Q });
      }
      boxes(b, [[-2.2, 2.2, 2.3, 2.36, 0.5, 0.56]], P.oak);
      b.loose(() => { boxes(b, [[-1.9, -1.2, 1.1, 2.3, 0.52, 0.56]], 0x6d3f7a); boxes(b, [[-1.0, -0.3, 1.0, 2.3, 0.52, 0.56]], 0xa3392f); boxes(b, [[-0.1, 0.6, 1.2, 2.3, 0.52, 0.56]], 0x3f6288); });
      person(b, [0.75, 0.02, -0.1], P.linenSail);
    } });
    shop(b, { x: 14.0, z: -4.65, rot: 0.07, w: 5, h: 3.2, seed: 19, fill: () => { goods(b, 'leather', [-0.6, 0, 1.6], '+z', 0.86); b.loose(() => { boxes(b, [[-1.6, -0.5, 0.02, 0.5, -1.4, -0.7]], P.oak); }); person(b, [-1.0, 0.02, -0.3], 0x8a7a5a, { sit: true }); } });

    // ---- the near side: three shops with a counter to the street
    shop(b, { x: -13.6, z: 4.6, rot: -0.04, w: 5, h: 3.0, seed: 23, burnt: raid, fill: () => { if (!raid) { goods(b, 'bread', [-0.6, 0, 2.5], '+z', 0.86); b.dome(0.95, tint(P.mudPlaster, -0.03), { at: [-0.9, 0.02, -1.1], squash: 0.9, segs: 9, ...Q }); boxes(b, [[-1.15, -0.65, 0.3, 0.7, -0.22, -0.12]], SHADE); person(b, [0.8, 0.02, 0.4], P.linenSail); } } });
    shop(b, { x: -2.6, z: 5.3, rot: 0.03, w: 5.2, h: 3.2, seed: 27, burnt: raid, fill: () => { if (!raid) { goods(b, 'copper', [-0.6, 0, 2.5], '+z', 0.86); b.cyl(0.24, 0.55, P.oakDark, { at: [0.2, 0.02, -0.4], segs: 7, ...Q }); boxes(b, [[0, 0.4, 0.57, 0.75, -0.55, -0.25]], P.iron); boxes(b, [[-1.9, -0.9, 0.02, 0.8, -1.8, -0.9]], tint(P.rubble, -0.05)); person(b, [0.9, 0.02, -0.5], 0x6b4a34); } } });
    shop(b, { x: 9.9, z: 5.0, rot: -0.05, w: 5, h: 3.1, seed: 31, tile: tint(P.coppi, -0.03), fill: () => { goods(b, 'jars', [-0.6, 0, 2.5], '+z', 0.86); jarRow(b, -1.7, 1.6, 6, 0.02, -1.6, 0.95, P.terracotta); person(b, [-0.4, 0.02, 0.9], 0x9c5a3e); } });

    // ---- an arch across the lane, old column drums, pots, people
    b.group({ at: [11.55, 0, 0.2], rotY: 0 }, () => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) { const a = Math.PI - (k / 8) * Math.PI; pts.push([Math.cos(a) * 1.55, 2.0 + Math.sin(a) * 1.55]); }
      b.extrude([[-2.35, 0], [-2.35, 3.95], [2.35, 3.95], [2.35, 0], [1.55, 0], ...pts.reverse(), [-1.55, 0]], 0.5, P.rubble, { rot: [0, Math.PI / 2, 0], ...Q });
      for (let k = 0; k < 9; k++) { const a = ((k + 0.5) / 9) * Math.PI; b.box(0.6, 0.36, 0.5, k % 3 === 1 ? P.marble : tint(P.porosStone, (k % 2) * 0.03), { at: [0, 2.0 + Math.sin(a) * 1.58, -Math.cos(a) * 1.58], rot: [a - Math.PI / 2, 0, 0], ...Q }); }
    });
    drums(b, [[-7.6, 0.04, 4.0, 0.42, 0.75], [-7.0, 0.42, 5.2, 0.4, 0.8, true], [4.2, 0.04, 3.4, 0.4, 0.55], [16.6, 0.04, 4.4, 0.36, 1.5]], P.marble);
    b.orderColumn(0.3, 2.6, P.marble, { at: [4.6, 0.04, 7.2], order: 'ionic', detail: 'low', broken: 2.1 });
    for (const [x, z] of [[-10.4, -1.9], [-9.9, -1.7], [15.6, -1.6]]) pot(b, [x, 0.04, z], 0.26, P.terracotta);
    if (!raid) crowd(b, [[-14.2, -1.5, P.linenSail, P.linenSail], [-11, -1.0, 0x9c5a3e], [-8.6, -1.2, 0x5e7382, 0x7a3f4a], [-3.6, -1.6, P.linenSail], [-1.4, 0.5, 0x7a3f4a, P.linenSail], [5.0, -1.2, 0x8a7a5a], [-3.4, 8.6, P.linenSail], [6.2, 6.4, 0x7e8f6a, P.linenSail], [12.9, -1.0, P.linenSail], [9.0, 8.5, 0x5e7382]]);
    else crowd(b, [[-5.6, 0.4, 0x8a7a5a, P.linenSail], [12.9, -1.0, P.linenSail], [6.2, 6.4, 0x5e7382]]);
  },
};
