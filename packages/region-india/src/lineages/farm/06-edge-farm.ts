import { P, mix, neem, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { casement, courses, dish, flats, parapet, scooter, tank, washing, wire } from '../home/shared';
import { HALF, Q, Soup, bitaura, buffalo, bunds, channel, crop, crops, door, edge, mirror, oneOf, stack, tractor, trait, trolley, yardWall, type Crop } from './shared';

/** A mobile-telephone mast on three legs, h high, with its hut and fence: about 190 triangles, each bar two crossed strips. */
function mast(b: Builder, at: Vec3, h: number): void {
  const S = new Soup();
  const bar = (p: Vec3, q: Vec3, t: number): void => {
    S.quad([p[0] - t, p[1], p[2]], [p[0] + t, p[1], p[2]], [q[0] + t, q[1], q[2]], [q[0] - t, q[1], q[2]]);
    if (Math.abs(p[1] - q[1]) < 0.1) S.quad([p[0], p[1] - t, p[2]], [p[0], p[1] + t, p[2]], [q[0], q[1] + t, q[2]], [q[0], q[1] - t, q[2]]);
    else S.quad([p[0], p[1], p[2] - t], [p[0], p[1], p[2] + t], [q[0], q[1], q[2] + t], [q[0], q[1], q[2] - t]);
  };
  const n = 5;
  const pt = (k: number, i: number): Vec3 => {
    const a = (i / 3) * Math.PI * 2;
    const r = 1.35 - (0.95 * k) / n;
    return [Math.sin(a) * r, (h * k) / n, Math.cos(a) * r];
  };
  for (let i = 0; i < 3; i++) {
    bar(pt(0, i), pt(n, i), 0.09);
    for (let k = 0; k < n; k++) {
      bar(pt(k + 1, i), pt(k + 1, (i + 1) % 3), 0.045);
      bar(pt(k, i), pt(k + 1, (i + 1) % 3), 0.045);
    }
  }
  S.add(b, P.steel, at);
  const A = new Soup();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const [x, z] = [Math.sin(a) * 0.75, Math.cos(a) * 0.75];
    A.box(x - 0.16, x + 0.16, h - 2.1, h - 0.1, z - 0.12, z + 0.12);
  }
  A.add(b, P.cladWhite, at);
  b.sphere(0.16, P.neonRed, { at: [at[0], h + 0.15, at[2]], segs: 5, ...Q });
  b.box(1.6, 1.8, 1.1, P.cladWhite, { at: [at[0], 0, at[2] + 2.3], ...Q });
}

