import { P, eucalyptus, mix, tint, vineRow, type Builder, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, furrows, lampPost, ox, tree, windpump } from './shared';

/** A four-wheeled farm wagon, its pole toward +Z. */
function wagon(M: Mass, x: number, z: number, rot: number): void {
  return M.loose(() => {
    M.at(x, 0, z, rot, () => {
      const w = P.cedarBeam;
      M.box(-0.8, 0.8, 0.85, 0.97, -1.6, 1.6, w, { under: true });
      for (const s of [-1, 1]) {
        M.face([[s * 0.8, 0.95, 1.6], [s * 0.8, 0.95, -1.6], [s * 1.15, 1.65, -1.6], [s * 1.15, 1.65, 1.6]], tint(P.shutterBlueLevant, 0.02));
        M.wheel(s * 0.95, 0.42, 1.05, 0.42, 0.09, w, 10);
        M.wheel(s * 0.95, 0.52, -1.05, 0.52, 0.09, w, 10);
      }
      M.rod([0, 0.7, 1.4], [0, 0.35, 4], 0.1, w);
      M.turn([[1.0, 0], [0.95, 0.5], [0, 0.95]], 7, 0, 1.0, -0.2, P.barleyField);
    });
  });
}

/** 1903 on: a farm of the German Templers in the plain, on a straight street. */
export const templerFarm: BuildingDef = {
  id: 'templer-farm',
  name: 'Templer farm',
  style: 'German colony farm, late Ottoman period',
  date: '1903',
  summary:
    'A farm in a planned village of the Temple Society, a Protestant movement from Württemberg in south-west Germany that broke with its church about 1860. Its members, called Templers, came to the Holy Land from 1868 to live as an example of a Christian people; they have nothing to do with the crusading Knights Templar. ' +
    'Wilhelma, founded in the plain east of Jaffa in 1902, was a planned farming village. Between the world wars it sold dairy goods and wine together with Sarona, the Templer colony beside Jaffa. ' +
    'Some of the Templers joined the Nazi party in the 1930s. When war came in 1939 the British made the German farming colonies into internment camps; in 1941 more than six hundred people, Templers and other Germans, were shipped to Australia, others were exchanged with Germany, and the last of those held at Wilhelma were moved out in April 1948.',
  materials: ['stone from the hills', 'lime plaster', 'red tiles shipped from Marseille', 'timber'],
  lookFor: [
    { label: 'Panel over the door', note: 'Templer houses often carried a verse from the Bible over the entrance, sometimes with the year of building. It is left blank here.', at: [-9.3, 4.1, 9.1] },
    { label: 'High attic', note: 'A steep roof in the south German way, with a floor under it for grain, fruit and a cool draught of air. Many of the tiles were shipped from Marseille.', at: [-9.3, 7.6, 7.6] },
    { label: 'Cowshed and dairy', note: 'Cows were kept in stalls and fed cut fodder, unlike the grazing herds of the villages about.', at: [10.4, 3, -6.6] },
    { label: 'Windpump', note: 'An iron wheel on a lattice tower lifted water from a bored well to a tank. Oil engines soon did the heavier pumping.', at: [2.4, 9.4, -9.6] },
    { label: 'Eucalyptus and cypress', note: 'Eucalyptus from Australia was planted by the settlers of the 1880s and after to dry wet ground and give quick timber; cypresses marked the street.', at: [17.6, 7.9, 13] },
  ],
  modelledOn: 'Houses of Wilhelma, now the village of Bnei Atarot, some of which stand and have been restored, and of Sarona, now a park in Tel Aviv. The plot and the arrangement of the yard are simplified.',
  influences: ['templers', 'marseilles-tiles'],
  revisions: [
    { year: 1950, note: 'By 1950 the empty farm houses have passed to Jewish settlers, who run the place as a cooperative village with small holdings. At Wilhelma they came in 1948, the first of them from Atarot, a village north of Jerusalem destroyed in the war. This one has new hen houses and a kitchen garden, and a second family in the attic.' },
  ],
  build(b: Builder) {
    const wall = b.pick([P.limePlasterLevant, tint(P.limePlasterLevant, 0.02), P.melekeLimestone]), quoin = P.mizziLimestone, tile = b.pick([P.marseillesTile, tint(P.marseillesTile, -0.03)]), green = P.doorGreenLevant;
    const later = b.since(1950), paving = tint(P.gravel, 0.04), M = new Mass();

    // ---- the street along the front, and its trees
    M.floor(-21.6, 21.6, 14.2, 18.4, 0.03, tint(P.rendzinaSoil, 0.05));
    for (const z of [13.9, 18.6]) M.box(-21.6, 21.6, 0, 0.12, z - 0.12, z + 0.12, tint(quoin, -0.03));
    for (const x of [-20.4, -15.2, 3.4, 9]) b.tree(6.2, { at: [x, 0, 12.7], kind: 'cypress' });
    eucalyptus(b, 9.5, [17.6, 0, 11.6]);
    eucalyptus(b, 8.6, [-19.6, 0, -9.4]);

    // ---- the house: 11 by 12 m, one storey on a cellar, a high attic
    const hx = -9.3, z0 = -3, z1 = 9, X = 5.5, f = 0.9, h = 4.7;
    M.at(hx, 0, 0, 0, () => {
      M.box(-X - 0.1, X + 0.1, 0, f, z0 - 0.1, z1 + 0.1, quoin);
      M.box(-X, X, f, h, z0, z1, wall);
      M.box(-X - 0.09, X + 0.09, h - 0.28, h - 0.05, z0 - 0.09, z1 + 0.09, quoin);
      // corner stones, long and short
      for (const sx of [-1, 1]) for (const [zz, sz] of [[z0, -1], [z1, 1]] as const) for (let i = 0; i < 7; i++) {
        const l = i % 2 ? 0.36 : 0.62, y = f + i * 0.51, front = sz > 0 ? ('+z' as const) : ('-z' as const), side = sx > 0 ? ('+x' as const) : ('-x' as const);
        M.pane(front, zz, sx * (X - l / 2), y + 0.03, l, 0.45, i % 2 ? quoin : tint(quoin, -0.03), 0.03);
        M.pane(side, sx * X, zz - (sz * (0.98 - l)) / 2, y + 0.03, 0.98 - l, 0.45, i % 2 ? quoin : tint(quoin, -0.03), 0.03);
      }
      M.roof(-X, X, z0, z1, h, 4.6, tile, { ridge: 'z', ov: 0.6, verge: 0.5, wall });
      const o = { frame: quoin, shut: green, bar: true };
      for (const x of [-3.5, 3.5]) M.win('+z', z1, x, 1.9, 1, 1.7, o);
      for (const x of [-3.4, 0, 3.4]) M.win('-z', z0, x, 1.9, 1, 1.6, o);
      for (const z of [-0.6, 3, 6.6]) for (const s of [-1, 1] as const) { M.win(s > 0 ? '+x' : '-x', s * X, z, 1.9, 1, 1.7, o); M.pane(s > 0 ? '+x' : '-x', s * (X + 0.1), z, 0.25, 0.7, 0.4, P.windowDark, 0.03); }
      for (const [side, z] of [['+z', z1], ['-z', z0]] as const) { for (const x of [-1.35, 1.35]) M.win(side, z, x, 5.3, 0.85, 1.4, o); M.win(side, z, 0, 7.4, 0.6, 0.7, { frame: quoin }); }
      // the door, its steps, and the blank panel for a verse
      M.pane('+z', z1, 0, f, 1.75, 2.75, quoin, 0.05);
      M.pane('+z', z1, 0, f, 1.25, 2.1, green, 0.08);
      M.pane('+z', z1, 0, f + 2.15, 1.25, 0.4, P.windowLit, 0.08);
      M.pane('+z', z1, 0, 3.78, 2.3, 0.55, P.marble, 0.06);
      for (let i = 0; i < 5; i++) M.box(-1.1, 1.1, 0, f - i * 0.18, z1 + 0.1 + i * 0.32, z1 + 0.42 + i * 0.32, tint(quoin, 0.02));
      M.box(-1.1, 1.1, 0, f, z1, z1 + 0.5, tint(quoin, 0.02));
      for (const [x, z] of [[-2, 1], [2.2, 5]] as const) { M.box(x - 0.35, x + 0.35, 6.4, 10, z - 0.3, z + 0.3, quoin); M.box(x - 0.45, x + 0.45, 10, 10.15, z - 0.4, z + 0.4, tint(quoin, -0.05)); }
    });
    b.light([hx, 0, z1 + 1.6], 3.2, 0xffb468);
    b.collider(11.2, 12.2, { at: [hx, 0, 3] });
    b.collider(2.2, 1.9, { at: [hx, 0, 10] });

    // ---- the yard: barn across the back, cowshed and dairy down the right
    M.floor(-3.4, 14.8, -12.6, 9.2, 0.04, paving);
    M.floor(-2.6, 2, 9.2, 14, 0.035, paving);
    M.at(-9.4, 0, -13.4, 0, () => {
      // the barn, a hayloft over a cart floor
      const L = 6.4, D = 3.4, e = 5;
      M.box(-L, L, 0, 3, -D, D, quoin);
      M.box(-L, L, 3, e, -D, D, P.cedarBeam);
      for (let i = 1; i < 16; i++) for (const [side, z] of [['+z', D], ['-z', -D]] as const) M.pane(side, z, -L + i * 0.8, 3, 0.05, 2, tint(P.cedarBeam, -0.08), 0.015);
      M.roof(-L, L, -D, D, e, 2.9, tile, { ov: 0.6, verge: 0.5, wall: P.cedarBeam });
      M.pane('+z', D, 0, 0, 3.2, 2.9, SHADE, 0.03);
      for (const s of [-1, 1]) M.at(s * 1.65, 0, D + 0.05, s * -0.35, () => M.box(s > 0 ? 0 : -1.6, s > 0 ? 1.6 : 0, 0.05, 2.85, 0, 0.09, green));
      M.pane('+z', D, 0, 3.3, 1.5, 1.6, SHADE, 0.03);
      M.loose(() => { M.turn([[0.6, 0], [0.55, 0.5], [0, 0.8]], 7, 0, 3.35, D - 0.1, P.barleyField); });
      M.rod([0, 5.35, D - 0.2], [0, 5.35, D + 1.3], 0.14, P.cedarBeam);
      M.rod([0, 5.3, D + 1.15], [0, 3.2, D + 1.15], 0.04, P.iron);
      for (const x of [-4.2, 4.2]) M.win('+z', D, x, 1.3, 0.8, 0.8, { frame: tint(quoin, 0.04), pane: SHADE });
      for (const x of [-4.2, 0, 4.2]) M.win('-z', -D, x, 1.5, 0.8, 0.7, { frame: tint(quoin, 0.04), pane: SHADE });
    });
    b.collider(12.8, 6.8, { at: [-9.4, 0, -13.4] });
    M.at(10.4, 0, -6.4, -Math.PI / 2, () => {
      // the cowshed, its long side to the yard
      const L = 6.4, D = 3, e = 3.1;
      M.box(-L, L, 0, e, -D, D, wall);
      M.box(-L - 0.05, L + 0.05, 0, 0.7, -D - 0.05, D + 0.05, quoin);
      M.roof(-L, L, -D, D, e, 2, tile, { ov: 0.5, verge: 0.35, wall });
      for (const x of [-3.6, 3.6]) { M.pane('+z', D, x, 0, 1.7, 2.2, quoin, 0.07); M.pane('+z', D, x, 0, 1.4, 2.05, x < 0 ? SHADE : green, 0.09); }
      for (const x of [-5.4, -1.6, 0, 1.6, 5.4]) M.win('+z', D, x, 1.6, 0.9, 0.6, { frame: quoin, pane: SHADE });
      for (const x of [-5, -2.5, 0, 2.5, 5]) M.win('-z', -D, x, 1.6, 0.9, 0.6, { frame: quoin, pane: SHADE });
      for (const x of [-2.2, 2.2]) M.box(x - 0.3, x + 0.3, e + 1.5, e + 2.6, -0.3, 0.3, tint(P.cedarBeam, 0.03));
    });
    b.collider(6.1, 12.9, { at: [10.4, 0, -6.4] });
    // the dairy: small, white and cool, in the shade of a wide roof
    M.at(11, 0, 5, -Math.PI / 2, () => {
      M.box(-2.8, 2.8, 0, 3, -2.4, 2.4, P.whiteCityPlaster);
      M.roof(-2.8, 2.8, -2.4, 2.4, 3, 1.5, tile, { ov: 0.8, hip: 2.1 });
      M.win('+z', 2.4, 1.2, 1.2, 0.9, 1.1, { frame: quoin, shut: green, bar: true });
      M.pane('+z', 2.4, -1, 0, 1, 2.1, green, 0.05);
      M.win('+x', 2.8, 0, 1.2, 0.9, 1.1, { frame: quoin, shut: green, bar: true });
      M.box(-0.2, 2, 0, 0.55, 2.4, 3.1, quoin);
      M.loose(() => { for (const x of [0.2, 0.75, 1.3]) M.turn([[0.18, 0], [0.18, 0.4], [0.1, 0.52], [0.13, 0.62], [0, 0.63]], 7, x, 0.55, 2.76, P.steel); });
    });
    b.collider(5, 5.8, { at: [11, 0, 5] });

    // ---- the windpump, its tank and trough
    windpump(M, 2.4, -9.8, 8.6);
    M.box(4.4, 6.3, 0, 1.2, -11.8, -9.4, quoin);
    M.floor(4.6, 6.1, -11.6, -9.6, 1.22, P.water);
    M.box(4.4, 5.1, 0, 0.55, -9.2, -5.6, quoin);
    M.floor(4.53, 4.97, -9.05, -5.75, 0.57, P.water);
    b.collider(2.4, 2.4, { at: [2.4, 0, -9.8] });
    b.collider(1.9, 6.2, { at: [5.35, 0, -8.7] });
    ox(M, 2.8, -4.6, 1.1, P.whiteCityPlaster, { patch: 0x35302c, y: 0.04 });
    ox(M, 0.2, -6.6, 2.4, P.whiteCityPlaster, { patch: 0x35302c, y: 0.04, graze: true });
    wagon(M, 4, 4.4, -0.35);

    // ---- a front garden, vines and a kitchen plot
    for (const [x0, x1] of [[-21, -10.6], [-8, -3]] as const) { M.box(x0, x1, 0, 0.45, 13.1, 13.4, quoin); for (let x = x0; x <= x1 - 0.4; x += 0.85) M.box(x, x + 0.45, 0.45, 1.1, 13.2, 13.28, green); }
    M.floor(-10.5, -8.1, 10.8, 14, 0.04, paving);
    tree(b, -17.8, 5, 3.6, P.leaf, { seed: 3, wide: 1.1 });
    tree(b, -18, 0.2, 3.4, tint(P.leaf, 0.03), { seed: 5, dots: P.brickRed });
    b.lasting(() => { for (const [x, z] of [[-13.4, 11], [-5.6, 11]] as const) b.blob(0.7, tint(P.leaf, 0.02), { at: [x, 0.5, z], detail: 0 }); });
    if (!later) for (const [i, x] of [16.4, 18.4, 20.4].entries()) vineRow(b, 21, [x, 0, -7], Math.PI / 2, { trellis: true, spacing: 2.6, seed: b.seed + i });
    M.put(b);

    if (later) {
      const L = new Mass();
      // hen houses of blocks and wire, the first new sheds of a holding
      for (const z of [-13.6, -6]) {
        L.box(16.2, 20.8, 0, 0.9, z - 3, z + 3, P.silicateBrick);
        L.box(16.25, 20.75, 0.9, 2, z - 2.95, z + 2.95, tint(P.steel, -0.12));
        for (const x of [16.3, 18.5, 20.7]) for (const zz of [-2.95, 2.95]) L.box(x - 0.08, x + 0.08, 0.9, 2, z + zz - 0.08, z + zz + 0.08, P.whiteCityPlaster);
        L.roof(16.2, 20.8, z - 3, z + 3, 2, 0.9, P.asbestosSheet, { ridge: 'z', ov: 0.4 });
        b.collider(4.6, 6, { at: [18.5, 0, z] });
      }
      L.floor(15.6, 21.2, -0.8, 7.6, 0.03, mix(P.hamraSoil, P.rendzinaSoil, 0.4));
      L.lasting(() => { furrows(L, 15.8, 21, -0.6, 7.4, 0.95, 0.35, P.leaf, 'x', 0.04); });
      // washing, a hut for tools, electric light
      L.loose(() => {
        for (const x of [-2.4, 1.8]) L.rod([x, 0, 7.6], [x, 2, 7.6], 0.09, P.stockadeTimber);
        L.rod([-2.4, 1.95, 7.6], [1.8, 1.95, 7.6], 0.03, P.steel);
        for (let i = 0; i < 5; i++) { L.pane('+z', 7.6, -1.9 + i * 0.75, 1.05, 0.55, 0.88, [P.whiteCityPlaster, 0x7f97ab, P.whiteCityPlaster, 0xb98a72, 0xd9cba6][i], 0.01); L.pane('-z', 7.6, -1.9 + i * 0.75, 1.05, 0.55, 0.88, [P.whiteCityPlaster, 0x7f97ab, P.whiteCityPlaster, 0xb98a72, 0xd9cba6][i], 0.01); }
      });
      lampPost(b, L, 6.6, 9.6, 4.4);
      L.put(b);
    }
  },
};
