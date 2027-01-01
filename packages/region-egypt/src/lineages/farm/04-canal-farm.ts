import { P, buffalo, donkey, handPump, mix, tint, type BuildingDef } from '@ah/kit';
import { bench, door, fire, flats, jar, logEnds, maybe, oneOf, oven, patches, slits, stalks, trait } from '../home/shared';
import { E, Q, SHADE, Soup, birds, canal, canePile, crop, land, mound, oxWheel, plan, sacks } from './shared';

/** 1905 to about 1960: water all the year round, cane, and the factory's rails. */
export const canalFarm: BuildingDef = {
  id: 'canal-farm',
  name: 'Farm on the perennial canal',
  style: 'Upper Egyptian vernacular under irrigation works',
  date: 'c. 1905',
  summary:
    'The house is of mud still, long and low, with a whitened door and a bench in the shade. What has changed is the water. A canal filled by pumps runs past all the year, above the level of the fields, and the land behind its banks is no longer flooded. ' +
    'It can bear two or three crops in a year, and sugar cane, which stands in the ground for twelve months. The cane is cut from winter into spring and goes by light railway to a factory such as the one at Nag Hammadi, finished in 1897. ' +
    'Most of this province was still flooded in the old way until 1964. Where the canals came, so did the snail that carries bilharzia: surveys of the 1930s in Upper Egypt found about one person in twenty infected in flooded districts, and more than half where the water stood all year.',
  materials: ['mud brick and limewash', 'palm logs', 'earth banks', 'fired brick at the outlet', 'steel rail and iron gears'],
  lookFor: [
    { label: 'Canal', note: 'Straight, embanked, and higher than the fields, so that the water runs out by itself.', at: [-13, 0.9, 12.6] },
    { label: 'Brick outlet', note: 'A wooden shutter between two brick piers. When a farm might open it was fixed by a rota.', at: [-9.6, 1.5, 11.2] },
    { label: 'Saqiya with iron gears', note: 'Cast wheels and a sheet-iron drum in place of wood and pots, turned by the same ox.', at: [12, 2.6, 4.7] },
    { label: 'Cane railway', note: 'Narrow track laid between the cane, for wagons pushed by hand to the main line.', at: [6.2, 1.9, -2.2] },
    { label: 'Whitened doorway', note: 'Limewash round the door and nowhere else: lime cost money.', at: [-4.6, 2.9, 0.2] },
  ],
  modelledOn: 'Generic, from photographs of about 1900 to 1930 and from the railway and factory at Nag Hammadi.',
  influences: ['irrigation-india'],
  revisions: [
    { year: 1935, note: 'By about 1935 an iron hand pump stands in the yard. Its water comes from under the ground and is safer to drink than the canal, where people also washed, bathed and watered the animals.' },
  ],
  build(b) {
    const m = plan(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.4), P.mudBrickPale]);
    land(m, mix(P.floodSilt, P.earth, 0.72));
    m.flat([[-16.6, 5.4, -7.2, 3.6], [-6.4, -2.4, 3.6, 10.6], [5.4, 7.0, -E, 10.6], [-E, E, 14.7, E]], 0.05, mix(P.earth, P.desertSand, 0.3));

    mound(b, m, -14.6, 2.4, -6.3, 2.2, 0.4, mix(P.earth, P.desertSand, 0.4), () => {
      // ---- the long house
      const split = b.variant === 0 ? -1.8 : -2.4 + trait(b, 'split') * 1.6;
      const h = 3.1;
      const house = m.block(-14.2, split, -5.9, -0.8, h, mud, { key: 'house' });
      const byre = m.block(split, 2.1, -5.9, -1.2, 2.6, tint(mud, -0.025), { key: 'byre' });
      m.solid(-14.2, 2.1, -5.9, -0.8);
      m.face(house, '+z', (u) => {
        const paint = oneOf(b, 'paint', [P.limewashNile, P.limewashNile, tint(P.hajjBlue, 0.12)]);
        flats(b, [[u(-4.6), 0, 2.7, 2.45]], paint, 0.02);
        door(b, u(-4.6), 0, 1.05, 1.95, { leaf: oneOf(b, 'leaf', [P.doorTurquoise, P.palmLog, P.oakDark]), jamb: tint(paint, -0.03), lintel: P.palmLog, jw: 0.2 });
        for (const x of [-12.2, -8.8]) { flats(b, [[u(x), 1.25, 0.95, 1.05]], paint, 0.02); slits(b, [[u(x), 1.32, 0.6, 0.8]], 3); }
        logEnds(b, Math.min(u(-13.6), u(split - 0.6)), Math.max(u(-13.6), u(split - 0.6)), h - 0.6, 1.15);
      });
      m.face(byre, '+z', (u) => door(b, u((split + 2.1) / 2), 0, 1.15, 1.75, { jamb: tint(mud, 0.04), lintel: P.palmLog, jw: 0.2 }));
      m.face(house, '-z', (u) => { slits(b, [[u(-12), 1.9, 0.4, 0.34], [u(-7.6), 1.9, 0.4, 0.34], [u(-4.2), 1.9, 0.4, 0.34]], 1); patches(b, [[u(-9.6), 0.4, 2.6, 1.1], [u(-13), 0.5, 1.5, 0.9]], tint(mud, -0.06)); });
      m.face(house, '-x', (u) => patches(b, [[u(-3.4), 0.4, 2.4, 1.1]], tint(mud, -0.06)));
      m.face(byre, '+x', (u) => slits(b, [[u(-3.6), 1.6, 0.4, 0.34]], 1));
      bench(b, ...m.lim(-13.6, -6.8), -0.75, -0.1, 0.45, tint(mud, 0.04));
      // a shade of mats over the bench
      const S = new Soup();
      const [a, c] = m.lim(-13.8, -6.8);
      S.quad([a, 2.42, -0.8], [c, 2.42, -0.8], [c, 2.2, 1.5], [a, 2.2, 1.5]).quad([a, 2.36, -0.8], [c, 2.36, -0.8], [c, 2.14, 1.5], [a, 2.14, 1.5]).quad([a, 2.2, 1.5], [c, 2.2, 1.5], [c, 1.98, 1.52], [a, 1.98, 1.52]);
      b.loose(() => S.add(b, P.reedMat));
      for (const x of [-13.6, -10.3, -7.0]) b.cyl(0.07, 2.16, P.palmLog, { at: m.p(x, 0, 1.4), segs: 5, ...Q });
      stalks(b, m.p(-11.6, house.roof, -3.4), 3.0, 6, tint(P.caneGreen, -0.06), 0.1);
      if (maybe(b, 'roof', 0.6)) sacks(b, m, -5.6, -4.2, house.roof, 2, 1, P.wheatStubble);
      jar(b, m.p(-2.6, 0, -0.3), 0.27, P.terracotta, 1.4);
      jar(b, m.p(-2.0, 0, -0.35), 0.25, P.mudBrickPale, 1.4);
      oven(b, m.p(-0.2, 0, 0.8), 0.55, m.r(0.4), tint(P.mudBrickEgypt, -0.05), true);
      // the paraffin lamp by the door
      b.loose(() => m.box(-3.15, -2.95, 2.0, 2.26, -0.8, -0.6, P.windowLit));
      b.loose(() => m.box(-3.2, -2.9, 2.26, 2.34, -0.86, -0.56, P.iron));
      b.light(m.p(-3.2, 0, 0.2), 3, 0xffb060);
      if (b.since(1935)) handPump(b, m.p(1.2, 0, -0.2), m.r(0.3), { color: P.castIron, apron: false });
    });

    // ---- the canal, its outlet and the footbridge
    canal(b, m, 'x', [-E, E], 12.6, 1.9, 0.55, mix(P.nileMud, P.earth, 0.55));
    const br = P.romanBrickEgypt;
    m.box(-10.35, -8.85, 0, 0.75, 10.45, 11.35, br);
    for (const e of [1, -1]) m.box(-9.6 + e * 0.6 - 0.17, -9.6 + e * 0.6 + 0.17, 0, 1.35, 10.5, 11.4, tint(br, 0.03));
    m.box(-10.05, -9.15, 0.35, 1.2, 11.36, 11.42, P.palmLog);
    m.box(-9.9, -9.3, 0.02, 0.45, 10.4, 10.44, SHADE);
    const W = new Soup();
    const [f0, f1] = m.lim(-5.2, -3.6);
    for (let i = 0; i < 9; i++) { const z = 10.75 + i * 0.41; W.box(f0, f1, 0.78, 0.86, z, z + 0.35); }
    for (const x of [f0 + 0.15, f1 - 0.35]) W.box(x, x + 0.2, 0.55, 0.78, 10.7, 14.5);
    W.box(f0 + 0.1, f1 - 0.1, 0, 0.42, 10.2, 10.7).box(f0 + 0.1, f1 - 0.1, 0, 0.42, 14.5, 15.0);
    for (const x of [f0 + 0.05, f1 - 0.13]) { for (const z of [10.8, 12.6, 14.3]) W.box(x, x + 0.08, 0.86, 1.7, z, z + 0.08); W.box(x, x + 0.08, 1.7, 1.78, 10.7, 14.5); }
    W.add(b, P.palmLog);
    b.deck(1.6, 3.8, 0.86, { at: m.p(-4.4, 0, 12.6) });

    // ---- the saqiya, set to lift canal water to a higher bed
    oxWheel(b, m.p(12, 0, 4.6), br, true);

    // ---- crops
    crop(b, m, [-16.5, -6.8, 4.0, 10.2], 'clover');
    const third = oneOf(b, 'third', ['maize', 'beans', 'wheat'] as const);
    crop(b, m, [-1.9, 5.0, 4.0, 10.2], third);
    crop(b, m, [-16.5, 5.0, -16.5, -7.5], 'cane');
    crop(b, m, [7.4, 16.5, -16.5, 0.2], 'cane');
    if (maybe(b, 'graze', 0.7)) buffalo(b, m.p(-10.8, 0.2, 6.6), m.r(2.3));
    else donkey(b, m.p(-9.6, 0.2, 6.6), m.r(-1.2), { panniers: P.caneGreen });
    if (b.variant && trait(b, 'ass') < 0.4) donkey(b, m.p(3.6, 0, 1.2), m.r(2.6), { panniers: P.caneGreen });
    birds(b, m, ([[-15.6, 0.6, 1], [-15.2, 1.6, 2.4], [-15.9, 2.4, 0.2]] as [number, number, number][]).slice(0, 1 + Math.floor(trait(b, 'geese') * 2.99)), 0.05, 0.55, 0xe2ddd0);

    // ---- the plough, lying by the house: a beam, a sole with an iron tip, a handle
    b.loose(() => {
      b.beam(m.p(3.0, 0.18, 2.9), m.p(-0.6, 0.35, 3.0), 0.11, 0.11, P.palmLog, Q);
      b.beam(m.p(3.5, 0.08, 2.9), m.p(2.4, 0.12, 2.9), 0.16, 0.12, P.oakDark, Q);
      b.beam(m.p(2.9, 0.15, 2.9), m.p(3.5, 1.05, 2.9), 0.08, 0.08, P.palmLog, Q);
    });

    // ---- the light railway, a wagon of cane and a pile waiting
    const X = 6.2, R = new Soup(), T = new Soup();
    for (const e of [1, -1]) R.box(m.s * X + e * 0.32 - 0.04, m.s * X + e * 0.32 + 0.04, 0.1, 0.19, -E, 10.4);
    R.add(b, P.steel);
    for (let i = 0; i < 19; i++) { const z = -16.2 + i * 1.45; T.quad([m.s * X - 0.62, 0.1, z + 0.13], [m.s * X + 0.62, 0.1, z + 0.13], [m.s * X + 0.62, 0.1, z - 0.13], [m.s * X - 0.62, 0.1, z - 0.13]); }
    T.add(b, P.oakDark);
    const wz = b.variant === 0 ? -2.2 : -8 + trait(b, 'wagon') * 12;
    const V = new Soup(), I = new Soup();
    V.box(-0.62, 0.62, 0.55, 0.68, -1.4, 1.4);
    for (const z of [-1.3, 1.24]) for (const e of [1, -1]) V.box(e * 0.56 - 0.04, e * 0.56 + 0.04, 0.68, 1.6, z, z + 0.08);
    for (const z of [-0.85, 0.85]) for (const e of [1, -1]) I.wheel(e * 0.34, 0.38, z, 0.2, 0.07, 6);
    b.loose(() => V.add(b, P.oakDark, m.p(X, 0, wz)));
    b.loose(() => I.add(b, P.castIron, m.p(X, 0, wz)));
    canePile(b, m.p(X, 0.68, wz), 0, 1.0, 2.9, 0.85);
    canePile(b, m.p(3.9, 0.05, -5.6), 0.2, 1.6, 2.6, 0.7);
    if (trait(b, 'cook') < 0.4) fire(b, m.p(3.9, 0.05, 2.4), 0.28);
  },
};
