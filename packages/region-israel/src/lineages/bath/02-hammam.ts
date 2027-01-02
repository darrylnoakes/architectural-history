import { P, cisternHead, donkey, mix, roofTank, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, barrel, bullseyes, bx, flats, floors, heap, oilLamp, parapet, pool, rounds, shell, solid, stones, wall } from './shared';

/*
 * Plan, with the lane at +Z. Front left the square changing hall under the big dome; beside it the
 * entrance passage, which turns twice; behind, the warm room; behind that the hot room between two
 * cells; at the back the boiler room. Down the right side the stokers' yard. The lane wall runs
 * across the whole front with one door in it. Cut open, the front halves of the domes and the roofs in
 * front of them are left off.
 */
const L = -13, M = -2.6, R = 3.6, YR = 13.4; // left wall, hall | passage, right wall, yard wall
const ZF = 15, ZH = 4.4, ZW = -1.4, ZB = -10.6, ZE = -14.6; // lane, hall | warm, warm | hot, hot | boiler, back
const T = 0.8, HH = 5.4, H = 3.7;
const HX = (L + M) / 2, HZ = (ZH + ZF) / 2, CX = (L + R) / 2, CZ = (ZW + ZB) / 2;
const DX = 0.7; // the street door
const GLASS = [0x4f9a86, 0x6f8fb0, 0xb9a35c];
const BACK = { start: Math.PI / 2, sweep: Math.PI }, FORE = { start: -Math.PI / 2, sweep: Math.PI };

