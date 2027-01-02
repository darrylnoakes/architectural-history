import { P, cisternHead, donkey, milestone, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bars, boxes, cart, cartWheel, horses, people, quad, range, soup, wallHeads, wallRects, type Bx, type Rect, type V } from './shared';

/*
 * Stands alone on 36 x 30. The road runs along X in front, z = 8.2 to 14.2, from edge to edge. The yard
 * is 20 x 18 m outside, z = -13.6 to 4.4: rooms at the back, stables down both sides, a gate in front.
 * The wash room leans on the outside at -X and the wheelwright's shed at +X.
 */
const X = 10, Z0 = -13.6, Z1 = 4.4, ROOMS = -8.0, SD = 4.4, R0 = 8.2, R1 = 14.2;
const plaster = P.limePlasterLevant, stone = P.mizziLimestone, tile = P.romanTile, wood = P.cedarBeam;

/** Big flat stones, no two alike, on the bed of the road. */
function pavedRoad(b: Builder): void {
  b.box(36, 0.08, R1 - R0 + 1.6, mix(P.wadiGravel, P.rendzinaSoil, 0.4), { at: [0, 0, (R0 + R1) / 2], ...Q });
  b.box(36, 0.1, R1 - R0, tint(P.fieldStone, -0.12), { at: [0, 0, (R0 + R1) / 2], ...Q });
  const nx = 30, nz = 5, dx = 36 / nx, dz = (R1 - R0 - 0.6) / nz, tones: number[][] = [[], [], []];
  // the corners of the slabs are shared and pushed about, so the joints wander
  const gx: V[][] = range(nx + 1, 0, nx).map((i) => range(nz + 1, 0, nz).map((j): V => [
    -18 + i * dx + (i === 0 || i === nx ? 0 : b.range(-0.28, 0.28)), 0.13, R0 + 0.3 + j * dz + (j === 0 || j === nz ? 0 : b.range(-0.24, 0.24)),
  ]));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const c = [gx[i]![j]!, gx[i]![j + 1]!, gx[i + 1]![j + 1]!, gx[i + 1]![j]!];
    const mx = c.reduce((s, v) => s + v[0], 0) / 4, mz = c.reduce((s, v) => s + v[2], 0) / 4;
    const q = c.map((v): V => [mx + (v[0] - mx) * 0.93, 0.13, mz + (v[2] - mz) * 0.92]);
    quad(tones[Math.floor(b.rand() * 3)]!, q[0]!, q[1]!, q[2]!, q[3]!);
  }
  tones.forEach((t, i) => soup(b, t, [P.fieldStone, stone, mix(stone, P.fieldStone, 0.6)][i]!));
  const kerb: Bx[] = [];
  for (const z of [R0 + 0.12, R1 - 0.12]) for (let i = 0; i < 24; i++) kerb.push([-18 + (i + 0.5) * 1.5, 0, z, 1.42, 0.24 + b.range(-0.03, 0.04), 0.28]);
  boxes(b, kerb, tint(stone, 0.02));
}

