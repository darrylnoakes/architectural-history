import { P, tint, type BuildingDef } from '@ah/kit';
import {
  FRONT, Geo, acUnit, backFence, doorway, kura, look, machiyaInside, pent, plate, posts, privy, shrub, sideWall, sign, slipGate, slopeY, tileRoof, vegBed, well, wings,
  type Shell,
} from './shared';

const UP = FRONT - 0.45; // the upper front stands only a little back
const ZB = 1.4;
const RB = -2.4; // the kitchen wing behind

export const tallMachiya: BuildingDef = {
  id: 'tall-machiya',
  name: 'Two-storey Meiji town house',
  style: 'Meiji, vernacular',
  date: 'c. 1895',
  summary:
    'The same plan as the house it stands beside, with the lid lifted. The rules and customs that had kept townsmen’s houses low went with the old order after 1868, and in the following decades the loft over the shop became a full second storey with mat rooms, tall enough to receive guests in. ' +
    'Glass stands behind the lattice, a railing runs along the upper windows, brick lines the stoves and an iron pump covers the well, but carpenters and customers were the same and so are the timbers. ' +
    'Houses like this were built until the war. After the Building Standards Act of 1950, with its concrete footings, braced walls and fireproof fronts, a new one could no longer be put up in the old way.',
  materials: ['cedar and cypress', 'grey pantiles', 'window glass', 'lime plaster', 'brick and iron'],
  revisions: [
    { year: 1965, note: 'The front is covered in sprayed cement mortar with aluminium windows, as the fire rules for town centres encouraged. The shop below has a steel roller shutter.' },
    { year: 2015, note: 'The last owner has died or moved away, and the house is one of the millions of empty homes (akiya) in Japan, about one in seven. Slipped tiles are covered with a blue tarpaulin held down by sandbags. Next it will be sold, or cleared for two parked cars.' },
  ],
  lookFor: [
    { label: 'Full second storey (hon-nikai)', note: 'The upper rooms are as high as the lower ones, and the eaves stand about 6 m above the street, about a third higher than next door’s.', at: [-0.4, 5.45, UP + 0.45] },
    { label: 'Railed upper window', note: 'Sliding windows of lattice and glass the width of the room, with a low rail to lean on and watch the street.', at: [-1.1, 3.95, UP + 0.4] },
    { label: 'Glass behind the lattice', note: 'Window glass was nearly all imported, and dear, until a works at Amagasaki began making it in 1909. The bars stay, because the street still passes a pace away.', at: [-1.9, 1.7, FRONT + 0.15] },
    { label: 'Door lamp', note: 'First an oil lamp in a glass case. Electric light reached Otsu, the prefecture’s capital, in 1897 and the smaller towns later.', at: [1.65, 2.5, FRONT + 0.4] },
    { label: 'Pump over the well', note: 'An iron hand pump on a closed lid keeps the water cleaner than an open bucket well.', at: [2.4, 1.3, -4.4] },
  ],
  build(b) {
    const L = look(b);
    const { s, W, xc } = L;
    const cut = b.cutaway;
    const mortar = b.since(1965);
    const empty = b.since(2015);
    const wood = b.pick([P.sugiBoard, P.bengara, tint(P.keyaki, -0.06)]);
    const plaster = b.pick([P.shikkui, P.shikkuiAged, P.jurakuWall]);
    const side = b.pick([P.jurakuWall, P.shikkuiAged]);
    const tile = P.ibushiTile;
    const LW = 1.8;
    const room = W - LW;
    const X = (u: number) => xc + s * (u - W / 2);
    const mm = (u0: number, u1: number): [number, number] => [Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1))];
    const o: Shell = { zf: UP, zb: ZB, eave: 5.95, h: 2.65, ovF: 0.8, ovB: 0.7, thick: 0.13, bulge: 0.08 };
    const lx = X(W - LW / 2);
    // ---- sides and back
    sideWall(b, o, X(0.07), -s as 1 | -1, side, P.yakisugi);
    sideWall(b, o, X(W - 0.07), s, side, P.yakisugi, cut);
    for (const u of [0.07, W - 0.07]) if (!(cut && u > 1)) b.box(0.14, 2.9, 0.45, side, { at: [X(u), 0, FRONT - 0.225], jitter: false });
    plate(b, X(0), X(room), 0, o.eave, ZB + 0.12, plaster);
    plate(b, X(room), X(W), 2.1, o.eave, ZB + 0.12, plaster);
    posts(b, [X(0.08), X(room), X(W - 0.08)], 0, o.eave, ZB, wood, 0.14, 0.06);
    for (const u of [1.35, 3.35]) b.window(1.6, 1.25, { at: [X(u), 3.9, ZB], facing: '-z', frame: wood, border: 0.06, bars: [2, 2] });
    // darkness behind the shop front, so that the street is not seen through its joints
    if (!cut) new Geo().quad([xc - W / 2 + 0.1, 0, FRONT - 0.3], [xc + W / 2 - 0.1, 0, FRONT - 0.3], [xc + W / 2 - 0.1, 2.85, FRONT - 0.3], [xc - W / 2 + 0.1, 2.85, FRONT - 0.3]).put(b, P.black);
    // ---- the upper front
    plate(b, X(0), X(W), 2.8, o.eave, UP, plaster, 0.14);
    if (!mortar) {
      const uw = L.style === 1 ? (W - 0.8) / 2 : W - 1.6;
      const us = L.style === 1 ? [0.35 + uw / 2, W - 0.35 - uw / 2] : [W / 2];
      for (const u of us) {
        b.box(uw + 0.16, 1.66, 0.08, wood, { at: [X(u), 3.6, UP], jitter: false });
        const n = L.style === 1 ? 2 : 4;
        for (let i = 0; i < n; i++) b.lattice(uw / n - 0.03, 1.5, wood, { at: [X(u) - uw / 2 + (uw * (i + 0.5)) / n, 3.68, UP + 0.05], facing: '+z', pattern: 'grid', cells: [L.style === 2 ? 5 : 2, L.style === 2 ? 1 : 4], bar: 0.03, backing: P.windowDark });
        // the rail
        const R = new Geo().box(X(u) - uw / 2 - 0.1, X(u) + uw / 2 + 0.1, 3.55, 3.63, UP, UP + 0.42, true).box(X(u) - uw / 2 - 0.1, X(u) + uw / 2 + 0.1, 4.14, 4.21, UP + 0.34, UP + 0.41, true);
        const k = Math.round(uw / 0.3);
        for (let i = 0; i <= k; i++) R.box(X(u) - uw / 2 + (uw * i) / k - 0.02, X(u) - uw / 2 + (uw * i) / k + 0.02, 3.63, 4.14, UP + 0.355, UP + 0.395);
        R.put(b, wood);
      }
      wings(b, [X(0.1), X(W - 0.1)], UP, 3.5, 5.9, 0.74);
      pent(b, ...mm(-0.05, W + 0.05), UP, 3.25, FRONT + 0.95, 2.72, 'tile', tile, { roll: 0.5 });
      // ---- the shop front
      posts(b, [X(0.09), X(room), X(W - 0.09)], 0, 2.9, FRONT, wood, 0.17);
      new Geo().box(...mm(0, W), 2.2, 2.32, FRONT - 0.14, FRONT + 0.05, true).put(b, wood);
      // a glazed band over the lintel, below it the lattice with glass behind
      b.lattice(room - 0.25, 0.48, wood, { at: [X(room / 2), 2.32, FRONT - 0.04], facing: '+z', pattern: 'grid', cells: [6, 1], bar: 0.04, backing: P.windowDark });
      plate(b, X(room), X(W), 2.32, 2.9, FRONT - 0.02, plaster, 0.1);
      plate(b, X(0.12), X(room - 0.08), 0, 0.5, FRONT, P.ishigaki, 0.1);
      const f1 = L.style === 0 ? (room - 0.3) / 2 : room - 0.3;
      b.lattice(f1, 1.68, wood, { at: [X(0.16 + f1 / 2), 0.51, FRONT + 0.08], facing: '+z', preset: 'koshi', cells: [Math.round(f1 / (L.style === 2 ? 0.13 : 0.2)), 1], bar: 0.035 });
      if (L.style === 0) b.lattice(f1, 1.68, wood, { at: [X(room - 0.12 - f1 / 2), 0.51, FRONT - 0.02], facing: '+z', pattern: 'grid', cells: [4, 3], bar: 0.035, backing: P.windowDark });
      doorway(b, lx, FRONT, LW - 0.3, 2.18, wood, { side: s, leaf: 'glass' });
      b.loose(() => b.noren(LW - 0.32, 0.7, [P.norenBrown, P.norenIndigo, P.norenIndigo][L.style], { at: [lx, 1.48, FRONT + 0.05], facing: '+z', crest: (['bars', 'dot', 'ring'] as const)[L.style] }));
      // the lamp in its glass case
      const px = X(room);
      b.box(0.04, 0.04, 0.42, P.iron, { at: [px, 2.62, FRONT + 0.23], jitter: false });
      b.cyl(0.11, 0.24, P.windowLit, { at: [px, 2.3, FRONT + 0.4], rTop: 0.15, segs: 4, jitter: false });
      b.cone(0.2, 0.14, P.iron, { at: [px, 2.54, FRONT + 0.4], segs: 4, jitter: false });
      b.light([px, 0, FRONT + 0.6], 2.4, 0xffc27a);
      b.box(W, 0.1, 0.4, P.ishigaki, { at: [xc, 0, FRONT + 0.3], jitter: false });
    }
    // ---- the roof
    const c = room - 1.1;
    const full = mm(-0.2, W + 0.2);
    for (const [x0, x1] of cut ? [mm(-0.2, c)] : [mm(-0.2, c), mm(c, W + 0.2)]) tileRoof(b, o, x0, x1, { roll: 0.55, n: 2, color: tile, ends: [Math.abs(x0 - full[0]) < 0.01, Math.abs(x1 - full[1]) < 0.01] });
    if (cut) machiyaInside(b, L, X, o, { W, LW, front: FRONT, rooms: [8.4, 5.0, ZB + 0.15], uCut: c, upper: 2.85, wood: tint(wood, -0.05), stove: P.brickRed, stoveZ: 5.6, n: 3, pipe: true });

    // ---- the low wing behind, over the end of the passage: kitchen store and bath
    const [k0, k1] = mm(W - 3.1, W);
    new Geo().prismX([[ZB, 0], [ZB, 3.2], [RB, 2.35], [RB, 0]], k0, k1).put(b, side);
    pent(b, k0 - 0.1, k1 + 0.1, ZB - 0.02, 3.25, RB - 0.45, 2.32, 'tile', P.ibushiTileOld, { roll: 0.6 });
    b.panel(0.9, 1.85, wood, { at: [lx, 0.03, RB], facing: '-z', depth: 0.05 });
    b.window(0.9, 0.6, { at: [X(W - 2.5), 1.3, RB], facing: '-z', frame: wood, border: 0.06, bars: [2, 1] });
    b.cyl(0.13, 2.2, P.brickRed, { at: [X(W - 2.6), 2.4, (ZB + RB) / 2], segs: 4, rotY: 0.785, jitter: false });
    // the garden side of the back room: glass doors and a veranda
    const gw = W - 3.3;
    for (let i = 0; i < 3; i++) b.lattice(gw / 3 - 0.02, 1.9, wood, { at: [X(0.15 + (gw * (i + 0.5)) / 3), 0.45, ZB - (i % 2) * 0.045], facing: '-z', pattern: 'grid', cells: [2, 3], bar: 0.03, lower: 0.25, backing: P.windowDark });
    b.box(gw, 0.09, 0.85, P.hinokiAged, { at: [X(0.15 + gw / 2), 0.36, ZB - 0.45], jitter: false });
    pent(b, ...mm(-0.05, W - 3.1), ZB, 2.95, ZB - 1.15, 2.5, 'tile', P.ibushiTileOld, { roll: 0.6 });

    // ---- the yard
    slipGate(b, L, RB);
    well(b, [s * 2.4, 0, -4.4], { pump: true, stone: true });
    privy(b, [-s * 2.9, 0, -5.4], '+z', 1.5, 1.4, P.ibushiTileOld, { glass: true });
    shrub(b, [-s * 2.2, 0, -1.6], 3.0, P.leafDark);
    const S = new Geo();
    for (let i = 0; i < 5; i++) S.lump(-s * (1.0 - (i % 2) * 0.3), 0.02, -0.6 - i * 0.75, 0.27, 0.07, i);
    S.put(b, P.ishigaki);
    if (L.kura) kura(b, s * 1.5, -8.8, 3.9, 4.3, { tile, boards: L.style === 1 ? P.sugiBoard : P.yakisugi });
    if (!L.kura) vegBed(b, 3.0, 4.6, [s * 2.0, 0, -9.6], L.rnd);
    shrub(b, [-s * 2.5, 0, -9.0], 3.8, P.leaf);
    shrub(b, [-s * 2.8, 0, -11.8], 2.2, P.moss);
    backFence(b, RB - 0.2, 1.8, 'boards', L.rnd);

    // ---- mortar over the front
    if (mortar) {
      const col = [P.danchiCream, P.mortarGrey, P.sidingBeige][L.style];
      const [x0, x1] = mm(-0.02, W + 0.02);
      const zf = FRONT + 0.42; // far enough out to hide the old eave
      // a flat front up past the eave
      new Geo().box(x0, x1, 2.55, 6.75, UP - 0.05, zf, true).put(b, empty ? tint(col, -0.09) : col);
      new Geo().box(x0 - 0.04, x1 + 0.04, 6.75, 6.85, UP - 0.1, zf + 0.05, true).box(x0, x1, 2.5, 2.62, FRONT, FRONT + 0.95, true).put(b, tint(col, -0.16));
      for (const u of [W * 0.27, W * 0.73]) {
        b.window(1.75, 1.25, { at: [X(u), 3.75, zf], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1], glass: empty ? P.cladGrey : P.windowDark });
        b.box(1.95, 0.07, 0.3, P.aluminium, { at: [X(u), 5.05, zf + 0.12], jitter: false });
      }
      for (const u of [0.12, room, W - 0.12]) b.box(0.26, 2.55, 0.3, P.mortarGrey, { at: [X(u), 0, FRONT - 0.03], jitter: false });
      if (empty) {
        // the shutter is down for good
        const sw = room - 0.3;
        b.box(sw, 2.5, 0.06, P.cladGrey, { at: [X(room / 2), 0, FRONT - 0.02], jitter: false });
        const G = new Geo();
        for (let i = 1; i < 14; i++) G.quad([X(room / 2) - sw / 2, i * 0.18, FRONT + 0.035], [X(room / 2) + sw / 2, i * 0.18, FRONT + 0.035], [X(room / 2) + sw / 2, i * 0.18 + 0.03, FRONT + 0.035], [X(room / 2) - sw / 2, i * 0.18 + 0.03, FRONT + 0.035]);
        for (let i = 0; i < 5; i++) G.quad([X(0.5 + i * 0.75), 0.15, FRONT + 0.04], [X(0.62 + i * 0.75), 0.15, FRONT + 0.04], [X(0.6 + i * 0.75), 1.1 - (i % 3) * 0.3, FRONT + 0.04], [X(0.54 + i * 0.75), 1.1 - (i % 2) * 0.4, FRONT + 0.04]);
        G.put(b, P.totanRust);
      } else {
        plate(b, X(0.25), X(room - 0.13), 0, 0.5, FRONT, P.tileBrownMansion, 0.1);
        b.window(room - 0.42, 1.9, { at: [X(room / 2 + 0.05), 0.5, FRONT - 0.04], facing: '+z', frame: P.aluminium, border: 0.05, bars: [3, 1] });
        sign(b, xc, 2.68, zf, W * 0.7, 0.62, [P.shinkansenBlue, P.white, P.cladYellow][L.style], L.style === 0 ? P.white : P.cladRed);
        b.box(W * 0.5, 0.05, 0.1, P.windowLit, { at: [xc, 2.44, FRONT + 0.5], jitter: false });
        b.light([xc, 0, FRONT + 1.0], 3, 0xf4ecd8);
      }
      b.window(LW - 0.36, 2.1, { at: [lx, 0.03, FRONT - 0.04], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1], glass: empty ? P.cladGrey : P.windowDark });
      acUnit(b, [X(0.5), 2.62, FRONT + 0.68]);
    }
    // ---- the blue tarpaulin and its sandbags, on the part of the roof that is always drawn; weeds
    if (empty) {
      const T = new Geo();
      const zc = (o.zf + o.zb) / 2;
      const y = (z: number) => slopeY(o, z) + o.thick + 0.09;
      const [t0, t1] = mm(0.25, c - 0.35);
      const zs = [zc, zc + 1.2, zc + 2.5, zc + 3.7];
      for (let i = 0; i < 3; i++) T.quad([t0, y(zs[i]) + (i ? 0 : 0.36), zs[i]], [t1, y(zs[i]) + (i ? 0 : 0.36), zs[i]], [t1, y(zs[i + 1]), zs[i + 1]], [t0, y(zs[i + 1]), zs[i + 1]]);
      T.quad([t0, y(zc) + 0.36, zc], [t1, y(zc) + 0.36, zc], [t1, y(zc - 1.5), zc - 1.5], [t0, y(zc - 1.5), zc - 1.5]);
      T.put(b, 0x2f6fb8);
      const B = new Geo();
      for (let i = 0; i < 4; i++) for (const z of [zc + 1.2, zc + 2.4, zc + 3.55]) B.lump(t0 + 0.2 + ((t1 - t0 - 0.4) * i) / 3, y(z) + 0.02, z, 0.2, 0.16, i + z);
      B.put(b, P.shikkuiAged);
      const Wd = new Geo();
      for (let i = 0; i < 16; i++) Wd.lump(-3.3 + L.rnd() * 6.6, 0.1, -3 - L.rnd() * 5.4, 0.2 + L.rnd() * 0.16, 0.45 + L.rnd() * 0.5, i);
      for (let i = 0; i < 5; i++) Wd.lump(X(0.4 + i * 1.4), 0.08, FRONT + 0.32, 0.13, 0.3, i);
      Wd.put(b, P.grass);
    }
    b.collider(W, FRONT - ZB, { at: [xc, 0, (FRONT + ZB) / 2] });
    b.collider(3.1, ZB - RB, { at: [X(W - 1.55), 0, (ZB + RB) / 2] });
    if (L.kura) b.collider(3.9, 4.3, { at: [s * 1.5, 0, -10.95] });
    b.collider(7.8, 0.3, { at: [0, 0, -13.6] });
  },
};
