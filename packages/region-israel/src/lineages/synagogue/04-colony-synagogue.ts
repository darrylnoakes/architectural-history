import { P, datePalm, mix, tint, type BuildingDef } from '@ah/kit';
import { ark, pews, star } from './shared';

const X = 6, CZ = -1.6, Z = 9, ZB = CZ - Z, ZF = CZ + Z, T = 0.6; // the hall, 12 x 18 outside
const F = 0.9, H = 7.6, RISE = 3; // floor, wall top, roof
const GY = 4.6; // gallery floor

export const colonySynagogue: BuildingDef = {
  id: 'colony-synagogue',
  name: 'The colony’s synagogue',
  style: 'Colony building with a European front',
  date: '1889',
  summary:
    'The first large building of a Jewish farming colony, set at the top of its street where everyone can see it. After centuries in which synagogues here kept behind plain walls, this one has tall windows, a gable and a flight of steps. ' +
    'It mixes local stone with things brought by sea: red tiles from Marseilles, iron columns, sawn timber and window glass. Women sit in a gallery on three sides. The settlers paid what they could, and Baron Edmond de Rothschild paid for much of the rest. ' +
    'An old story in the colony says that, as permission was slow to come, the Ottoman officials were told it was a store for farm tools.',
  materials: ['kurkar sandstone', 'limestone dressings', 'Marseilles roof tiles', 'cast-iron columns', 'pine boards', 'glass'],
  modelledOn:
    'The Great Synagogue of Rishon LeZion, built from 1885 to 1889 and still in use. The position, the gabled front, the gallery and the material follow it; the size, the windows and the porch are simplified, and the building here is smaller in detail. Its gable was raised and given a star in the years of British rule.',
  influences: ['marseilles-tiles', 'rothschild'],
  revisions: [
    { year: 1935, note: 'The front gable has been raised in steps and carries a six-pointed star, and coloured glass has been put in the windows. The gable at Rishon LeZion was altered under British rule; the year here is approximate.' },
    { year: 1950, note: 'Electric chandeliers hang in the hall, and a plastered side building holds a small room for weekday prayers.' },
  ],
  lookFor: [
    { label: 'Front gable', note: 'The gable hides the end of the tiled roof and gives the street a public face. A round window lights the gallery behind it. The six-pointed star became a common sign on synagogues in the 1800s; this one gained its star later.', at: [0, 9.2, ZF + 0.2] },
    { label: 'Round-headed windows', note: 'Tall windows with a pale stone border light the hall and the gallery together. The coloured glass is later.', at: [-X - 0.1, 4.6, CZ] },
    { label: 'Women’s gallery', note: 'Women prayed upstairs behind a rail, on a floor carried by thin iron columns, and had their own stair and door.', at: [-3, GY + 0.6, -3] },
    { label: 'Ark and platform', note: 'The scrolls are kept on the wall towards Jerusalem. They are read from the railed platform in the middle of the hall.', at: [0, 4, ZB + 1.3] },
    { label: 'Red tile roof', note: 'Interlocking tiles made in Marseilles came by ship to Jaffa. The colonies used them almost everywhere.', at: [-3.4, H + 1.6, CZ - 3] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.kurkarSandstone, trim = P.melekeLimestone, inner = P.limePlasterLevant, solid = { jitter: false as const };
    const wall = { manner: 'block' as const, stones: 60, jitter: false };
    const D = Z * 2, zf0 = 4; // the last length of the right wall, by the stair, always stands

    // ---- base and walls
    b.box(X * 2 + 0.3, F, D + 0.3, tint(stone, -0.05), { at: [0, 0, CZ], ...solid });
    b.ashlar(T, H - F, D - T * 2, stone, { at: [-X + T / 2, F, CZ], ...wall, only: ['-x'] });
    b.ashlar(X * 2, H - F, T, stone, { at: [0, F, ZB + T / 2], ...wall, only: ['-z'] });
    b.ashlar(X * 2, H - F, T, stone, { at: [0, F, ZF - T / 2], ...wall, only: ['+z'], openings: [{ w: 1.9, h: 3.3, shape: 'round', color: P.doorGreenLevant, surround: trim, reveal: 0.3 }] });
    b.ashlar(T, H - F, ZF - T - zf0, stone, { at: [X - T / 2, F, (ZF - T + zf0) / 2], ...wall, stones: 40, only: ['+x'] });
    b.ashlar(T, cut ? 1.1 : H - F, zf0 - ZB - T, stone, { at: [X - T / 2, F, (zf0 + ZB + T) / 2], ...wall, only: ['+x'] });
    b.panel(D - T * 2, H - F, inner, { at: [-X + T, F, CZ], facing: '+x', depth: 0.03 });
    b.panel(X * 2 - T * 2, H - F, inner, { at: [0, F, ZB + T], facing: '+z', depth: 0.03 });

    // ---- windows, tall and round-headed; from 1935 with coloured panes in their heads
    const window = (x: number, y: number, z: number, facing: '+x' | '-x' | '+z' | '-z', w = 1.15, h = 3.9) => {
      b.window(w + 0.4, h + 0.35, { at: [x, y - 0.18, z], facing, shape: 'round', frame: trim, border: 0.19, bars: [2, 5] });
      if (!b.since(1935)) return;
      const out = 0.1, dx = facing === '+x' ? 1 : facing === '-x' ? -1 : 0, dz = facing === '+z' ? 1 : facing === '-z' ? -1 : 0;
      [P.lacquerRed, P.shutterBlueLevant, P.gold].forEach((c, i) => {
        const o = (i - 1) * w * 0.31;
        b.panel(w * 0.27, 0.75, c, { at: [x + dx * out * 0.2 + dz * o, y + h - 1.15 - (i === 1 ? 0 : 0.18), z + dz * out * 0.2 - dx * o], facing, depth: 0.09 });
        b.panel(w * 0.27, 0.35, c, { at: [x + dx * out * 0.2 + dz * o, y + 0.1, z + dz * out * 0.2 - dx * o], facing, depth: 0.09 });
      });
    };
    for (const z of [-8.2, -4.9, -1.6, 1.7, 5]) {
      window(-X, F + 1.5, z, '-x');
      b.window(1.15, 3.9, { at: [-X + T + 0.02, F + 1.5, z], facing: '+x', shape: 'round', frame: P.white });
      if (!cut && z < zf0 - 1) window(X, F + 1.5, z, '+x');
    }
    b.sym((s) => { window(s * 3.9, F + 1.5, ZF, '+z'); window(s * 3.6, F + 1.5, ZB, '-z'); });
    b.window(1.5, 1.5, { at: [0, F + 4.4, ZB], facing: '-z', shape: 'circle', frame: trim, border: 0.2 });

    // ---- pilasters, cornice
    for (const sx of [1, -1]) for (const sz of [1, -1]) b.box(0.9, H - F + 0.05, 0.9, trim, { at: [sx * (X - 0.37), F, CZ + sz * (Z - 0.37)], ...solid });
    b.box(X * 2 + 0.3, 0.28, 0.4, trim, { at: [0, H - 0.05, ZF - 0.05], ...solid });
    b.box(X * 2 + 0.3, 0.28, 0.4, trim, { at: [0, H - 0.05, ZB + 0.05], ...solid });
    b.box(0.4, 0.28, D, trim, { at: [-X + 0.05, H - 0.05, CZ], ...solid });
    if (!cut) b.box(0.4, 0.28, D, trim, { at: [X - 0.05, H - 0.05, CZ], ...solid });

    // ---- the roof in two slopes: the right one comes off
    const len = D - T - 0.5, zr = CZ - 0.05, ov = 0.45, drop = (ov * RISE) / X, th = 0.2;
    for (const s of cut ? [-1] : [-1, 1]) {
      b.extrude([[0, RISE], [s * (X + ov), -drop], [s * (X + ov), -drop + th], [0, RISE + th]], len, P.marseillesTile, { at: [0, H + 0.2, zr], ...solid });
    }
    b.box(0.3, 0.16, len, tint(P.marseillesTile, -0.05), { at: [0, H + 0.2 + RISE + 0.1, zr], ...solid });
    b.extrude([[-X, 0], [X, 0], [0, RISE]], 0.4, stone, { at: [0, H + 0.2, ZB + 0.35], ...solid });
    if (cut) for (const z of [-7.5, -3.6, 0.3, 4]) {
      b.box(X * 2 - T, 0.22, 0.2, P.pine, { at: [0, H - 0.02, z], ...solid });
      b.beam([X - 0.3, H + 0.2, z], [0, H + RISE, z], 0.16, 0.2, P.pine, solid);
      b.box(0.16, RISE, 0.16, P.pine, { at: [0, H + 0.1, z], ...solid });
    }

    // ---- inside: boards, platform, ark, benches, gallery
    // (the doors are shut and the panes dark, so the town need not carry it)
    const inside = () => {
      b.box(X * 2 - T * 2, 0.05, D - T * 2, P.pine, { at: [0, F, CZ], ...solid });
      const fy = F + 0.05;
      b.box(4.2, 0.6, 1.9, tint(P.cedarBeam, 0.05), { at: [0, fy, ZB + T + 0.95], ...solid });
      ark(b, 2, 2.9, [0, fy + 0.6, ZB + T + 0.04], P.cedarBeam, P.lacquerRed);
      b.pyramid(2.4, 0.8, 0.8, tint(P.cedarBeam, 0.05), { at: [0, fy + 3.7, ZB + T + 0.45], ...solid });
      b.box(2.6, 0.55, 2.6, tint(P.cedarBeam, 0.04), { at: [0, fy, -2.6], ...solid });
      b.sym((s) => b.box(0.08, 0.85, 2.6, P.cedarBeam, { at: [s * 1.26, fy + 0.55, -2.6], ...solid }));
      b.box(1.3, 0.95, 0.55, P.cedarBeam, { at: [0, fy + 0.55, -3.3], ...solid });
      b.sym((s) => pews(b, 2.1, s * 2.75, fy, [-6.6, -5.4, -4.2, -3, -1.8, -0.6, 0.6, 1.8], P.larch));
      pews(b, 3, 0, fy, [0.9, 2.1], P.larch);
      const gx = 3.7, gz1 = ZF - T, gz0 = ZB + T + 2.6; // the gallery: two sides and the front
      for (const s of [-1]) {
        b.box(X - T - gx, 0.24, gz1 - gz0, P.pine, { at: [s * (X - T + gx) / 2, GY - 0.24, (gz1 + gz0) / 2], ...solid });
        b.box(0.08, 0.95, 3.2 - gz0, P.cedarBeam, { at: [s * gx, GY, (3.2 + gz0) / 2], ...solid });
      }
      b.box(gx * 2, 0.24, gz1 - 3.2, P.pine, { at: [0, GY - 0.24, (gz1 + 3.2) / 2], ...solid });
      b.box(gx * 2, 0.95, 0.08, P.cedarBeam, { at: [0, GY, 3.2], ...solid });
      b.sym((s) => { for (const z of [-7.2, -3.8, -0.4, 3.1]) b.column(0.09, GY - 0.24 - fy, P.castIron, { at: [s * gx, fy, z], order: 'tuscan', segs: 6 }); });
    };
    if (cut) inside();

    // ---- the front: porch, steps, stair to the gallery
    b.box(4.6, F, 2.2, tint(stone, -0.04), { at: [0, 0, ZF + 1.1], ...solid });
    b.stairs(3.6, F, 1.5, 5, trim, { at: [0, 0, ZF + 2.95] });
    b.sym((s) => b.column(0.2, 3.1, trim, { at: [s * 1.85, F, ZF + 1.8], order: 'tuscan', segs: 8 }));
    b.box(4.5, 0.35, 2.3, trim, { at: [0, F + 3.1, ZF + 1.1], ...solid });
    b.gable(4.5, 2.3, 0.95, P.marseillesTile, { at: [0, F + 3.45, ZF + 1.1], ridge: 'z', overhang: 0.15, wall: trim });
    const sx = X + 0.75;
    b.stairs(1.2, GY, 7.2, 17, tint(stone, 0.02), { at: [sx, 0, 2.2], rotY: Math.PI });
    b.box(1.2, GY, 1.4, tint(stone, 0.02), { at: [sx, 0, 6.5], ...solid });
    b.beam([sx + 0.55, 1, -1.2], [sx + 0.55, GY + 1, 5.8], 0.05, 0.06, P.castIron, solid);
    b.beam([sx + 0.55, GY + 1, 5.8], [sx + 0.55, GY + 1, 7.2], 0.05, 0.06, P.castIron, solid);
    for (const [z, y] of [[-1.2, 0.2], [1.2, 1.6], [3.5, 3.1], [5.8, GY], [7.2, GY]] as const) b.box(0.05, z > 5 ? 1 : 0.95, 0.05, P.castIron, { at: [sx + 0.55, y, z], ...solid });
    b.panel(1, 2, P.doorGreenLevant, { at: [X + 0.02, GY, 6.4], facing: '+x' });

    // ---- the yard: a low wall with a rail, a gate, two palms
    const zy = 14.7;
    b.box(4.4, 0.05, zy - ZF - 3.4, mix(P.hamraSoil, P.paving, 0.55), { at: [0, 0, (zy + ZF + 3.6) / 2], ...solid });
    b.sym((s) => {
      b.box(8.6, 0.7, 0.35, stone, { at: [s * 6.7, 0, zy] });
      b.box(8.6, 0.05, 0.05, P.castIron, { at: [s * 6.7, 1.4, zy], ...solid });
      for (let i = 0; i < 9; i++) b.box(0.05, 0.75, 0.05, P.castIron, { at: [s * (2.7 + i), 0.7, zy], ...solid });
      b.box(0.6, 1.9, 0.6, stone, { at: [s * 2.35, 0, zy] });
      b.box(0.75, 0.15, 0.75, trim, { at: [s * 2.35, 1.9, zy], ...solid });
      b.box(0.35, 0.7, 29.4, stone, { at: [s * 11, 0, 0] });
      datePalm(b, 7, [s * 8.6, 0, 12], { seed: s + 2 });
    });
    b.box(21.6, 0.7, 0.35, stone, { at: [0, 0, -14.6] });

    // ---- altered pieces last: the gable, the lights, the annexe
    const gy = H + 0.2;
    if (b.since(1935)) {
      b.extrude([[-X, 0], [X, 0], [X, 0.9], [4.6, 0.9], [4.6, 1.9], [3.1, 2.8], [3.1, 3.6], [1.7, 3.6], [1.7, 4.7], [-1.7, 4.7], [-1.7, 3.6], [-3.1, 3.6], [-3.1, 2.8], [-4.6, 1.9], [-4.6, 0.9], [-X, 0.9]], T, stone, { at: [0, gy, ZF - T / 2], ...solid });
      for (const [x, y, w] of [[0, 4.7, 3.7], [2.45, 3.6, 1.6], [-2.45, 3.6, 1.6], [5.35, 0.9, 1.7], [-5.35, 0.9, 1.7]] as const) b.box(w, 0.18, T + 0.2, trim, { at: [x, gy + y, ZF - T / 2], ...solid });
      star(b, 0.75, [0, gy + 3.5, ZF], trim);
    } else {
      b.extrude([[-X - 0.1, 0], [X + 0.1, 0], [0, RISE + 0.45]], T, stone, { at: [0, gy, ZF - T / 2], ...solid });
      b.sym((s) => b.beam([s * (X + 0.2), gy + 0.05, ZF - T / 2], [0, gy + RISE + 0.52, ZF - T / 2], T + 0.2, 0.2, trim, solid));
    }
    b.window(1.7, 1.7, { at: [0, gy + 0.6, ZF], facing: '+z', shape: 'circle', frame: trim, border: 0.2 });
    for (const z of cut ? [-5.4, 0.2] : []) {
      const el = b.since(1950), y = 4.6;
      b.box(0.04, H - y, 0.04, P.bronze, { at: [0, y, z], ...solid });
      b.cyl(el ? 0.85 : 0.5, 0.07, P.bronze, { at: [0, y, z], segs: 10, ...solid });
      for (let i = 0; i < (el ? 8 : 5); i++) { const a = (i / (el ? 8 : 5)) * Math.PI * 2, r = el ? 0.78 : 0.45; b.box(0.13, el ? 0.24 : 0.16, 0.13, P.windowLit, { at: [Math.sin(a) * r, y + 0.07, z + Math.cos(a) * r], ...solid }); }
      b.light([0, F + 0.1, z], el ? 5 : 3, 0xffc070);
    }
    b.box(0.24, 0.34, 0.24, P.windowLit, { at: [0, F + 2.7, ZF + 1.8], ...solid });
    b.light([0, F, ZF + 2], 3, 0xffb060);
    if (b.since(1950)) {
      const pl = P.whiteCityCream;
      b.box(4, 3.3, 8, pl, { at: [-X - 2, 0, -3], ...solid });
      b.box(4.3, 0.22, 8.3, P.concrete, { at: [-X - 2, 3.3, -3], ...solid });
      for (const z of [-5.4, -3, -0.6]) b.window(1.1, 1.2, { at: [-X - 4, 1.1, z], facing: '-x', bars: [2, 2] });
      b.panel(1, 2.1, P.doorGreenLevant, { at: [-X - 2.6, 0, 1], facing: '+z' });
      b.window(0.8, 1, { at: [-X - 1.1, 1.1, 1], facing: '+z', bars: [2, 2] });
    }

    b.collider(X * 2 + 0.3, D + 0.3, { at: [0, 0, CZ] });
    b.collider(1.2, 8.6, { at: [sx, 0, 2.9] });
    if (b.since(1950)) b.collider(4, 8, { at: [-X - 2, 0, -3] });
    b.sym((s) => { b.collider(8.9, 0.5, { at: [s * 6.55, 0, zy] }); b.collider(0.35, 29.4, { at: [s * 11, 0, 0] }); });
    b.collider(21.6, 0.35, { at: [0, 0, -14.6] });
  },
};
