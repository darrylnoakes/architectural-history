import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { SERIES_0, SERIES_300, boxes, clock, highSpeedTrain, people, platformSign, quad, sign, soup, wallRects, type Bx } from './shared';

/*
 * The Shinkansen station, 120 × 44 m, standing alone among rice fields. The viaduct runs along X
 * through the whole width, its centre line at z = CZ, the deck 7.0 m above the ground (rail tops 7.6). It enters
 * at x = -60 and leaves at x = +60, 11.2 m wide there with two tracks at CZ ± 2.1; between them it widens
 * to 25.6 m for two loop tracks (CZ ± 6.6) and two outer platforms. The town and its road are at +Z.
 */
const X = 60;
const CZ = -7.6;
const DECK = 7.0;
const RAIL = 7.6;
const PLAT = 8.75;
const WIDE = 12.8, NARROW = 5.6;
const LOOP = 6.6, THROUGH = 2.1;
const PX = 40; // the platforms run from -PX to PX
type R = [number, number, number, number];

/** Half the width of the deck at x, and how far the loop track is from the centre there. */
const half = (x: number) => { const a = Math.abs(x); return a <= 42 ? WIDE : WIDE - ((WIDE - NARROW) * (a - 42)) / (X - 42); };
const ease = (t: number) => t * t * (3 - 2 * t);
const loopAt = (x: number) => { const a = Math.abs(x); return a <= 38 ? LOOP : LOOP - (LOOP - THROUGH) * ease(Math.min(1, (a - 38) / 21)); };

/** One track along a path z(x) on the deck: a bed of ballast, sleepers, two rails. */
function rails(b: Builder, path: (x: number) => number, xs: readonly number[]): void {
  const bed: number[] = [], rail: number[] = [], tie: number[] = [];
  const y = DECK + 0.32;
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], c = xs[i + 1], za = path(a), zc = path(c);
    quad(bed, [a, y, za + 1.45], [c, y, zc + 1.45], [c, y, zc - 1.45], [a, y, za - 1.45]);
    for (const s of [-1, 1]) {
      quad(bed, [a, y, za + s * 1.45], [c, y, zc + s * 1.45], [c, DECK, zc + s * 1.75], [a, DECK, za + s * 1.75]);
      const r = s * 0.7175;
      quad(rail, [a, RAIL, za + r - 0.05], [a, RAIL, za + r + 0.05], [c, RAIL, zc + r + 0.05], [c, RAIL, zc + r - 0.05]);
      quad(rail, [a, y, za + r + s * 0.05], [c, y, zc + r + s * 0.05], [c, RAIL, zc + r + s * 0.05], [a, RAIL, za + r + s * 0.05]);
    }
  }
  for (let x = xs[0] + 0.7; x < xs[xs.length - 1]; x += 1.5) {
    const z = path(x);
    quad(tie, [x - 0.15, y + 0.1, z - 1.2], [x - 0.15, y + 0.1, z + 1.2], [x + 0.15, y + 0.1, z + 1.2], [x + 0.15, y + 0.1, z - 1.2]);
  }
  soup(b, bed, mix(P.gravel, P.concreteDark, 0.3));
  soup(b, tie, P.concrete);
  soup(b, rail, mix(P.steel, P.rust, 0.2));
}

