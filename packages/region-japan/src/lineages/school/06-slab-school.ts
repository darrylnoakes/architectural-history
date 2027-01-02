import { P, spread, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, block, blossomTree, flagpole, ground, ironBars, jungleGym, person, pool, railFence, sash, slide, swings } from './shared';

/*
 * The standard concrete school (stands alone, 82 × 56 m, the road and the gate at +Z, taken as south).
 * A three-storey slab 66 m long across the back, a classroom and a corridor deep; a gymnasium under a
 * curved sheet roof on the right; a 25 m pool on the left; between them the sand yard. The revisions
 * bolt steel braces to the front (2002) and give the left end of the slab to the old (2016).
 */
const X0 = -38, X1 = 28; // ends of the slab
const Z0 = -27, Z1 = -17.4;
const FH = 3.55;
const PL = 0.3;
const RF = PL + 3 * FH;
const N = 14; // structural bays of the classroom front, seven each side of the entrance
const EX0 = -8.6, EX1 = -2.6; // the entrance and stair bay
const Q = { jitter: false } as const;

export const slabSchool: BuildingDef = {
  id: 'slab-school',
  name: 'Standard concrete school',
  style: 'Post-war standard plan, reinforced concrete',
  date: 'c. 1966',
  summary:
    'The school that most people in Japan remember. In 1950 the education ministry had a standard design for concrete schools drawn up with the Architectural Institute, after fires, typhoons and war had shown what timber could not stand: classrooms of 7 by 9 m in a row, a corridor along the north side, stairs at intervals. ' +
    'When the children of the post-war boom had passed through and money followed, towns replaced their timber schools with it by the thousand, so that one plan serves from Hokkaido to Kyushu. ' +
    'With it came the rest of the set: a gymnasium where assemblies are held as well, a pool, a clock, a yard of sand. It is cheap, light and plain, and it was built to be the same for every child.',
  materials: ['reinforced concrete, painted', 'aluminium windows', 'coloured sheet steel', 'steel tube', 'sand'],
  modelledOn: 'The type, after the standard designs for reinforced-concrete schools published from 1950, as built in every town of Shiga in the 1960s and 1970s.',
  lookFor: [
    { label: 'Slab one classroom deep', note: 'Two windowed bays make a room of 7 by 9 m, sixty-three square metres, for a class that might number forty-five.', at: [-25, 6.4, Z1 + 0.4] },
    { label: 'Clock', note: 'On the stair tower over the shoe lockers, set where the whole yard can see it.', at: [-5.6, 11.6, Z1 + 1.6] },
    { label: 'Gymnasium', note: 'A steel-framed hall under a curved sheet roof, with a stage at one end: sports hall, assembly hall and, in a flood or an earthquake, the shelter for the district.', at: [29, 9.6, 17.0] },
    { label: 'Pool, 25 m', note: 'In 1955 a ferry carrying school parties sank with the loss of 168 lives, many of them children, and 36 girls drowned in a school swimming lesson in the sea. Schools all over Japan then built pools and taught swimming.', at: [-32, 1.2, 14.0] },
    { label: 'Yard of sand', note: 'Swept bare for drill, sports day and football, with iron bars and climbing frames along its edge.', at: [16.4, 1.7, 21.4] },
    { label: 'Gate on a rail', note: 'A steel gate that rolls shut on its track after the last child is in.', at: [-1.6, 1.4, 26.6] },
  ],
  revisions: [
    { year: 2002, note: 'Steel frames with crossed braces have been bolted to the front. The Kobe earthquake of January 1995 showed how concrete buildings designed before the code of 1981 could fail, and schools were strengthened one after another.' },
    { year: 2016, note: 'The school has about half as many children as it had in 1980, and half its rooms are empty. The left end of the ground floor is now a day centre for old people, with its own door, porch and garden.' },
  ],
  build(b) {
    const wall = P.danchiCream;
    const conc = P.concrete;
    const alu = P.aluminium;

    // ---- the ground: the sand yard with its running track, tarmac by the buildings
    ground(b, -40.6, 40.6, -27.7, 27.6, tint(P.tarmac, 0.18), 0.04);
    ground(b, -22.4, 17.4, -13, 25.6, tint(P.sand, -0.03), 0.08);
    track(b, -2.6, 6.4, 14.6, 8.6);

    // ---- the slab: white columns and beams, cream walls between, three floors of aluminium windows
    block(b, X0, X1, Z0, Z1 - 0.35, 0, RF, wall, Q);
    block(b, X0 - 0.2, X1 + 0.2, Z0 - 0.2, Z1 + 0.35, RF, RF + 0.25, conc, Q);
    block(b, X0 - 0.2, X1 + 0.2, Z1 + 0.1, Z1 + 0.35, RF + 0.25, RF + 0.75, wall, Q);
    block(b, X0 - 0.2, X1 + 0.2, Z0 - 0.2, Z0 + 0.05, RF + 0.25, RF + 0.75, wall, Q);
    b.sym((s) => block(b, s > 0 ? X1 - 0.05 : X0 - 0.2, s > 0 ? X1 + 0.2 : X0 + 0.05, Z0, Z1, RF + 0.25, RF + 0.75, wall, Q));
    const fronts: [number, number][] = [];
    const left = (EX0 - X0) / (N / 2), right = (X1 - EX1) / (N / 2);
    for (let i = 0; i < N / 2; i++) fronts.push([X0 + i * left, X0 + (i + 1) * left], [EX1 + i * right, EX1 + (i + 1) * right]);
    const colX = [...new Set(fronts.flat().map((v) => Math.round(v * 1000) / 1000))];
    for (const x of colX) block(b, x - 0.26, x + 0.26, Z1 - 0.35, Z1 + 0.12, 0, RF, P.white, Q);
    for (let f = 0; f < 3; f++) {
      const y = PL + f * FH;
      for (const [p, q] of [[X0, EX0], [EX1, X1]]) {
        block(b, p, q, Z1 - 0.35, Z1 - 0.05, f ? y - 0.35 : 0, y + 0.85, wall, Q);
        block(b, p, q, Z1 - 0.1, Z1 + 0.45, y + FH - 0.42, y + FH - 0.3, P.white, Q); // a thin concrete eave over each floor
      }
      for (const [p, q] of fronts) sash(b, q - p - 0.52, 1.95, alu, [(p + q) / 2, y + 0.86, Z1 - 0.33], '+z', { cols: 4, rows: 1, border: 0.06, bar: 0.05, depth: 0.12 });
      // the corridor side: a continuous band of windows and the wash basins' small lights
      for (const x of spread(9, X0, X1)) sash(b, 6.4, 1.45, alu, [x, y + 1.15, Z0], '-z', { cols: 4, rows: 1, border: 0.06, bar: 0.05 });
      for (const [x, s] of [[X0, '-x'], [X1, '+x']] as const) b.panel(1.2, 2.1, P.cladGrey, { at: [x, y + 0.02, Z0 + 1.6], facing: s });
    }

    // ---- the entrance bay: a stair tower standing forward and above the roof, with the clock
    block(b, EX0, EX1, Z1 - 0.4, Z1 + 1.1, 0, RF + 2.6, P.white, Q);
    block(b, EX0, EX1, Z1 - 6, Z1 - 0.4, RF, RF + 2.6, P.white, Q);
    block(b, EX0 - 0.15, EX1 + 0.15, Z1 - 6.1, Z1 + 1.25, RF + 2.6, RF + 2.8, conc, Q);
    const cx = (EX0 + EX1) / 2, zf = Z1 + 1.1;
    b.panel(1.75, 0, P.white, { at: [cx, RF + 0.35, zf], shape: 'circle', depth: 0.12 });
    b.panel(1.9, 0, P.iron, { at: [cx, RF + 0.275, zf], shape: 'circle', depth: 0.08 });
    b.panel(0.08, 0.7, P.black, { at: [cx, RF + 1.2, zf + 0.12], depth: 0.02 });
    b.panel(0.5, 0.09, P.black, { at: [cx + 0.22, RF + 1.18, zf + 0.12], depth: 0.02 });
    sash(b, 2.6, 5.6, alu, [cx, PL + FH + 0.5, zf], '+z', { cols: 3, rows: 5, border: 0.07, bar: 0.06 });
    for (const x of [cx - 1.45, cx + 1.45]) sash(b, 2.5, 2.5, alu, [x, 0.1, zf], '+z', { cols: 2, rows: 2, border: 0.08, bar: 0.05 });
    block(b, EX0 - 0.8, EX1 + 0.8, Z1 + 0.3, zf + 2.7, 2.85, 3.1, P.white, Q);
    b.sym((s) => b.box(0.3, 2.85, 0.3, P.white, { at: [cx + s * 3.2, 0, zf + 2.3], ...Q }));
    b.box(1.4, 0.1, 0.14, P.windowLit, { at: [cx, 2.74, zf + 1.2], ...Q });
    b.light([cx, 0, zf + 2], 5.5, 0xdfe8ff);

    // ---- on the roof: the water tank, the mesh fence, a loudspeaker; outside stairs at both ends
    b.box(3.2, 2.0, 2.4, P.white, { at: [18, RF + 1.0, -23.4], ...Q });
    for (const x of [16.8, 19.2]) for (const z of [-24.2, -22.6]) b.box(0.16, 0.8, 0.16, P.steel, { at: [x, RF + 0.25, z], ...Q });
    b.group({ at: [0, RF + 0.75, 0] }, () => {
      railFence(b, [EX1 + 0.2, Z1 + 0.2], [X1, Z1 + 0.2], 1.1, P.steel, { step: 4.4, rails: [0.5, 0.96], t: 0.07 });
      railFence(b, [X0, Z1 + 0.2], [EX0 - 0.2, Z1 + 0.2], 1.1, P.steel, { step: 4.4, rails: [0.5, 0.96], t: 0.07 });
      railFence(b, [X0, Z0], [X1, Z0], 1.1, P.steel, { step: 6, rails: [0.5, 0.96], t: 0.07 });
    });
    for (const x of [X0 - 1.0, X1 + 1.0]) {
      for (let f = 1; f < 3; f++) b.box(1.7, 0.12, 6.6, P.steel, { at: [x, PL + f * FH, Z0 + 4], ...Q });
      for (let f = 0; f < 2; f++) b.beam([x, PL + f * FH, Z0 + (f ? 1.4 : 6.8)], [x, PL + (f + 1) * FH, Z0 + (f ? 6.8 : 1.4)], 1.1, 0.12, P.steel, Q);
      const o = x + Math.sign(x) * 0.8;
      for (const z of [Z0 + 0.8, Z0 + 7.2]) b.box(0.12, PL + 2 * FH + 1.1, 0.12, P.steel, { at: [o, 0, z], ...Q });
      for (let f = 1; f < 3; f++) b.box(0.05, 0.08, 6.5, P.steel, { at: [o, PL + f * FH + 1.0, Z0 + 4], ...Q });
    }

    gymnasium(b);

    // ---- the pool on its raised deck, with a changing hut
    pool(b, -32, 1.5, 12, 25, { color: P.concreteWhite, lanes: 6, deck: 0.9, blocks: true, fence: P.cladGreen });
    b.box(9.5, 2.5, 3.2, wall, { at: [-32, 0, 18.4], ...Q });
    b.box(10.1, 0.2, 3.8, P.totanBlue, { at: [-32, 2.5, 18.4], ...Q });
    for (const x of [-34.6, -29.4]) b.panel(0.95, 2.0, x < -32 ? P.cladBlue : P.cladRed, { at: [x, 0, 20], facing: '+z' });
    b.box(3.4, 0.4, 0.14, P.windowDark, { at: [-32, 1.85, 20.0], ...Q });

    // ---- the yard: bars, frame, slide, swings, half-buried tyres, football goals, the assembly platform
    ironBars(b, [8.4, 0.05, 21.4], P.cladBlue, { n: 4, w: 1.7 });
    jungleGym(b, [14.6, 0.05, 16.4], [P.cladRed, P.cladYellow]);
    slide(b, [14.6, 0.05, 9.6], P.cladBlue, Math.PI);
    swings(b, [-18.6, 0.05, 21.8], P.cladGreen);
    const tyre = [P.cladRed, P.cladYellow, P.cladBlue, P.white];
    for (let i = 0; i < 7; i++) b.cyl(0.42, 0.2, tyre[i % 4], { at: [-12.6 + i * 0.95, 0.12, 22.9], rot: [0, 0, Math.PI / 2], segs: 9, ...Q });
    for (const s of [1, -1]) {
      const gx = -2.6 + s * 17.4;
      for (const z of [4.6, 8.2]) b.box(0.1, 2, 0.1, P.white, { at: [gx, 0.05, z], ...Q });
      b.box(0.1, 0.1, 3.7, P.white, { at: [gx, 2, 6.4], ...Q });
      for (const z of [4.6, 8.2]) b.beam([gx, 2, z], [gx + s * 1.0, 0.1, z], 0.07, 0.07, P.white, Q);
    }
    b.box(2.0, 1.0, 1.5, P.steel, { at: [2.2, 0, -10.8], ...Q });
    b.stairs(0.9, 1.0, 1.1, 4, P.steel, { at: [2.2, 0, -12.1], rotY: Math.PI });
    for (const x of [5.6, 7.4, 9.2]) flagpole(b, [x, 0, -11.6], x === 7.4 ? 9.6 : 8.8, P.stainless, { flag: x === 7.4 });
    for (let i = 0; i < 6; i++) person(b, -7 + i * 1.7, 5.4 + ((i * 5) % 4) * 0.9, 1.25, i % 2 ? P.white : P.cladRed, 0.05);

    // ---- the gate on its rail, a mesh fence with a hedge, cherry trees, bicycles, a pole
    const GX = -2.6;
    b.sym((s) => {
      b.box(1.1, 1.9, 0.6, conc, { at: [GX + s * 3.6, 0, 26.6], ...Q });
      const far = s * 40.2;
      railFence(b, [GX + s * 4.2, 26.6], [far, 26.6], 1.7, P.cladGreen, { step: 4.4, rails: [0.08, 0.97], t: 0.07 });
      railFence(b, [far, 26.6], [far, -27.4], 1.7, P.cladGreen, { step: 4.4, rails: [0.08, 0.97], t: 0.07 });
      for (const x of s > 0 ? [7, 17] : [-12, -21]) blossomTree(b, b.range(5.6, 6.6), [x, 0, 25]);
    });
    railFence(b, [-40.2, -27.4], [40.2, -27.4], 1.7, P.cladGreen, { step: 4.4, rails: [0.08, 0.97], t: 0.07 });
    b.panel(0.4, 1.3, P.bronze, { at: [GX - 3.6, 0.4, 26.9], facing: '+z' });
    b.box(6.1, 0.05, 0.12, P.steel, { at: [GX, 0.03, 26.25], ...Q });
    b.group({ at: [GX + 5.6, 0.08, 26.25] }, () => {
      b.box(6.0, 0.12, 0.08, P.steel, { at: [0, 0.05, 0], ...Q });
      b.box(6.0, 0.08, 0.08, P.steel, { at: [0, 1.3, 0], ...Q });
      for (let i = 0; i <= 8; i++) b.box(0.05, 1.25, 0.05, P.steel, { at: [-3 + i * 0.75, 0.08, 0], ...Q });
    });
    utilityPole(b, 'concrete', [38.8, 0, 25.2], Math.PI / 2, { lamp: false });
    b.collider(X1 - X0, Z1 - Z0, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2] });
    b.collider(17, 29, { at: [29, 0, 1.6] });
    b.collider(15.6, 28.6, { at: [-32, 0, 1.5] });
    b.collider(9.5, 3.2, { at: [-32, 0, 18.4] });
    b.collider(40.2 + GX - 3.1, 0.6, { at: [(-40.2 + GX - 3.1) / 2, 0, 26.6] });
    b.collider(40.2 - GX - 3.1, 0.6, { at: [(40.2 + GX + 3.1) / 2, 0, 26.6] });
    b.sym((s) => b.collider(0.4, 54, { at: [s * 40.2, 0, -0.4] }));
    b.collider(80.4, 0.4, { at: [0, 0, -27.4] });

    // ================= what the revisions change
    if (b.since(2002)) {
      // steel frames with crossed braces bolted to the lower two floors of alternate bays
      const st = tint(P.cladGreen, 0.12);
      fronts.forEach(([p, q], i) => {
        if (![2, 3, 6, 7, 10, 11].includes(i)) return;
        const z = Z1 + 0.62;
        for (let f = 0; f < 2; f++) {
          const y0 = PL + f * FH + 0.02, y1 = y0 + FH - 0.1;
          const x0 = p + 0.12, x1 = q - 0.12;
          b.beam([x0, y0 + 0.1, z], [(p + q) / 2, y1 - 0.1, z], 0.24, 0.26, st, Q);
          b.beam([x1, y0 + 0.1, z], [(p + q) / 2, y1 - 0.1, z], 0.24, 0.26, st, Q);
          b.box(x1 - x0, 0.26, 0.26, st, { at: [(p + q) / 2, y1 - 0.13, z], ...Q });
        }
        for (const x of [p + 0.12, q - 0.12]) b.box(0.26, 2 * FH + 0.2, 0.3, st, { at: [x, 0.1, z], ...Q });
        b.box(q - p, 0.3, 0.7, conc, { at: [(p + q) / 2, 0, z - 0.05], ...Q });
      });
    }
    if (b.since(2016)) {
      // the day centre at the left end: a warm-coloured ground floor, a porch, a ramp, raised beds, its bus
      const x1 = X0 + left * 2;
      block(b, X0 - 0.06, x1, Z1 - 0.06, Z1 + 0.18, 0, PL + 0.85, P.sidingBeige, Q);
      block(b, X0 - 0.3, x1 + 0.3, Z1 + 0.1, Z1 + 2.5, 2.95, 3.12, P.tileBrownMansion, Q);
      for (const x of [X0 + 0.3, x1 - 0.2]) b.box(0.16, 2.95, 0.16, P.cedar, { at: [x, 0, Z1 + 2.2], ...Q });
      b.panel(1.9, 2.2, P.windowLit, { at: [X0 + left * 0.5, 0.05, Z1 + 0.18], depth: 0.08 });
      b.box(2.2, 0.45, 0.08, P.cladYellow, { at: [X0 + left * 1.5, 3.3, Z1 + 2.45], ...Q });
      b.extrude([[0, 0], [4, 0], [4, 0.28]], 1.4, conc, { at: [x1 - 3.8, 0, Z1 + 1.2], ...Q });
      b.beam([x1 - 3.8, 0.8, Z1 + 1.95], [x1 + 0.2, 1.1, Z1 + 1.95], 0.05, 0.05, P.stainless, Q);
      for (const x of [x1 - 3.8, x1 - 1.8, x1 + 0.2]) b.box(0.05, 0.95, 0.05, P.stainless, { at: [x, 0, Z1 + 1.95], ...Q });
      // a small bus with a lifting back
      b.loose(() => {
        b.group({ at: [-24.4, 0.05, -14.6], rotY: Math.PI / 2 }, () => {
          b.box(1.8, 1.7, 4.6, P.white, { at: [0, 0.4, 0], ...Q });
          b.box(1.82, 0.3, 4.62, P.cladGreen, { at: [0, 0.6, 0], ...Q });
          b.sym((s) => b.panel(3.6, 0.65, P.windowDark, { at: [s * 0.9, 1.25, -0.1], facing: s > 0 ? '+x' : '-x', glow: false }));
          b.panel(1.5, 0.7, P.windowDark, { at: [0, 1.2, 2.3], facing: '+z', glow: false });
          for (const z of [-1.4, 1.5]) b.sym((s) => b.log(0.34, 0.2, P.black, { at: [s * 0.8, -0.05, z], segs: 8, ...Q }));
        });
      });
      // blinds down in the empty rooms of the top floor, left half
      fronts.forEach(([p, q], i) => {
        if (i % 2 === 0) b.box(q - p - 0.66, 1.8, 0.04, P.sidingGrey, { at: [(p + q) / 2, PL + 2 * FH + 0.93, Z1 - 0.18], ...Q });
      });
    } else {
      for (let i = 0; i < 3; i++) bicycle(b, [-24.6 + i * 0.8, 0.04, -14.6], Math.PI / 2, i % 2 ? P.cladBlue : P.black);
    }
  },
};

