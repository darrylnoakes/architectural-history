import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { BANK, END, FOOT, hump, band, boat, reeds, soup, boxSoup } from './shared';

export const pileBridge: BuildingDef = {
  id: 'pile-bridge',
  name: 'Pile bridge',
  style: 'Wu',
  date: 'c. 500 BC',
  summary:
    'In the kingdom of Wu the creeks and canals are the roads, and a footpath crosses this one on pairs of log piles driven into the soft bed, with log beams laid from pair to pair and a walkway of split logs packed with earth. ' +
    'There is no railing, and the walkway stands only just above the water, high enough for a dugout to slip under. ' +
    'No bridge of this age is known in Jiangnan: the model follows the pile-built timberwork, with its mortise-and-tenon joints, excavated from waterlogged sites of the lower Yangtze such as Hemudu (about 5000 BC). ' +
    'Piles rot at the waterline, so the bridge is renewed again and again.',
  materials: ['log piles', 'log beams', 'split logs', 'rammed earth', 'plant-fibre rope'],
  lookFor: [
    { label: 'Paired piles', note: 'Each support is a pair of logs driven into the canal bed with a log laid across their heads.', at: [1.1, -0.6, -1.8] },
    { label: 'Log beams', note: 'Three logs run from one pair of piles to the next and carry the walkway.', at: [-1.0, 0.25, 3.6] },
    { label: 'Split-log walkway', note: 'Half-logs laid across the beams, their gaps packed with earth; there is no railing.', at: [0, 0.85, -0.6] },
    { label: 'Dugout', note: 'A canoe hollowed from one log; one about 8,000 years old was dug up at Kuahuqiao, by the Qiantang River near Hangzhou.', at: [3.6, -0.8, 2.6] },
  ],
  influences: ['ganlan'],
  build(b) {
    b.noCollide();
    const crown = 0.7;
    const f = hump(crown);
    const W = 2.2;
    b.deck(W - 0.2, 2 * END, crown, { yEnds: 0 });
    const log = P.bark;
    const logL = tint(P.oak, 0.04);
    const earth = mix(P.earth, P.mud, 0.3);

    // pairs of piles with a cross log on their heads
    const bents = [-5.4, -1.8, 1.8, 5.4];
    const beamT = 0.3;
    const cap = (z: number) => f(z) - 0.12 - beamT - 0.26;
    for (const z of bents) {
      const y = cap(z);
      for (const x of [-0.95, 0.95]) {
        b.cyl(0.14, y + 0.1 - FOOT, tint(log, b.range(-0.06, 0.04)), { at: [x + b.range(-0.05, 0.05), FOOT, z + b.range(-0.04, 0.04)], segs: 6, rTop: 0.12 });
      }
      b.log(0.13, W + 0.5, logL, { at: [0, y, z], segs: 6 });
    }
    // sill logs bedded in each bank
    const sills = [-(BANK + 0.9), BANK + 0.9];
    for (const z of sills) b.log(0.15, W + 0.4, tint(log, -0.04), { at: [0, cap(z) - 0.05, z], segs: 6 });

    // three log beams per span, each from support to support
    const ends = [sills[0], ...bents, sills[1]];
    for (let i = 0; i < ends.length - 1; i++) {
      const za = ends[i] - 0.15;
      const zb = ends[i + 1] + 0.15;
      for (const x of [-0.7, 0, 0.7]) {
        b.beam([x, cap(za) + 0.26 + beamT / 2, za], [x, cap(zb) + 0.26 + beamT / 2, zb], 0.28, beamT, tint(logL, b.range(-0.05, 0.03)));
      }
    }

    // split logs laid across, the gaps packed with earth along the middle
    const halves: number[] = [];
    const zEnd = BANK + 1.4;
    const n = 46;
    for (let i = 0; i < n; i++) {
      const z = -zEnd + ((i + 0.5) * 2 * zEnd) / n;
      const y = f(z) - 0.12;
      const len = W + b.range(-0.15, 0.2);
      const dx = b.range(-0.08, 0.08);
      boxSoup(halves, -len / 2 + dx, len / 2 + dx, y, y + 0.12, z - 0.27, z + 0.27);
    }
    soup(b, halves, tint(P.oakSilver, -0.18));
    band(b, 0, 1.2, -zEnd, zEnd, (z) => f(z) - 0.02, (z) => f(z) + 0.02, earth, 16);

    // trodden earth ramps from the path onto the ends
    b.sym((s) => band(b, 0, W + 0.4, s > 0 ? BANK + 0.4 : -END, s > 0 ? END : -BANK - 0.4, () => -0.2, (z) => f(z) - 0.03, earth, 8));
    // a short stake fence holding the ramp at the water's edge
    for (const s of [-1, 1]) {
      for (const x of [-1.5, -1.25, 1.25, 1.5]) b.cyl(0.07, 0.9, log, { at: [x, -0.6, s * (BANK - 0.1)], segs: 5 });
    }

    // a dugout tied to a pile
    boat(b, 'dugout', [3.6, 0, 2.6]);
    b.beam([1.0, -0.4, 1.8], [1.6, -0.85, 2.55], 0.03, 0.03, P.reed);

    // the earth banks: reeds and a tree
    for (const [x, z] of [[-5.5, 8.4], [-3.4, 8.3], [4.2, 8.5], [6.6, 8.3], [-6.4, -8.4], [-2.8, -8.3], [3.0, -8.4], [5.8, -8.6]] as [number, number][]) reeds(b, x, z, 6);
    b.tree(7.5, { kind: 'round', at: [4.6, 0, -13.5], color: mix(P.leaf, P.leafDark, 0.3) });
    b.tree(2.4, { kind: 'bush', at: [-5.2, 0, 12.8] });
  },
};
