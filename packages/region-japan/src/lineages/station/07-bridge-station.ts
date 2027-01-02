import { P, car, lamp, mix, tint, vendingMachine, type Builder, type BuildingDef } from '@ah/kit';
import { HX, HZ, LINE, bicycles, boxes, bus, emu, mainLine, overhead, people, platform, platformSign, quad, sign, soup, wallRects, type Bx } from './shared';

/*
 * The station as a bridge. The tracks and platforms keep their old places (LINE in shared.ts). The
 * concourse, x -9 to 9, crosses them at y = 6.3 from the west square (+Z, where the old station stood) to a
 * stair at the back edge of the plot, z = -15, where the new east side of the town begins.
 */
const FLOOR = 6.3;
const PLAT = 1.15;
const CX = 9;
const ZB = -14.8, ZF = 5.2; // the concourse, back to front
type R = [number, number, number, number];

/** A roofed flight along X from the concourse floor at x0 down to height y1 at x1: treads, sides, a thin roof. */
function flight(b: Builder, x0: number, x1: number, z: number, w: number, y1: number, o: { n: number; roof?: boolean; escalator?: boolean; wall: number }): void {
  const n = o.n, dx = (x1 - x0) / n, s = Math.sign(dx);
  const st: Bx[] = [];
  for (let i = 0; i < n; i++) st.push([x0 + (i + 0.5) * dx, FLOOR - ((i + 1) * (FLOOR - y1)) / n - 0.16, z, Math.abs(dx) + 0.03, 0.17, w]);
  boxes(b, st, o.escalator ? P.cladGrey : P.concrete, { under: true });
  for (const e of [-1, 1]) {
    const zz = z + (e * w) / 2;
    b.beam([x0, FLOOR - 0.35, zz], [x1, y1 - 0.02, zz], 0.1, 0.4, P.concreteWhite);
    b.beam([x0, FLOOR + 0.5, zz], [x1, y1 + 0.5, zz], 0.05, 0.85, P.glass, { mat: 'glass' });
    b.beam([x0, FLOOR + 1.0, zz], [x1, y1 + 1.0, zz], 0.09, 0.07, o.escalator ? P.black : P.steel);
  }
  if (o.roof) {
    const post: Bx[] = [];
    for (const k of [0.3, 0.62, 0.95]) for (const e of [-1, 1]) {
      const x = x0 + (x1 - x0) * k;
      const y = FLOOR + (y1 - FLOOR) * k;
      post.push([x, y1 - (y1 > 1 ? 0 : y1), z + e * (w / 2 + 0.08), 0.12, y + 2.65 - (y1 > 1 ? y1 : 0), 0.12]);
    }
    boxes(b, post, P.steel);
    b.beam([x0, FLOOR + 2.75, z], [x1 + s * 0.5, y1 + 2.6, z], w + 0.6, 0.12, o.wall);
  }
}

/** A lift: a glass shaft in a steel frame, with a door at the foot and one at the concourse. */
function lift(b: Builder, x: number, z: number, y0: number, door: '+z' | '-z' | '+x' | '-x'): void {
  const H = FLOOR + 3.3 - y0;
  b.box(1.9, H, 1.9, P.glass, { at: [x, y0, z], mat: 'glass' });
  boxes(b, [-1, 1].flatMap((s) => [-1, 1].map((t) => [x + s * 0.95, y0, z + t * 0.95, 0.14, H, 0.14] as Bx)).concat([[x, y0 + H, z, 2.2, 0.18, 2.2], [x, FLOOR - 0.2, z, 2.0, 0.2, 2.0]]), P.steel);
  b.panel(1.2, 2.15, P.aluminium, { at: [x + (door === '+x' ? 0.95 : door === '-x' ? -0.95 : 0), y0, z + (door === '+z' ? 0.95 : door === '-z' ? -0.95 : 0)], facing: door, depth: 0.08 });
  b.box(1.5, 2.2, 1.5, P.concreteWhite, { at: [x, y0 + 0.4, z] });
  b.collider(1.9, 1.9, { at: [x, 0, z] });
}

