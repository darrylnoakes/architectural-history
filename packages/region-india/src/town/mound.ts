import { P, banyan, cow, mix, neem, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { bicycle } from '../lineages/bazaar/shared';
import { person } from '../lineages/bridge/shared';
import { Bag } from '../lineages/gate/shared';
import { GATE, MOUND, ground, insideRampart, relief, type Rect, rect } from './plan';
import { offset } from './rampart';
import { Layers, bed, fence, frame, goat, type Bed } from './small';
import { freeOfBuiltIn, reserve } from './taken';

/*
 * The first town's mound after the first town: what such a mound is used for in the Doab, age by age.
 *
 *  1504        rough grass, thorn and bare earth full of potsherds, grazed; brick pits from 1612,
 *              where the new town digs out the old one's bricks
 *  1612, 1667  two farms (plots.ts) with their fields and a well each
 *  1873        the west farm is bought out and the digging is an archaeologist's: two long trenches and a
 *              square, spoil heaps, tents
 *  1906        a protected monument: that ground is fenced, the trenches filled but for one tidy pit with
 *              the footings of old walls, the grass cut, a watchman's hut, a board
 *  1951        the east farm's land is the boys' cricket ground; houses along the paths from 1964
 *
 * It is a town's rubbish and ruins and nothing else: no shrine or tomb of any kind is added here (the two
 * walled hermitages of the 1560s in its south-east corner are plots).
 *
 * The ground cover (`turf`) is one sheet to an age, in patches of a few earths and greens; plots, paths and
 * hollows are left out of it. The ground kept for these things is reserved in taken.ts.
 */
const flat = { jitter: false } as const;
const NOW = 2026;
/** How high the ground cover lies: enough not to flicker against the ground from far off, but little by plots and paths. */
const [LIFT, EDGE] = [0.15, 0.04];
const Y = MOUND + 0.11;
const prop = (id: string, since: number, until: number, build: (b: Builder) => void): SiteProp => {
  const p: SiteProp = { id: `mound-${id}`, since, build: (b) => build(b) };
  if (until < NOW) p.until = until;
  return p;
};
const inside = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
// ------------------------------------------------------------------ the pieces of ground

/** The monument's enclosure; the west farm's fields and then the trenches lie inside it. */
const PARK = rect(-420, -340, -160, -88);
/** The excavation left open in it, and the trenches of 1873: the faces of the cuts, on whole metres. */
const PIT = [rect(-396, -372, -134, -118)];
const TRENCHES: Rect[] = [rect(-412, -348, -128, -124), rect(-387, -383, -154, -124), rect(-387, -383, -128, -95), rect(-365, -356, -110, -101)];
const PLAY = rect(-299, -227, -161, -111);
/** Pits of the brick diggers: x, z, radius, from, to. */
const PITS: [number, number, number, number, number][] = [[-352, -66, 6, 1667, 1873], [-392, -58.5, 5, 1726, 1873], [-333, -78, 4.6, 1760, 1873], [-244, -184, 6.5, 1612, 1667]];
reserve(-380, -124, 82, 74, 0, 1612, NOW);
reserve(-263, -185.5, 74, 35, 0, 1667, 1964);
reserve(-263, -136, 74, 52, 0, 1951, NOW);
for (const [x, z, r, a, c] of PITS) reserve(x + 1.5, z, r * 2 + 9, r * 2 + 4, 0, a, c);
reserve(-410, -57, 12, 12, 0, 1560, NOW);
reserve(-322, -52, 7, 7, 0, 1640, NOW);
reserve(-236, -52, 7, 7, 0, 1726, NOW);

/** Footpaths worn through the grass, that are not streets, and the year each is given up: to the river, to the south-west, round the east farm. */
const WORN: [number, [number, number][]][] = [
  [NOW, [[-305, -71], [-313, -66], [-330, -58.5], [-345, -54], [-350, -46], [-352, -30]]], [NOW, [[-306.5, -160], [-318, -150], [-331, -134], [-334, -112], [-338, -89], [-352, -79], [-376, -71], [-402, -66], [-428, -60]]],
  [1951, [[-304, -112], [-284, -112.5], [-271, -115], [-265, -130], [-262, -150], [-262, -168]]], [NOW, [[-226, -71], [-229.5, -58], [-231, -48], [-236, -30]]],
];
/** One of them, laid along the ground. */
function worn(T: Bag, pts: [number, number][]): void {
  const at: [number, number][] = [];
  for (let i = 1; i < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4);
    for (let k = i > 1 ? 1 : 0; k <= n; k++) at.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  const edge = (i: number, s: number): Vec3 => {
    const [p, q] = [at[Math.max(0, i - 1)], at[Math.min(at.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const w = s * (0.6 + 0.2 * Math.sin(i * 1.9 + s));
    const [x, z] = [at[i][0] - ((q[1] - p[1]) / l) * w, at[i][1] + ((q[0] - p[0]) / l) * w];
    return [x, ground(x, z) + (z > -36 ? 0.27 : LIFT + 0.03), z];
  };
  for (let i = 0; i + 1 < at.length; i++) T.quad(edge(i, 1), edge(i + 1, 1), edge(i + 1, -1), edge(i, -1));
}

// ------------------------------------------------------------------ the ground cover

const GRASS = mix(P.grassDry, P.grass, 0.35);
const STRAW = mix(P.grassDry, P.earth, 0.3);
const BARE = mix(P.earth, P.gobarPlaster, 0.45);
const SHERD = mix(BARE, P.rajBrick, 0.16);
const LAWN = mix(P.grass, P.leaf, 0.35);
const EARTHS = [GRASS, STRAW, BARE, SHERD, LAWN, mix(P.gravel, P.sandstone, 0.35)];
const noise = (x: number, z: number) => Math.sin(x / 13 + 1.7 * Math.sin(z / 19)) + Math.sin(z / 9 - x / 23 + 2) + 0.5 * Math.sin(x / 4.1 + z / 5.3);

/** `wear` moves the balance from grass to bare earth. */
function turf(from: number, to: number, wear: number): SiteProp {
  const park = from >= 1906;
  const dug = from === 1873;
  let clear: ReturnType<typeof freeOfBuiltIn>;
  const kind = (x: number, z: number): number => {
    // (laid a little way under the edges of plots and paths, and down the bank as far as the river's edge)
    if (insideRampart(x, z) < 30.4 || !clear(x, Math.min(z, -30), -0.4)) return -1;
    if (from < 1600 && z > -32 && Math.abs(x - GATE.x) < 13) return -1; // (the old landing)
    if (dug && TRENCHES.some((t) => inside(t, x, z, 1.6))) return -1;
    if (park && PIT.some((t) => inside(t, x, z, 1.6))) return -1;
    if (PITS.some(([px, pz, r, a, c]) => a < to && c > from && Math.hypot(x - px, z - pz) < r + 0.4)) return -1;
    if (park && inside(PARK, x, z)) return Math.abs(z + 124) < 1.3 && x > PIT[0].x1 ? 5 : 4;
    if (dug && TRENCHES.some((t) => inside(t, x, z, 4))) return 2;
    if (from >= 1951 && inside(PLAY, x, z)) {
      const r = Math.hypot((x + 263) / 1.5, z + 136);
      return r < 8 || (r < 21 && noise(x, z) > 0.7) ? 2 : 0;
    }
    const n = noise(x, z);
    return n > 1.75 - wear ? 3 : n > 1.25 - wear ? 2 : n > 0.1 - wear ? 1 : 0;
  };
  return prop(`turf-${from}`, from, to, (b) => {
    const T = EARTHS.map(() => new Bag());
    clear = freeOfBuiltIn([-324, -118], 160, from, to);
    const y = (x: number, z: number) => ground(-330, z) + (z > -30 ? 0.24 : z > -36 ? 0.2 : clear(x, z, 1.3) ? LIFT : EDGE);
    const C = 1.25;
    for (let z = -208; z < -27; z += C) {
      let [run, k0, a0, c0] = [0, -1, 0, 0]; // where a run of like cells begins, their kind, its height at the two corners
      let [a1, c1] = [0, 0];
      for (let x = -430; x <= -218; x += C) {
        const k = x > -219 ? -1 : kind(x + C / 2, z + C / 2);
        if (k < 0 && k0 < 0) continue;
        const [a, c] = [y(x, z), y(x, z + C)];
        const [an, cn] = k < 0 ? [a, c] : [y(x + C, z), y(x + C, z + C)];
        // (a run goes on while the kind is the same and the ground level along x)
        if (k !== k0 || an !== a0 || cn !== c0 || a !== a0 || c !== c0 || a1 !== a0 || c1 !== c0) {
          if (k0 >= 0) T[k0].quad([run, c0, z + C], [x, c1, z + C], [x, a1, z], [run, a0, z]);
          [run, k0, a0, c0] = [x, k, a, c];
        }
        [a1, c1] = [an, cn];
      }
    }
    // the slope up from the foot of the rampart, in strips along it, broken at the gate and at the path to the east
    const line = [-15.6, -17.4, -19.2, -21, -22.8, -24.6, -26.4, -28.4, -31].map(offset);
    const h = line.map((l, i) => relief(l[0][0], -100) + LIFT);
    for (let i = 0; i + 1 < line.length; i++) for (let s = 0; s < 5; s++) {
      const [a, c, e, g] = [line[i][s], line[i][s + 1], line[i + 1][s], line[i + 1][s + 1]].map((p): [number, number] => [p[0], Math.min(p[1], -54)]);
      const strip = (p: [number, number], q: [number, number], t: [number, number], u: [number, number]) => T[i < 4 ? 1 : 0].quad([p[0], h[i], p[1]], [q[0], h[i], q[1]], [u[0], h[i + 1], u[1]], [t[0], h[i + 1], t[1]]);
      if (s === 2) {
        strip(a, [GATE.x - 18.2, c[1]], e, [GATE.x - 18.2, g[1]]);
        strip([GATE.x + 18.2, a[1]], c, [GATE.x + 18.2, e[1]], g);
      } else if (s === 4) {
        strip(a, [c[0], -72.6], e, [g[0], -72.6]);
        strip([a[0], -69.4], c, [e[0], -69.4], g);
      } else strip(a, c, e, g);
    }
    // and its two ends, where it goes down with the bank to the river
    for (const x0 of [-439.4, -225]) for (let i = 0; i < 6; i++) for (let k = 0; k < 10; k++) {
      const [x, z] = [x0 + i * 2.4, -54 + k * 2.4];
      const v = (p: number, q: number): Vec3 => [p, ground(p, q) + (q > -36 ? 0.2 : LIFT), q];
      T[i % 5 ? 0 : 1].quad(v(x, z + 2.4), v(x + 2.4, z + 2.4), v(x + 2.4, z), v(x, z));
    }
    for (const [last, pts] of WORN) if (last > from) worn(T[2], pts);
    // the ground of the hermitages and farms, seen between what stands on them
    for (const [x, z, w, d, a, c] of HOLDINGS) if (a < to && c > from) T[0].box(frame(x, MOUND - 0.1, z), -w / 2, w / 2, 0, 0.125, -d / 2, d / 2);
    for (const [x0, x1] of [[-322.5, -306.8], [-303.2, -287.5]]) T[0].box(frame(0, -0.1, 0), x0, x1, 0, 0.22, -241.8, -219.5); // (within the ruined gate)
    T.forEach((t, i) => t.add(b, EARTHS[i]));
  });
}
/** Holdings whose own model leaves the ground bare in places. */
const HOLDINGS: [number, number, number, number, number, number][] = [
  [-240, -90.8, 34, 40, 1560, NOW], [-279, -90.8, 34, 40, 1667, 1978], [-323.8, -178, 34, 34, 1612, 1873], [-286.2, -146, 34, 34, 1667, 1951], [-319.9, -189, 26, 30, 1995, NOW],
];

/**
 * A cut with upright faces, as an excavator leaves it. The ground can only slope, so it is dug two metres
 * wider and the strip behind the face covered; `faces` are the colours of the side, top to bottom.
 */
function cutting(b: Builder, L: Layers, rects: Rect[], depth: number, o: { floor: number; lip: number; faces: number[] }): void {
  for (const t of rects) b.dig([[t.x0 - 2, t.z0 - 2], [t.x1 + 2, t.z0 - 2], [t.x1 + 2, t.z1 + 2], [t.x0 - 2, t.z1 + 2]], depth, { slope: 1.7, color: o.floor });
  const isIn = (x: number, z: number) => rects.some((t) => inside(t, x, z));
  const [x0, x1] = [Math.min(...rects.map((t) => t.x0)) - 3, Math.max(...rects.map((t) => t.x1)) + 3];
  const [z0, z1] = [Math.min(...rects.map((t) => t.z0)) - 3, Math.max(...rects.map((t) => t.z1)) + 3];
  const step = depth / o.faces.length;
  const lip = 0.065;
  /** Runs of cells along x or z in which `test` holds. */
  const runs = (a: number, c: number, test: (u: number) => boolean, put: (p: number, q: number) => void) => {
    let from: number | null = null;
    for (let u = a; u <= c; u++) {
      const yes = u < c && test(u + 0.5);
      if (yes && from === null) from = u;
      if (!yes && from !== null) { put(from, u); from = null; }
    }
  };
  for (let z = z0; z < z1; z++) {
    const m = z + 0.5;
    runs(x0, x1, (x) => isIn(x, m), (p, q) => L.of(o.floor).quad([p, Y - depth + 0.03, z + 1], [q, Y - depth + 0.03, z + 1], [q, Y - depth + 0.03, z], [p, Y - depth + 0.03, z]));
    runs(x0, x1, (x) => !isIn(x, m) && rects.some((t) => inside(t, x, m, 3)), (p, q) => L.of(o.lip).quad([p, Y + lip, z + 1], [q, Y + lip, z + 1], [q, Y + lip, z], [p, Y + lip, z]));
    o.faces.forEach((color, i) => {
      const [hi, lo] = [Y + lip - i * step, Y + lip - (i + 1) * step - 0.05];
      // faces that look south and north
      runs(x0, x1, (x) => isIn(x, m) && !isIn(x, m - 1), (p, q) => L.of(color).quad([p, lo, z], [q, lo, z], [q, hi, z], [p, hi, z]));
      runs(x0, x1, (x) => isIn(x, m) && !isIn(x, m + 1), (p, q) => L.of(color).quad([q, lo, z + 1], [p, lo, z + 1], [p, hi, z + 1], [q, hi, z + 1]));
    });
  }
  for (let x = x0; x < x1; x++) {
    const m = x + 0.5;
    o.faces.forEach((color, i) => {
      const [hi, lo] = [Y + lip - i * step, Y + lip - (i + 1) * step - 0.05];
      runs(z0, z1, (z) => isIn(m, z) && !isIn(m - 1, z), (p, q) => L.of(color).quad([x, lo, q], [x, lo, p], [x, hi, p], [x, hi, q]));
      runs(z0, z1, (z) => isIn(m, z) && !isIn(m + 1, z), (p, q) => L.of(color).quad([x + 1, lo, p], [x + 1, lo, q], [x + 1, hi, q], [x + 1, hi, p]));
    });
  }
}

// ------------------------------------------------------------------ farms, grazing and brick pits

const fields = (id: string, since: number, until: number, list: [number, number, number, number, Bed][]) =>
  prop(`fields-${id}`, since, until, (b) => {
    const L = new Layers();
    const f = frame(0, Y, 0);
    for (const [x0, x1, z0, z1, kind] of list) bed(L, f, x0, x1, z0, z1, kind);
    L.add(b);
  });
const FIELDS_W: [number, number, number, number, Bed][] = [
  [-418, -399, -151, -137, 'wheat'], [-398, -379, -157, -142, 'plough'], [-378, -360, -158, -142, 'gram'], [-359, -342, -157, -143, 'wheat'],
  [-417, -400, -135, -120, 'stubble'], [-398, -380, -140, -124, 'mustard'], [-378, -362, -140, -125, 'wheat'], [-398, -381, -122, -108, 'wheat'], [-379, -363, -123, -109, 'stubble'],
];
const FIELDS_E: [number, number, number, number, Bed][] = [
  [-298, -281, -200, -186, 'wheat'], [-280, -262, -201, -187, 'stubble'], [-261, -245, -200, -186, 'gram'], [-298, -280, -184, -170.5, 'mustard'], [-279, -262, -185, -171, 'plough'], [-261, -243, -184, -171, 'wheat'], [-242, -229, -190, -174, 'stubble'],
];
/** Cattle, goats and the children who mind them, on ground that no plot or path takes. */
const grazing = (id: string, since: number, until: number, spots: [number, number][], cows: number) =>
  prop(`grazing-${id}`, since, until, (b) => {
    const L = new Layers();
    spots.forEach(([x, z], i) => {
      for (let k = 0; k < cows; k++) cow(b, [x + k * 2.9 - 3, Y, z + ((k * 7 + i) % 5) - 2], i + k * 1.3, { lying: (i + k) % 3 === 0 });
      for (let k = 0; k < 5; k++) goat(L, x - 3 + ((k * 13 + i * 5) % 11), Y, z - 7 + ((k * 7 + i) % 4), k * 1.7 + i, [P.bark, P.cream, P.oakDark][(k + i) % 3]);
      person(b, [x + 5, Y, z + 2.4], 2 + i, { cloth: P.white, pole: 1.5 });
    });
    L.add(b);
  });
const bigTrees = (id: string, since: number, until: number, build: (b: Builder) => void) => prop(`trees-${id}`, since, until, build);
/** Rings of a pit from the lip to the middle: how far out (metres from its radius for the lip, then shares of it), height. */
const HOLLOW: [number, number][] = [[1.6, 0.07], [-0.55, 0.06], [0.72, -0.5], [0.4, -0.95], [0, -1.05]];
/** The brick diggers' pits: a hollow with a ragged lip, the earth thrown out, and the bricks stacked to be carted. */
const pits = (since: number, until: number) =>
  prop(`pits-${since}`, since, until, (b) => {
    const L = new Layers();
    const old = mix(P.rajBrick, P.earth, 0.35);
    const sides = [BARE, SHERD, mix(SHERD, P.soil, 0.25), mix(SHERD, P.soil, 0.45)];
    for (const [x, z, r, a, c] of PITS) {
      if (a > since || c < until) continue;
      b.dig(Array.from({ length: 9 }, (_, i): [number, number] => [x + Math.sin((i / 9) * 6.283) * r * (1 + ((i * 5) % 4) * 0.05), z + Math.cos((i / 9) * 6.283) * r * (1 + ((i * 7) % 4) * 0.05)]), 1.7, { slope: 2.8, color: SHERD });
      // (lined with earth, for the engine colours the sides of a hollow like the fields)
      const at = (i: number, k: number): Vec3 => {
        const [q, y] = HOLLOW[k];
        const t = (i / 11) * 6.283;
        const l = k < 2 ? r + q : r * q * (1 + (((i % 11) * 5) % 4) * 0.035);
        return [x + Math.sin(t) * l, Y + y, z + Math.cos(t) * l];
      };
      HOLLOW.slice(1).forEach((_, k) => {
        for (let i = 0; i < 11; i++) L.of(sides[k]).quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1));
      });
      b.blob(1.7, mix(BARE, P.rajBrick, 0.1), { at: [x + r + 2, Y - 0.1, z - 1.6], stretch: [1, 0.55, 1.4], rotY: 0.3, detail: 1, ...flat });
      const f = frame(x + r + 1.6, Y, z + 2.6, 0.3);
      for (let i = 0; i < 3; i++) L.box(i % 2 ? old : tint(old, 0.05), f, -1, 1.2, 0, 0.5 + i * 0.22, i * 0.95 - 0.4, i * 0.95 + 0.4);
      for (let i = 0; i < 7; i++) L.box(i % 2 ? old : P.terracotta, frame(x + Math.sin(i * 2.1) * (r + 1), Y - 0.02, z + Math.cos(i * 2.1) * (r + 0.8), i), -0.2, 0.2, 0, 0.14, -0.13, 0.13);
    }
    L.add(b);
  });

// ------------------------------------------------------------------ the archaeologists, 1873 to 1906

function tent(L: Layers, x: number, z: number, rotY: number, w: number, d: number, color: number): void {
  const f = frame(x, Y, z, rotY);
  const T = L.of(color);
  const [a, c, h, e] = [w / 2, d / 2, w * 0.62, 0.7];
  for (const s of [1, -1]) {
    T.quad(f(s * a, e, c), f(s * a, e, -c), f(0, h, -c), f(0, h, c));
    T.quad(f(0, h, c), f(0, h, -c), f(s * a, e, -c), f(s * a, e, c));
    L.of(tint(color, -0.05)).quad(f(s * a, 0, c), f(s * a, 0, -c), f(s * a, e, -c), f(s * a, e, c));
    L.of(tint(color, -0.05)).quad(f(s * a, e, c), f(s * a, e, -c), f(s * a, 0, -c), f(s * a, 0, c));
  }
  T.tri(f(-a, e, -c), f(0, h, -c), f(a, e, -c));
  for (const s of [1, -1]) L.of(tint(color, 0.03)).tri(f(s * a, e, c), f(0, h, c), f(s * a * 0.3, e, c));
  L.box(P.oakDark, f, -0.05, 0.05, 0, h + 0.3, c - 0.05, c + 0.05);
}
const dig: SiteProp = prop('excavation', 1873, 1906, (b) => {
  const L = new Layers();
  cutting(b, L, TRENCHES, 1.7, { floor: mix(P.soil, P.earth, 0.6), lip: BARE, faces: [mix(BARE, P.soil, 0.25), mix(P.earth, P.mudWall, 0.5), mix(P.soil, P.earth, 0.5)] });
  // lengths of old wall standing up out of the bottom
  const old = mix(P.rajBrick, P.earth, 0.18);
  const f = frame(0, Y - 1.72, 0);
  for (const [x0, x1, z0, z1, h] of [[-404, -398, -126.6, -125.8, 0.9], [-399, -398.2, -126.6, -124.6, 0.7], [-372, -363, -126.2, -125.4, 0.8], [-368, -367.2, -127, -124.4, 0.6], [-385.4, -384.6, -148, -139, 0.8], [-385.6, -384.6, -110, -101, 0.7], [-363.4, -357, -105.6, -104.8, 0.8]]) L.box(old, f, x0, x1, 0, h, z0, z1);
  // what came out: long heaps with flat tops
  const spoil = mix(BARE, P.soil, 0.12);
  for (const [x, z, w, d] of [[-402, -115.5, 20, 6], [-366, -134.5, 19, 5.5], [-374, -147, 6, 14], [-396, -101, 7, 13]]) {
    const T = L.of(spoil);
    const g = frame(x, Y, z);
    const [a, c, h] = [w / 2, d / 2, 1.3];
    const lo = [g(-a, 0, c), g(a, 0, c), g(a, 0, -c), g(-a, 0, -c)];
    const hi = [g(-a + 1.7, h, c - 1.9), g(a - 1.4, h * 0.8, c - 1.7), g(a - 1.8, h * 0.9, -c + 1.8), g(-a + 1.5, h, -c + 1.6)];
    for (let i = 0; i < 4; i++) T.quad(lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]);
    T.quad(hi[0], hi[1], hi[2], hi[3]);
  }
  tent(L, -350, -144, 0.2, 4.6, 6, P.cream);
  tent(L, -349.5, -152.5, 0.2, 3.4, 4.4, mix(P.cream, P.grassDry, 0.25));
  // the finds under an awning, laid out in rows, and baskets
  const g = frame(-347, Y, -114, 0);
  L.box(P.pine, g, -2.4, 2.4, 0.7, 0.78, -0.6, 0.6);
  for (const x of [-2.2, 2.2]) L.box(P.pine, g, x - 0.06, x + 0.06, 0, 0.7, -0.5, 0.5);
  for (let i = 0; i < 8; i++) L.box(i % 2 ? P.terracotta : P.sandstoneRed, g, -2.1 + i * 0.55, -1.8 + i * 0.55, 0.78, 0.92 + (i % 3) * 0.1, -0.2, 0.15);
  for (let i = 0; i < 5; i++) L.box(P.sandstoneRed, g, -2.4 + i, -1.8 + i, 0, 0.35 + (i % 2) * 0.3, 1.8, 2.3);
  // two banded staffs and a level on its legs
  for (const [x, z] of [[-409, -130.6], [-352, -131]]) for (let i = 0; i < 6; i++) L.box(i % 2 ? P.white : P.sindoor, frame(x, Y, z), -0.05, 0.05, i * 0.5, i * 0.5 + 0.5, -0.05, 0.05);
  for (let i = 0; i < 3; i++) b.beam([-378 + Math.sin(i * 2.09) * 0.6, Y, -119.5 + Math.cos(i * 2.09) * 0.6], [-378, Y + 1.35, -119.5], 0.06, 0.06, P.oak, flat);
  b.box(0.42, 0.16, 0.16, P.sandstoneRed, { at: [-378, Y + 1.35, -119.5], ...flat });
  L.add(b);
  person(b, [-377, Y, -118.7], -2.2, { cloth: P.cream, top: P.cream });
  for (const [x, z, a] of [[-392, -125.4, 1.5], [-376, -125.6, -1.4], [-360, -106.6, 0.4]]) person(b, [x, Y - 1.72, z], a, { cloth: P.white });
  for (const [x, z, a] of [[-391, -119.6, -0.4], [-371, -130.8, 2.8]]) person(b, [x, Y, z], a, { cloth: P.saffron, load: BARE });
});

// ------------------------------------------------------------------ the monument, from 1906

/** The one pit left open: a level floor under the grass, and on it the footings of a house of the first town. */
function footings(b: Builder): void {
  const L = new Layers();
  const kerb = mix(P.gravel, P.sandstone, 0.4);
  cutting(b, L, PIT, 1.3, { floor: mix(P.earth, P.sandstone, 0.4), lip: kerb, faces: [mix(P.lakhauri, P.sandstone, 0.4)] });
  const f = frame(-384, Y - 1.32, -126);
  const [brick, cap] = [mix(P.rajBrick, P.sandstone, 0.22), mix(P.rajBrick, P.sandstone, 0.4)];
  const walls: [number, number, number, number, number][] = [
    [-10, 9, -6.4, -5.6, 0.8], [-10, -9.2, -5.6, 6, 0.7], [-10, 1.6, 6, 6.8, 0.6], [3.4, 9, 6, 6.8, 0.55], [8.2, 9, -5.6, 6, 0.75], [-4, -3.3, -5.6, 1.4, 0.6], [2.4, 3.1, -5.6, -1.6, 0.65], [2.4, 3.1, 0.2, 6, 0.5], [-9.2, -5.4, 1.4, 2.1, 0.5], [3.1, 8.2, 0.2, 0.9, 0.55],
  ];
  for (const [x0, x1, z0, z1, h] of walls) {
    L.box(brick, f, x0, x1, 0, h, z0, z1);
    L.box(cap, f, x0 - 0.04, x1 + 0.04, h, h + 0.07, z0 - 0.04, z1 + 0.04);
  }
  L.add(b);
  b.lathe([[0.75, 0], [0.75, 0.9], [0.55, 0.9], [0.55, 0.1]], P.terracotta, { at: [-384.4, Y - 1.32, -122.8], segs: 10, ...flat });
}
/** The board by the gate says what it is, in strokes; the watchman has one room and a chair. */
function hutAndBoard(L: Layers, modern: boolean): void {
  const g = frame(-343.6, Y, -118, Math.PI / 2);
  for (const x of [-0.9, 0.9]) L.box(P.steel, g, x - 0.05, x + 0.05, 0, 1.9, -0.05, 0.05);
  L.box(modern ? P.distemperBlue : P.oakDark, g, -1.15, 1.15, 0.85, 2.05, 0.05, 0.12);
  for (let i = 0; i < 4; i++) L.box(P.white, g, -0.95, 0.95 - ((i * 5) % 3) * 0.3, 1.78 - i * 0.22, 1.83 - i * 0.22, 0.12, 0.14);
  const h = frame(-345.4, Y, -132.5, Math.PI / 2);
  const wall = modern ? tint(P.cream, 0.02) : P.limewash;
  L.box(wall, h, -1.7, 1.7, 0, 2.5, -1.5, 1.5);
  L.box(modern ? P.concrete : P.terracotta, h, -2, 2, 2.5, 2.66, -1.8, 2.1);
  L.box(P.oakDark, h, 0.3, 1.15, 0, 1.95, 1.5, 1.56);
  L.box(P.windowDark, h, -1.2, -0.4, 1, 1.8, 1.5, 1.55);
}
const GATEWAY = { z0: -125.8, z1: -122.2 };
function enclosure(L: Layers, o: Parameters<typeof fence>[4]): void {
  const { x0, x1, z0, z1 } = PARK;
  for (const [a, c] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, GATEWAY.z0]], [[x1, GATEWAY.z1], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]] as [[number, number], [number, number]][]) fence(L, a, c, Y, o);
  for (const z of [GATEWAY.z0, GATEWAY.z1]) L.box(P.sandstoneRed, frame(x1, Y, z), -0.3, 0.3, 0, 1.7, -0.3, 0.3);
}
const monument: SiteProp[] = [
  prop('monument-1', 1906, 1958, (b) => {
    footings(b);
    const L = new Layers();
    // squared stone posts and two strands of wire
    enclosure(L, { step: 4, h: 1.05, t: 0.24, rails: [0.45, 0.9], r: 0.02, post: P.sandstoneRed, rail: P.steel });
    hutAndBoard(L, false);
    L.add(b);
  }),
  prop('monument-2', 1958, NOW, (b) => {
    footings(b);
    const L = new Layers();
    // iron railings painted green, on concrete posts
    enclosure(L, { step: 4, h: 1.5, t: 0.16, rails: [0.3, 0.85, 1.4], r: 0.03, post: P.concrete, rail: P.distemperGreen });
    hutAndBoard(L, true);
    // benches, a bin and clipped bushes along the walk
    for (const x of [-364, -354]) L.box(P.concrete, frame(x, Y, -121.6), -0.9, 0.9, 0, 0.45, -0.22, 0.22);
    for (let i = 0; i < 7; i++) L.box(mix(P.leafDark, P.leaf, 0.4), frame(-367 + i * 3.6, Y, -127), -0.6, 0.6, 0, 0.75, -0.5, 0.5);
    L.add(b);
    for (const [x, z, k] of [[-412, -98, 1], [-350, -96, 2], [-411, -145, 3]]) neem(b, 7 + k * 0.4, [x, Y, z], { detail: 0, seed: k });
    person(b, [-347, Y, -128.6], 1.4, { cloth: P.steel, top: P.cream });
    person(b, [-366, Y, -119], -2.4, { cloth: P.distemperBlue, top: P.white });
  }),
];

