import { P, car, lamp, mix, pine, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HX, HZ, LINE, bicycles, boxes, brownCoach, bus, clock, electricEngine, expressEngine, mainLine, oval, overhead, people, platform, platformSign, sign, wallRects, type Bx } from './shared';

/*
 * The rebuilt main-line station: the tracks and platforms are where they were in 1889 (LINE in
 * shared.ts), the building stands at z = 0.3 to 8.5 and the station square is in front, to z = 15.
 */
const PLAT = 1.15;
const Z0 = 0.3;
type R = [number, number, number, number];

/** A flat platform canopy on a row of steel posts, x0 to x1, centred on z. */
function canopy(b: Builder, x0: number, x1: number, z: number, d: number, col: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, y = 4.15;
  boxes(b, [[xc, y, z, L, 0.12, d]], mix(P.concreteWhite, P.cladGrey, 0.35), { under: true });
  const p: Bx[] = [[xc, y - 0.24, z, L - 0.4, 0.24, 0.16], [xc, y - 0.06, z - d / 2, L, 0.24, 0.08], [xc, y - 0.06, z + d / 2, L, 0.24, 0.08]];
  const n = Math.round(L / 4.4);
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.5 + (i * (L - 1)) / n;
    p.push([x, PLAT, z, 0.18, y - PLAT - 0.2, 0.18], [x, y - 0.18, z, 0.1, 0.16, d - 0.2]);
  }
  boxes(b, p, col, { under: true });
}

/** The covered head of a stair going down to the underpass. */
function stairHead(b: Builder, x: number, z: number, open: '+x' | '-x'): void {
  const s = open === '+x' ? 1 : -1;
  const tile = P.concreteWhite;
  b.group({ at: [x, PLAT, z] }, () => {
    b.sym((e) => b.box(4.6, 1.05, 0.12, tile, { at: [0, 0, e * 0.85] }));
    b.box(0.12, 2.5, 1.8, tile, { at: [-s * 2.3, 0, 0] });
    b.box(4.4, 0.02, 1.6, P.black, { at: [0, 0.04, 0], jitter: false });
    // the first steps down
    boxes(b, [0, 1, 2].map((i) => [s * (2.1 - i * 0.32), 0.05, 0, 0.26, 0.05, 1.55] as Bx), P.concrete);
    b.box(4.7, 0.1, 1.95, tile, { at: [0, 2.5, 0] });
    b.sym((e) => b.box(0.1, 2.5, 0.1, tile, { at: [s * 2.25, 0, e * 0.85] }));
    sign(b, 1.5, 0.4, [s * 2.36, 2.0, 0], open, { board: P.shinkansenBlue, ink: P.white, n: 2 });
  });
}

