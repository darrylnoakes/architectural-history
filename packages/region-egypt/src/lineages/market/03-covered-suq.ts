import { P, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, amphora, bales, band, basket, boxes, courses, flame, flats, floors, hangings, heap, jarRow, leaves, mesh, opening, patches, person, pierced, poles, pot, roofFloor, sack, type Box6 } from './shared';

/*
 * The lane runs through the plot along Z, open under a brick arch at both ends. Twelve shops stand
 * along the front two thirds, six a side. At the back on the left is the cloth hall (qaysariyya): a
 * passage at right angles to the lane between two rows of vaulted rooms. At the back on the right,
 * the sugar boiler's yard. Houses stand behind the shops.
 */
const L = 2, D = 4.3, X1 = L + D;
const PITCH = 3.4, Z1 = 18.9;
const SHOP_Z = [0, 1, 2, 3, 4, 5].map((i) => Z1 - PITCH * (i + 0.5));
const Z0 = Z1 - PITCH * 6;
const H = 3.9, ROOF = 4.75;

/** One shop of the row, drawn with its front along local +Z and its middle at x 0: a raised floor on which the seller sits, shutters folding up and down. */
function shop(b: Builder, kind: number, shut: boolean, wall: number): void {
  const w = PITCH, ow = 2.3;
  pierced(b, -w / 2, w / 2, H, 0.35, wall, [{ x: 0, w: ow, h: 2.0, head: 'flat', sill: 0.75 }], [0, 0, 0], '+z', { skin: true });
  boxes(b, [[-w / 2 + 0.15, w / 2 - 0.15, 0, 0.62, 0, 0.6]], tint(wall, -0.03));
  const wood = [P.cedarMast, P.palmLog, P.mashrabiyaWood][kind % 3];
  boxes(b, [[-ow / 2 - 0.15, ow / 2 + 0.15, 2.75, 2.95, -0.1, 0.06]], wood);
  if (shut) {
    leaves(b, ow, 2.0, wood, [0, 0.75, -0.12], '+z');
    boxes(b, [[-ow / 2, ow / 2, 1.6, 1.72, -0.1, 0.02], [-0.12, 0.12, 1.5, 1.8, -0.1, 0.06]], P.iron);
    return;
  }
  // a dark room, floor at 0.75
  const p: number[] = [], a = ow / 2 + 0.25, d = -2.6;
  for (const x of [-a, a]) p.push(x, 0.75, 0, x, 0.75, d, x, 2.9, d, x, 0.75, 0, x, 2.9, d, x, 2.9, 0);
  p.push(-a, 0.75, d, a, 0.75, d, a, 2.9, d, -a, 0.75, d, a, 2.9, d, -a, 2.9, d, -a, 2.9, 0, a, 2.9, 0, a, 2.9, d, -a, 2.9, 0, a, 2.9, d, -a, 2.9, d);
  mesh(b, p, SHADE);
  floors(b, [[-a, a, d, 0.0]], 0.76, P.reedMat);
  // the upper leaf propped out as a hood, the lower let down as a counter
  mesh(b, [-ow / 2, 2.72, 0.05, ow / 2, 2.72, 0.05, ow / 2, 2.95, 1.0, -ow / 2, 2.72, 0.05, ow / 2, 2.95, 1.0, -ow / 2, 2.95, 1.0], tint(wood, 0.05));
  boxes(b, [[-ow / 2, ow / 2, 0.68, 0.76, 0, 0.75]], wood);
  const sit = (x: number, c: number, t: number) => person(b, [x, 0.77, -0.55], c, { sit: true, head: t });
  const shelf = (ys: number[], cols: number[], h = 0.3) => {
    flats(b, ys.map((y): [number, number, number, number] => [0, y - 0.05, 2.5, 0.05]), P.palmLog, [0, 0, d], '+z', 0.1);
    b.loose(() => cols.forEach((c, i) => flats(b, ys.flatMap((y, j) => [0, 1].map((k): [number, number, number, number] => [-1.0 + ((i + k * cols.length + j) % (cols.length * 2)) * (2.0 / (cols.length * 2 - 1)), y, 0.24, h * (0.8 + ((i + j) % 3) * 0.12)])), c, [0, 0, d], '+z', 0.12)));
  };
  if (kind === 0) { // spices and drugs
    [P.reliefYellow, P.reliefRed, 0x5a4632, P.papyrusGreen].forEach((c, i) => heap(b, [-0.95 + i * 0.44, 0.78, 0.4], 0.21, c, 0.8));
    shelf([1.4, 1.9, 2.35], [P.faienceBlue, P.terracotta, P.linenSail]);
    sit(0.75, P.linenSail, P.white);
  } else if (kind === 1) { // sugar: loaves shaped in clay cones
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.cone(0.16, 0.42, i % 3 ? 0xf3ecdc : 0xd9bd8c, { at: [-0.95 + (i % 3) * 0.42, 0.77, 0.5 - Math.floor(i / 3) * 0.42], segs: 6, ...Q });
    });
    shelf([1.4, 1.95], [0xf3ecdc, 0xd9bd8c, 0xf3ecdc], 0.4);
    sit(0.8, P.doorTurquoise, P.white);
  } else if (kind === 2) { // copper
    pot(b, [-0.8, 0.77, 0.3], 0.26, 0xb8693c); pot(b, [-0.2, 0.77, 0.45], 0.18, 0xc67c48);
    flats(b, [[-0.8, 1.3, 0.5, 0.5], [0, 1.45, 0.6, 0.6], [0.8, 1.3, 0.5, 0.5], [-0.4, 2.1, 0.4, 0.4], [0.5, 2.15, 0.4, 0.4]], 0xc67c48, [0, 0, d], '+z', 0.1);
    b.loose(() => b.cyl(0.34, 0.07, 0xc67c48, { at: [0.35, 0.78, 0.35], segs: 8, ...Q }));
    sit(0.85, P.reliefRed, 0x8a4038);
  } else if (kind === 3) { // sandals and leather
    hangings(b, -1.1, 1.1, 2.6, -0.35, [0x9b6b40, P.reliefRed, 0x9b6b40, P.reliefYellow, 0x7a4e30], 0.7);
    b.loose(() => boxes(b, [0, 1, 2, 3].map((i): Box6 => [-1 + i * 0.35, -0.87 + i * 0.35, 0.77, 0.85, 0.2, 0.55]), P.reliefRed));
    sit(0.8, P.egyptianBlue, P.white);
  } else if (kind === 4) { // grain and beans
    [P.wheatRipe, 0x8a6a48, P.wheatStubble].forEach((c, i) => basket(b, [-0.85 + i * 0.6, 0.77, 0.32], 0.26, c));
    sack(b, [-0.7, 0.76, -1.5], P.linenSail); sack(b, [0.1, 0.76, -1.7], P.linenSail, 0.7);
    sit(0.9, P.linenSail, P.papyrusGreen);
  } else { // cloth
    hangings(b, -1.1, 1.1, 2.62, -0.3, [P.egyptianBlue, P.linenSail, P.reliefRed, P.linenSail, P.faienceBlue], 0.95);
    b.loose(() => boxes(b, [[-1.0, -0.2, 0.77, 0.95, 0.05, 0.55]], P.reliefRed));
    b.loose(() => boxes(b, [[-0.95, -0.25, 0.95, 1.1, 0.05, 0.5]], P.linenSail));
    sit(0.7, P.reliefYellow, P.white);
  }
}

