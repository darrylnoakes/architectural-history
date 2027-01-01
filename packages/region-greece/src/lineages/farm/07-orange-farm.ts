import { P, citrusTree, solarHeater, tint, tractor, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, figure, hand, lampPost, maybe, oneOf, size, wall, type V } from './shared';

/** 1955 on: an orange grove watered by pump. 34 x 30 m. */
export const orangeFarm: BuildingDef = {
  id: 'orange-farm',
  name: 'Oranges and a pump',
  style: 'Family farm of the Argive plain',
  date: 'about 1955',
  summary:
    'The plain round Argos was dry land until people drilled wells and put motors on them. From the 1950s to the 1980s orange trees spread over it, and the fruit was sold in Greece and in eastern Europe and the Soviet Union. ' +
    'So much water was drawn that the sea crept into the ground under the coast. Growers noticed salt in their wells from the early 1960s. ' +
    'The family lives on the upper floor of a concrete house. The space under it is for the tractor, the crates and the evening shade.',
  materials: ['reinforced concrete', 'hollow brick and plaster', 'corrugated iron', 'steel'],
  lookFor: [
    { label: 'Trees in rows', note: 'Orange trees stand far enough apart for a tractor. The fruit is picked by hand from late autumn to spring.', at: [3, 2.8, 5] },
    { label: 'Pump house', note: 'A motor over a drilled well fills a concrete tank. From the tank the water runs by its own weight.', at: [12.2, 2.3, -11.6] },
    { label: 'Ditches', note: 'Water was let into one row after another by opening a gap with a hoe. Pipes with small sprinklers have since taken their place.', at: [-3, 0.4, 0.7] },
    { label: 'House on posts', note: 'Six posts, two slabs and a flat roof. Rods stand up from the roof, ready for a floor for the children when they marry.', at: [-9.4, 4.8, -4.8] },
    { label: 'Wind machine', note: 'On still, clear nights the cold air lies near the ground. From the later twentieth century a tall fan pulls warmer air down on to the trees. On this farm it stands from 1978, in the gap left in the first row.', at: [6.3, 1.7, 0.7] },
  ],
  modelledOn:
    'Generic. Farms between Argos, Nafplio and the sea. The spread of oranges between about 1955 and 1985 follows studies of the plain made in the 1990s and later. A United Nations handbook on frost names fans as the basic protection for oranges on this plain, and sprinklers under the trees as another method used in Greece. The house and the plan are assumed.',
  revisions: [
    { year: 1978, note: 'About 1978 a wind machine is put up against frost. The year is assumed.' },
    { year: 1990, note: 'By 1990 plastic pipes with small sprinklers have replaced the ditches, and part of the water comes by canal from springs on the coast near Kiveri, since many wells have turned salt. Water for the house is heated by the sun. The year for this farm is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), X = (x: number) => s * x, fan = b.since(1978), pipes = b.since(1990), con = P.concreteWhite, wallC = oneOf(b, 'wall', [P.white, P.stuccoIvory, tint(P.limewash, 0.02)]), shut = oneOf(b, 'shut', [0x7a8c6a, 0x8c6a4a, 0x6f8796]), soil = tint(P.rendzinaSoil, -0.05);

    M.floor(-16.8, 16.8, -1.8, 13.2, 0.02, soil);
    M.floor(-16.8, 16.8, 13.2, 14.8, 0.03, tint(P.rendzinaSoil, 0.07));
    M.floor(-16.8, 16.8, -14.8, -1.8, 0.025, tint(P.rendzinaSoil, 0.06));

    // ---- the house on posts, x -14.4..-4.4, z -13.2..-5
    const [x0, x1, z0, z1] = [-14.4, -4.4, -13.2, -5], f = 2.9, h = size(b, 'storey', 2.9, 3.1, 3), top = f + h, t = 0.22;
    for (const x of [x0 + 0.2, -9.4, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) { M.box(x - 0.18, x + 0.18, 0, f - 0.2, z - 0.18, z + 0.18, P.concrete); b.collider(0.36, 0.36, { at: [X(x), 0, z] }); }
    M.floor(x0, x1, z0, z1, 0.05, P.concrete);
    M.box(x0 - 0.1, x1 + 0.1, f - 0.2, f, z0 - 0.1, z1 + 1.5, con, { under: true });
    const pane = (p: number, w = 1.3) => ({ p, w, h: 1.2, sill: 0.95, shut: P.windowDark }), y = { y: f };
    wall(b, M, x0, x1, z0, z0 + t, h, wallC, { ...y, gaps: [pane(-12.2, 0.9), pane(-7.4, 0.9)] });
    wall(b, M, x0, x0 + t, z0 + t, z1 - t, h, wallC, { ...y, gaps: [pane(-9)] });
    wall(b, M, x1 - t, x1, z0 + t, z1 - t, cut ? 0.9 : h, wallC, { ...y, gaps: cut ? [] : [pane(-9)] });
    wall(b, M, x0, x1, z1 - t, z1, cut ? 0.9 : h, wallC, { ...y, gaps: cut ? [{ p: -9.4, w: 1, h: 2.1 }] : [{ p: -9.4, w: 1, h: 2.1, shut }, pane(-12.4, 1.5), pane(-6.4, 1.5)] });
    wall(b, M, -9.9, -9.78, z0 + t, z1 - t, cut ? 0.9 : h, wallC, { ...y, gaps: [{ p: -6.4, w: 0.9, h: 2 }] });
    wall(b, M, -9.78, x1 - t, -9.6, -9.48, cut ? 0.9 : h, wallC, { ...y, gaps: [{ p: -8.9, w: 0.9, h: 2 }] });
    if (!cut) {
      for (const p of [-12.4, -6.4]) for (const e of [-1, 1]) M.pane('+z', z1, p + e * 1.05, f + 0.9, 0.55, 1.3, shut, 0.05);
      M.box(x0 - 0.3, x1 + 0.3, top, top + 0.2, z0 - 0.3, z1 + 1.5, con, { under: true });
      for (const x of [x0 + 0.2, -9.4, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) { M.box(x - 0.16, x + 0.16, top + 0.2, top + 0.7, z - 0.16, z + 0.16, P.concrete); for (const d of [-0.09, 0.09]) M.rod([x + d, top + 0.7, z + d], [x + d * 1.5, top + 1.4, z + d], 0.03, P.rust); }
    }
    for (const x of [x0 + 0.05, x1 - 0.05]) M.box(x - 0.1, x + 0.1, f, top, z1 + 1.25, z1 + 1.45, con);
    // balcony rail and the outside stair on the left
    const rail = (a: V, e: V, n: number) => { M.rod(a, e, 0.05, P.iron); M.rod([a[0], a[1] - 0.8, a[2]], [e[0], e[1] - 0.8, e[2]], 0.04, P.iron); for (let i = 0; i <= n; i++) { const u = i / n, q: V = [a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u, a[2] + (e[2] - a[2]) * u]; M.rod(q, [q[0], q[1] - 0.9, q[2]], 0.03, P.iron); } };
    rail([x0, f + 0.95, z1 + 1.4], [x1 - 1.2, f + 0.95, z1 + 1.4], 14);
    for (let i = 0; i < 14; i++) M.box(x1 - 1.1, x1, Math.max(0, (13 - i) * 0.2 - 0.12), (14 - i) * 0.2, z1 + 1.5 + i * 0.27, z1 + 1.77 + i * 0.27, P.concrete, { under: true });
    rail([x1, f + 0.95, z1 + 1.5], [x1, 1.1, z1 + 5.2], 6);
    b.collider(1.1, 3.8, { at: [X(x1 - 0.55), 0, z1 + 3.4] });
    // upstairs: a kitchen, a room, beds
    M.box(-9.4, -5, f, f + 0.88, -12.9, -12.3, P.white, { top: tint(P.concrete, 0.06) }); M.loose(() => { M.box(-8.2, -6.6, f, f + 0.76, -11.4, -10.5, 0xb7a27a); });
    M.loose(() => { M.box(-7.4, -5, f, f + 0.5, -9.2, -8.3, 0x8d5b45); M.box(-5.6, -4.9, f, f + 0.9, -6.6, -5.6, P.oakDark); });
    M.loose(() => { for (const z of [-12.4, -9.6]) M.box(-14.1, -12.2, f, f + 0.48, z, z + 1.5, P.oak, { top: 0xb7c3cf }); });
    // below: the tractor, crates, a table in the shade
    tractor(b, [X(-7), 0.05, -9.6], 0.15, { color: oneOf(b, 'tractor', [0xb23a2c, 0x3c6b94, 0xc4772f]) });
    const crate = (x: number, yy: number, z: number, full: boolean) => M.loose(() => { M.box(x - 0.28, x + 0.28, yy, yy + 0.3, z - 0.2, z + 0.2, tint(P.stockadeTimber, 0.1), { top: full ? 0xe08a2c : SHADE }); });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) crate(-13.8 + i * 0.62, 0.05 + j * 0.31, -12.4, j === 2);
    M.loose(() => { M.box(-12.8, -11.4, 0.72, 0.78, -7.4, -6.5, 0xb7a27a); for (const x of [-12.7, -11.5]) M.box(x - 0.04, x + 0.04, 0.05, 0.72, -7, -6.92, P.iron); });
    M.loose(() => { for (const x of [-13.2, -11]) M.box(x - 0.2, x + 0.2, 0.05, 0.48, -7.2, -6.8, shut); });
    lampPost(b, M, 1.2, -4.6, 4.2, 5.5);
    M.box(-9.5, -9.3, f - 0.32, f - 0.2, -8, -7.8, P.windowLit, { under: true }); b.light([X(-9.4), 0, -7.6], 4, 0xffdf9f);

    // ---- the pump house and its tank
    wall(b, M, 9.4, 13.4, -13.4, -10.4, 2.4, tint(P.concrete, 0.04), { gaps: [] });
    if (!cut) { M.pane('+z', -10.4, 10.6, 0, 0.95, 1.95, 0x5e7383, 0.03); M.pane('+z', -10.4, 12.3, 1.2, 0.7, 0.6, P.windowDark, 0.03); } else M.pane('+z', -10.4, 11.4, 0.05, 3.4, 2.1, SHADE, 0.02);
    if (cut) { M.box(10.2, 11.4, 0.1, 0.8, -10.36, -9.9, 0x3f6b52); M.rod([11.4, 0.5, -10.2], [12.6, 0.5, -10.2], 0.16, P.iron); }
    M.lean(9.2, 13.6, -13.6, -10, 2.42, 2.75, tint(P.tinSheet, -0.02));
    M.box(5, 8.8, 0, 1.3, -13.4, -10, P.concrete); M.floor(5.25, 8.55, -13.15, -10.25, 1.32, P.water); b.collider(3.8, 3.4, { at: [X(6.9), 0, -11.7] });
    M.rod([9.4, 1.55, -11.8], [8.3, 1.5, -11.8], 0.15, P.iron); M.rod([13.4, 2.1, -12], [16, 5.6, -12], 0.03, 0x37342f);
    M.rod([16, 0, -12], [16, 6.4, -12], 0.2, P.oakDark); M.box(15.5, 16.5, 5.7, 5.8, -12.05, -11.95, P.oakDark, { under: true });
    // crates waiting at the edge of the grove, a picker with a ladder
    for (const [i, x] of [6.4, 7.1, 7.8].entries()) for (let j = 0; j <= i % 2; j++) crate(x, 0.03 + j * 0.31, -2.9, true);
    figure(M, 4.4, 0.03, -3, 0.2, 0x5b6a86, { head: 0xcbb27a, arm: 0.9 });

    // ---- the grove: four rows of eight
    for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
      if (i === 5 && j === 0) continue; // the place of the fan
      const k = j * 8 + i, hh = 2.5 * (b.variant ? 0.9 + 0.2 * ((k * 7 + b.seed) % 5) / 5 : 0.95 + 0.1 * ((k * 3) % 5) / 5);
      if (b.variant && !maybe(b, `tree${k}`, 0.96)) continue;
      citrusTree(b, hh, [X(-14.7 + i * 4.2), 0.02, -0.1 + j * 3.9], { fruit: true, seed: k + 1 });
    }
    M.put(b);

    // ---- what changes: ditches or pipes, the fan, the heater
    const N = new Mass(s);
    if (!pipes) {
      N.floor(6.8, 7.1, -10, -1.4, 0.05, P.water); N.floor(-16.4, 16.4, -1.62, -1.4, 0.05, P.water);
      for (let j = 0; j < 4; j++) { const z = 0.95 + j * 3.9; N.floor(-16.4, 16.4, z - 0.16, z + 0.16, 0.05, j % 2 ? P.water : tint(soil, -0.08)); for (const e of [-1, 1]) N.box(-16.4, 16.4, 0.02, 0.14, z + e * 0.3 - 0.1, z + e * 0.3 + 0.1, tint(soil, 0.03)); }
      for (const z of [0.95, 8.75]) N.floor(-16.4, -16.1, -1.4, z, 0.045, P.water);
    } else {
      N.rod([7, 0.12, -10], [7, 0.12, -1.5], 0.12, 0x2b2d30); N.rod([-16.2, 0.12, -1.5], [16.2, 0.12, -1.5], 0.12, 0x2b2d30);
      for (let j = 0; j < 4; j++) { const z = 0.75 + j * 3.9; N.rod([-16.2, 0.1, z], [15.6, 0.1, z], 0.06, 0x2b2d30); for (let i = 0; i < 8; i++) N.rod([-13.6 + i * 4.2, 0.08, z], [-13.6 + i * 4.2, 0.45, z], 0.04, 0x3c6b94); }
      N.rod([-16.2, 0.1, -1.5], [-16.2, 0.1, 12.5], 0.08, 0x2b2d30);
      if (!cut) solarHeater(b, [X(-7), top + 0.2, -9], s > 0 ? 0.3 : -0.3, {});
    }
    if (fan) {
      const fx = 6.3, fz = -0.1, fh = 9.6;
      N.box(fx - 0.7, fx + 0.7, 0, 0.3, fz - 0.7, fz + 0.7, P.concrete);
      N.turn([[0.2, 0], [0.13, fh]], 8, fx, 0.3, fz, 0xc9ccca);
      N.box(fx - 0.45, fx + 0.45, 0.3, 1.3, fz + 0.3, fz + 1.2, 0xc4772f);
      N.box(fx - 0.18, fx + 0.18, fh + 0.2, fh + 0.6, fz - 0.45, fz + 0.5, 0x8c9296, { under: true });
      N.at(fx, fh + 0.4, fz + 0.56, 0, () => { for (const e of [-1, 1]) { const p = (r: number, w: number, d: number): V => { const a = 1.05; return [Math.sin(a) * r * e + Math.cos(a) * w, Math.cos(a) * r * e - Math.sin(a) * w, d]; }; const q = [p(0.1, -0.14, 0), p(0.1, 0.14, 0.06), p(2.7, 0.2, 0.04), p(2.7, -0.2, -0.02)]; N.face(q, 0xe6e8e4); N.face([...q].reverse(), 0xd6d8d4); } });
      b.collider(1.4, 1.6, { at: [X(fx), 0, fz + 0.2] });
    }
    N.put(b);
  },
};