// ------------------------------------------------------------------ where boys play, from 1951

const play = prop('cricket', 1951, NOW, (b) => {
  const L = new Layers();
  const f = frame(-263, Y, -136, Math.PI / 2 + 0.12);
  L.box(mix(P.earth, P.gobarPlaster, 0.8), f, -1.5, 1.5, 0, 0.09, -11, 11);
  for (const e of [-1, 1]) for (const x of [-0.14, 0, 0.14]) L.box(P.pine, f, x - 0.025, x + 0.025, 0, 0.72, e * 10 - 0.025, e * 10 + 0.025);
  // two goals of bamboo, one leaning
  for (const [x, lean] of [[-295.5, 0], [-231, 0.12]]) {
    for (const z of [-139.2, -132.8]) b.beam([x, Y, z], [x + lean, Y + 2.2, z], 0.1, 0.1, P.bamboo, flat);
    b.beam([x + lean, Y + 2.2, -139.4], [x + lean, Y + 2.2, -132.6], 0.1, 0.1, P.bamboo, flat);
  }
  // a roller out of use, and bats and bags by the bicycles
  b.log(0.42, 1.3, P.concrete, { at: [-290, Y, -116], axis: 'x', segs: 9, ...flat });
  L.add(b);
  const boys: [number, number, number][] = [[-253.4, -137.6, -1.4], [-272.4, -134.6, 1.6], [-281, -135, 1.6], [-250.6, -137.4, -1.5], [-262, -147, 0.2], [-270, -124, 2.6], [-248, -126, 3.6], [-240, -146, -0.8]];
  boys.forEach(([x, z, a], i) => person(b, [x, Y + (i < 2 ? 0.05 : 0), z], a, { cloth: [P.steel, P.white, P.distemperBlue][i % 3], top: [P.white, P.sindoor, P.saffron, P.distemperGreen][i % 4], head: P.oakDark }));
  bicycle(b, [-287, Y, -114.5], 0.6);
  bicycle(b, [-285.6, Y, -114.3], 0.7);
});

