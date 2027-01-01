import { P, citrusTree, coach, donkey, eucalyptus, mix, spread, tint, type BuildingDef, type WallOpening } from '@ah/kit';
import { DARK, Q, horse, table } from './shared';

/* The house stands at the left, its middle at (HX, HZ); the stable yard is at the right. The road is at +Z. */
const HX = -9.6, HZ = -4, W = 18, D = 12, H = 7.9, F = 4;
const FX = HZ + D / 2; // front wall

export const coachHotel: BuildingDef = {
  id: 'coach-hotel',
  name: 'Hotel on the carriage road',
  style: 'Late Ottoman, European plan',
  date: 'about 1872',
  summary:
    'The road from Jaffa to Jerusalem was made fit for carriages between 1867 and 1869, in time for the visit of the Austrian emperor. The journey took about twelve hours or more, and many travellers broke it at Ramla, about halfway across the plain. ' +
    'So the walled khan gives way to a house that looks out at the road: large windows, a veranda, a dining room and separate bedrooms with beds. ' +
    'The walls are the stone of the country. The sawn timber, window glass, iron and red tiles came by ship.',
  materials: ['squared limestone', 'imported roof tiles', 'sawn pine', 'window glass', 'painted shutters'],
  modelledOn:
    'Generic. German settlers of the Temple Society kept a hotel at Jaffa from about 1870 and ran an omnibus to Jerusalem. Baedeker’s guide of 1876 names an inn at Ramla, Bohnenberger’s, kept by one of them, with room for ten to fifteen guests; the guide of 1894 names Reinhardt’s Hotel. This house is not drawn from either. A government inn for the same traffic, built in 1869 or the early 1870s, still stands at Bab al-Wad, where the road enters the hills.',
  influences: ['templers', 'marseilles-tiles'],
  revisions: [
    { year: 1892, note: 'The railway from Jaffa to Jerusalem opened in this year and few travellers now came by road. One carriage is left, half the yard has become a garden, and eucalyptus trees, new to the country, stand behind the house.' },
  ],
  lookFor: [
    { label: 'Red tile roof', note: 'Interlocking tiles on light sawn rafters need no vault below them. In 1872 a roof like this was still a rare sight on the plain.', at: [HX, 10.6, HZ + 1.2] },
    { label: 'Shutters', note: 'Slatted wooden shutters keep out the sun and let in the breeze. Window glass was new to most of the town.', at: [HX - 7, 6.2, FX + 0.3] },
    { label: 'Veranda with a vine', note: 'Guests wait here for the horses to be changed. The posts are timber, which older buildings here could seldom afford.', at: [HX - 4, 2.9, FX + 3.3] },
    { label: 'Dining room', note: 'Tall glazed doors open to the veranda. Dinner, at a set hour, was part of the price.', at: [HX + 5.6, 2, FX + 0.2] },
    { label: 'Stable with a hay loft', note: 'Horses below, fodder above, lifted in through the door in the gable.', at: [9, 4.6, -7.9] },
  ],
  build(b) {
    const stone = P.mizziLimestone, trim = P.melekeLimestone, green = P.doorGreenLevant, wood = tint(P.cedarBeam, 0.05), y1892 = b.since(1892);
    const yard = mix(P.hamraSoil, P.nariChalk, 0.55);
    b.box(38.6, 0.05, 32, yard, { ...Q });
    // ---- the house
    const win = (side: '+z' | '-z' | '+x' | '-x', x: number, y: number): WallOpening => ({ side, x, sill: y, w: 1.05, h: 1.85, shape: 'segmental', color: P.windowDark, reveal: 0.2 });
    const tall = (x: number, w = 1.3): WallOpening => ({ side: '+z', x, w, h: 2.75, shape: 'segmental', color: P.windowDark, reveal: 0.2 });
    const fx = [-7, -3.5, 0, 3.5, 7], sx = [-3.8, 0, 3.8];
    const ops: WallOpening[] = [
      { side: '+z', w: 1.5, h: 2.8, shape: 'segmental', color: green, reveal: 0.25, surround: trim }, win('+z', -7, 1.1), win('+z', -3.5, 1.1), tall(3.3), tall(5.4), tall(7.5),
      ...fx.map((x) => win('+z', x, F + 1)), ...fx.map((x) => win('-z', x, F + 1)), ...[-7, -3.5, 3.5, 7].map((x) => win('-z', x, 1.1)),
      { side: '-z', w: 1.1, h: 2.2, color: wood },
      ...(['+x', '-x'] as const).flatMap((s) => sx.flatMap((x) => [win(s, x, 1.1), win(s, x, F + 1)])),
    ];
    b.ashlar(W, H, D, stone, { at: [HX, 0, HZ], manner: 'block', course: 0.5, stones: 250, openings: ops, ...Q });
    // the bars of the dining room doors
    for (const x of [3.3, 5.4, 7.5]) { b.box(0.07, 2.6, 0.05, P.white, { at: [HX + x, 0, FX - 0.15], ...Q }); for (const y of [0.9, 1.8]) b.box(1.25, 0.06, 0.05, P.white, { at: [HX + x, y, FX - 0.15], ...Q }); }
    const shut = (x: number, y: number, z: number, rot: number) => b.group({ at: [x, y, z], rotY: rot }, () => { for (const s of [1, -1]) b.box(0.52, 1.75, 0.07, green, { at: [s * 0.82, 0, 0.06], ...Q }); });
    for (const x of fx) { shut(HX + x, F + 1, FX, 0); shut(HX + x, F + 1, HZ - D / 2, Math.PI); if (x < 0) shut(HX + x, 1.1, FX, 0); }
    for (const s of [1, -1]) for (const z of sx) for (const y of [1.1, F + 1]) shut(HX + s * W / 2, y, HZ + z, (s * Math.PI) / 2);
    b.box(W + 0.16, 0.18, D + 0.16, trim, { at: [HX, F - 0.1, HZ], ...Q }).box(W + 0.5, 0.22, D + 0.5, trim, { at: [HX, H, HZ], ...Q });
    b.hip(W + 1.1, D + 1.1, 3.4, P.marseillesTile, { at: [HX, H + 0.22, HZ], ridge: W - D });
    b.chimney(0.7, 2.6, 0.7, stone, { at: [HX + 5, H + 1.6, HZ - 2.4], ...Q });
    // ---- the veranda and its vine
    const vz = FX + 3.2;
    b.box(W, 0.3, 3.4, trim, { at: [HX, 0, FX + 1.7], ...Q });
    b.box(2.6, 0.16, 0.5, trim, { at: [HX, 0, FX + 3.6], ...Q });
    for (const x of spread(7, HX - W / 2 + 0.25, HX + W / 2 - 0.25)) {
      b.box(0.15, 2.7, 0.15, wood, { at: [x, 0.3, vz], ...Q });
      if (Math.abs(x - HX) > 0.5) for (const s of [1, -1]) b.beam([x, 2.4, vz], [x + s * 0.55, 2.95, vz], 0.08, 0.08, wood, Q);
    }
    b.box(W, 0.18, 0.18, wood, { at: [HX, 2.92, vz], ...Q });
    b.beam([HX, 3.72, FX + 0.05], [HX, 3.1, vz + 0.35], W + 0.3, 0.1, P.marseillesTile, Q);
    for (const s of [1, -1]) b.box(W / 2 - 1.8, 0.07, 0.07, wood, { at: [HX + s * (W / 4 + 0.8), 1.15, vz], ...Q });
    for (const [x, r] of [[-8.2, 0.7], [-7, 0.6], [-5.8, 0.72], [-4.5, 0.55], [-3.3, 0.5]] as const) b.blob(r, P.vineLeaf, { at: [HX + x, 2.95 + (r - 0.6) * 0.5, vz + 0.12], stretch: [1.25, 0.6, 0.6], ...Q });
    b.beam([HX - 8.6, 0, vz + 0.3], [HX - 8.1, 2.9, vz + 0.1], 0.13, 0.13, 0x6b5844, Q);
    table(b, [HX + 4.2, 0.3, FX + 1.7], P.white, wood, 3, 0.4);
    table(b, [HX + 7, 0.3, FX + 1.7], P.white, wood, 3, 1.3);
    // kerosene lamps, one by the door and one at the yard gate
    b.box(0.2, 0.32, 0.2, P.windowLit, { at: [HX + 1.15, 2.2, FX + 0.14], ...Q });
    b.light([HX + 0.6, 0.3, FX + 1.8], 3.6, 0xffc070);
    // a blank name board
    b.box(4.6, 0.7, 0.08, P.white, { at: [HX, 3.6, vz + 0.42], ...Q }).box(4.35, 0.5, 0.04, green, { at: [HX, 3.7, vz + 0.47], ...Q });
    // ---- the yard: wall, gate, stable
    const wz = 9.5, xr = 19.2, bz = -15.5;
    const gx = 9.2;
    b.box(gx - 2.1 - 0.4, 1.8, 0.45, stone, { at: [(gx - 2.1 - 0.4) / 2 - 0.2, 0, wz], ...Q }).box(xr - gx - 2.1, 1.8, 0.45, stone, { at: [(xr + gx + 2.1) / 2, 0, wz], ...Q });
    b.box(0.45, 1.8, wz - bz, stone, { at: [xr - 0.22, 0, (wz + bz) / 2], ...Q });
    b.box(0.45, 1.8, wz - FX, stone, { at: [-0.4, 0, (wz + FX) / 2], ...Q });
    b.box(xr + 18.6, 1.8, 0.45, stone, { at: [(xr - 18.6) / 2, 0, bz], ...Q }).box(0.45, 1.8, HZ - D / 2 - bz, stone, { at: [-18.4, 0, (HZ - D / 2 + bz) / 2], ...Q });
    for (const s of [1, -1]) {
      b.box(0.7, 2.7, 0.7, trim, { at: [gx + s * 2.2, 0, wz], ...Q }).box(0.9, 0.18, 0.9, trim, { at: [gx + s * 2.2, 2.7, wz], ...Q });
      b.box(0.1, 1.9, 1.9, green, { at: [gx + s * 1.9, 0.1, wz - 1.2], ...Q });
    }
    b.box(0.24, 0.36, 0.24, P.windowLit, { at: [gx - 2.2, 2.88, wz], ...Q });
    b.light([gx - 2, 0, wz + 1], 3.4, 0xffc070);
    const kx = 9, kz = -11.6, kw = 15, kd = 6.6, kh = 3.1;
    b.box(kw, kh + 1.5, kd, stone, { at: [kx, 0, kz], ...Q });
    b.gable(kw, kd, 1.9, P.marseillesTile, { at: [kx, kh + 1.5, kz], overhang: 0.35, wall: stone, thick: 0.12 });
    const kf = kz + kd / 2;
    for (const x of [-5.4, -1.8, 1.8]) b.panel(2.2, 2.5, DARK, { at: [kx + x, 0, kf], shape: 'segmental', depth: 0.03 }).box(2.1, 1.1, 0.08, wood, { at: [kx + x, 0, kf + 0.08], ...Q });
    b.panel(2.8, 2.9, green, { at: [kx + 5.4, 0, kf], shape: 'segmental', depth: 0.06 });
    // the loft: a dormer gable with a hoist
    b.box(2.3, 2.1, 1.2, stone, { at: [kx, kh, kf - 0.55], ...Q });
    b.gable(2.3, 2.6, 0.9, P.marseillesTile, { at: [kx, kh + 2.1, kf - 1.25], ridge: 'z', overhang: 0.25, wall: stone, thick: 0.1 });
    b.loose(() => { b.panel(1.3, 1.6, DARK, { at: [kx, kh + 0.25, kf + 0.05], depth: 0.03 }).box(1.1, 0.7, 0.35, P.barleyField, { at: [kx, kh + 0.27, kf + 0.1], ...Q }); });
    b.beam([kx, kh + 2.2, kf], [kx, kh + 2.2, kf + 1], 0.14, 0.14, wood, Q);
    for (const x of [-5, 0, 5]) b.panel(0.7, 0.6, DARK, { at: [kx + x, 2.5, kz - kd / 2], facing: '-z', depth: 0.03 });
    // the pump and its trough
    b.cyl(0.17, 1.35, P.iron, { at: [2.4, 0.05, -4], segs: 8, ...Q }).cone(0.22, 0.25, P.iron, { at: [2.4, 1.4, -4], segs: 8, ...Q });
    b.beam([2.4, 1.2, -4], [2.95, 1.05, -4], 0.09, 0.09, P.iron, Q).beam([2.4, 1.3, -4], [1.75, 0.6, -4], 0.05, 0.07, P.iron, Q);
    b.box(0.75, 0.55, 2.4, trim, { at: [3.2, 0.05, -4], ...Q }).box(0.5, 0.03, 2.1, P.water, { at: [3.2, 0.59, -4], ...Q });
    b.loose(() => { b.blob(1.2, P.barleyField, { at: [17, 0.5, -6.6], stretch: [1.1, 0.8, 1], ...Q }); });
    // ---- traffic, and the garden after the railway
    if (!y1892) {
      coach(b, [-7, 0.05, 11.7], Math.PI / 2);
      horse(b, [-1.6, 0.05, 11.7], Math.PI / 2, 0x4f3a2d);
      coach(b, [13.6, 0.05, 0.4], 2.4, { horses: false, color: 0x4d5a4c });
      horse(b, [5.2, 0.05, -4.4], -Math.PI / 2, 0x6b4a34);
      donkey(b, [7.6, 0.05, 3.4], 0.7, { panniers: true });
    } else {
      coach(b, [14.2, 0.05, -4.4], 2.7, { horses: false });
      b.box(8.4, 0.1, 7.2, P.hamraSoil, { at: [4.4, 0.04, 4.6], ...Q }).box(1, 0.05, 7.2, yard, { at: [4.4, 0.12, 4.6], ...Q });
      for (const [i, [x, z]] of ([[1.8, 2.4], [1.8, 5], [7, 2.4], [7, 5]] as const).entries()) citrusTree(b, 2.6, [x, 0.1, z], { seed: i + 3, fruit: i % 2 === 0 });
      b.lasting(() => { for (const x of [1, 2.2, 6.4, 7.6]) b.blob(0.42, x > 5 ? 0xc0606a : P.oliveLeaf, { at: [x, 0.35, 7.3], detail: 0, ...Q }); });
      eucalyptus(b, 12, [-14.5, 0, -13], { seed: 2 });
      eucalyptus(b, 13, [-5, 0, -13.2], { seed: 5 });
      donkey(b, [14.5, 0.05, 3.4], 0.7);
    }
    b.collider(W, D, { at: [HX, 0, HZ] }).collider(kw, kd, { at: [kx, 0, kz] }).collider(6.8, 0.5, { at: [3.1, 0, wz] }).collider(xr - gx - 2.1, 0.5, { at: [(xr + gx + 2.1) / 2, 0, wz] })
      .collider(0.5, wz - bz, { at: [xr - 0.22, 0, (wz + bz) / 2] }).collider(38, 0.5, { at: [0.3, 0, bz] });
  },
};
