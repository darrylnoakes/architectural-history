import { P, cow, donkey, mix, shaduf, tint, type BuildingDef } from '@ah/kit';
import { bench, door, fire, flats, flight, jar, logEnds, maybe, oneOf, patches, slits, trait } from '../home/shared';
import { E, Q, SHADE, Soup, birds, bunds, crop, gate, heap, land, mound, plan, round, shedRoof, stook, water, yardWall, type Crop } from './shared';

/** c. 2400 BC to AD 150: the farmyard of an estate, with the grain behind a wall. */
export const estateFarm: BuildingDef = {
  id: 'estate-farm',
  name: 'Estate farm',
  style: 'Old to New Kingdom farm building',
  date: 'about 2400 BC',
  summary:
    'Most land belonged to the crown, the temples and officials, and the people who worked it owed a share of the grain. This is where the share was counted. ' +
    'Round silos of mud brick stand in a row on a platform inside a walled yard, and a scribe sits in the shade beside them to write down each sack. Cattle are fattened in a shed, and donkeys or oxen tread out the ears on a round floor of beaten earth. ' +
    'The yard is on a low mound, for every summer the river stands on the fields. The crop was sown once a year, in the mud it left. Little is known of farm buildings between about 1000 BC and the Romans; the type is shown until then.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs and mats', 'beaten earth'],
  lookFor: [
    { label: 'Silos', note: 'Domed towers of mud brick. Grain goes in by a hole at the top and comes out through a trap at the foot.', at: [-9.2, 5.2, -11.4] },
    { label: 'Stair to the filling holes', note: 'Carriers climb with their sacks and walk along the top of a thick wall behind the silos.', at: [1.2, 2.9, -13.6] },
    { label: 'Scribe’s shelter', note: 'A mud floor raised a step, a roof on two posts, and a view of every sack.', at: [3.3, 3.4, -9.4] },
    { label: 'Threshing floor', note: 'The sheaves are spread on beaten earth and trodden by animals, then tossed so that the wind takes the chaff.', at: [-4.2, 1.1, -2.6] },
    { label: 'Flax', note: 'Blue-flowered, pulled up by the roots for linen. Sheaves stand in the bed to dry.', at: [-10.6, 1.1, 12.6] },
  ],
  modelledOn:
    'Generic, from Old Kingdom tomb reliefs and from the wooden models of about 1980 BC found in 1920 in the tomb of Meketre at Thebes, among them a granary with scribes and a cattle stable. At Edfu at least seven round silos of about 1600 to 1550 BC have been dug, 5.5 to 6.5 m across: twice the size of these, for a town and not a farm.',
  revisions: [
    { year: -1300, note: 'By about 1300 BC there is a garden beside the yard, watered by hand all summer. The shaduf, a bucket on a pole with a weight of mud at the other end, appears in tomb paintings of the New Kingdom. It fills a pool, and vines are trained over a frame beside it.' },
  ],
  build(b) {
    const m = plan(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.45), P.mudBrickPale]);
    const wall = tint(mix(mud, P.mudBrickEgypt, 0.35), -0.01);
    const H = 0.7, G = -4.2;
    land(m);

    mound(b, m, -15.4, 6.2, -15.3, 6.0, H, mix(P.earth, P.desertSand, 0.4), () => {
      yardWall(b, m, [[G - 1.4, 5.6], [-15, 5.6], [-15, -14.9], [5.8, -14.9], [5.8, 5.6], [G + 1.4, 5.6]], 2.2, wall);
      gate(b, m, G, 5.6, 1.6, 2.35, tint(wall, 0.03), P.palmLog);

      // ---- the granary: a platform, the silos, and the walkway behind them with its stair
      const n = b.variant === 0 ? 4 : 3 + Math.floor(trait(b, 'silos') * 3);
      const r = n === 5 ? 1.2 : 1.45, x0 = -14.2, len = n * (r * 2 + 0.25) + 0.3, x1 = x0 + len;
      m.box(x0, x1, 0, 0.75, -13.4, -9.4, tint(wall, 0.02));
      m.box(x0, x1 + 1.0, 0, 3.1, -14.7, -13.35, tint(wall, -0.015));
      b.group({ at: m.p(x1 + 4.5, 0, -14.02), rotY: m.r(Math.PI / 2) }, () => flight(b, 1.3, 3.1, 3.5, 9, tint(wall, 0.02), [0, 0, 0]));
      b.loose(() => m.flat([[x0 + 0.2, x1 - 0.2, -10.0, -9.5]], 0.76, P.wheatStubble));
      for (let i = 0; i < n; i++) {
        const cx = x0 + 0.27 + (i + 0.5) * (r * 2 + 0.25), h = 3.75 + trait(b, `h${i}`) * 0.3;
        b.group({ at: m.p(cx, 0.75, -11.6) }, () => {
          b.lathe([[r, 0], [r * 0.97, h * 0.4], [r * 0.8, h * 0.7], [r * 0.45, h * 0.92], [0.02, h]], tint(mud, 0.02), { segs: 10 });
          // the trap at the foot, and the filling hole near the top toward the walkway
          flats(b, [[0, 0.12, 0.74, 0.8]], tint(wall, -0.08), r * 0.975);
          flats(b, [[0, 0.16, 0.5, 0.62]], P.palmLog, r * 0.99);
          const R = new Soup(), D = new Soup(), y = h * 0.86, z = -r * 0.42, c = (k: number, q: number, v: number): [number, number, number] => [Math.sin((k * Math.PI) / 3) * q, v, z + Math.cos((k * Math.PI) / 3) * q];
          for (let k = 0; k < 6; k++) { R.quad(c(k, 0.38, y - 0.1), c(k + 1, 0.38, y - 0.1), c(k + 1, 0.34, y + 0.14), c(k, 0.34, y + 0.14)); D.tri([0, y + 0.14, z], c(k, 0.34, y + 0.14), c(k + 1, 0.34, y + 0.14)); }
          R.add(b, tint(wall, 0.04));
          D.add(b, SHADE);
        });
      }
      m.solid(x0, x1 + 1, -14.9, -9.4);
      heap(b, m.p(x0 + len * 0.62, 0, -8.6), 0.9, 0.6, P.wheatRipe);
      for (const k of [0, 1]) jar(b, m.p(x0 + len * 0.62 + 1.4 + k * 0.5, 0, -8.7 + (k % 2) * 0.3), 0.24, P.mudBrickPale, 1.2);

      // ---- the scribe, between the silos and the store
      bench(b, ...m.lim(1.7, 5.2), -11.2, -8.4, 0.35, tint(mud, 0.03));
      m.box(1.6, 5.3, 2.45, 2.66, -11.3, -8.3, tint(wall, 0.03));
      m.box(1.7, 5.2, 0.35, 2.45, -11.2, -10.95, mud);
      for (const x of [2.0, 4.9]) {
        b.cyl(0.11, 1.85, P.reliefRed, { at: m.p(x, 0.35, -8.7), segs: 6, ...Q });
        b.cyl(0.13, 0.27, P.papyrusGreen, { at: m.p(x, 2.18, -8.7), segs: 6, rTop: 0.24, ...Q });
      }
      b.loose(() => m.flat([[2.5, 4.3, -10.6, -9.2]], 0.37, P.reedMat));
      b.loose(() => m.box(2.6, 3.1, 0.35, 0.65, -10.4, -10.1, P.palmLog));
      m.solid(1.7, 5.2, -11.2, -8.4);

      // ---- the bailiff's room and store
      const hut = m.block(1.7, 5.6, -6.4, -0.6, 2.9, mud, { key: 'hut' });
      m.face(hut, '-x', (u) => {
        door(b, u(-4.6), 0, 0.85, 1.75, { jamb: tint(mud, 0.05), lintel: P.palmLog, jw: 0.2 });
        slits(b, [[u(-2.2), 1.75, 0.5, 0.34]], 2);
        logEnds(b, Math.min(u(-6), u(-1)), Math.max(u(-6), u(-1)), 2.3, 1.0);
      });
      m.face(hut, '+z', (u) => patches(b, [[u(3.6), 0.5, 1.8, 1.0]], tint(mud, -0.05)));
      m.solid(1.7, 5.6, -6.4, -0.6);
      jar(b, m.p(1.2, 0, -5.8), 0.3, P.terracotta, 1.2);

      // ---- the cattle shed down the left side, and its beasts
      const [cz0, cz1] = [-6.6, 3.2];
      shedRoof(b, m, -14.8, -11.4, cz0, cz1, 2.35, [[-11.6, cz0 + 0.3], [-11.6, -1.7], [-11.6, cz1 - 0.3]], tint(wall, 0.02), '+x');
      m.box(-14.8, -11.4, 0, 2.35, cz0 - 0.1, cz0 + 0.2, wall);
      m.box(-14.6, -13.9, 0, 0.6, cz0 + 0.5, cz1 - 0.5, tint(mud, 0.03));
      b.loose(() => m.flat([[-14.5, -14.0, cz0 + 0.6, cz1 - 0.6]], 0.61, P.berseemGreen));
      const hides = [0xb48a66, 0xd9d2c4, 0x6e4a36];
      const herd = b.variant === 0 ? 2 : 1 + Math.floor(trait(b, 'herd') * 1.99);
      for (let i = 0; i < herd; i++) cow(b, m.p(-12.2, 0, cz0 + 2.3 + i * 2.9), m.r(-Math.PI / 2 + trait(b, `c${i}`) * 0.3), { color: hides[(i + Math.floor(trait(b, 'hide') * 3)) % 3], lying: i === 1 && trait(b, 'lie') < 0.5 });

      // ---- the threshing floor
      const [tx, tz] = [-4.2, -2.6];
      round(b, m, tx, 0.04, tz, 3.3, tint(P.desertSand, 0.02), 18);
      round(b, m, tx, 0.09, tz, 2.5, P.wheatStubble, 14);
      heap(b, m.p(tx, 0.1, tz), 0.95, 0.6, P.wheatRipe);
      if (maybe(b, 'tread', 0.5, false)) donkey(b, m.p(tx + 1.9, 0.1, tz + 0.2), m.r(Math.PI));
      else cow(b, m.p(tx + 1.7, 0.1, tz + 0.5), m.r(2.8), { color: hides[0] });
      for (let i = 0; i < 2; i++) stook(b, m.p(tx - 3.6, 0, tz + 1.2 + i * 1.1), P.wheatRipe, 1.1);

      // ---- geese in a low pen with a trough of water
      yardWall(b, m, [[2.2, 5.3], [2.2, 1.6], [5.6, 1.6]], 0.75, tint(wall, 0.02), 0.3);
      m.box(3.0, 4.4, 0, 0.16, 2.2, 3.0, tint(wall, -0.06));
      water(b, m, [3.1, 4.3, 2.3, 2.9], 0.17);
      const flock: [number, number, number][] = [[3.4, 3.8, 0.4], [4.4, 4.4, 2.2], [4.9, 3.3, -1], [2.9, 4.6, 1.4], [3.9, 4.9, 3.3]];
      birds(b, m, flock.slice(0, b.variant === 0 ? 5 : 3 + Math.floor(trait(b, 'geese') * 3)), 0, 0.6, 0xe2ddd0);
      fire(b, m.p(0.2, 0, 2.6), 0.32);
    });

    // ---- the fields: emmer and flax in front, barley or a garden to the right
    m.flat([[G - 1.1, G + 1.1, 7, E]], 0.05, mix(P.earth, P.desertSand, 0.3));
    const front = b.variant === 0 ? (['flax', 'emmer'] as Crop[]) : trait(b, 'crop') < 0.5 ? (['emmer', 'flax'] as Crop[]) : (['flax', 'barley'] as Crop[]);
    crop(b, m, [-16.5, G - 1.4, 8.1, 16.5], front[0]);
    crop(b, m, [G + 1.4, 16.5, 8.1, 16.5], front[1]);
    const fx = front[0] === 'flax' ? -10.6 : 5;
    for (let i = 0; i < 4; i++) stook(b, m.p(fx - 2.6 + i * 1.7, 0.05, 12.3 + (i % 2) * 0.7), mix(P.papyrusGreen, P.wheatStubble, 0.55), 1.15);
    bunds(b, m, [[8.2, 7.6, 16.6, 7.6], [8.2, 7.6, 8.2, -16.6]], 0.25, 0.7);
    crop(b, m, [8.8, 16.5, -4.4, 7.1], trait(b, 'side') < 0.5 ? 'barley' : 'emmer');
    if (!b.since(-1300)) crop(b, m, [8.8, 16.5, -16.5, -4.9], 'emmer');
    else {
      // the garden: a pool with a mud rim, the shaduf, a bed of greens and the arbour
      m.box(10.2, 14.0, 0, 0.4, -8.0, -5.4, tint(wall, 0.02));
      water(b, m, [10.5, 13.7, -7.7, -5.7], 0.41);
      shaduf(b, m.p(12.1, 0, -8.8), 0, { h: 2.1, drop: 0.7 });
      crop(b, m, [8.9, 11.6, -16.4, -9.8], 'greens');
      const S = new Soup(), L = new Soup();
      for (const x of [12.5, 16.0]) for (const z of [-16, -13.2, -10.4]) S.box(m.s * x - 0.07, m.s * x + 0.07, 0, 2.05, z - 0.07, z + 0.07);
      for (const x of [12.5, 16.0]) { const [a, c] = m.lim(x - 0.06, x + 0.06); S.box(a, c, 2.05, 2.17, -16.2, -10.2); }
      S.add(b, P.palmLog);
      const [a, c] = m.lim(12.2, 16.3);
      for (let i = 0; i < 5; i++) { const z = -16.2 + i * 1.24; L.box(a, c, 2.12 + (i % 2) * 0.05, 2.36 + (i % 2) * 0.12, z, z + 1.16); }
      b.lasting(() => L.add(b, P.leaf));
      const V = new Soup();
      for (let i = 0; i < 8; i++) { const [x, z] = [m.s * (12.9 + (i % 4) * 0.95), -15.6 + Math.floor(i / 4) * 2.5 + (i % 4) * 0.62]; V.tri([x - 0.12, 2.1, z], [x + 0.12, 2.1, z], [x, 1.7, z]).tri([x, 2.1, z - 0.12], [x, 2.1, z + 0.12], [x, 1.7, z]); }
      b.lasting(() => V.add(b, 0x5b3a5c));
    }
  },
};
