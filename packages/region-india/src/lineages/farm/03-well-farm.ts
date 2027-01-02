import { P, charpoy, cow, neem, tint, type BuildingDef } from '@ah/kit';
import { courses, flats, nicheLamp, opening, pot } from '../home/shared';
import { MH, Q, SHADE, WELL, backFields, bitaura, bullockWell, byre, cakes, channel, crop, edge, hearth, houseOf, mirror, mudHouse, mudYard, oneOf, stack, trait, type Crop } from './shared';

/** c. 1300 to 1880: the well worked by bullocks makes the difference between one crop and two. */
export const wellFarm: BuildingDef = {
  id: 'well-farm',
  name: 'Farm with a bullock well',
  style: 'Doab village building, Sultanate to Mughal',
  date: 'c. 1300',
  summary:
    'Flat-roofed rooms of mud round a yard, and beside them the thing that decides what the farm can grow: a wide well lined with brick, standing on its own mound. ' +
    'A pair of bullocks walks down the ramp and hauls a leather bucket (charsa) up on a rope over a wheel. The bucket is tipped into a cistern, the bullocks back up the slope, and it goes down again. ' +
    'It takes two people and two beasts all day: one drives, one empties. In 1911, when the district counted such things, a well watered some five acres (two hectares) on average, and one of brick cost 200 to 300 rupees, so neighbours might share. ' +
    'About 1300, the chronicler Barani says, Sultan Alauddin Khalji set the land tax of the country round Delhi and between the rivers at half the crop. A peasant with a well had a chance of paying it and still eating.',
  materials: ['mud and chopped straw', 'earth roofs on branches', 'brick and lime mortar for the well', 'leather and rope'],
  lookFor: [
    { label: 'Leather bucket (charsa)', note: 'A whole hide sewn to an iron or wooden hoop. The emperor Babur describes this well at Agra and Bayana in the 1520s and thought it laborious and dirty. The wheel of pots he had seen worked in the Punjab was not the way here.', at: [WELL.x, 2.0, 3.3] },
    { label: 'Bullocks’ ramp', note: 'The walk is as long as the well is deep. Going downhill, the weight of the animals does part of the pulling.', at: [WELL.x + 0.2, 0.9, 8] },
    { label: 'Water channels', note: 'Banks of earth a hand high lead the water to one small bed at a time. Somebody opens and shuts them with a hoe.', at: [13.4, 0.35, -0.3] },
    { label: 'Earth roof', note: 'Beams, branches and a thick layer of beaten earth. The ends of the beams show in the wall. Grain is dried up here and the family sleeps here in the hot months.', at: [-11, 3.3, 5.6] },
    { label: 'Dung store (bitaura)', note: 'Cakes of cow dung, the fuel of a country short of wood, are dried on walls, then stacked and plastered over to keep the rain out.', at: [3.3, 1.5, 8.4] },
  ],
  modelledOn: 'Generic. The well follows Babur’s description (1520s) and the district gazetteer of 1911, which knows only the leather bucket on the deep wells here. The house is taken from mud houses of later times.',
  revisions: [
    { year: 1650, note: 'Under the Mughals new crops sell for cash: tobacco, brought from America by way of the Portuguese ports, and indigo, for which the country round Agra is famous. On farms that did well there may be an upper room of small bricks.' },
    { year: 1770, note: 'After the raids of the 1750s and the wars of the Jats and Marathas, some farms have a round mud tower, from which the cattle and the threshing floor could be watched and defended.' },
  ],
  build(b) {
    const m = mirror(b);
    const h = houseOf(b);
    const hero = b.variant === 0;
    const mughal = b.since(1650);
    const raids = b.since(1770);

    mudYard(b, m, h);
    mudHouse(b, m, h);
    byre(b, m, h, hero ? 2 : 1 + Math.floor(trait(b, 'buff') * 2.5));
    // grain drying on the roof
    m.flat([[MH.x0 + 1, MH.x0 + 3.4, 2.2, 4.2]], h.h1 + 0.21, P.wheatRipe);
    hearth(b, m, -1.6, 7, h.mud);
    pot(b, m.p(-0.5, 0.05, 6.2), 0.28, P.terracotta);
    pot(b, m.p(-0.4, 0.05, 6.9), 0.22, tint(P.terracotta, 0.05));
    nicheLamp(b, m.p((MH.x0 + h.cut) / 2 - 0.2, 1.3, MH.mid - 0.05), '+z');
    if (hero || trait(b, 'bed') < 0.5) charpoy(b, m.p(-7, 0.05, 9.4), m.r(0.3));

    // dung cakes on the wall, the plastered store, the fodder stack
    cakes(b, m, 1.24, 11.4, '+x', hero ? 9 : 5 + Math.floor(trait(b, 'cakes') * 6), 4);
    bitaura(b, m, 3.4, 8.4, 2.8);
    if (hero || trait(b, 'bit') < 0.4) bitaura(b, m, 3.5, 12.2, 2.2);
    if (hero || trait(b, 'stack') < 0.7) stack(b, m.p(-7.6, 0, 12.2), 1.15, 2.7, oneOf(b, 'straw', [P.thatch, P.reed, P.thatchOld]));
    if (trait(b, 'tree') < 0.6) neem(b, 7, m.p(4.1, 0, 3.8), { detail: 0, seed: b.seed });

    // the well, its team at the foot of the ramp
    bullockWell(b, m, true);
    for (const e of [1, -1]) cow(b, m.p(WELL.x + e * 0.52, 0.14, WELL.foot - 1.85), 0, { color: e > 0 ? 0xddd6c8 : 0xc4b49c });

    // water: off the mound, along the head of the fields
    b.beam(m.p(WELL.x + 2.7, 1.1, 1.6), m.p(13.4, 0.18, -0.1), 0.5, 0.14, P.dungFloor, Q);
    channel(b, m, 'x', [-16, 16], -0.45, 0.45);
    channel(b, m, 'z', [0, 15.8], 14.4, 0.4, 0.2);

    // the fields
    edge(b, m, MH.gate - 1.4, MH.gate + 1.4);
    const list: Crop[] = mughal ? ['wheat', 'indigo', 'mustard', 'tobacco', 'barley', 'millet', 'cotton'] : ['wheat', 'mustard', 'barley', 'millet', 'gram', 'cotton', 'ploughed'];
    backFields(b, m, list, -16, -1.2, hero ? 4 : 3 + Math.floor(trait(b, 'n') * 3));
    crop(b, m, [15, 16.2, 0.4, 16], 'fodder', b.seed);

    // the gate posts and lintel; later the brick room, and in some places the tower
    const g = MH.gate;
    for (const e of [1, -1]) m.mud(g + e * 1.35 - 0.4, g + e * 1.35 + 0.4, 0, 2.3, MH.front - 0.4, MH.front + 0.4, h.mud, 0.06);
    m.box(g - 1.7, g + 1.7, 2.28, 2.5, MH.front - 0.4, MH.front + 0.4, P.oakDark);
    if (mughal && (hero || trait(b, 'upper') < 0.35)) {
      const [x0, x1, y] = [h.cut - 3.8, h.cut - 0.3, h.h1 + 0.2];
      m.box(x0, x1, y, y + 2.4, 1.5, 4.7, P.lakhauri);
      m.box(x0 - 0.2, x1 + 0.2, y + 2.4, y + 2.58, 1.3, 4.95, tint(P.limewashOld, -0.03));
      courses(b, 3.5, 2.4, 0.4, P.lakhauri, m.p((x0 + x1) / 2, y, 4.7), '+z', 'upper', 4);
      opening(b, 0.8, 1.75, 'four', P.oakDark, m.p((x0 + x1) / 2, y, 4.7), '+z');
      for (const e of [1, -1]) opening(b, 0.45, 0.8, 'four', SHADE, m.p((x0 + x1) / 2 + e * 1.1, y + 0.8, 4.7), '+z');
      flats(b, [[0, 0.8, 0.5, 0.8]], SHADE, m.p((x0 + x1) / 2, y, 1.5), '-z');
    }
    if (raids && (hero || trait(b, 'tower') < 0.25)) {
      const at = m.p(-13.9, 0, 13);
      b.cyl(1.75, 5.4, tint(h.mud, -0.03), { at, segs: 11, rTop: 1.4, ...Q });
      b.lathe([[1.4, 0], [1.42, 0.8], [1.15, 0.8], [1.15, 0.1]], tint(h.mud, 0.02), { at: [at[0], 5.4, at[2]], segs: 11, ...Q });
      b.cyl(1.2, 0.1, h.roof, { at: [at[0], 5.4, at[2]], segs: 11, ...Q });
      for (const a of [-0.5, 0.7, 2.1]) opening(b, 0.16, 0.5, 'flat', SHADE, [at[0] + Math.sin(a) * 1.5, 3.4, at[2] + Math.cos(a) * 1.5], a, 0.06);
      b.collider(3.4, 3.4, { at });
    }
  },
};
