import { P, datePalm, donkey, tint, waterJars, type BuildingDef } from '@ah/kit';
import { clearance1860 } from '../../ends';
import { GREAT, Tri, Village, basilica, buriedHeight, enclosure, firstBirthHouse, greatTemple, mound, romanBirthHouse, stoneGate } from './shared';

export const buriedEnd = clearance1860;

export const buriedTemple: BuildingDef = {
  id: 'buried-temple',
  name: 'Village on the temple',
  style: 'Vernacular mud brick on a buried temple',
  date: 'c. 900 to 1860',
  summary:
    'The temple is still there, under the village. Houses of mud brick fall and are rebuilt on their own rubble, rubbish and ash are tipped where there is room, and in a few centuries the ground has climbed to the necks of the columns. ' +
    'Families live on the flat stone roof, which is dry, cool at night and safe from the flood. ' +
    'This is how Edfu, Esna, Luxor and Dendera looked until the 1800s, each in its own way: at Edfu the roof carried a crowd of houses and stables, at Luxor the village filled the courts, at Esna and Dendera people climbed down into a front hall choked with earth. ' +
    'For most of its life since it was built, a temple in Egypt has been a hill with people on it.',
  materials: ['sandstone', 'mud brick', 'palm logs', 'rubble, ash and refuse of a thousand years'],
  modelledOn:
    'The four temples named above, from the plates of the Description de l’Egypte (surveyed 1798 to 1801), the views David Roberts drew in 1838 and photographs of the 1850s. The village on the roof is that of Edfu; the front hall and its chapels are Dendera’s.',
  revisions: [
    {
      year: 1821,
      note: 'In 1821 Claude Lelorrain, sent from Paris by the collector Sebastien Louis Saulnier and with the leave of Muhammad Ali, cut the round zodiac out of the ceiling of a roof chapel at Dendera with saws and gunpowder. Louis XVIII bought it in 1822. It is now in the Louvre. A square hole was left in the ceiling, where a copy has since been put.',
    },
  ],
  lookFor: [
    { label: 'Capitals at eye level', note: 'The columns stand 9 m high, but only the tops show. Travellers of 1800 could touch capitals that had been carved to be seen from far below.', at: [2.15, 7.6, 13.2] },
    { label: 'Houses on the roof', note: 'Rooms, stables, ovens and yards on stone slabs nearly two thousand years old. Edfu’s were cleared away about 1860.', at: [-5.5, 11.2, -16] },
    { label: 'Pigeon tower', note: 'Pots built into mud walls for the birds to nest in. The droppings were the best manure for melons and vegetables.', at: [6.4, 12.4, -13.6] },
    { label: 'Diggers’ pit', note: 'The earth of old towns (sebakh) is full of nitrates. Villagers dug it to spread on fields and boil for saltpetre, and here the pit has reached a wall of the temple.', at: [-15.4, 3.0, -19] },
    { label: 'Worn brick ridge', note: 'The great wall of Nectanebo’s time, melted by wind and rare rain into a bank with a few standing lumps.', at: [-20, 6.2, 38.5] },
  ],
  build(b) {
    const V = new Village(b), a = Math.PI / 2, mud = P.mudPlasterNile, pale = P.mudBrickPale, lime = P.limewashNile, H = buriedHeight, R = GREAT.roof;
    enclosure(b, 'buried');
    firstBirthHouse(b, 'buried');
    romanBirthHouse(b, 'buried');
    greatTemple(b, 'buried', { pronaos: true, hole: b.since(1821) });
    stoneGate(b, 'buried', true);
    basilica(b, 'buried', false);
    // the surface, left out where it would be inside solid stone
    mound(b, H, 3, (x, z) => (Math.abs(x) < 7.6 && z < -1.6 && z > -31.6) || (x > 17.6 && x < 25.4 && z > 15.4 && z < 20.4));
    // ---- a hole the diggers have made into the corridor
    b.box(1.5, 2.1, 0.5, tint(P.nileMud, -0.2), { at: [-12.0, 1.1, -19], rotY: a, jitter: false });
    b.box(2.1, 0.3, 0.5, P.palmLog, { at: [-12.0, 3.2, -19], rotY: a });
    // ---- the village on the roof
    V.room(-6.0, R, -17.5, 5.6, 5, 2.6, 0, mud, { win: 1, sink: 0 }).room(-6.2, R, -11.6, 4.4, 4.6, 2.4, 0, pale, { win: 1, sink: 0 }).room(-1.2, R, -20.6, 3.6, 4.4, 2.5, 0, lime, { win: 0, sink: 0 });
    V.room(5.6, R, -20.6, 5, 4.6, 2.6, 0, pale, { win: 1, sink: 0 }).room(2.6, R, -31, 6.4, 3, 2.5, 0, mud, { win: 1, sink: 0 }).room(3.2, R + 0.7, -9.2, 3.2, 4, 2.3, -a, mud, { win: 0, sink: 0 });
    V.room(-6.4, R + 2.55, -18.4, 3.4, 3, 2.2, 0, lime, { win: 0, sink: 0 });
    V.wall(-3.2, -15.2, 3.0, -15.2, R, 1.3, pale, 0.3, 0).wall(3.0, -15.2, 3.0, -18.2, R, 1.3, pale, 0.3, 0).wall(-3.6, -13.2, -3.6, -9.6, R, 1.3, mud, 0.3, 0);
    V.oven(-1.8, R, -16.6, 0).oven(7.4, R, -10.6, -a).stack(1.4, R, -16.4).stack(-7.4, R, -8.4, 1.2).stack(7.4, R, -24, 1.2);
    V.pots(-7.2, R, -21.2, a, 4).pots(0.4, R + 0.7, -5, 0, 5);
    b.pigeonTower(1.15, 4.6, mud, { at: [6.4, R, -14.4], low: true });
    V.room(23.6, 7.2, 28.6, 4.6, 5, 2.4, -a, lime, { win: 1, sink: 0 });
    // on the roof of the front hall
    const F = GREAT.frontRoof;
    V.room(-7.2, F, 5, 5.4, 4.6, 2.5, 0, mud, { win: 1, sink: 0 }).room(7.6, F, 4.6, 4.6, 4, 2.4, 0, pale, { win: 1, sink: 0 }).room(-2.6, F, 3.6, 3.4, 3.4, 2.3, 0, lime, { win: 0, sink: 0 });
    V.wall(-4.6, 7.6, 5.2, 7.6, F, 1.1, pale, 0.3, 0).oven(2.6, F, 4.4, 0).stack(3.6, F, 6.4, 1.2).pots(9.6, F, 9.6, a, 4);
    // ---- the village on the mound: before the front hall, round the church walls and behind
    const at = (x: number, z: number, w: number, d: number, h: number, rot: number, c: number, win = 1, ruin = false) =>
      V.room(x, Math.min(H(x - w / 2, z - d / 2), H(x + w / 2, z - d / 2), H(x - w / 2, z + d / 2), H(x + w / 2, z + d / 2)) + 0.15, z, w, d, h, rot, c, { win, ruin, sink: 1.2 });
    at(-10.6, 17.4, 5.4, 4.6, 2.7, 0, mud); at(-16.6, 14.2, 5, 4.6, 5.0, 0, pale, 2); at(-19.5, 22.4, 5.2, 4.8, 2.6, a, lime); at(-13.6, 25.6, 4.6, 4.2, 2.5, a, mud); at(-22.8, 29.4, 5, 4.6, 2.6, 0, pale);
    at(9.2, 20.4, 4.6, 4.6, 2.6, 0, pale); at(17.4, 9.8, 5.4, 4.6, 2.7, 0, mud);
    at(18, -3.6, 5, 5, 2.6, -a, mud); at(23.4, -12, 5, 4.8, 4.8, -a, pale, 2); at(17.6, -22, 5.2, 5, 2.6, -a, mud); at(23, -30, 5, 5, 2.5, 0, pale, 1, true);
    at(-19, 2.4, 5, 5, 2.6, a, pale); at(-23.6, -4.6, 5.2, 5, 2.7, a, mud); at(-18.4, -31.6, 5.2, 5, 2.6, a, lime); at(-25, -26, 4.4, 5, 2.5, a, pale, 1, true);
    const G = (x: number, z: number) => H(x, z);
    V.wall(-8, 21, -16.4, 28.6, G(-12, 24), 1.4, pale).wall(7, 17.6, 14, 17.6, G(10, 17.6), 1.3, pale).wall(-21, 5.6, -21, -1.4, G(-21, 2), 1.3, mud).wall(20.6, -7, 20.6, -18.6, G(20.6, -13), 1.3, pale);
    V.oven(6.2, G(6.2, 17), 17, 0).oven(-7.4, G(-7.4, 22.6), 22.6, a).oven(15.4, G(15.4, -8), -8, -a).stack(-15.6, G(-15.6, 18), 18).stack(13.4, G(13.4, 20.4), 20.4).stack(21, G(21, -2), 0).stack(-14.8, G(-14.8, 3), 3, 1.4);
    V.put();
    b.pigeonTower(1.5, 5.4, lime, { at: [-24.4, G(-24.4, 10) - 0.5, 10], low: true });
    b.pigeonTower(1.35, 5.0, mud, { at: [25.4, G(25.4, 4) - 0.5, 4], low: true });
    // ---- the way up to the roof: a ramp of trodden rubble and a stair of old blocks, worn hollow
    const S = new Tri();
    for (let i = 0; i < 9; i++) { const y = 5.4 + i * 0.36, z = -1.4 - i * 0.62; S.box((u, v, w) => [14.6 - i * 0.28 + u, v, z + w], -1.0, 1.0, 3.6, y, -0.36, 0.36); }
    S.box((u, v, w) => [11.2 + u, v, -7.6 + w], -2.6, 2.6, 6.6, 8.3, -1, 1);
    b.solid(() => S.put(b, tint(P.silsilaSandstone, -0.05)));
    // ---- animals, trees, a stand of jars by the way in
    donkey(b, [-3.4, G(-3.4, 19.4), 19.4], 0.6, { panniers: true });
    waterJars(b, [4.6, G(4.6, 21.4) - 0.05, 21.4], -0.3, { n: 2, roof: true });
    datePalm(b, 8.5, [-6.6, G(-6.6, 28) - 0.3, 28.4], { seed: 5 });
    datePalm(b, 9.5, [16.2, G(16.2, 14) - 0.3, 14], { seed: 7 });
    // ---- night: two ovens and a lamp or so
    for (const [x, y, z] of [[6.2, G(6.2, 17.8), 17.9], [-1.8, R, -15.7], [2.6, F, 5.3]]) {
      b.loose(() => {
        b.box(0.3, 0.2, 0.08, P.reliefYellow, { at: [x, y + 0.14, z - 0.24], glow: true, jitter: false });
        b.light([x, y + 0.1, z], 2.4, 0xff9a50);
      });
    }
    // ---- walkers go up and over: the mound in steps of 4 m, and the roof
    for (let x = -34; x <= 34; x += 4) for (let z = -46; z <= 42; z += 4) {
      const y = H(x, z);
      if (y > 0.3) b.deck(4, 4, y, { at: [x, 0, z] });
    }
    b.deck(18, 33, R + 0.05, { at: [0, 0, -16.6] });
    b.deck(3, 6, 7.2, { at: [13.4, 0, -4.6] });
  },
};
