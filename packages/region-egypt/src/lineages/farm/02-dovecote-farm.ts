import { P, buffalo, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { door, fire, flats, jar, ladder, lampNiche, logEnds, maybe, oneOf, oven, patches, slits, stalks, trait, type Rect } from '../home/shared';
import { E, Q, SHADE, bin, birds, bunds, canal, crop, gate, heap, land, mound, oxWheel, plan, round, shedRoof, yardWall } from './shared';

/** AD 150 to 1600: a tower house with a dovecote on top, a press, and a wheel for the water. */
export const dovecoteFarm: BuildingDef = {
  id: 'dovecote-farm',
  name: 'Farmstead with a tower and dovecote',
  style: 'Roman-period to medieval village building',
  date: 'about AD 150',
  summary:
    'The farm is now held by a family that pays rent and tax in grain and money. It has a tower house of two floors, called a pyrgos in Greek contracts, and on its roof a dovecote: a square room without a roof, its walls lined with pots laid on their sides. ' +
    'The birds are eaten, but the dung matters as much. It feeds the vines and the garden, and dovecotes in the papyri often stand beside one or the other. Owners paid a yearly tax on them. ' +
    'The other novelty is the saqiya, a geared wheel turned by an ox, which came in under the Ptolemies and can water a garden or a vineyard through the summer. The fields still wait for the flood.',
  materials: ['sun-dried mud brick', 'clay pots', 'palm logs', 'a stone roller and basin'],
  lookFor: [
    { label: 'Dovecote', note: 'Pots built into the walls, their mouths to the inside, each pot a nest. One ruined dovecote at Karanis had room for at least 1,000 by a rough count, and a land survey of 118 BC lists others with 1,000 pots.', at: [-11.4, 9.0, -9.05] },
    { label: 'Tower house', note: 'Thick leaning walls, small windows high up, and stores in the lowest rooms.', at: [-11.4, 4.2, -7.45] },
    { label: 'Press', note: 'A stone roller is walked round a stone basin to crush seeds for oil, and a beam squeezes the pulp. Grapes were trodden and then pressed the same way. Shown until about 900.', at: [2.6, 3.6, -9.4] },
    { label: 'Saqiya', note: 'The ox walks in a circle; a flat toothed wheel turns an upright one, and that turns the wheel with the pots.', at: [12.45, 2.7, 2.0] },
    { label: 'Vines', note: 'In rows on stakes, close to the pigeon dung.', at: [12.6, 1.6, -6.4] },
  ],
  modelledOn:
    'The dovecote follows those excavated at Karanis in the Fayum, where three brick towers about 4.5 m square were lined with nesting pots; their tops had fallen. No farm of this date has been published complete on the Qena bend, so the plan of the yard is generic.',
  revisions: [
    { year: 900, note: 'By about 900 the press is gone. Under its roof stand tall bins of mud and chaff shaped like jars, in which each household keeps its own grain. Bins of this kind were still made in Upper Egypt in the twentieth century.' },
    { year: 1300, note: 'By about 1300 a water buffalo is in the yard, an animal the Egypt of the pharaohs did not know, and a patch of sugar cane has taken the place of some of the vines. Cane is mentioned near Qus from Ayyubid times (1171 to 1250).' },
  ],
  build(b) {
    const m = plan(b);
    const mud = oneOf(b, 'mud', [mix(P.mudPlasterNile, P.mudBrickEgypt, 0.35), P.mudPlasterNile, P.mudBrickPale]);
    const wall = tint(mix(mud, P.mudBrickEgypt, 0.4), -0.01);
    const G = -4.2;
    land(m);

    mound(b, m, -15.4, 6.2, -15.3, 6.0, 0.7, mix(P.earth, P.desertSand, 0.35), () => {
      yardWall(b, m, [[G - 1.4, 5.6], [-15, 5.6], [-15, -14.2]], 1.9, wall);
      yardWall(b, m, [[-7.6, -14.4], [5.8, -14.4], [5.8, 5.6], [G + 1.4, 5.6]], 1.9, wall);
      gate(b, m, G, 5.6, 1.6, 2.3, tint(wall, 0.03), P.palmLog);

      // ---- the tower, and the dovecote on its roof
      const th = b.variant === 0 ? 6.4 : 5.9 + trait(b, 'th') * 0.9;
      const tower = m.block(-14.9, -7.9, -14.6, -7.6, th, mud, { key: 'tower', lean: 0.045, parapet: 0.7 });
      m.solid(-14.9, -7.9, -14.6, -7.6);
      m.face(tower, '+z', (u) => {
        door(b, u(-9.9), 0, 0.95, 1.85, { leaf: P.palmLog, jamb: tint(mud, 0.06), lintel: P.palmLog, jw: 0.2 });
        slits(b, [[u(-13), 2.0, 0.42, 0.42], [u(-13), 4.4, 0.5, 0.55], [u(-9.9), 4.4, 0.5, 0.55]], 2);
        patches(b, [[u(-12.4), 0.3, 1.9, 1.1]], tint(mud, -0.05));
        logEnds(b, Math.min(u(-14.2), u(-8.6)), Math.max(u(-14.2), u(-8.6)), 2.95, 1.4);
        lampNiche(b, u(-8.7), 1.3);
      });
      m.face(tower, '-x', (u) => { slits(b, [[u(-12.6), 4.4, 0.45, 0.5], [u(-9.6), 4.4, 0.45, 0.5]], 2); patches(b, [[u(-11), 0.6, 2.2, 1.2]], tint(mud, -0.05)); });
      m.face(tower, '+x', (u) => slits(b, [[u(-11.4), 4.4, 0.45, 0.5]], 2));
      m.face(tower, '-z', (u) => { slits(b, [[u(-13), 4.4, 0.45, 0.5], [u(-9.8), 4.4, 0.45, 0.5]], 2); patches(b, [[u(-10.4), 0.4, 2.4, 1.1]], P.mudBrickEgypt); });

      const [dx, dz, dh, hw] = [-11.4, -11.1, 2.9 + (b.variant ? trait(b, 'dh') * 0.5 : 0.2), 1.9];
      const lift = tower.roof;
      const cote = m.block(dx - hw, dx + hw, dz - hw, dz + hw, dh, tint(mud, 0.035), { key: 'cote', y0: lift, lean: 0.03, parapet: dh - 0.1, t: 0.24, floor: tint(mud, -0.05) });
      m.face(cote, '+x', (u) => { flats(b, [[u(dz), 0.75, 0.62, 1.0]], P.palmLog, 0.04); });
      ladder(b, m.p(dx + hw + 0.75, lift, dz + 0.6), m.p(dx + hw + 0.05, lift + 0.9, dz + 0.6), 0.4);
      // the pots: rims and dark mouths on the four inner faces
      const rims: Rect[] = [], holes: Rect[] = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.6 + (j % 2) * 0.14 - 0.07, y = dh - 0.6 - j * 0.5;
        rims.push([x, y, 0.38, 0.36]);
        holes.push([x, y + 0.08, 0.21, 0.21]);
      }
      for (const a of [0, 1, 2, 3]) b.group({ at: m.p(dx, lift, dz), rotY: (a * Math.PI) / 2 }, () => b.group({ at: [0, 0, -hw + 0.33] }, () => { flats(b, rims, P.terracotta, 0.02); flats(b, holes, SHADE, 0.04); }));

      // ---- one-storey rooms beside it
      const low = m.block(-7.9, -1.6, -14.5, -9.4, 2.9, tint(mud, -0.02), { key: 'low' });
      m.solid(-7.9, -1.6, -14.5, -9.4);
      m.face(low, '+z', (u) => {
        door(b, u(-3.2), 0, 0.9, 1.8, { jamb: tint(mud, 0.05), lintel: P.palmLog, jw: 0.2 });
        slits(b, [[u(-6), 1.75, 0.5, 0.34]], 2);
        logEnds(b, Math.min(u(-7.4), u(-2.2)), Math.max(u(-7.4), u(-2.2)), 2.3, 1.1);
      });
      m.face(low, '-z', (u) => slits(b, [[u(-4.6), 1.8, 0.4, 0.34]], 1));
      stalks(b, m.p(-5, low.roof, -12.6), 2.4, 4, P.wheatStubble, 0.2);

      // ---- the yard: ovens, jar stand, manger and donkey, hens
      oven(b, m.p(-13.4, 0, -5.4), 0.6, m.r(1.2), tint(P.mudBrickEgypt, -0.05), true);
      if (b.variant && maybe(b, 'oven2', 0.5)) oven(b, m.p(-13.6, 0, -3.8), 0.5, m.r(1.4), tint(P.mudBrickEgypt, -0.02));
      m.box(-7.4, -5.2, 0, 0.35, -9.1, -8.5, wall);
      for (let i = 0; i < 2; i++) jar(b, m.p(-6.7 + i * 0.7, 0.35, -8.8), 0.22, i % 2 ? P.mudBrickPale : P.terracotta, 1.35);
      m.box(-14.6, -13.8, 0, 0.62, -0.4, 4.4, tint(mud, 0.02));
      b.loose(() => m.flat([[-14.5, -13.95, -0.3, 4.3]], 0.63, P.berseemGreen));
      if (!b.since(1300)) donkey(b, m.p(-12.7, 0, 1.4), m.r(-Math.PI / 2 + 0.2), { color: trait(b, 'ass') < 0.5 ? 0x8c857c : 0x6f6257 });
      round(b, m, -1.6, 0.04, 1.6, 2.5, mix(P.wheatStubble, P.desertSand, 0.35), 12);
      heap(b, m.p(-1.3, 0.04, 1.3), 0.95, 0.75, P.wheatStubble, 7);
      const hens: [number, number, number][] = [[-7, 1.6, 0.5], [-6.1, 0.9, 2.4], [-7.9, 0.4, -1.2], [-5.6, 2.4, 3.6]];
      birds(b, m, hens.slice(0, 2 + Math.floor(trait(b, 'hens') * 2.99)), 0, 0.42, 0xa86a42);

      // ---- the press under its log roof, later the grain bins
      shedRoof(b, m, -0.4, 5.5, -14.1, -8.2, 2.7, [[-0.1, -8.5], [2.6, -8.5], [5.2, -8.5]], tint(wall, 0.02));
      m.solid(-0.4, 5.5, -14.1, -9.1);
      if (!b.since(900)) {
        const [x, z] = [2.2, -10.4];
        b.lathe([[1.15, 0], [1.15, 0.5], [0.95, 0.5], [0.9, 0.36], [0, 0.36]], P.basaltBlack, { at: m.p(x, 0, z), segs: 10, ...Q });
        b.group({ at: m.p(x, 0.36, z), rotY: 0.5 }, () => { b.log(0.42, 0.36, tint(P.basaltBlack, 0.1), { at: [0.55, 0, 0], segs: 9, ...Q }); b.beam([-0.2, 0.42, 0], [2.0, 0.55, 0], 0.09, 0.09, P.palmLog, Q); });
        b.cyl(0.07, 1.3, P.palmLog, { at: m.p(x, 0.36, z), segs: 5, ...Q });
        // the lever and its basket of pulp
        b.beam(m.p(0.2, 1.3, -13.3), m.p(4.9, 0.85, -12.9), 0.24, 0.24, P.palmLog, Q);
        b.loose(() => b.cyl(0.5, 0.75, P.reedMat, { at: m.p(1.7, 0.25, -13.2), segs: 8, ...Q }));
        m.box(1.0, 2.4, 0, 0.25, -13.9, -12.5, P.basaltBlack);
        b.box(0.5, 0.45, 0.5, tint(P.basaltBlack, 0.12), { at: m.p(4.7, 0.1, -12.9), ...Q });
      } else {
        for (let i = 0; i < 3; i++) bin(b, m.p(1.1 + i * 1.5, 0, -9.5 - (i % 2) * 0.35), 0.55, 1.95 + trait(b, `bin${i}`) * 0.35, tint(mud, (i % 2) * 0.03), 0);
      }
      if (b.since(1300)) buffalo(b, m.p(-12.6, 0, 1.6), m.r(-Math.PI / 2 + 0.15), { lying: false });
      else fire(b, m.p(-1.0, 0, -5.4), 0.32);
    });

    // ---- the fields
    m.flat([[G - 1.1, G + 1.1, 7, E]], 0.05, mix(P.earth, P.desertSand, 0.3));
    const kind = b.variant === 0 ? 0 : Math.floor(trait(b, 'crop') * 3);
    crop(b, m, [-16.5, G - 1.4, 8.1, 16.5], (['wheat', 'barley', 'beans'] as const)[kind]);
    crop(b, m, [G + 1.4, 6.4, 8.1, 16.5], (['beans', 'emmer', 'wheat'] as const)[kind]);

    // ---- the wheel beyond the wall, its channel, and what it waters
    oxWheel(b, m.p(12.45, 0, 2.0), P.romanBrickEgypt);
    m.solid(10.9, 14.0, 6.3, 7.9);
    canal(b, m, 'x', [7.9, 10.9], 7.75, 0.4, 0.26, mix(P.floodSilt, P.earth, 0.9), 0.15);
    canal(b, m, 'z', [8.2, 16.5], 8.4, 0.5, 0.26, mix(P.floodSilt, P.earth, 0.9), 0.2);
    crop(b, m, [9.6, 16.5, 9.6, 16.5], 'greens');
    canal(b, m, 'z', [-16.5, 7.4], 7.65, 0.5, 0.26, mix(P.floodSilt, P.earth, 0.9), 0.2);
    bunds(b, m, [[8.6, -2.7, 16.6, -2.7]], 0.25, 0.7);
    if (b.since(1300)) {
      crop(b, m, [8.9, 16.5, -9.6, -3.2], 'vines');
      crop(b, m, [8.9, 16.5, -16.5, -10.2], 'cane');
    } else crop(b, m, [8.9, 16.5, -16.5, -3.2], 'vines');
  },
};
