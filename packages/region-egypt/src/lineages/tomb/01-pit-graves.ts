import { P, acacia, donkey, tamarisk, tint, type BuildingDef } from '@ah/kit';
import { Bag, Paint, blackTop, boxes, heap, oilLamp, pit, type Bx } from './shared';

export const pitGraves: BuildingDef = {
  id: 'pit-graves',
  name: 'Cemetery of pit graves',
  style: 'Predynastic (Naqada culture)',
  date: 'c. 3400 to 3000 BC',
  summary:
    'The early farmers of this bend buried their dead on the dry gravel beside the fields, where no crop would grow and no flood came. ' +
    'The body lay curled on its side in a shallow oval pit, wrapped in a reed mat, with pots of food and beer round it and a low mound on top. ' +
    'Most graves are alike. A few are larger, lined with mud brick and richly filled: some families now had more than others, a century or two before there was a king of all Egypt.',
  materials: ['gravel', 'reed matting', 'mud brick', 'mud and gypsum plaster', 'palm and acacia logs'],
  modelledOn:
    'The cemeteries of Naqada and Ballas on this bend, where W. M. Flinders Petrie and J. E. Quibell opened well over two thousand graves in the winter of 1894 to 1895. Petrie at first took them for the graves of foreign invaders; Jacques de Morgan recognised them as prehistoric Egyptians, and Petrie later agreed. ' +
    'The painted grave follows Tomb 100 at Hierakonpolis, about 100 km further south, found in the winter of 1898 to 1899 and usually dated about 3500 BC. It had already been robbed, and pieces of its painting are in the Egyptian Museum in Cairo.',
  lookFor: [
    { label: 'Oval pit', note: 'A shallow hole scraped in the gravel, just large enough for a curled body. The hot dry ground alone could preserve skin and hair.', at: [-7.8, 0.15, 7.2] },
    { label: 'Black-topped pots', note: 'Red polished jars with a black rim, made without a wheel. Petrie sorted graves into an order in time by the changing shapes of their pots.', at: [-8.75, -0.35, 7.3] },
    { label: 'Mound', note: 'A low heap of the dug gravel marked each grave. Few outlast a few centuries of wind, so later graves often cut into older ones.', at: [-3.2, 0.85, 1.4] },
    { label: 'Painted wall', note: 'Flat shapes of long curved boats with cabins on plaster. Only one painted grave of this age has been found.', at: [6.6, -0.35, 2.1] },
    { label: 'Brick lining and log roof', note: 'Mud brick, a new material, holds back the gravel; logs, mats and mud will close the top. The first kings’ tombs are this grave made larger.', at: [4.2, 0.4, 4.0] },
  ],
  build(b) {
    const gravel = P.desertGravel, spread = tint(P.desertSand, -0.05), B = new Paint();

    // ---- two graves still open
    const open = (x: number, z: number, rotY: number, deep: number) => {
      pit(b, [x, z], 1.7, 2.3, deep, { round: true, apron: spread, wall: tint(gravel, -0.1), floor: tint(gravel, -0.16), rotY });
      const y = -deep, c = Math.cos(rotY), s = Math.sin(rotY);
      const at = (u: number, v: number): [number, number, number] => [x + c * u + s * v, y, z - s * u + c * v];
      // the dead under a mat: a low bundle and no more
      b.loose(() => {
        b.blob(0.5, P.reedMat, { at: [at(0.12, 0.0)[0], y + 0.12, at(0.12, 0)[2]], rotY, stretch: [0.72, 0.55, 1.15] });
        b.box(1.0, 0.03, 1.5, tint(P.reedMat, -0.08), { at: at(0.1, 0), rotY });
      });
      blackTop(B, 0.16, at(-0.45, 0.62), 2.8);
      blackTop(B, 0.13, at(-0.6, 0.2), 2.4);
      blackTop(B, 0.15, at(-0.52, -0.35), 3.0);
      blackTop(B, 0.12, at(0.3, -0.85), 2.2);
      b.collider(1.7, 2.3, { at: [x, 0, z], rotY });
    };
    open(-8.2, 7.2, 0.25, 0.85);
    open(-9.6, -5.6, -0.2, 0.8);

    // ---- the brick-lined grave of a chief, its roof half laid
    const gx = 6.4, gz = 3.6, W = 5.2, D = 2.5, deep = 1.45;
    const plaster = 0xe0cfa0;
    pit(b, [gx, gz], W, D, deep, { apron: spread, wall: plaster, floor: P.nileMud, lift: 0.14 });
    // the top courses of the lining, standing a brick above the gravel
    const t = 0.32, brick = P.mudBrickEgypt;
    boxes(b, [
      [gx, 0.05, gz - D / 2 - t / 2, W + t * 2, 0.3, t], [gx, 0.05, gz + D / 2 + t / 2, W + t * 2, 0.3, t],
      [gx - W / 2 - t / 2, 0.05, gz, t, 0.3, D], [gx + W / 2 + t / 2, 0.05, gz, t, 0.3, D],
    ], brick);
    b.box(0.3, 0.9, D * 0.55, brick, { at: [gx + 0.1, -deep, gz - D * 0.225] }); // the low cross wall
    // boats: flat shapes on the plaster of the long wall
    {
      const z = gz - D / 2 + 0.025;
      const boat = (x: number, y: number, L: number, hull: number) => {
        const H = B.of(hull), n = 6, u = (i: number) => -L / 2 + (L * i) / n;
        const top = (i: number) => y + 0.2 * Math.pow(Math.abs(i / n - 0.5) * 2, 2.2), th = (i: number) => 0.02 + 0.13 * (1 - Math.pow(Math.abs(i / n - 0.5) * 2, 2));
        for (let i = 0; i < n; i++) H.quad([x + u(i), top(i) - th(i), z], [x + u(i + 1), top(i + 1) - th(i + 1), z], [x + u(i + 1), top(i + 1), z], [x + u(i), top(i), z]);
        for (const c of [-0.16, 0.12]) B.of(P.reliefRed).flat(x + L * c - L * 0.07, x + L * c + L * 0.07, y + 0.02, y + 0.2, z + 0.005);
      };
      boat(gx - 0.2, -0.45, 1.25, P.white); boat(gx + 1.5, -0.35, 1.3, 0x3b3d44); boat(gx + 0.6, -0.95, 1.2, P.white); boat(gx + 1.95, -0.98, 1.0, P.white); boat(gx - 1.6, -0.8, 1.2, P.white);
      B.of(P.reliefRed).flat(gx - W / 2, gx + W / 2, -deep + 0.12, -deep + 0.2, z);
    }
    b.loose(() => {
      b.blob(0.55, P.reedMat, { at: [gx + 1.5, -deep + 0.14, gz + 0.1], stretch: [1.2, 0.55, 0.75] });
      b.box(1.7, 0.03, 1.1, tint(P.reedMat, -0.08), { at: [gx + 1.5, -deep, gz + 0.1] });
    });
    for (const [x, z, r] of [[0.5, 0.9, 0.17], [0.95, 0.95, 0.14], [1.4, 0.98, 0.18], [1.95, 0.95, 0.15], [2.35, 0.6, 0.16], [2.35, 0.1, 0.13]]) blackTop(B, r, [gx + x, -deep, gz + z], 2.7);
    // the logs that are on already, with the first mats and a skin of mud
    for (let i = 0; i < 6; i++) b.log(0.11, D + 1.1, tint(P.palmLog, (i % 3) * 0.03 - 0.03), { at: [gx - W / 2 + 0.25 + i * 0.4, 0.35, gz], axis: 'z', segs: 6 });
    b.box(1.6, 0.05, D + 0.5, P.reedMat, { at: [gx - W / 2 + 0.75, 0.57, gz] });
    b.box(1.0, 0.14, D + 0.3, P.nileMud, { at: [gx - W / 2 + 0.45, 0.62, gz] });
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.log(0.11, 3.5, tint(P.palmLog, 0.03 * (i % 2)), { at: [gx + 1.2 + (i % 2) * 0.2, i === 3 ? 0.32 : 0.12, gz + 3.1 + (i === 3 ? 0.26 : i * 0.25)], segs: 6 });
    });
    // bricks drying beside it, shaped by hand
    const bricks: Bx[] = [];
    for (let i = 0; i < 12; i++) bricks.push([gx - 4.4 + (i % 4) * 0.42, 0.02, gz - 4.6 - Math.floor(i / 4) * 0.28, 0.3, 0.1, 0.16]);
    b.loose(() => boxes(b, bricks, brick));

    // ---- the mounds, and the gravel thrown up from the open graves
    const M = new Bag(), N = new Bag();
    const mounds: [number, number, number, number, number, number][] = [
      [-3.2, 1.4, 3.0, 2.2, 0.75, 0.3], [-1.6, 6.6, 2.7, 2.0, 0.6, -0.2], [-13.2, 1.2, 2.8, 2.1, 0.65, 0.1], [-13.5, 12.0, 2.6, 1.9, 0.55, 0.4], [-8.2, 13.6, 3.0, 2.2, 0.7, -0.1], [-2.4, 12.6, 2.6, 2.0, 0.55, 0.2],
      [-3.4, -4.4, 3.1, 2.3, 0.8, -0.3], [-4.0, -10.6, 2.7, 2.1, 0.6, 0.1], [2.4, -7.2, 2.9, 2.1, 0.7, 0.35], [-10.4, -12.8, 2.8, 2.0, 0.6, 0.2], [2.6, -13.4, 2.6, 2.0, 0.55, -0.25], [9.4, -5.6, 3.3, 2.5, 0.85, 0.05], [8.6, -12.2, 2.8, 2.1, 0.65, 0.3], [13.8, -9.4, 2.6, 2.0, 0.55, -0.2], [4.2, 12.4, 2.7, 2.0, 0.6, 0.15],
    ];
    mounds.forEach(([x, z, w, d, h, r], i) => heap(i % 3 ? M : N, w, d, h, [x, 0, z], r, i));
    M.put(b, tint(gravel, 0.02));
    N.put(b, tint(gravel, -0.04));
    const S = new Bag();
    heap(S, 2.6, 1.8, 0.8, [-12.4, 0, 6.2], 0.3, 31);
    heap(S, 2.2, 1.7, 0.7, [-14.0, 0, -4.6], -0.4, 33);
    heap(S, 4.2, 2.4, 1.15, [12.9, 0, 4.4], 1.4, 35);
    S.put(b, tint(P.desertSand, -0.05));
    // a pot and a dish left on the mounds for the dead
    for (const [x, z] of [[-1.2, 2.6], [-5.6, -3.2], [7.3, -4.0], [-0.1, 8.0], [4.5, 13.9]]) blackTop(B, 0.17, [x, 0, z], 2.5);
    B.put(b);

    // ---- a mat screen for those who keep the feast at the grave, and a hearth
    for (const x of [10.2, 11.9, 13.6]) b.cyl(0.05, 1.7, P.palmLog, { at: [x, 0, 13.2 - (x - 10.2) * 0.1], segs: 5 });
    b.box(3.5, 1.35, 0.05, P.reedMat, { at: [11.9, 0.2, 13.08], rotY: 0.1 });
    b.cyl(0.5, 0.06, 0x57504a, { at: [11.6, 0, 14.5], segs: 8 });
    oilLamp(b, [11.6, 0.05, 14.5], 3.2);
    donkey(b, [8.6, 0, 11.0], 2.2, { panniers: P.reedMat });
    acacia(b, 5.2, [14.0, 0, -14.4], { seed: 3 });
    tamarisk(b, 1.8, [-14.8, 0, -15.0], { seed: 5 });
    b.collider(W + 0.6, D + 0.6, { at: [gx, 0, gz] });
  },
};
