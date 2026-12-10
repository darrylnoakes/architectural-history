import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { BANK, END, FOOT, hump, band, boat, reeds, soup, boxSoup, steps } from './shared';

export const redRailedBridge: BuildingDef = {
  id: 'red-railed-bridge',
  name: 'Red-railed timber bridge',
  style: 'Tang',
  date: 'c. 620',
  summary:
    'Once the Sui cut the Jiangnan stretch of the Grand Canal in 610, the town became a canal port, and its streets crossed the water on timber beam bridges standing on piers of stone. ' +
    'The deck rises in a slight hump so that boats can pass under the middle span, and the railings are lacquered red: Bai Juyi, prefect of Suzhou in 825 and 826, wrote of the city’s “three hundred and ninety red-railed bridges”. ' +
    'No Tang bridge stands in Jiangnan; the model follows the poem and the timber bridges of Tang painting, and like every timber bridge it was renewed as it rotted.',
  materials: ['rough-dressed stone piers', 'timber beams and planks', 'red lacquer', 'earth approaches'],
  modelledOn: 'Generic. The red railings are from Bai Juyi’s poem on the bridges of Suzhou (825 or 826)',
  lookFor: [
    { label: 'Red railings', note: 'Posts and rails lacquered red, with a lattice of crossed bars low down: the “red railings” of Bai Juyi’s Suzhou.', at: [1.95, 2.5, -4.6] },
    { label: 'Stone pier', note: 'Two piers of dressed stone, pointed up and down stream, carry the timber spans.', at: [2.6, -0.5, -3.4] },
    { label: 'Timber beams', note: 'Five beams lie side by side across each span, capped by a timber sill on each pier.', at: [-1.9, 1.15, 6.0] },
    { label: 'Humped deck', note: 'The plank deck rises gently to the middle so that a covered boat can pass under the central span.', at: [0, 1.8, 0] },
    { label: 'Covered boat', note: 'A boat with an awning of bamboo matting, the canal’s carriage and cart.', at: [-3.2, -0.5, -0.4] },
  ],
  influences: ['grand-canal'],
  build(b) {
    b.noCollide();
    const crown = 1.75;
    const f = hump(crown);
    const W = 3.6;
    b.deck(W - 0.4, 2 * END, crown, { yEnds: 0 });
    const red = P.lacquerRed;
    const timber = mix(P.tungOilWood, P.oakDark, 0.3);
    const stone = mix(P.wukangStone, P.jinshanGranite, 0.45);
    const earth = mix(P.earth, P.mud, 0.25);

    const piers = [-3.4, 3.4];
    const deckT = 0.12;
    const beamH = 0.4;
    const under = (z: number) => f(z) - deckT - beamH;
    // the stone piers, with cutwaters up and down stream
    for (const z of piers) {
      const top = under(z) - 0.25;
      const L = W + 0.6;
      const t = 0.5;
      b.group({ at: [0, FOOT, z], rot: [-Math.PI / 2, 0, 0] }, () => {
        b.extrude([[-L / 2 - 0.7, 0], [-L / 2, -t], [L / 2, -t], [L / 2 + 0.7, 0], [L / 2, t], [-L / 2, t]], top - FOOT, stone, { at: [0, 0, (top - FOOT) / 2] });
      });
      // a timber sill on the pier head
      b.box(W + 0.5, 0.25, 0.7, timber, { at: [0, top, z] });
    }
    // stone abutments at the canal edge, with timber sills
    const abut = BANK + 0.6;
    for (const s of [-1, 1]) {
      const z = s * abut;
      const top = under(z) - 0.25;
      b.box(W + 1.2, top - FOOT, 1.4, stone, { at: [0, FOOT, z] });
      b.box(W + 0.5, 0.25, 0.7, timber, { at: [0, top, z] });
      // timber piles holding the earth bank either side of the abutment
      const piles: number[] = [];
      for (const x of steps(12, -7.8, -W / 2 - 0.8).concat(steps(12, W / 2 + 0.8, 7.8))) boxSoup(piles, x - 0.09, x + 0.09, -1.9, 0.1, s * (BANK - 0.05) - 0.09, s * (BANK - 0.05) + 0.09);
      soup(b, piles, tint(P.bark, -0.06));
    }

    // five beams across each span
    const ends = [-abut, ...piers, abut];
    for (let i = 0; i < ends.length - 1; i++) {
      const za = ends[i] - 0.3;
      const zb = ends[i + 1] + 0.3;
      for (const x of [-1.45, -0.72, 0, 0.72, 1.45]) {
        b.beam([x, under(za) + beamH / 2, za], [x, under(zb) + beamH / 2, zb], 0.26, beamH, tint(timber, b.range(-0.04, 0.03)));
      }
    }
    // the plank deck and its plank joints, and a red fascia along each side
    const zD = abut + 0.7;
    band(b, 0, W, -zD, zD, (z) => f(z) - deckT, f, mix(P.oakSilver, P.tungOilWood, 0.45), 24);
    const joints: number[] = [];
    for (const z of steps(40, -zD + 0.2, zD - 0.2)) boxSoup(joints, -W / 2 + 0.02, W / 2 - 0.02, f(z) - 0.02, f(z) + 0.008, z - 0.02, z + 0.02);
    soup(b, joints, tint(P.oakDark, -0.05));
    b.sym((k) => band(b, k * (W / 2 + 0.04), 0.08, -zD, zD, (z) => f(z) - deckT - 0.22, (z) => f(z) + 0.02, red, 24));

    // the railings: posts with round caps, three rails, and a lattice of crossed bars low down
    const zR = abut + 0.5;
    const posts = steps(12, -zR, zR);
    b.sym((k) => {
      const x = k * (W / 2 - 0.08);
      for (const z of posts) {
        b.box(0.14, 1.15, 0.14, red, { at: [x, f(z), z] });
        b.cyl(0.09, 0.14, tint(red, -0.08), { at: [x, f(z) + 1.15, z], segs: 6 });
      }
      for (let i = 0; i < posts.length - 1; i++) {
        const za = posts[i];
        const zb = posts[i + 1];
        for (const [h, s] of [[1.0, 0.09], [0.55, 0.07], [0.14, 0.08]] as [number, number][]) {
          b.beam([x, f(za) + h, za], [x, f(zb) + h, zb], s, s, red);
        }
        b.beam([x, f(za) + 0.18, za + 0.1], [x, f(zb) + 0.52, zb - 0.1], 0.04, 0.05, tint(red, -0.06));
        b.beam([x, f(za) + 0.52, za + 0.1], [x, f(zb) + 0.18, zb - 0.1], 0.04, 0.05, tint(red, -0.06));
      }
    });

    // trodden earth approaches
    b.sym((s) => band(b, 0, W + 0.6, s > 0 ? zD - 0.2 : -END, s > 0 ? END : -zD + 0.2, () => -0.2, (z) => f(z) - 0.02, earth, 8));

    // a covered boat going under the middle span
    boat(b, 'covered', [-1.2, 0, -0.4]);
    // reeds and a willow on the banks
    for (const [x, z] of [[-6.2, 8.5], [5.4, 8.6], [-4.8, -8.6], [6.4, -8.5]] as [number, number][]) reeds(b, x, z, 5);
    b.tree(7, { kind: 'round', at: [5.0, 0, 13.6], color: mix(P.leaf, P.bamboo, 0.35) });
  },
};
