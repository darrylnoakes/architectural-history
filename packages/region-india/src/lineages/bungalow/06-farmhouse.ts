import { P, car, charpoy, handPump, mix, neem, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, acUnit, balustrade, loft, mastTree, panes, pots, ribbon, tuscan, type Pane } from './shared';

/* A plot of its own beside the highway, 70 x 90 m. The gate and the road are at +Z. */
const X = 34.4, ZF = 44.3, ZB = -44.3;
const HX = 0, HZ = -25; // the house
const W = 27, D = 13;
const F = 0.6, H = 4.1;
const ZH = HZ + D / 2;

export const farmhouse: BuildingDef = {
  id: 'farmhouse',
  name: 'Highway farmhouse',
  style: 'Contemporary eclectic',
  date: '2014',
  summary:
    'Nobody farms here. The land is still a field in the revenue papers, where a small house for the cultivator is allowed; what stands on it is the weekend house of a rich family from Delhi, Agra or the town, behind a wall three metres high. The fashion spread from the southern edge of Delhi, where such places have multiplied since the 1970s and 1980s. ' +
    'It is a bungalow again, one storey alone in a great garden with a porch in front. The differences are the pool, the machines and the wall. Water comes from a deep borehole, and power, when the line fails, from a diesel generator. ' +
    'The family comes a few days a month. A caretaker, whose own family is often in a village some way off, lives by the gate all year in a room of ten square metres and keeps the grass green.',
  materials: ['reinforced concrete and brick', 'terracotta-coloured roof tiles', 'stone cladding and vitrified floor tiles', 'toughened glass', 'fibre-glass and plaster mouldings'],
  lookFor: [
    { label: 'Porch with columns', note: 'Tuscan again, a carriage porch for a car: the same idea as on the bungalow of 1840, with a lamp from a catalogue.', at: [0, 5.6, -12.2] },
    { label: 'Pool', note: 'It shows that there is a borehole, and a pump to fill it. About 2012 the Central Ground Water Board counted three of the ten blocks of this district as over-exploited.', at: [-20.6, 0.7, -4] },
    { label: 'Lawn', note: 'Turf bought by the square metre and watered daily, in a climate where grass is brown for half the year.', at: [16, 0.4, 14] },
    { label: 'Generator', note: 'A diesel set in its steel hood, with a chimney, big enough for every air conditioner at once.', at: [26.5, 2.6, -36.4] },
    { label: 'Caretaker’s room', note: 'One room, a tap and a string bed by the gate. The bungalow of 1806 kept some ten households behind the house; here one man is left in front.', at: [-27.4, 3.1, 36.6] },
  ],
  modelledOn: 'Generic: the so-called farmhouses along the highways out of Delhi',
  revisions: [
    { year: 2019, note: 'Let out for weddings, by far its best crop: a plaster gateway, half Rajput and half Roman, a stage under a white canopy, a long shed for the buffet, and strings of coloured lights. A thousand guests may come in a night.' },
  ],
  build(b) {
    const y2019 = b.since(2019);
    const wall = b.pick([P.whiteRender, mix(P.cream, P.white, 0.4), P.dholpurBeige]);
    const stone = b.pick([P.dholpurBeige, mix(P.claddingRed, P.dholpurBeige, 0.5), P.kotaStone]);
    const tile = b.pick([P.romanTile, P.tileRed, P.tileBrown]);
    const white = P.whiteRender;
    const flat = b.variant > 0 && b.chance(0.3);
    const box = (x0: number, x1: number, y: number, h: number, z0: number, z1: number, c: number) =>
      b.box(x1 - x0, h, z1 - z0, c, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], jitter: false });

    // ---- the wall, the ground, the gate
    const t = 0.16, WH = 3;
    const run = (x0: number, x1: number, z0: number, z1: number) => {
      box(x0, x1, 0, WH, z0, z1, wall);
      box(x0 - 0.08, x1 + 0.08, WH, 0.1, z0 - 0.08, z1 + 0.08, tint(stone, -0.03));
      b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    };
    run(-X, X, ZB - t, ZB + t);
    b.sym((s) => run(s * X - t, s * X + t, ZB, ZF));
    b.sym((s) => run(Math.min(s * 3.6, s * X), Math.max(s * 3.6, s * X), ZF - t, ZF + t));
    const cl = new Bag();
    for (let i = 0; i < 9; i++) b.sym((s) => cl.box(s * (6.4 + i * 3.4) - 0.7, s * (6.4 + i * 3.4) + 0.7, 0, WH, ZF + t, ZF + t + 0.09));
    cl.add(b, stone);
    b.box(X * 2, 0.06, ZF - ZB, P.grass, { jitter: false });
    box(-X + 0.2, X - 0.2, 0.05, 0.04, ZB + 0.2, HZ - D / 2 - 1.5, mix(P.earth, P.grassDry, 0.5));
    // bands of a mower
    const mow = new Bag();
    for (let i = 0; i < 6; i++) mow.quad([5, 0.085, -10 + i * 7], [X - 2.4, 0.085, -10 + i * 7], [X - 2.4, 0.085, -6.5 + i * 7], [5, 0.085, -6.5 + i * 7]);
    mow.add(b, tint(P.grass, 0.03));
    b.sym((s) => {
      b.box(1.5, 3.9, 1.1, stone, { at: [s * 3.4, 0, ZF], jitter: false });
      b.box(1.8, 0.16, 1.4, white, { at: [s * 3.4, 3.9, ZF], jitter: false });
      b.box(0.5, 0.4, 0.5, P.windowLit, { at: [s * 3.4, 4.06, ZF], jitter: false });
    });
    b.light([0, 0.1, ZF - 1], 6, 0xffe9c8);
    b.box(5.2, 2.7, 0.08, P.tileBrown, { at: [0, 0.1, ZF], jitter: false });
    const bars = new Bag();
    for (let i = 0; i < 6; i++) bars.box(-2.6, 2.6, 0.35 + i * 0.44, 0.43 + i * 0.44, ZF - 0.08, ZF + 0.08);
    bars.box(-0.05, 0.05, 0.1, 2.8, ZF - 0.09, ZF + 0.09);
    bars.add(b, P.castIron);

    // ---- the drive with its row of mast trees, and a turning place at the porch
    const drive = tint(P.paving, -0.02);
    ribbon(b, [[0, ZF - 0.2], [0, -6]], 5, 0.13, drive);
    b.lathe([[4.2, 0], [9.2, 0]], drive, { at: [0, 0.125, -7.2], segs: 28, jitter: false });
    b.cyl(3.6, 0.32, white, { at: [0, 0.05, -7.2], segs: 16, jitter: false });
    b.cyl(3.3, 0.06, P.water, { at: [0, 0.33, -7.2], segs: 16, mat: 'glass', jitter: false });
    b.cyl(0.3, 1.0, white, { at: [0, 0.3, -7.2], segs: 8, jitter: false });
    b.cyl(0.35, 0.3, white, { at: [0, 1.3, -7.2], rTop: 1.0, segs: 10, jitter: false });
    for (let i = 0; i < 7; i++) b.sym((s) => mastTree(b, 7, [s * 3.7, 0, 38.5 - i * 5.6]));

    // ---- the house
    box(HX - W / 2 - 0.5, HX + W / 2 + 0.5, 0, F, HZ - D / 2 - 0.5, ZH + 2.6, stone);
    box(HX - W / 2, HX + W / 2, F, H, HZ - D / 2, ZH, wall);
    b.collider(W, D, { at: [HX, 0, HZ] });
    b.deck(W + 1, D + 3, F, { at: [HX, 0, HZ + 1] });
    const y = F + H;
    b.sym((s) => box(Math.min(s * 5, s * (W / 2 + 0.7)), Math.max(s * 5, s * (W / 2 + 0.7)), y, 0.22, HZ - D / 2 - 0.7, ZH + 2.7, white));
    if (!flat) {
      b.sym((s) => loft(b, [[4.6, 7.2, 0.2], [5.1, 7.7, 0.12], [5.1, 7.7, 0.28], [0.15, 3.0, 2.7]], tile, [s * 8.9, y, HZ + 0.6]));
      loft(b, [[5.3, 6.4, 1.3], [6.0, 7.1, 1.15], [6.0, 7.1, 1.33], [0.15, 1.6, 4.5]], tint(tile, 0.02), [0, y, HZ]);
    } else {
      b.sym((s) => box(Math.min(s * 5, s * W / 2), Math.max(s * 5, s * W / 2), y + 0.22, 0.8, ZH + 2.2, ZH + 2.5, wall));
      box(-6, 6, y + 1.3, 0.25, HZ - 7.1, HZ + 7.1, white);
    }
    box(-5.2, 5.2, y, 1.35, HZ - 6.3, HZ + 6.4, wall);
    // the veranda along the front
    for (const x of [-12.9, -9.6, -6.3, 6.3, 9.6, 12.9]) b.box(0.4, H, 0.4, stone, { at: [x, F, ZH + 2.3], jitter: false });
    // ---- the porch
    const z1 = ZH + 6.6;
    for (const x of [-3.7, 3.7]) for (const z of [ZH + 2.4, z1]) {
      const y0 = z === z1 ? 0 : F;
      b.box(1.0, 0.5, 1.0, stone, { at: [x, y0, z], jitter: false });
      tuscan(b, 0.34, y - y0 - 0.5, white, [x, y0 + 0.5, z], 10);
      if (z === z1) b.collider(1, 1, { at: [x, 0, z] });
    }
    const pd = z1 - ZH + 0.8;
    box(-4.5, 4.5, y, 0.6, ZH, ZH + pd, white);
    box(-4.9, 4.9, y + 0.6, 0.16, ZH, ZH + pd + 0.4, tint(white, -0.03));
    balustrade(b, -4.4, ZH + pd - 0.2, 4.4, ZH + pd - 0.2, y + 0.76, white, 0.7);
    b.sym((s) => balustrade(b, s * 4.4, ZH + 0.4, s * 4.4, ZH + pd - 0.4, y + 0.76, white, 0.7));
    b.stairs(5.4, F, 1.2, 4, P.makranaAged, { at: [0, 0, ZH + 3.2] });
    b.box(0.4, 0.5, 0.4, P.windowLit, { at: [0, y - 0.7, ZH + 4.4], jitter: false });
    b.light([0, 0.2, ZH + 4.4], 7, 0xffe2b0);

    // ---- glass
    const g: Pane[] = [];
    for (const x of [-10.9, -7.4, 7.4, 10.9]) g.push({ x, y: F + 0.1, z: ZH, w: 2.7, h: 2.7, f: '+z' });
    for (const x of [-10, -4, 4, 10]) g.push({ x, y: F + 1, z: HZ - D / 2, w: 2, h: 1.5, f: '-z' });
    for (const z of [-3.5, 2.5]) g.push({ x: W / 2, y: F + 0.8, z: HZ + z, w: 2.2, h: 1.9, f: '+x' }, { x: -W / 2, y: F + 0.8, z: HZ + z, w: 2.2, h: 1.9, f: '-x' });
    panes(b, g.map((p) => ({ ...p, y: p.y - 0.1, w: p.w + 0.2, h: p.h + 0.2 })), P.castIron, 0.03);
    panes(b, g, P.windowDark, 0.06);
    panes(b, [{ x: 0, y: F, z: ZH, w: 2.4, h: 2.9, f: '+z' }], P.oak, 0.05);
    for (const x of [-7, 0.5, 7]) acUnit(b, x, F + 2.9, HZ - D / 2, '-z');

    // ---- the pool: a raised terrace with a rim, water just below it, loungers and a changing room
    const px = -20.6, pz = -4;
    box(px - 5.4, px + 5.4, 0, 0.34, pz - 9, pz + 9, P.dholpurBeige);
    box(px - 3.3, px + 3.3, 0.34, 0.1, pz - 6.8, pz + 6.8, white);
    b.box(6, 0.04, 13, P.water, { at: [px, 0.43, pz], mat: 'glass', jitter: false });
    b.deck(10.8, 18, 0.34, { at: [px, 0, pz] });
    b.loose(() => {
      for (const z of [-4.5, -1.5, 1.5, 4.5]) {
        b.box(0.7, 0.3, 1.5, P.white, { at: [px + 4.4, 0.34, pz + z], jitter: false });
        b.beam([px + 4.4, 0.62, pz + z - 0.7], [px + 4.4, 1.1, pz + z - 1.2], 0.7, 0.07, P.white, { jitter: false });
      }
      for (const z of [-3, 3]) {
        b.cyl(0.04, 2.4, P.steel, { at: [px + 4.4, 0.34, pz + z], segs: 5, jitter: false });
        b.cone(1.5, 0.6, z < 0 ? P.tarpBlue : P.white, { at: [px + 4.4, 2.5, pz + z], segs: 8, jitter: false });
      }
    });
    box(px - 9, px - 6.2, 0, 2.8, pz - 3, pz + 3, wall);
    box(px - 9.2, px - 5.8, 2.8, 0.16, pz - 3.3, pz + 3.3, white);
    panes(b, [-1.4, 1.4].map((z) => ({ x: px - 6.2, y: 0, z: pz + z, w: 0.95, h: 2.1, f: '+x' as const })), P.tileBrown, 0.05);
    b.collider(2.8, 6, { at: [px - 7.6, 0, pz] });

    // ---- behind: the generator, the borehole and its tanks, the kitchen garden
    b.box(5.4, 0.25, 3.2, P.rccGrey, { at: [26.5, 0, -36.4], jitter: false });
    b.box(4.4, 2.0, 1.8, P.hoardingYellow, { at: [26.5, 0.25, -36.4], jitter: false });
    panes(b, [-1.2, 0.5].map((x) => ({ x: 26.5 + x, y: 0.6, z: -35.5, w: 1.3, h: 1.2, f: '+z' as const })), P.castIron, 0.03);
    b.cyl(0.11, 3.2, P.rustDark, { at: [28.2, 1.6, -36.4], segs: 6, jitter: false });
    b.collider(4.4, 1.8, { at: [26.5, 0, -36.4] });
    const st = new Bag();
    for (const x of [17.6, 21]) for (const z of [-39.4, -37]) st.box(x - 0.13, x + 0.13, 0, 4, z - 0.13, z + 0.13, false);
    st.box(17.2, 21.4, 4, 4.18, -39.8, -36.6, true, true);
    st.add(b, P.rccGrey);
    for (const x of [18.3, 20.3]) b.cyl(0.85, 1.6, P.sintexBlack, { at: [x, 4.18, -38.2], rTop: 0.7, segs: 10, jitter: false });
    box(18.2, 20.4, 0, 2.2, -39.2, -37.4, wall);
    const veg = new Bag();
    for (let i = 0; i < 6; i++) veg.box(-28 + i * 2.4, -26.7 + i * 2.4, 0.09, 0.45, -42, -34.5);
    b.lasting(() => veg.add(b, P.leaf));

    // ---- the caretaker by the gate
    box(-29.6, -25.2, 0, 2.7, 34.6, 38.6, wall);
    box(-30, -24.4, 2.7, 0.14, 34.2, 39, P.rccGrey);
    b.collider(4.4, 4, { at: [-27.4, 0, 36.6] });
    panes(b, [{ x: -25.2, y: 0, z: 37.5, w: 0.9, h: 2, f: '+x' }], P.doorBlue, 0.05);
    panes(b, [{ x: -25.2, y: 1, z: 35.7, w: 0.9, h: 0.9, f: '+x' }], P.windowDark, 0.05);
    charpoy(b, [-22.6, 0.06, 36.4], 0.2);
    handPump(b, [-21, 0.06, 40.5], 0);

    // ---- trees and pots; two cars
    ([[-28, 24, 8.5, 3], [28.5, -16, 9, 5], [-29, -22, 8, 8], [29, 36, 7.5, 9]] as const).forEach(([x, z, h, seed]) => neem(b, h, [x, 0, z], { seed }));
    pots(b, ([[-5.6, F, ZH + 1.4], [5.6, F, ZH + 1.4], [-4.9, 0, z1 + 0.6], [4.9, 0, z1 + 0.6]] as Vec3[]), P.marigold, white);
    car(b, 'modern', P.white, [0.6, 0.13, ZH + 4.9], Math.PI / 2);
    car(b, 'modern', b.pick([P.black, P.cladGrey, P.cladRed]), [8.6, 0.13, -8.6], 0.35);
    for (const [x, z] of [[-6, 20], [6, 8], [-6, -2], [24, 18]] as const) {
      b.cyl(0.05, 0.9, P.castIron, { at: [x, 0, z], segs: 5, jitter: false });
      b.sphere(0.17, P.windowLit, { at: [x, 1.0, z], segs: 6, jitter: false });
      b.light([x, 0.1, z], 3.5, 0xfff0d8);
    }

    // ---- 2019: weddings
    if (y2019) {
      // the gateway, set just inside the wall: two towers with kiosks, a cusped-looking arch, a pediment
      const gz = 41;
      b.sym((s) => {
        b.box(2.4, 7.2, 2.4, P.whiteRender, { at: [s * 5.0, 0, gz], jitter: false });
        b.box(2.9, 0.25, 2.9, P.kalashGold, { at: [s * 5.0, 7.2, gz], jitter: false });
        for (const y0 of [1.0, 4.0]) b.panel(1.5, 2.4, P.distemperPink, { at: [s * 5.0, y0, gz + 1.2], shape: 'pointed', depth: 0.06 });
        b.chhatri(2.0, 2.9, P.whiteRender, { at: [s * 5.0, 7.45, gz], domeColor: P.kalashGold });
        for (const z of [gz + 1.6]) tuscan(b, 0.3, 5.4, P.makrana, [s * 3.3, 0, z], 8);
        b.collider(2.6, 2.6, { at: [s * 5.0, 0, gz] });
      });
      b.archway(7.8, 2.6, P.whiteRender, { at: [0, 4.2, gz], open: 6.4, openH: 2.0, t: 1.6, shape: 'cusped' });
      b.box(8.0, 0.5, 2.9, P.whiteRender, { at: [0, 6.8, gz + 0.5], jitter: false });
      b.extrude([[-4.1, 0], [4.1, 0], [0, 1.7]], 2.6, P.distemperPink, { at: [0, 7.3, gz + 0.5], jitter: false });
      // the stage and its canopy at the end of the lawn
      const sx = 20, sz = -11.2;
      box(sx - 7, sx + 7, 0, 0.9, sz - 3, sz + 3, P.doorRed);
      for (const x of [-6.6, -2.2, 2.2, 6.6]) b.cyl(0.12, 5, P.kalashGold, { at: [sx + x, 0.9, sz + 2.6], segs: 6, jitter: false });
      b.loose(() => box(sx - 7, sx + 7, 0.9, 4.8, sz - 3, sz - 2.8, P.distemperPink));
      b.loose(() => {
        for (const x of [-4.4, 0, 4.4]) b.pyramid(4.7, 6.2, 2.4, P.white, { at: [sx + x, 5.8, sz], jitter: false });
        b.sym((s) => b.box(1.0, 1.0, 0.9, P.kalashGold, { at: [sx + s * 0.8, 0.9, sz - 1.4], jitter: false }));
      });
      b.collider(14, 6, { at: [sx, 0, sz] });
      // the buffet shed down the side wall
      const T = new Bag();
      for (let i = 0; i <= 6; i++) for (const x of [28.4, 33.4]) T.box(x - 0.08, x + 0.08, 0, 3.2, -4 + i * 5 - 0.08, -4 + i * 5 + 0.08, false);
      T.add(b, P.steel);
      b.beam([33.8, 3.9, 11], [28, 3.1, 11], 31.5, 0.08, P.white, { jitter: false });
      b.loose(() => {
        box(30.2, 31.2, 0, 0.95, -3, 25, P.white);
        for (let i = 0; i < 8; i++) b.cyl(0.3, 0.3, P.stainless, { at: [30.7, 0.95, -1.5 + i * 3.5], segs: 7, jitter: false });
      });
      // strings of lights over the lawn, and guests' tables
      const bulbs: [number, number, number][] = [];
      b.loose(() => {
        for (const z of [0, 9, 18, 27]) {
          b.beam([6, 5.0, z], [16.7, 4.0, z], 0.03, 0.03, P.black, { jitter: false });
          b.beam([16.7, 4.0, z], [27.4, 5.0, z], 0.03, 0.03, P.black, { jitter: false });
          for (const x of [6, 27.4]) b.box(0.12, 5.1, 0.12, P.steel, { at: [x, 0, z], jitter: false });
          for (let i = 0; i <= 9; i++) bulbs.push([6 + i * 2.38, 4.0 + Math.abs(i - 4.5) * 0.21, z]);
        }
      });
      for (const [k, c] of [[0, P.windowLit], [1, P.neonRed], [2, P.neonBlue]] as const) {
        const B = new Bag();
        bulbs.forEach(([x, yy, z], i) => { if (i % 3 === k) B.box(x - 0.13, x + 0.13, yy - 0.26, yy, z - 0.13, z + 0.13, true, true); });
        b.loose(() => B.add(b, c));
      }
      b.loose(() => {
        for (const x of [11, 16.5, 22]) for (const z of [4.5, 13.5, 22.5]) {
          b.cyl(0.95, 0.75, P.white, { at: [x, 0, z], rTop: 0.85, segs: 8, jitter: false });
        }
      });
      b.light([sx, 0.1, sz + 5], 9, 0xffb0d0);
      b.light([16, 0.1, 10], 12, 0xffe0b0);
      b.light([0, 0.1, gz], 8, 0xffc0e0);
    }
  },
};
