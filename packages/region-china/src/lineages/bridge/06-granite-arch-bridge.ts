import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { band, side, boat, canalWalls, stair, stairPts, stairLine, lineBand, stairDecks, nosings, bodyOutline, voussoirs, balustrade, strokes, vines, type Opening } from './shared';

export const graniteArchBridge: BuildingDef = {
  id: 'granite-arch-bridge',
  name: 'High granite arch bridge',
  style: 'Qing',
  date: 'c. 1750',
  summary:
    'The Qing rebuilt the crossing as a single high arch of pale granite (Jinshan stone, from the hills west of Suzhou), the stone of most Suzhou bridges of the eighteenth and nineteenth centuries. ' +
    'The semicircular arch is about ten metres across and its crown stands about seven metres above the water, so loaded boats with their awnings up pass beneath; long flights of steps climb to the top, which is a lookout over the canal. ' +
    'A couplet is cut into the upright stones either side of the arch and the bridge’s name on the crown, and creepers root in the joints. ' +
    'Single arches of this kind still stand in the water towns, among them those of Tongli and Zhouzhuang, and Wumen Bridge on the Grand Canal at Suzhou, rebuilt as a single arch in 1872.',
  materials: ['granite (Jinshan stone)', 'rubble and earth fill', 'squared stone canal walls'],
  modelledOn: 'The single-arch bridges of Tongli and Zhouzhuang, and Wumen Bridge, Suzhou (rebuilt 1872): generic, reduced',
  lookFor: [
    { label: 'Semicircular arch', note: 'A full half circle ten metres across, its crown about seven metres above the water.', at: [2.05, 5.8, 0] },
    { label: 'Couplet stones', note: 'Upright slabs either side of the arch carry a carved couplet, shown here as abstract strokes.', at: [2.05, 3.2, 6.1] },
    { label: 'Long flights of steps', note: 'Forty-odd steps each way: the bridge is for people on foot, sedan chairs and porters.', at: [0, 4.1, -8.0] },
    { label: 'Drum stone', note: 'A round-ended stone props the last post of the balustrade at the foot of the steps.', at: [1.9, 0.6, 17.6] },
    { label: 'Creepers', note: 'Plants rooted in the joints of the stone, a familiar sight on the old bridges.', at: [-2.05, 3.0, -6.6] },
  ],
  build(b) {
    b.noCollide();
    const stone = P.jinshanGranite;
    const light = tint(stone, 0.06);
    const dark = tint(stone, -0.1);
    const W = 4.0;
    const op: Opening = { z0: -5, z1: 5, spring: 0.8, rise: 5, kind: 'round' };
    const ring = 0.46;
    const H = op.spring + op.rise + ring + 0.3;
    const s = stair(H, 1.1);
    stairDecks(b, s, W - 0.6);
    canalWalls(b);

    side(b, bodyOutline({ top: stairPts(s), openings: [op] }), W, stone);
    nosings(b, s, W - 0.1, light);
    b.sym((k) => {
      const x = k * (W / 2 + 0.03);
      const f = k > 0 ? '+x' : '-x';
      voussoirs(b, op, { d: ring, width: 0.08, x, color: light, blocks: 19, key: tint(light, 0.06) });
      // the stone below the springing stained by the water
      for (const z of [-6.5, 6.5]) b.box(0.06, 2.1, 3.0, mix(stone, P.leafDark, 0.25), { at: [x, -1.6, z] });
      // couplet stones either side of the arch, and the name stone at the crown
      for (const z of [-6.05, 6.05]) {
        b.panel(0.62, 3.2, tint(stone, 0.09), { at: [x, 1.0, z], facing: f, depth: 0.04 });
        strokes(b, x + k * 0.045, k, z, 3.95, 6, tint(P.lacquerBlack, 0.15), 0.3);
      }
      b.panel(1.4, 0.5, tint(stone, 0.09), { at: [x, op.spring + op.rise + ring + 0.03, 0], facing: f, depth: 0.04 });
      for (const z of [-0.4, 0, 0.4]) strokes(b, x + k * 0.045, k, z, op.spring + op.rise + ring + 0.43, 1, tint(P.lacquerBlack, 0.15), 0.22);
      // a string course under the balustrade
      lineBand(b, s, x, 0.09, 17.6, -0.36, -0.22, light);
      // the ends of the tie stones that bind the spandrel walls through the bridge
      for (const z of [-7.6, 7.6, -9.6, 9.6]) b.panel(0.34, 0.34, dark, { at: [x, 1.5, z], facing: f, depth: 0.05 });
    });

    // balustrades of low solid panels between posts, with drum stones at the feet
    const zB = 17.3;
    b.sym((k) => balustrade(b, s, { x: k * (W / 2 - 0.12), zEnd: zB, n: 26, color: tint(stone, 0.02), postColor: light, drums: true, h: 0.55 }));

    // creepers in the joints, on both faces
    b.sym((k) => vines(b, k * (W / 2 + 0.12), k > 0 ? [[6.8, 3.2], [-7.4, 2.4]] : [[-6.6, 3.4], [5.8, 4.4], [7.6, 2.2]], mix(P.leafDark, P.leaf, 0.3)));

    // a covered boat under the arch, a sampan at the steps
    boat(b, 'covered', [-2.2, 0, 0.6]);
    boat(b, 'sampan', [-4.4, 0, 3.9], true);
    b.tree(7.5, { kind: 'round', at: [4.6, 0, -14.6], color: mix(P.leaf, P.leafDark, 0.25) });
    b.tree(5.5, { kind: 'round', at: [-4.8, 0, 13.8], color: mix(P.leaf, P.bamboo, 0.3) });
  },
};