/** The running track: white lines on the sand in an oval, w and d its half-lengths. */
function track(b: Builder, cx: number, cz: number, w: number, d: number): void {
  const M = 16;
  for (const k of [1]) {
    for (let i = 0; i < M; i++) {
      const p = (j: number) => {
        const a = (j / M) * Math.PI * 2;
        const r = d * k;
        const c = Math.cos(a), s = Math.sin(a);
        return [cx + Math.sign(c) * (Math.abs(c) < 0.01 ? 0 : w - d) + c * r, cz + s * r] as const;
      };
      const [ax, az] = p(i), [bx, bz] = p(i + 1);
      b.beam([ax, 0.09, az], [bx, 0.09, bz], 0.1, 0.02, P.white, Q);
    }
  }
}

/** The gymnasium: concrete walls, a clerestory, a shallow curved roof of ribbed blue sheet. */
function gymnasium(b: Builder): void {
  const x0 = 20.6, x1 = 37.4, z0 = -12.6, z1 = 16, h = 7.2;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  block(b, x0, x1, z0, z1, 0, h, P.danchiCream, Q);
  block(b, x0 - 0.08, x1 + 0.08, z0 - 0.08, z1 + 0.08, 0, 0.5, P.concrete, Q);
  b.vault(w + 0.9, d + 0.9, P.totanBlue, { at: [cx, h, cz], squash: 0.34, segs: 12, ...Q });
  b.box(w + 1.0, 0.22, d + 1.0, P.white, { at: [cx, h - 0.1, cz], ...Q });
  // standing seams across the curve, as a few raised ribs
  for (const z of spread(5, z0, z1)) b.vault(w + 1.0, 0.12, tint(P.totanBlue, -0.05), { at: [cx, h, z], squash: 0.345, segs: 12, ...Q });
  for (const [x, f] of [[x1, '+x'], [x0, '-x']] as const) {
    for (const z of spread(6, z0, z1)) {
      sash(b, 3.7, 1.5, P.aluminium, [x, 4.9, z], f, { cols: 4, rows: 1, bar: 0.05 });
      sash(b, 3.4, 0.9, P.aluminium, [x, 0.7, z], f, { cols: 3, rows: 1, bar: 0.05 });
    }
    for (let i = 0; i <= 6; i++) block(b, x - (f === '+x' ? 0 : 0.35), x + (f === '+x' ? 0.35 : 0), z0 + (d * i) / 6 - 0.22, z0 + (d * i) / 6 + 0.22, 0, h, P.white, Q);
  }
  for (const [z, f] of [[z1, '+z'], [z0, '-z']] as const) for (const x of spread(3, x0 + 1, x1 - 1)) sash(b, 3.4, 1.7, P.aluminium, [x, 4.7, z], f, { cols: 4, rows: 1, bar: 0.05 });
  b.panel(2.8, 2.5, P.cladGreen, { at: [cx, 0.3, z1], facing: '+z' });
  b.panel(0.05, 2.5, P.black, { at: [cx, 0.3, z1], facing: '+z', depth: 0.08 });
  block(b, cx - 2.4, cx + 2.4, z1, z1 + 1.8, 3.0, 3.2, P.white, Q);
  block(b, cx - 2.2, cx + 2.2, z1, z1 + 1.6, 0, 0.3, P.concrete, Q);
  b.panel(1.1, 0, P.gold, { at: [cx, 7.75, z1 + 0.45], shape: 'circle', depth: 0.06 }); // the school badge, plain
  // the covered way to the slab
  for (const x of [24, 26.2]) for (const z of [-16.4, -13.2]) b.box(0.12, 2.6, 0.12, P.steel, { at: [x, 0, z], ...Q });
  b.box(3.0, 0.12, 4.9, P.totanBlue, { at: [25.1, 2.6, -15.0], ...Q });
}
