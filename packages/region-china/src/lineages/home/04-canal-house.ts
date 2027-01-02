import { P, bays, spread, tint, type BuildingDef } from '@ah/kit';
import { boards, grille, hebu, jar, laneSide, pave, vegetables } from './shared';

const fx = bays([4.0, 4.8, 4.0]); // the front range, the width of the plot
const FW = fx[3] - fx[0];
const FZ = 13.9; // its street wall
const FD = 6.0;
const G = 3.3; // ground storey
const U = 5.7; // eaves of the upper storey
const hx = bays([3.4, 4.2, 3.4]); // the family hall
const HW = hx[3] - hx[0];
const HF = 4.2; // its front, on the skywell
const HD = 6.0;
const HH = 3.7;
const BACK = -14.9; // the back wall on the canal

export const canalHouse: BuildingDef = {
  id: 'canal-house',
  name: 'Shop-house on the canal',
  style: 'Southern Song',
  date: 'c. 1135',
  summary:
    'The Jin army burnt the city in 1130, and it is rebuilt as a city of streets rather than walled wards: shops now open straight onto the street, with the canal behind. ' +
    'The front range is a shop of two storeys whose front is closed at night with removable boards and opened by day under a mat awning; behind a small skywell the family has its hall with lattice doors, and at the back stone steps (a hebu) go down to the canal and the family boat. ' +
    'The roofs are steeper than the Tang roof and their corners sweep up, as Jiangnan roofs now do. ' +
    'The canals behind the houses are as the Pingjiang map of 1229 shows them; the shopfronts follow the Qingming scroll, which shows Kaifeng in the north early in the twelfth century, as no Song house of this kind survives.',
  materials: ['timber frame, tung-oiled', 'lime plaster', 'grey tile', 'Wukang stone and granite for steps', 'paper-backed lattice', 'bamboo matting'],
  modelledOn:
    'The streets and back canals of the Pingjiang map (Suzhou, 1229), and the shops in the Qingming scroll attributed to Zhang Zeduan (Kaifeng, early twelfth century). A generic reconstruction, not one house.',
  influences: ['pingjiang-map'],
  lookFor: [
    { label: 'Shutter boards', note: 'Each morning the boards are lifted out of a groove in the sill and the beam, and the whole bay opens to the street; at night they go back in.', at: [0, 1.6, FZ + 0.1] },
    { label: 'Mat awning', note: 'A sloping screen of bamboo matting on poles shades the shop counter; the Qingming scroll is full of them.', at: [0, 2.9, FZ + 1.3] },
    { label: 'Upswept corners', note: 'The corners of the roof turn up, the Jiangnan manner that grows stronger from the Song on.', at: [FW / 2 + 0.9, U + 0.5, FZ + 1.2] },
    { label: 'Lattice doors', note: 'The family hall opens on the skywell with tall leaves of lattice backed with paper, which can be lifted out in summer.', at: [0, 2.0, HF + 0.15] },
    { label: 'Canal steps (hebu)', note: 'A water gate in the back wall and stone steps down to the canal, for water, washing and the boat that carries goods to the shop.', at: [-1.2, 0.4, -15.9] },
  ],
  build(b) {
    const s = laneSide(b);
    const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.06), tint(P.lacquerBrown, 0.06)]);
    const dark = tint(wood, -0.18);
    const plaster = tint(P.whitewash, b.range(-0.06, -0.01));
    const tile = P.greyTile;
    const song = { sag: 0.3, upturn: 0.45, flare: 0.12, sweep: 0.6, reach: 0.15, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, ridgeH: 0.36 };
    const shopBays = b.variant === 0 || b.seed % 2 === 0 ? 2 : 1; // one bay or two of open shop

    // ---- the front range: two storeys, its street front of boards
    const fc = FZ - FD / 2;
    const fb = FZ - FD;
    b.box(FW, 0.3, FD, P.wukangStone, { at: [0, 0, fc] });
    b.box(FW - 0.2, U - 0.3, FD - 0.2, plaster, { at: [0, 0.3, fc] });
    for (const x of fx) b.box(0.24, U - 0.3, 0.24, wood, { at: [Math.max(fx[0] + 0.12, Math.min(fx[3] - 0.12, x)), 0.3, FZ - 0.08] });
    b.box(FW, 0.3, 0.28, wood, { at: [0, G - 0.3, FZ - 0.05] });
    b.box(FW, 0.22, 0.26, wood, { at: [0, U - 0.22, FZ - 0.05] });
    // the ground storey: shop bays of boards (one bay with boards out and the counter showing), the house door
    const shop = s > 0 ? [2, 1, 0].slice(0, shopBays) : [0, 1, 2].slice(0, shopBays);
    for (let i = 0; i < 3; i++) {
      const x0 = fx[i] + 0.12;
      const x1 = fx[i + 1] - 0.12;
      const cx = (x0 + x1) / 2;
      const bw = x1 - x0;
      if (shop.includes(i)) {
        if (i === shop[0]) {
          // opened: the dark shop inside, the counter across it, a few boards stacked at the side
          b.panel(bw, G - 0.6, 0x241d18, { at: [cx, 0.3, FZ - 0.08], facing: '+z', depth: 0.02, glow: false });
          b.box(bw - 0.6, 1.0, 0.5, wood, { at: [cx, 0.3, FZ - 0.4] });
          b.box(bw - 0.5, 0.06, 0.6, tint(wood, 0.08), { at: [cx, 1.3, FZ - 0.4], jitter: false });
          b.loose(() => { boards(b, 0.9, G - 0.6, [x1 - 0.5, 0.3, FZ - 0.02], '+z', wood, 0.3); });
          for (let k = 0; k < 3; k++) jar(b, [cx - 1.2 + k * 0.6, 1.36, FZ - 0.45], 0.16, k % 2 ? P.terracotta : tint(P.greyBrick, -0.1));
        } else {
          boards(b, bw, G - 0.6, [cx, 0.3, FZ - 0.02], '+z', wood, 0.3);
        }
      } else {
        // the house door in a plastered bay, and a little lattice window
        b.panel(1.3, 2.2, dark, { at: [cx - s * 0.6, 0.3, FZ - 0.08], facing: '+z', depth: 0.06 });
        b.panel(0.04, 2.15, tint(dark, -0.2), { at: [cx - s * 0.6, 0.32, FZ - 0.08], facing: '+z', depth: 0.08 });
        b.lattice(1.1, 0.9, wood, { at: [cx + s * 1.0, 1.4, FZ - 0.1], facing: '+z', pattern: 'grid', cells: [4, 3] });
      }
    }
    // the upper storey: a run of lattice windows behind a low rail
    for (let i = 0; i < 3; i++) {
      const xs = spread(2, fx[i] + 0.2, fx[i + 1] - 0.2);
      for (const x of xs) b.lattice((fx[i + 1] - fx[i] - 0.5) / 2, 1.35, wood, { at: [x, G + 0.75, FZ - 0.08], facing: '+z', pattern: i === 1 ? 'diamond' : 'grid', cells: [3, 5] });
    }
    grille(b, FW - 0.3, 0.7, [0, G + 0.1, FZ - 0.08], '+z', 22, 2, wood, 0.25, 0.05);
    // the back of the front range, on the skywell: a door and two windows
    b.panel(1.2, 2.1, dark, { at: [-s * 2.0, 0.3, fb + 0.1], facing: '-z', depth: 0.06 });
    for (const x of [fx[1] + 0.8, fx[2] - 0.8]) b.lattice(1.0, 1.2, wood, { at: [x, G + 0.8, fb + 0.1], facing: '-z', pattern: 'grid', cells: [3, 4] });
    b.curvedRoof(FW, FD, 2.0, tile, { at: [0, U, fc], form: 'xuanshan', overhang: 1.1, verge: 0.2, wall: plaster, ...song });

    // ---- the awning of bamboo matting over the shop, on two poles
    const ax = (fx[shop[0]] + fx[shop[0] + 1]) / 2;
    const aw = 4.6;
    b.loose(() => { b.beam([ax - aw / 2, G - 0.3, FZ + 0.1], [ax - aw / 2, G - 0.9, FZ + 2.0], 0.02, 0.02, P.bamboo); });
    b.loose(() => { b.group({ at: [ax, G - 0.6, FZ + 1.05], rot: [0.32, 0, 0] }, () => b.box(aw, 0.04, 2.0, tint(P.reed, -0.1))); });
    b.loose(() => { b.sym((k) => b.cyl(0.05, G - 0.9, P.bamboo, { at: [ax + k * (aw / 2 - 0.15), 0, FZ + 1.95], segs: 5 })); });
    // a hanging signboard on a post by the shop: a dark board with a few gilded strokes
    const sx = ax + aw / 2 + 0.4;
    b.loose(() => {
      b.box(0.1, 3.6, 0.1, dark, { at: [sx, 0, FZ + 0.6] });
      b.box(0.5, 1.5, 0.06, P.lacquerBlack, { at: [sx, 1.6, FZ + 0.68] });
      for (const y of [2.6, 2.2, 1.85]) b.box(0.22, 0.06, 0.02, P.gold, { at: [sx + (y === 2.2 ? 0.03 : -0.02), y, FZ + 0.72], jitter: false });
    });

    // ---- the skywell, paved, with blank side walls and a covered way along the lane side
    const wz0 = HF;
    const wz1 = fb;
    pave(b, FW - 0.4, wz1 - wz0, P.greyBrick, [0, 0, (wz0 + wz1) / 2]);
    b.box(0.6, 0.25, 0.6, P.jinshanGranite, { at: [s * 1.8, 0, (wz0 + wz1) / 2] });
    jar(b, [s * 1.8, 0.25, (wz0 + wz1) / 2], 0.36, tint(P.greyBrickDark, 0.05));
    b.box(0.3, 3.2, wz1 - wz0, plaster, { at: [-s * (FW / 2 - 0.15), 0, (wz0 + wz1) / 2] });
    b.box(0.3, 3.2, wz1 - wz0, plaster, { at: [s * (FW / 2 - 0.15), 0, (wz0 + wz1) / 2] });
    b.eaveSkirt(1.2, wz1 - wz0, 1.0, 0.5, tile, { at: [s * (FW / 2 - 0.9), 2.7, (wz0 + wz1) / 2], only: [s > 0 ? '-x' : '+x'], sag: 0.2 });
    for (const z of [wz0 + 0.4, wz1 - 0.4]) b.box(0.14, 2.7, 0.14, wood, { at: [s * (FW / 2 - 1.95), 0, z] });

    // ---- the family hall: three bays on a low step, lattice doors on the skywell
    const hc = HF - HD / 2;
    const hb = HF - HD;
    b.terrace(HW + 0.6, HD + 0.4, 0.3, P.wukangStone, { at: [0, 0, hc], stairs: [{ side: '+z', w: 2.0 }] });
    b.pillars(hx, [HF], 0.15, HH - 0.3, wood, { at: [0, 0.3, 0], base: P.jinshanGranite, baseH: 0.12, segs: 6 });
    b.box(HW, HH - 0.3, HD - 0.3, plaster, { at: [0, 0.3, hc - 0.15] });
    b.box(HW + 0.3, 0.26, 0.22, wood, { at: [0, HH - 0.26, HF] });
    for (const x of spread(4, hx[1], hx[2])) b.lattice((hx[2] - hx[1] - 0.2) / 4, 2.7, wood, { at: [x, 0.3, HF - 0.25], facing: '+z', pattern: 'grid', cells: [3, 8], lower: 0.33 });
    for (const k of [0, 2]) {
      const cx = (hx[k] + hx[k + 1]) / 2;
      for (const x of spread(2, hx[k] + 0.2, hx[k + 1] - 0.2)) b.lattice((hx[k + 1] - hx[k] - 0.5) / 2, 1.5, wood, { at: [x, 1.3, HF - 0.25], facing: '+z', pattern: 'grid', cells: [3, 5] });
      b.panel(hx[k + 1] - hx[k] - 0.3, 1.0, tint(wood, -0.05), { at: [cx, 0.3, HF - 0.3], facing: '+z', depth: 0.05 });
    }
    b.curvedRoof(HW, HD, 1.85, tile, { at: [0, HH, hc], form: 'xuanshan', overhang: 1.0, verge: 0.3, wall: plaster, ...song, upturn: 0.4 });
    // the walls round the back yard
    b.panel(1.1, 2.0, dark, { at: [s * 2.6, 0.3, hb], facing: '-z', depth: 0.06 });
    const yz0 = BACK;
    const yz1 = hb;
    b.sym((k) => {
      b.box(0.3, 2.6, yz1 - yz0, plaster, { at: [k * (FW / 2 - 0.15), 0, (yz0 + yz1) / 2] });
      b.coping(yz1 - yz0, 0.3, tile, { at: [k * (FW / 2 - 0.15), 2.6, (yz0 + yz1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    });
    // the back wall on the canal, with its water gate
    const wgx = -1.2;
    for (const [a, c] of [[-FW / 2, wgx - 0.8], [wgx + 0.8, FW / 2]] as [number, number][]) {
      b.box(c - a, 2.6, 0.3, plaster, { at: [(a + c) / 2, 0, BACK] });
      b.coping(c - a, 0.3, tile, { at: [(a + c) / 2, 2.6, BACK], ridge: P.greyTileLight, curl: false });
    }
    b.box(1.6, 0.4, 0.34, P.jinshanGranite, { at: [wgx, 2.2, BACK] });
    b.box(1.4, 2.2, 0.06, dark, { at: [wgx - 0.45, 0, BACK - 0.35], rotY: -0.9 });
    b.coping(1.9, 0.4, tile, { at: [wgx, 2.6, BACK], ridge: P.greyTileLight });

    // ---- the back yard: a well, the vegetable plot, a washing stone, and the steps to the canal
    pave(b, 2.2, yz1 - yz0 - 0.3, P.greyBrick, [wgx, 0, (yz0 + yz1) / 2]);
    vegetables(b, s * 3.4, -9.8, 5.2, 6.4);
    b.box(0.9, 0.55, 0.9, P.jinshanGranite, { at: [-s * 4.6, 0, -6.2] });
    b.box(0.5, 0.02, 0.5, P.windowDark, { at: [-s * 4.6, 0.55, -6.2], jitter: false, glow: false });
    jar(b, [-s * 4.6, 0, -11.0], 0.4, tint(P.greyBrickDark, 0.08));
    jar(b, [-s * 5.3, 0, -11.6], 0.3, P.terracotta);
    hebu(b, wgx, -16, { boat: true, dir: 1 });
  },
};