export const hammam: BuildingDef = {
  id: 'hammam',
  name: 'Steam bath (hammam)',
  style: 'Mamluk, kept up under the Ottomans',
  date: 'about 1330',
  summary:
    'The Roman habit of the hot bath went on under Muslim rule, and al-Muqaddasi praised the baths of Ramla about 985, but nothing of them stands. This one is of the Mamluk centuries, when governors built baths and gave their rent to pay for a mosque or a school. ' +
    'It hides from the lane: a striped doorway in a blank wall is all there is to see. Behind it come a tall cool hall to undress and rest in, a crooked passage that keeps the heat in, a warm room and a hot one. ' +
    'There is no window. Light falls through round glasses set in the domes. Bathers wash with running water poured from bowls and do not sit in a common pool. Men and women came at different hours, and a towel hung at the door is said to have meant that the women were in.',
  materials: ['limestone', 'lime plaster', 'glass', 'marble (floors and basins)', 'clay pipes'],
  influences: ['mamluk-manner'],
  modelledOn:
    'The order of the rooms follows Hammam al-Ayn in Jerusalem, built in the 1330s beside the Cotton Merchants’ Market under the governor Tankiz and lately restored, at a smaller size and much simplified. That bath lies a few metres below its street, so that water could flow in; this one stands on level ground. No plan of a medieval bath at Lod or Ramla is known here. Remains of the Ottoman public bath of Lod, near Khan al-Hilu, were excavated in 2020; this model does not follow them.',
  revisions: [
    { year: 1700, note: 'About 1700 the domes are plastered afresh with lime. It has to be done every generation or so, because rain finds every crack.' },
    { year: 1930, note: 'By 1930 the bath has piped water, a tank on the roof and an electric lamp at the door. Families with a bathroom at home come less often.' },
    { year: 1960, note: 'By 1960 the bath is a store and the big dome has fallen in. Most of the people who bathed here were expelled in July 1948, on the Israeli army’s order. New flats have showers, and nobody has lit the furnace since.' },
  ],
  lookFor: [
    { label: 'Striped doorway', note: 'Courses of red and cream stone (ablaq) round a shallow recess, with a stone bench on each side. It is the only sign of the bath from the lane.', at: [DX, 4.3, ZF + 0.55] },
    { label: 'Changing hall', note: 'The largest and highest room, under a dome with a lantern. Bathers left their clothes on the raised benches and came back to rest and drink by the fountain.', at: [HX, 1.5, HZ] },
    { label: 'Dome with glass bull’s-eyes', note: 'Thick round glasses are set in the plaster in rings. They let in light, keep in steam, and nobody can look through them.', at: [CX, 6.55, CZ] },
    { label: 'Stoke hole', note: 'The fire heats a boiler, and its smoke runs under the floor of the hot room to a thin chimney.', at: [5.6, 1.0, -12.6] },
    { label: 'Heap of olive pressings', note: 'The dry cake of skins and stones left by the oil presses was a common fuel. It burns slowly and hot.', at: [10.6, 1.9, -8.6] },
  ],
  build(b) {
    const cut = b.cutaway, fresh = b.since(1700), piped = b.since(1930), store = b.since(1960);
    const stone = P.mizziLimestone, plain = tint(P.limePlasterLevant, -0.08), marble = P.marble, inner = P.limePlasterLevant;
    const worn = mix(P.vaultPlaster, P.concreteDark, 0.3);
    const dome = store ? mix(P.vaultPlaster, P.concreteDark, 0.42) : fresh ? P.vaultPlaster : worn;
    const roof = tint(dome, -0.05), floor = tint(P.melekeLimestone, -0.02);

    // ---- the lane wall, blank from end to end but for the door
    const door = { at: DX, w: 1.5, h: 2.9 };
    wall(b, 'x', ZF - T / 2, L, M, HH, T, stone);
    wall(b, 'x', ZF - T / 2, M, YR, H + 0.5, T, stone, [door]);
    stones(b, M - L, HH, stone, [HX, 0, ZF], '+z', 75);
    stones(b, YR - M, H + 0.5, stone, [(M + YR) / 2, 0, ZF], '+z', 85, [{ x: DX - (M + YR) / 2, w: 1.5, h: 2.9 }], 5);
    b.pishtaq(3.4, 5.2, 0.7, P.ablaqCream, {
      at: [DX, 0, ZF + 0.3], recessForm: 'trefoil', open: 2, openH: 4.2, recess: 0.55, stripes: P.ablaqRed, benches: stone,
      door: { w: 1.1, h: 2, color: store ? P.tinSheet : P.cedarBeam },
    });
    if (!store) b.box(0.95, 0.75, 0.05, 0xc9b8a4, { at: [DX, 1.35, ZF + 0.24], ...Q }); // the towel
    if (piped && !store) { b.sphere(0.13, P.windowLit, { at: [DX + 1.5, 3.1, ZF + 0.78], segs: 6, ...Q }); b.light([DX + 1.5, 0, ZF + 1.2], 3, 0xffe0b0); } else if (!store) oilLamp(b, [DX + 1.35, 2.3, ZF + 0.75], 2.2);
    if (store) flats(b, [[-1.7, 0, 2.4, 2.6]], P.tinSheet, [YR - 3, 0, ZF], '+z', 0.1);

    // ---- outer and cross walls
    wall(b, 'z', L + T / 2, ZH, ZF - T, HH, T, stone);
    wall(b, 'z', M, ZH, ZF - T, HH, T, stone, [{ at: 12.7, w: 1.2, h: 2.3 }, { at: 6.2, w: 1.1, h: 2.2 }]);
    wall(b, 'x', ZH, L, M + T / 2, HH, T, stone);
    wall(b, 'x', ZH, M + T / 2, R, H, T, stone, [{ at: 2.2, w: 1, h: 2 }]);
    wall(b, 'z', L + T / 2, ZB, ZH - T / 2, H, T, stone);
    wall(b, 'z', R - T / 2, ZB, ZF - T, H, T, stone);
    wall(b, 'x', ZW, L + T, R - T, H, 0.7, stone, [{ at: -7, w: 1, h: 2 }]);
    wall(b, 'x', ZB, L, R, H, T, stone);
    wall(b, 'x', 10, M + T / 2, R - T, H, 0.4, inner); // the passage doubles back behind this
    stones(b, ZF - ZH, HH, stone, [L, 0, HZ], '-x', 55, [], 7);
    stones(b, ZH - ZE, H, stone, [L, 0, (ZH + ZE) / 2], '-x', 60, [], 8);

    // ---- floors
    floors(b, [[L + T, R - T, ZB, ZF - 0.2]], 0.12, floor);

    // ---- roofs: flat terraces with the domes standing out of them
    parapet(b, L, M + T / 2, ZH - T / 2, ZF, HH, 0.55, stone, 0.35);
    parapet(b, M + T / 2, R, ZH, ZF, H, 0.5, stone, 0.3, 'lb');
    if (!cut) {
      bx(b, M + 0.1, R - 0.2, H, H + 0.15, ZH, ZF - 0.2, roof);
      // towels drying on the terrace
      if (!store) {
        b.sym((s) => b.cyl(0.05, 1.7, P.cedarBeam, { at: [0.6, H, 9 + s * 3.6], segs: 5, ...Q }));
        for (let i = 0; i < 5; i++) b.box(0.04, 0.9, 1, [0xe6dcc8, 0xc58c72, 0xe6dcc8, 0x8fa0ac, 0xe6dcc8][i], { at: [0.6, H + 0.75, 6.4 + i * 1.3], ...Q });
      }
    }
    hall(b, cut, store, dome, roof, marble, inner);

    // the warm room: a dome in the middle, the terrace each side
    const wz = (ZH + ZW) / 2 - 0.2;
    const terrace = (z0: number, z1: number, back: number) => {
      bx(b, L, R, H, H + 0.2, z0, back, roof);
      if (!cut) bx(b, L, R, H, H + 0.2, back, z1, roof);
    };
    terrace(ZW, ZH - T / 2, wz);
    terrace(ZB, ZW, CZ);
    small(b, CX, wz, 1.95, H + 0.2, dome, cut, [[0.5, 8], [1.0, 5]], store);
    small(b, CX, CZ, 2.75, H + 0.2, dome, cut, [[0.35, 10], [0.75, 8], [1.15, 4]], store);
    for (const x of [L + 2.35, R - 2.35]) small(b, x, CZ, 1.35, H + 0.2, dome, cut, [[0.55, 6], [1.1, 3]], store);
    parapet(b, L, R, ZB - T / 2, ZH - T / 2, H + 0.2, 0.35, stone, 0.3, 'fb');

    if (cut) {
      // the walls of the two cells, basins, the warm slab in the middle
      for (const x of [L + 4.1, R - 4.1]) wall(b, 'z', x, ZB + T / 2, ZW - 0.35, H - 0.3, 0.5, inner, [{ at: CZ, w: 1.1, h: 2.1 }], false);
      floors(b, [[L + T, R - T, ZB + 0.4, ZW - 0.35]], 0.14, marble);
      floors(b, [[CX - 0.35, CX + 0.35, CZ + 1.6, ZW - 0.4], [CX - 4, CX - 1.6, CZ - 0.35, CZ + 0.35], [CX + 1.6, CX + 4, CZ - 0.35, CZ + 0.35]], 0.16, P.ablaqRed);
      b.cyl(1.45, 0.45, P.ablaqRed, { at: [CX, 0.14, CZ], segs: 8, rotY: Math.PI / 8, ...Q });
      b.cyl(1.25, 0.08, marble, { at: [CX, 0.59, CZ], segs: 8, rotY: Math.PI / 8, ...Q });
      for (const [x, z] of [[CX - 2.6, ZB + 0.8], [CX + 2.6, ZB + 0.8], [L + 1.4, ZB + 0.8], [R - 1.4, ZB + 0.8]]) {
        b.box(1, 0.6, 0.65, marble, { at: [x, 0.14, z], ...Q });
        floors(b, [[x - 0.35, x + 0.35, z - 0.2, z + 0.2]], 0.76, P.water, { mat: 'glass' });
      }
      bx(b, L + T, L + T + 1.1, 0.12, 0.6, ZW + 0.4, ZH - 0.5, inner);
      bx(b, -1.6, R - T, 0.12, 0.6, ZW + 0.4, ZW + 1.3, inner);
      if (!store) oilLamp(b, [CX + 1.9, 2.1, ZB + 0.55], 2.4, 0.14);
    }
    stokers(b, stone, plain, roof, piped, store);
  },
};

