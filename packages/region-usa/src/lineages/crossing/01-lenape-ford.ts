import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { BANK, BED, WATER, side, prism, reeds } from './shared';

/** A dugout canoe burned and scraped out of one tulip-poplar trunk, lying along its local Z. */
export function dugout(b: Builder, at: [number, number, number], rotY: number, len = 5.6): void {
  return b.loose(() => {
    const w = 0.36;
    const L = len / 2;
    const plan = (k: number): [number, number][] => [
      [0.1 * k, -L * k],
      [w * 0.8 * k, -L * 0.82 * k],
      [w * k, -L * 0.45 * k],
      [w * k, L * 0.45 * k],
      [w * 0.8 * k, L * 0.82 * k],
      [0.1 * k, L * k],
      [-0.1 * k, L * k],
      [-w * 0.8 * k, L * 0.82 * k],
      [-w * k, L * 0.45 * k],
      [-w * k, -L * 0.45 * k],
      [-w * 0.8 * k, -L * 0.82 * k],
      [-0.1 * k, -L * k],
    ];
    b.group({ at, rotY }, () => {
      prism(b, plan(1), 0, 0.42, mix(P.oak, P.bark, 0.4));
      // the charred and scraped hollow
      prism(b, plan(0.8), 0.4, 0.03, tint(P.oakDark, -0.1));
      // a paddle lying in it
      b.beam([0.08, 0.46, -1.2], [-0.04, 0.48, 0.5], 0.06, 0.03, P.oak);
      b.box(0.14, 0.03, 0.45, P.oak, { at: [0.1, 0.45, -1.4] });
    });
  });
}

