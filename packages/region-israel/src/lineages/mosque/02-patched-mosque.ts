import { P, donkey, tint, type BuildingDef } from '@ah/kit';
import { G, STONE, Sheet, col, firstStub, greatMosque, hangingLamp, heap, mats, slab, stack, stump } from './shared';

export const patchedMosque: BuildingDef = {
  id: 'patched-mosque',
  name: 'The mosque after the earthquake',
  style: 'Umayyad, repaired under the Fatimids',
  date: '1047',
  summary:
    'The same mosque some years after the earthquake of December 1033. The western walk has fallen, the west end of the hall has lost its roof, and four of its arches are walled up with rubble; the rest is patched, propped and in use. ' +
    'The Persian traveller Nasir-i Khusraw, who arrived on 1 March 1047, read an inscription over one of its porches: the earthquake threw down many buildings, but nobody was hurt. A letter written in the town in the month of the earthquake, found in the Cairo Geniza (the store of old papers of a synagogue), says otherwise: many died under the rubble, and eight days later people were still living in the streets and the open. ' +
    'Another earthquake followed in 1068. What the mosque was used for under the Crusaders, from 1099 to 1187, is not known.',
  materials: ['limestone walls of about 720', 'rubble in lime and mud mortar', 'timber props', 'fallen columns and stones, sorted for use again'],
  modelledOn:
    'The White Mosque at Ramla. Arab chroniclers say that it was damaged in 1033, by one account left a heap of ruins, but not which parts were mended: the damage and the repairs shown here are invented, on the evidence that the west side had to be built anew in 1190. The square stump inside the north wall is what is left of the first minaret, if there was one. Khusraw gives the mosque as 300 by 200 paces.',
  lookFor: [
    { label: 'Walled-up arches', note: 'Filling an arch with rubble is the quickest way to stop it from falling. The outline of the old round arch still shows.', at: [col(10.5), 3.2, G.HF + 0.6] },
    { label: 'Fallen portico', note: 'Bases and broken shafts mark the line of the western walk. Compare it with the eastern one, which still stands.', at: [G.SIDE, 1.9, 5] },
    { label: 'Props', note: 'Slanting timbers hold up the hall where its roof and cross-walls have gone.', at: [col(8.6), 2.6, G.HF + 2.1] },
    { label: 'Lower dome', note: 'The dome before the prayer niche is put back without its drum: less weight, and less to fall next time.', at: [0, 7.8, -25.2] },
    { label: 'Sorted stone', note: 'Good blocks and columns are picked out and stacked. Stone already cut is worth more than stone in the quarry.', at: [15.4, 1.4, -11.5] },
  ],
  build(b) {
    greatMosque(b, { hall: 'patched', west: 'broken', dome: 'low', washing: 'none', middle: true, paved: 'all', cistern: P.cisternPlaster });
    firstStub(b, true);
    // four arches of the front walled up, a little behind its face, one with a door left in it
    const c = P.fieldStone;
    for (const k of [9, 10, 11, 12]) {
      const x = (col(k) + col(k + 1)) / 2, S = new Sheet();
      const line: [number, number][] = [[-1.75, 0], [1.75, 0], [1.75, 3.4], [1.61, 4.07], [1.24, 4.64], [0.67, 5.01], [0, 5.15], [-0.67, 5.01], [-1.24, 4.64], [-1.61, 4.07], [-1.75, 3.4]];
      for (const z of [0.16, -0.16]) S.poly(...line.map(([u, y]): [number, number, number] => [x + u, y, G.HF + z]));
      S.put(b, tint(c, k % 2 ? 0.02 : -0.02));
      b.ashlar(3.3, 3.5, 0, c, { at: [x, 0.05, G.HF + 0.17], manner: 'rubble', stones: 26, seed: k });
      b.collider(3.5, 0.5, { at: [x, 0, G.HF] });
    }
    slab(b, col(10) - 0.25, col(10) + 0.25, G.Q + G.T, G.HF - 0.5, 0, G.ROOF, tint(c, 0.02), { solid: true });
    // timber props against the front
    for (const k of [8, 9, 10, 11, 12]) {
      b.beam([col(k), 0.1, G.HF + 3.1], [col(k), 4.4, G.HF + 0.4], 0.24, 0.24, P.cedarBeam);
      b.box(0.5, 0.12, 0.9, P.cedarBeam, { at: [col(k), 0.08, G.HF + 3.1] });
    }
    // fallen roof and walls: heaps on the west side, and stones sorted in stacks
    for (const [i, [x, z, r]] of ([[21.5, -26, 2], [25, -22.5, 1.7], [25.4, -9, 1.9], [25.3, 6, 2.2], [25.2, 14, 1.5], [24.8, 21, 1.9]] as const).entries()) heap(b, x, z, r, tint(c, 0.03), i + 1);
    for (const [x, z] of [[13, -11.5], [16.4, -11.5], [19.4, -8], [19.4, -4]] as const) stack(b, x, z, STONE, z === -11.5 ? 'x' : 'z');
    for (let i = 0; i < 4; i++) b.log(0.27, 3, i % 2 ? P.marble : P.greyGranite, { at: [18.6, 0.08 + (i === 3 ? 0.5 : 0), 10 + (i === 3 ? 0.35 : i * 0.7)], axis: 'x', segs: 7 });
    stump(b, col(10) + 0.4, G.X - G.T, G.MID - 0.3, G.MID + 0.3, 5.75, 6.0, c, 5, 2, false);
    mats(b, 1, 6);
    for (const k of [1.5, 3.5, 5.5]) hangingLamp(b, [col(k), 3.6, G.HF - 2.6]);
    donkey(b, [16.4, 0.08, -7.6], 0.6, { panniers: true });
  },
};
