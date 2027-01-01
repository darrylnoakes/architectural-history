import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, flight, lineCollider, palisade, scarp, timberBridge, type Pt } from './shared';

/*
 * The hill is nearly in its natural state: two terraces scraped level, their edges cut steep, and a
 * ditch across the easy approach at the front. Lower terrace 1.8 m, upper 4.0 m above the plot's ground.
 */
const LOW = 1.8, HIGH = 4.0;
const lower: Pt[] = [[-33, 19], [-12, 23], [13, 22], [33, 17], [36, 2], [30, -10], [-31, -10], [-37, 4]];
const upper: Pt[] = [[-22, -8], [2, -5], [23, -9], [28, -24], [20, -38], [-4, -41], [-23, -36], [-28, -21]];
const GATE = 5; // x of the gate and the bridge

export const palisadeFort: BuildingDef = {
  id: 'palisade-fort',
  name: 'Palisade fort',
  style: 'Hill fort of the wars of the Northern and Southern Courts',
  date: 'c. 1340',
  summary:
    'From 1336 two rival emperors, one in Kyoto and one at Yoshino to the south, each had armies in the field, and Omi lay on the road between Kyoto and the east. ' +
    'A fort of this time was a hill made harder to climb. Its men cut a few terraces level, steepened the slopes below them, dug a ditch across the easiest way up and set stakes and cut branches along the edge. ' +
    'There was no stone wall, no plaster and no tower, only a platform on posts to see from and a hut for the guard. Nobody lived here: people came up when there was fighting and went back down to the plain.',
  materials: ['earth cut and thrown up', 'split stakes and brushwood', 'planks', 'reed thatch', 'straw rope'],
  modelledOn:
    'Generic. No timber fort of the time survives: terraces, cut slopes and ditches can still be traced on many hills in Shiga, usually reshaped later, and the stakes, plank shields and lookouts follow picture scrolls and war tales of the thirteenth and fourteenth centuries.',
  lookFor: [
    { label: 'Ditch across the ridge (horikiri)', note: 'The slopes on either side were hard to climb in armour, so the ditch closes the one easy way, along the ridge. The planks over it could be pulled in.', at: [16, -0.5, 29.6] },
    { label: 'Cut terrace (kuruwa)', note: 'The hilltop is scraped level in steps, and the earth is thrown over the edge to steepen the slope below; the word later means any enclosure of a castle.', at: [-24, 1.2, 21.9] },
    { label: 'Brush barrier (sakamogi)', note: 'Whole branches laid with their sharpened ends outward, the barbed wire of the period.', at: [-19, 2.6, 22.6] },
    { label: 'Plank shields (tatedate)', note: 'Boards as tall as a man, each propped on a leg, that archers stood behind; they were carried to wherever they were needed.', at: [-7, 3.6, 17.8] },
    { label: 'Lookout (yagura)', note: 'A platform on four posts with a railing of boards. The word yagura later came to mean the turrets of a stone castle.', at: [-9, 11.8, -15.0] },
  ],
  build(b) {
    const turf = mix(P.turf, P.grassDry, 0.35), bare = mix(P.earth, P.soil, 0.25), floor = mix(P.earth, P.grassDry, 0.4);
    const stake = mix(P.oak, P.oakSilver, 0.45), timber = mix(P.oak, P.sugiBoard, 0.5);
    scarp(b, lower, 0, LOW, 2.4, floor, turf, bare);
    scarp(b, upper, LOW - 0.05, HIGH, 2.2, tint(floor, 0.02), turf, bare);
    b.deck(58, 26, LOW, { at: [0, 0, 5] });
    b.deck(42, 28, HIGH, { at: [0, 0, -23] });

    // the ditch, and a gangway of planks on two trestles
    b.dig([[-41, 26], [-14, 29.5], [16, 28], [41, 24.5], [41, 32.5], [16, 36], [-14, 37.5], [-41, 34]], 2.4, { slope: 2.6, color: P.soil });
    timberBridge(b, GATE, 23.2, 37.4, 0.3, 2.2, -2.4, timber, { rail: false, trestles: [30.2, 34] });
    // a trodden ramp with log steps up through the edge of the terrace
    flight(b, 2.6, 0, LOW, 3.4, 6, mix(P.earth, P.oak, 0.35), [GATE, 0, 24.2]);

    flight(b, 2.8, LOW, HIGH, 3.4, 6, mix(P.earth, P.oak, 0.35), [2, 0, -2.4]);

    // the palisade of the lower terrace, open at the gate, and a shorter one round the top
    const south: Pt[] = [[-31.8, 17.6], [-12, 21.6], [GATE - 1.6, 20.9]];
    const east: Pt[] = [[GATE + 1.6, 20.9], [13, 20.6], [31.6, 15.8], [34.4, 2], [30, -7.6]];
    const west: Pt[] = [[-31, -7.6], [-35.2, 4], [-31.8, 17.6]];
    const ring: Pt[] = [[4.5, -6.8], [22, -10], [26.4, -24], [19, -36.6], [-4, -39.4], [-22, -34.8], [-26.4, -21], [-21, -9.6], [-0.6, -6.9]];
    palisade(b, south, LOW, 2.2, stake, 0.5);
    palisade(b, east, LOW, 2.2, stake, 0.5);
    palisade(b, west, LOW, 2.0, stake, 0.56);
    palisade(b, ring, HIGH, 1.9, stake, 0.6);
    for (const l of [south, east, west, ring]) lineCollider(b, l);

    // the gate: two posts and a crossbar, one leaf of wattle dragged aside
    b.sym((s) => b.box(0.3, 3.0, 0.3, timber, { at: [GATE + s * 1.6, LOW, 20.9] }));
    b.box(4.2, 0.26, 0.3, timber, { at: [GATE, LOW + 2.7, 20.9] });
    b.box(2.6, 1.9, 0.12, mix(stake, P.thatchOld, 0.4), { at: [GATE - 3.0, LOW, 19.9], rotY: 0.18 });

    // branches laid butt inward along the front, their points out over the slope
    const S = new Bag(), rnd = [0.1, 0.8, 0.4, 0.95, 0.25, 0.6, 0.05, 0.7, 0.35, 0.9, 0.5];
    const brush = (x0: number, z0: number, x1: number, z1: number) => {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.0);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, r = rnd[(i * 3) % 11], x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
        for (const k of [-1, 0, 1]) {
          const tip: [number, number, number] = [x + k * (0.8 + r * 0.5), LOW + 0.55 + rnd[(i + k + 11) % 11] * 0.7, z + 1.7 + r * 0.7];
          for (const q of [0.06, -0.06]) S.tri([x - 0.07, LOW + 0.1, z + q], [x + 0.07, LOW + 0.22, z - q], tip);
        }
      }
    };
    brush(-31, 18.4, -12.5, 22.1);
    brush(-11.5, 22.2, GATE - 2.6, 21.6);
    brush(GATE + 2.6, 21.5, 14, 21.0);
    brush(15, 20.7, 31, 16.6);
    S.add(b, mix(P.bark, P.oakSilver, 0.35));

    // plank shields in a loose row inside the front, each on its prop
    for (const [x, z, t] of [[-10, 17.2, 0.1], [-8.4, 17.3, 0], [-6.8, 17.2, -0.05], [-5.2, 17.0, 0.08], [11.5, 16.4, -0.1], [13.1, 16.1, -0.2], [14.7, 15.8, -0.15]]) {
      b.group({ at: [x, LOW, z], rotY: t }, () => {
        b.box(0.62, 1.55, 0.06, P.hinokiAged, { rot: [-0.16, 0, 0] });
        b.box(0.5, 0.24, 0.02, P.kuroShikkui, { at: [0, 1.0, -0.12], rot: [-0.16, 0, 0], jitter: false });
        b.beam([0, 0, -1.0], [0, 1.25, -0.2], 0.07, 0.07, timber);
      });
    }

    // the lookout: four posts, braces, a boarded platform and a little roof of boards
    b.group({ at: [-9, HIGH, -17] }, () => {
      const h = 7.2, r = 1.45;
      b.sym((s) => {
        for (const z of [-r, r]) b.beam([s * (r + 0.35), -0.3, z * 1.24], [s * r, h + 2.3, z], 0.26, 0.26, timber);
        b.beam([s * (r + 0.3), 0.6, -r * 1.2], [s * r, 4.0, r], 0.13, 0.13, timber);
        b.beam([s * r, 4.0, -r], [s * r, h - 0.2, r], 0.13, 0.13, timber);
        b.beam([-r * 1.2, 0.6, s * (r + 0.25)], [r, 4.0, s * r], 0.13, 0.13, timber);
        b.beam([r, 4.0, s * r], [-r, h - 0.2, s * r], 0.13, 0.13, timber);
      });
      b.box(4.0, 0.16, 4.0, timber, { at: [0, h, 0] });
      b.sym((s) => {
        b.box(3.9, 0.95, 0.08, P.sugiBoard, { at: [0, h + 0.16, s * 1.9] });
        b.box(0.08, 0.95, 3.9, P.sugiBoard, { at: [s * 1.9, h + 0.16, 0] });
      });
      b.gable(3.2, 3.0, 0.9, tint(P.kokera, -0.04), { at: [0, h + 2.3, 0], overhang: 0.6, thick: 0.08, wall: P.sugiBoard });
      // the ladder
      b.sym((s) => b.beam([1.0 + s * 0.24, 0, 4.0], [1.0 + s * 0.24, h + 0.9, 2.0], 0.09, 0.09, timber));
      for (let i = 1; i < 15; i++) b.box(0.55, 0.06, 0.07, timber, { at: [1.0, (i * h) / 15, 4.0 - (i * h * 2) / (15 * (h + 0.9))], jitter: false });
    });

    // the guard hut, thatched to a low eave, and an open shelter
    b.group({ at: [11, HIGH, -21], rotY: -0.12 }, () => {
      b.box(7.4, 1.9, 4.6, mix(P.tsuchikabe, P.sugiBoard, 0.4));
      b.thatchRoof(7.4, 4.6, 3.1, P.kayaThatchOld, { at: [0, 1.9, 0], thick: 0.45, overhang: 0.7, ridge: 'boards' });
      b.box(1.2, 1.65, 0.06, P.black, { at: [-1.4, 0, 2.31], jitter: false });
      b.box(1.0, 1.6, 0.07, P.sugiBoard, { at: [-0.2, 0, 2.36] });
    });
    b.collider(7.4, 4.6, { at: [11, 0, -21] });
    b.group({ at: [-19.5, LOW, 5], rotY: 0.35 }, () => {
      for (const x of [-2.4, 2.4]) for (const [z, h] of [[-1.4, 1.7], [1.4, 2.3]]) b.box(0.16, h, 0.16, timber, { at: [x, 0, z] });
      b.beam([0, 1.6, -2.0], [0, 2.55, 2.0], 5.6, 0.16, P.kayaThatchOld);
      b.loose(() => { b.box(3.4, 0.7, 1.0, P.thatch, { at: [-0.4, 0, -0.6] }); });
      b.loose(() => { b.box(1.1, 0.5, 0.8, P.sugiBoard, { at: [1.6, 0, 0.6] }); });
    });
    // the beacon on the highest corner: a crib of logs filled with brush, and a stack beside it
    b.group({ at: [15, HIGH, -31] }, () => {
      for (let i = 0; i < 4; i++) b.sym((s) => b.log(0.13, 2.3, timber, i % 2 ? { at: [s * 0.8, i * 0.26, 0], axis: 'z', segs: 5 } : { at: [0, i * 0.26, s * 0.8], segs: 5 }));
      b.cone(1.0, 1.9, mix(P.thatchOld, P.bark, 0.3), { at: [0, 0.7, 0], segs: 7 });
      b.loose(() => { for (let i = 0; i < 5; i++) b.log(0.14, 1.8, tint(timber, -0.03), { at: [2.8 + (i % 3) * 0.29 + (i > 2 ? 0.15 : 0), i > 2 ? 0.25 : 0, 0.6], axis: 'z', segs: 5 }); });
    });
    // water jars, a fire basket by the gate, and banners of plain cloth
    b.loose(() => { for (const [x, z, r] of [[6.4, -17.6, 0.36], [7.3, -17.2, 0.3], [5.7, -18.2, 0.32]]) b.lathe([[r * 0.6, 0], [r, r * 1.1], [r * 0.95, r * 1.7], [r * 0.6, r * 2.1]], mix(P.soil, P.black, 0.2), { at: [x, HIGH, z], segs: 7 }); });
    b.loose(() => {
      b.group({ at: [GATE + 3.2, LOW, 18.6] }, () => {
        for (const t of [0, 2.1, 4.2]) b.beam([Math.sin(t) * 0.55, 0, Math.cos(t) * 0.55], [-Math.sin(t) * 0.16, 1.3, -Math.cos(t) * 0.16], 0.07, 0.07, timber);
        b.cyl(0.2, 0.32, P.iron, { at: [0, 1.05, 0], rTop: 0.34, segs: 6 });
        b.cone(0.22, 0.42, P.windowLit, { at: [0, 1.32, 0], segs: 5, jitter: false });
        b.light([0, 0, 0], 4, 0xffa850);
      });
    });
    b.loose(() => {
      for (const [x, z, y] of [[GATE - 5.5, 18.4, LOW], [24.5, 11, LOW], [-3, -8.6, HIGH]]) {
        b.box(0.09, 5.0, 0.09, P.bamboo, { at: [x, y, z] });
        b.box(0.6, 2.9, 0.03, P.shikkuiAged, { at: [x + 0.36, y + 1.9, z], jitter: false });
        b.box(0.6, 0.35, 0.04, P.kuroShikkui, { at: [x + 0.36, y + 4.0, z], jitter: false });
      }
    });
    // stumps and a few pines left standing on the slope
    for (const [x, z] of [[-38.5, 14], [38, -12], [-34, -24], [34, -32]]) b.tree(6.5, { kind: 'pine', at: [x, 0, z] });
    for (const [x, z] of [[24, 8], [27, 5.5], [-27, 12], [20, -2.5]]) b.cyl(0.3, 0.4, P.bark, { at: [x, LOW, z], segs: 6 });
  },
};
