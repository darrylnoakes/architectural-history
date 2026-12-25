import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bars, board, boxes, lorry, people, quad, soup, wallRects, type Bx, type Rect } from './shared';

/*
 * Across the expressway: plot 70 x 44 (x ±35, z ±22). The road runs along Z through the middle. Traffic
 * keeps left, so lanes at x > 0 run toward +Z and lanes at x < 0 toward -Z. Eight lanes 3.6 m wide between
 * concrete islands; a driver sits on the right, and so does each booth.
 */
const LANE = 3.6, ISLE = 1.6, MID = 3.4;
const CY = 6.6; // underside of the canopy
/** Centre lines of the four lanes and the four booth islands on the +X side; the -X side mirrors them. */
const lane = (i: number) => MID / 2 + LANE / 2 + i * (LANE + ISLE);
const isle = (i: number) => (i === 0 ? 0.95 : MID / 2 + i * (LANE + ISLE) - ISLE / 2);
const EDGE = MID / 2 + 4 * LANE + 3 * ISLE; // 20.9

function build(b: Builder): void {
  const white = P.cladWhite, conc = P.concrete;
  // the paved apron, tapering to the width of the expressway at both ends of the plot
  const road: number[] = [], pts: [number, number][] = [[-9.4, 22], [9.4, 22], [EDGE + 0.4, 11], [EDGE + 0.4, -11], [9.4, -22], [-9.4, -22], [-EDGE - 0.4, -11], [-EDGE - 0.4, 11]];
  for (let i = 1; i + 1 < pts.length; i++) road.push(pts[0]![0], 0.06, pts[0]![1], pts[i]![0], 0.06, pts[i]![1], pts[i + 1]![0], 0.06, pts[i + 1]![1]);
  soup(b, road, P.concreteDark);
  b.box(13, 0.05, 43, P.paving, { at: [28.2, 0, 0] });
  b.box(13, 0.05, 43, P.grassDry, { at: [-28.2, 0, 0] });
  b.box(11, 0.07, 22, P.paving, { at: [-28.6, 0, 3] });
  // lane marks and rumble strips
  const mark: Bx[] = [], rum: Bx[] = [];
  b.sym((s) => {
    for (let i = 0; i < 3; i++) for (const z of [13.2, 16.4]) for (const e of [-1, 1]) mark.push([s * (3.4 + i * 2.2 + (16.4 - z) * 0.35), 0.06, e * z, 0.16, 0.02, 1.8]);
    mark.push([s * 0.95, 0.06, 17.5, 0.14, 0.02, 8.6], [s * 0.95, 0.06, -17.5, 0.14, 0.02, 8.6]);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) rum.push([s * lane(i), 0.06, -s * (9.4 + k * 0.6), LANE - 0.3, 0.025, 0.22]);
  });
  boxes(b, mark, P.white);
  boxes(b, rum, P.hoardingYellow);
  // the divider beyond the plaza
  for (const e of [-1, 1]) {
    b.box(1.1, 0.35, 9.5, conc, { at: [0, 0.05, e * 17.2] });
    b.box(0.8, 0.5, 9.0, P.hedge, { at: [0, 0.4, e * 17.2] });
  }

  // islands, booths, barriers, crash cushions
  const kerb: Bx[] = [], booth: Bx[] = [], bcap: Bx[] = [], cush: Bx[] = [], stripe: Bx[] = [];
  kerb.push([0, 0.05, 0, MID, 0.28, 17]);
  b.collider(MID, 17, { at: [0, 0, 0] });
  b.sym((s) => {
    for (let i = 1; i <= 4; i++) {
      const x = i === 4 ? s * (EDGE + 0.45) : s * isle(i), w = i === 4 ? 0.9 : ISLE;
      kerb.push([x, 0.05, 0, w, 0.28, 17]);
      b.collider(w, 17, { at: [x, 0, 0] });
    }
    for (let i = 0; i < 4; i++) {
      const x = s * isle(i), z = -s * 0.6, up = -s; // traffic arrives from the -s·z end
      booth.push([x, 0.33, z, 1.35, 2.5, 2.4]);
      bcap.push([x, 2.83, z, 1.6, 0.14, 2.8]);
      const cx = i === 0 ? s * 0.95 : x;
      cush.push([cx, 0.33, up * 7.4, 0.9, 1.0, 1.6]);
      stripe.push([cx, 0.6, up * 8.22, 0.7, 0.4, 0.06], [cx, 0.33, up * 5.6, 0.5, 0.8, 0.5]);
      for (const f of ['+x', '-x'] as const) wallRects(b, [[0, 1.35, 1.8, 1.15]], P.windowDark, [x + (f === '+x' ? 0.675 : -0.675), 0, z], f, 0.03);
      for (const f of ['+z', '-z'] as const) wallRects(b, [[0, 1.35, 0.95, 1.15]], P.windowDark, [x, 0, z + (f === '+z' ? 1.2 : -1.2)], f, 0.03);
      // the boom, on the far side of the booth: some up, some down across the lane
      const bz = s * 2.4, bx = x + s * 0.45, open = (i + (s > 0 ? 0 : 1)) % 3 === 0;
      b.box(0.36, 1.05, 0.36, P.hoardingYellow, { at: [bx, 0.33, bz], jitter: false });
      const tip: [number, number, number] = open ? [bx + s * 0.55, 4.1, bz] : [bx + s * (LANE - 0.1), 1.25, bz];
      b.beam([bx, 1.2, bz], tip, 0.09, 0.12, P.white, { jitter: false });
      for (const k of [0.3, 0.6, 0.88]) b.beam([bx + (tip[0] - bx) * k, 1.2 + (tip[1] - 1.2) * k, bz], [bx + (tip[0] - bx) * (k + 0.12), 1.2 + (tip[1] - 1.2) * (k + 0.12), bz], 0.11, 0.14, P.hoardingRed, { jitter: false });
      // the signal over the lane, on the edge of the canopy that faces the traffic
      const face = up > 0 ? '+z' : '-z';
      b.panel(0.75, 0.75, i === 3 ? P.hoardingRed : P.glazeTileGreen, { at: [s * lane(i), CY + 0.55, up * 6.75], facing: face, depth: 0.12, glow: true });
      board(b, 1.6, 0.6, P.steelRoofBlue, P.white, [s * lane(i) + 1.35 * s * 0.92, CY + 0.6, up * 6.75], face, 1);
    }
  });
  boxes(b, kerb, conc);
  boxes(b, booth, white);
  boxes(b, bcap, P.steelRoofBlue, { under: true });
  boxes(b, cush, P.hoardingYellow);
  boxes(b, stripe, P.black);

  // the canopy: a thin white roof carried on a space frame of steel tubes
  const W = 45, D = 13, nx = 14, nz = 4, yb = CY + 0.1, yt = CY + 1.45;
  const chord: [[number, number, number], [number, number, number]][] = [], web: typeof chord = [];
  const tx = (i: number) => -W / 2 + 0.6 + ((W - 1.2) * i) / nx, tz = (j: number) => -D / 2 + 0.5 + ((D - 1) * j) / nz;
  const hx = (W - 1.2) / nx / 2, hz = (D - 1) / nz / 2;
  for (let j = 0; j <= nz; j++) chord.push([[tx(0), yt, tz(j)], [tx(nx), yt, tz(j)]]);
  for (let i = 0; i <= nx; i++) chord.push([[tx(i), yt, tz(0)], [tx(i), yt, tz(nz)]]);
  for (let j = 0; j < nz; j++) chord.push([[tx(0) + hx, yb, tz(j) + hz], [tx(nx) - hx, yb, tz(j) + hz]]);
  for (let i = 0; i < nx; i++) chord.push([[tx(i) + hx, yb, tz(0) + hz], [tx(i) + hx, yb, tz(nz) - hz]]);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const a of [-1, 1]) for (const c of [-1, 1]) web.push([[tx(i) + hx, yb, tz(j) + hz], [tx(i) + hx + a * hx, yt, tz(j) + hz + c * hz]]);
  bars(b, chord, 0.07, P.steel);
  bars(b, web, 0.045, P.aluminium);
  b.box(W, 0.36, D, white, { at: [0, yt + 0.12, 0], jitter: false });
  // the turned-up edge, a shallow curve along the length
  const fas: number[] = [];
  const top = (x: number) => yt + 0.9 + 1.0 * (1 - (x / (W / 2)) ** 2);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) {
    const a = -W / 2 + (W * i) / 12, c = a + W / 12, z = (s * D) / 2;
    const q: [number, number, number][] = [[a, yt - 0.45, z], [c, yt - 0.45, z], [c, top(c), z], [a, top(a), z]];
    const r = q.map(([x, y]) => [x, y, z - s * 0.12] as [number, number, number]);
    if (s > 0) { quad(fas, q[0]!, q[1]!, q[2]!, q[3]!); quad(fas, r[3]!, r[2]!, r[1]!, r[0]!); quad(fas, q[3]!, q[2]!, r[2]!, r[3]!); }
    else { quad(fas, q[3]!, q[2]!, q[1]!, q[0]!); quad(fas, r[0]!, r[1]!, r[2]!, r[3]!); quad(fas, r[3]!, r[2]!, q[2]!, q[3]!); }
  }
  soup(b, fas, white);
  boxes(b, [[W / 2, yt - 0.45, 0, 0.12, 1.35, D], [-W / 2, yt - 0.45, 0, 0.12, 1.35, D]], white, { under: true });
  for (const f of ['+z', '-z'] as const) wallRects(b, [[0, yt - 0.42, W, 0.22]], P.hoardingRed, [0, 0, f === '+z' ? D / 2 : -D / 2], f, 0.02);
  // columns, forking under the frame
  const cols = [0, 2, 4].flatMap((i) => (i === 0 ? [0] : [i === 4 ? EDGE + 0.45 : isle(i), i === 4 ? -EDGE - 0.45 : -isle(i)]));
  for (const x of cols) for (const z of [-3.4, 3.4]) {
    b.cyl(0.24, CY - 1.9, white, { at: [x, 0.3, z], segs: 10, jitter: false });
    for (const a of [-1, 1]) for (const c of [-1, 1]) b.beam([x, CY - 1.7, z], [x + a * hx, yb, z + c * hz], 0.14, 0.14, white, { jitter: false });
  }
  // floodlights under the canopy
  const lit: Bx[] = [];
  b.sym((s) => { for (let i = 0; i < 4; i++) lit.push([s * lane(i), CY - 0.05, 1.6, 1.2, 0.08, 0.5]); });
  boxes(b, lit, P.windowLit, { under: true, glow: true });
  b.sym((s) => { for (const i of [0.5, 2.5]) b.light([s * lane(i), 0.1, 0], 8, 0xeaf2ff); });

  // the control block on the -X side
  b.group({ at: [-28.8, 0, 1.5] }, () => {
    b.box(9.6, 0.3, 15.6, conc);
    b.box(9, 7.2, 15, white, { at: [0, 0.3, 0] });
    b.box(9.3, 0.5, 15.3, P.steelRoofBlue, { at: [0, 7.5, 0] });
    for (const y of [1.2, 4.7]) {
      wallRects(b, Array.from({ length: 6 }, (_, i): Rect => [(i - 2.5) * 2.3, y, 2.0, 1.7]), P.windowDark, [4.5, 0, 0], '+x', 0.04);
      for (const f of ['+z', '-z'] as const) wallRects(b, [[-2.6, y, 2, 1.7], [0, y, 2, 1.7], [2.6, y, 2, 1.7]], P.windowDark, [0, 0, f === '+z' ? 7.5 : -7.5], f, 0.04);
      wallRects(b, [-5, -2, 2, 5].map((u): Rect => [u, y + 0.4, 1.2, 1.1]), P.windowDark, [-4.5, 0, 0], '-x', 0.04);
    }
    boxes(b, [[5.0, 3.6, 0, 1.2, 0.14, 15], [5.0, 7.0, 0, 1.2, 0.14, 15]], conc, { under: true });
    wallRects(b, [[0, 0.3, 1.8, 2.3]], P.glassDark, [4.5, 0, 0], '+x', 0.07);
    boxes(b, [[-1.5, 8, -4, 1.6, 0.9, 1.6], [-1.5, 8, -1, 1.6, 0.9, 1.6]], P.cladGrey);
    bars(b, [[[2.5, 8, 5], [2.5, 14, 5]], [[1.6, 8, 4.2], [2.5, 13, 5]], [[3.4, 8, 4.2], [2.5, 13, 5]]], 0.06, P.steel);
    b.box(0.2, 0.2, 0.2, P.neonRed, { at: [2.5, 14, 5] });
  });
  b.collider(9.6, 15.6, { at: [-28.8, 0, 1.5] });

  // the food court on the +X side: glass and orange panels
  b.group({ at: [29, 0, 11.5] }, () => {
    b.box(11, 0.25, 14, P.paving);
    b.box(9.6, 4.2, 12.6, P.mirrorGlass, { at: [0, 0.25, 0], mat: 'glass', jitter: false });
    boxes(b, [-1, 1].flatMap((s): Bx[] => [[s * 4.8, 0.25, 0, 0.14, 4.2, 0.2], [s * 4.8, 0.25, 4.2, 0.14, 4.2, 0.2], [s * 4.8, 0.25, -4.2, 0.14, 4.2, 0.2], [s * 1.6, 0.25, 6.3, 0.2, 4.2, 0.14], [s * 1.6, 0.25, -6.3, 0.2, 4.2, 0.14]]), P.aluminium);
    b.box(10.8, 1.3, 13.8, P.saffron, { at: [0, 4.45, 0], jitter: false });
    b.box(10, 0.05, 13, P.concreteWhite, { at: [0, 5.75, 0] });
    b.box(2.4, 7.6, 1.2, P.saffron, { at: [-4.6, 0.25, -5.4], jitter: false });
    for (const f of ['-x', '+z', '-z'] as const) board(b, 3.4, 1.5, P.white, P.hoardingRed, [f === '-x' ? -5.8 : -4.6, 6.0, -5.4 + (f === '+z' ? 0.6 : f === '-z' ? -0.6 : 0)].map((v, k) => (k === 0 && f !== '-x' ? -4.6 : v)) as [number, number, number], f, 2);
    wallRects(b, [[1, 4.8, 5.5, 0.6]], P.windowLit, [-5.4, 0, 0], '-x', 0.03, { glow: true });
    wallRects(b, [[0, 0.25, 2.2, 2.5]], P.glassDark, [-4.8, 0, 0], '-x', 0.05);
    b.light([-6.4, 0.1, 0], 6, 0xffd9a0);
  });
  b.collider(9.6, 12.6, { at: [29, 0, 11.5] });

  // the petrol station
  b.group({ at: [29, 0, -10.5] }, () => {
    b.box(10.6, 0.7, 11, white, { at: [0, 5.0, 0], jitter: false });
    b.box(10.7, 0.28, 11.1, P.tarpBlue, { at: [0, 5.1, 0], jitter: false });
    b.sym((s) => {
      b.box(0.45, 4.9, 0.45, white, { at: [0, 0.1, s * 3.4], jitter: false });
      b.box(1.2, 0.2, 4, conc, { at: [0, 0.05, s * 3.0] });
      boxes(b, [[0, 0.25, s * 2.2, 0.7, 1.7, 0.5]], P.hoardingRed);
      wallRects(b, [[0, 1.3, 0.4, 0.4]], P.windowLit, [-0.35, 0, s * 2.2], '-x', 0.02);
      wallRects(b, [[0, 1.3, 0.4, 0.4]], P.windowLit, [0.35, 0, s * 2.2], '+x', 0.02);
      b.collider(1.2, 4, { at: [29, 0, -10.5 + s * 3.0] }); // in the building's frame: colliders do not follow a group
    });
    boxes(b, [[-2.6, 4.94, 0, 1.4, 0.07, 6], [2.6, 4.94, 0, 1.4, 0.07, 6]], P.windowLit, { under: true, glow: true });
    b.light([0, 0.1, 0], 8, 0xeaf2ff);
  });

  // vehicles: few, as the road was at first
  car(b, 'modern', P.white, [lane(1), 0.06, -9.8], 0);
  car(b, 'modern', P.claddingRed, [lane(2), 0.06, 7.2], 0);
  car(b, 'modern', P.acpSilver, [-lane(0), 0.06, 8.8], Math.PI);
  car(b, 'modern', P.white, [31.6, 0.06, -11], Math.PI);
  lorry(b, [-lane(2), 0.06, 11.0], Math.PI, P.saffron, mix(P.oak, P.doorRed, 0.4));
  people(b, [[22.7, 0.05, 9.6], [23.2, 0.05, 11], [-22.9, 0.05, 3]], [P.distemperBlue, P.saffron, P.oak]);
  lamp(b, 'modern', [22.8, 0, -18.6], -Math.PI / 2);
  lamp(b, 'modern', [22.8, 0, 19.8], -Math.PI / 2);
  // tall masts with a ring of lights
  b.sym((s) => b.group({ at: [s * 23.4, 0, -s * 15.4] }, () => {
    b.cyl(0.22, 16, P.steel, { segs: 8, rTop: 0.12 });
    b.cyl(0.9, 0.12, tint(P.steel, -0.05), { at: [0, 15.6, 0], segs: 8 });
    boxes(b, [[1, 15.3, 0, 0.5, 0.3, 0.5], [-1, 15.3, 0, 0.5, 0.3, 0.5], [0, 15.3, 1, 0.5, 0.3, 0.5], [0, 15.3, -1, 0.5, 0.3, 0.5]], P.windowLit, { under: true, glow: true });
    b.light([0, 0.05, 0], 11, 0xeaf2ff);
  }));
  // side rails where the apron ends
  b.sym((s) => bars(b, [[[s * 22, 0.7, 11.5], [s * 10, 0.7, 21.9]], [[s * 22, 0.7, -11.5], [s * 10, 0.7, -21.9]]], 0.09, P.aluminium));
  b.sym((s) => boxes(b, [0.02, 0.34, 0.66, 0.98].flatMap((k): Bx[] => [1, -1].map((e): Bx => [s * (22 - 12 * k), 0, e * (11.5 + 10.4 * k), 0.1, 0.7, 0.1])), P.steel));
}

