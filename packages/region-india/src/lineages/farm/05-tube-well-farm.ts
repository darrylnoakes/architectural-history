import { P, charpoy, neem, tint, type BuildingDef } from '@ah/kit';
import { casement, courses, flats, floors, parapet, tank, washing, wire } from '../home/shared';
import { HALF, MH, Q, Soup, bitaura, buffalo, bunds, cakes, channel, crop, door, edge, houseOf, mirror, mudHouse, oneOf, stack, tractor, trait, trolley, water, yardWall, type Crop } from './shared';

/** c. 1968: water at the turn of a crank. */
export const tubeWellFarm: BuildingDef = {
  id: 'tube-well-farm',
  name: 'Farm with a tube well',
  style: 'Village building of the Green Revolution',
  date: 'c. 1968',
  summary:
    'A pipe sunk to the water, a diesel engine in a brick hut, and a stream as thick as a man’s arm pouring into a cement tank. With that, and with fertiliser, a new kind of wheat pays. ' +
    'Short, heavy-headed varieties bred in Mexico were tried in India from 1963; in 1966 the government bought 18,000 tons of the seed, and the harvest of 1968 was the largest there had been. ' +
    'It was the farmer with land, credit and his own water who gained. The end of the landlords’ estates in 1952 had made many tenants into holders of their land, but labourers, many of them from castes treated as untouchable, mostly stayed without any. ' +
    'This farm is ahead of its neighbours: the livestock census of 1961 found 59 tractors and 135 powered pumps in the whole district.',
  materials: ['machine-pressed brick', 'cement', 'reinforced concrete slabs and posts', 'steel', 'the old mud range at the back'],
  lookFor: [
    { label: 'Pump house', note: 'A brick hut for the engine, its exhaust pipe through the wall. One man and a few litres of diesel do the work of many bullocks.', at: [9.6, 2.0, 2.3] },
    { label: 'Delivery tank', note: 'Water from the pipe falls into a cement tank and runs off down the channels. It is also where the clothes are washed and the children bathe.', at: [12.7, 1.1, 0.9] },
    { label: 'Short new wheat', note: 'The new varieties are knee to waist high. The old tall ones, given fertiliser, grew heavy and fell over.', at: [12, 0.6, 9.5] },
    { label: 'Tractor and trolley', note: 'Bought on a loan, hired out to the neighbours, and also the family’s bus.', at: [4.7, 1.4, 6.6] },
    { label: 'Brick house, mud house', note: 'Money from wheat goes into brick, with a flat concrete roof and a veranda on thin posts. The old mud range behind it keeps the fodder and the cattle.', at: [-11.4, 2.9, 14.8] },
  ],
  modelledOn: 'Generic. The figures for pumps and tractors are from the state gazetteer of Mathura district, which also says that much of the west of the district had water too salt, or ground unfit, for tube wells.',
  revisions: [
    { year: 1985, note: 'Electricity has reached the village and a motor has replaced the engine, for the hours when there is current. The house has a second storey. More pumps now draw on the same water: about 2012 the Central Ground Water Board classed three of the ten blocks of the district as over-exploited, and named the slow fall of the water level as a main problem.' },
  ],
  build(b) {
    const m = mirror(b);
    const h = houseOf(b);
    const hero = b.variant === 0;
    const power = b.since(1985);
    const brick = oneOf(b, 'brick', [P.rajBrick, tint(P.rajBrick, 0.05), P.brickRed]);

    // yard, the old mud range, and brick walls round it
    m.flat([[MH.x0, 1.2, 1.2, 15.4], [MH.gate - 1.6, MH.gate + 1.6, 15.4, HALF], [1.2, 6.9, 0.6, 16]], 0.05, tint(P.dungFloor, 0.04));
    mudHouse(b, m, { ...h, two: false }, 'old');
    yardWall(b, m, 'x', -4.2, 1.2, 1.5, 1.7, brick, 0.24);
    yardWall(b, m, 'z', 1.5, 7, 1.1, 1.7, brick, 0.24);
    yardWall(b, m, 'z', MH.mid, 8.2, MH.x0 + 0.2, 1.7, brick, 0.24);
    yardWall(b, m, 'x', -7.3, MH.gate - 1.6, 15.2, 1.5, brick, 0.24);
    yardWall(b, m, 'x', MH.gate + 1.6, 1.2, 15.2, 1.5, brick, 0.24);

    // the brick house: two rooms and a veranda, flat slab, parapet, an outside stair
    const [hx0, hx1, hz0, hz1] = [-15.4, -7.4, 8.2, 13];
    const y = 3.3;
    m.box(hx0 - 0.1, hx1 + 0.1, 0, 0.35, hz0 - 0.1, hz1 + 2.2, tint(P.cementPatch, 0.06));
    m.box(hx0, hx1, 0.35, y, hz0, hz1, brick);
    m.box(hx0 - 0.25, hx1 + 0.25, y, y + 0.16, hz0 - 0.25, hz1 + 2.3, P.rccGrey);
    m.solid(hx0, hx1, hz0, hz1);
    for (const x of [hx0 + 0.15, -12.8, -10.0, hx1 - 0.15]) m.box(x - 0.1, x + 0.1, 0.35, y, hz1 + 1.95, hz1 + 2.15, P.concrete);
    const front = tint(P.pwdYellow, 0.08);
    flats(b, [[0, 0, hx1 - hx0, y - 0.35]], front, m.p((hx0 + hx1) / 2, 0.35, hz1), '+z', 0.015);
    for (const x of [-13.6, -9.4]) {
      m.box(x - 0.5, x + 0.5, 0.35, 2.4, hz1, hz1 + 0.05, P.doorGreen);
      casement(b, 0.85, 1.05, P.doorGreen, m.p(x + 1.35, 1.25, hz1), '+z', { bars: 4 });
    }
    for (const x of [-13.4, -9.4]) casement(b, 0.8, 0.9, P.doorGreen, m.p(x, 1.6, hz0), '-z', { bars: 4 });
    courses(b, hz1 - hz0, 2.9, 0.42, brick, m.p(hx0, 0.35, (hz0 + hz1) / 2), m.f('-x'), 'side', 5, [0.24, 0.08]);
    // the stair up the yard side
    const st = new Soup();
    for (let i = 0; i < 9; i++) {
      const z = hz0 + 0.1 + i * 0.5;
      const top = 0.38 + ((i + 1) * (y - 0.3)) / 9;
      st.quad(m.p(hx1, top, z), m.p(hx1 + 0.9, top, z), m.p(hx1 + 0.9, top, z + 0.5), m.p(hx1, top, z + 0.5));
      st.quad(m.p(hx1, top - 0.35, z), m.p(hx1 + 0.9, top - 0.35, z), m.p(hx1 + 0.9, top, z), m.p(hx1, top, z));
      st.quad(m.p(hx1 + 0.9, 0, z), m.p(hx1 + 0.9, 0, z + 0.5), m.p(hx1 + 0.9, top, z + 0.5), m.p(hx1 + 0.9, top, z));
    }
    st.quad(m.p(hx1, 0, hz0 + 4.6), m.p(hx1 + 0.9, 0, hz0 + 4.6), m.p(hx1 + 0.9, y + 0.1, hz0 + 4.6), m.p(hx1, y + 0.1, hz0 + 4.6));
    st.add(b, tint(brick, 0.04));
    const [a, c] = m.s > 0 ? [hx0 - 0.2, hx1 + 0.2] : [-hx1 - 0.2, -hx0 + 0.2];
    parapet(b, a, c, hz0 - 0.2, hz1 + 2.25, y + 0.16, 0.55, tint(brick, 0.03), ['+z', '-z', m.s > 0 ? '-x' : '+x'], 0.16);
    floors(b, [[a, c, hz0 - 0.2, hz1 + 2.2]], y + 0.18, tint(P.cementPatch, 0.1));
    // the lamp on the veranda, and the wireless aerial strung over the roof
    m.box(-11.6, -11.4, 2.45, 2.62, hz1 + 0.02, hz1 + 0.14, P.windowLit);
    b.light(m.p(-11.5, 0, hz1 + 1.4), 2.6, power ? 0xe8f2ff : 0xffb060);

    // the pump house, standing where the bullocks' well was
    const [px, pz] = [9.6, 1.0];
    m.box(px - 1.5, px + 1.5, 0, 2.6, pz - 1.3, pz + 1.3, brick);
    m.box(px - 1.75, px + 1.75, 2.6, 2.75, pz - 1.55, pz + 1.55, P.rccGrey);
    courses(b, 3.0, 2.6, 0.42, brick, m.p(px, 0, pz + 1.3), '+z', 'pump', 5, [0.24, 0.08]);
    door(b, m, px - 0.5, pz + 1.32, '+z', P.doorBlue, 0.95, 1.9);
    flats(b, [[0, 1.5, 0.5, 0.5]], P.windowDark, m.p(px, 0, pz - 1.3), '-z');
    m.solid(px - 1.5, px + 1.5, pz - 1.3, pz + 1.3);
    // the pipe, the gush, the tank with its cement rim
    m.box(px + 1.5, px + 2.35, 1.2, 1.42, pz - 0.35, pz - 0.13, P.steel);
    const G = new Soup();
    const gx = px + 2.35;
    const arc = (k: number): [number, number] => [gx + k * 0.75, 1.36 - k * k * 0.72];
    for (let i = 0; i < 4; i++) {
      const [[x0, y0], [x1, y1]] = [arc(i / 4), arc((i + 1) / 4)];
      G.quad(m.p(x0, y0, pz - 0.36), m.p(x0, y0, pz - 0.12), m.p(x1, y1, pz - 0.08), m.p(x1, y1, pz - 0.4));
      G.quad(m.p(x0, y0, pz - 0.24), m.p(x0, y0 - 0.18, pz - 0.24), m.p(x1, y1 - 0.18, pz - 0.24), m.p(x1, y1, pz - 0.24));
    }
    b.loose(() => G.add(b, 0xdcebee));
    const [tx0, tx1, tz0, tz1] = [px + 1.95, px + 4.3, pz - 1.35, pz + 0.85];
    for (const [x0, x1, z0, z1] of [[tx0, tx1, tz0, tz0 + 0.2], [tx0, tx1, tz1 - 0.2, tz1], [tx0, tx0 + 0.2, tz0, tz1], [tx1 - 0.2, tx1, tz0, tz1]]) m.box(x0, x1, 0, 0.8, z0, z1, P.concrete);
    water(b, m, [tx0 + 0.2, tx1 - 0.2, tz0 + 0.2, tz1 - 0.2], 0.64);
    m.solid(tx0, tx1, tz0, tz1);

    // channels, lined with cement near the tank, and the fields
    channel(b, m, 'x', [-16, 16], -0.75, 0.45, 0.24, tint(P.cementPatch, 0.08));
    channel(b, m, 'z', [2.2, 15.8], 15.6, 0.4, 0.22);
    edge(b, m, MH.gate - 1.7, MH.gate + 1.7);
    const rest: Crop[] = ['mustard', 'fodder', 'cane', 'gram', 'wheat'];
    const list: Crop[] = hero ? ['wheat', 'mustard', 'wheat', 'fodder'] : (() => {
      const k = Math.floor(trait(b, 'mix') * 5);
      const x: Crop[] = ['wheat', rest[k], 'wheat', rest[(k + 1) % 4], 'wheat'];
      return trait(b, 'flip') < 0.5 ? x : x.slice(1);
    })();
    const n = hero ? 4 : 3 + Math.floor(trait(b, 'n') * 2);
    const w = (HALF * 2 - 1.2) / n;
    for (let i = 0; i < n; i++) {
      const x0 = -HALF + 0.6 + w * i;
      crop(b, m, [x0 + 0.25, x0 + w - 0.25, -16.1, -1.5], list[i], b.seed * 5 + i);
      if (i) bunds(b, m, [[x0, -16.1, x0, -1.5]], 0.14, 0.45);
    }
    crop(b, m, [7.4, 14.9, 3.4, 16.1], hero || trait(b, 'side2') < 0.7 ? 'wheat' : 'cane', b.seed + 3);

    // the tractor and what goes with it
    const col = oneOf(b, 'tractor', [P.hoardingRed, P.hoardingRed, P.cladBlue, P.marigold]);
    const drive = hero ? 0 : trait(b, 'park');
    if (drive < 0.75) tractor(b, m.p(4.6, 0.05, 7.6), 0, col);
    if (drive < 0.5 || drive > 0.6) trolley(b, m.p(4.6, 0.05, 3.2), 0, tint(P.doorBlue, 0.08), trait(b, 'load') < 0.4 ? P.wheatRipe : undefined);
    // sacks of fertiliser by the veranda
    b.loose(() => {
      for (const [x, z, k] of [[-6.1, 13.9, 0], [-6.1, 14.5, 0], [-6.1, 14.2, 0.28]]) m.box(x - 0.4, x + 0.4, 0.05 + k, 0.33 + k, z - 0.27, z + 0.27, k ? P.cladWhite : 0xe3ded0);
    });
    buffalo(b, m.p(-2.4, 0.05, 6), m.r(0.8));
    if (trait(b, 'b2') < 0.5) buffalo(b, m.p(-5, 0.05, 7.2), m.r(1.9), true);
    if (hero || trait(b, 'bit') < 0.6) bitaura(b, m, -0.9, 8.8, 2.4);
    if (trait(b, 'stack') < 0.6) stack(b, m.p(-1.4, 0, 12), 1.2, 2.6, P.thatch);
    else neem(b, 7.5, m.p(-0.8, 0, 3.4), { seed: b.seed });
    charpoy(b, m.p(-4.8, 0.05, 10.6), m.r(0.4));
    cakes(b, m, 1.24, 4.2, '+x', 7, 3);

    if (!power) {
      // the diesel's exhaust, and a wireless aerial
      b.beam(m.p(px + 1.5, 2.0, pz + 0.8), m.p(px + 1.85, 2.0, pz + 0.8), 0.1, 0.1, P.castIron, Q);
      b.beam(m.p(px + 1.8, 1.95, pz + 0.8), m.p(px + 1.8, 3.3, pz + 0.8), 0.1, 0.1, P.castIron, Q);
      for (const x of [hx0 + 0.3, hx1 - 0.3]) b.beam(m.p(x, y + 0.2, hz0 + 0.2), m.p(x, y + 3, hz0 + 0.2), 0.06, 0.06, P.oak, Q);
      wire(b, m.p(hx0 + 0.3, y + 2.95, hz0 + 0.2), m.p(hx1 - 0.3, y + 2.95, hz0 + 0.2), 0.15);
    } else {
      // two rooms on the roof, a pole, wires to the house and to the motor
      const [ux0, ux1, uz1] = [hx0, hx1 - 2.2, 12.2];
      m.box(ux0, ux1, y + 0.17, y + 3.0, hz0, uz1, tint(brick, 0.05));
      m.box(ux0 - 0.3, ux1 + 0.3, y + 3.0, y + 3.14, hz0 - 0.3, uz1 + 0.6, P.rccGrey);
      m.box(-13.2, -12.2, y + 0.17, y + 2.2, uz1, uz1 + 0.05, P.doorGreen);
      casement(b, 0.9, 1.05, P.doorGreen, m.p(-11, y + 1.0, uz1), '+z', { bars: 4 });
      casement(b, 0.9, 1.05, P.doorGreen, m.p(-12.4, y + 1.0, hz0), '-z', { bars: 4 });
      if (hero || trait(b, 'tank') < 0.5) tank(b, m.p(ux1 - 0.8, y + 3.14, hz0 + 1), 0.5, 0.3);
      washing(b, m.p(hx1 - 0.2, y + 1.7, hz0 + 0.2), m.p(hx1 - 0.2, y + 1.7, 13.6), 'cloth', 2);
      const pole = m.p(7.0, 0, 0.4);
      b.cyl(0.13, 7.4, P.concrete, { at: pole, segs: 5, rTop: 0.09, ...Q });
      b.box(1.4, 0.1, 0.1, P.steel, { at: [pole[0], 7.0, pole[2]], ...Q });
      wire(b, [pole[0], 7.05, pole[2]], m.p(px - 0.8, 2.75, pz + 0.6), 0.2);
      wire(b, [pole[0], 7.05, pole[2]], m.p(ux1, y + 2.9, hz0 + 0.4), 0.8);
      wire(b, [pole[0], 7.05, pole[2]], m.p(16.6, 6.9, 0.7), 0.3); // on to the next pole, at the plot edge
      b.cyl(0.12, 7.1, P.concrete, { at: m.p(16.6, 0, 0.7), segs: 5, rTop: 0.09, ...Q });
    }
  },
};