export const concreteStation: BuildingDef = {
  id: 'concrete-station',
  name: 'Concrete station',
  style: 'Early Showa modern',
  date: '1931',
  summary:
    'After the great earthquake of 1923 the government railways rebuilt many of their stations in reinforced concrete, first around Tokyo and then in towns that had outgrown their timber sheds. This one is plain and modern: a tall ticket hall like a white box, lit by windows that run its full height, with lower wings for the offices and the waiting rooms. ' +
    'An underpass replaces the climb over the footbridge, and both platforms are long enough for the expresses from Tokyo. ' +
    'In front, a circle for buses and taxis was laid out with a pine in the middle, and for two generations this was where the town said its goodbyes.',
  materials: ['reinforced concrete', 'cream wall tile', 'steel window frames', 'enamelled iron signs', 'asphalt'],
  modelledOn: 'Generic: the concrete stations built by the Ministry of Railways around 1930. It is not a portrait of Hikone or Nagahama. The wires follow the electrification between Maibara and Kyoto in November 1956, which completed that of the whole main line from Tokyo to Kobe',
  influences: ['railway'],
  lookFor: [
    { label: 'Tall windows', note: 'Steel-framed windows run the full height of the hall and light it from both sides. The concrete frame carries the load, so little wall is needed between them.', at: [-4.2, 5.4, 8.9] },
    { label: 'Station clock', note: 'An electric clock over the entrance, set by a signal along the railway’s own wires.', at: [0, 7.0, 8.9] },
    { label: 'Canopy', note: 'A thin slab of concrete held out from the wall without posts, showing what the new material could do.', at: [5.6, 3.6, 11.0] },
    { label: 'Underpass', note: 'Stairs lead under the rails to the far platform, safer than the footbridge and dry in snow.', at: [6.4, 3.8, -11.3] },
    { label: 'Station square', note: 'Buses and taxis go round one way about a pine tree. A square like this was laid out in front of many a station between the wars.', at: [0, 2.6, 12.3] },
  ],
  revisions: [
    { year: 1950, note: 'With travel growing again after the war, a dining room was built on top of the east wing in 1950, with a wide window over the square, and a row of small shops selling newspapers, tea and box lunches moved in below it.' },
    { year: 1956, note: 'The last steam expresses went when the wires reached here in November 1956. Steel gantries now stand over the tracks, and an electric engine heads the train.' },
  ],
  build(b) {
    const tile = mix(P.cream, P.concreteWhite, 0.45);
    const stone = mix(P.granite, P.concreteDark, 0.3);
    const steel = mix(P.castIron, P.cladGreen, 0.2);
    const sash = mix(P.concreteWhite, P.white, 0.5);
    const paving = mix(P.concrete, P.gravel, 0.4);

    // ---- the line and its two platforms
    mainLine(b);
    const pf = { top: mix(P.asphalt, P.concrete, 0.6), face: P.concrete, coping: P.concreteWhite, line: P.white };
    platform(b, -HX, HX, LINE.near.edge, LINE.near.back, PLAT, { ...pf, edges: ['-z'] });
    platform(b, -HX, HX, LINE.far.back, LINE.far.edge, PLAT, { ...pf, edges: ['+z'] });
    b.box(HX * 2, 0.05, HZ, mix(P.asphalt, P.concrete, 0.25), { at: [0, 0, HZ / 2], jitter: false });
    b.box(35.4, 0.16, 11.0, paving, { at: [0, 0, 5.6], jitter: false });

    // ---- the hall: a tall cream box; granite at the foot, a plain cornice
    const H = 7.9, W = 14, D = 8.2, zf = Z0 + D, zc = Z0 + D / 2;
    b.box(W, H, D, tile, { at: [0, 0, zc] });
    b.box(W + 0.12, 0.7, D + 0.12, stone, { at: [0, 0, zc] });
    b.box(W + 0.34, 0.3, D + 0.34, tint(tile, 0.04), { at: [0, H, zc], jitter: false });
    b.box(W - 0.4, 0.14, D - 0.4, P.concreteDark, { at: [0, H + 0.2, zc], jitter: false });
    // the wings
    const wing = 10, wh = 4.3, wd = 6.4, wzf = Z0 + wd, wzc = Z0 + wd / 2;
    for (const s of [-1, 1]) {
      const xc = s * (W / 2 + wing / 2);
      b.box(wing, wh, wd, tile, { at: [xc, 0, wzc] });
      b.box(wing + 0.06, 0.7, wd + 0.12, stone, { at: [xc, 0, wzc] });
      b.box(wing + 0.2, 0.24, wd + 0.3, tint(tile, 0.04), { at: [xc, wh, wzc], jitter: false });
      if (s < 0) b.box(wing - 0.3, 0.1, wd - 0.3, P.concreteDark, { at: [xc, wh + 0.18, wzc], jitter: false });
    }

    // ---- windows as flat sheets: frame, panes, bars
    const wins = (list: R[], at: [number, number, number], f: '+z' | '-z' | '+x' | '-x', nx: number, ny: number, lit = P.windowDark) => {
      wallRects(b, list.map(([u, y, w, h]) => [u, y - 0.08, w + 0.16, h + 0.16]), sash, at, f, 0.03);
      wallRects(b, list, lit, at, f, 0.05);
      const bars: R[] = [];
      for (const [u, y, w, h] of list) {
        for (let i = 1; i < nx; i++) bars.push([u - w / 2 + (i * w) / nx, y, 0.06, h]);
        for (let i = 1; i < ny; i++) bars.push([u, y + (i * h) / ny - 0.03, w, 0.06]);
      }
      wallRects(b, bars, sash, at, f, 0.07);
    };
    const tall: R[] = [-5.6, -2.8, 0, 2.8, 5.6].map((u) => [u, 3.95, 1.5, 2.6]);
    wins(tall.filter(([u]) => u !== 0), [0, 0, zf], '+z', 2, 4);
    wins([[0, 3.95, 1.5, 1.9]], [0, 0, zf], '+z', 2, 3);
    wins([-5.0, -1.7, 1.7, 5.0].map((u): R => [u, 4.7, 1.8, 2.3]), [0, 0, Z0], '-z', 2, 3);
    // ribs of darker tile between the tall windows
    wallRects(b, [-4.2, -1.4, 1.4, 4.2].map((u): R => [u, 0.7, 0.42, 6.4]), tint(tile, -0.09), [0, 0, zf], '+z', 0.1);
    // the entrance: five glazed bays under the canopy, the middle three standing open
    wallRects(b, [-5.6, 5.6].map((u): R => [u, 0.9, 1.9, 2.3]), P.windowDark, [0, 0, zf], '+z', 0.04);
    wallRects(b, [-2.8, 0, 2.8].map((u): R => [u, 0.16, 2.1, 2.9]), P.black, [0, 0, zf], '+z', 0.04);
    wallRects(b, [-2.8, 0, 2.8].map((u): R => [u, 2.45, 2.1, 0.6]), P.windowLit, [0, 0, zf], '+z', 0.06);
    b.box(W + 0.6, 0.22, 2.7, P.concreteWhite, { at: [0, 3.3, zf + 1.35] });
    b.box(W + 0.7, 0.12, 2.75, tint(tile, -0.12), { at: [0, 3.24, zf + 1.35], jitter: false });
    // the name-board above the canopy and the clock
    sign(b, 5.6, 0.75, [0, 3.56, zf + 2.55], '+z', { board: P.shinkansenBlue, ink: P.white, n: 5 });
    clock(b, 1.25, [0, 6.3, zf + 0.06], '+z');
    b.cyl(0.05, 3.2, P.white, { at: [5.8, H, zf - 0.8], segs: 5 });

    // the wings: offices to the west, waiting rooms (later the shops) to the east
    wins([-15.1, -12.7, -10.3, -8.2].map((u): R => [u, 1.35, 1.5, 1.9]), [0, 0, wzf], '+z', 2, 2);
    wins([[-1.5, 1.35, 1.6, 1.9], [1.5, 1.35, 1.6, 1.9]], [-W / 2 - wing, 0, wzc], '-x', 2, 2);
    wins([[-15.1, 1.6, 1.5, 1.7], [-12.7, 1.6, 1.5, 1.7], [12.7, 1.6, 1.5, 1.7], [15.1, 1.6, 1.5, 1.7]].map(([u, y, w, h]): R => [-u, y, w, h]), [0, 0, Z0], '-z', 2, 2);
    wallRects(b, [[0, PLAT, 4.6, 2.5], [-9.4, PLAT, 1.3, 2.2], [9.4, PLAT, 1.3, 2.2]], P.black, [0, 0, Z0], '-z', 0.05);

    // ---- on the platforms
    canopy(b, -17.5, 17.5, -1.35, 2.9, steel);
    canopy(b, -15, 15, -11.2, 3.1, steel);
    stairHead(b, 6.4, -11.4, '+x');
    platformSign(b, -9.0, PLAT, -11.3, { board: P.white, band: P.shinkansenBlue, w: 2.4, post: steel });
    platformSign(b, -9.0, PLAT, -1.3, { board: P.white, band: P.shinkansenBlue, w: 2.4, post: steel });
    boxes(b, [[-13, PLAT, -0.5, 2.6, 0.42, 0.45], [12.5, PLAT, -0.5, 2.6, 0.42, 0.45], [-3.5, PLAT, -11.9, 2.6, 0.42, 0.45], [12, PLAT, -11.9, 2.6, 0.42, 0.45]], P.sugiBoard);
    people(b, [[-6, PLAT, -2.0], [-5.2, PLAT, -1.8], [1.2, PLAT, -2.1], [-6.5, PLAT, -10.6], [2.0, 0.16, 11.6], [-3.6, 0.16, 11.2], [9.6, 0.16, 8.2]], [P.black, P.norenBrown, P.cladGrey, P.norenIndigo, P.black, P.cladRed, P.cladBlue]);

    // ---- the square: an oval island with a pine, a kerb, lamps, bicycles
    oval(b, [0, 0, 13.0], 3.4, 1.7, 0.3, paving);
    oval(b, [0, 0.3, 13.0], 3.05, 1.35, 0.06, P.hedge);
    pine(b, 4.6, [0, 0.3, 13.0], { seed: 12, rotY: 0.4 });
    for (const x of [-9.6, 9.6]) lamp(b, 'gas', [x, 0.16, 10.6], 0);
    bicycles(b, -20.6, 5, 5.4, 0.05);
    b.box(3.6, 0.1, 2.2, P.tinRoof, { at: [-19.4, 2.2, 5.4] });
    boxes(b, [[-21.0, 0, 4.5, 0.1, 2.2, 0.1], [-17.8, 0, 4.5, 0.1, 2.2, 0.1], [-21.0, 0, 6.3, 0.1, 2.2, 0.1], [-17.8, 0, 6.3, 0.1, 2.2, 0.1]], steel);
    b.collider(W, D, { at: [0, 0, zc] });
    b.collider(34, wd, { at: [0, 0, wzc] });

    // ---- the revisions: 1950, the upper floor and the shops; 1956, the wires. What changes is built last.
    const s50 = b.since(1950), s56 = b.since(1956);
    if (s50) {
      const x = 12;
      b.box(wing - 0.4, 3.0, wd - 0.5, tint(tile, -0.03), { at: [x, wh + 0.2, wzc] });
      b.box(wing + 0.1, 0.2, wd + 0.5, tint(tile, 0.04), { at: [x, wh + 3.2, wzc], jitter: false });
      b.box(wing - 0.4, 0.1, wd, P.concreteDark, { at: [x, wh + 3.34, wzc], jitter: false });
      wins([[x, wh + 0.95, 8.4, 1.6]], [0, 0, wzf - 0.25], '+z', 7, 1);
      wins([[-0.4, wh + 0.95, 4.2, 1.6]], [x + wing / 2 - 0.2, 0, wzc], '+x', 4, 1);
      sign(b, 3.0, 0.5, [x + 2.4, wh + 3.45, wzf - 0.1], '+z', { board: P.doorRed, ink: P.white, n: 4 });
      boxes(b, [[x + 1.3, wh + 3.4, wzf - 0.2, 0.08, 0.3, 0.08], [x + 3.5, wh + 3.4, wzf - 0.2, 0.08, 0.3, 0.08]], steel);
      // three shop fronts, their awnings and stalls
      const aw = [P.doorRed, P.cladGreen, P.shinkansenBlue];
      [8.8, 12.0, 15.2].forEach((u, i) => {
        wallRects(b, [[u, 0.2, 2.7, 2.5]], P.black, [0, 0, wzf], '+z', 0.07);
        wallRects(b, [[u, 1.5, 2.5, 1.1]], P.windowLit, [0, 0, wzf], '+z', 0.09);
        b.loose(() => {
          b.beam([u, 2.95, wzf + 0.05], [u, 2.45, wzf + 1.15], 2.9, 0.06, aw[i]);
          boxes(b, [[u - 0.3, 0.16, wzf + 0.55, 1.7, 0.7, 0.7]], P.sugiBoard);
          boxes(b, [[u - 0.7, 0.86, wzf + 0.55, 0.5, 0.18, 0.5], [u + 0.1, 0.86, wzf + 0.55, 0.6, 0.12, 0.5]], [P.cream, P.doorRed, P.reed][i]);
        });
      });
    } else {
      wins([8.2, 10.3, 12.7, 15.1].map((u): R => [u, 1.35, 1.5, 1.9]), [0, 0, wzf], '+z', 2, 2);
      wins([[-1.5, 1.35, 1.6, 1.9], [1.5, 1.35, 1.6, 1.9]], [W / 2 + wing, 0, wzc], '+x', 2, 2);
      b.box(wing - 0.3, 0.1, wd - 0.3, P.concreteDark, { at: [12, wh + 0.18, wzc], jitter: false });
    }
    if (s50) {
      bus(b, [-8.8, 0.05, 12.9], 0, 'fifties', P.cream, P.shinkansenBlue);
      car(b, 'sixties', P.black, [7.2, 0.05, 13.0], Math.PI / 2);
      car(b, 'sixties', P.cream, [12.4, 0.05, 13.0], Math.PI / 2);
    } else {
      bus(b, [-8.2, 0.05, 12.9], 0, 'thirties', P.cream, P.cladGreen);
      car(b, 'thirties', P.black, [7.2, 0.05, 13.0], Math.PI / 2);
      car(b, 'thirties', P.black, [12.4, 0.05, 13.0], Math.PI / 2);
    }
    const tz = LINE.tracks[1];
    if (s56) {
      overhead(b, [-19.5, 0, 19.5], { z0: -13.1, z1: -3.05 + 0.4, h: 7.2, color: steel });
      electricEngine(b, -21.4, tz);
    } else expressEngine(b, -21.6, tz);
    brownCoach(b, 8.0, tz, 19.6);
  },
};