export const lenapeFord: BuildingDef = {
  id: 'lenape-ford',
  name: 'Ford',
  style: 'Lenape (Late Woodland)',
  date: 'c. 1000',
  summary:
    'A Lenape footpath comes down to the river where it runs wide and shallow over a bar of gravel, and in late summer people can wade across, stepping from stone to stone where the current is quickest. ' +
    'The path links hamlets, fishing places and hunting grounds up and down the valley; the crossing is why people keep coming back to this spot, and why a town will one day stand here. ' +
    'When the river is high they cross in dugout canoes, each made from a single trunk, often tulip poplar, hollowed by burning and scraping with stone tools. Nothing here is built to last, and nothing needs to be.',
  materials: ['river gravel and cobbles', 'stepping stones', 'tulip-poplar dugouts'],
  lookFor: [
    { label: 'Ford', note: 'A bar of gravel lies across the river bed, so the water over it is shallow enough to wade in a dry season.', at: [-1.2, -1.0, -6.5] },
    { label: 'Riffle', note: 'Where shallow water runs fast over the gravel its surface breaks into pale ripples: the sign of a ford, which a traveller looks for.', at: [3.2, -1.05, 2.5] },
    { label: 'Stepping stones', note: 'Flat boulders set in a line across the quickest part of the current keep feet and bundles dry.', at: [0.9, -0.85, 1.0] },
    { label: 'Dugout canoe', note: 'A boat burned and scraped out of a single trunk, drawn up on the bank for use when the river is too deep to wade.', at: [4.6, 0.5, 14.0] },
    { label: 'Footpath', note: 'The path is worn down into the bank by feet and floods. Paths like this one became colonial roads, and some are highways today.', at: [-1.2, 0.2, -15.5] },
  ],
  influences: ['lenape-paths'],
  build(b) {
    b.noCollide();
    const gravel = mix(P.gravel, P.sand, 0.25);
    const fx = -1.2; // the ford runs a little upstream of where the later road will cross

    // the path worn down into both banks, reaching the water by a ramp, and the gravel bar across the bed
    b.sym((s) => {
      const ramp: [number, number][] = [
        [s * (BANK + 3.2), 0.02],
        [s * BANK, -0.32],
        [s * (BANK - 2.6), BED + 0.95],
        [s * (BANK - 2.6), BED - 0.05],
        [s * BANK, BED - 0.05],
        [s * BANK, -0.6],
        [s * (BANK + 3.2), -0.6],
      ];
      side(b, s > 0 ? ramp : ramp.reverse(), 3.6, mix(gravel, P.mud, 0.35), fx);
      // the trodden earth path running on up the bank
      b.box(1.3, 0.04, 4.6, mix(P.earth, P.soil, 0.3), { at: [fx, 0, s * (BANK + 5.3)], jitter: false });
      for (const x of [-6.6, -4.4, 3.0, 6.4]) reeds(b, x, s * (BANK + 0.5), P.reed, 4);
    });
    // the bar: just under the water across most of the river, cresting in a dry shoal mid-stream
    side(b, [[-BANK + 2.6, BED - 0.05], [BANK - 2.6, BED - 0.05], [BANK - 2.6, BED + 0.95], [4.6, WATER - 0.06], [-4.6, WATER - 0.06], [-BANK + 2.6, BED + 0.95]], 6.0, gravel, fx + 0.4);
    // the crest of the bar breaks the surface at low water in two dry shoals
    side(b, [[-4.2, WATER - 0.2], [-0.6, WATER - 0.2], [-1.2, WATER + 0.06], [-3.6, WATER + 0.06]], 3.4, tint(gravel, 0.07), fx - 0.3);
    side(b, [[0.6, WATER - 0.2], [4.0, WATER - 0.2], [3.4, WATER + 0.05], [1.2, WATER + 0.05]], 2.6, tint(gravel, 0.04), fx + 0.1);
    // cobbles on the bar
    for (let i = 0; i < 10; i++) {
      b.blob(b.range(0.16, 0.3), b.pick([P.fieldstone, P.fieldstoneWarm, P.rubble]), { at: [fx + b.range(-2.4, 2.8), WATER - 0.05, b.range(-4.0, 4.0)], stretch: [1.2, 0.5, 1], detail: 0 });
    }

    // the riffle: broken pale water just downstream of the bar
    const foam = mix(P.water, P.white, 0.55);
    for (let i = 0; i < 9; i++) {
      const z = -6.5 + i * 1.6 + b.range(-0.3, 0.3);
      b.box(b.range(1.2, 2.4), 0.02, b.range(0.18, 0.32), foam, { at: [fx + 3.6 + b.range(-0.4, 0.6), WATER + 0.01, z], rotY: b.range(-0.25, 0.25) });
    }

    // stepping stones across the deeper channel near each bank
    const stones: number[] = [];
    for (let z = -9.6; z <= 9.7; z += 0.95) if (Math.abs(z) > 4.4) stones.push(z);
    for (const z of stones) {
      const r = b.range(0.32, 0.42);
      const x = fx + 1.9 + b.range(-0.18, 0.18);
      b.cyl(r, WATER + 0.22 - (BED + 0.6), b.pick([P.fieldstone, tint(P.fieldstone, -0.06), P.fieldstoneWarm]), { at: [x, BED + 0.6, z], rTop: r * 0.8, segs: 6 });
    }

    // a woman crossing on the stones with a basket, a man wading with a bundle
    b.figure({ at: [fx + 1.9, WATER + 0.22, -6.3], color: mix(P.barkSheet, P.rushMat, 0.4) });
    b.loose(() => {
      b.cyl(0.22, 0.25, P.rushMat, { at: [fx + 1.9, WATER + 1.9, -6.3], rTop: 0.27, segs: 7 });
    });
    b.figure({ at: [fx - 0.4, WATER - 0.4, 2.4], color: mix(P.oak, P.barkOld, 0.5) });
    b.loose(() => {
      b.box(0.5, 0.35, 0.4, P.barkOld, { at: [fx - 0.4, WATER + 1.3, 2.25] });
    });

    // dugouts drawn up on the south bank, one afloat downstream with a fisherman
    dugout(b, [4.6, 0.02, BANK + 2.0], Math.PI / 2 - 0.15);
    dugout(b, [5.4, 0.02, BANK + 3.3], Math.PI / 2 + 0.1, 5.0);
    dugout(b, [5.6, WATER - 0.22, -4.0], 0.3);
    b.figure({ at: [5.65, WATER + 0.15, -2.4], color: mix(P.barkSheet, P.oak, 0.3) });
    b.loose(() => {
      b.beam([5.2, WATER + 1.0, -2.2], [6.4, WATER - 0.1, -1.4], 0.05, 0.05, P.oak);
    });
    // a fishing net drying on two poles on the north bank
    b.loose(() => {
      b.sym((k) => b.cyl(0.05, 1.8, P.oakDark, { at: [-5.6 + k * 1.2, 0, -BANK - 2.6], segs: 5 }));
      b.box(2.3, 1.1, 0.03, mix(P.rushMat, P.earth, 0.3), { at: [-5.6, 0.6, -BANK - 2.6] });
    });

    // sycamores and river birches on the banks
    b.tree(7.5, { kind: 'round', at: [-5.2, 0, 16.4], color: mix(P.leaf, P.olive, 0.3) });
    b.tree(6.0, { kind: 'round', at: [5.4, 0, -16.2], color: mix(P.leaf, P.olive, 0.4) });
    b.tree(6.0, { kind: 'round', at: [2.6, 0, -17.6] });
    b.tree(5.0, { kind: 'poplar', at: [-6.4, 0, -14.8], color: mix(P.leaf, P.leafDark, 0.4) });
    b.tree(2.6, { kind: 'bush', at: [6.4, 0, 17.8] });
  },
};
