import { P, tent, tint, type BuildingDef } from '@ah/kit';
import { HUTS, Mass, YARD, founders, hut, lampPost, lorry, tree, waterCart } from './shared';

/** 1937: a tower and stockade, put up between a morning and an evening. Its axes are those of the kibbutz that follows. */
export const stockade: BuildingDef = {
  id: 'stockade',
  name: 'Tower and stockade',
  style: 'Jewish settlement of 1936 to 1939',
  date: '1937',
  summary:
    'A settlement built in a day. During the Arab revolt against British rule, Jewish settlers came out at dawn in lorries with ready-made walls, huts and a tower, to land bought beforehand, mostly by the Jewish National Fund, and by dark had a lit and fenced camp. ' +
    'By the usual count 57 places began in this way between December 1936 and October 1939, most of them communal villages. The method was worked out at Tel Amal in the Beisan valley, chiefly by Shlomo Gur with the architect Yohanan Ratner. ' +
    'The British authorities mostly let them stand. Many were put far from other Jewish villages, to hold a claim to a district. Where Arab tenants had farmed the land that was sold, they had to leave it. ' +
    'About forty people lived in the first yard, which was meant to last only until houses could be built.',
  materials: ['pine planks', 'gravel', 'barbed wire', 'canvas and corrugated sheet'],
  lookFor: [
    { label: 'Searchlight', note: 'A lamp run from a small generator swept the fields at night and could signal for help.', at: [0, 11.2, 0] },
    { label: 'Double wall', note: 'Two skins of planks, made up in panels in a workshop and filled on the spot with gravel or earth and stones: meant to stop a rifle bullet, yet light enough to bring on a lorry.', at: [10.5, 2.1, 17.5] },
    { label: 'Wire', note: 'A fence stood well out from the wall, so that nobody could come close enough to throw a bomb over it.', at: [-12, 1.2, 23] },
    { label: 'Four huts', note: 'Dining room, kitchen and stores, and beds for everyone. They too came in sections, ready to bolt together.', at: [-9.2, 3, 4.6] },
    { label: 'Tents', note: 'Not everybody had a bed in the huts the first winter.', at: [6.6, 2.2, 12] },
  ],
  modelledOn: 'Tel Amal (December 1936), now Nir David, and Hanita (March 1938), at both of which a tower and stockade has been rebuilt as a museum. The usual yard was 35 metres square, as here.',
  influences: ['kibbutz'],
  build(b) {
    founders(b);
    const S = YARD.side, M = new Mass(), dust = tint(P.wadiGravel, 0.02);

    // ---- the yard, the wall with its loopholed corner posts, the wire
    M.floor(-S / 2, -1.9, -S / 2, S / 2, 0.03, dust);
    M.floor(1.9, S / 2, -S / 2, S / 2, 0.03, dust);
    M.floor(-1.9, 1.9, -S / 2, 2.4, 0.03, dust);
    b.stockade(S, S, 2, { posts: 4, gate: YARD.gate, wire: 5.6, collide: true });
    hut(M, ...HUTS[2]);
    hut(M, ...HUTS[3], { wall: tint(P.stockadeTimber, 0.05) });
    for (const [x, z] of HUTS.slice(2)) b.collider(4.6, 9, { at: [x, 0, z] });

    // ---- tents at the front, one with its flap up
    tent(b, [6.4, 0.03, 13], 0, { kind: 'ridge', w: 3, d: 3.8, h: 2.1 });
    tent(b, [10.6, 0.03, 13.2], 0.05, { kind: 'ridge', w: 3, d: 3.8, h: 2.1 });
    for (const x of [6.4, 10.6]) b.collider(3, 3.8, { at: [x, 0, 13] });

    // ---- the day's work: planks, gravel, a generator, a kitchen fire under a lean-to
    M.loose(() => { for (let i = 0; i < 4; i++) M.box(-6.8 + (i % 2) * 0.1, -3.4, 0.03 + i * 0.16, 0.17 + i * 0.16, 12.2 + (i % 2) * 0.1, 13.6, tint(P.stockadeTimber, 0.03 - i * 0.02)); });
    M.turn([[1.7, 0], [0.9, 0.7], [0, 1.05]], 9, -10.4, 0.03, 13.6, P.gravel);
    M.box(-1.1, 1.1, 0.05, 1.05, -8.6, -7.2, tint(P.doorGreenLevant, -0.05));
    M.lean(-1.6, 1.6, -9, -6.8, 1.9, 2.2, P.tinSheet);
    for (const x of [-1.5, 1.5]) for (const z of [-8.9, -6.9]) M.rod([x, 0, z], [x, 2, z], 0.09, P.stockadeTimber);
    M.rod([1, 1.9, -7], [0.4, 7.6, -1], 0.04, P.iron);
    b.collider(2.4, 1.6, { at: [0, 0, -7.9] });
    // shower and wash stand at the back, a long table
    M.loose(() => {
      M.box(-2.6, 2.6, 0.72, 0.8, -14.4, -13.6, P.stockadeTimber, { under: true });
      for (const s of [-1, 1]) { M.box(-2.6, 2.6, 0.42, 0.48, -14 + s * 0.8 - 0.15, -14 + s * 0.8 + 0.15, P.stockadeTimber, { under: true }); M.box(s * 2 - 0.06, s * 2 + 0.06, 0, 0.72, -14.8, -13.2, P.stockadeTimber); }
    });
    waterCart(M, 5.2, -13.6, 0.5);
    lampPost(b, M, -6.4, 9.8, 4.2, 5);
    lampPost(b, M, 6.4, -3, 4.2, 5);

    // ---- outside: the lorries on the track, one still loaded, and a new tree or two
    M.floor(-1.9, 1.9, 24.8, 26.6, 0.05, P.wadiGravel);
    lorry(M, 5.4, 20.4, Math.PI / 2 + 0.06, P.khakiCanvas, 'planks');
    lorry(M, 0.1, 13.4, Math.PI, 0x55655a, 'none');
    b.collider(5.8, 2.2, { at: [5.4, 0, 20.4] });
    b.collider(2.2, 5.8, { at: [0.1, 0, 13.4] });
    M.put(b);
    for (const [x, z] of [[-6.6, 25.4], [6.6, 25.4]] as const) tree(b, x, z, 1.7, tint(P.leaf, 0.02), { seed: x > 0 ? 2 : 3 });
  },
};