export const shinkansenStation: BuildingDef = {
  id: 'shinkansen',
  name: 'Shinkansen station',
  style: 'Showa engineering',
  date: '1964',
  summary:
    'On 1 October 1964, nine days before the Tokyo Olympics opened, the first purpose-built high-speed railway in the world began running between Tokyo and Osaka at up to 210 km/h. It shares nothing with the old line, not even the width of its rails: it has its own standard-gauge tracks, no level crossings and gentle curves, so it keeps away from the town and passes it among the rice fields. ' +
    'The two tracks in the middle are for trains that do not stop; the slower ones wait at the outer platforms to be overtaken. ' +
    'The station itself is a plain glass-fronted hall at the foot of the line, with more car park than building.',
  materials: ['reinforced concrete', 'steel masts and copper wire', 'plate glass in aluminium frames', 'corrugated roofing', 'crushed stone ballast'],
  modelledOn:
    'Maibara station, the only stop of the Tokaido Shinkansen in Shiga, opened on 1 October 1964 with this arrangement of two outer platforms and passing tracks. At Maibara the line runs on a low embankment beside the old station; the concrete viaduct shown here is like those on other parts of the line. Only three cars of the train are shown: the first trains had twelve, and sixteen from about 1970',
  influences: ['shinkansen', 'railway'],
  lookFor: [
    { label: 'Series 0 train', note: 'The round nose, shaped with the help of aircraft engineers, hides a coupler behind its cap. Every car had motors, so no heavy locomotive pounded the track.', at: [-37.6, 9.6, CZ + LOOP] },
    { label: 'Passing tracks', note: 'Expresses run straight through the middle without slowing. Fences on the platforms and the width of the loops keep people away from the wind they make.', at: [30, 8.2, CZ] },
    { label: 'Viaduct', note: 'A frame of concrete columns and beams poured in place, the same bay repeated for kilometres. Roads and paddy water pass below, so nothing crosses the rails.', at: [-52, 5.6, CZ + 8.8] },
    { label: 'Overhead wires', note: 'Alternating current at 25,000 volts, far more than the 1,500 of the old line, feeds the trains through wires hung from steel frames.', at: [50, 14.9, CZ] },
    { label: 'Station hall', note: 'A wall of glass, a row of ticket windows and stairs to the platforms: cheap, quick to build and much the same at every small station.', at: [-6, 4.6, 12.2] },
  ],
  revisions: [
    { year: 1992, note: 'In March 1992 the first Nozomi trains, of the 300 series, began running at 270 km/h. One goes through on the middle track, longer in the nose and lower than the train of 1964. The Nozomi does not stop at a station of this size.' },
  ],
  build(b) {
    const con = P.concrete, dark = P.concreteDark, white = P.concreteWhite;
    const steel = mix(P.steel, P.concreteWhite, 0.25);
    const xs = [-60, -56, -52, -48, -45, -42, 42, 45, 48, 52, 56, 60];

    // ---- the ground: rice on every side in its banked fields, the forecourt, a gravel strip under the line
    const rice = P.paddyGreen;
    const fields: [number, number, number, number][] = [
      [-60, -33, 8.4, 21.8], [33, 60, 8.4, 21.8],
      [-60, -47, 0.6, 7.4], [47, 60, 0.6, 7.4],
    ];
    const bund: Bx[] = [], rows: Bx[] = [], bed: Bx[] = [];
    for (const [x0, x1, z0, z1] of fields) {
      const w = x1 - x0, d = z1 - z0, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
      bed.push([xc, 0, zc, w - 0.8, 0.1, d - 0.8]);
      bund.push([xc, 0, z0 + 0.25, w, 0.32, 0.5], [xc, 0, z1 - 0.25, w, 0.32, 0.5], [x0 + 0.25, 0, zc, 0.5, 0.32, d], [x1 - 0.25, 0, zc, 0.5, 0.32, d]);
      for (let z = z0 + 1.0; z < z1 - 0.7; z += 0.95) rows.push([xc, 0.1, z, w - 1.6, 0.38, 0.5]);
    }
    boxes(b, bed, mix(P.paddyWater, P.earth, 0.25));
    boxes(b, bund, mix(P.leaf, P.earth, 0.45));
    boxes(b, rows, rice);
    const ground: number[] = [];
    for (let i = 0; i + 1 < xs.length; i++) quad(ground, [xs[i], 0.03, CZ + half(xs[i])], [xs[i + 1], 0.03, CZ + half(xs[i + 1])], [xs[i + 1], 0.03, CZ - half(xs[i + 1])], [xs[i], 0.03, CZ - half(xs[i])]);
    soup(b, ground, mix(P.gravel, P.earth, 0.35));
    b.box(66, 0.06, 16.6, P.asphalt, { at: [0, 0, 13.7], jitter: false });
    b.box(66, 0.05, 2, P.concrete, { at: [0, 0, 5.8], jitter: false });

    // ---- the viaduct: frames of columns and beams under a deck that widens for the station
    const col: Bx[] = [];
    for (let i = 0; i <= 12; i++) {
      const x = -57 + i * 9.5, h = half(x);
      const n = h > 10 ? 4 : h > 7 ? 3 : 2;
      for (let k = 0; k < n; k++) col.push([x, 0, CZ + (n === 1 ? 0 : -1 + (2 * k) / (n - 1)) * (h - 1.6), 0.9, DECK - 1.2, 0.9]);
      col.push([x, DECK - 1.5, CZ, 0.85, 1.1, h * 2 - 2.0]);
    }
    for (const s of [-1, 1]) col.push([0, DECK - 1.2, CZ + s * 4.0, X * 2, 0.8, 0.6]);
    for (const s of [-1, 1]) col.push([0, DECK - 1.2, CZ + s * 11.2, 84, 0.8, 0.6]);
    boxes(b, col, con, { under: true });
    const slab: number[] = [], wall: number[] = [];
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], c = xs[i + 1], ha = half(a), hc = half(c);
      quad(slab, [a, DECK, CZ + ha], [c, DECK, CZ + hc], [c, DECK, CZ - hc], [a, DECK, CZ - ha]);
      quad(slab, [a, DECK - 0.4, CZ + ha], [a, DECK - 0.4, CZ - ha], [c, DECK - 0.4, CZ - hc], [c, DECK - 0.4, CZ + hc]);
      for (const s of [-1, 1]) {
        // the edge and its parapet, one sheet outside and one inside, capped
        const za = CZ + s * ha, zc = CZ + s * hc, ia = za - s * 0.2, ic = zc - s * 0.2, top = DECK + 1.15;
        quad(wall, [a, DECK - 0.45, za], [c, DECK - 0.45, zc], [c, top, zc], [a, top, za]);
        quad(wall, [a, DECK, ia], [c, DECK, ic], [c, top, ic], [a, top, ia]);
        quad(wall, [a, top, za], [c, top, zc], [c, top, ic], [a, top, ia]);
      }
    }
    for (const x of [-X, X]) for (const s of [-1, 1]) quad(wall, [x, DECK - 0.45, CZ], [x, DECK - 0.45, CZ + s * NARROW], [x, DECK, CZ + s * NARROW], [x, DECK, CZ]);
    soup(b, slab, dark);
    soup(b, wall, tint(con, 0.05));
    b.deck(84, WIDE * 2, DECK, { at: [0, 0, CZ] });

    const thru = [-60, 60], loop = [-59, -56, -53, -50, -47, -44, -41, -38, 38, 41, 44, 47, 50, 53, 56, 59];
    for (const s of [-1, 1]) {
      rails(b, () => CZ + s * THROUGH, thru);
      rails(b, (x) => CZ + s * loopAt(x), loop);
    }

    // ---- the outer platforms, their fences and their roofs over the middle of the train
    const p0 = 8.35, p1 = 12.5;
    for (const s of [-1, 1]) {
      const z = CZ + (s * (p0 + p1)) / 2, w = p1 - p0;
      b.box(PX * 2, PLAT - DECK, w, con, { at: [0, DECK, z], jitter: false });
      boxes(b, [[0, PLAT, z, PX * 2, 0.03, w]], mix(P.asphalt, P.concrete, 0.65));
      boxes(b, [[0, PLAT + 0.03, CZ + s * (p0 + 0.2), PX * 2, 0.02, 0.4], [0, PLAT + 0.03, CZ + s * (p0 + 1.1), PX * 2, 0.02, 0.14]], P.white);
      b.deck(PX * 2, w, PLAT + 0.03, { at: [0, 0, z] });
      // the back wall of the platform, glazed above, and the roof on single posts
      const back = CZ + s * (p1 - 0.05);
      b.box(PX * 2, 1.15, 0.12, white, { at: [0, PLAT, back], jitter: false });
      b.box(52, 1.5, 0.06, P.glass, { at: [0, PLAT + 1.15, back], mat: 'glass' });
      const rp: Bx[] = [];
      for (let i = 0; i <= 8; i++) {
        const x = -25.6 + i * 6.4;
        rp.push([x, PLAT, CZ + s * 11.6, 0.26, 3.3, 0.26], [x, PLAT + 3.15, CZ + s * 10.4, 0.16, 0.28, 4.4], [x, PLAT + 1.15, back, 0.1, 1.9, 0.14]);
      }
      rp.push([0, PLAT + 3.3, CZ + s * 11.6, 53, 0.2, 0.2]);
      boxes(b, rp, steel, { under: true });
      b.beam([0, PLAT + 3.5, CZ + s * 12.8], [0, PLAT + 3.85, CZ + s * 7.9], 54, 0.14, mix(P.cladGrey, P.concreteWhite, 0.5));
      for (const x of [-14, 14]) {
        // the head of the stair from the hall
        b.box(5.2, 1.1, 0.1, white, { at: [x, PLAT, CZ + s * 9.75] });
        b.box(0.1, 1.1, 1.7, white, { at: [x - 2.6, PLAT, CZ + s * 10.6] });
        b.box(5.0, 0.02, 1.5, P.black, { at: [x, PLAT + 0.05, CZ + s * 10.6], jitter: false });
      }
      for (const x of [-32, 32]) platformSign(b, x, PLAT, CZ + s * 11.4, { w: 3.0, board: P.white, band: P.shinkansenBlue, post: steel });
    }
    // fences between the loops and the through tracks do not exist here: only a low walkway
    b.box(X * 2, 0.35, 0.8, con, { at: [0, DECK, CZ], jitter: false });

    // ---- steel frames and wires
    const mast: Bx[] = [], wire: Bx[] = [], fw: number[] = [];
    const px = [-57.5, -46, -31, -16, 0, 16, 31, 46, 57.5].filter((x) => Math.abs(x) > 28 || x === 0);
    for (const x of px) {
      const h = half(x) - 0.45, top = 14.6;
      for (const s of [-1, 1]) mast.push([x, DECK, CZ + s * h, 0.32, top - DECK, 0.32]);
      mast.push([x, top - 0.12, CZ, 0.18, 0.14, h * 2 + 0.3], [x, top - 0.95, CZ, 0.18, 0.14, h * 2]);
      const n = Math.max(6, Math.round(h * 0.9));
      for (let i = 0; i < n; i++) {
        const za = CZ - h + (i * 2 * h) / n, zb = za + (2 * h) / n;
        const [ya, yb] = i % 2 ? [top - 0.9, top - 0.05] : [top - 0.05, top - 0.9];
        quad(fw, [x, ya - 0.05, za], [x, yb - 0.05, zb], [x, yb + 0.05, zb], [x, ya + 0.05, za]);
      }
      for (const z of [-loopAt(x), -THROUGH, THROUGH, loopAt(x)]) if (Math.abs(x) < 50 || Math.abs(z) <= THROUGH + 0.01) mast.push([x, 13.0, CZ + z, 0.1, 0.7, 0.1]);
    }
    for (const s of [-1, 1]) {
      wire.push([0, 12.72, CZ + s * THROUGH, X * 2, 0.04, 0.04], [0, 13.7, CZ + s * THROUGH, X * 2, 0.05, 0.05], [0, 12.72, CZ + s * LOOP, 78, 0.04, 0.04], [0, 13.6, CZ + s * LOOP, 78, 0.05, 0.05]);
      for (const e of [-1, 1]) for (const y of [12.72, 13.6]) b.beam([e * 39, y + 0.02, CZ + s * LOOP], [e * 59, y + 0.02, CZ + s * (THROUGH + 0.25)], 0.04, 0.04, P.black);
    }
    boxes(b, mast, steel, { under: true });
    soup(b, fw, steel);
    boxes(b, wire, P.black, { under: true });

    // ---- the hall at the foot of the line: glass between thin columns under a flat roof; the ticket windows inside
    const hx = 17, z0 = CZ + WIDE - 1.2, z1 = 11.4, hh = 5.6, hc = (z0 + z1) / 2, hd = z1 - z0;
    b.box(hx * 2, 0.16, hd + 1.8, P.concreteWhite, { at: [0, 0, hc + 0.9] });
    b.box(hx * 2, hh, 0.3, white, { at: [0, 0.16, z0] });
    b.box(9.5, hh, hd, white, { at: [hx - 4.75, 0.16, hc] });
    b.box(0.3, hh, hd, white, { at: [-hx + 0.15, 0.16, hc] });
    b.box(hx * 2 - 9.4, hh - 1.0, 0.08, P.glass, { at: [-4.75, 1.0, z1 - 0.15], mat: 'glass' });
    b.box(hx * 2 - 9.4, 0.85, 0.2, P.tileWhite, { at: [-4.75, 0.16, z1 - 0.15] });
    const m: Bx[] = [];
    for (let i = 0; i <= 10; i++) m.push([-hx + 0.1 + i * 2.43, 0.16, z1 - 0.1, i % 2 ? 0.1 : 0.3, hh, i % 2 ? 0.16 : 0.34]);
    m.push([-4.75, 3.2, z1 - 0.1, hx * 2 - 9.4, 0.1, 0.14]);
    boxes(b, m, P.aluminium);
    // doors, dark; tile on the solid end; strip window
    wallRects(b, [[-9.7, 0.2, 4.6, 2.7], [0.1, 0.2, 4.6, 2.7]], P.black, [0, 0, z1 - 0.02], '+z', 0.04);
    boxes(b, [-12.05, -7.35, -9.7, -2.25, 0.1, 2.45].map((x) => [x, 0.16, z1 + 0.05, 0.12, 2.8, 0.12] as Bx), P.aluminium);
    b.box(9.55, 0.9, 0.12, P.tileBrown, { at: [hx - 4.75, 0.16, z1 + 0.02], jitter: false });
    wallRects(b, [[-3.0, 2.0, 2.4, 1.3], [0, 2.0, 2.4, 1.3], [3.0, 2.0, 2.4, 1.3]], P.windowDark, [hx - 4.75, 0, z1], '+z', 0.05);
    b.box(hx * 2 + 1.6, 0.55, hd + 2.2, white, { at: [0, hh + 0.16, hc + 0.9], jitter: false });
    b.box(hx * 2 + 1.1, 0.06, hd + 1.7, P.concreteDark, { at: [0, hh + 0.7, hc + 0.9], jitter: false });
    b.box(12.5, 0.2, 2.6, white, { at: [-4.8, 3.05, z1 + 1.3] });
    boxes(b, [-10.6, 1.0].map((x) => [x, 0.05, z1 + 2.3, 0.16, 3.0, 0.16] as Bx), P.aluminium);
    sign(b, 8.0, 1.1, [9.8, hh + 0.78, z1 + 0.6], '+z', { board: P.white, ink: P.shinkansenBlue, n: 6 });
    clock(b, 1.1, [-14.8, 3.9, z1 + 0.05], '+z', P.aluminium);
    // behind the glass: ticket windows, benches and the stairs to the platforms
    b.box(8, 2.6, 0.6, P.hinokiAged, { at: [-5, 0.16, z0 + 1.0] });
    wallRects(b, [-3, -1, 1, 3].map((u): R => [u, 1.2, 1.4, 0.9]), P.windowLit, [-5, 0, z0 + 1.3], '+z', 0.03);
    boxes(b, Array.from({ length: 10 }, (_, i) => [-15.4 + i * 0.42, 0.16 + i * 0.3, z0 + 1.4, 0.42, 0.3, 2.2] as Bx), con);
    b.collider(hx * 2, hd, { at: [0, 0, hc] });
    // the back of the hall is under the viaduct: a passage goes through to the far platform
    b.box(8, 3.6, WIDE * 2 - 5.0, tint(white, -0.04), { at: [-14, 0, CZ - 0.6] });
    b.box(8, 3.6, WIDE * 2 - 5.0, tint(white, -0.04), { at: [14, 0, CZ - 0.6] });
    wallRects(b, [[-14, 0.1, 2.4, 2.4], [14, 0.1, 2.4, 2.4]].map(([u, y, w, h]): R => [-u, y, w, h]), P.doorGreen, [0, 0, CZ - 0.6 - (WIDE * 2 - 5) / 2], '-z', 0.05);

    // ---- the forecourt: a taxi rank, the car park, lamps, bicycles, flower bed, people
    const lines: Bx[] = [];
    for (let i = 0; i <= 11; i++) lines.push([-31.6 + i * 2.6 + (i > 5 ? 34.6 : 0), 0.06, 18.9, 0.12, 0.02, 4.8]);
    boxes(b, lines, P.white);
    const paint = [P.cream, P.cladBlue, P.white, P.doorRed, P.cladGrey, P.black, P.cladGreen];
    [-30.3, -27.7, -22.5, -19.9, 19.9, 25.1, 27.7].forEach((x, i) => car(b, 'sixties', paint[i], [x, 0.06, 18.9], i % 3 ? Math.PI : 0));
    car(b, 'sixties', P.doorRed, [-3.6, 0.06, 15.8], Math.PI / 2);
    car(b, 'sixties', P.cream, [1.6, 0.06, 15.8], Math.PI / 2);
    for (const x of [-24, -12, 12, 24]) lamp(b, 'modern', [x, 0.06, 14.9], Math.PI);
    b.box(12, 0.4, 1.6, con, { at: [0, 0.05, 20.2] });
    b.box(11.6, 0.35, 1.2, P.hedge, { at: [0, 0.4, 20.2] });
    people(b, [[-8.6, 0.16, 12.6], [-1.0, 0.06, 13.8], [3.0, 0.06, 13.9], [-18, PLAT, CZ + 9.2], [-21, PLAT, CZ + 9.0], [30, PLAT, CZ + 9.3], [20, PLAT, CZ - 9.3]], [P.black, P.cladGrey, P.cream, P.norenIndigo, P.cladRed, P.black, P.cladBlue]);

    // ---- the train of 1964 at the near platform; the train of 1992 passing on the far through track
    b.group({ at: [0, RAIL, CZ + LOOP] }, () => highSpeedTrain(b, -37.5, 3, SERIES_0, true));
    if (b.since(1992)) b.group({ at: [0, RAIL, CZ - THROUGH] }, () => highSpeedTrain(b, -56, 3, SERIES_300, true));
  },
};
