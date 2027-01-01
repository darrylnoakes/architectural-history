import { P, donkey, mix, oliveTree, saqiya, sheep, tint, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, figure, hand, jar, lamp, maybe, oneOf, ox, size, tiles, tree, wall } from './shared';

/** 1720 to 1822: a landlord's farm, with his tower and his tenants' rooms behind one wall. */
export const chiftlik: BuildingDef = {
  id: 'chiftlik',
  name: 'The landlord’s farm',
  style: 'Ottoman Peloponnese',
  date: 'about 1720',
  summary:
    'A çiftlik was a private estate. This one belongs to a bey of the town, a Muslim landlord, and Greek families work it. The state takes its tithe. Of the rest the tenant keeps a third or a half, depending on who supplies the oxen and the tools. ' +
    'His white tower looks down on the yard, and their mud-brick rooms stand in a row along the wall. ' +
    'The Muslims of the town took refuge on the rock in 1821. They surrendered in January 1822 on terms that they might leave for Asia Minor. George Finlay, who joined the war in 1823 and wrote its history, says that they were attacked and killed while they waited for ships at Kenchreai. After the last Ottoman garrison left the rock in 1823 no Muslim community lived here. ' +
    'The land passed to the state as “national land”. It was sold in small lots mainly under a law of 1871.',
  materials: ['field stone and lime', 'mud brick', 'oak timber', 'clay tiles'],
  lookFor: [
    { label: 'The tower', note: 'Four storeys, in Greek a pyrgos. Animals stood on the ground floor, which had loopholes and no stair to the rooms above. The landlord or his steward lived at the top.', at: [-10.5, 8.4, -5.4] },
    { label: 'Stair and bridge', note: 'The steps climb a block of masonry that stands apart from the tower. A drawbridge crossed the gap, or in quiet times some planks. Edward Dodwell saw this at Miraka near Olympia in 1806, and wrote that such towers were much alike.', at: [-10.5, 3.3, -3.6] },
    { label: 'Tenants’ rooms', note: 'One room to a family, of mud brick on a stone footing, with an earth floor and a hearth.', at: [11.4, 1.8, -5] },
    { label: 'Well with a wheel', note: 'An animal walks round and turns a wheel that lifts water in clay pots, for the garden and the troughs.', at: [2.4, 2, 2] },
    { label: 'One gate', note: 'Everything that leaves the farm passes here. The harvest was divided under the steward’s eye.', at: [0, 2.8, 14] },
  ],
  modelledOn:
    'No estate yard of this kind has been dug or measured near Corinth, so the plan is assumed. The tower follows Edward Dodwell’s description of the one at Miraka, published in 1819. ' +
    'William Leake, who travelled here in 1806, noted a large white tower on an estate of Nuri Bey of Corinth near Pheneos, and another in the plain west of the town. He also gives the tenants’ shares. A fortified house of his family, of the early nineteenth century, wider and with a small tower attached, still stands, much altered, at Sykia near Xylokastro.',
  influences: ['ottoman-house'],
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), X = (x: number) => s * x, stone = P.fieldStone, tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, -0.05), tint(P.coppi, 0.03)]), mud = oneOf(b, 'mud', [P.mudbrick, tint(P.mudbrick, 0.05), mix(P.mudbrick, P.terraRossa, 0.15)]), white = P.limewash, wood = P.oakDark, low = 1, yh = 2.6;
    const yf = { foot: 0.7, footColor: stone };

    // ---- the yard and its wall
    M.floor(-15.4, 15.4, -13.4, 13.4, 0.02, tint(P.rendzinaSoil, 0.02));
    M.floor(-1.4, 1.4, 5.5, 16.8, 0.035, tint(P.rendzinaSoil, 0.06));
    wall(b, M, -16, 16, 13.4, 14, yh, mud, { ...yf, gaps: [{ p: 0, w: 3.6, h: 3.2 }] });
    wall(b, M, -16, 16, -14, -13.4, yh, mud, yf);
    wall(b, M, -16, -15.4, -13.4, 13.4, yh, mud, yf);
    wall(b, M, 15.4, 16, 4.4, 13.4, cut ? yh : yh, mud, yf);
    for (const [x0, x1, z0, z1, r] of [[-16, -1.8, 13.4, 14, 'x'], [1.8, 16, 13.4, 14, 'x'], [-16, 16, -14, -13.4, 'x'], [-16, -15.4, -13.4, 13.4, 'z'], [15.4, 16, 4.4, 13.4, 'z']] as const) M.roof(x0, x1, z0, z1, yh, 0.18, tile, { ridge: r, ov: 0.12, verge: 0 });
    // the gatehouse: two piers, a beam, a small roof, the leaves standing open
    for (const e of [-1, 1]) { M.box(e * 2.15 - 0.45, e * 2.15 + 0.45, 0, 3.3, 13.1, 14.3, stone); M.at(e * 1.7, 0.04, 13.1, e * 1.25, () => M.box(e > 0 ? -1.6 : 0, e > 0 ? 0 : 1.6, 0, 2.9, -0.05, 0.05, wood)); b.collider(0.9, 1.2, { at: [e * 2.15, 0, 13.7] }); }
    M.box(-2.6, 2.6, 3.3, 3.6, 13.1, 14.3, wood, { under: true });
    tiles(b, M, -2.6, 2.6, 13.1, 14.3, 3.6, 0.45, tile, { ridge: 'x', wall: white });
    lamp(b, X(2.15), 2.2, 14.38, 3.2);

    // ---- the tower, 7 m square, x -14..-7, z -12.4..-5.4
    const [x0, x1, z0, z1, t] = [-14, -7, -12.4, -5.4, 0.8], H = size(b, 'tower', 9.6, 10.8, 10.3), fl = [0, 2.85, 5.4, 7.75], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, face = oneOf(b, 'white', [white, tint(white, -0.04), white]);
    const loop = (p: number, y: number) => ({ p, w: 0.3, h: 0.7, sill: y, shut: SHADE }), win = (p: number, y: number, w = 0.85, h = 1.2) => ({ p, w, h, sill: y, shut: P.shutterGreen });
    const tf = { foot: 2.85, footColor: stone };
    wall(b, M, x0, x1, z1 - t, z1, H, face, { ...tf, gaps: [{ p: x0 + 1.7, w: 1.3, h: 1.9, shut: wood }] });
    for (const [p, y, w, h, c] of [[cx, 2.85, 1.05, 2, wood], [cx - 2, 3.7, 0.3, 0.7, SHADE], [cx + 2, 3.7, 0.3, 0.7, SHADE], [cx - 1.9, 6.1, 0.7, 1, P.shutterGreen], [cx + 1.9, 6.1, 0.7, 1, P.shutterGreen], [cx - 2, 8.4, 0.85, 1.2, P.shutterGreen], [cx, 8.4, 0.85, 1.2, P.shutterGreen], [cx + 2, 8.4, 0.85, 1.2, P.shutterGreen], [x1 - 1.5, 1.5, 0.3, 0.7, SHADE]] as const) { M.pane('+z', z1, p, y - 0.08, w + 0.24, h + 0.2, stone, 0.04); M.pane('+z', z1, p, y, w, h, c, 0.055); }
    const side = (a: number, e: number, h: number) => wall(b, M, a, e, z0 + t, z1 - t, h, face, { ...tf, gaps: h < 3 ? [] : [loop(cz, 1.5), loop(cz - 1.5, 3.7), loop(cz + 1.5, 3.7), win(cz - 1.4, 8.4), win(cz + 1.4, 8.4)] });
    side(x0, x0 + t, H);
    side(x1 - t, x1, cut ? 0.7 : H);
    wall(b, M, x0, x1, z0, z0 + t, H, face, { ...tf, gaps: [loop(cx, 1.5), win(cx - 1.6, 8.4), win(cx + 1.6, 8.4)] });
    for (const y of fl.slice(1)) M.box(x0 + t, x1 - (cut ? 0.1 : t), y - 0.2, y, z0 + t, z1 - t, P.oak, { under: true });
    if (!cut) tiles(b, M, x0, x1, z0, z1, H, 1.7, tile, { form: 'hip', ov: 0.5 });
    else for (let i = 0; i < 5; i++) M.rod([x0 + 0.4, H - 0.1, z0 + 1.2 + i * 1.15], [x1 - 0.2, H - 0.1, z0 + 1.2 + i * 1.15], 0.17, P.oak);
    // the block with the steps, 3.6 m in front, and the planks
    const pz0 = z1 + 3.4, pz1 = pz0 + 1.5;
    M.box(cx - 0.9, cx + 0.9, 0, 2.8, pz0, pz1, stone);
    for (let i = 0; i < 9; i++) M.box(cx + 0.9 + i * 0.36, cx + 0.9 + (i + 1) * 0.36, 0, 2.8 - (i + 1) * 0.28, pz0, pz1, i % 2 ? stone : tint(stone, 0.03));
    b.collider(1.8, 1.5, { at: [X(cx), 0, (pz0 + pz1) / 2] }); b.collider(3.3, 1.5, { at: [X(cx + 2.55), 0, (pz0 + pz1) / 2] });
    for (const d of [-0.45, 0, 0.45]) M.box(cx + d - 0.21, cx + d + 0.21, 2.8, 2.88, z1 - 0.1, pz0 + 0.5, d ? P.oak : tint(P.oak, 0.04), { under: true });
    for (const e of [-0.72, 0.72]) M.rod([cx + e, 3.7, z1], [cx + e, 2.8, pz0 + 0.3], 0.05, P.iron);
    lamp(b, X(cx + 1.1), 4.4, z1 + 0.15, 3.6);
    if (cut) {
      // horses' floor, store, men's room, the room with the best view
      M.box(x0 + t, x0 + t + 0.6, 0, 0.8, z0 + t, z1 - t, wood, { top: P.barleyField });
      for (const z of [-11, -9.8, -8.6]) jar(M, -12.6, fl[1], z, 1.1, P.terracotta);
      M.loose(() => { M.box(-10, -8.6, fl[1], fl[1] + 0.8, -11.4, -10.4, P.oak); M.box(-9.8, -8.2, fl[1], fl[1] + 0.7, -7.6, -6.4, P.barleyField); });
      M.loose(() => { M.box(-13.1, -11.2, fl[2], fl[2] + 0.12, -11.4, -9.6, P.frescoOchre); M.box(-10.6, -9.4, fl[2], fl[2] + 0.6, -11.5, -10.9, wood); });
      for (const y of [fl[1], fl[2]]) for (let i = 0; i < 9; i++) M.box(-8.9, -8.1, y + i * 0.27, y + (i + 1) * 0.27, -10.1 + i * 0.26, -9.84 + i * 0.26, P.oak, { under: true });
      M.loose(() => { M.box(-13.2, -12.3, fl[3], fl[3] + 0.4, z0 + t, z1 - t, wood, { top: P.barnRed }); M.box(-12.3, -8.4, fl[3], fl[3] + 0.4, z0 + t, z0 + t + 0.9, wood, { top: P.barnRed }); });
      M.loose(() => {
        M.floor(-11.8, -8.8, -10, -6.8, fl[3] + 0.02, P.frescoRed); M.floor(-11.4, -9.2, -9.6, -7.2, fl[3] + 0.035, P.frescoOchre);
        M.turn([[0.35, 0], [0.4, 0.06], [0, 0.08]], 9, -10.3, fl[3] + 0.04, -8.4, 0xb58a45);
      });
      lamp(b, X(-10.3), fl[3] + 0.12, -8.4, 3);
    }

    // ---- the tenants' rooms along the right-hand wall
    const n = 6, rw = 2.95, rz = -13.4, rx = 11.6, rh = 2.25, hiR = 3.05;
    wall(b, M, 15.4, 16, -14, 4.4, cut ? low : hiR, mud, yf);
    wall(b, M, rx, rx + 0.4, rz, rz + n * rw, cut ? low : rh, mud, { ...yf, foot: 0.4, gaps: Array.from({ length: n }, (_, i) => ({ p: rz + (i + 0.4) * rw, w: 0.9, h: 1.8 })) });
    for (let i = 1; i <= n; i++) wall(b, M, rx + 0.4, 15.4, rz + i * rw - 0.3, rz + i * rw, cut ? low : i === n ? rh : 2.2, mud, { solid: i === n });
    if (!cut) {
      tiles(b, M, rx, 16, -14, rz + n * rw, rh, hiR - rh, tile, { form: 'shed', high: '+x', wall: mud });
      for (let i = 0; i < n; i++) if (maybe(b, `leaf${i}`, 0.7)) M.box(rx + 0.18, rx + 0.24, 0, 1.75, rz + (i + 0.4) * rw - 0.42, rz + (i + 0.4) * rw + 0.42, wood);
    }
    for (let i = 0; i < n; i++) {
      const z = rz + i * rw;
      M.loose(() => { M.box(13.9, 15.3, 0.02, 0.2, z + 0.15, z + 1.05, i % 2 ? P.reedMat : tint(P.barnRed, 0.12)); }); // a mat for the night
      M.turn([[0.32, 0], [0.34, 0.12], [0.16, 0.13], [0, 0.1]], 7, 13, 0.02, z + 2, stone);
      M.loose(() => { if (i % 2 === 0) { M.turn([[0.14, 0], [0.07, 0.18], [0, 0.32]], 5, 13, 0.1, z + 2, 0xd9813a); b.light([X(13), 0, z + 2], 2.2, 0xff9a50); } });
      jar(M, 14.9, 0.02, z + 2.2, 0.6, i % 3 ? P.terracotta : tint(P.terracotta, -0.06));
    }

    // ---- the barn across the back
    const [a0, a1, c0, c1] = [-5, 9.4, -13.4, -7.6];
    wall(b, M, a0, a0 + 0.5, c0, c1, 3.1, stone);
    wall(b, M, a1 - 0.5, a1, c0, c1, cut ? low : 3.1, stone);
    wall(b, M, a0 + 0.5, a1 - 0.5, c1 - 0.5, c1, cut ? low : 3.1, stone, { gaps: [{ p: -1.5, w: 2.4, h: 2.5 }, { p: 5.4, w: 1.6, h: 2.1 }, ...(cut ? [] : [{ p: 2.2, w: 0.4, h: 0.6, sill: 1.8, shut: SHADE }])] });
    wall(b, M, a0, a1, -14, -13.35, 3.1, stone, { solid: false });
    wall(b, M, 2.6, 2.9, c0, c1 - 0.5, cut ? low : 3, stone);
    if (!cut) tiles(b, M, a0, a1, -14, c1, 3.1, 1.7, tile, { wall: stone });
    M.loose(() => { M.box(-4.4, -0.6, 0.02, 1.7, -13.3, -10.8, P.barleyField); M.box(-0.4, 2.2, 0.02, 0.9, -13.3, -11.8, tint(P.barleyField, -0.06)); });
    M.box(3.1, 8.8, 0.02, 0.65, -13.3, -12.6, wood, { top: P.barleyField });
    for (const [x, c] of [[4.4, 0x9c6f4c], [6.8, 0x6f5038]] as const) ox(M, x, -11, Math.PI, c, {});
    // a wooden plough by the door
    M.loose(() => { M.rod([0.4, 0.1, -6.9], [2.6, 0.7, -6.7], 0.1, P.oak); M.rod([0.5, 0.1, -6.9], [0.1, 1.1, -7], 0.08, P.oak); });

    // ---- the well with its wheel, a garden plot, the fold
    saqiya(b, [X(2.6), 0.02, 0.4], 0, { r: 2.2, ox: false, color: P.oak, brick: stone, track: tint(P.rendzinaSoil, 0.08) });
    donkey(b, [X(0.9), 0.05, -1.1], s * -2.3, {});
    b.collider(3.4, 1.6, { at: [X(2.6), 0, 4.3] });
    M.floor(5.4, 14.6, 6.4, 12.6, 0.035, P.rendzinaSoil);
    M.lasting(() => { for (let i = 0; i < 4; i++) M.box(5.8, 14.2, 0.03, 0.3, 6.8 + i * 1.5, 7.5 + i * 1.5, i % 2 ? P.leaf : P.winterGrass); });
    tree(b, X(14), 5.6, 4.2, tint(P.leaf, -0.02), { wide: 1.2, seed: 3 });
    const fz = 5.4;
    for (const [p, q] of [[[-15.3, fz], [-5, fz]], [[-5, fz], [-5, 10.6]]] as const) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / 1.7); for (let i = 0; i <= m; i++) { const u = i / m; M.rod([p[0] + (q[0] - p[0]) * u, 0, p[1] + (q[1] - p[1]) * u], [p[0] + (q[0] - p[0]) * u, 1.15, p[1] + (q[1] - p[1]) * u], 0.09, P.oak); } for (const y of [0.45, 0.95]) M.rod([p[0], y, p[1]], [q[0], y, q[1]], 0.07, P.oak); }
    for (const x of [-15, -12.2, -9.4]) M.box(x - 0.08, x + 0.08, 0, 2.1, 9.9, 10.06, P.oak);
    tiles(b, M, -15.4, -9.2, 9.8, 13.4, 2.1, 0.5, tint(tile, -0.03), { form: 'shed', high: '+z', step: 1 });
    for (const [i, [x, z, r]] of ([[-12.6, 7.6, 0.6], [-10.6, 8.6, 2.4], [-8, 7.4, 4.4], [-7, 11.6, 1.8]] as const).entries()) if (i < 2 || maybe(b, `sheep${i}`, 0.6)) sheep(b, [X(x), 0.02, z], r, { grazing: i % 2 === 0 });
    // people: a woman at a jar, the steward by the gate
    figure(M, 10.6, 0.02, -3.2, -1.4, 0x5b6a86, { h: 1.58, head: 0xe8e0cc });
    figure(M, -2.9, 0.02, 11.6, 0.8, P.barnRed, { head: 0xe9e4d6 });
    oliveTree(b, 4.6, [X(-13.4), 0, 2.2], { ancient: true, seed: b.seed + 2 });
    if (maybe(b, 'mulberry', 0.6)) tree(b, X(8.8), -3.4, 5, P.leaf, { wide: 1.15, seed: 5 });
    M.put(b);
  },
};