function build(b: Builder): void {
  pavedRoad(b);
  const earth = mix(P.rendzinaSoil, P.earth, 0.3);
  b.box(X * 2 - 0.4, 0.05, Z1 - Z0 - 0.4, earth, { at: [0, 0, (Z0 + Z1) / 2], ...Q });
  b.box(4.4, 0.06, R0 - Z1 + 0.4, tint(P.wadiGravel, -0.03), { at: [0, 0, (R0 + Z1) / 2], ...Q });

  // ---- the rooms at the back: two storeys, rubble below and plaster above, under one tiled roof
  const RD = ROOMS - Z0, zc = (Z0 + ROOMS) / 2, H = 5.7;
  b.ashlar(X * 2, H, RD, stone, { at: [0, 0, zc], manner: 'rubble', upper: { from: 2.7, color: plaster }, only: ['+z', '-z', '-x', '+x'], stones: 105, ...Q });
  b.gable(X * 2, RD, 1.7, tile, { at: [0, H, zc], overhang: 0.5, wall: plaster, thick: 0.14, ...Q });
  // ridges of round tiles down the slope
  const cov: [V, V][] = [];
  for (const x of range(21, -X - 0.3, X + 0.3)) for (const s of [-1, 1]) cov.push([[x, H + 1.88, zc], [x, H - 0.1, zc + s * (RD / 2 + 0.45)]]);
  bars(b, cov, 0.07, tint(tile, -0.05));
  wallRects(b, [[-7.6, 0.05, 1.0, 1.95], [-3.6, 0.05, 1.0, 1.95], [3.6, 0.05, 1.0, 1.95], [7.6, 0.05, 1.0, 1.95]].slice(1, 3) as Rect[], SHADE, [0, 0, ROOMS], '+z', 0.1);
  wallHeads(b, [[0, 0.05, 1.7, 2.35]], P.oakDark, [0, 0, ROOMS], '+z', 0.1, { round: true });
  wallRects(b, [-3.6, 0, 3.6].map((u): Rect => [u, 3.05, 0.9, 1.85]), wood, [0, 0, ROOMS], '+z', 0.06);
  wallRects(b, [-8, 8].map((u): Rect => [u, 3.9, 0.7, 0.9]), P.windowDark, [0, 0, ROOMS], '+z', 0.05);
  wallRects(b, range(6, -8, 8).map((u): Rect => [u, 3.9, 0.6, 0.8]), P.windowDark, [0, 0, Z0], '-z', 0.05);
  for (const f of ['+x', '-x'] as const) wallRects(b, [[0, 3.9, 0.6, 0.8]], P.windowDark, [f === '+x' ? X : -X, 0, zc], f, 0.05);
  // the gallery that reaches the upper rooms, on posts, with its stair
  const gz = ROOMS + 1.5;
  b.box(11, 0.14, 1.5, wood, { at: [0, 2.78, ROOMS + 0.75], ...Q });
  boxes(b, range(5, -5.3, 5.3).flatMap((x): Bx[] => [[x, 0.05, gz - 0.1, 0.18, 2.75, 0.18], [x, 2.9, gz - 0.1, 0.12, 2.0, 0.12]]), wood);
  bars(b, [[[-5.3, 3.8, gz - 0.1], [3.7, 3.8, gz - 0.1]], ...range(17, -5.1, 3.6).map((x): [V, V] => [[x, 2.9, gz - 0.1], [x, 3.8, gz - 0.1]])], 0.04, wood);
  soup(b, (() => {
    const o: number[] = [];
    quad(o, [-5.7, 5.75, ROOMS], [-5.7, 4.85, gz + 0.35], [5.7, 4.85, gz + 0.35], [5.7, 5.75, ROOMS]);
    quad(o, [-5.7, 5.63, ROOMS], [5.7, 5.63, ROOMS], [5.7, 4.75, gz + 0.35], [-5.7, 4.75, gz + 0.35]);
    quad(o, [-5.7, 4.75, gz + 0.35], [5.7, 4.75, gz + 0.35], [5.7, 4.85, gz + 0.35], [-5.7, 4.85, gz + 0.35]);
    return o;
  })(), tile);
  b.stairs(1.2, 2.9, 3.6, 11, stone, { at: [4.75, 0, gz + 1.8] });

  // ---- the two stables: one-sided tiled roofs falling to the yard, open on that side between posts
  const SL = Z1 - ROOMS, sz = (Z1 + ROOMS) / 2;
  b.sym((s) => {
    const xo = s * X, xi = s * (X - SD);
    b.ashlar(0.6, 3.25, SL, stone, { at: [xo - s * 0.3, 0, sz], manner: 'rubble', only: [s > 0 ? '+x' : '-x'], stones: 80, ...Q });
    const o: number[] = [], hi = 3.42, lo = 2.5, xe = xi - s * 0.35, za = ROOMS + (s > 0 ? 0.01 : 0.01), zb = Z1 - 0.6;
    quad(o, [xo + s * 0.3, hi, za], [xo + s * 0.3, hi, zb], [xe, lo, zb], [xe, lo, za]);
    quad(o, [xo + s * 0.3, hi - 0.14, za], [xe, lo - 0.14, za], [xe, lo - 0.14, zb], [xo + s * 0.3, hi - 0.14, zb]);
    quad(o, [xe, lo - 0.14, za], [xe, lo, za], [xe, lo, zb], [xe, lo - 0.14, zb]);
    quad(o, [xo + s * 0.3, hi - 0.14, za], [xo + s * 0.3, hi, za], [xo + s * 0.3, hi, zb], [xo + s * 0.3, hi - 0.14, zb]);
    quad(o, [xo + s * 0.3, hi - 0.14, zb], [xo + s * 0.3, hi, zb], [xe, lo, zb], [xe, lo - 0.14, zb]);
    soup(b, o, tile);
    bars(b, range(12, za + 0.4, zb - 0.2).map((z): [V, V] => [[xo + s * 0.3, hi + 0.02, z], [xe, lo + 0.02, z]]), 0.07, tint(tile, -0.05));
    const posts = range(5, ROOMS + 0.3, Z1 - 0.95);
    boxes(b, posts.slice(1).map((z): Bx => [xi, 0.05, z, 0.34, 2.35, 0.34]), stone);
    boxes(b, [[xi, 2.26, sz, 0.22, 0.18, SL - 0.7]], wood, { under: true });
    // mangers of stone along the back wall
    boxes(b, [[xo - s * 0.95, 0.05, sz - 0.2, 0.7, 0.85, SL - 1.2]], tint(stone, -0.03));
    boxes(b, [[xo - s * 0.95, 0.9, sz - 0.2, 0.46, 0.03, SL - 1.5]], P.wheatStubble);
  });
  horses(b, [[7.6, -5.6, Math.PI / 2, 0x7a5538], [7.6, -2.9, Math.PI / 2, 0x9b8a74], [7.6, 2.0, Math.PI / 2, 0x5b4231], [-7.6, -4.2, -Math.PI / 2, 0x6b4a34], [-7.6, 0.6, -Math.PI / 2, 0x8a6a4a]]);

  // ---- the front wall and the gate, wide enough for a carriage
  for (const s of [-1, 1]) b.ashlar(X - 1.9, 3.6, 0.6, stone, { at: [s * (X + 1.9) / 2, 0, Z1 - 0.3], manner: 'rubble', only: ['+z'], stones: 90, ...Q });
  b.sym((s) => boxes(b, [[s * (X + 1.9) / 2, 3.6, Z1 - 0.3, X - 1.9, 0.12, 0.8]], tint(stone, 0.04), { under: true }));
  b.archway(4.4, 4.7, P.melekeLimestone, { at: [0, 0, Z1 - 0.3], t: 1.0, open: 3, openH: 3.5, shape: 'round', surround: tint(P.melekeLimestone, 0.04), ...Q });
  b.box(4.8, 0.2, 1.3, P.melekeLimestone, { at: [0, 4.7, Z1 - 0.3], ...Q });
  b.sym((s) => b.box(1.45, 3.0, 0.1, P.oakDark, { at: [s * 1.55, 0.06, Z1 - 1.5], ...Q }));
  // a lamp in a bracket by the gate
  boxes(b, [[2.6, 2.45, Z1 + 0.18, 0.2, 0.2, 0.2]], P.windowLit, { under: true });
  boxes(b, [[2.6, 2.7, Z1 + 0.12, 0.08, 0.08, 0.3]], P.iron, { under: true });
  b.light([2.6, 0, Z1 + 0.8], 3, 0xff9a48);

  // ---- in the yard: trough and well mouth, a carriage being changed
  boxes(b, [[-3.5, 0.05, -2.4, 0.9, 0.55, 3.2]], stone);
  boxes(b, [[-3.5, 0.6, -2.4, 0.62, 0.015, 2.9]], P.water);
  cisternHead(b, [-3.4, 0.05, 0.6], 0, { r: 0.55 });
  cart(b, [1.7, 0.05, -4.2], 0.25, P.oak);
  people(b, [[-2.2, 0.05, -1.6], [0.2, 0.05, -1.2], [4.0, 0.05, -2.4], [-1.6, 2.92, ROOMS + 0.8]], [P.whitewashAged, P.frescoOchre, P.norenBrown]);
  waterJars(b, [-4.6, 0.05, ROOMS + 0.5], 0, { kind: 'ballas', n: 3 });

  // ---- the wash room: one small vaulted room and its stoke hole, outside the wall at -X
  const wx = -X - 2.35, wz = -5.4;
  b.box(4.6, 2.9, 4.8, plaster, { at: [wx - 0.05, 0, wz], ...Q });
  b.vault(4.9, 5.0, P.vaultPlaster, { at: [wx, 2.9, wz], squash: 0.55, segs: 10, ...Q });
  wallHeads(b, [[0, 0.05, 1.0, 1.95]], P.oakDark, [wx, 0, wz + 2.4], '+z', 0.05, { round: true });
  wallHeads(b, [[0, 1.9, 0.7, 0.7]], P.windowDark, [wx - 2.35, 0, wz], '-x', 0.05, { round: true });
  b.box(2.2, 1.5, 1.4, stone, { at: [wx, 0, wz - 3.1], ...Q });
  wallHeads(b, [[0, 0, 0.8, 0.8]], SHADE, [wx, 0, wz - 3.8], '-z', 0.04, { round: true });
  boxes(b, [[wx + 1.4, 2.6, wz - 2.0, 0.5, 2.3, 0.5]], P.cotto);
  boxes(b, range(4, wx - 1.8, wx + 0.8).flatMap((x, i): Bx[] => [[x, 0, wz - 4.7, 0.5, 0.35 + (i % 2) * 0.2, 1.1]]), wood);

  // ---- the wheelwright's lean-to at +X
  const lx0 = X, lx1 = X + 4.6, lz0 = -4.6, lz1 = 3.4;
  soup(b, (() => {
    const o: number[] = [];
    quad(o, [lx0, 3.2, lz0], [lx0, 3.2, lz1], [lx1, 2.35, lz1], [lx1, 2.35, lz0]);
    quad(o, [lx0, 3.1, lz0], [lx1, 2.25, lz0], [lx1, 2.25, lz1], [lx0, 3.1, lz1]);
    quad(o, [lx1, 2.25, lz0], [lx1, 2.35, lz0], [lx1, 2.35, lz1], [lx1, 2.25, lz1]);
    quad(o, [lx0, 3.1, lz1], [lx1, 2.25, lz1], [lx1, 2.35, lz1], [lx0, 3.2, lz1]);
    quad(o, [lx0, 3.1, lz0], [lx0, 3.2, lz0], [lx1, 2.35, lz0], [lx1, 2.25, lz0]);
    return o;
  })(), P.reed);
  boxes(b, range(4, lz0 + 0.3, lz1 - 0.3).map((z): Bx => [lx1 - 0.35, 0, z, 0.18, 2.35, 0.18]), wood);
  boxes(b, [[lx1 - 0.35, 2.2, (lz0 + lz1) / 2, 0.16, 0.14, lz1 - lz0 - 0.2]], wood, { under: true });
  b.loose(() => boxes(b, [[X + 1.3, 0.75, -1.2, 0.8, 0.12, 2.6], [X + 1.3, 0, -2.2, 0.6, 0.75, 0.15], [X + 1.3, 0, -0.2, 0.6, 0.75, 0.15]], wood, { under: true }));
  cartWheel(b, [X + 0.25, 0.62, 1.4], 0.6, P.oak);
  cartWheel(b, [X + 0.45, 0.62, 2.0], 0.6, P.oak);
  cartWheel(b, [X + 3.0, 0.62, -0.2], 0.6, P.oak);
  cartWheel(b, [X + 1.3, 0.95, -1.4], 0.55, P.oak, { lying: true });
  b.loose(() => { boxes(b, [[X + 2.6, 0.02, -3.4, 2.6, 0.22, 0.24], [X + 2.5, 0.02, -3.8, 2.4, 0.2, 0.24], [X + 2.6, 0.22, -3.6, 2.5, 0.2, 0.24]], P.oakSilver); });

  // ---- the milestones, one for each emperor who mended the road
  milestone(b, [11.6, 0.06, 7.5], { h: 2.1, color: P.melekeLimestone, lean: 0.02 });
  milestone(b, [12.7, 0.06, 7.35], { h: 1.75, color: stone, lean: -0.1, rotY: 0.4 });
  milestone(b, [13.7, 0.06, 7.55], { h: 1.95, color: P.fieldStone, lean: 0.07, rotY: 1.1 });
  boxes(b, [0, 1, 2].flatMap((i): Bx[] => range(3 + i, 0.8, 1.35).map((y) => [[11.6, 12.7, 13.7][i]!, y, 7.76, 0.26 - 0.04 * (Math.round(y * 20) % 3), 0.05, 0.04])), tint(stone, -0.22));

  // ---- traffic
  donkey(b, [-9.5, 0.13, 11.8], Math.PI / 2, { panniers: true });
  people(b, [[-10.9, 0.13, 12.2], [5.4, 0.13, 10.6]], [P.goatHair, P.whitewashAged]);
  horses(b, [[6.9, 10.6, -Math.PI / 2, 0x7a5538]], 0.13);
  b.loose(() => { b.box(0.5, 0.08, 0.6, P.frescoRed, { at: [6.9, 1.45, 10.6], ...Q }); });

  b.collider(X * 2, RD, { at: [0, 0, zc] });
  b.sym((s) => {
    b.collider(0.6, SL, { at: [s * (X - 0.3), 0, sz] });
    b.collider(1.0, SL - 1.2, { at: [s * (X - 0.95), 0, sz - 0.2] });
    b.collider(X - 1.6, 0.8, { at: [s * (X + 1.6) / 2, 0, Z1 - 0.3] });
  });
  b.collider(4.7, 6.4, { at: [wx, 0, wz - 0.7] });
  b.collider(0.9, 3.2, { at: [-3.5, 0, -2.4] });
}

