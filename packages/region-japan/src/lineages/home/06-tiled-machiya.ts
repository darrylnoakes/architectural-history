import { P, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import {
  FRONT, Geo, acUnit, aerial, backFence, bench, doorway, kura, look, machiyaInside, pent, plate, posts, privy, sheet, shrub, sideWall, sign, slipGate, slopeY, tileRoof, well, wings,
  type Shell,
} from './shared';

const UP = FRONT - 0.95; // the upper storey stands half a ken behind the shop front
const ZB = 1.8; // the back of the street house
const GB = -1.5; // the court garden runs from ZB to here
const RB = -5.9; // the back of the garden room

export const tiledMachiya: BuildingDef = {
  id: 'tiled-machiya',
  name: 'Tiled town house (machiya)',
  style: 'Late Edo, Omi merchant town',
  date: 'c. 1760',
  summary:
    'The town house in its settled form, some 7 m wide and more than 18 m deep. Grey pantiles have replaced boards and stones, and because their weight needs stouter timber, the front has become heavier and more exact. ' +
    'Inside, an earth-floored passage runs from the street to the back yard and serves as the kitchen, open to the roof so that smoke can escape by a louvre. Rooms with mats lie in a line beside it, and a court garden a few paces wide gives them light and air. ' +
    'A plain front was wise as well as modest: the sumptuary rules told townsmen to avoid show, and wealth was kept at the back, in the garden and the storehouse. About a quarter of the buildings in the old merchant quarter of Hikone are still of the Edo period.',
  materials: ['grey pantiles', 'cedar and cypress, stained with red iron oxide', 'earth and lime plaster', 'tatami', 'granite'],
  modelledOn: 'No single house. The low upper storey, wing walls and forward shop front follow the streets of Kawaramachi and Serimachi in Hikone, and the general form also the old streets of Omihachiman.',
  influences: ['pantile'],
  revisions: [
    { year: 1912, note: 'Electric light has reached the town: a lamp hangs over the door, and window glass, now made in Japan, replaces paper in the doors to the garden.' },
    { year: 1962, note: 'The front is boxed in with painted sheet metal and given aluminium windows, to look modern and to save repairs, and a television aerial stands on the ridge. Thousands of old fronts vanished like this without being pulled down.' },
    { year: 2008, note: 'The sheet metal comes off again. The lattice is remade from the marks left on the posts, a steel frame inside braces the house against earthquakes, and the shop and passage become a cafe. Hikone’s quarter of Kawaramachi and Serimachi was protected by the state in 2016.' },
  ],
  lookFor: [
    { label: 'Passage kitchen (toriniwa)', note: 'The way from street to yard, with a floor of beaten earth, and also the kitchen: stoves, sink and water jar stand along the outer wall, under the open roof.', at: [2.5, 0.9, 5.2] },
    { label: 'Court garden (tsuboniwa)', note: 'A few square metres of moss, a stone lantern and one tree between the street house and the garden room. In summer it draws a breeze through the house.', at: [-1.2, 1.0, 0.2] },
    { label: 'Red-stained lattice', note: 'Bars of cedar rubbed with iron oxide (bengara) in oil, which darkens with age to a dull brown-red. The spacing of the bars could hint at the trade behind them.', at: [-1.9, 1.6, FRONT + 0.15] },
    { label: 'Storehouse (kura)', note: 'Walls of earth some 20 cm thick or more under white plaster, with a door like a safe: family goods and stock survived here when the town burnt.', at: [1.5, 3.2, -8.9] },
    { label: 'Wing walls (sodekabe)', note: 'Short plastered walls at both ends of the upper storey, a check to fire from next door and, in time, an ornament.', at: [-3.3, 4.0, UP + 0.5] },
  ],
  build(b) {
    const L = look(b);
    const { s, W, xc } = L;
    const cut = b.cutaway;
    const electric = b.since(1912);
    const restored = b.since(2008);
    const boxed = b.since(1962) && !restored;
    const wood = b.pick([P.bengara, tint(P.bengara, -0.05), tint(P.bengara, 0.03)]);
    const dark = tint(P.bengara, -0.1);
    const plaster = b.pick([P.shikkui, P.shikkuiAged, P.shikkui]);
    const side = b.pick([P.jurakuWall, P.tsuchikabe, P.shikkuiAged]);
    const tile = P.ibushiTile;
    const LW = 1.85;
    const room = W - LW;
    const X = (u: number) => xc + s * (u - W / 2);
    const mm = (u0: number, u1: number): [number, number] => [Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1))];
    const o: Shell = { zf: UP, zb: ZB, eave: 4.45, h: 2.5, ovF: 0.75, ovB: 0.7, thick: 0.13, bulge: 0.1 };
    const lx = X(W - LW / 2); // the middle of the passage

    // ---- the street house: sides, back, the forward part of the shop
    sideWall(b, o, X(0.07), -s as 1 | -1, side, P.yakisugi);
    sideWall(b, o, X(W - 0.07), s, side, P.yakisugi, cut);
    for (const u of [0.07, W - 0.07]) if (!(cut && u > 1)) new Geo().prismX([[UP, 0], [UP, 3.1], [FRONT, 2.72], [FRONT, 0]], X(u) - 0.07, X(u) + 0.07).put(b, side);
    plate(b, X(0), X(room), 2.35, o.eave, ZB + 0.12, plaster);
    plate(b, X(room), X(W), 2.2, o.eave, ZB + 0.12, plaster);
    posts(b, [X(0.09), X(room / 2), X(room), X(W - 0.09)], 0, 2.45, ZB, dark, 0.14, 0.12);
    b.box(room, 0.14, 0.16, dark, { at: [X(room / 2), 2.25, ZB], jitter: false });
    if (L.style !== 1) b.lattice(1.5, 0.75, dark, { at: [X(room / 2), 3.0, ZB], facing: '-z', pattern: 'bars', cells: [8, 1] });
    // the doors to the court garden: paper, later glass
    const lw = (room - 0.3) / 4;
    for (let i = 0; i < 4; i++) b.lattice(lw, 1.78, dark, { at: [X(0.15 + lw * (i + 0.5)), 0.45, ZB - (i % 2) * 0.045], facing: '-z', preset: 'shoji', lower: 0.25, cells: electric ? [1, 2] : [3, 4], backing: electric ? P.windowDark : P.shojiPaper });
    b.box(room - 0.1, 0.09, 0.75, P.hinokiAged, { at: [X(room / 2), 0.36, ZB - 0.42], jitter: false });

    // darkness behind the shop front, so that the street is not seen through its joints
    if (!cut) b.box(W - 0.2, 2.6, 0.04, P.black, { at: [xc, 0, FRONT - 0.3], jitter: false });
    // ---- the upper front, plastered to the soffit
    plate(b, X(0), X(W), 2.7, o.eave, UP, plaster, 0.14);
    if (!boxed) {
      const slots = L.style === 1 ? [W * 0.27, W * 0.73] : L.style === 2 ? [W * 0.5] : [W * 0.21, W * 0.5, W * 0.79];
      const sw = L.style === 2 ? W * 0.62 : L.style === 1 ? 1.8 : 1.3;
      for (const u of slots) b.lattice(sw, 0.62, plaster, { at: [X(u), 3.45, UP], facing: '+z', preset: 'mushiko' });
      if (L.style !== 2) wings(b, [X(0.1), X(W - 0.1)], UP, 3.42, 4.42, 0.72);
      pent(b, ...mm(-0.05, W + 0.05), UP, 3.05, FRONT + 0.85, 2.42, 'tile', tile, { roll: 0.5 });

      // ---- the shop front: posts, a beam, two lattices, the doorway
      posts(b, [X(0.09), X(room), X(W - 0.09)], 0, 2.6, FRONT, wood, 0.17);
      new Geo().box(...mm(0, W), 2.06, 2.62, FRONT - 0.14, FRONT + 0.04, true).put(b, wood);
      plate(b, X(0.12), X(room - 0.08), 0, 0.42, FRONT, tint(wood, -0.03), 0.08);
      const f1 = room * (L.style === 2 ? 0.92 : 0.58);
      b.lattice(f1, 1.62, wood, { at: [X(0.16 + f1 / 2), 0.43, FRONT + 0.12], facing: '+z', preset: 'koshi', cells: [L.style === 1 ? 15 : L.style === 2 ? 26 : 21, 1] });
      b.box(f1 + 0.06, 0.08, 0.2, wood, { at: [X(0.16 + f1 / 2), 0.36, FRONT + 0.08], jitter: false });
      if (L.style !== 2) {
        const f2 = room - f1 - 0.38;
        const fx = X(room - 0.1 - f2 / 2);
        if (restored) b.window(f2, 1.62, { at: [fx, 0.43, FRONT - 0.02], facing: '+z', frame: wood, border: 0.06, glass: P.windowDark });
        else b.lattice(f2, 1.62, wood, { at: [fx, 0.43, FRONT - 0.02], facing: '+z', pattern: 'bars', cells: [Math.round(f2 / 0.16), 1], backing: P.shojiPaper });
        bench(b, fx, FRONT + 0.03, f2, P.hinokiAged);
      }
      doorway(b, lx, FRONT, LW - 0.3, 2.04, wood, { side: s, leaf: restored ? 'glass' : 'lattice' });
      b.noren(LW - 0.32, 0.75, restored ? P.shikkuiAged : [P.norenIndigo, P.norenBrown, P.norenIndigo][L.style], { at: [lx, 1.29, FRONT + 0.05], facing: '+z', crest: (['ring', 'diamond', 'bars'] as const)[L.style], crestColor: restored ? P.norenIndigo : undefined });
      // the stone kerb and gutter along the street
      b.box(W, 0.1, 0.4, P.ishigaki, { at: [xc, 0, FRONT + 0.3], jitter: false });
    }

    // ---- the roof, with a louvre over the stoves
    const c = room - 1.1;
    const full = mm(-0.2, W + 0.2);
    for (const [x0, x1] of cut ? [mm(-0.2, c)] : [mm(-0.2, c), mm(c, W + 0.2)]) tileRoof(b, o, x0, x1, { roll: 0.55, n: 2, color: tile, ends: [Math.abs(x0 - full[0]) < 0.01 , Math.abs(x1 - full[1]) < 0.01] });
    if (!cut) {
      const zl = (UP + ZB) / 2 - 1.5;
      const y = slopeY(o, zl);
      b.box(1.2, 0.75, 1.1, P.black, { at: [lx, y - 0.2, zl], jitter: false });
      const LV = new Geo();
      for (const e of [-1, 1]) LV.box(lx + e * 0.62 - 0.05, lx + e * 0.62 + 0.05, y - 0.3, y + 0.62, zl - 0.6, zl + 0.6);
      for (let i = 0; i < 3; i++) LV.box(lx - 0.6, lx + 0.6, y + 0.12 + i * 0.16, y + 0.18 + i * 0.16, zl - 0.6, zl + 0.6, true);
      LV.put(b, dark);
      const l2: Shell = { zf: zl + 0.6, zb: zl - 0.6, eave: y + 0.55, h: 0.36, ovF: 0.25, ovB: 0.25, thick: 0.09 };
      tileRoof(b, l2, lx - 0.85, lx + 0.85, { n: 1, ridgeH: 0.1, color: tile });
    }

    // ---- inside
    if (cut) {
      machiyaInside(b, L, X, o, { W, LW, front: FRONT, rooms: [8.3, 5.0, ZB + 0.15], uCut: c, upper: 2.75, wood: dark, stove: P.tsuchikabe, stoveZ: 5.6, n: 4 });
      if (restored) {
        // the steel frame, and the tables of the cafe
        const Zs = [FRONT - 1.1, 5.0];
        const F = new Geo();
        for (const z of Zs) F.box(X(room - 0.2) - 0.07, X(room - 0.2) + 0.07, 0, 3.6, z - 0.07, z + 0.07);
        F.box(X(room - 0.2) - 0.06, X(room - 0.2) + 0.06, 3.5, 3.68, Zs[1], Zs[0], true);
        F.put(b, P.cladRed);
        b.beam([X(room - 0.2), 0.3, Zs[0]], [X(room - 0.2), 3.5, Zs[1]], 0.05, 0.05, P.cladRed, { jitter: false });
        b.beam([X(room - 0.2), 3.5, Zs[0]], [X(room - 0.2), 0.3, Zs[1]], 0.05, 0.05, P.cladRed, { jitter: false });
        for (const z of [10.4, 9.2]) {
          b.box(0.7, 0.05, 0.6, P.hinoki, { at: [X(2.9), 1.12, z], jitter: false });
          b.box(0.08, 0.66, 0.08, P.iron, { at: [X(2.9), 0.46, z], jitter: false });
        }
      }
    }

    // ---- the court garden, with the roofed end of the passage beside it
    const [g0, g1] = mm(0.1, room);
    b.box(g1 - g0, 0.06, ZB - GB, P.moss, { at: [(g0 + g1) / 2, 0, (ZB + GB) / 2], jitter: false });
    stoneLantern(b, 'yukimi', [X(1.3), 0.05, 0.4], { h: 0.95 });
    b.cyl(0.24, 0.42, P.ishigaki, { at: [X(room - 0.8), 0.05, 0.5], segs: 7, jitter: false });
    b.cyl(0.16, 0.02, P.water, { at: [X(room - 0.8), 0.47, 0.5], segs: 7, jitter: false });
    const ST = new Geo();
    for (let i = 0; i < 4; i++) ST.lump(X(2.6 + (i % 2) * 0.25), 0.03, 0.95 - i * 0.62, 0.26, 0.07, i);
    ST.put(b, P.ishigaki);
    shrub(b, [X(0.75), 0, -0.6], 2.7, L.style === 1 ? P.leafAutumn : P.leafDark);
    new Geo().box(X(0.07) - 0.07, X(0.07) + 0.07, 0, 2.1, GB, ZB).put(b, side);
    b.box(0.3, 0.1, ZB - GB, P.ibushiTileOld, { at: [X(0.07), 2.1, (ZB + GB) / 2], jitter: false });
    b.box(0.12, cut ? 0.5 : 2.3, ZB - GB, side, { at: [X(W - 0.07), 0, (ZB + GB) / 2], jitter: false });
    if (!cut) {
      // the lean-to roof over the passage falls towards the garden
      const G = new Geo();
      const ya = 2.85, yb = 2.35;
      G.quad([X(W + 0.12), ya, GB], [X(W + 0.12), ya, ZB], [X(room - 0.15), yb, ZB], [X(room - 0.15), yb, GB]);
      G.quad([X(W + 0.12), ya - 0.12, GB], [X(W + 0.12), ya - 0.12, ZB], [X(room - 0.15), yb - 0.12, ZB], [X(room - 0.15), yb - 0.12, GB]);
      G.quad([X(room - 0.15), yb, GB], [X(room - 0.15), yb, ZB], [X(room - 0.15), yb - 0.12, ZB], [X(room - 0.15), yb - 0.12, GB]);
      G.quad([X(W + 0.12), 2.2, GB], [X(W + 0.12), 2.2, ZB], [X(W + 0.12), ya, ZB], [X(W + 0.12), ya, GB]);
      G.put(b, P.ibushiTileOld);
    }
    b.box(LW, 0.02, ZB - RB, tint(P.earth, -0.03), { at: [lx, 0, (ZB + RB) / 2], jitter: false });
    posts(b, [X(room)], 0, 2.4, (ZB + GB) / 2, dark, 0.12, 0.12);

    // ---- the garden room (zashiki): one storey, open to the court and to the yard
    const o2: Shell = { zf: GB, zb: RB, eave: 2.95, h: 1.2, ovF: 0.6, ovB: 0.8, thick: 0.12 };
    sideWall(b, o2, X(0.07), -s as 1 | -1, side, P.yakisugi);
    sideWall(b, o2, X(W - 0.07), s, side, P.yakisugi);
    plate(b, X(0), X(W), 2.3, o2.eave, GB, plaster, 0.1);
    plate(b, X(0), X(room), 2.3, o2.eave, RB + 0.1, plaster, 0.1);
    plate(b, X(room), X(W), 2.05, o2.eave, RB + 0.1, plaster, 0.1);
    b.box(LW - 0.2, 2.05, 0.04, P.black, { at: [lx, 0, RB + 0.25], jitter: false });
    b.box(room - 0.1, 0.44, RB < GB ? GB - RB - 0.1 : 1, P.hinokiAged, { at: [X(room / 2), 0, (GB + RB) / 2], jitter: false });
    for (const [z, f] of [[GB, '+z'], [RB, '-z']] as const) {
      const d = f === '+z' ? 1 : -1;
      posts(b, [X(0.09), X(room), X(W - 0.09)], 0, 2.4, z + (d > 0 ? 0 : 0.12), dark, 0.13, 0.12);
      for (let i = 0; i < 4; i++) b.lattice(lw, 1.82, dark, { at: [X(0.15 + lw * (i + 0.5)), 0.45, z + d * (i % 2) * 0.045], facing: f, preset: 'shoji', lower: d < 0 ? 0.25 : 0.16, cells: electric && d < 0 ? [1, 2] : [2, 3], backing: electric && d < 0 ? P.windowDark : P.shojiPaper });
      b.box(room - 0.1, 0.09, d > 0 ? 0.6 : 0.9, P.hinokiAged, { at: [X(room / 2), 0.36, z + d * (d > 0 ? 0.32 : 0.48)], jitter: false });
    }
    tileRoof(b, o2, ...mm(-0.15, W + 0.15), { roll: 0.65, n: 1, ridgeH: 0.18, color: P.ibushiTileOld });

    // ---- the yard: well, lavatory, storehouse or shed, and a little garden
    slipGate(b, L, RB);
    well(b, [s * 2.6, 0, -7.1], { hood: true });
    privy(b, [-s * 3.0, 0, -7.0], '+z', 1.4, 1.2, P.ibushiTileOld);
    if (L.kura) {
      kura(b, s * 1.5, -8.9, 3.9, 4.2, { tile });
      shrub(b, [-s * 2.4, 0, -10.6], 3.4, P.leafDark);
      shrub(b, [-s * 2.9, 0, -12.4], 2.0, P.moss);
    } else {
      privy(b, [s * 1.6, 0, -11.9], '+z', 3.6, 2.2, P.ibushiTileOld, { wall: P.sugiBoard });
      shrub(b, [-s * 1.8, 0, -10.2], 4.0, P.leafDark);
      shrub(b, [-s * 2.9, 0, -12.2], 2.2, P.moss);
    }
    backFence(b, RB - 0.9, 1.8, 'boards', L.rnd);

    // ---- electric light, 1912 to 1962 and again
    if (electric && !boxed) {
      b.box(0.04, 0.04, 0.5, P.iron, { at: [X(room), 2.32, FRONT + 0.28], jitter: false });
      b.sphere(0.12, P.windowLit, { at: [X(room), 2.2, FRONT + 0.52], segs: 6, jitter: false });
      b.light([X(room), 0, FRONT + 0.7], 2.6, 0xffd9a0);
    }
    // ---- the front of 1962
    if (boxed) {
      const col = [P.totanBlue, P.totanRust, P.cladGreen][L.style];
      const [x0, x1] = mm(0, W);
      new Geo().box(x0, x1, 2.5, 5.05, UP - 0.1, FRONT + 0.08, true).put(b, col);
      sheet(b, x0 + 0.05, x1 - 0.05, 2.5, 5.05, FRONT + 0.08, col, 0.34);
      new Geo().box(x0 - 0.05, x1 + 0.05, 5.05, 5.14, UP - 0.15, FRONT + 0.16, true).box(x0 - 0.05, x1 + 0.05, 2.42, 2.52, UP, FRONT + 0.85, true).put(b, P.cladGrey);
      for (const u of [W * 0.28, W * 0.72]) b.window(1.5, 0.95, { at: [X(u), 3.35, FRONT + 0.1], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1] });
      plate(b, X(0), X(W), 2.08, 2.5, FRONT, P.mortarGrey, 0.12);
      plate(b, X(0), X(0.3), 0, 2.1, FRONT, P.mortarGrey, 0.12);
      plate(b, X(room - 0.15), X(room + 0.15), 0, 2.1, FRONT, P.mortarGrey, 0.12);
      plate(b, X(W - 0.15), X(W), 0, 2.1, FRONT, P.mortarGrey, 0.12);
      plate(b, X(0.3), X(room - 0.15), 0, 0.5, FRONT, P.mortarGrey, 0.1);
      b.window(room - 0.5, 1.56, { at: [X((room + 0.15) / 2), 0.5, FRONT - 0.06], facing: '+z', frame: P.aluminium, border: 0.05, bars: [3, 1] });
      b.window(LW - 0.34, 2.02, { at: [lx, 0.04, FRONT - 0.06], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1] });
      aerial(b, [X(1.2), 7.1, (UP + ZB) / 2]);
      acUnit(b, [X(0.7), 0, FRONT + 0.32]);
      b.box(0.3, 0.12, 0.18, P.windowLit, { at: [X(room), 2.28, FRONT + 0.1], jitter: false });
      b.light([X(room), 0, FRONT + 0.6], 2.4, 0xf4ecd8);
    }
    // ---- the cafe of 2008
    if (restored) {
      b.group({ at: [X(room + 0.05), 0, FRONT + 0.85], rotY: 0.2 }, () => {
        b.box(0.5, 0.8, 0.06, P.black, { rot: [-0.15, 0, 0], jitter: false });
        sign(b, 0, 0.42, 0.0, 0.38, 0.2, P.black, P.white);
      });
      for (const u of [0.4, 1.0]) {
        b.cyl(0.17, 0.3, P.haniwa, { at: [X(u), 0.1, FRONT + 0.42], rTop: 0.22, segs: 7, jitter: false });
        b.blob(0.27, P.leaf, { at: [X(u), 0.6, FRONT + 0.42], detail: 0 });
      }
      acUnit(b, [X(0.7), 0, RB - 1.3], '-z');
    }
    b.collider(W, FRONT - RB, { at: [xc, 0, (FRONT + RB) / 2] });
    if (L.kura) b.collider(3.9, 4.2, { at: [s * 1.5, 0, -11] });
    b.collider(7.8, 0.3, { at: [0, 0, -13.6] });
  },
};