export const bridgeStation: BuildingDef = {
  id: 'bridge-station',
  name: 'Bridge station (hashijo eki)',
  style: 'Contemporary steel and glass',
  date: '2007',
  summary:
    'For more than a century the railway cut the town in two: the old streets on one side, fields and later factories and supermarkets on the other. The new station is a bridge. Its concourse hangs over the tracks, with ticket gates in the middle and beside them a passage that anyone may use, day or night, to walk from one side of the town to the other. ' +
    'Lifts, which laws of 2000 and 2006 require in new stations, and escalators mean that no one has to climb. ' +
    'Below, each side has its own square for buses, taxis and parents collecting children, and there is a shop that never closes.',
  materials: ['steel frame', 'glass', 'coated steel roof', 'precast concrete', 'porcelain floor tile'],
  modelledOn: 'Generic, in the manner of rebuilt stations along the lake. Hikone’s east entrance and passage opened on 19 March 2007; Nagahama’s bridge station opened in October 2006 and was dressed to recall the station of 1882. The waved roof is invented',
  influences: ['railway', 'convenience-store'],
  lookFor: [
    { label: 'Free passage', note: 'A public path runs through the station from end to end outside the ticket gates. It belongs to the town more than to the railway, and the town usually pays for it.', at: [-7.2, 7.9, ZF + 0.3] },
    { label: 'Wave roof', note: 'A light steel roof over a hall without columns. The trains keep running while such a station is built, so large pieces are lifted in at night.', at: [3.0, 11.8, -9.0] },
    { label: 'Lift', note: 'Glass on all sides, so that passengers can see and be seen. A lift reaches each square and each platform.', at: [-11.0, 8.6, 6.1] },
    { label: 'Convenience store', note: 'Open day and night: rice balls, hot coffee, a cash machine and a parcel counter, where the old station had a newspaper stall.', at: [2.6, 2.9, 6.6] },
    { label: 'Raised guide tiles (tenji blocks)', note: 'Yellow tiles with bars and dots that can be felt underfoot or with a cane lead from the bus stop to the trains. They were invented in Okayama in the 1960s.', at: [-3.0, 0.3, 10.2] },
  ],
  revisions: [
    { year: 2018, note: 'In March 2018 every station on the line was given a number as well as a name, printed on new boards in the colour of the line, for visitors who cannot read Japanese. Bright screens now show the next trains in several languages.' },
  ],
  build(b) {
    const white = mix(P.concreteWhite, P.white, 0.6);
    const roofC = mix(P.aluminium, P.shinkansenWhite, 0.35);
    const paving = mix(P.tileBrown, P.concreteWhite, 0.62);
    const floor = mix(P.concreteWhite, P.concrete, 0.3);
    const yellow = 0xe2b53a;
    const L = ZF - ZB, zc = (ZF + ZB) / 2;

    // ---- line and platforms
    mainLine(b, P.concrete);
    const pf = { top: mix(P.asphalt, P.concrete, 0.7), face: P.concrete, coping: P.concreteWhite, line: yellow };
    platform(b, -HX, HX, LINE.near.edge, LINE.near.back, PLAT, { ...pf, edges: ['-z'] });
    platform(b, -HX, HX, LINE.far.back, LINE.far.edge, PLAT, { ...pf, edges: ['+z'] });
    b.box(HX * 2, 0.05, HZ, P.asphalt, { at: [0, 0, HZ / 2], jitter: false });
    b.box(37.0, 0.14, 10.6, paving, { at: [0, 0, 5.4], jitter: false });
    b.box(HX * 2, 0.08, 2.4, paving, { at: [0, 0, -13.8], jitter: false });

    // ---- the bridge: columns, deck, girders
    const col: Bx[] = [];
    for (const x of [-8.2, 0, 8.2]) for (const z of [-14.3, -11.9, -0.7, 4.7]) col.push([x, 0, z, 0.55, FLOOR - 0.6, 0.55]);
    boxes(b, col, P.concreteWhite);
    b.box(CX * 2, 0.36, L, floor, { at: [0, FLOOR - 0.36, zc], jitter: false });
    boxes(b, [[-CX, FLOOR - 0.62, zc, 0.3, 0.75, L + 0.1], [CX, FLOOR - 0.62, zc, 0.3, 0.75, L + 0.1], [0, FLOOR - 0.62, ZF, CX * 2 + 0.3, 0.75, 0.3], [0, FLOOR - 0.62, ZB, CX * 2 + 0.3, 0.75, 0.3]], white, { under: true });
    b.deck(CX * 2, L, FLOOR, { at: [0, 0, zc] });

    // ---- the glass walls and their mullions
    const h = 3.5;
    b.sym((s) => b.box(0.08, h, L - 0.2, P.glass, { at: [s * (CX - 0.1), FLOOR, zc], mat: 'glass' }));
    for (const z of [ZF, ZB]) b.box(CX * 2 - 0.3, h, 0.08, P.glass, { at: [0, FLOOR, z + (z > 0 ? -0.1 : 0.1)], mat: 'glass' });
    const mul: Bx[] = [];
    for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) mul.push([s * CX, FLOOR, ZB + (i * L) / 8, 0.16, h, 0.16]);
    for (let i = 1; i < 6; i++) for (const z of [ZB, ZF]) mul.push([-CX + (i * CX * 2) / 6, FLOOR, z, 0.14, h, 0.14]);
    for (const s of [-1, 1]) mul.push([s * CX, FLOOR + 1.05, zc, 0.12, 0.08, L], [s * CX, FLOOR + h, zc, 0.2, 0.22, L]);
    for (const z of [ZB, ZF]) mul.push([0, FLOOR + 2.6, z, CX * 2, 0.1, 0.12]);
    boxes(b, mul, P.steel);

    // ---- the roof: a wave across the line, thin at the edge
    const wave = (x: number) => FLOOR + 4.65 + 0.75 * Math.sin((x / 11) * Math.PI * 1.0 + 0.5);
    const top: number[] = [], under: number[] = [], edge: number[] = [], sky: number[] = [];
    // cut open for study, the roof stops short of the front half, over the ticket gates
    const z0 = ZB - 0.15, z1 = b.cutaway ? -5.0 : ZF + 1.6, n = 16, X = CX + 1.5;
    for (let i = 0; i < n; i++) {
      const a = -X + (i * 2 * X) / n, c = -X + ((i + 1) * 2 * X) / n;
      const ya = wave(a), yc = wave(c);
      quad(top, [a, ya, z1], [c, yc, z1], [c, yc, z0], [a, ya, z0]);
      quad(under, [a, ya - 0.3, z1], [c, yc - 0.3, z1], [c, yc - 0.3, z0], [a, ya - 0.3, z0]);
      for (const z of [z0, z1]) quad(edge, [a, ya - 0.3, z], [c, yc - 0.3, z], [c, yc, z], [a, ya, z]);
      if (i === 7 || i === 8) quad(sky, [a, ya + 0.04, z1 - 2], [c, yc + 0.04, z1 - 2], [c, yc + 0.04, z0 + 1.6], [a, ya + 0.04, z0 + 1.6]);
    }
    for (const x of [-X, X]) quad(edge, [x, wave(x) - 0.3, z0], [x, wave(x) - 0.3, z1], [x, wave(x), z1], [x, wave(x), z0]);
    soup(b, top, roofC);
    soup(b, under, tint(P.hinokiAged, 0.1));
    soup(b, edge, white);
    soup(b, sky, P.glassDark, { mat: 'glass' });
    // between the head of the glass and the roof, a white band that follows the wave
    const band: number[] = [];
    for (let i = 0; i < 12; i++) {
      const a = -CX + i * 1.5, c = a + 1.5;
      for (const z of [ZB, ZF]) quad(band, [a, FLOOR + h - 0.05, z], [c, FLOOR + h - 0.05, z], [c, wave(c) - 0.28, z], [a, wave(a) - 0.28, z]);
    }
    for (const x of [-CX, CX]) quad(band, [x, FLOOR + h - 0.05, ZB], [x, FLOOR + h - 0.05, ZF], [x, wave(x) - 0.28, ZF], [x, wave(x) - 0.28, ZB]);
    soup(b, band, white);

    // ---- inside: the gates across the middle, the ticket machines, the passage along the west side
    const gates: Bx[] = [];
    for (let i = 0; i < 6; i++) gates.push([-2.2 + i * 1.0, FLOOR, 1.2, 0.26, 1.0, 1.7]);
    boxes(b, gates, P.cladGrey);
    b.box(0.1, 1.2, L - 3, P.glass, { at: [-4.6, FLOOR, zc - 1.4], mat: 'glass' });
    b.box(5.0, 2.5, 0.5, white, { at: [6.3, FLOOR, 3.6] });
    wallRects(b, [-1.6, -0.5, 0.6, 1.7].map((u): R => [u, FLOOR + 0.9, 0.7, 1.0]), P.shinkansenBlue, [6.3, 0, 3.85], '+z', 0.03);
    b.box(4.2, 2.6, 3.4, white, { at: [6.2, FLOOR, -5.6] });
    wallRects(b, [[0, FLOOR + 0.9, 3.2, 1.2]], P.windowLit, [4.1, 0, -5.6], '-x', 0.03);
    people(b, [[-6.8, FLOOR, 2.4], [-7.4, FLOOR, -6.0], [-6.2, FLOOR, -9.0], [0.4, FLOOR, 3.4], [1.6, FLOOR, -2.4], [3.2, FLOOR, 3.0]], [P.cladBlue, P.black, P.cladRed, P.cladGrey, P.norenIndigo, P.cream]);

    // ---- down to the platforms, inside the gates: a roofed flight each, going east
    flight(b, CX, 18.2, LINE.near.back - 0.95, 1.6, PLAT, { n: 24, roof: true, wall: roofC });
    flight(b, CX, 18.2, LINE.far.back + 0.95, 1.6, PLAT, { n: 24, roof: true, wall: roofC });
    // platform canopies west of the bridge
    for (const [z, d] of [[-1.35, 2.7], [-11.25, 2.7]] as const) {
      boxes(b, [[-15.2, 4.3, z, 12.0, 0.14, d]], roofC, { under: true });
      boxes(b, [-20, -15.2, -10.6].flatMap((x) => [[x, PLAT, z, 0.18, 3.0, 0.18], [x, 4.05, z, 0.12, 0.26, d - 0.3]] as Bx[]), P.steel);
      boxes(b, [[-13.0, PLAT, z, 2.2, 0.42, 0.5]], P.cladBlue);
    }

    // ---- the west side: stairs and escalator to the square, a lift, the shop under the concourse
    flight(b, CX, 20.6, 3.0, 2.3, 0.14, { n: 34, roof: false, wall: roofC });
    flight(b, CX, 20.6, 4.75, 1.0, 0.14, { n: 34, escalator: true, wall: roofC });
    b.beam([CX, FLOOR + 3.0, 3.7], [21.2, 3.3, 3.7], 4.4, 0.14, roofC);
    boxes(b, [12.6, 16.6, 20.4].flatMap((x) => {
      const yy = FLOOR + 3.0 - ((x - CX) / 12.2) * (FLOOR - 0.3);
      return [[x, 0, 1.75, 0.14, yy, 0.14], [x, 0, 5.5, 0.14, yy, 0.14]] as Bx[];
    }), P.steel);
    lift(b, -10.2, 4.1, 0.14, '+z');

    const sz = 5.9, sw = 13.4, sxc = 1.4;
    b.box(sw, 3.4, sz - 0.6, white, { at: [sxc, 0.14, (sz + 0.6) / 2] });
    b.box(sw - 0.5, 2.5, 0.1, P.glassDark, { at: [sxc, 0.24, sz] });
    wallRects(b, [[-5.2, 0.3, 1.5, 2.3], [-3.4, 0.3, 1.5, 2.3], [-1.6, 0.3, 1.5, 2.3], [2.2, 0.3, 1.5, 2.3], [4.0, 0.3, 1.5, 2.3], [5.6, 0.3, 1.2, 2.3]], P.windowLit, [sxc, 0, sz], '+z', 0.08);
    boxes(b, [-6.2, -4.3, -2.5, -0.7, 1.3, 3.1, 4.9, 6.3].map((u) => [sxc + u, 0.14, sz + 0.08, 0.1, 2.6, 0.12] as Bx), P.aluminium);
    boxes(b, [[sxc, 2.85, sz + 0.12, sw, 0.62, 0.24]], P.white);
    boxes(b, [[sxc, 2.85, sz + 0.14, sw + 0.02, 0.18, 0.24]], P.cladGreen);
    boxes(b, [[sxc, 3.08, sz + 0.14, sw + 0.02, 0.1, 0.24]], P.doorRed);
    b.box(sw + 0.3, 0.14, 1.5, roofC, { at: [sxc, 3.5, sz + 0.55] });
    for (const x of [-6.2, -7.3]) vendingMachine(b, x < -7 ? P.cladRed : P.cladBlue, [x, 0.14, 4.6], 0);
    b.collider(sw, sz - 0.6, { at: [sxc, 0, (sz + 0.6) / 2] });

    // ---- the east side: a stair and a lift down behind the far platform
    flight(b, -CX, -19.6, -13.85, 1.7, 0.08, { n: 34, roof: true, wall: roofC });
    lift(b, 10.2, -13.85, 0.08, '+x');

    // ---- the square: guide tiles, a bus shelter, cars, bicycles, lamps, a planted bed
    boxes(b, [[-3.0, 0.14, 10.1, 24, 0.03, 0.32], [-10.2, 0.14, 7.6, 0.32, 0.03, 5.0], [8.8, 0.14, 8.4, 0.32, 0.03, 3.6]], yellow);
    b.box(7.4, 0.1, 1.8, P.glass, { at: [-11.4, 2.7, 9.6], mat: 'glass' });
    boxes(b, [[-14.8, 0.14, 8.9, 0.12, 2.6, 0.12], [-8.0, 0.14, 8.9, 0.12, 2.6, 0.12], [-11.4, 2.62, 8.9, 7.4, 0.12, 0.12], [-11.4, 0.55, 8.95, 3.0, 0.08, 0.4], [-15.4, 0.14, 10.3, 0.1, 2.3, 0.1]], P.steel);
    b.panel(0.6, 0.6, P.shinkansenBlue, { at: [-15.4, 2.0, 10.36], facing: '+z', shape: 'circle', depth: 0.05 });
    bus(b, [-10.6, 0.05, 12.6], 0, 'modern', P.white, P.cladGreen);
    car(b, 'modern', P.black, [4.2, 0.05, 12.4], Math.PI / 2);
    car(b, 'modern', P.white, [9.6, 0.05, 12.4], Math.PI / 2);
    b.box(6.0, 0.45, 1.3, P.concrete, { at: [15.4, 0.14, 9.0] });
    b.lasting(() => { b.box(5.7, 0.35, 1.0, P.hedge, { at: [15.4, 0.55, 9.0] }); });
    bicycles(b, 12.6, 9, 1.0 - 0.1, 0.14);
    for (const x of [-18.6, 12.0]) lamp(b, 'modern', [x, 0.1, 10.8], 0);
    people(b, [[-9.4, 0.14, 9.7], [-12.8, 0.14, 9.6], [2.4, 0.14, 8.8], [-15.0, PLAT, -2.0], [-12.4, PLAT, -11.0], [20.6, 0.14, 7.2]], [P.cladRed, P.black, P.cream, P.cladBlue, P.norenIndigo, P.cladGrey]);

    // ---- wires on slim steel gantries, passing under the bridge; a train at the far platform
    overhead(b, [-19.8], { z0: -13.0, z1: -2.65, x0: -HX, x1: -CX - 0.3, h: 7.2 });
    overhead(b, [20.2], { z0: -13.0, z1: -2.65, x0: CX + 0.3, x1: HX, h: 7.2 });
    boxes(b, LINE.tracks.map((z) => [0, 5.58, z, CX * 2 + 0.6, 0.035, 0.035] as Bx), P.black);
    emu(b, -19.8, LINE.tracks[1], 2);

    // ---- the boards, renewed in 2018 with numbers in the colour of the line, and the screens; built last
    const s18 = b.since(2018);
    for (const [x, z] of [[-17.6, -1.3], [-17.6, -11.3]] as const) platformSign(b, x, PLAT, z, { w: 2.2, board: P.white, band: s18 ? P.shinkansenBlue : P.cedar, post: P.steel });
    if (s18) {
      boxes(b, [[-18.45, PLAT + 1.55, -1.3, 0.34, 0.42, 0.16], [-18.45, PLAT + 1.55, -11.3, 0.34, 0.42, 0.16]], P.shinkansenBlue);
      for (const [x, y, z] of [[0.3, FLOOR + 2.55, 2.3]] as const) {
        b.box(4.8, 0.75, 0.2, P.black, { at: [x, y, z] });
        wallRects(b, [[-1.2, y + 0.42, 2.0, 0.16], [1.2, y + 0.42, 1.6, 0.16], [-1.2, y + 0.14, 2.0, 0.16], [1.2, y + 0.14, 1.6, 0.16]], P.windowLit, [x, 0, z + 0.1], '+z', 0.02);
      }
      sign(b, 4.4, 0.8, [-5.2, FLOOR + 2.75, ZF + 0.12], '+z', { board: P.white, ink: P.shinkansenBlue, band: P.shinkansenBlue, n: 4, glow: true });
      b.box(1.2, 1.9, 0.18, P.black, { at: [6.8, 0.14, 8.6] });
      b.panel(1.0, 1.5, P.windowLit, { at: [6.8, 0.4, 8.7], facing: '+z', depth: 0.02 });
    } else sign(b, 4.4, 0.8, [-5.2, FLOOR + 2.75, ZF + 0.12], '+z', { board: P.shinkansenBlue, ink: P.white, n: 4 });
  },
};