export const roadStation: BuildingDef = {
  id: 'road-station',
  name: 'Roman road station',
  style: 'Roman provincial, a walled yard of plain local building',
  date: 'c. AD 130',
  summary:
    'The army paved the roads of Judaea in the decades around the revolt of 132 to 135, and set a stone at every Roman mile. Along them the state kept stations where officials with a permit changed horses or slept. Ordinary travellers paid at an inn. ' +
    'A traveller from Bordeaux wrote down every stop of his journey in 333. His list puts Lydda, by then also called Diospolis, 32 miles from Jerusalem and 10 from Antipatris, where it notes a change of horses. ' +
    'No station yard has been identified here. This one follows the usual pattern: a gate wide enough for a carriage, stables round a yard, rooms above, and somewhere to wash.',
  materials: ['limestone rubble', 'lime plaster', 'clay roof tiles', 'cedar and oak', 'limestone paving'],
  modelledOn: 'Generic, after road stations known elsewhere in the empire. The distances are from the Bordeaux itinerary of 333, in Roman miles of about 1.5 km; the milestones follow the groups found beside the roads of this district',
  influences: ['roman-city'],
  lookFor: [
    { label: 'Milestones', note: 'They stand in a cluster because later emperors added their own stone beside the old one, often after repairs. Each carried the ruler’s titles and the distance.', at: [12.7, 1.9, 7.6] },
    { label: 'Paved road', note: 'Large flat stones lie on a packed bed between raised kerbs. Outside towns many Roman roads here had only a rougher surface.', at: [-4, 0.3, 11.2] },
    { label: 'Stables', note: 'Fresh horses waited at stone mangers under a tiled roof open to the yard, so that a messenger lost only minutes.', at: [6, 2.7, -1.5] },
    { label: 'Upper rooms', note: 'Guests slept above, reached by a stair and a timber gallery. The stores and the kitchen were below.', at: [0, 4.2, -6.3] },
    { label: 'Wash room', note: 'One vaulted room heated from a stoke hole at the back. The town’s real baths were much larger.', at: [-12.4, 4.3, -5.4] },
  ],
  build,
};
