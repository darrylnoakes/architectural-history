import { P, handPump, lamp, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, boxes, deckRing, digRect, floor, pot, sheet, strokes, type Bx, type Rect } from './shared';

/*
 * Stands alone, 30 x 30, its gate on the road at +z. Only the ground reservoir is dug: 1.6 m deep over
 * x -14.2 to -2.2, z 1.4 to 11.2; its water stands at y = -0.4, its floor at -1.2.
 */
const BED: Rect = [-12.2, -4.2, 3.4, 9.2];
const TX = -7.6, TZ = -7, TY = 10;

export const waterworks: BuildingDef = {
  id: 'waterworks',
  name: 'Municipal waterworks',
  style: 'Raj public works',
  date: 'c. 1916',
  summary:
    'The old wells and tanks have been found foul, cholera follows the pilgrim fairs, and the municipality turns to engineers. A pump draws clean water from deep tube wells and lifts it to a riveted steel tank on legs, high enough for it to run down through iron pipes to every quarter. ' +
    'Few houses are connected at first. Most people queue with their pots at a standpost in the street, and castes who may not touch the same well argue over the same tap.',
  materials: ['riveted steel plate', 'rolled steel lattice', 'red pressed brick', 'cast-iron pipes', 'lime mortar and cement'],
  modelledOn:
    'A general example of the small-town works of the United Provinces. The district gazetteer of 1968 says that Mathura’s own waterworks began in 1916 with four tube wells.',
  influences: ['railway'],
  revisions: [
    { year: 1965, note: 'By the 1960s the town had outgrown the steel tank. A reinforced concrete tower shaped like a mushroom was built beside it, of the kind that then rose in many Indian towns.' },
    { year: 2000, note: 'About 2000 the old tank was rented out as an advertisement, and plastic pipes ran from the main to houses in the lanes. Water came for an hour or two a day, so every roof had its own tank.' },
  ],
  lookFor: [
    { label: 'Steel tank', note: 'Curved plates riveted together at the works, sent by rail and put up on the spot. The height of the water, not a pump, drives it through the town.', at: [-7.6, 12.2, -3.4] },
    { label: 'Lattice legs', note: 'Columns of light steel braced with rods, the same engineering as a railway bridge.', at: [-4.7, 5.0, -4.1] },
    { label: 'Pump house', note: 'Red brick with round windows and a tall chimney for the boiler that drove the first pumps.', at: [7.4, 5.4, -2.4] },
    { label: 'Reservoir', note: 'Water pumped from the tube wells stands in an open brick tank before the engine lifts it to the tank overhead. It is in two halves, so that one can be emptied and cleaned while the other serves.', at: [-8.2, 0.4, 6.3] },
    { label: 'Standpost', note: 'A public tap on the road. Fetching water stays the work of women and girls, but the walk is shorter.', at: [4.4, 1.6, 14.1] },
  ],
  build(b) {
    const brick = P.rajBrick, trim = P.buffSandstone;
    const later = b.since(1965), last = b.since(2000);
    const steel = mix(P.steel, P.giSheet, 0.4);

    // ---- the ground reservoir, in two halves
    digRect(b, [BED[0] - 2, BED[1] + 2, BED[2] - 2, BED[3] + 2], 1.6);
    const pave: Rect = [BED[0] - 2.1, BED[1] + 2.1, BED[2] - 2.1, BED[3] + 2.1];
    floor(b, pave, 0.08, 0.3, P.kotaStone, [BED]);
    deckRing(b, pave, BED, 0.08);
    {
      const W = new Bag(), [x0, x1, z0, z1] = BED, d = -1.5;
      W.quad([x0, d, z0], [x1, d, z0], [x1, 0.1, z0], [x0, 0.1, z0]); W.quad([x0, d, z1], [x1, d, z1], [x1, 0.1, z1], [x0, 0.1, z1]);
      W.quad([x0, d, z0], [x0, d, z1], [x0, 0.1, z1], [x0, 0.1, z0]); W.quad([x1, d, z0], [x1, d, z1], [x1, 0.1, z1], [x1, 0.1, z0]);
      W.put(b, brick);
      b.box(x1 - x0, 0.1, z1 - z0, P.riverSand, { at: [(x0 + x1) / 2, -1.3, (z0 + z1) / 2] });
      sheet(b, BED, -0.4, mix(P.water, P.algaeGreen, 0.15));
      const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
      boxes(b, [[xm, -1.3, zm, 0.45, 1.65, z1 - z0], [xm, 0.08, z0 - 0.18, x1 - x0 + 0.7, 0.28, 0.36], [xm, 0.08, z1 + 0.18, x1 - x0 + 0.7, 0.28, 0.36], [x0 - 0.18, 0.08, zm, 0.36, 0.28, z1 - z0], [x1 + 0.18, 0.08, zm, 0.36, 0.28, z1 - z0]], tint(brick, 0.04));
      for (const x of [xm - 2, xm + 2]) { b.cyl(0.05, 1.0, P.iron, { at: [x, 0.36, z0 - 0.18], segs: 5 }); b.cyl(0.32, 0.05, P.postRed, { at: [x, 1.3, z0 - 0.18], segs: 10 }); }
    }

    // ---- the steel tank on its lattice legs
    b.group({ at: [TX, 0, TZ] }, () => {
      const L: Bx[] = [], leg = (y: number) => 3.0 - (y / TY) * 0.55;
      for (const x of [1, -1]) for (const z of [1, -1]) {
        L.push([x * 3.0, 0, z * 3.0, 1.0, 0.5, 1.0]);
        for (const [u, v] of [[0.16, 0], [-0.16, 0]]) b.beam([x * 3.0 + u, 0.4, z * 3.0 + v], [x * leg(TY) + u, TY, z * leg(TY) + v], 0.09, 0.32, steel);
      }
      boxes(b, L, brick);
      for (let k = 0; k < 3; k++) {
        const y0 = 0.6 + k * 3.15, y1 = y0 + 3.0, p = leg(y0), q = leg(y1);
        for (let s = 0; s < 4; s++) b.group({ rotY: (s * Math.PI) / 2 }, () => {
          b.beam([-p, y0, p], [q, y1, q], 0.06, 0.09, steel, { jitter: false });
          b.beam([p, y0, p], [-q, y1, q], 0.06, 0.09, steel, { jitter: false });
          b.beam([-q, y1, q], [q, y1, q], 0.1, 0.16, steel, { jitter: false });
        });
      }
      boxes(b, [-2, -0.7, 0.7, 2].map((x) => [x, TY, 0, 0.22, 0.3, 6.6] as Bx), steel);
      b.cyl(3.4, 3.4, steel, { at: [0, TY + 0.3, 0], segs: 20 });
      for (const y of [0.3, 1.4, 2.5, 3.6]) b.cyl(3.46, 0.14, tint(steel, -0.07), { at: [0, TY + y, 0], segs: 20 });
      // the plates' upright joints
      const R = new Bag();
      for (let i = 0; i < 10; i++) { const a = ((i + 0.5) / 10) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = 3.4, t = 0.07; R.quad([s * r + c * t, TY + 0.4, c * r - s * t], [s * r - c * t, TY + 0.4, c * r + s * t], [s * r - c * t, TY + 3.7, c * r + s * t], [s * r + c * t, TY + 3.7, c * r - s * t]); }
      R.put(b, tint(steel, -0.1));
      b.cone(3.6, 0.8, tint(steel, -0.04), { at: [0, TY + 3.72, 0], segs: 20 });
      b.cyl(0.3, 0.4, steel, { at: [0, TY + 4.4, 0], segs: 8 });
      b.cyl(0.24, TY + 0.3, P.castIron, { segs: 8 });
      // the ladder
      for (const x of [-0.22, 0.22]) b.beam([x + 1.2, 0, 3.75], [x + 1.2, TY + 4, 3.55], 0.05, 0.05, P.iron);
      boxes(b, Array.from({ length: 22 }, (_, i) => [1.2, 0.5 + i * 0.6, 3.74 - i * 0.0085, 0.44, 0.04, 0.05] as Bx), P.iron);
      b.collider(7, 7, { at: [TX, 0, TZ] });
    });

    // ---- the pump house
    {
      const x = 7.4, z = -7, W = 10.6, D = 8, H = 4.8;
      b.box(W + 0.3, 0.5, D + 0.3, tint(brick, -0.05), { at: [x, 0, z] });
      b.box(W, H, D, brick, { at: [x, 0, z] });
      b.gable(W, D, 2.4, P.giSheet, { at: [x, H, z], ridge: 'x', overhang: 0.4, thick: 0.1, wall: brick });
      b.box(W * 0.6, 0.55, 1.3, brick, { at: [x, H + 1.95, z] });
      b.gable(W * 0.6, 1.3, 0.5, P.giSheet, { at: [x, H + 2.5, z], overhang: 0.25, thick: 0.08 });
      const T: Bx[] = [];
      for (const s of [1, -1]) {
        T.push([x, H - 0.45, z + (s * D) / 2, W + 0.16, 0.22, 0.16], [x, 1.0, z + (s * D) / 2, W + 0.1, 0.12, 0.1]);
        for (const u of [-W / 2 + 0.25, -1.55, 1.55, W / 2 - 0.25]) T.push([x + u, 0.5, z + (s * D) / 2, 0.5, H - 0.9, 0.22]);
      }
      boxes(b, T, trim);
      for (const [f, s] of [['+z', 1], ['-z', -1]] as const) for (const u of [-3.45, 3.45]) b.window(1.7, 1.7, { at: [x + u, 1.75, z + (s * D) / 2], facing: f, shape: 'circle', frame: trim, border: 0.18, bars: [2, 1] });
      for (const [f, s] of [['+x', 1], ['-x', -1]] as const) { b.window(1.3, 1.3, { at: [x + (s * W) / 2, H + 0.25, z], facing: f, shape: 'circle', frame: trim, border: 0.15 }); for (const v of [-2, 2]) b.window(1.1, 2.0, { at: [x + (s * W) / 2, 1.4, z + v], facing: f, shape: 'segmental', frame: trim }); }
      b.panel(2.2, 3.1, trim, { at: [x, 0.1, z + D / 2], facing: '+z', shape: 'round', depth: 0.08 });
      b.panel(1.7, 2.75, P.doorGreen, { at: [x, 0.1, z + D / 2], facing: '+z', shape: 'round', depth: 0.12 });
      b.window(1.2, 2.2, { at: [x, 1.2, z - D / 2], facing: '-z', shape: 'round', frame: trim });
      b.stairs(2.4, 0.1, 0.6, 1, P.kotaStone, { at: [x, 0, z + D / 2 + 0.4] });
      // the chimney
      b.box(1.7, 2.2, 1.7, brick, { at: [13.6, 0, -12.4] });
      b.cyl(0.72, 12.2, brick, { at: [13.6, 2.2, -12.4], rTop: 0.5, segs: 10 });
      b.cyl(0.68, 0.35, trim, { at: [13.6, 13.6, -12.4], segs: 10 });
      b.beam([13.6, 1.0, -11.7], [12.2, 1.0, -10.6], 0.9, 0.9, brick);
      // the rising main to the tank, on brick stools
      b.beam([x - W / 2, 0.55, -7], [TX, 0.55, -7], 0.3, 0.3, P.castIron);
      boxes(b, [[0.2, 0, -7, 0.5, 0.42, 0.6], [-3.2, 0, -7, 0.5, 0.42, 0.6]], brick);
      b.collider(W, D, { at: [x, 0, z] });
    }

    // ---- two tube wells: an iron head on a plinth under a little roof
    for (const [x, z] of [[-0.6, -1.6], [-0.8, -12.4]] as const) {
      b.box(2.0, 0.35, 2.0, P.kotaStone, { at: [x, 0, z] });
      b.cyl(0.22, 1.1, P.castIron, { at: [x, 0.35, z], segs: 8 });
      b.cyl(0.36, 0.1, P.iron, { at: [x, 1.4, z], segs: 8 });
      boxes(b, [-0.85, 0.85].flatMap((u) => [-0.85, 0.85].map((v) => [x + u, 0.35, z + v, 0.08, 2.0, 0.08] as Bx)), P.iron);
      b.pyramid(2.0, 2.0, 0.6, P.giSheet, { at: [x, 2.35, z], overhang: 0.2 });
    }

    // ---- the turncock's quarter by the gate
    {
      const x = 11, z = 8.5;
      b.box(6.4, 3.1, 4.2, P.pwdYellow, { at: [x, 0, z] });
      b.box(6.7, 0.18, 6.2, P.limewashOld, { at: [x, 3.1, z + 0.85] });
      b.box(6.4, 0.4, 0.2, P.pwdYellow, { at: [x, 3.28, z - 2] });
      b.box(6.6, 0.2, 6.1, P.kotaStone, { at: [x, 0, z + 0.85] });
      boxes(b, [-3, -1, 1, 3].map((u) => [x + u, 0.2, z + 3.7, 0.24, 2.9, 0.24] as Bx), P.limewash);
      b.panel(1.0, 2.05, P.doorGreen, { at: [x - 1.4, 0.2, z + 2.1], facing: '+z' });
      b.window(0.95, 1.2, { at: [x + 1.3, 1.1, z + 2.1], facing: '+z', frame: P.doorGreen });
      b.window(0.8, 0.9, { at: [x, 1.4, z - 2.1], facing: '-z', frame: P.doorGreen });
      b.window(0.8, 0.9, { at: [x - 3.2, 1.4, z], facing: '-x', frame: P.doorGreen });
      b.collider(6.4, 4.2, { at: [x, 0, z] });
    }

    // ---- compound wall, gate, standpost and its queue of pots
    boxes(b, [[-7.7, 0, 13.2, 14.2, 1.1, 0.3], [8.9, 0, 13.2, 11.8, 1.1, 0.3], [0, 0, -14.7, 29.6, 1.1, 0.3], [-14.7, 0, -0.7, 0.3, 1.1, 27.9], [14.7, 0, -0.7, 0.3, 1.1, 27.9]], brick);
    boxes(b, [[-7.7, 1.1, 13.2, 14.2, 0.1, 0.42], [8.9, 1.1, 13.2, 11.8, 0.1, 0.42], [0, 1.1, -14.7, 29.6, 0.1, 0.42], [-14.7, 1.1, -0.7, 0.42, 0.1, 27.9], [14.7, 1.1, -0.7, 0.42, 0.1, 27.9]], trim);
    boxes(b, [[-0.6, 0, 13.2, 0.6, 2.1, 0.6], [2.9, 0, 13.2, 0.6, 2.1, 0.6]], trim);
    b.sym((s) => { b.box(1.4, 1.5, 0.07, P.iron, { at: [1.15 + s * 1.3, 0.15, 12.7], rotY: s * 1.2 }); b.collider(s > 0 ? 11.8 : 14.2, 0.4, { at: [s > 0 ? 8.9 : -7.7, 0, 13.2] }); });
    b.box(1.7, 0.16, 1.1, P.kotaStone, { at: [4.4, 0, 14.3] });
    b.cyl(0.17, 1.05, P.castIron, { at: [4.4, 0.16, 14.1], rTop: 0.13, segs: 8 });
    b.dome(0.18, P.castIron, { at: [4.4, 1.2, 14.1], segs: 8 });
    b.box(0.1, 0.1, 0.35, P.bronze, { at: [4.4, 0.85, 14.32] });
    for (let i = 0; i < 6; i++) pot(b, 0.2 + (i % 3) * 0.03, [i ? 5.3 + i * 0.55 : 4.4, i ? 0 : 0.16, 14.4 + (i % 2) * 0.12], i % 3 === 1 ? P.bronze : P.terracotta, 6);
    neem(b, 8.5, [-13.2, 0, 12.2], { detail: 0, seed: 3 });
    lamp(b, 'gas', [-1.4, 0, 12.0], 0);
    b.box(0.18, 0.18, 0.1, P.windowLit, { at: [7.4, 3.5, -2.86], jitter: false });
    b.light([7.4, 0, -2], 4, 0xffc070);

    // ================= the revisions, built last
    if (later) {
      const x = 3.6, z = 4.2, c = P.rccGrey;
      b.lathe([[1.5, 0], [1.05, 0.8], [0.95, 9.5], [1.3, 11.2], [4.3, 13.6], [4.6, 14.2], [4.6, 16.3], [4.3, 16.5], [0.9, 17.4], [0.9, 17.9], [0, 18.1]], c, { at: [x, 0, z], segs: 20, jitter: false });
      b.lathe([[4.62, 14.4], [4.72, 14.45], [4.72, 14.75], [4.62, 14.8]], tint(c, 0.1), { at: [x, 0, z], segs: 20, jitter: false });
      b.panel(0.8, 1.9, P.doorBlue, { at: [x, 0.2, z + 1.25], facing: '+z', depth: 0.12 });
      for (const y of [4, 7]) b.panel(0.35, 0.7, P.windowDark, { at: [x, y, z + 0.98], facing: '+z', depth: 0.06 });
      b.beam([x + 1.0, 0.3, z - 0.4], [x + 1.0, 11, z - 0.4], 0.16, 0.16, P.castIron, { jitter: false });
      b.collider(3, 3, { at: [x, 0, z] });
      handPump(b, [-0.4, 0, 8.2], 0);
    }
    if (last) advert(b);
  },
};

/** A brand painted round the old tank (abstract marks, no lettering), and plastic pipes from the main. */
function advert(b: Builder): void {
  b.cyl(3.5, 2.0, P.hoardingRed, { at: [TX, TY + 1.0, TZ], segs: 20, jitter: false });
  b.cyl(3.52, 0.28, P.hoardingYellow, { at: [TX, TY + 1.05, TZ], segs: 20, jitter: false });
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) b.group({ at: [TX, TY + 1.55, TZ], rotY: a }, () => {
    b.panel(1.2, 1.2, P.hoardingYellow, { at: [-1.1, 0, 3.32], facing: '+z', shape: 'circle', depth: 0.06 });
    strokes(b, 1.9, 0.8, 1, [0.75, 0.15, 3.56], P.white);
  });
  for (const [z, c] of [[-1.0, P.tarpBlue], [-0.6, P.sintexBlack], [-0.2, P.tarpBlue]] as const) b.beam([TX + 3.6, 0.12, z - 3], [14.4, 0.12, z + 4], 0.09, 0.09, c, { jitter: false });
  b.box(1.0, 1.5, 0.5, P.giSheet, { at: [1.2, 0, -10.6], jitter: false });
}