/** c. 2012: the farm the town has reached. */
export const edgeFarm: BuildingDef = {
  id: 'edge-farm',
  name: 'Farm at the edge of the town',
  style: 'Contemporary village building',
  date: 'c. 2012',
  summary:
    'The town has come up to the fields. The house is brick in a concrete frame, two storeys, painted, with stone tiles on the front, a dish and water tanks on the roof, much like a new house in any colony. The yard still holds buffaloes, a tractor and a stack of straw. ' +
    'Milk goes to town every morning, a son works there, and the land by the lane is now worth far more as building plots than as wheat: one strip has already been marked out with boundary stones. ' +
    'Plots like these are often sold before there is any road, drain or permission. Water comes up from an electric pump down a deep bore. About 2012 the Central Ground Water Board counted three of the ten blocks of the district as over-exploited, which means that more is drawn in a year than the rains put back.',
  materials: ['brick in a reinforced concrete frame', 'cement plaster and paint', 'stone and ceramic tiles', 'corrugated iron', 'plastic tanks'],
  lookFor: [
    { label: 'Boundary stones', note: 'Short whitewashed posts mark out plots for sale, with a strip left between them for a lane. The first buyer has built a wall round his to show that it is his.', at: [8.4, 0.75, 9.4] },
    { label: 'Roof tanks', note: 'Mains water, where there is any, comes for an hour or two, and the pump works only when there is current. Every house stores its own.', at: [-9.6, 8.6, 6.2] },
    { label: 'Buffalo shed', note: 'Corrugated iron on brick piers. The buffaloes feed the family twice over: milk for the town’s sweet shops, and dung for the kitchen fire.', at: [-1.4, 2.8, 4.6] },
    { label: 'Mobile-phone mast', note: 'The company rents a corner of the field, and the rent comes whether it rains or not. Mobile telephones spread through the villages in the 2000s, often before a landline.', at: [13.6, 12, -13.4] },
    { label: 'Wheat to the wall', note: 'Still two crops a year, wheat after millet or cotton, right up to the back of the house.', at: [-12.6, 0.4, -5] },
  ],
  modelledOn: 'Generic: the fringe of any town between Delhi and Agra.',
  build(b) {
    const m = mirror(b);
    const hero = b.variant === 0;
    const paint = hero ? P.distemperPink : oneOf(b, 'paint', [P.distemperPink, P.distemperPink, P.distemperGreen, mix(P.pwdYellow, P.white, 0.35), P.distemperBlue]);
    const trim = tint(paint, -0.14);

    // yard: concrete at the front, earth behind
    m.flat([[-16.2, 2.6, 0.4, 16]], 0.045, tint(P.dungFloor, 0.04));
    m.flat([[-15.6, 1.4, 13.2, 15.6], [-5.6, -1.8, 15.6, HALF]], 0.07, tint(P.cementPatch, 0.08));
    const wall = tint(P.rajBrick, 0.03);
    yardWall(b, m, 'x', -16.2, -5.8, 15.8, 1.6, paint, 0.24);
    yardWall(b, m, 'x', -1.6, 2.6, 15.8, 1.6, paint, 0.24);
    yardWall(b, m, 'z', 0.4, 15.7, -16.1, 1.6, wall, 0.24);
    yardWall(b, m, 'z', 0.4, 15.7, 2.5, 1.6, wall, 0.24);
    yardWall(b, m, 'x', -16.2, 2.6, 0.4, 1.6, wall, 0.24);
    for (const x of [-5.7, -1.7]) m.box(x - 0.25, x + 0.25, 0, 2.3, 15.55, 16.05, P.claddingRed);
    m.box(-5.45, -3.75, 0.12, 1.9, 15.76, 15.84, P.doorBlue);
    b.group({ at: m.p(-1.95, 0, 15.7), rotY: m.r(-1.35) }, () => b.box(1.7, 1.78, 0.08, P.doorBlue, { at: [-m.s * 0.85, 0.12, 0], ...Q }));

    // the house: two floors in a frame, balcony, sunshades, stair tower and tanks
    const [x0, x1, z0, z1] = [-15.2, -7.0, 4.6, 12.6];
    const [f1, f2] = [3.3, 6.5];
    m.box(x0, x1, 0, f1, z0, z1, paint);
    const two = hero || trait(b, 'two') < 0.75;
    const top = two ? f2 : f1;
    if (two) m.box(x0, x1, f1, f2, z0, z1, tint(paint, 0.02));
    m.solid(x0, x1, z0, z1);
    // floor bands, and the balcony slab over the veranda
    m.box(x0 - 0.08, x1 + 0.08, f1 - 0.18, f1 + 0.04, z0 - 0.08, z1 + 1.5, P.concreteWhite);
    if (two) m.box(x0 - 0.12, x1 + 0.12, f2 - 0.05, f2 + 0.13, z0 - 0.12, z1 + 1.2, P.concreteWhite);
    for (const x of [x0 + 0.2, (x0 + x1) / 2, x1 - 0.2]) m.box(x - 0.15, x + 0.15, 0, top - 0.05, z1 + 1.1, z1 + 1.4, P.claddingRed);
    // the front in stone tiles below, painted above
    flats(b, [[0, 0, x1 - x0, 1.1]], P.claddingRed, m.p((x0 + x1) / 2, 0, z1), '+z', 0.015);
    flats(b, [[0, 0.36, x1 - x0, 0.03], [0, 0.72, x1 - x0, 0.03], ...Array.from({ length: 7 }, (_, i): [number, number, number, number] => [(i - 3) * 1.1, 0, 0.03, 1.1])], tint(P.claddingRed, 0.12), m.p((x0 + x1) / 2, 0, z1), '+z', 0.025);
    door(b, m, -9.6, z1 + 0.02, '+z', P.oak, 1.05, 2.1);
    casement(b, 1.3, 1.2, P.concreteWhite, m.p(-13.1, 1.15, z1), '+z', { bars: 3 });
    if (two) {
      m.box(-10.1, -9.1, f1 + 0.04, f1 + 2.15, z1, z1 + 0.05, P.oak);
      casement(b, 1.3, 1.2, P.concreteWhite, m.p(-13.1, f1 + 1.0, z1), '+z', { bars: 3 });
      // the balcony rail
      m.box(x0, x1, f1 + 0.85, f1 + 0.93, z1 + 1.36, z1 + 1.44, P.stainless);
      m.box(x0, x1, f1 + 0.45, f1 + 0.5, z1 + 1.38, z1 + 1.42, P.stainless);
      for (const e of [x0 + 0.04, x1 - 0.04]) m.box(e - 0.04, e + 0.04, f1 + 0.85, f1 + 0.93, z1, z1 + 1.4, P.stainless);
    }
    for (const [x, f] of [[x0, '-x'], [x1, '+x']] as const) for (const yy of two ? [1.15, f1 + 1.0] : [1.15]) {
      casement(b, 1.1, 1.15, P.concreteWhite, m.p(x, yy, 8.2), m.f(f), { bars: 3 });
      const o = f === '-x' ? -0.55 : 0;
      m.box(x + o, x + o + 0.55, yy + 1.3, yy + 1.38, 7.4, 9, P.concreteWhite);
    }
    for (const yy of two ? [1.15, f1 + 1.0] : [1.15]) for (const x of [-13.2, -9.2]) casement(b, 0.9, 1.0, P.concreteWhite, m.p(x, yy, z0), '-z', { bars: 3 });
    if (hero || trait(b, 'raw') < 0.5) {
      // the back never got its plaster
      flats(b, [[0, 0, x1 - x0, 1.0], [0, f1 + 0.04, x1 - x0, 0.9], [-3.4, 1, 1.0, 2], [3.4, 1, 1.0, 2]], wall, m.p((x0 + x1) / 2, 0, z0), '-z', 0.012);
      courses(b, x1 - x0, 1.0, 0.3, wall, m.p((x0 + x1) / 2, 0, z0 - 0.012), '-z', 'back', 5, [0.24, 0.08]);
    }
    const [a, c] = m.s > 0 ? [x0, x1] : [-x1, -x0];
    parapet(b, a, c, z0, z1 + 1.15, top + 0.12, 0.8, tint(paint, 0.03), ['+x', '-x', '+z', '-z'], 0.14);
    m.flat([[x0, x1, z0, z1 + 1.1]], top + 0.14, tint(P.cementPatch, 0.12));
    m.box(-14.9, -12.4, top + 0.12, top + 2.5, 5, 8, trim);
    m.box(-15.1, -12.2, top + 2.5, top + 2.62, 4.8, 8.2, P.concreteWhite);
    m.box(-13.9, -13.1, top + 0.14, top + 2.0, 8, 8.04, P.oak);
    tank(b, m.p(-9.7, top + 0.14, 6.2), 0.6, 0.6);
    if (hero || trait(b, 'tank') < 0.6) tank(b, m.p(-8.1, top + 0.14, 6.2), 0.55, 0.6, trait(b, 'white') < 0.3 ? P.cladWhite : P.sintexBlack);
    dish(b, m.p(-13.4, top + 2.62, 6.2), m.r(2.4));
    if (trait(b, 'wash') < 0.7) washing(b, m.p(-11.6, top + 1.7, 11.4), m.p(-7.6, top + 1.7, 11.4), 'cloth', 3);
    // tube light in the veranda
    m.box(-11.9, -10.8, 2.6, 2.7, z1 + 0.02, z1 + 0.1, P.windowLit);
    b.light(m.p(-11.4, 0, z1 + 1.6), 3, 0xe8f2ff);

    // the shed: brick piers, an iron roof, a trough; buffaloes, chaff cutter, milk can
    const [sx0, sx1] = [-5.6, 2.2];
    b.extrude([[-2.3, 2.85], [2.4, 2.3], [2.4, 2.36], [-2.3, 2.91]], sx1 - sx0 + 0.3, oneOf(b, 'sheet', [P.giSheet, P.giSheet, P.giSheetRust]), { at: m.p((sx0 + sx1) / 2, 0, 2.9), rotY: -Math.PI / 2, ...Q });
    for (const x of [sx0 + 0.2, (sx0 + sx1) / 2, sx1 - 0.2]) m.box(x - 0.17, x + 0.17, 0, 2.38, 4.7, 5.0, wall);
    m.box(sx0, sx1, 0, 2.8, 0.66, 0.86, wall);
    m.box(sx0 + 0.3, sx1 - 0.3, 0, 0.65, 0.9, 1.6, P.cementPatch);
    const nb = hero ? 3 : 1 + Math.floor(trait(b, 'nb') * 2);
    for (let i = 0; i < nb; i++) buffalo(b, m.p(-4.5 + i * 2.2, 0.05, 3.1), m.r(Math.PI + (trait(b, `t${i}`) - 0.5) * 0.5), i === 1);
    m.solid(sx0, sx1, 0.6, 1.6);
    const C = new Soup();
    C.spoked(0, 1.0, 0, 0.62, hero ? 10 : 7, hero ? 5 : 4);
    C.box(-0.05, 0.75, 0.75, 1.0, -0.14, 0.14);
    for (const z of [-0.2, 0.2]) C.box(0.05, 0.13, 0, 0.8, z - 0.04, z + 0.04, false);
    C.add(b, P.doorGreen, m.p(-5.2, 0.05, 7.2), m.s > 0 ? 0 : Math.PI);
    b.cyl(0.2, 0.5, P.stainless, { at: m.p(-3.6, 0.05, 6.4), segs: 7, rTop: 0.13, ...Q });
    if (hero || trait(b, 'bit') < 0.5) bitaura(b, m, 1, 8.2, 2.4);
    if (trait(b, 'stack') < 0.75) stack(b, m.p(-14.2, 0, 2.6), 1.2, 2.5, P.thatch);
    else neem(b, 6.5, m.p(-10.6, 0, 2.6), { detail: 0, seed: b.seed });

    // tractor, trolley, motorcycle
    const drive = hero ? 0 : trait(b, 'park');
    if (drive < 0.45) tractor(b, m.p(-2.4, 0.07, 12), m.r(hero ? 0.12 : 0), oneOf(b, 'tractor', [P.hoardingRed, P.cladBlue, P.marigold]));
    if (drive > 0.35 && drive < 0.8) trolley(b, m.p(0.9, 0.05, 11.6), 0, tint(P.doorBlue, 0.08), trait(b, 'load') < 0.4 ? P.rajBrick : undefined);
    if (hero || drive > 0.6) scooter(b, m.p(-6.1, 0.07, 14.3), m.r(1.2), oneOf(b, 'bike', [P.black, P.hoardingRed, P.steel]));

    // the strip for sale: stones on a grid, a scraped lane, one plot walled with bricks beside it
    const [px0, px1, pz0, pz1] = [4.2, 15.8, 0.6, 15.6];
    m.flat([[3.3, 16.4, 0.2, 16.3]], 0.03, mix(P.grassDry, P.dungFloor, 0.55));
    m.flat([[9.0, 11.0, pz0, HALF]], 0.045, tint(P.dungFloor, 0.07));
    const N = new Soup();
    const R = new Soup();
    for (const x of [8.8, 11.2]) for (let i = 0; i < 4; i += hero ? 1 : 3) {
      const z = pz0 + ((pz1 - pz0) * i) / 3;
      const [q] = m.p(x, 0, z);
      N.box(q - 0.1, q + 0.1, 0, 0.6, z - 0.1, z + 0.1, false);
      R.box(q - 0.11, q + 0.11, 0.5, 0.72, z - 0.11, z + 0.11);
    }
    N.add(b, P.limewash);
    R.add(b, P.sindoor);
    const sold = hero ? 1 : Math.floor(trait(b, 'sold') * 6);
    const [wx0, wx1] = sold % 2 ? [11.35, px1 - 0.1] : [px0 + 0.1, 8.65];
    const step = (pz1 - pz0) / 3;
    const wz0 = pz0 + step * Math.floor(sold / 2) + 0.15;
    const wz1 = wz0 + step - 0.3;
    for (const [i, j, k, l] of [[wx0, wx1, wz0, wz0 + 0.24], [wx0, wx1, wz1 - 0.24, wz1], [wx0, wx0 + 0.24, wz0, wz1], [wx1 - 0.24, wx1, wz0, wz1]]) m.box(i, j, 0, 1.15, k, l, tint(P.brickOrange, -0.02));
    m.box(wx0 + 1.2, wx0 + 2.6, 0, 0.6, wz0 + 1.6, wz0 + 2.5, P.brickOrange);
    b.cone(1.0, 0.55, P.riverSand, { at: m.p(wx1 - 1.3, 0, wz1 - 1.4), segs: 7, ...Q });

    // the fields behind: wheat to the wall, and in a corner of some the mast, or by the lane a hoarding
    edge(b, m, -5.8, -1.6);
    channel(b, m, 'x', [-16, 12], -0.6, 0.4, 0.22, tint(P.cementPatch, 0.08));
    m.box(11.4, 12.6, 0, 1.3, -1.2, 0, P.concrete);
    b.beam(m.p(11.5, 0.9, -0.6), m.p(10.9, 0.9, -0.6), 0.16, 0.16, P.tarpBlue, Q);
    const kind = hero ? 0 : trait(b, 'landmark');
    const hasMast = kind < 0.25;
    const ks: Crop[] = hero ? ['wheat', 'mustard', 'wheat', 'fodder'] : ['wheat', ...crops(b, 'back', ['mustard', 'fodder', 'cotton', 'wheat', 'gram'], 3)];
    const w = (HALF * 2 - 1.2) / 4;
    ks.forEach((k, i) => {
      const u = -HALF + 0.6 + w * i;
      crop(b, m, [u + 0.25, u + w - 0.25, i === 3 && hasMast ? -9.6 : -16.1, -1.4], k, b.seed * 5 + i);
      if (i) bunds(b, m, [[u, -16.1, u, -1.4]], 0.14, 0.45);
    });
    if (hasMast) {
      m.flat([[9.4, 16.2, -16.2, -9.9]], 0.04, tint(P.cementPatch, 0.1));
      mast(b, m.p(13.6, 0, -13.4), 22);
      b.collider(2.8, 5, { at: m.p(13.6, 0, -12.4) });
    } else if (kind < 0.65) {
      const [hx, hz] = [12.6, 16.0];
      for (const e of [-2.2, 2.2]) b.cyl(0.12, 5.8, P.steel, { at: m.p(hx + e, 0, hz - 0.12), segs: 5, ...Q });
      m.box(hx - 3, hx + 3, 2.7, 5.9, hz - 0.06, hz + 0.06, P.hoardingYellow);
      const at = m.p(hx, 2.7, hz + 0.06);
      flats(b, [[0, 0, 6, 0.8]], P.hoardingRed, at, '+z', 0.012);
      flats(b, [[-1.6, 1.1, 1.9, 0.5], [-0.9, 1.1, 1.1, 1.4], [-1.7, 1.6, 0.9, 1.3]], P.white, at, '+z', 0.012);
      flats(b, [[-1.6, 1.25, 1.6, 0.18], [-1.7, 2.2, 0.6, 0.3], [-0.9, 1.9, 0.7, 0.3]], P.cladBlue, at, '+z', 0.02);
      flats(b, [[1.5, 1.2, 1.7, 1.7]], mix(P.wheatGreen, P.white, 0.2), at, '+z', 0.012);
    }
    // the current: a pole at the lane
    const pole = m.p(3.0, 0, 16.2);
    b.cyl(0.13, 7.2, P.concrete, { at: pole, segs: 5, rTop: 0.09, ...Q });
    wire(b, [pole[0], 6.9, pole[2]], m.p(x1, top - 0.3, z1 + 0.4), 0.7);
    wire(b, [pole[0], 6.9, pole[2]], m.p(11.6, 1.4, -0.4), 0.5);
  },
};