export const tollPlaza: BuildingDef = {
  id: 'toll-plaza',
  name: 'Expressway toll plaza',
  style: 'Contractor’s high-tech, steel and glass',
  date: '2012',
  summary:
    'The Yamuna Expressway, 165 km of concrete road from Greater Noida to Agra, was opened on 9 August 2012. A private company built it in return for the tolls and for land along the way; farmers’ protests over the price of that land in 2010 and 2011 turned violent, and people were killed. It passes across the river from the town and cut the drive from Delhi to about two hours. ' +
    'Its gate is the toll plaza: one long steel roof over eight lanes, with a food court and a petrol station that could stand beside a motorway anywhere. ' +
    'The toll bar of the old trunk road has come back, with a camera.',
  materials: ['tubular steel', 'profiled metal sheet', 'aluminium panels', 'mirror glass', 'concrete paving'],
  modelledOn: 'Generic: toll plazas of the expressways of the 2010s; the Yamuna Expressway has three on its main carriageway. The number of lanes and the layout are simplified',
  lookFor: [
    { label: 'Space frame', note: 'Short steel tubes joined into pyramids. The load spreads through all of them, so a light roof can span several lanes between columns.', at: [7, 7.4, 6.4] },
    { label: 'Toll booth', note: 'Traffic keeps left and the driver sits on the right, so each booth is on the right-hand side of its lane. Electronic tags became compulsory on this road in June 2021.', at: [isle(1), 2.4, -2.0] },
    { label: 'Boom barrier', note: 'A motor-driven pole of glass fibre or aluminium: the turnpike in its latest form.', at: [lane(1), 1.7, 2.4] },
    { label: 'Crash cushion', note: 'A soft yellow block on the nose of each island, meant to crumple before the car does.', at: [isle(2), 1.5, -7.6] },
    { label: 'Food court', note: 'Glass, orange panels and a tall sign, designed to be read from a moving car.', at: [24.1, 5.4, 11.5] },
  ],
  build,
};
