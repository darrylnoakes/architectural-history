import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { flagpole, letters, raise, type Pt } from './shared';

// Plan: home plate near the street corner (+X, +Z), the field fanning out toward the far corner.
// The foul lines run along -X and -Z from home; the grandstand hugs the two street sides behind them.
const L = 28.0; // half size of the lot (56 × 56)
const HOME: Pt = [10, 10];
const BASE_D = 20.0; // the diamond, reduced from 27.4 m (90 ft) to fit the model
const FENCE = -27.4; // the outfield fences on the far sides
const FRONT = 16.0; // the grandstand's front rail, 6 m behind each foul line
const STAND_END = -12.0; // where the roofed grandstand stops and the bleachers begin
const DEPTH = 10.0; // depth of the grandstand
const ROOF_Y = 8.8;

/**
 * The grandstand's plan as an offset of its front line: a run along the third-base side, a chamfer
 * behind home plate and a run along the first-base side. `u` is the distance back from the rail.
 */
function standLine(u: number): Pt[] {
  return [
    [STAND_END, FRONT + u],
    [13 + u * 0.4142, FRONT + u],
    [FRONT + u, 13 + u * 0.4142],
    [FRONT + u, STAND_END],
  ];
}

/** The band of the grandstand plan between two offsets. */
function standBand(u0: number, u1: number): Pt[] {
  return [...standLine(u0), ...standLine(u1).reverse()];
}

