import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { BANK, FOOT, WATER, boat, horse, natural, person, reeds, side, type ZY } from './shared';

export const plankBridge: BuildingDef = {
  id: 'plank-bridge',
  name: 'Plank bridge and rope ferry',
  style: 'Late Heian and medieval',
  date: 'c. 1100 to 1600',
  summary:
    'When the state stopped keeping up its roads, bridges fell to whoever needed them: estates, temples collecting alms, villages. ' +
    'What they could afford was a walkway three planks wide on pairs of posts driven into the bed, without a rail, laid again after each flood. Horses, and anyone with a heavy load, went over beside it in a flat boat hauled along a rope. ' +
    'Picture scrolls of the twelfth to fourteenth centuries show bridges of this sort, and the model follows them. ' +
    'The great bridge at Seta was a partial exception: it mattered too much to every army that marched on Kyoto, and was broken and rebuilt again and again.',
  materials: ['driven log posts', 'split planks', 'straw and bast rope', 'boat planks'],
  modelledOn: 'Generic, after plank bridges in medieval picture scrolls',
  lookFor: [
    { label: 'Driven posts', note: 'Pairs of undressed logs driven into the gravel and joined by a cross-piece lashed on with rope.', at: [-1.95, 0.1, 2.7] },
    { label: 'Planks', note: 'Three planks to a span, lapped at each pair of posts, just wide enough for people to pass if both take care.', at: [-1.9, 0.9, -5.0] },
    { label: 'Ferry rope', note: 'A thick rope between two posts. The ferryman pulls the boat over hand by hand.', at: [4.2, 1.3, 5.4] },
    { label: 'Flat ferry boat', note: 'Broad, shallow and square at the stern, so that a horse can walk on.', at: [4.7, -0.2, -2.8] },
    { label: 'Old footings', note: 'Stubs of the state bridge still stand in the shallows, the last of a work nobody could repeat.', at: [0.9, -0.7, 3.5] },
  ],
  build(b) {
    b.noCollide();
    const timber = mix(P.sugiBoard, P.hinokiAged, 0.35);
    const log = mix(P.bark, P.sugiBoard, 0.45);
    const mud = mix(P.earth, P.soil, 0.2);
    const xb = -1.9;
    const Y = 0.62; // top of the planks

    // bents of two posts, not quite in line, and the planks from one to the next
    const zs = [-10.9, -8.1, -5.4, -2.7, 0, 2.7, 5.4, 8.1, 10.9];
    const xs = zs.map((_, i) => xb + [0, 0.1, -0.12, 0.08, 0.16, -0.06, 0.1, -0.08, 0][i]);
    const ys = zs.map((_, i) => (i === 0 || i === zs.length - 1 ? 0.2 : Y + [0, 0, 0.03, -0.02, 0.03, 0, -0.03, 0, 0][i]));
    zs.forEach((z, i) => {
      if (i === 0 || i === zs.length - 1) {
        b.log(0.12, 1.7, log, { at: [xs[i], -0.1, z], segs: 6 });
        return;
      }
      const foot = natural(z) - 0.4;
      const under = ys[i] - 0.1;
      b.sym((k) => {
        const lean = k * 0.1;
        b.beam([xs[i] + k * 0.72 + lean, foot, z], [xs[i] + k * 0.62, under + b.range(0.12, 0.3), z], 0.17, 0.17, tint(log, b.range(-0.05, 0.04)));
        // the lashing
        b.box(0.26, 0.16, 0.36, P.rushMat, { at: [xs[i] + k * 0.63, under - 0.18, z] });
      });
      b.log(0.09, 1.75, log, { at: [xs[i], under - 0.18, z], segs: 6 });
    });
    for (let i = 0; i < zs.length - 1; i++) {
      for (const [k, dx] of [[0, -0.34], [1, 0], [2, 0.34]]) {
        const lift = i % 2 ? 0.06 : 0;
        const c = tint(timber, b.range(-0.07, 0.06));
        b.beam([xs[i] + dx, ys[i] - 0.04 + lift, zs[i] - 0.25 - k * 0.06], [xs[i + 1] + dx, ys[i + 1] - 0.04 + lift, zs[i + 1] + 0.25 + k * 0.05], 0.31, 0.07, c);
      }
      b.deck(1.05, zs[i + 1] - zs[i] + 0.04, Math.min(Y, (ys[i] + ys[i + 1]) / 2 + 0.05), { at: [xb, 0, (zs[i] + zs[i + 1]) / 2] });
    }

    // the path to the planks, and the ferry landings of trodden gravel
    b.sym((s) => {
      b.box(1.4, 0.05, 8.6, mud, { at: [xb * 0.55, 0, s * 15.4], rotY: s * 0.12, jitter: false });
      b.box(1.8, 0.04, 6.4, mud, { at: [3.0, 0, s * 13.9], rotY: -s * 0.55, jitter: false });
      const ramp: ZY[] = [[s * 11.4, 0.03], [s * 9.3, 0.05], [s * 8.1, -0.08], [s * 6.0, WATER - 0.1], [s * 6.0, FOOT], [s * 9.4, FOOT], [s * 11.4, -0.5]];
      side(b, s > 0 ? ramp : ramp.reverse(), 3.2, mix(P.gravel, mud, 0.45), 4.7);
      // the posts of the rope, stayed with a stake
      b.cyl(0.14, 2.0, log, { at: [6.0, -0.3, s * 11.0], segs: 6 });
      b.beam([6.0, 1.35, s * 11.0], [6.0, 0, s * 12.6], 0.04, 0.04, P.rushMat);
      b.box(0.4, 0.12, 0.4, P.rushMat, { at: [6.0, 1.26, s * 11.0] });
    });
    // the rope sags to the hands of the ferryman
    const rope = (z: number) => 0.35 + 0.98 * Math.pow(Math.abs(z + 2.4) / 13, 1.4);
    const rz = [-11, -8, -5, -2.4, 1, 5, 8, 11];
    for (let i = 0; i < rz.length - 1; i++) b.beam([6.0, rope(rz[i]), rz[i]], [6.0, rope(rz[i + 1]), rz[i + 1]], 0.06, 0.06, P.rushMat);
    boat(b, [4.8, WATER, -2.6], 0, 6.4, 2.1, timber);
    horse(b, [4.6, WATER + 0.12, -3.2], 0, mix(P.bark, P.keyaki, 0.3), P.rushMat);
    person(b, [5.45, WATER + 0.12, -1.7], Math.PI / 2, P.norenIndigo, { hat: P.kayaThatch });
    person(b, [4.3, WATER + 0.12, -1.0], Math.PI, P.shikkuiAged);

    // the stubs of the state bridge in the shallows, and drift the last flood left on them
    for (const [x, z, h] of [[0.9, 3.4, 1.65], [2.3, 3.9, 1.45], [0.7, -3.5, 1.5], [2.4, -4.0, 1.7]]) b.cyl(0.19, h, tint(P.oakSilver, -0.15), { at: [x, FOOT, z], rTop: 0.15, segs: 6 });
    for (let i = 0; i < 7; i++) b.blob(b.range(0.25, 0.4), b.pick([P.fukiishi, P.ishigakiMoss]), { at: [0.6 + (i % 4) * 0.6, WATER - 0.05, (i < 4 ? 3.6 : -3.7) + b.range(-0.4, 0.4)], stretch: [1.3, 0.6, 1], detail: 0 });
    b.beam([1.6, WATER + 0.1, 2.9], [0.2, WATER + 0.25, 4.6], 0.12, 0.12, P.bark);

    // a pedlar on the planks, and the ferryman's shelter: four posts and a thatch
    person(b, [xb, Y + 0.03, 4.1], Math.PI, P.bengara, { hat: P.kayaThatch, pole: false });
    b.box(0.5, 0.7, 0.35, P.rushMat, { at: [xb, Y + 0.75, 4.42] });
    b.group({ at: [5.6, 0, 15.6], rotY: -Math.PI / 2 }, () => {
      b.sym((k) => { for (const z of [-0.95, 0.95]) b.cyl(0.08, 1.9, log, { at: [k * 1.25, 0, z], segs: 5 }); });
      b.box(2.4, 1.6, 0.06, mix(P.reed, P.sugiBoard, 0.4), { at: [0, 0.1, -0.95] });
      b.box(2.2, 0.35, 0.7, timber, { at: [0, 0, -0.5] });
      b.thatchRoof(2.5, 1.9, 1.1, mix(P.kayaThatchOld, P.kayaThatch, 0.4), { at: [0, 1.85, 0], thick: 0.28, form: 'kirizuma', ridge: 'none', overhang: 0.4 });
    });

    for (const [x, z] of [[-6.8, 8.8], [-4.6, 9.0], [1.4, 9.1], [-6.6, -8.9], [1.2, -9.0], [7.4, -8.8]]) reeds(b, x, z);
    b.tree(7.0, { at: [-5.8, 0, 14.0], color: mix(P.leaf, P.reed, 0.25) });
    b.tree(8.5, { at: [-5.4, 0, -15.8], color: mix(P.leaf, P.leafDark, 0.45) });
    b.tree(1.8, { kind: 'bush', at: [5.8, 0, -BANK - 6.4] });
  },
};