/** The changing hall: benches round a fountain, and the big dome on its drum with a lantern. */
function hall(b: Builder, cut: boolean, store: boolean, dome: number, roof: number, marble: number, inner: number) {
  const r = 4.1, y = HH, k = 0.8, dy = y + 1.15;
  // the square under the drum: a flat roof with a hole as wide as the dome
  const q = r - 0.25;
  bx(b, L + 0.3, M, y, y + 0.2, ZH - 0.1, HZ - q, roof);
  if (!cut) bx(b, L + 0.3, M, y, y + 0.2, HZ + q, ZF - 0.3, roof);
  for (const [x0, x1] of [[L + 0.3, HX - q], [HX + q, M]]) { bx(b, x0, x1, y, y + 0.2, HZ - q, HZ, roof); if (!cut) bx(b, x0, x1, y, y + 0.2, HZ, HZ + q, roof); }
  const parts = cut ? [BACK] : [BACK, FORE];
  for (const p of parts) {
    b.lathe([[r + 0.3, 0], [r + 0.3, 1.05], [r - 0.05, 1.18]], tint(dome, -0.03), { at: [HX, y, HZ], segs: 4, ...p, ...Q });
    if (store) continue;
    shell(b, [HX, dy, HZ], r, k, dome, { ...p, segs: 9, eye: 0.85 });
    bullseyes(b, [HX, dy, HZ], r, k, [[0.4, 6], [0.8, 5]], GLASS, { ...p, size: 0.2 });
  }
  if (store) {
    // the dome has fallen: a broken rim of it, and the stones on the floor
    for (const [s, w, h] of [[2.2, 1.5, 2], [3.9, 0.9, 3], [5.3, 0.7, 1]]) b.lathe([[r, 0], [r * 0.95, 0.31 * r * k], [r * 0.81, 0.59 * r * k], [r * 0.6, 0.8 * r * k]].slice(0, h + 1) as [number, number][], dome, { at: [HX, dy, HZ], segs: 3, start: s, sweep: w, ...Q });
    heap(b, [HX - 1, 0.1, HZ - 1], 2.4, 1.1, P.fieldStone);
    for (const [x, z, h] of [[-10.6, 7, 1.1], [-9.3, 6.6, 0.9], [-10.4, 8.4, 0.8], [-4.8, 12.4, 1.2]]) b.box(1.1, h, 1.1, P.stockadeTimber, { at: [x, 0.12, z], ...Q });
  } else {
    // the lantern: eight sides, glazed, with its own little dome
    const ly = dy + r * k * 0.97;
    for (const p of parts) {
      b.lathe([[1.02, -0.05], [1.02, 0.07], [0.95, 0.07]], dome, { at: [HX, ly, HZ], segs: 4, ...p, ...Q });
      b.lathe([[0.95, 0.07], [0.95, 0.75]], P.windowDark, { at: [HX, ly, HZ], segs: 4, glow: false, ...p, ...Q });
      b.lathe([[0.95, 0.75], [1.05, 0.75], [1.05, 0.89], [0.9, 0.89]], dome, { at: [HX, ly, HZ], segs: 4, ...p, ...Q });
      shell(b, [HX, ly + 0.88, HZ], 0.95, 0.75, dome, { ...p, segs: 4 });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (cut && Math.cos(a) > 0.1) continue;
      b.box(0.14, 0.75, 0.14, dome, { at: [HX + Math.sin(a) * 0.94, ly, HZ + Math.cos(a) * 0.94], rotY: a, ...Q });
    }
  }
  if (!cut || store) return;
  const x0 = L + T, x1 = M - 0.4, z0 = ZH + 0.4, z1 = ZF - T, w = 1.7;
  const bench = (a: number, c: number, d: number, e: number) => { bx(b, a, c, 0.12, 0.8, d, e, inner); floors(b, [[a + 0.12, c - 0.12, d + 0.12, e - 0.12]], 0.82, P.ablaqRed); };
  bench(x0, x0 + w, z0, z1);
  bench(x0 + w, x1 - 2.4, z1 - w, z1);
  bench(x0 + w, x1 - 2.4, z0, z0 + w);
  for (const [x, z, c] of [[-11.4, 7, 0xe6dcc8], [-11.4, 10, 0x8fa0ac], [-8, 13.4, 0xc58c72], [-8.6, 5.6, 0xe6dcc8]]) b.box(0.6, 0.26, 0.5, c, { at: [x, 0.8, z], ...Q });
  b.cyl(1.3, 0.55, marble, { at: [HX + 0.3, 0.12, HZ], segs: 8, rotY: Math.PI / 8, ...Q });
  b.cyl(1.1, 0.03, P.water, { at: [HX + 0.3, 0.67, HZ], segs: 8, rotY: Math.PI / 8, mat: 'glass', ...Q });
  b.lathe([[0.16, 0], [0.12, 0.5], [0.5, 0.68], [0.4, 0.72], [0, 0.7]], marble, { at: [HX + 0.3, 0.67, HZ], segs: 8, ...Q });
  oilLamp(b, [HX, 2.6, z0 + 0.12], 3, 0.12);
}

