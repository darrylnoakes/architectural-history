import { P, donkey, eucalyptus, datePalm, mix, tint, type Builder, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import {
  METRE, Q, RAIL, SHADE, STANDARD, ballast, bars, benches, boxes, carriage, people, platform, quad, rails, ramp, range, semaphore, soup, steamEngine, wallHeads, wallRects,
  type Bx, type Rect, type V,
} from './shared';

/*
 * Stands alone on 50 x 34, the forecourt and the town in front (+Z). One track along X from edge to edge
 * at z = T. The house is 14 x 9 m with a one-storey wing at each end; the goods shed is at +X on the same
 * platform, the water tower at -X beside the line.
 */
const T = -12.2, PY = 0.8, PZ = T + 1.65;
const Z0 = -4.5, Z1 = 4.5, HW = 7, H1 = 4.3, H2 = 8.2, WX = 6.2, WZ0 = -4.0, WZ1 = 3.0, WH = 4.2;
const stone = P.mizziLimestone, dressed = P.melekeLimestone, tile = P.marseillesTile;

/** Segment-headed windows or doors: a dressed surround, glass, and a pair of louvred leaves folded back on the wall. */
function openings(b: Builder, list: readonly Rect[], at: Vec3, f: Facing, leaf: number, o?: { door?: boolean; shut?: boolean }): void {
  wallHeads(b, list.map(([u, y, w, h]): Rect => [u, y - (o?.door ? 0 : 0.16), w + 0.42, h + (o?.door ? 0.24 : 0.4)]), dressed, at, f, 0.09);
  if (o?.shut) { wallHeads(b, list, tint(P.silicateBrick, -0.05), at, f, 0.12); return; }
  wallHeads(b, list, o?.door ? leaf : P.windowDark, at, f, 0.12);
  if (o?.door) {
    wallHeads(b, list.map(([u, y, w, h]): Rect => [u, y + h * 0.76, w - 0.16, h * 0.2]), P.windowDark, at, f, 0.14);
    wallRects(b, list.map(([u, y, , h]): Rect => [u, y, 0.05, h * 0.74]), tint(leaf, -0.08), at, f, 0.14);
  } else {
    wallRects(b, list.flatMap(([u, y, w, h]): Rect[] => [[u, y, 0.06, h - 0.12], [u, y + h * 0.66, w, 0.06]]), P.white, at, f, 0.14);
    wallRects(b, list.flatMap(([u, y, w, h]): Rect[] => [-1, 1].map((s): Rect => [u + s * (w * 0.78 + 0.06), y + 0.02, w * 0.48, h - 0.2])), leaf, at, f, 0.17);
    wallRects(b, list.flatMap(([u, y, w, h]): Rect[] => [-1, 1].map((s): Rect => [u + s * (w * 0.78 + 0.06), y + h * 0.42, w * 0.48, 0.07])), tint(leaf, -0.08), at, f, 0.185);
  }
}

function build(b: Builder): void {
  const broad = b.since(1920), painted = b.since(1950), closed = b.since(2003);
  const sand = mix(P.hamraSoil, P.sand, 0.55);
  // ---- the ground, the bed of the line and the platform
  b.box(49.6, 0.05, 20.6, sand, { at: [0, 0, 6.4], ...Q });
  b.box(30, 0.05, 5.4, tint(P.wadiGravel, -0.02), { at: [0, 0.05, 9.6], ...Q });
  ballast(b, T, -25, 25, 1.35);
  platform(b, -15, 24, PZ, Z0, PY, ['-z'], stone, mix(stone, P.wadiGravel, 0.5), dressed);
  ramp(b, -19, -15, PZ, Z0, PY, mix(stone, P.wadiGravel, 0.5));

  // ---- the house: two storeys of squared stone under a red hipped roof
  boxes(b, [[0, 0, 0, HW * 2 + 0.24, PY, 9.24]], tint(stone, -0.05));
  b.ashlar(HW * 2, H2, 9, stone, { manner: 'block', stones: 230, course: 0.42, ...Q });
  boxes(b, [[0, H1, 0, HW * 2 + 0.22, 0.2, 9.22], [0, H2 - 0.18, 0, HW * 2 + 0.4, 0.26, 9.4]], dressed, { under: true });
  b.hip(HW * 2, 9, 2.7, tile, { at: [0, H2 + 0.24, 0], overhang: 0.55, ...Q });
  boxes(b, [[0, H2 + 2.84, 0, 5.2, 0.16, 0.28]], tint(tile, -0.05));
  boxes(b, [[-3.6, H2 + 1.2, 1.5, 0.7, 2.2, 0.7], [3.6, H2 + 1.2, -1.5, 0.7, 2.2, 0.7], [-3.6, H2 + 3.4, 1.5, 0.9, 0.14, 0.9], [3.6, H2 + 3.4, -1.5, 0.9, 0.14, 0.9]], stone);
  // corner stones
  const q: Bx[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 9; k++) {
    const y = PY + 0.05 + k * 0.82;
    if (y > H1 - 0.55 && y < H1 + 0.15) continue;
    const w = k % 2 ? 0.5 : 0.8, d = k % 2 ? 0.8 : 0.5;
    q.push([sx * (HW + 0.07 - w / 2), y, sz * (4.57 - d / 2), w, 0.5, d]);
  }
  boxes(b, q, tint(dressed, 0.02));
  // ---- the wings: waiting room at -X, parcels and stores at +X
  const wd = WZ1 - WZ0, wz = (WZ0 + WZ1) / 2;
  b.sym((s) => {
    const x = s * (HW + WX / 2);
    boxes(b, [[x + s * 0.06, 0, wz, WX + 0.12, PY, wd + 0.24]], tint(stone, -0.05));
    b.ashlar(WX, WH, wd, stone, { at: [x, 0, wz], manner: 'block', stones: 90, course: 0.42, only: ['+z', '-z', s > 0 ? '+x' : '-x'], ...Q });
    boxes(b, [[x + s * 0.1, WH - 0.12, wz, WX + 0.2, 0.2, wd + 0.3]], dressed, { under: true });
    // hipped at the outer end, running into the house wall at the inner one
    const o: number[] = [], xi = s * (HW - 0.02), xo = s * (HW + WX + 0.45), y = WH + 0.06, r = 1.75, za = WZ0 - 0.45, zb = WZ1 + 0.45, xr = s * (HW + WX + 0.45 - (zb - za) / 2);
    quad(o, [xi, y, zb], [xo, y, zb], [xr, y + r, wz], [xi, y + r, wz]);
    quad(o, [xo, y, za], [xi, y, za], [xi, y + r, wz], [xr, y + r, wz]);
    o.push(xo, y, zb, xo, y, za, xr, y + r, wz);
    quad(o, [xi, y, za], [xi, y, zb], [xo, y, zb], [xo, y, za]);
    soup(b, o, tile);
  });

  // ---- goods shed on the far end of the platform
  const gx = 18.9, gz = -7.0;
  b.box(8, 3.5, 4.6, stone, { at: [gx, PY, gz], ...Q });
  b.box(8.2, PY, 5, tint(stone, -0.05), { at: [gx, 0, gz], ...Q });
  b.gable(8, 4.6, 1.35, tile, { at: [gx, PY + 3.5, gz], overhang: 0.7, wall: stone, thick: 0.14, ...Q });
  bars(b, [-1, 1].flatMap((s) => [-3.4, 0, 3.4].map((u): [V, V] => [[gx + u, PY + 2.6, gz + s * 2.3], [gx + u, PY + 3.25, gz + s * 2.95]])), 0.06, P.oakDark);

  // ---- the water tower: a stone base and a riveted iron tank
  const wx = -20.6, wzt = -6.6;
  b.ashlar(3.8, 5.6, 3.8, stone, { at: [wx, 0, wzt], manner: 'block', stones: 130, course: 0.45, ...Q });
  boxes(b, [[wx, 5.6, wzt, 4.3, 0.25, 4.3]], dressed, { under: true });
  b.box(4.4, 1.9, 4.4, P.iron, { at: [wx, 5.85, wzt], ...Q });
  boxes(b, [-1.45, 0, 1.45].flatMap((u): Bx[] => [[wx + u, 5.85, wzt, 0.09, 1.9, 4.5], [wx, 5.85, wzt + u, 4.5, 1.9, 0.09]]), tint(P.iron, 0.1));
  boxes(b, [[wx, 7.7, wzt, 4.55, 0.1, 4.55]], tint(P.iron, 0.05), { under: true });
  wallHeads(b, [[0, 0, 1.0, 2.1]], P.oakDark, [wx, 0, wzt + 1.9], '+z', 0.08);
  wallHeads(b, [[0, 3.2, 0.7, 1.1]], SHADE, [wx, 0, wzt + 1.9], '+z', 0.08);
  wallHeads(b, [[0, 2.6, 0.7, 1.1]], SHADE, [wx - 1.9, 0, wzt], '-x', 0.08);

  // ---- the back of the plot: the shed of the permanent way gang, trees, a fence along the far side
  bars(b, [...range(17, -24.6, 24.6).map((x): [V, V] => [[x, 0, -16.6], [x, 1.1, -16.6]]), [[-24.6, 1.0, -16.6], [24.6, 1.0, -16.6]], [[-24.6, 0.55, -16.6], [24.6, 0.55, -16.6]]], 0.035, P.oakSilver);
  eucalyptus(b, 10, [-20.5, 0, 9.5], { seed: 5 });
  eucalyptus(b, 8.5, [21.5, 0, 8.5], { seed: 9 });
  datePalm(b, 7, [12, 0, 8.4], { seed: 2 });

  b.stairs(2.6, PY, 1.2, 4, dressed, { at: [0, 0, Z1 + 0.6] });
  b.sym((s) => b.stairs(1.6, PY, 1.1, 4, dressed, { at: [s * 9.4, 0, WZ1 + 0.6] }));

  b.collider(HW * 2, 9);
  b.sym((s) => b.collider(WX, wd, { at: [s * (HW + WX / 2), 0, wz] }));
  b.collider(8.2, 5, { at: [gx, 0, gz] });
  b.collider(4, 4, { at: [wx, 0, wzt] });

  // ---- what later years change: the rails and trains, the paint, a canopy, and at last nothing running
  const leaf = painted ? (closed ? tint(P.doorGreenLevant, 0.1) : P.doorGreenLevant) : P.shutterBlueLevant;
  const low: Rect[] = [[-4.6, PY + 0.95, 1.15, 2.05], [4.6, PY + 0.95, 1.15, 2.05]];
  openings(b, low, [0, 0, Z1], '+z', leaf, { shut: closed });
  openings(b, [[0, PY, 1.6, 2.95]], [0, 0, Z1], '+z', leaf, { door: true, shut: closed });
  openings(b, [-4.6, 0, 4.6].map((u): Rect => [u, 5.3, 1.15, 2.0]), [0, 0, Z1], '+z', leaf);
  openings(b, [[-4.6, PY, 1.35, 2.85], [0, PY, 1.35, 2.85], [4.6, PY, 1.35, 2.85]], [0, 0, Z0], '-z', leaf, { door: true, shut: closed });
  openings(b, [-4.6, 0, 4.6].map((u): Rect => [u, 5.3, 1.15, 2.0]), [0, 0, Z0], '-z', leaf);
  for (const f of ['+x', '-x'] as const) {
    openings(b, [[-2, 6.35, 1.0, 1.5], [2, 6.35, 1.0, 1.5]].map((r): Rect => [r[0]!, r[1]!, r[2]!, r[3]!]), [f === '+x' ? HW : -HW, 0, 0], f, leaf);
    openings(b, [[-1.6, PY + 0.95, 1.0, 1.75], [1.6, PY + 0.95, 1.0, 1.75]], [f === '+x' ? HW + WX : -HW - WX, 0, wz], f, leaf, { shut: closed });
  }
  b.sym((s) => {
    openings(b, [[-1.9, PY + 0.95, 0.95, 1.75], [1.9, PY + 0.95, 0.95, 1.75]], [s * 10.1, 0, WZ1], '+z', leaf, { shut: closed });
    openings(b, [[-s * 0.7, PY, 1.3, 2.6]], [s * 10.1, 0, WZ1], '+z', leaf, { door: true, shut: closed });
    openings(b, [[-1.5, PY, 1.3, 2.6], [1.5, PY, 1.3, 2.6]], [s * 10.1, 0, WZ0], '-z', leaf, { door: true, shut: closed });
  });
  for (const f of ['+z', '-z'] as const) {
    wallRects(b, [[0, PY, 2.6, 2.75]], dressed, [gx, 0, gz + (f === '+z' ? 2.3 : -2.3)], f, 0.03);
    wallRects(b, [[0, PY, 2.2, 2.5]], leaf, [gx, 0, gz + (f === '+z' ? 2.3 : -2.3)], f, 0.06);
    wallRects(b, [[0, PY, 0.07, 2.5]], tint(leaf, -0.08), [gx, 0, gz + (f === '+z' ? 2.3 : -2.3)], f, 0.08);
  }
  for (const f of ['+x', '-x'] as const) wallHeads(b, [[0, PY + 2.2, 0.8, 0.9]], SHADE, [gx + (f === '+x' ? 4 : -4), 0, gz], f, 0.05);
  // blank station boards, a signal, lamps on brackets
  boxes(b, [-13.2, 13.4].flatMap((x): Bx[] => [[x - 1.3, PY, -9.4, 0.12, 2.3, 0.12], [x + 1.3, PY, -9.4, 0.12, 2.3, 0.12]]), P.oakDark);
  boxes(b, [-13.2, 13.4].map((x): Bx => [x, PY + 1.35, -9.4, 2.7, 0.75, 0.08]), P.white, { under: true });
  if (!closed) {
    semaphore(b, [-24, 0, T + 2.3], 6.5, true);
    benches(b, [[-2.3, PY, Z0 - 0.5], [2.3, PY, Z0 - 0.5], [-10.1, PY, WZ0 - 0.5]], P.oak);
    const lamps = [[-6.2, 3.3, Z0 - 0.3], [6.2, 3.3, Z0 - 0.3], [-1.6, 3.3, Z1 + 0.3], [1.6, 3.3, Z1 + 0.3]];
    boxes(b, lamps.map(([x, y, z]): Bx => [x!, y!, z!, 0.22, 0.34, 0.22]), P.windowLit, { under: true });
    boxes(b, lamps.map(([x, y, z]): Bx => [x!, y! + 0.36, z!, 0.3, 0.07, 0.5]), P.iron, { under: true });
    for (const [x, , z] of lamps) b.light([x!, PY, z! + Math.sign(z!) * 0.5], broad ? 4.5 : 3, broad ? 0xffd090 : 0xffa858);
  }
  rails(b, T, -25, 25, broad ? STANDARD : METRE, closed ? { sleeper: P.concrete, steel: P.steel } : undefined);
  if (!broad) {
    steamEngine(b, -17.6, T, METRE, mix(P.black, P.shutterGreen, 0.4), 0.8);
    carriage(b, -1.6, T, 10, METRE, mix(P.oak, P.doorRed, 0.35), { k: 0.84, band: P.cream });
    carriage(b, 9, T, 10, METRE, mix(P.oak, P.doorRed, 0.35), { k: 0.84, band: P.cream });
    donkey(b, [-6.4, 0.1, 9.4], Math.PI / 2, { panniers: true });
    donkey(b, [7.2, 0.1, 10.2], -Math.PI / 2, { saddle: P.frescoRed });
  } else if (!closed) {
    steamEngine(b, -20.2, T, STANDARD, P.black, 1);
    for (const x of [0.4, 14.9]) carriage(b, x, T, 14, STANDARD, painted ? P.steelRoofBlue : mix(P.oakDark, P.doorRed, 0.3), { band: painted ? P.cream : undefined });
  }
  if (!closed) {
    b.loose(() => { boxes(b, [[13.9, PY, -8.0, 0.9, 0.55, 0.7], [13.9, PY, -7.0, 0.8, 0.5, 0.7], [13.9, PY + 0.55, -7.8, 0.75, 0.5, 0.6]], P.pine); });
    people(b, [[-3.4, PY, -8.2], [-2.6, PY, -8.6], [1.2, PY, -7.4], [3.4, PY, -8.8], [5.6, PY, -7.9], [-8.2, PY, -8.0], [2.6, 0.1, 8.4], [-4.4, 0.1, 9.9]], painted ? [P.khakiCanvas, P.shutterBlueLevant, P.whitewash] : [P.whitewashAged, P.norenIndigo, P.goatHair, P.frescoOchre]);
  }
  if (painted) {
    // a slab of concrete on five posts over the platform, and the ground floor painted a cream band
    boxes(b, [[0, 3.95, Z0 - 2.1, 26, 0.24, 4.1]], P.concrete, { under: true });
    boxes(b, range(5, -11.6, 11.6).map((x): Bx => [x, PY, Z0 - 2.9, 0.34, 3.15, 0.34]), closed ? P.concrete : P.whiteCityCream);
    wallRects(b, [[0, PY, HW * 2 + 0.02, 0.9]], P.whiteCityCream, [0, 0, Z1], '+z', 0.075);
    b.sym((s) => wallRects(b, [[0, PY, WX, 0.9]], P.whiteCityCream, [s * 10.1, 0, WZ1], '+z', 0.075));
  }
  if (closed) {
    // a mesh fence keeps people off the line, and scrub has taken the forecourt
    bars(b, [...range(20, -15, 23.6).map((x): [V, V] => [[x, PY, -8.9], [x, PY + 2.1, -8.9]]), [[-15, PY + 2.1, -8.9], [23.6, PY + 2.1, -8.9]], [[-15, PY + 1.05, -8.9], [23.6, PY + 1.05, -8.9]]], 0.035, P.steel);
    for (const [x, z, r] of [[-11, 8.2, 0.7], [-5.6, 7.2, 0.45], [5.2, 8, 0.6], [15.4, 5.6, 0.8], [-14.6, 1.6, 0.7]] as const) b.lasting(() => { b.blob(r, P.bathaScrub, { at: [x, r * 0.35, z], stretch: [1.4, 0.7, 1.1], detail: 0, ...Q }); });
  }
}

export const railwayStation: BuildingDef = {
  id: 'railway-station',
  name: 'Railway station',
  style: 'French-built railway house in local stone',
  date: '1891',
  summary:
    'The first railway in Palestine was built by a French company under an Ottoman concession first granted to Yosef Navon of Jerusalem. Trains ran from Jaffa to Ramla from 24 May 1891, and the line to Jerusalem was opened on 26 September 1892. The journey took about four hours and often more. ' +
    'The track was narrow, with one metre between the rails, and the first engines came from the Baldwin works in Philadelphia. ' +
    'The station is a tall house of squared stone with a red tiled roof. The master lived over his office, the waiting room was at one side, and parcels were kept at the other. Pilgrims, soap, oil and oranges went through it.',
  materials: ['dressed limestone', 'Marseilles roof tiles', 'timber shutters', 'iron water tank', 'steel rails on broken stone'],
  modelledOn: 'The first stations of the Jaffa to Jerusalem railway, at Ramla and Lydda. The size and plan are typical and not a record of either. A bomb wrecked Ramla’s old building in May 1947, in the Jewish underground’s campaign against British rule (later accounts name the Irgun); Lydda’s first station is said to stand still, as an ambulance station',
  influences: ['marseilles-tiles'],
  revisions: [
    { year: 1920, note: 'The British army had relaid the main line for its own trains. In the first half of 1920 the narrow track to Jerusalem was rebuilt too, to the standard gauge of 1.435 m, so larger engines and carriages now call here.' },
    { year: 1950, note: 'In July 1948 Israeli forces took the town, and most of its Arab inhabitants were expelled on the army’s order. Trains to Jerusalem ran again from 1949. The station has fresh paint, and a flat concrete canopy shades the platform.' },
    { year: 2003, note: 'Worn-out track closed the line to Jerusalem in 1998. When trains came back to Ramla in 2003 they stopped at a new station nearer the middle of the town. Here the lower windows are blocked and a fence keeps people off the line.' },
  ],
  lookFor: [
    { label: 'Station master’s house', note: 'The upper floor was a home. The railway put its man above his office, day and night.', at: [0, 6.6, 4.9] },
    { label: 'Marseilles tiles', note: 'The red interlocking tiles came by ship, like the rails and the engines. In 1891 few roofs in the old town had them.', at: [2, 9.8, 3] },
    { label: 'Water tower', note: 'An iron tank on a stone base. Water ran down from it to the engines without a pump.', at: [-20.6, 6.9, -4.2] },
    { label: 'Single track', note: 'One line of rails served both directions, so trains could pass one another only at stations with a loop.', at: [-7, 0.6, -13.6] },
    { label: 'Goods shed', note: 'Carts were unloaded on the town side, and wagons were filled from the platform on the other.', at: [18.9, 3.2, -4.3] },
  ],
  build,
};
