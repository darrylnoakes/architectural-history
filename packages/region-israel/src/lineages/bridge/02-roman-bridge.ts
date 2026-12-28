import { P, donkey, milestone, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, archedBody, band, boulders, cutwater, decks, paving, reeds, steps, tamariskBush, strip, through, wadi } from './shared';

const W = 5.8; // over the parapets; 5 m between them
const E = 20.5;
const f = through([[-E, 0], [-7.5, 1.5], [-5, 1.72], [0, 1.8], [5, 1.72], [7.5, 1.5], [E, 0]]);
const ZP = 7.6; // the parapet's ends

export const romanBridge: BuildingDef = {
  id: 'roman-bridge',
  name: 'Roman road bridge',
  style: 'Roman military engineering',
  date: 'about AD 130',
  summary:
    'Rome builds roads in this country so that legions can move in any weather, and a road that stops for a flood is no use to them. ' +
    'Two round arches of cut stone stand on one pier in the bed, and the paved way over them is nearly level. ' +
    'The oldest dated milestone of the province is of AD 69, from the north near Afula, and many more were set up about 129 and 130, when the emperor Hadrian visited. ' +
    'Whether there was a Roman bridge at Lydda, called Diospolis from about 200, is not certain: the Mamluk bridge there is believed by some to stand on Roman foundations, but no Roman masonry has been proved.',
  materials: ['squared limestone blocks', 'lime mortar and rubble fill', 'limestone paving slabs'],
  modelledOn: 'Generic: the common small bridge of a Roman road. That one stood at this crossing is a conjecture',
  lookFor: [
    { label: 'Round arch', note: 'A half circle of wedge-shaped stones. Once the last is in place they hold each other up, and the timber frame below can be taken away.', at: [3.1, 1.2, 3.2] },
    { label: 'Cutwater', note: 'The pier has a pointed nose on the upstream side only. It parts the flood and turns aside whole trees brought down from the hills.', at: [4.5, 0.1, 0] },
    { label: 'Paved way', note: 'Large slabs laid close. The way is about 5 m wide, enough for two carts to pass.', at: [0, 1.95, 3.0] },
    { label: 'Milestone', note: 'A column with the distance and the emperor’s names, here only a band of strokes. Distances were counted in Roman miles of about 1.5 km.', at: [4.1, 1.95, 17.5] },
  ],
  influences: ['roman-city'],
  revisions: [{ year: 700, note: 'The parapets have gone, taken for building stone, and a hole in the roadway is patched with timber. The bridge still carries laden animals; carts have become rare in this country. The state of the bridge is imagined.' }],
  build(b) {
    b.noCollide();
    const old = b.since(700);
    const st = P.mizziLimestone;
    wadi(b, { X: 9, toe: 5.3, trickle: (x) => 2.9 + Math.sin(x * 0.5) * 0.5 });
    decks(b, W - 0.6, f, -E, E, 26);
    archedBody(b, {
      w: W, z0: -E, z1: E, road: f, top: f, arches: [-3.2, 3.2].map((z) => ({ z, a: 2.5, ys: -1.35, rise: 2.5 })),
      ring: 0.46, course: 0.42, stone: 1.05, color: st, blocks: [st, tint(st, 0.035), mix(st, P.fieldStone, 0.4)], voussoir: P.melekeLimestone, seed: 2,
    });
    cutwater(b, W / 2, 0, 0.7, 1.6, 0.35, 1.05, 0.42, tint(st, 0.02));
    // the pier's footing, a step wider
    b.box(W + 0.5, 0.35 - 1.2 - FOOT, 1.9, tint(st, -0.05), { at: [0.1, FOOT, 0], jitter: false });
    paving(b, W - 0.9, -E, E, f, 0.95, [tint(st, 0.02), tint(st, 0.05), mix(st, P.fieldStone, 0.5)], tint(st, -0.16), 0.025);
    b.sym((k) => band(b, k * (W / 2 - 0.23), 0.5, -E, E, (z) => f(z) - 0.1, (z) => f(z) + 0.1, tint(st, -0.02), 16));

    // milestone, with its band of strokes
    milestone(b, [4.1, 0, 17.5], { h: 1.95, color: P.melekeLimestone });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) b.box(0.05, 0.09, 0.02, tint(P.mizziLimestone, -0.3), { at: [3.95 + i * 0.085, 1.55 - r * 0.17, 17.74], jitter: false });
    boulders(b, [[6.3, -3.4, 0.55], [7.2, 0.4, 0.42], [-5.6, -2.2, 0.4], [-6.8, 1.4, 0.55], [5.4, 4.9, 0.4], [-7.2, -4.5, 0.5], [4.2, -5.0, 0.42], [-4.4, -4.2, 0.35], [7.4, 4.7, 0.3]], 5.3);
    reeds(b, 6.4, 4.4);
    reeds(b, -6.1, 4.3);
    reeds(b, -7.2, -1.2, 5);
    tamariskBush(b, -6.7, 7.6, 3.0);
    tamariskBush(b, 7.1, -7.4, 2.5);
    donkey(b, [-0.9, f(-1.2) + 0.03, -1.2], 0, { panniers: P.terracotta });
    donkey(b, [-0.7, f(-4.4) + 0.03, -4.4], 0, { panniers: P.terracotta });

    // last, what changes: low parapets of single slabs, or the stumps of them and a patch of beams
    if (!old) {
      const n = 9;
      b.sym((k) => {
        for (let i = 0; i < n; i++) {
          const [z0, z1] = [-ZP + (i * 2 * ZP) / n + 0.02, -ZP + ((i + 1) * 2 * ZP) / n - 0.02];
          band(b, k * (W / 2 - 0.2), 0.36, z0, z1, f, (z) => f(z) + 0.72, tint(st, i % 2 ? 0.03 : -0.01), 1);
        }
        for (const s of [-1, 1]) {
          b.box(0.56, 1.15, 0.56, P.melekeLimestone, { at: [k * (W / 2 - 0.2), f(ZP) - 0.1, s * (ZP + 0.25)], jitter: false });
          b.box(0.7, 0.13, 0.7, P.melekeLimestone, { at: [k * (W / 2 - 0.2), f(ZP) + 1.05, s * (ZP + 0.25)], jitter: false });
        }
      });
    } else {
      for (const [k, z, h] of [[1, -6.3, 0.5], [1, 5.0, 0.3], [-1, 1.4, 0.42], [-1, 7.1, 0.6]]) band(b, k * (W / 2 - 0.2), 0.36, z - 0.7, z + 0.6, f, (q) => f(q) + h, tint(st, -0.02), 1);
      strip(b, 0.35, 2.3, steps(2, 2.3, 4.2), (z) => f(z) + 0.05, tint(st, -0.42));
      for (let i = 0; i < 7; i++) b.box(2.5, 0.09, 0.26, tint(P.cedarBeam, (i % 3) * 0.03 - 0.02), { at: [1.3 + (i % 2) * 0.12, f(2.4) + 0.05, 2.35 + i * 0.31], rotY: ((i % 3) - 1) * 0.04, jitter: false });
    }
  },
};
