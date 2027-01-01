import { P, autoRickshaw, car, cycleRickshaw, mix, neem, tint, tonga, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { BROAD, awning, bars, board, boxes, bundles, carriage, disc, electricEngine, footbridge, letters, nameBoard, people, platform, sashes, roundArcade, semaphore, steamEngine, track, wallArches, wallRects, type Bx, type Rect } from './shared';

/*
 * The broad-gauge junction: plot 80 x 40 (x ±40, z ±20). Two tracks along X, through the plot from edge
 * to edge, centre lines z = -6.0 and z = -10.7. Platform 1 (beside the building) has its edge at
 * z = -4.3, platform 2 at z = -12.4; both are 0.75 high. The forecourt and the town are at +Z.
 */
const T1 = -6, T2 = -10.7, E1 = -4.3, E2 = -12.4, PY = 0.75;
const Z0 = 4, Z1 = 12.6; // the building
const HW = 31; // half its length
const H = 5.6; // top of the wings above the ground
const CH = 9.6; // top of the middle block

const both = (f: (facing: '+z' | '-z', z: number) => void, z0: number, z1: number) => { f('+z', z1); f('-z', z0); };

function build(b: Builder): void {
  const brick = P.rajBrick, trim = P.dholpurBeige, green = P.doorGreen, iron = mix(P.iron, P.doorRed, 0.35);
  const wired = b.since(1988), faced = b.since(2015);
  b.box(79, 0.05, 7.8, mix(P.gravel, P.earth, 0.4), { at: [0, 0, 15.9] });
  platform(b, -34, 34, E1, Z0 + 0.1, PY, '-z', brick, P.kotaStone);
  platform(b, -34, 34, -19.4, E2, PY, '+z', brick, P.kotaStone);
  for (const x of [-34, 34]) for (const [z0, z1] of [[E1, 4], [-19.4, E2]] as const) {
    // ramps at the platform ends
    b.shed(3.4, z1 - z0, PY - 0.02, P.kotaStone, { at: [x + Math.sign(x) * 1.7, 0, (z0 + z1) / 2], high: x > 0 ? '-x' : '+x' });
  }

  // ---- the building: long wings either side of a two-storey block
  const zc = (Z0 + Z1) / 2, D = Z1 - Z0;
  b.box(HW * 2 + 0.4, PY, D + 0.4, tint(brick, -0.06), { at: [0, 0, zc] });
  b.sym((s) => {
    const x0 = 8.5, x1 = HW - 7, xc = (s * (x0 + x1)) / 2, L = x1 - x0;
    // the wing: rooms on the platform side, an arcaded veranda toward the town
    b.box(L, H - PY, D - 3.2, brick, { at: [xc, PY, Z0 + (D - 3.2) / 2] });
    roundArcade(b, L, H - PY, 5, brick, trim, { at: [xc, PY, Z1 - 0.25], facing: '+z', open: 2.25, openH: 3.75, t: 0.5 });
    b.box(L, 0.3, 3.2, trim, { at: [xc, H - 0.3, Z1 - 1.6] });
    b.box(L, 0.05, D - 0.6, P.limewashOld, { at: [xc, H, zc] });
    boxes(b, [[xc, H, Z1 - 0.2, L, 0.75, 0.4], [xc, H, Z0 + 0.2, L, 0.75, 0.4]], brick);
    boxes(b, [[xc, H - 0.12, Z1 - 0.2, L, 0.22, 0.62], [xc, H + 0.7, Z1 - 0.2, L, 0.12, 0.56], [xc, H - 0.12, Z0 + 0.2, L, 0.22, 0.62], [xc, H + 0.7, Z0 + 0.2, L, 0.12, 0.56]], trim);
    const doors: Rect[] = [-2, -1, 0, 1, 2].map((i) => [(i * L) / 5, PY, 1.35, 2.9]);
    wallArches(b, doors, green, [xc, 0, Z1 - 3.2], '+z', 0.04, { flat: true });
    // ventilators along the roof
    for (const k of [-0.28, 0.06, 0.38]) {
      b.box(1.5, 0.7, 1.5, brick, { at: [xc + k * L, H, Z0 + 2.7] });
      b.pyramid(1.5, 1.5, 0.45, P.giSheet, { at: [xc + k * L, H + 0.7, Z0 + 2.7], overhang: 0.2 });
    }
    // the end pavilion with its gable
    const px = s * (HW - 3.5);
    b.box(7, H - PY + 0.5, D + 0.8, brick, { at: [px, PY, zc] });
    boxes(b, [[px, H + 0.3, zc, 7.24, 0.2, D + 1.04], [px, 1.6, zc, 7.1, 0.14, D + 0.9]], trim);
    b.gable(7, D + 0.8, 2.1, P.tileRed, { at: [px, H + 0.5, zc], ridge: 'z', overhang: 0.45, thick: 0.14, wall: brick });
    both((f, z) => {
      sashes(b, [[-1.9, 1.75, 1.2, 2.9], [0, 1.75, 1.2, 2.9], [1.9, 1.75, 1.2, 2.9]], [px, 0, z], f, { surround: trim, frame: green, round: true });
      disc(b, 1.2, trim, [px, H + 0.85, z], f, 0.05);
      disc(b, 0.85, P.windowDark, [px, H + 1.02, z], f, 0.07);
    }, Z0 - 0.4, Z1 + 0.4);
    sashes(b, [[-2.6, 1.75, 1.2, 2.9], [0, 1.75, 1.2, 2.9], [2.6, 1.75, 1.2, 2.9]], [s * HW, 0, zc], s > 0 ? '+x' : '-x', { surround: trim, frame: green, round: true });
  });

  // the middle block and the clock tower on it
  b.box(17, CH - PY, D + 1, brick, { at: [0, PY, zc] });
  b.box(17.3, 0.24, D + 1.3, trim, { at: [0, H + 0.1, zc] });
  b.box(17.4, 0.28, D + 1.4, trim, { at: [0, CH - 0.3, zc] });
  b.box(16.4, 0.05, D + 0.4, P.limewashOld, { at: [0, CH, zc] });
  boxes(b, [[0, CH, Z1 + 0.3, 17, 0.7, 0.4], [0, CH, Z0 - 0.3, 17, 0.7, 0.4], [8.3, CH, zc, 0.4, 0.7, D + 0.2], [-8.3, CH, zc, 0.4, 0.7, D + 0.2]], brick);
  both((f, z) => sashes(b, [-6.4, -3.9, 3.9, 6.4].map((u): Rect => [u, H + 0.9, 1.15, 2.2]), [0, 0, z], f, { surround: trim, frame: green, round: true }), Z0 - 0.5, Z1 + 0.5);
  both((f, z) => sashes(b, [-1.6, 0, 1.6].map((u): Rect => [u, H + 0.9, 1.0, 2.4]), [0, 0, z], f, { surround: trim, frame: green, round: true }), Z0 - 0.5, Z1 + 0.5);
  b.sym((s) => sashes(b, [[-2.4, H + 0.9, 1.15, 2.2], [2.4, H + 0.9, 1.15, 2.2]], [s * 8.5, 0, zc], s > 0 ? '+x' : '-x', { surround: trim, frame: green, round: true }));
  const TW = 4, TT = CH + 6.4;
  b.box(TW, TT - CH, TW, brick, { at: [0, CH, zc] });
  boxes(b, [[0, CH + 2.0, zc, TW + 0.25, 0.2, TW + 0.25], [0, TT - 0.25, zc, TW + 0.5, 0.3, TW + 0.5], [1.8, CH + 2.2, zc + 1.8, 0.6, 4, 0.6], [-1.8, CH + 2.2, zc + 1.8, 0.6, 4, 0.6], [1.8, CH + 2.2, zc - 1.8, 0.6, 4, 0.6], [-1.8, CH + 2.2, zc - 1.8, 0.6, 4, 0.6]], trim);
  b.pyramid(TW, TW, 2.7, P.tileRed, { at: [0, TT + 0.05, zc], overhang: 0.45 });
  b.cyl(0.07, 1.4, P.iron, { at: [0, TT + 2.6, zc], segs: 5 });

  // the platform face of the ground floor: doors and the signs over them
  wallArches(b, [-6, -3, 0, 3, 6].map((u): Rect => [u, PY, 1.5, 3.0]), green, [0, 0, Z0 - 0.5], '-z', 0.05, { flat: true });
  b.sym((s) => {
    const L = HW - 7 - 8.5, xc = (s * (8.5 + HW - 7)) / 2;
    const r = [-2, -1, 0, 1, 2].map((i): Rect => [(i * L) / 5, PY, 1.4, 2.9]);
    wallArches(b, r.map(([u, y, w, h]): Rect => [u, y, w + 0.4, h + 0.2]), trim, [xc, 0, Z0], '-z', 0.03, { flat: true });
    wallArches(b, r, green, [xc, 0, Z0], '-z', 0.05, { flat: true });
  });

  // the carriage porch
  b.group({ at: [0, 0, Z1 + 3.4] }, () => {
    roundArcade(b, 10.4, 5.1, 3, brick, trim, { at: [0, 0, 2.6], facing: '+z', open: 2.6, openH: 4.2, t: 0.7 });
    b.sym((s) => roundArcade(b, 4.9, 5.1, 1, brick, trim, { at: [s * 4.85, 0, -0.2], facing: s > 0 ? '+x' : '-x', open: 3.6, openH: 4.3, t: 0.7 }));
    b.box(10.8, 0.4, 5.9, trim, { at: [0, 5.1, 0] });
    boxes(b, [[0, 5.5, 2.75, 10.4, 0.7, 0.3], [5.05, 5.5, 0, 0.3, 0.7, 5.6], [-5.05, 5.5, 0, 0.3, 0.7, 5.6]], brick);
    b.stairs(7, PY, 1.5, 5, P.dholpurBeige, { at: [0, 0, -2.15] });
  });
  wallArches(b, [-3, 0, 3].map((u): Rect => [u, PY, 1.8, 3.3]), green, [0, 0, Z1 + 0.5], '+z', 0.05, { flat: true });

  // lit signs of the ticket hall and platforms
  b.box(6.4, 0.95, 0.12, trim, { at: [0, 6.35, Z1 + 6.4], jitter: false });
  letters(b, 'JUNCTION', 0.6, P.black, [0, 6.53, Z1 + 6.46], '+z', 0.03);
  for (const s of [-1, 1]) b.box(0.12, 0.6, 0.12, trim, { at: [s * 2.8, 6.0, Z1 + 6.35], jitter: false });

  // ---- platforms
  awning(b, -30, 15.5, -3.2, Z0 - 0.55, PY, 4.35, { rows: [-1.9, 2.3], bays: 9, roof: P.giSheet, iron });
  awning(b, -28, 14, -18.4, -13.2, PY, 4.2, { rows: [-15.8], bays: 8, roof: P.giSheet, iron });
  footbridge(b, 20, -1.6, -16, PY, 6.5, iron);
  nameBoard(b, 'JUNCTION', -31, PY, -1.4, 0.48);
  nameBoard(b, 'JUNCTION', 31.4, PY, -17.8, 0.48);
  for (const x of [-22, -8, 6]) {
    b.box(0.3, 0.3, 0.3, P.windowLit, { at: [x, 3.6, 0.2] });
    b.box(0.3, 0.3, 0.3, P.windowLit, { at: [x, 3.5, -15] });
    b.light([x, PY, 0.2], 5, 0xffcc88);
    b.light([x, PY, -15], 5, 0xffcc88);
  }
  b.loose(() => boxes(b, [-19, -5, 9].flatMap((x): Bx[] => [[x, PY + 0.4, -17.3, 2.2, 0.08, 0.5], [x, PY, -17.3, 1.8, 0.4, 0.3], [x, PY + 0.4, 2.9, 2.2, 0.08, 0.5], [x, PY, 2.9, 1.8, 0.4, 0.3]]), P.oak));
  people(b, [[-12, PY, -2.2], [-10.8, PY, -2.8], [8, PY, -1.4], [-3, PY, -14], [12, PY, -14.2]], [P.white, P.distemperBlue, P.saffron, P.whitewashAged]);
  people(b, [[-15, PY, -2.6], [3.6, PY, -2.8], [-6, 0.05, 16.6]], [P.hoardingRed]);
  bundles(b, [[-11.6, PY, -2.0], [8.7, PY, -1.7], [-2.3, PY, -14.4], [-15.7, PY, -2.4]]);

  // the signal cabin: brick below, all windows above
  b.group({ at: [-37.6, 0, 1] }, () => {
    b.box(3.6, 3, 6, brick);
    b.box(3.9, 2.4, 6.4, P.cream, { at: [0, 3, 0] });
    for (const [f, at, n] of [['-z', [0, 0, -3.2], 2], ['+z', [0, 0, 3.2], 2], ['+x', [1.95, 0, 0], 4], ['-x', [-1.95, 0, 0], 4]] as const) wallRects(b, Array.from({ length: n }, (_, i): Rect => [(i + 0.5 - n / 2) * 1.45, 3.9, 1.25, 1.15]), P.windowDark, at as unknown as Vec3, f, 0.04);
    b.hip(3.9, 6.4, 1.3, P.tileRed, { at: [0, 5.4, 0], overhang: 0.5 });
    wallRects(b, [[0, 0, 1, 2.1]], green, [0, 0, 3], '+z', 0.04);
  });
  b.collider(3.8, 6.2, { at: [-37.6, 0, 1] });
  // the water tower
  b.group({ at: [-36, 0, 12] }, () => {
    b.box(4.6, 6, 4.6, brick);
    boxes(b, [[0, 5.9, 0, 5, 0.25, 5], [0, 3, 0, 4.75, 0.15, 4.75]], trim);
    b.box(5.4, 2.2, 5.4, P.iron, { at: [0, 6.15, 0] });
    boxes(b, [-1.8, 0, 1.8].flatMap((u): Bx[] => [[u, 6.15, 0, 0.1, 2.2, 5.52], [0, 6.15, u, 5.52, 2.2, 0.1]]), tint(P.iron, 0.09));
    for (const f of ['+z', '-z', '+x', '-x'] as const) wallArches(b, [[0, 0.3, 1.8, 2.4], [0, 3.6, 1.2, 1.7]], f === '+z' ? green : P.windowDark, [f === '+x' ? 2.3 : f === '-x' ? -2.3 : 0, 0, f === '+z' ? 2.3 : f === '-z' ? -2.3 : 0], f, 0.05);
  });
  b.collider(4.8, 4.8, { at: [-36, 0, 12] });

  neem(b, 9, [-24, 0, 17.4], { seed: 3 });
  neem(b, 8.5, [23, 0, 17.6], { seed: 6 });
  b.collider(HW * 2, D + 0.8, { at: [0, 0, zc] });
  b.sym((s) => b.collider(1, 5.5, { at: [s * 4.85, 0, Z1 + 3.4] }));

  track(b, T1, -40, 40, BROAD);
  track(b, T2, -40, 40, BROAD);

  // ---- what later years alter
  // signs over the refreshment-room doors in the +X wing, platform side, and three water stands
  if (b.since(1948)) {
    board(b, 3.6, 0.6, trim, P.black, [16.25, 4.0, Z0], '-z', 1);
    b.box(1.7, 1.0, 0.8, trim, { at: [29.6, PY, 2.9], jitter: false });
  } else {
    [[13.15, P.white], [16.25, P.saffron], [19.35, P.islamicGreen]].forEach(([x, c]) => {
      board(b, 1.9, 0.55, trim, c === P.white ? P.black : c!, [x!, 4.0, Z0], '-z', 1);
    });
    [[28.8, P.saffron], [31.2, P.islamicGreen]].forEach(([x, c]) => {
      b.box(1.3, 0.8, 0.8, trim, { at: [x!, PY, 2.9], jitter: false });
      b.loose(() => b.sym((s) => b.cyl(0.2, 0.45, P.kiln, { at: [x! + s * 0.32, PY + 0.8, 2.9], rTop: 0.12, segs: 7, jitter: false })));
      boxes(b, [[x!, PY + 1.9, 3.1, 1.2, 0.35, 0.06], [x! - 0.55, PY, 3.1, 0.06, 1.9, 0.06], [x! + 0.55, PY, 3.1, 0.06, 1.9, 0.06]], c!);
    });
  }
  // the clock: painted dials, then lit ones
  for (const [f, at] of [['+z', [0, CH + 3.0, zc + TW / 2]], ['-z', [0, CH + 3.0, zc - TW / 2]], ['+x', [TW / 2, CH + 3.0, zc]], ['-x', [-TW / 2, CH + 3.0, zc]]] as const) {
    const p = at as unknown as Vec3;
    disc(b, 2.3, P.castIron, p, f, 0.05);
    disc(b, 2.0, P.white, [p[0], p[1] + 0.15, p[2]], f, 0.08, { glow: b.since(1948) });
    wallRects(b, [[0, 1.1, 0.11, 0.8], [0.27, 1.1, 0.55, 0.11]], P.black, p, f, 0.1);
  }

  if (!wired) {
    // coal, and steam
    b.group({ at: [37.4, 0, -1.6] }, () => {
      b.box(4, 1.7, 4.6, brick);
      b.hip(3.6, 4.2, 1.1, 0x1b1b1d, { at: [0, 1.7, 0] });
      b.beam([1.2, 1.7, 1.6], [1.2, 4.6, 1.6], 0.16, 0.16, P.iron);
      b.beam([1.2, 4.4, 1.6], [0, 4.7, -2.6], 0.12, 0.14, P.iron);
      b.cyl(0.3, 0.5, P.iron, { at: [0, 3.4, -2.6], segs: 7 });
    });
    semaphore(b, [36.6, 0, -8.35], 8, true);
    steamEngine(b, -33, T1, BROAD, mix(P.black, P.doorGreen, 0.25), true);
    for (const x of [-10.6, 5.6]) carriage(b, x, T1, 15.6, BROAD, mix(P.doorRed, P.oak, 0.35), { band: P.cream });
    tonga(b, [-13, 0.05, 16.6], Math.PI / 2, { color: P.doorGreen });
  } else {
    // overhead wires on portals
    const mast: Bx[] = [];
    for (const x of [-36.6, 16, 35.2]) {
      mast.push([x, PY, -12.9, 0.28, 7.2, 0.28], [x, PY, -3.8, 0.28, 7.2, 0.28], [x, 7.6, -8.35, 0.2, 0.3, 9.3], [x, 5.75, T1, 0.08, 1.9, 0.08], [x, 5.75, T2, 0.08, 1.9, 0.08]);
    }
    boxes(b, mast, P.steel, { under: true });
    bars(b, [T1, T2].flatMap((z) => [[[-40, 5.72, z], [40, 5.72, z]]] as [[number, number, number], [number, number, number]][]), 0.02, P.black);
    electricEngine(b, -33.5, T1);
    for (const x of [-8.6, 9.4]) carriage(b, x, T1, 17.4, BROAD, faced ? P.steelRoofBlue : P.claddingRed, { band: faced ? P.distemperBlue : P.cream });
    // the reservation hall, a plain concrete box
    b.group({ at: [35.2, 0, 9.4] }, () => {
      b.box(7.4, 0.4, 8.6, P.cementPatch);
      b.box(7, 6.4, 8, P.distemperPink, { at: [0, 0.4, 0] });
      boxes(b, [[0, 3.4, 0, 8.4, 0.16, 9.4], [0, 6.8, 0, 7.8, 0.25, 8.8]], P.rccGrey, { under: true });
      for (const f of ['+z', '-z', '+x'] as const) wallRects(b, [[-1.9, 1.5, 2.2, 1.5], [1.9, 1.5, 2.2, 1.5], [-1.9, 4.6, 2.2, 1.4], [1.9, 4.6, 2.2, 1.4]], P.windowDark, [f === '+x' ? 3.5 : 0, 0, f === '+z' ? 4 : f === '-z' ? -4 : 0], f, 0.04);
      board(b, 4.4, 0.7, P.steelRoofBlue, P.white, [0, 3.6, 4.6], '+z', 1);
    });
    b.collider(7.4, 8.6, { at: [35.2, 0, 9.4] });
    autoRickshaw(b, [-13, 0.05, 17], Math.PI / 2, faced ? { color: P.islamicGreen } : undefined);
    autoRickshaw(b, [-17, 0.05, 17], Math.PI / 2, faced ? { color: P.islamicGreen } : undefined);
    cycleRickshaw(b, [13, 0.05, 16.8], -Math.PI / 2);
    car(b, faced ? 'modern' : 'sixties', P.white, [17.6, 0.05, 16.6], Math.PI / 2);
  }

  if (faced) {
    // red stone slabs over the porch and the front of the middle block, with ready-made kiosks on top
    const stone = P.sikriRed;
    b.box(17.6, 3.1, 0.14, stone, { at: [0, CH - 0.6, Z1 + 0.62], jitter: false });
    b.box(11, 1.5, 0.14, stone, { at: [0, 5.0, Z1 + 6.4 - 0.08], jitter: false });
    for (const x of [-8, 8]) {
      b.box(1.5, CH + 1.8, 0.5, stone, { at: [x, PY, Z1 + 0.75], jitter: false });
      b.chhatri(1.9, 2.8, stone, { at: [x, CH + 2.5, Z1 + 0.4], domeColor: P.makrana });
    }
    wallRects(b, [-6, -4, -2, 0, 2, 4, 6].map((u): Rect => [u, CH + 0.3, 1.5, 1.5]), P.buffSandstone, [0, 0, Z1 + 0.69], '+z', 0.03);
    // an escalator in a glazed shaft up to the footbridge
    b.group({ at: [27, 0, 1.2] }, () => {
      b.beam([5, PY + 0.3, 0], [-5.2, 6.4, 0], 1.3, 0.5, P.stainless);
      b.sym((s) => b.beam([5, PY + 1.1, s * 0.62], [-5.2, 7.2, s * 0.62], 0.06, 1.1, P.glass, { mat: 'glass' }));
      boxes(b, [[0, PY, 0, 0.4, 2.8, 0.8], [-4.8, PY, 0, 0.4, 5.3, 0.8]], P.steel);
    });
    boxes(b, [[21.1, 6.3, 0.9, 2.2, 0.16, 3.0]], P.steel, { under: true });
  }
}

export const junctionStation: BuildingDef = {
  id: 'junction-station',
  name: 'Main-line junction',
  style: 'Railway classical, exposed brick',
  date: '1904',
  summary:
    'The broad gauge came with the Agra to Delhi chord, a state line worked by the Great Indian Peninsula Railway and opened in 1904. In 1909 a second main line, from Nagda, joined it here and gave Bombay a shorter road to Delhi. The town became a junction, and its station a small town of its own. ' +
    'It is a long, symmetrical building in exposed brick, with an arcade against the sun, a porch for carriages and a clock, and ironwork made to standard patterns. ' +
    'The railway also sorted its passengers. By class there were first, second, intermediate and third, and until after 1947 many stations kept refreshment rooms and drinking water separate for Europeans, Hindus and Muslims.',
  materials: ['exposed brick', 'sandstone dressings', 'wrought and cast iron', 'corrugated iron', 'stone paving'],
  modelledOn: 'Generic: a junction of the 1900s on the main lines of the north. The lines and dates are those of Mathura; the building does not copy the one there',
  influences: ['railway'],
  revisions: [
    { year: 1948, note: 'After independence the separate signs for refreshments and water were taken down, here in 1948. The practice did not end everywhere at once: a member was still asking about separate stalls in parliament in December 1952. The clock is now lit by electricity.' },
    { year: 1988, note: 'The main line was electrified between 1982 and 1985, so masts and wires stand over the tracks, and the coal stage has gone. A concrete hall for computer-age reservations and a rank of autorickshaws have been added.' },
    { year: 2015, note: 'Slabs of red stone and small white domes have been fixed to the front, in the manner of many stations at places of pilgrimage, and an escalator climbs to the footbridge. The brick arcades are still there on either side.' },
  ],
  lookFor: [
    { label: 'Refreshment rooms', note: 'Three doors in this wing of the platform had their own boards: Europeans, Hindus, Muslims. Water was given out separately too. This lasted from the early railway years until after independence in 1947.', at: [16.25, 4.3, 3.8] },
    { label: 'Clock tower', note: 'Railways ran on one time, and from 1906 it was the standard time of all India. The station clock was often the first accurate public one in a town.', at: [0, 13.7, 10.5] },
    { label: 'Arcade', note: 'Round brick arches with a stone band carry a deep veranda, so that the rooms behind are never in direct sun.', at: [-16.25, 4.6, 12.8] },
    { label: 'Iron footbridge', note: 'Riveted lattice girders, light and strong, with stairs down to each platform.', at: [21.2, 7.2, -8.4] },
    { label: 'Platform canopy', note: 'Corrugated iron on slim iron posts, finished with a saw-toothed edging. Parts like these were ordered from a catalogue by the ton.', at: [-20, 4.3, -3.3] },
  ],
  build,
};