export const ballpark: BuildingDef = {
  id: 'ballpark',
  name: 'Minor-league ballpark',
  style: 'Timber grandstand',
  date: 'c. 1909',
  summary:
    'By 1900 baseball was the national game, and towns the size of this one had professional teams in the minor leagues, playing on summer afternoons and on holidays for crowds of mill hands and clerks. ' +
    'The ballpark fills a city block near the trolley line: a timber grandstand with a roof on posts wraps round home plate, cheaper open bleachers run on down the foul lines, and a board fence painted with advertisements closes the outfield and keeps out those who have not paid. ' +
    'Wooden stands burned easily, and from 1909 the big-league clubs began to rebuild in steel and concrete; small towns kept theirs in timber for decades. The field here is drawn smaller than a real one, which needs a block half as large again.',
  materials: ['painted timber', 'tar-paper roof', 'board fence', 'turf and clay'],
  lookFor: [
    {
      label: 'Covered grandstand',
      note: 'Rows of wooden benches rise behind home plate under a roof on posts: the best seats, in the shade, at the highest price.',
      at: [14.5, ROOF_Y + 0.4, 14.5],
    },
    {
      label: 'Bleachers',
      note: 'Open tiers of boards down the foul lines, cheap seats in the sun. The name is said to come from the bleaching sun.',
      at: [-19, 3.4, FRONT + 3],
    },
    {
      label: 'Infield diamond',
      note: 'Four bases, here drawn closer together than the real ninety feet, with a pitcher’s mound in the middle and a skin of clay round the grass.',
      at: [0.5, 0.6, 0.5],
    },
    {
      label: 'Advertising fence',
      note: 'The outfield fence is let to local stores, breweries and tobacco brands, whose painted boards help pay the players.',
      at: [FENCE + 0.3, 2.4, -8],
    },
    {
      label: 'Scoreboard',
      note: 'Worked by hand: a boy hangs numbered boards for the runs in each of the nine innings.',
      at: [-23.5, 5.8, -23.5],
    },
  ],
  build(b) {
    const paint = b.pick([tint(P.shutterGreen, 0.06), tint(P.barnRed, 0.04), tint(P.clapboardGrey, -0.08)]);
    const trim = tint(P.white, -0.04);
    const wood = tint(P.oakSilver, b.range(-0.06, 0));
    const bench = tint(P.pine, -0.1);
    const roof = tint(P.asphalt, 0.06);
    const clay = mix(P.earth, P.sand, 0.35);
    const grass = tint(P.grass, 0.02);
    const chalk = P.white;

    // ------------------------------------------------ the field: turf, the clay skin of the infield, the diamond
    b.box(L * 2, 0.03, L * 2, grass, { jitter: false });
    // the skinned infield: an arc round the mound from one foul line to the other
    const mound: Pt = [HOME[0] - BASE_D * 0.475, HOME[1] - BASE_D * 0.475];
    const R = 21;
    const arc: Pt[] = [HOME];
    const zA = mound[1] - Math.sqrt(R * R - (HOME[0] - mound[0]) ** 2); // where the arc meets the first-base line
    const xA = mound[0] - Math.sqrt(R * R - (HOME[1] - mound[1]) ** 2); // and the third-base line
    const a0 = Math.atan2(HOME[0] - mound[0], zA - mound[1]);
    const a1 = Math.atan2(xA - mound[0], HOME[1] - mound[1]) + Math.PI * 2;
    for (let i = 0; i <= 12; i++) {
      const a = a0 + ((a1 - a0) * i) / 12;
      arc.push([mound[0] + R * Math.sin(a), mound[1] + R * Math.cos(a)]);
    }
    raise(b, arc, 0.03, 0.02, clay);
    const g0 = HOME[0] - BASE_D + 2.4;
    const g1 = HOME[0] - 2.4;
    raise(b, [[g1, g1], [g1, g0], [g0, g0], [g0, g1]], 0.05, 0.02, tint(grass, 0.03));
    b.cyl(3.4, 0.02, clay, { at: [HOME[0], 0.05, HOME[1]], segs: 12 }); // round home plate
    b.cyl(2.6, 0.3, clay, { at: [mound[0], 0.05, mound[1]], segs: 10, rTop: 1.4 }); // the pitcher's mound
    b.box(0.6, 0.06, 0.15, chalk, { at: [mound[0], 0.35, mound[1]], rotY: Math.PI / 4 });
    // bases and home plate
    for (const [x, z] of [[HOME[0], HOME[1] - BASE_D], [HOME[0] - BASE_D, HOME[1] - BASE_D], [HOME[0] - BASE_D, HOME[1]]] as Pt[]) {
      b.box(0.45, 0.12, 0.45, chalk, { at: [x, 0.05, z], rotY: Math.PI / 4 });
    }
    b.cyl(0.32, 0.06, chalk, { at: [HOME[0], 0.07, HOME[1]], segs: 5, rotY: Math.PI / 4 });
    // chalked foul lines out to the fence, and the batter's boxes
    b.box(HOME[0] - FENCE, 0.02, 0.12, chalk, { at: [(HOME[0] + FENCE) / 2, 0.07, HOME[1]], jitter: false });
    b.box(0.12, 0.02, HOME[1] - FENCE, chalk, { at: [HOME[0], 0.07, (HOME[1] + FENCE) / 2], jitter: false });
    for (const s of [1, -1]) {
      b.group({ at: [HOME[0] + s * 0.9, 0.07, HOME[1] - s * 0.9], rotY: Math.PI / 4 }, () => {
        for (const [w, d, x, z] of [[0.08, 1.8, -0.6, 0], [0.08, 1.8, 0.6, 0], [1.2, 0.08, 0, 0.9], [1.2, 0.08, 0, -0.9]]) b.box(w, 0.02, d, chalk, { at: [x, 0, z], jitter: false });
      });
    }
    // the backstop: a screen of netting on posts behind home
    b.group({ at: [HOME[0] + 4.6, 0, HOME[1] + 4.6], rotY: Math.PI / 4 }, () => {
      b.box(7.0, 3.6, 0.04, tint(P.iron, 0.3), { at: [0, 0.6, 0], mat: 'glass' });
      for (const x of [-3.5, 0, 3.5]) b.box(0.14, 4.4, 0.14, wood, { at: [x, 0, 0] });
      b.box(7.0, 0.6, 0.12, paint, { at: [0, 0, 0] });
    });
    // players' benches on each side, with a little roof
    for (const [x, z, r] of [[1.0, FRONT - 1.4, 0], [FRONT - 1.4, 1.0, Math.PI / 2]] as [number, number, number][]) {
      b.group({ at: [x, 0, z], rotY: r }, () => {
        b.box(7.0, 0.45, 0.6, bench, { at: [0, 0, 0] });
        b.box(7.4, 2.3, 0.15, paint, { at: [0, 0, 0.55] });
        b.sym((s) => b.box(0.15, 2.3, 1.4, paint, { at: [s * 3.62, 0, -0.1] }));
        b.shed(7.6, 1.6, 0.3, roof, { at: [0, 2.3, -0.1], high: '+z' });
      });
    }

    // ------------------------------------------------ the grandstand: benches, posts, roof, the board back wall
    raise(b, standBand(0, 0.25), 0, 1.3, paint); // the front rail wall
    raise(b, standBand(0.25, 0.9), 0, 0.8, tint(wood, -0.05)); // the walk in front of the first row
    const rows = 11;
    for (let i = 0; i < rows; i++) {
      const u0 = 0.9 + i * 0.8;
      raise(b, standBand(u0, u0 + 0.8), 0, 1.25 + i * 0.45, i % 2 ? bench : tint(bench, -0.06));
    }
    raise(b, standBand(DEPTH - 0.3, DEPTH), 0, ROOF_Y - 0.3, paint); // the back wall
    raise(b, standBand(0.3, DEPTH + 0.4), ROOF_Y - 0.3, 0.3, roof); // the roof
    raise(b, standBand(0.15, 0.4), ROOF_Y - 0.9, 0.9, trim); // the fascia over the front
    // posts along the front, carrying the roof
    const posts: Pt[] = [];
    const fl = standLine(0.6);
    for (let k = 0; k < fl.length - 1; k++) {
      const [x0, z0] = fl[k];
      const [x1, z1] = fl[k + 1];
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 4.5));
      for (let i = k === 0 ? 0 : 1; i <= n; i++) posts.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n]);
    }
    for (const [x, z] of posts) {
      b.box(0.22, ROOF_Y - 0.9, 0.22, trim, { at: [x, 0.8, z] });
    }
    // end walls closing the stand
    b.box(0.3, ROOF_Y, DEPTH + 0.4, paint, { at: [STAND_END - 0.15, 0, FRONT + DEPTH / 2 + 0.2] });
    b.box(DEPTH + 0.4, ROOF_Y, 0.3, paint, { at: [FRONT + DEPTH / 2 + 0.2, 0, STAND_END - 0.15] });
    // the outside of the back wall: battens, and a band of trim under the eaves
    const bl = standLine(DEPTH);
    for (let k = 0; k < bl.length - 1; k++) {
      const [x0, z0] = bl[k];
      const [x1, z1] = bl[k + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ang = Math.atan2(-(z1 - z0), x1 - x0); // along the wall
      const n = Math.round(len / 1.2);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        b.box(0.1, ROOF_Y - 1.0, 0.08, tint(paint, -0.06), { at: [x0 + (x1 - x0) * t, 0.2, z0 + (z1 - z0) * t], rotY: ang, jitter: false });
      }
    }
    raise(b, standBand(DEPTH, DEPTH + 0.1), ROOF_Y - 1.3, 0.5, trim);
    // exit doors and a row of high vents along the two street walls
    for (const x of [-6, 4]) {
      b.panel(2.4, 2.8, tint(P.oakDark, 0.05), { at: [x, 0, FRONT + DEPTH], facing: '+z' });
      b.panel(2.4, 2.8, tint(P.oakDark, 0.05), { at: [FRONT + DEPTH, 0, x], facing: '+x' });
    }
    for (let x = -10; x <= 12; x += 3.2) {
      b.panel(1.2, 0.7, P.windowDark, { at: [x, 5.6, FRONT + DEPTH], facing: '+z' });
      b.panel(1.2, 0.7, P.windowDark, { at: [FRONT + DEPTH, 5.6, x], facing: '+x' });
    }

    // ------------------------------------------------ the main gate behind home plate, on the street corner
    const gc = (FRONT + DEPTH + 13 + DEPTH * 0.4142) / 2;
    b.group({ at: [gc, 0, gc], rotY: Math.PI / 4 }, () => {
      b.box(9.0, 6.4, 2.2, paint, { at: [0, 0, 1.1] });
      b.gable(9.4, 2.6, 2.0, roof, { at: [0, 6.4, 1.1], overhang: 0.2, wall: paint });
      b.box(9.6, 1.2, 0.2, trim, { at: [0, 4.6, 2.25] });
      letters(b, 'BASE BALL', 0.8, P.doorRed, { at: [0, 4.8, 2.35], depth: 0.08 });
      b.sym((s) => b.panel(2.2, 3.4, tint(P.oakDark, 0.05), { at: [s * 2.0, 0, 2.2], facing: 0 }));
      b.sym((s) => b.window(0.9, 0.8, { at: [s * 3.8, 1.3, 2.2], facing: 0, frame: trim, bars: [1, 1] })); // ticket windows
      flagpole(b, [0, 7.6, 1.1], 3.5);
    });

    // ------------------------------------------------ open bleachers down both foul lines
    const bleach = tint(wood, 0.06);
    for (let i = 0; i < 8; i++) {
      const u0 = i * 0.75;
      raise(b, [[-26.6, FRONT + u0], [STAND_END - 0.4, FRONT + u0], [STAND_END - 0.4, FRONT + u0 + 0.75], [-26.6, FRONT + u0 + 0.75]], 0, 0.45 + i * 0.45, i % 2 ? bleach : tint(bleach, -0.05));
      raise(b, [[FRONT + u0, -26.6], [FRONT + u0 + 0.75, -26.6], [FRONT + u0 + 0.75, STAND_END - 0.4], [FRONT + u0, STAND_END - 0.4]], 0, 0.45 + i * 0.45, i % 2 ? bleach : tint(bleach, -0.05));
    }
    b.box(26.6 + STAND_END - 0.4 + 0.1, 4.2, 0.2, wood, { at: [(-26.6 + STAND_END - 0.4) / 2, 0, FRONT + 6.1] });
    b.box(0.2, 4.2, 26.6 + STAND_END - 0.4 + 0.1, wood, { at: [FRONT + 6.1, 0, (-26.6 + STAND_END - 0.4) / 2] });

    // ------------------------------------------------ the outfield fence, painted with advertisements
    const ads = [P.cream, P.doorRed, P.doorBlue, P.cladYellow, P.white, P.shutterGreen, P.cladRed, P.clapboardBuff];
    const fenceH = 3.6;
    b.box(0.25, fenceH, FRONT - FENCE + 0.2, wood, { at: [FENCE - 0.12, 0, (FENCE + FRONT) / 2] });
    b.box(FRONT - FENCE + 0.2, fenceH, 0.25, wood, { at: [(FENCE + FRONT) / 2, 0, FENCE - 0.12] });
    let k = 0;
    for (let z = FENCE + 1.4; z < FRONT - 2; z += 5.4) {
      const c = ads[k++ % ads.length];
      b.panel(4.8, 2.4, c, { at: [FENCE, 0.7, z + 2.4], facing: '+x', depth: 0.05 });
      b.panel(3.2, 0.4, c === P.cream || c === P.white || c === P.clapboardBuff ? P.doorRed : P.white, { at: [FENCE, 1.9, z + 2.4], facing: '+x', depth: 0.08 });
      b.panel(2.2, 0.25, tint(c, -0.3), { at: [FENCE, 1.2, z + 2.4], facing: '+x', depth: 0.08 });
    }
    for (let x = FENCE + 1.4; x < FRONT - 2; x += 5.4) {
      const c = ads[k++ % ads.length];
      b.panel(4.8, 2.4, c, { at: [x + 2.4, 0.7, FENCE], facing: '+z', depth: 0.05 });
      b.panel(3.2, 0.4, c === P.cream || c === P.white || c === P.clapboardBuff ? P.doorBlue : P.white, { at: [x + 2.4, 1.9, FENCE], facing: '+z', depth: 0.08 });
      b.panel(2.2, 0.25, tint(c, -0.3), { at: [x + 2.4, 1.2, FENCE], facing: '+z', depth: 0.08 });
    }

    // ------------------------------------------------ the scoreboard in centre field, and the flag
    b.group({ at: [-23.8, 0, -23.8], rotY: Math.PI / 4 }, () => {
      b.sym((s) => b.box(0.3, 4.2, 0.3, wood, { at: [s * 3.0, 0, 0] }));
      b.box(7.6, 3.4, 0.4, tint(P.shutterGreen, -0.05), { at: [0, 4.0, 0] });
      b.box(7.8, 0.3, 0.6, trim, { at: [0, 7.4, 0] });
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 2; j++) b.panel(0.5, 0.6, i < 6 - j * 2 ? P.white : tint(P.shutterGreen, -0.15), { at: [-3.1 + i * 0.62, 4.6 + j * 1.1, 0.2], facing: 0, depth: 0.04 });
      }
      b.panel(6.4, 0.4, P.white, { at: [0, 6.7, 0.2], facing: 0, depth: 0.04 });
    });
    flagpole(b, [-25.8, 0, -18.5], 15);

    // ------------------------------------------------ walk collisions: only the stands, the gate, the fences and the scoreboard; the field is open
    b.collider(13 - STAND_END, DEPTH, { at: [(13 + STAND_END) / 2, 0, FRONT + DEPTH / 2] });
    b.collider(DEPTH, 13 - STAND_END, { at: [FRONT + DEPTH / 2, 0, (13 + STAND_END) / 2] });
    b.collider(9.5, 9.5, { at: [19.6, 0, 19.6], rotY: Math.PI / 4 });
    b.collider(-STAND_END - 26.6, 6.2, { at: [(-26.6 + STAND_END) / 2, 0, FRONT + 3.1] });
    b.collider(6.2, -STAND_END - 26.6, { at: [FRONT + 3.1, 0, (-26.6 + STAND_END) / 2] });
    // the fences, with a gate left in each near the far corner
    b.collider(0.3, FRONT - FENCE - 6, { at: [FENCE, 0, (FENCE + 6 + FRONT) / 2] });
    b.collider(0.3, 2.5, { at: [FENCE, 0, FENCE + 1.25] });
    b.collider(FRONT - FENCE - 6, 0.3, { at: [(FENCE + 6 + FRONT) / 2, 0, FENCE] });
    b.collider(2.5, 0.3, { at: [FENCE + 1.25, 0, FENCE] });
    b.collider(7.0, 0.6, { at: [-23.8, 0, -23.8], rotY: Math.PI / 4 });
  },
};
