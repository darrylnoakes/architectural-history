import { P, buffalo, donkey, mix, satelliteDish, tint, type BuildingDef } from '@ah/kit';
import { bench, door, flats, heap, jar, logEnds, maybe, oneOf, oven, patches, slits, stalks, trait, type Rect } from '../home/shared';
import { E, Q, Soup, canal, crop, land, mound, plan, sacks, tractor } from './shared';

/** 1960 to about 2005: the state's store and tractors beside a farmer's old house. */
export const reformFarm: BuildingDef = {
  id: 'reform-farm',
  name: 'Land-reform cooperative',
  style: 'State modern of the 1950s and 1960s',
  date: 'c. 1960',
  summary:
    'The law of 9 September 1952 allowed one owner no more than 200 feddans, about 84 hectares. The limit was cut to 100 in 1961 and to 50 in 1969. The estates of the royal family were among the first to be taken. The land was sold in small lots to tenants, who paid by instalments and had to join a cooperative. ' +
    'This is its yard: a store and office in brick and concrete, painted yellow with a green band, a shed for tractors that no single farmer could buy, and a diesel pump on a lined canal. The cooperative lent money, gave out seed and fertiliser, laid down what each block of fields should grow, and took the cane or the cotton. ' +
    'The farmer beside it still lives in a mud house on its little mound. After the summer of 1964 the flood no longer came, and nobody needed a mound again.',
  materials: ['fired brick and cement render', 'reinforced concrete', 'corrugated iron', 'mud brick in the old house'],
  lookFor: [
    { label: 'Store and office', note: 'Flat concrete roof, a platform at the height of a lorry’s floor, and a plain plan of the kind the state repeated from village to village.', at: [-9, 4.2, -6.6] },
    { label: 'Tractor shed', note: 'Three open bays on concrete posts. Members hired the tractor by the hour.', at: [3.6, 3.9, -7.8] },
    { label: 'Diesel pump', note: 'One engine lifts in a morning what a saqiya lifts in days.', at: [7.6, 2.8, -3.2] },
    { label: 'Fertiliser sacks', note: 'From 1960 a factory at Aswan made nitrate with electricity from the old dam. The fields needed it more when the silt stopped coming.', at: [-12.0, 1.75, -6.95] },
    { label: 'The old house', note: 'Mud brick and palm logs, no different from its grandfather. It stays until a son has money for concrete.', at: [-10.8, 3.2, 7.15] },
  ],
  modelledOn: 'Generic, from the cooperative yards built in many villages after 1952. The names of the estates divided first on this stretch are not given, for want of a sure source.',
  revisions: [
    { year: 1985, note: 'By 1985 there is electric light. The lines from the High Dam reached most villages in the 1970s and early 1980s. A radio mast stands on the office roof, and an electric lamp on a pole lights the yard.' },
    { year: 1998, note: 'In the late 1990s satellite dishes appear, on the mud house as soon as on the office. By then the cooperative has lost most of its powers: farmers may sow and sell nearly what they like, though cane still goes to the state’s sugar factories at a fixed price.' },
  ],
  build(b) {
    const m = plan(b);
    const power = b.since(1985);
    const pale = oneOf(b, 'pale', [mix(P.pwdYellow, P.stuccoIvory, 0.5), mix(P.khedivalOchre, P.stuccoIvory, 0.6), mix(P.pwdYellow, P.stuccoIvory, 0.7)]);
    const green = P.shutterGreenNile, mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.4), P.mudBrickPale]);
    land(m, mix(P.floodSilt, P.earth, 0.72));
    m.flat([[-16.6, 9.0, -16.6, -0.9], [-4.4, -1.6, -0.9, E]], 0.05, tint(mix(P.desertGravel, P.earth, 0.4), 0.02));

    // ---- the store and office
    const [x0, x1, z0, z1, H] = [-15.6, -3.2, -14.4, -8.2, 4.0];
    m.box(x0, x1, 0, H, z0, z1, pale);
    m.box(x0 - 0.45, x1 + 0.45, H, H + 0.28, z0 - 0.4, z1 + 1.7, P.concrete);
    m.solid(x0, x1, z0, z1 + 1.8);
    const front = (rects: Rect[], color: number, off: number, o = {}) => b.group({ at: [0, 0, z1] }, () => flats(b, rects.map(([x, y, w, h]): Rect => [m.s * x, y, w, h]), color, off, o));
    const mid = (x0 + x1) / 2, L = x1 - x0;
    front([[mid, 1.0, L, 0.75]], green, 0.015);
    b.group({ at: [0, 0, z0], rotY: Math.PI }, () => { flats(b, [[-m.s * mid, 1.0, L, 0.75]], green, 0.015); flats(b, [-14, -11, -8, -5].map((x): Rect => [-m.s * x, 2.5, 1.1, 0.7]), P.windowDark, 0.03, { glow: false }); });
    for (const [x, a] of [[x0, -1], [x1, 1]] as const) b.group({ at: m.p(x, 0, (z0 + z1) / 2), rotY: m.r((a * Math.PI) / 2) }, () => flats(b, [[0, 1.0, z1 - z0, 0.75]], green, 0.015));
    // the platform, with its sacks; two store doors, the office door and windows with shutters
    m.box(x0, -7.2, 0, 0.95, z1, z1 + 1.8, P.concreteRaw);
    m.box(-7.2, -6.2, 0, 0.48, z1, z1 + 1.8, P.concreteRaw);
    front([[-13.6, 0.95, 1.9, 2.3], [-10.2, 0.95, 1.9, 2.3]], green, 0.03);
    front([-13.6, -10.2].flatMap((x): Rect[] => [[x, 0.95, 0.05, 2.3], [x, 2.0, 1.9, 0.08]]), tint(green, -0.08), 0.045);
    front([[-6.9, 0, 1.0, 2.2]], P.oakDark, 0.03);
    front([[-4.7, 1.25, 1.2, 1.2]], P.windowDark, 0.03, power ? {} : { glow: false });
    front([[-5.6, 1.2, 0.6, 1.3], [-3.8, 1.2, 0.6, 1.3]], tint(green, 0.06), 0.045);
    for (const x of [x0 + 0.3, -9.4, x1 - 0.3]) m.box(x - 0.13, x + 0.13, 0, H, z1 + 1.3, z1 + 1.56, P.concrete);
    sacks(b, m, -12.6, z1 + 0.9, 0.95, 3, b.variant === 0 ? 3 : 1 + Math.floor(trait(b, 'sacks') * 3), 0xe6e2d2);
    // the noticeboard: papers without writing
    for (const x of [-2.4, -0.5]) m.box(x - 0.05, x + 0.05, 0, 2.15, -6.05, -5.95, green);
    m.box(-2.5, -0.4, 0.95, 2.1, -6.02, -5.94, tint(P.cream, 0.02));
    b.group({ at: [0, 0, -5.93] }, () => { flats(b, [[-1.95, 1.2, 0.5, 0.66], [-1.0, 1.35, 0.7, 0.5]].map(([x, y, w, h]): Rect => [m.s * x, y, w, h]), P.white, 0.01); flats(b, [[-1.95, 1.6, 0.36, 0.05], [-1.95, 1.45, 0.36, 0.05], [-1.0, 1.65, 0.5, 0.05]].map(([x, y, w, h]): Rect => [m.s * x, y, w, h]), P.hajjBlue, 0.02); });

    // ---- the tractor shed: three bays
    const [s0, s1] = [-1.4, 8.6];
    m.box(s0, s1, 0, 3.4, -14.4, -14.15, pale);
    for (const [a, c] of [[s0, s0 + 0.25], [s1 - 0.25, s1]]) m.box(a, c, 0, 3.4, -14.15, -8.4, pale);
    m.box(s0 - 0.3, s1 + 0.3, 3.4, 3.65, -14.7, -7.9, P.concrete);
    for (const x of [s0 + 0.13, 1.93, 5.27, s1 - 0.13]) m.box(x - 0.16, x + 0.16, 0, 3.4, -8.6, -8.28, P.concreteRaw);
    m.box(s0, s1, 3.0, 3.4, -8.56, -8.32, green);
    m.solid(s0, s1, -14.4, -14.1);
    m.flat([[s0 + 0.3, s1 - 0.3, -14.1, -8.3]], 0.07, tint(P.concreteRaw, -0.08));
    const red = oneOf(b, 'tractor', [P.brickRed, P.hajjBlue, 0x3f6a45]);
    tractor(b, m.p(0.4, 0.07, -10.6), m.r(0.05), red);
    // a disc plough and drums in the other bays
    const D = new Soup();
    for (let i = 0; i < 4; i++) D.wheel(m.s * 3.6 + (i - 1.5) * 0.45, 0.42, -10.4 + i * 0.3, 0.36, 0.05, 8);
    D.box(m.s * 3.6 - 0.9, m.s * 3.6 + 0.9, 0.75, 0.87, -10.1, -9.95);
    b.loose(() => D.add(b, P.rust));
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.cyl(0.3, 0.88, i === 1 ? P.hajjBlue : P.rust, { at: m.p(6.3 + i * 0.68, 0.07, -13.2 + (i % 2) * 0.4), segs: 8, ...Q });
    });

    // ---- the lined canal and the diesel pump under a tin roof
    canal(b, m, 'z', [-E, E], 10.6, 1.2, 0.55, P.concreteRaw, 0.22);
    m.box(6.5, 8.7, 0, 0.18, -4.4, -2.0, P.concreteRaw);
    const I = new Soup();
    const px = (a: number, c: number): [number, number] => m.lim(a, c);
    I.box(...px(7.0, 8.0), 0.18, 0.85, -3.7, -2.7).box(...px(7.15, 7.65), 0.85, 1.3, -3.5, -2.9).box(...px(7.2, 7.3), 1.3, 2.9, -3.25, -3.15);
    I.wheel(m.s * 6.85, 0.62, -3.2, 0.45, 0.1, 10);
    I.add(b, 0x4d6a58);
    b.beam(m.p(8.0, 0.55, -3.2), m.p(8.9, 1.0, -3.2), 0.24, 0.24, P.rust, Q);
    b.beam(m.p(8.8, 1.0, -3.2), m.p(10.3, 0.62, -3.2), 0.24, 0.24, P.rust, Q);
    for (const [x, z] of [[6.6, -4.3], [8.6, -4.3], [6.6, -2.1], [8.6, -2.1]]) m.box(x - 0.04, x + 0.04, 0.18, z < -3 ? 2.55 : 2.25, z - 0.04, z + 0.04, P.steel);
    const R = new Soup();
    const [r0, r1] = m.lim(6.3, 8.9);
    R.quad([r0, 2.6, -4.6], [r1, 2.6, -4.6], [r1, 2.24, -1.8], [r0, 2.24, -1.8]);
    R.add(b, P.giSheetRust);

    // ---- the farmer's house on what is left of the mound
    mound(b, m, -15.6, -5.6, 2.2, 9.6, 0.5, mix(P.earth, P.desertSand, 0.4), () => {
      const house = m.block(-15.2, -8.2, 2.6, 7.0, 3.0, mud, { key: 'house' });
      const side = m.block(-8.2, -5.9, 2.7, 6.4, 2.4, tint(mud, -0.03), { key: 'side' });
      m.solid(-15.2, -5.9, 2.6, 7.0);
      m.face(house, '+z', (u) => {
        flats(b, [[u(-10.8), 0, 2.4, 2.4]], oneOf(b, 'wash', [tint(P.hajjBlue, 0.1), P.limewashNile, tint(P.doorTurquoise, 0.18)]), 0.02);
        door(b, u(-10.8), 0, 1.0, 1.9, { leaf: P.oakDark, jamb: P.limewashNile, lintel: P.palmLog, jw: 0.18 });
        slits(b, [[u(-13.6), 1.4, 0.6, 0.7]], 3);
        logEnds(b, Math.min(u(-14.6), u(-8.8)), Math.max(u(-14.6), u(-8.8)), 2.4, 1.1);
      });
      m.face(side, '+z', (u) => door(b, u(-7), 0, 0.95, 1.65, { jamb: tint(mud, 0.04), lintel: P.palmLog, jw: 0.18 }));
      m.face(house, '-z', (u) => { slits(b, [[u(-12.6), 1.9, 0.4, 0.34], [u(-9.8), 1.9, 0.4, 0.34]], 1); patches(b, [[u(-11.2), 0.4, 2.2, 1]], tint(mud, -0.06)); });
      m.face(house, '-x', (u) => patches(b, [[u(4.6), 0.4, 2.0, 1]], tint(mud, -0.06)));
      bench(b, ...m.lim(-15, -12.4), 7.05, 7.6, 0.42, tint(mud, 0.04));
      stalks(b, m.p(-12.8, house.roof, 4.6), 2.6, 5, tint(P.wheatStubble, -0.03), 0.1);
      oven(b, m.p(-6.6, 0, 8.4), 0.52, m.r(0.6), tint(P.mudBrickEgypt, -0.05), true);
      jar(b, m.p(-9.4, 0, 7.5), 0.26, P.terracotta, 1.4);
      if (!power) { m.box(-9.75, -9.55, 1.95, 2.2, 7.0, 7.2, P.windowLit); b.light(m.p(-9.7, 0, 7.8), 2.6, 0xffb060); }
      if (b.since(1998)) satelliteDish(b, m.p(-9.2, house.roof, 5.4), m.r(0.9), { r: 0.5, h: 1.0 });
    });
    const herd = b.variant === 0 ? 0 : Math.floor(trait(b, 'herd') * 3);
    if (herd !== 1) buffalo(b, m.p(-7.6, 0.05, 0.6), m.r(1.4));
    if (herd !== 2) donkey(b, m.p(-4.9, 0.05, 11.2), m.r(0.3), { panniers: P.berseemGreen });
    if (maybe(b, 'chaff', 0.6)) heap(b, m.p(-14.2, 0.05, -2.6), 1.2, 1.1, P.wheatStubble);

    // ---- the fields, each block under one crop
    crop(b, m, [12.3, 16.5, -16.5, 16.5], 'cane');
    const swap = !maybe(b, 'swap', 0.5);
    crop(b, m, [-1.2, 8.8, 7.0, 16.5], swap ? 'wheat' : 'maize');
    crop(b, m, [-1.2, 8.8, -0.5, 6.4], swap ? 'maize' : 'clover');
    crop(b, m, [-16.5, -5.4, 11.8, 16.5], oneOf(b, 'plot', ['greens', 'clover', 'beans'] as const));

    // ---- electricity: a lamp on a pole, one over the platform, the mast
    if (power) {
      m.box(-3.05, -2.85, 0, 6.6, -4.2, -4.0, P.concreteRaw);
      b.beam(m.p(-2.95, 6.3, -4.1), m.p(-2.95, 6.55, -2.9), 0.07, 0.07, P.steel, Q);
      m.box(-3.08, -2.82, 6.42, 6.54, -3.1, -2.5, P.windowLit);
      b.light(m.p(-2.95, 0, -2.8), 5, 0xf2f6ff);
      m.box(-11.9 - 0.6, -11.9 + 0.6, 3.75, 3.83, z1 + 0.05, z1 + 0.15, P.windowLit);
      b.light(m.p(-11.9, 0.95, z1 + 1), 2.6, 0xf2f6ff);
      const M = new Soup(), mx = m.s * -5.2, mz = -11.6, y0 = H + 0.28;
      M.box(mx - 0.06, mx + 0.06, y0, y0 + 6.4, mz - 0.06, mz + 0.06);
      for (const y of [4.6, 5.6]) M.box(mx - 0.7, mx + 0.7, y0 + y, y0 + y + 0.05, mz - 0.03, mz + 0.03);
      for (const [dx, dz] of [[1.8, 1.8], [-1.8, 1.8], [0, -2.2]]) M.quad([mx - 0.015, y0 + 5, mz], [mx + 0.015, y0 + 5, mz], [mx + dx + 0.015, y0, mz + dz], [mx + dx - 0.015, y0, mz + dz]);
      M.add(b, P.steel);
    }
  },
};