export const coveredSuq: BuildingDef = {
  id: 'covered-suq',
  name: 'Covered market street (suq)',
  style: 'Fatimid to Ottoman, provincial',
  date: 'about 1100',
  summary:
    'The broad paved street of the Romans has become a lane 4 m wide, which is all that people and donkeys need, and all that poles and palm mats can roof. Each trade keeps together. A shop is hardly more than a cupboard: the seller sits on its raised floor and reaches for what is asked. ' +
    'Costly cloth is kept apart in a hall that is locked at night, the qaysariyya, a word that goes back to Caesar. ' +
    'Ibn Jubayr, a traveller from Spain who passed through Qus in 1183, writes of its fine markets and its crowds of pilgrims and merchants from Yemen and India. ' +
    'No market street of that age survives on this bend, so the forms follow what is known of Fustat and Cairo. Upper Egypt still has roofed market streets, as at Esna.',
  materials: ['mud brick and mud plaster', 'fired brick at the arches', 'palm-log poles', 'palm-leaf mats', 'wooden shutters'],
  lookFor: [
    { label: 'Mat roof', note: 'Poles laid from wall to wall with palm matting over them, renewed every few years. The gaps let out the heat and let in a little light.', at: [0, 5.3, 12.4] },
    { label: 'Raised shop floor', note: 'The floor is at the height of a bench, so that the seated trader looks his standing customer in the face.', at: [2.6, 1.0, 17.2] },
    { label: 'Folding shutters', note: 'The shop shuts with two boards. By day the upper one is a sunshade and the lower one a counter.', at: [-2.9, 3.1, 13.8] },
    { label: 'Cloth hall (qaysariyya)', note: 'A row of small vaulted rooms on each side of a passage, with one strong door to the lane. Silk and Indian cotton could be left there overnight.', at: [-9.4, 4.2, -5.6] },
    { label: 'Pointed arch', note: 'A brick arch marks the end of the market, with a pair of doors that are closed after dark.', at: [0, 5.35, 19.8] },
    { label: 'Sugar boiler’s yard', note: 'Cane came to Egypt after the Arab conquest. The juice is boiled in copper pans and set in clay cones, and by the 1200s this was a chief industry of the region.', at: [9.0, 1.7, -9.5] },
  ],
  modelledOn: 'Generic; forms from Fustat and Cairo, the size guessed for a town like Qus',
  revisions: [
    { year: 1400, note: 'By about 1400 half the shops are shut and part of the matting has not been replaced. Plague had returned again and again since 1348, and the pilgrims and spice merchants no longer came by this road.' },
  ],
  build(b) {
    const thin = b.since(1400);
    const mud = P.mudPlasterNile, br = P.mudBrickEgypt, fired = mix(P.romanBrickEgypt, P.mudBrickEgypt, 0.3);
    const cut = b.cutaway;
    floors(b, [[-L, L, -20, 20]], 0.04, tint(P.nileMud, 0.12));
    floors(b, [[-X1, -L, Z0, Z1], [L, X1, Z0, Z1]], 0.03, tint(P.nileMud, 0.08));

    // ---- the twelve shops, their flat roofs and the wall behind them
    b.sym((s) => {
      SHOP_Z.forEach((z, i) => {
        const k = (i * 2 + (s > 0 ? 0 : 3) + (i > 2 ? 1 : 0)) % 6;
        const wall = [mud, tint(mud, 0.04), P.limewashNile, tint(mud, -0.03)][(i + (s > 0 ? 1 : 0)) % 4];
        b.group({ at: [s * L, 0, z], rotY: (-s * Math.PI) / 2 }, () => {
          shop(b, k, thin && (i + (s > 0 ? 0 : 1)) % 2 === 0, wall);
          if (i % 3 === 0) flame(b, [-1.02, 1.95, 0.12], 1.9, 0.05);
        });
      });
      const x0 = s > 0 ? L : -X1, x1 = s > 0 ? X1 : -L;
      boxes(b, [[s > 0 ? X1 - 0.35 : -X1, s > 0 ? X1 : -X1 + 0.35, 0, H, Z0, Z1], [x0, x1, 0, H, Z1 - 0.02, Z1 + 0.3], [x0, x1, 0, H, Z0 - 0.3, Z0 + 0.02]], br);
      roofFloor(b, x0, x1, Z0 - 0.3, Z1 + 0.3, H, 0.4, tint(br, 0.03), tint(mud, 0.03), 0.28);
      b.collider(D, Z1 - Z0, { at: [(s * (L + X1)) / 2, 0, (Z0 + Z1) / 2] });
      for (const z of [Z0 - 0.15, Z1 + 0.15]) b.collider(D, 0.3, { at: [(s * (L + X1)) / 2, 0, z] }); // the end walls
    });

    // ---- the houses behind: two floors on the right, a store and a yard on the left
    const house = (x0: number, x1: number, z0: number, z1: number, h: number, c: number, key: string) => {
      const m = (x0 + x1) / 2, n = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
      b.batterWall(w, h, d, c, { at: [m, 0, n], batter: 0.025 });
      b.collider(w, d, { at: [m, 0, n] });
      const i = 0.025 * h;
      roofFloor(b, x0 + i, x1 - i, z0 + i, z1 - i, h - 0.02, 0.5, c, tint(mud, 0.04), 0.3);
      for (const [f, at, len] of [['+x', [x1 - i / 2, 0, n], d], ['-x', [x0 + i / 2, 0, n], d], ['+z', [m, 0, z1 - i / 2], w], ['-z', [m, 0, z0 + i / 2], w]] as const) {
        const ws: [number, number, number, number][] = h > 5 ? [[-len * 0.28, 4.3, 0.6, 0.9], [len * 0.24, 4.3, 0.6, 0.9]] : [[len * 0.2, 2.4, 0.5, 0.45]];
        flats(b, ws, SHADE, [...at], f, 0.1);
        flats(b, ws.flatMap(([u, v, a, t]): [number, number, number, number][] => [[u, v + t, a + 0.3, 0.13], [u, v, 0.05, t], [u, v + t / 2, a, 0.05]]), P.palmLog, [...at], f, 0.13);
        patches(b, len, h, tint(c, -0.035), [...at], f, key + f, 3);
      }
    };
    house(X1 + 0.05, 13.4, 9.2, 18.6, 6.7, mud, 'a');
    house(X1 + 0.05, 12.6, -1.2, 9.1, 5.9, tint(br, 0.05), 'b');
    house(-13.0, -X1 - 0.05, 8.4, 18.4, 3.6, tint(br, 0.02), 'c');
    house(-12.2, -X1 - 0.05, -1.4, 8.3, 6.4, tint(mud, -0.02), 'd');
    for (const [x, z, f] of [[13.4, 12.4, '+x'], [12.6, 2, '+x'], [-13.0, 15, '-x'], [-12.2, 5.5, '-x']] as const) leaves(b, 1.05, 1.95, P.cedarMast, [x, 0.05, z], f, 0.04);
    b.malqaf(1.5, 1.9, mud, { at: [8.2, 6.7, 11], facing: '-z' });
    b.box(2.0, 2.0, 2.2, mud, { at: [11.6, 6.7, 16.6] });
    flats(b, [[0, 0.05, 0.8, 1.65]], SHADE, [11.6, 6.7, 15.5], '-z', 0.03);
    b.loose(() => {
      floors(b, [[8, 11, 1, 3.4]], 5.96, P.wheatRipe); floors(b, [[-11, -8.4, 1, 3]], 6.46, P.reliefRed);
    });
    jarRow(b, 7.6, 8.4, 2, 5.9, 7.6, 0.8, 0xb58560); jarRow(b, -10.8, -10.0, 2, 6.4, 6.8, 0.8, 0xb58560);
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.log(0.2, 2.4, P.wheatStubble, { at: [-9.8, 3.62 + (i > 2 ? 0.34 : 0), 11 + (i % 3) * 0.42 + (i > 2 ? 0.2 : 0)], segs: 5, ...Q });
    });

    // ---- the cloth hall: four rooms on either side of a passage, one door on the lane
    const hx0 = -15.6, hx1 = -3.0, pz = -10.8, pw = 2.6, rd = 4.4, rw = (hx1 - hx0) / 4;
    const bm = tint(P.mudBrickPale, 0.02);
    b.brickVault(rw, rd, 4.0, bm, { at: [(hx0 + hx1) / 2, 0, pz + pw / 2 + rd / 2], n: 4, walls: 2.3, front: 'wall', back: { kind: 'door', w: 1.0, h: 1.9, color: P.cedarMast }, low: true });
    b.brickVault(rw, rd, 4.0, bm, { at: [(hx0 + hx1) / 2, 0, pz - pw / 2 - rd / 2], n: 4, walls: 2.3, front: { kind: 'door', w: 1.0, h: 1.9, color: P.cedarMast }, back: 'wall', low: true });
    boxes(b, [[hx0 - 0.05, hx0 + 0.5, 0, 3.6, pz - pw / 2 - 0.1, pz + pw / 2 + 0.1]], bm);
    floors(b, [[hx0 + 0.4, -L, pz - pw / 2, pz + pw / 2]], 0.05, P.cliffLimestone);
    // the wall to the lane, limewashed, with the locked gate in a brick arch
    const g = pw + rd * 2;
    pierced(b, -g / 2, g / 2, 4.6, 1.0, P.limewashNile, [{ x: 0, w: 1.9, h: 3.3, head: 'pointed' }], [-L, 0, pz], '+x', {});
    band(b, 1.9, 3.3, 'pointed', 0.34, fired, [-L, 0, pz], '+x', 0.05);
    flats(b, [[0, 4.0, 4.4, 0.32]], fired, [-L, 0, pz], '+x', 0.03);
    opening(b, 1.86, 3.26, 'pointed', P.mashrabiyaWood, [-L - 0.35, 0.05, pz], '+x');
    flats(b, [[0, 0, 0.05, 3.1], [0, 0.6, 1.8, 0.1], [0, 1.7, 1.8, 0.1], [-0.5, 1.15, 0.1, 0.1], [0.5, 1.15, 0.1, 0.1]], P.iron, [-L - 0.35, 0.05, pz], '+x', 0.06);
    boxes(b, [[-L - 0.32, -L - 0.12, 1.35, 1.6, pz - 0.18, pz + 0.18]], P.iron);
    // mats over the passage, and bales waiting in it
    b.loose(() => {
      if (!cut) boxes(b, [0, 1, 2].map((i): Box6 => [hx0 + 0.8 + i * 3.7, hx0 + 4.1 + i * 3.7, 3.5, 3.56, pz - pw / 2 - 0.2, pz + pw / 2 + 0.2]), P.reedMat);
    });
    boxes(b, [0, 1, 2, 3, 4].map((i): Box6 => { const x = hx0 + 1.4 + i * 2.4; return [x - 0.07, x + 0.07, 3.36, 3.5, pz - pw / 2 - 0.4, pz + pw / 2 + 0.4]; }), P.palmLog);
    bales(b, [[-6.6, 0.05, pz + 0.7, 1.0, 0.7, 0.8], [-10.8, 0.05, pz - 0.7, 1.1, 0.7, 0.8], [-10.8, 0.75, pz - 0.7, 0.9, 0.55, 0.7]], P.egyptianBlue);
    person(b, [-8.4, 0.05, pz], P.linenSail, { head: P.white });
    b.collider(12.6, rd, { at: [(hx0 + hx1) / 2, 0, pz + pw / 2 + rd / 2] });
    b.collider(12.6, rd, { at: [(hx0 + hx1) / 2, 0, pz - pw / 2 - rd / 2] });
    b.sym((s) => b.collider(1.0, (g - 1.9) / 2, { at: [-L - 0.5, 0, pz + (s * (g + 1.9)) / 4] })); // the wall to the lane, either side of the gate
    b.collider(0.55, pw + 0.2, { at: [hx0 + 0.225, 0, pz] });

    // ---- the sugar boiler's yard, its wall along the lane
    const yx = 14.6, yz0 = -19.0, yz1 = Z0 - 0.5;
    boxes(b, [[L, L + 0.45, 0, 3.0, yz0, -11.4], [L, L + 0.45, 0, 3.0, -9.2, yz1], [L, yx, 0, 2.4, yz0, yz0 + 0.45], [yx - 0.45, yx, 0, 2.4, yz0, yz1], [X1, yx, 0, 2.4, yz1 - 0.45, yz1]], tint(br, 0.03));
    boxes(b, [[L - 0.05, L + 0.5, 2.3, 2.6, -11.6, -9.0]], P.palmLog);
    // the walls, with the way in from the lane left open
    b.collider(0.45, -11.4 - yz0, { at: [L + 0.225, 0, (yz0 - 11.4) / 2] });
    b.collider(0.45, yz1 + 9.2, { at: [L + 0.225, 0, (yz1 - 9.2) / 2] });
    b.collider(yx - L, 0.45, { at: [(L + yx) / 2, 0, yz0 + 0.225] });
    b.collider(0.45, yz1 - yz0, { at: [yx - 0.225, 0, (yz0 + yz1) / 2] });
    b.collider(yx - X1, 0.45, { at: [(X1 + yx) / 2, 0, yz1 - 0.225] });
    floors(b, [[L + 0.4, yx - 0.4, yz0 + 0.4, yz1 - 0.4]], 0.035, tint(P.nileMud, 0.06));
    boxes(b, [[7.4, 12.6, 0, 0.95, -10.6, -8.6]], fired);
    b.collider(5.2, 2.0, { at: [10, 0, -9.6] }); // the furnace under the pans
    for (let i = 0; i < 3; i++) {
      const x = 8.4 + i * 1.6;
      b.loose(() => b.cyl(0.62, 0.22, 0xb8693c, { at: [x, 0.92, -9.6], rTop: 0.75, segs: 9, ...Q }));
      b.loose(() => b.cyl(0.62, 0.04, [0x6d4a2a, 0x8b6236, 0xa9803f][i], { at: [x, 1.1, -9.6], segs: 9, ...Q }));
      flats(b, [[x, 0.05, 0.55, 0.5]], SHADE, [0, 0, -8.6], '+z', 0.02);
      if (i < 2) flats(b, [[x, 0.05, 0.3, 0.25]], P.windowLit, [0, 0, -8.6], '+z', 0.035);
    }
    b.light([9.2, 0, -7.9], 3, 0xff8a3a);
    b.loose(() => b.box(9.4, 0.12, 4.6, P.reedMat, { at: [9.4, 2.95, -16.3], rot: [0.06, 0, 0] }));
    poles(b, [[5, 0, -14.2, 2.85], [9.4, 0, -14.2, 2.85], [13.8, 0, -14.2, 2.85]]);
    // the cones: full ones draining under the shed, and a stack of cane
    b.loose(() => {
      for (let i = 0; i < 10; i++) b.cone(0.26, 0.7, i % 3 === 0 ? 0xf3ecdc : 0xa66a48, { at: [5.4 + (i % 5) * 0.62, 0.04, -16.6 - Math.floor(i / 5) * 0.65], segs: 6, ...Q });
    });
    b.loose(() => {
      for (let i = 0; i < 6; i++) b.log(0.24, 3.2, i % 2 ? P.caneGreen : tint(P.caneGreen, -0.07), { at: [11.4, 0.04 + (i > 3 ? 0.4 : 0), -17.8 + (i % 4) * 0.5 + (i > 3 ? 0.25 : 0)], segs: 5, ...Q });
    });
    person(b, [8.0, 0.04, -11.3], 0x9b7a58, { bare: true, head: P.white });
    amphora(b, [4.0, 0.04, -4.0], 0.9, 0xb58560); amphora(b, [4.6, 0.04, -3.6], 0.9, 0xb58560);

    // ---- the brick arches at the two ends
    for (const [z, f] of [[19.6, '+z'], [-19.6, '-z']] as const) {
      const back = z < 0;
      pierced(b, back ? -4.6 : -3.4, back ? 4.6 : 3.4, 6.0, 0.8, fired, [{ x: 0, w: 3.5, h: 4.5, head: 'pointed' }], [0, 0, z], f, {});
      band(b, 3.5, 4.5, 'pointed', 0.3, tint(fired, 0.09), [0, 0, z], f, 0.04);
      flats(b, [[0, 5.2, 5.4, 0.35]], P.limewashNile, [0, 0, z], f, 0.03);
      if (!back) for (const s of [-1, 1]) courses(b, 1.4, 5, 0.6, fired, [s * 2.6, 0, z], f, 'gate' + s, 3);
      b.sym((s) => {
        b.box(0.1, 3.3, 1.65, P.mashrabiyaWood, { at: [s * 1.7, 0.05, back ? z + 1.65 : z - 1.65], ...Q });
        b.collider(1.7, 0.8, { at: [s * 2.6, 0, back ? z + 0.4 : z - 0.4] });
        if (back) b.collider(1.15, 0.8, { at: [s * 4.025, 0, z + 0.4] }); // this arch has wider piers
        b.collider(0.2, 1.65, { at: [s * 1.7, 0, back ? z + 1.65 : z - 1.65] }); // the open leaf
      });
    }

    // ---- the roof of the lane: poles on short posts, and mats with gaps between them
    const n = 27, step = 37.2 / n;
    boxes(b, Array.from({ length: n }, (_, i): Box6 => { const z = -18.6 + (i + 0.5) * step; return [-L - 0.7, L + 0.7, ROOF - 0.1 + (i % 3) * 0.02, ROOF + 0.02 + (i % 3) * 0.02, z - 0.06, z + 0.06]; }), P.palmLog);
    boxes(b, [-1, 1].flatMap((s): Box6[] => [[s * (L + 0.3) - 0.09, s * (L + 0.3) + 0.09, ROOF - 0.26, ROOF - 0.1, -18.6, 18.6]]), P.palmLog);
    poles(b, [-1, 1].flatMap((s) => [-18, -14.4, -7.4, -3.2, 0.4, 4.6, 8.8, 13, 17.4].map((z): [number, number, number, number] => [s * (L + 0.3), H, z, ROOF - 0.2 - H])));
    // one length of lane is opened up when the model is shown alone, so that the shops can be seen
    const mats: Record<string, number[]> = { a: [], c: [], d: [] };
    for (let i = 0; i < 18; i++) {
      const z = -17.6 + i * 2.05, k = 'acd'[(i * 2 + (i > 8 ? 1 : 0)) % 3];
      if (thin && [2, 5, 6, 11, 14].includes(i)) continue;
      if (cut && z > 3.5 && z < 17) continue;
      const w = 0.93 + ((i * 7) % 3) * 0.03, y = ROOF + 0.1, dx = ((i * 5) % 4) * 0.12 - 0.18;
      const P0 = [-L - 0.65 + dx, y + 0.05, L + 0.65 + dx];
      mats[k].push(P0[0], y, z - w, P0[0], y, z + w, 0, y + 0.12, z + w, P0[0], y, z - w, 0, y + 0.12, z + w, 0, y + 0.12, z - w, 0, y + 0.12, z - w, 0, y + 0.12, z + w, P0[2], y, z + w, 0, y + 0.12, z - w, P0[2], y, z + w, P0[2], y, z - w);
    }
    b.loose(() => {
      mesh(b, mats.a, P.reedMat); mesh(b, mats.c, tint(P.reedMat, -0.07)); mesh(b, mats.d, mix(P.reedMat, P.palmLog, 0.35));
    });

    // ---- people in the lane
    donkey(b, [0.7, 0.04, 6.2], 0.1, { panniers: true });
    const crowd = [[-0.6, 15.6, P.linenSail, P.white], [0.8, 13.4, P.egyptianBlue, P.egyptianBlue], [-0.4, 9.6, P.linenSail, P.reliefRed], [0.9, 8.0, P.reliefYellow, P.white], [-1.0, 1.8, 0x3a3430, 0x3a3430], [0.6, -4.6, P.linenSail, P.white], [-1.0, -9.6, P.doorTurquoise, P.white], [0.2, -16.0, P.linenSail, P.papyrusGreen]] as const;
    crowd.forEach(([x, z, c, h], i) => { if (!thin || i % 2) person(b, [x, 0.04, z], c, { head: h }); });
    b.loose(() => b.lathe([[0.02, 0], [0.12, 0.12], [0.1, 0.26], [0.03, 0.4]], P.windowLit, { at: [0, 3.3, 17.4], segs: 6, ...Q }));
    b.loose(() => b.beam([0, 3.68, 17.4], [0, 4.7, 17.4], 0.03, 0.03, P.iron, Q));
    b.light([0, 0, 17.4], 3.4, 0xffa050);
  },
};