/** A small dome on a low collar, its glasses in rings. */
function small(b: Builder, x: number, z: number, r: number, y: number, color: number, cut: boolean, rings: [number, number][], store: boolean) {
  for (const p of cut ? [BACK] : [BACK, FORE]) {
    b.lathe([[r + 0.2, 0], [r + 0.2, 0.3], [r - 0.05, 0.42]], tint(color, -0.03), { at: [x, y, z], segs: 4, ...p, ...Q });
    shell(b, [x, y + 0.38, z], r, 0.78, color, { ...p, segs: r > 2 ? 8 : 6 });
    bullseyes(b, [x, y + 0.38, z], r, 0.78, rings.map(([e, n]): [number, number] => [e, Math.ceil(n / 2)]), store ? [0x5c6a64] : GLASS, { ...p, size: r > 2 ? 0.19 : 0.15, glow: r > 2.5 && !store });
  }
}

/** Behind and beside: the boiler room, its stoke hole and chimney, the fuel, the well. */
function stokers(b: Builder, stone: number, plain: number, roof: number, piped: boolean, store: boolean) {
  // the boiler room under a barrel, set along the back, its mouth to the yard
  const y = 2.9;
  bx(b, L, R + 1.4, 0, y, ZE, ZB - T / 2, stone);
  solid(b, L, R + 1.4, ZE, ZB);
  b.group({ at: [(L + R + 1.4) / 2, 0, (ZE + ZB - 0.4) / 2], rotY: Math.PI / 2 }, () => barrel(b, 0, -(R + 1.4 - L) / 2, (R + 1.4 - L) / 2, y, ZB - 0.4 - ZE, 1.2, roof, { lid: true, n: 7 }));
  stones(b, R + 1.4 - L, y, stone, [(L + R + 1.4) / 2, 0, ZE], '-z', 80, [], 9);
  const fx = R + 1.4, fz = -12.6;
  rounds(b, [[0, 0, 2, 2.2]], 'arch', tint(stone, -0.12), [fx, 0, fz], '+x', 0.03);
  rounds(b, [[0, 0, 1.5, 1.85]], 'arch', P.black, [fx, 0, fz], '+x', 0.05);
  if (!store) {
    b.loose(() => {
      b.cone(0.4, 0.7, 0xe58a3c, { at: [fx + 0.12, 0.05, fz], segs: 6, glow: true, ...Q });
      b.light([fx + 1.2, 0.04, fz], 3.2, 0xff9440);
    });
  }
  b.cyl(0.42, 4.6, tint(plain, -0.05), { at: [R - 0.4, y + 0.7, -13.4], rTop: 0.32, segs: 8, ...Q });
  b.cyl(0.42, 0.2, stone, { at: [R - 0.4, y + 5.3, -13.4], segs: 8, ...Q });
  // the yard
  floors(b, [[R, YR - 0.2, ZE, ZF - T]], 0.03, tint(P.rendzinaSoil, -0.05));
  const press = mix(P.bark, P.black, 0.35);
  if (!store) {
    heap(b, [10.4, 0, -8.6], 2.5, 1.9, press);
    heap(b, [8.1, 0, -6.4], 1.3, 0.8, tint(press, 0.05));
    donkey(b, [7.4, 0, -3.2], 2.6, { panniers: press });
  } else for (const [x, z, h] of [[10.8, -9, 1.2], [9.4, -8.4, 1], [10.6, -7.4, 0.9]]) b.box(1.3, h, 1.3, P.stockadeTimber, { at: [x, 0, z], ...Q });
  heap(b, [7, 0, -9.6], 0.8, 0.35, P.concrete);
  // the cistern and a raised trough that feeds the bath
  cisternHead(b, [9.6, 0, 3.4], 0, { r: 0.7, trough: true });
  pool(b, R + 0.05, R + 1.7, 0.6, 4.6, 0, 2.1, plain, 0.25);
  solid(b, R, R + 1.7, 0.6, 4.6);
  // a fig-shaded corner by the lane wall, fenced off by the wall of the next house
  wall(b, 'x', 7.6, R, YR - 0.4, 2.6, 0.4, plain, [{ at: 6, w: 1.1, h: 2 }]);
  b.box(1.05, 1.95, 0.1, P.cedarBeam, { at: [6, 0.03, 7.6], ...Q });
  b.tree(4.2, { at: [9.6, 0, 11.2], kind: 'round', color: tint(P.vineLeaf, -0.04) });
  wall(b, 'z', YR - 0.2, ZE, ZF - T, 2.6, 0.4, plain, [{ at: -3, w: 2.2, h: 2.6 }]);
  bx(b, YR - 0.26, YR - 0.14, 0.05, 2.3, -4.05, -1.95, P.cedarBeam);
  solid(b, YR - 0.4, YR, -4.1, -1.9);
  wall(b, 'x', ZE + 0.2, R + 1.4, YR - 0.4, 2.6, 0.4, plain);
  if (piped) {
    roofTank(b, [-0.6, H + 0.2, 1.6], { r: 0.75, h: 1.1, stand: 0.8 });
    b.beam([-0.6, H + 0.6, 2.2], [R + 0.1, H + 0.6, 2.2], 0.08, 0.08, P.iron, Q);
    b.beam([R + 0.08, H + 0.6, 2.2], [R + 0.08, 0.1, 2.2], 0.08, 0.08, P.iron, Q);
  }
}