/** The years in which something on the mound begins or ends, so that no sheet has a hole for a house or a pit that is not there yet. */
const TURF: [number, number][] = [[1504, 0.1], [1560, 0.1], [1612, 0.1], [1667, 0.15], [1726, 0.25], [1760, 0.25], [1873, 0.25], [1906, 0.2], [1951, 0.3], [1964, 0.35], [1971, 0.35], [1978, 0.4], [1986, 0.45], [1995, 0.5]];
export const moundProps: SiteProp[] = [
  ...TURF.map(([year, wear], i) => turf(year, TURF[i + 1]?.[0] ?? NOW, wear)),
  fields('west', 1612, 1873, FIELDS_W),
  fields('east', 1667, 1951, FIELDS_E),
  pits(1612, 1667),
  pits(1667, 1726),
  pits(1726, 1760),
  pits(1760, 1873),
  grazing('early', 1560, 1873, [[-410, -57]], 3),
  dig,
  ...monument,
  play,
  grazing('late', 1873, NOW, [[-410, -57]], 2),
  bigTrees('west', 1640, NOW, (b) => banyan(b, 11, [-322, ground(-322, -52), -52], { seed: 17 })),
  bigTrees('east', 1726, NOW, (b) => neem(b, 9, [-236, ground(-236, -52), -52], { detail: 0, seed: 6 })),
];
