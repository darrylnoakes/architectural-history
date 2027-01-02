import { P, buffalo, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { bench, door, drying, flats, flight, goat, jar, lampNiche, logEnds, maybe, oneOf, oven, patches, quern, shelter, slits, stalks, trait } from '../home/shared';
import { E, Q, bin, birds, bunds, crop, gate, heap, land, mound, pigeonTowers, plan, yardWall } from './shared';

/** c. 1600 to 1930: the pigeons live higher and better than the family. */
export const pigeonFarm: BuildingDef = {
  id: 'pigeon-farm',
  name: 'Farm with pigeon towers',
  style: 'Upper Egyptian vernacular',
  date: 'c. 1600',
  summary:
    'A low house of mud, and over it a cluster of tapering towers for the pigeons, built of mud and pots, whitewashed at the top so that the birds can find them, and stuck with rows of branches to land on. ' +
    'Vivant Denon, who came up the river with the French army in the winter of 1798 to 1799, wrote that the houses of Upper Egypt are vast pigeon houses in which the owner keeps a single room for himself. ' +
    'The birds feed themselves in the fields. Their dung, raked out at the foot of the tower, is the best manure there is for melons and vegetables. Pigeon towers are old: a mosaic of the Nile made in Italy about 100 BC shows one, with the birds flying in and out. When the tall clustered towers of this province took their present form nobody has settled, so the date here is a guess.',
  materials: ['mud brick and mud plaster', 'clay pots', 'acacia and tamarisk branches', 'limewash', 'palm logs and mats'],
  lookFor: [
    { label: 'Pigeon towers', note: 'Round, hollow and tapering, about 10 m to the top. Pots and holes in the wall are the nests.', at: [1.5, 9.4, -9.5] },
    { label: 'Perches', note: 'Branches built into the wall in rows. They also give a foothold for mending the plaster.', at: [2.4, 6.2, -8.2] },
    { label: 'Stair', note: 'It leads to the roof of the store on which the towers stand, where the birds are caught and the dung is raked out.', at: [4.6, 2.4, -8.6] },
    { label: 'Mud bins', note: 'Grain jars taller than a child, made of mud and chaff and never fired.', at: [-13.4, 3.0, -5.6] },
    { label: 'Melons', note: 'Grown as the flood goes down, each plant with a handful of pigeon dung.', at: [-10.6, 0.7, 12.4] },
  ],
  modelledOn:
    'Generic, from the towers that still stand in villages of the provinces of Qena and Sohag, many of them now empty and falling, and from the drawings and words of Denon’s journey, published in 1802.',
  revisions: [
    { year: 1890, note: 'By the 1890s there is a paraffin lamp at the door, and the hand mill has a shed of its own against the yard wall. The oil was mostly imported, often in tins.' },
  ],
  build(b) {
    const m = plan(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.4), tint(P.mudPlasterNile, -0.05)]);
    const wall = tint(mix(mud, P.mudBrickEgypt, 0.4), -0.01);
    const G = -4.2;
    land(m);

    mound(b, m, -15.4, 6.2, -15.3, 6.0, 0.7, mix(P.earth, P.desertSand, 0.35), () => {
      yardWall(b, m, [[G - 1.4, 5.6], [-15, 5.6], [-15, -8.2]], 1.7, wall);
      yardWall(b, m, [[5.8, -14.4], [5.8, 5.6], [G + 1.4, 5.6]], 1.7, wall);
      gate(b, m, G, 5.6, 1.5, 2.2, P.limewashNile, oneOf(b, 'leaf', [P.doorTurquoise, P.palmLog, P.palmLog]));

      // ---- the house
      const hh = 3.0 + trait(b, 'hh') * 0.3;
      const house = m.block(-15.1, -3.4, -14.4, -8.6, hh, mud, { key: 'house' });
      m.solid(-15.1, -3.4, -14.4, -8.6);
      m.face(house, '+z', (u) => {
        flats(b, [[u(-9), 0, 2.4, 2.35]], P.limewashNile, 0.02);
        door(b, u(-9), 0, 1.0, 1.85, { leaf: P.palmLog, jamb: tint(P.limewashNile, -0.03), lintel: P.palmLog, jw: 0.2 });
        slits(b, [[u(-13), 1.85, 0.5, 0.36], [u(-5.4), 1.85, 0.5, 0.36]], 2);
        logEnds(b, Math.min(u(-14.4), u(-4.2)), Math.max(u(-14.4), u(-4.2)), hh - 0.62, 1.15);
        lampNiche(b, u(-7.3), 1.25);
      });
      m.face(house, '-z', (u) => { slits(b, [[u(-12), 1.9, 0.4, 0.34], [u(-6), 1.9, 0.4, 0.34]], 1); patches(b, [[u(-9.4), 0.4, 2.6, 1.1], [u(-13.6), 0.6, 1.5, 0.9]], tint(mud, -0.06)); });
      m.face(house, '-x', (u) => patches(b, [[u(-11.4), 0.4, 2.2, 1.1]], tint(mud, -0.06)));
      bench(b, ...m.lim(-14.2, -10.4), -8.55, -7.95, 0.42, tint(mud, 0.03));
      stalks(b, m.p(-6, house.roof, -11.6), 2.8, 6, P.wheatStubble, 0.15);
      drying(b, m.s * -11.8, -11.2, house.roof, 2.6, 2.2, oneOf(b, 'dry', [0x7a3f28, P.reliefYellow, 0x8f3126]));

      // ---- the store with the towers on its roof, and the stair up its side
      const base = m.block(-3.4, 3.6, -14.4, -8.0, 2.75, tint(mud, -0.015), { key: 'base', parapet: 0.25 });
      m.solid(-3.4, 5.0, -14.4, -8.0);
      m.face(base, '+z', (u) => {
        door(b, u(0.9), 0, 0.85, 1.6, { jamb: tint(mud, 0.05), lintel: P.palmLog, jw: 0.18 });
        patches(b, [[u(-1.6), 0.4, 1.6, 1.0]], tint(mud, -0.05));
      });
      m.face(base, '-z', (u) => patches(b, [[u(0.6), 0.4, 2.6, 1.0]], tint(mud, -0.06)));
      flight(b, 1.15, 2.5, 3.9, 8, tint(mud, 0.02), m.p(4.25, 0, -7.6));
      const n = b.variant === 0 ? 3 : trait(b, 'towers') < 0.6 ? 3 : 2;
      const top = oneOf(b, 'top', ['dome', 'dome', 'flat'] as const);
      pigeonTowers(b, m.p(0.1, base.roof, -11.2), n === 2 ? 1.6 : 1.45, 7.7 + (b.variant ? trait(b, 'tall') * 0.8 - 0.4 : 0), tint(mud, 0.03), { n, turn: trait(b, 'turn') * 6, dome: top === 'dome', lime: P.limewashNile });
      heap(b, m.p(2.6, 0, -7.0), 0.75, 0.5, tint(P.floodSilt, 0.08));

      // ---- the yard: bins, oven, hand mill, manger under a mat
      const bins = b.variant === 0 ? 2 : 2 + Math.floor(trait(b, 'bins') * 2);
      for (let i = 0; i < bins; i++) bin(b, m.p(-14.1 + i * 1.3, 0, -6.4 + (i % 2) * 0.5), 0.58, 2.0 + trait(b, `bin${i}`) * 0.4, tint(mud, 0.02 - (i % 2) * 0.03));
      oven(b, m.p(-13.8, 0, -2.6), 0.62, m.r(1.4), tint(P.mudBrickEgypt, -0.05), true);
      for (let i = 0; i < 2; i++) jar(b, m.p(-6.6 + i * 0.6, 0, -8.1), 0.25, i ? P.mudBrickPale : P.terracotta, 1.3);
      shelter(b, ...m.lim(1.4, 5.2), 0.6, 4.8, 0, 2.15);
      m.box(4.5, 5.2, 0, 0.6, 1.0, 4.6, tint(mud, 0.02));
      b.loose(() => m.flat([[4.58, 5.12, 1.1, 4.5]], 0.61, P.berseemGreen));
      const beasts = b.variant === 0 ? 0 : Math.floor(trait(b, 'beasts') * 3);
      if (beasts !== 1) buffalo(b, m.p(2.9, 0, 3.2), m.r(1.5));
      if (beasts !== 2) donkey(b, m.p(-9.4, 0, 2.2), m.r(2.2), { panniers: maybe(b, 'load', 0.5) });
      if (beasts) for (const i of [0, 1]) goat(b, m.p(-10.6 + i * 1.0, 0, 3.4 - i * 0.8), m.r(1 + i * 2), i ? 0x5c4636 : 0xb79f80);
      birds(b, m, ([[-2.2, -3.4, 0.6], [-1.5, -4.1, 2.4], [-3, -4.6, 4.4], [-0.9, -3.0, 1.4]] as [number, number, number][]).slice(0, 2 + Math.floor(trait(b, 'birds') * 2.99)), 0, 0.36, 0xd8d6d2);

      // ---- the hand mill: in the open, then in its own shed; and the lamp
      quern(b, m.p(-13.2, 0, 1.6), true);
      if (b.since(1890)) {
        m.box(-14.8, -11.9, 2.1, 2.3, -0.1, 3.2, tint(wall, 0.03));
        m.box(-14.8, -11.9, 0, 2.1, -0.1, 0.2, wall);
        for (const z of [3.0]) b.cyl(0.1, 2.1, P.palmLog, { at: m.p(-12.1, 0, z), segs: 5, ...Q });
        b.beam(m.p(-10.1, 2.45, -8.7), m.p(-10.1, 2.45, -8.0), 0.05, 0.05, P.iron, Q);
        b.loose(() => m.box(-10.2, -10.0, 1.98, 2.24, -8.2, -8.0, P.windowLit));
        b.loose(() => m.box(-10.24, -9.96, 2.24, 2.32, -8.24, -7.96, P.iron));
        b.light(m.p(-10.1, 0, -7.6), 3, 0xffb060);
      }
    });

    // ---- melons and onions in front, clover and wheat to the right
    m.flat([[G - 1.1, G + 1.1, 7, E]], 0.05, mix(P.earth, P.desertSand, 0.3));
    crop(b, m, [-16.5, G - 1.4, 8.1, 16.5], 'melons');
    crop(b, m, [G + 1.4, 7.0, 8.1, 16.5], oneOf(b, 'veg', ['greens', 'beans', 'greens'] as const));
    bunds(b, m, [[8.2, 16.6, 8.2, -16.6], [8.2, -4.2, 16.6, -4.2]], 0.25, 0.7);
    const flip = !maybe(b, 'flip', 0.5);
    crop(b, m, [8.8, 16.5, -3.6, 16.5], flip ? 'wheat' : 'clover');
    crop(b, m, [8.8, 16.5, -16.5, -4.8], flip ? 'clover' : 'wheat');
  },
};
