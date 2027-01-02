import type { Builder } from './builder';
import { blades, drape, drapePoly, drapeRound, hut, kitbag, leaves, pad, plant, post, seat, spot, sweep, walk, type Kitbag, type Lie, type SmallTree, type Spot, type XZ } from './landscape-parts';
import { P, tint } from './palette';
import { limb } from './prop-parts';
import { vehicle, type TrafficAge } from './road-vehicles';
import { TAU, frame, tbox, tflat, turn, type Frame, type V, type V2 } from './tris';

/**
 * The land round a town: hedges, walls and fences, gardens, orchards and vineyards, parks, playing fields,
 * churchyards, car parks, markets, ricks and flocks. (What stands in and by the water is in `waterside.ts`.)
 *
 * Each is a function for `SiteProp.build(b, ground)`. Places are world metres [x, z]; `yaw` turns a piece about the
 * vertical, its front being +Z, as for every model in the kit; w is along its X and d along its Z. Everything follows
 * the ground. The same place and `seed` always give the same piece. None of them stops a walker by itself.
 *
 * Away from the town the land is drawn in large cells, and a piece laid flat on it may dip through: give the site a
 * `detailPatches` there.
 */

export type { Lie, SmallTree, XZ };

const HEDGE = [0x6d8b50, 0x63814a, 0x789558];
const FLOWERS = [0xc9493f, 0xe0b23c, 0xd97ba0, 0xf0ede2, 0x8c6bb0, 0xd9743a, 0x6f83c4];
const SOIL = 0x8b7356;
const LAWN = 0x90ae67;
const GRAVEL = 0xc9ba98;
const FLAGS = 0xaea897;

// ------------------------------------------------------------------ along a line

export interface LineOpts {
  seed?: number;
  /** Join the last point to the first. */
  closed?: boolean;
  /** Gaps for gates and paths: [metres from the start, width]. */
  gaps?: [number, number][];
}

/** Split a line at its gaps. */
function pieces(pts: readonly XZ[], step: number, o?: LineOpts) {
  const way = walk(pts, step, o?.closed);
  const open = (s: number) => o?.gaps?.some(([a, w]) => s > a - w / 2 && s < a + w / 2) ?? false;
  const runs: [number, number][] = [];
  let from = -1;
  way.forEach((w, i) => {
    const shut = open(w.s) || (i > 0 && open((w.s + way[i - 1].s) / 2));
    if (!shut && from < 0) from = i;
    if (from >= 0 && (shut || i === way.length - 1)) {
      const to = shut ? i - 1 : i;
      if (to > from) runs.push([from, to]);
      from = open(w.s) ? -1 : i;
    }
  });
  return { way, runs };
}

/**
 * A hedge. `clipped` gives the square, even hedge of a garden; without it, a field hedge, uneven in height and colour.
 * `trees` sets one about every so many metres, as in an old hedgerow. 7 triangles a metre (2 if clipped), and 60 a tree.
 */
export function hedge(b: Builder, lie: Lie, pts: readonly XZ[], o: LineOpts & { h?: number; w?: number; clipped?: boolean; color?: number; trees?: number; kinds?: SmallTree[]; treeH?: number } = {}) {
  if (pts.length < 2) return;
  const K = kitbag(b, pts[0], o.seed), { r } = K, clip = !!o.clipped, h = o.h ?? (clip ? 1.3 : 1.6), w = (o.w ?? (clip ? 0.7 : 1.3)) / 2;
  const { way, runs } = pieces(pts, clip ? 4 : 1.7, o);
  const tone = o.color !== undefined ? [o.color, tint(o.color, -0.02), tint(o.color, 0.02)] : HEDGE;
  const rough = clip ? 0 : 1;
  const shape = way.map((): V2[] => {
    const j = (k: number) => 1 + (r() - 0.5) * k * rough, top = h * j(0.45), a = w * j(0.5), c = w * j(0.5);
    return [[-a * 0.85, -0.3], [-a * 1.08, top * 0.5], [-a * (clip ? 0.95 : 0.6), top * 0.94], [c * (clip ? 0.95 : 0.6), top * j(0.1)], [c * 1.08, top * 0.5], [c * 0.85, -0.3]];
  });
  for (const [a, z] of runs) {
    // (a field hedge is three greens, changing where one old bush gives way to the next)
    for (let i = a; i < z; ) {
      const e = clip ? z : Math.min(z, i + 2 + Math.floor(r() * 4));
      sweep(K.of(clip ? tone[0] : K.pick(tone)), lie, way, (k) => shape[k], i, e);
      i = e;
    }
  }
  if (o.trees) {
    let next = o.trees * (0.3 + r() * 0.5);
    for (const [a, z] of runs) for (let i = a; i <= z; i++) if (way[i].s > next) {
      const q = way[i];
      plant(K, K.pick(o.kinds ?? ['tall', 'round', 'tall']), [q.x, lie(q.x, q.z), q.z], (o.treeH ?? 11) * K.range(0.75, 1.2));
      next = q.s + o.trees * K.range(0.6, 1.5);
    }
  }
  K.done();
}

/** An old field hedge with trees standing in it, on a low bank. See `hedge`. About 9 triangles a metre. */
export function hedgerow(b: Builder, lie: Lie, pts: readonly XZ[], o: Parameters<typeof hedge>[3] = {}) {
  hedge(b, lie, pts, { trees: 22, h: 1.9, w: 1.8, ...o });
}

/** A wall of field stones laid dry: battered sides, an uneven row of copes along the top. `mortared` gives an even wall with a flat coping. 9 triangles a metre (3 if mortared). */
export function stoneWall(b: Builder, lie: Lie, pts: readonly XZ[], o: LineOpts & { h?: number; color?: number; mortared?: boolean; coping?: number; w?: number } = {}) {
  if (pts.length < 2) return;
  const K = kitbag(b, pts[0], o.seed), { r } = K, h = o.h ?? 1.2, c = o.color ?? P.fieldstone, w = o.w ?? (o.mortared ? 0.36 : 0.6);
  const { way, runs } = pieces(pts, o.mortared ? 5 : 2.6, o);
  for (const [a, z] of runs) {
    sweep(K.of(c), lie, way, () => [[-w / 2, -0.3], [-w * (o.mortared ? 0.5 : 0.34), h * 0.86], [w * (o.mortared ? 0.5 : 0.34), h * 0.86], [w / 2, -0.3]], a, z);
    if (o.mortared) {
      sweep(K.of(o.coping ?? tint(c, 0.05)), lie, way, () => [[-w * 0.64, h * 0.86], [-w * 0.64, h * 0.93], [0, h], [w * 0.64, h * 0.93], [w * 0.64, h * 0.86]], a, z);
      continue;
    }
    // the copes: stones on edge, leaning together
    const fine = walk(way.slice(a, z + 1).map((q): XZ => [q.x, q.z]), 0.9), T = [K.of(tint(c, 0.045)), K.of(tint(c, -0.05))];
    let y0 = h * 0.94;
    for (let i = 0; i + 1 < fine.length; i++) {
      const [p, q] = [fine[i], fine[i + 1]], y1 = h * (0.94 + r() * 0.14), u = w * 0.33, t = T[r() < 0.7 ? 0 : 1];
      const e = (s: typeof p, k: number, y: number): V => [s.x + s.nx * k, lie(s.x, s.z) + y, s.z + s.nz * k];
      const m = h * 0.84;
      t.quad(e(p, -u, m), e(q, -u, m), e(q, -u * 0.6, y1), e(p, -u * 0.6, y0));
      t.quad(e(p, -u * 0.6, y0), e(q, -u * 0.6, y1), e(q, u * 0.6, y1), e(p, u * 0.6, y0));
      t.quad(e(p, u * 0.6, y0), e(q, u * 0.6, y1), e(q, u, m), e(p, u, m));
      y0 = y1;
    }
  }
  K.done();
}

export type FenceStyle = 'rail' | 'picket' | 'wire' | 'board' | 'paling' | 'wattle' | 'iron' | 'mesh' | 'zigzag';
const FENCE: Record<FenceStyle, { h: number; gap: number; c: number; w: number }> = {
  rail: { h: 1.25, gap: 2.6, c: 0x8d7a5f, w: 0.12 },
  picket: { h: 1, gap: 2.2, c: 0xf0eee6, w: 0.09 },
  wire: { h: 1.15, gap: 4, c: 0x85745c, w: 0.1 },
  board: { h: 1.8, gap: 2.4, c: 0x9a7b55, w: 0.1 },
  paling: { h: 1.5, gap: 2.4, c: 0x8a7a62, w: 0.1 },
  wattle: { h: 1.15, gap: 1.6, c: 0x86694a, w: 0.07 },
  iron: { h: 1.3, gap: 2.4, c: 0x30353a, w: 0.07 },
  mesh: { h: 2, gap: 3, c: 0x7f8a86, w: 0.07 },
  zigzag: { h: 1.35, gap: 2.9, c: 0x8d8066, w: 0.13 },
};

/**
 * A fence. Triangles a metre: rail (post and three rails) 10, picket 21, wire (posts and three strands) 3, board
 * (close-boarded) 7, paling (split pales) 20, wattle (woven hurdles) 10, iron (park railings) 19, mesh (chain link) 8,
 * zigzag (the split-rail snake fence of America) 7. With `gate`, a gate of 100 triangles hangs in each gap.
 */
export function fence(b: Builder, lie: Lie, style: FenceStyle, pts: readonly XZ[], o: LineOpts & { h?: number; color?: number; gate?: boolean } = {}) {
  if (pts.length < 2) return;
  const S = FENCE[style], K = kitbag(b, pts[0], o.seed), { r } = K, h = o.h ?? S.h, T = K.of(o.color ?? S.c), L = K.of(tint(o.color ?? S.c, 0.03));
  const { way, runs } = pieces(pts, S.gap, o);
  for (const [a, z] of runs) for (let i = a; i <= z; i++) {
    const p = way[i], f = frame([p.x, lie(p.x, p.z), p.z], p.yaw);
    if (style !== 'zigzag') post(T, f, 0, 0, h + (style === 'wire' ? 0.08 : 0.03) + (style === 'paling' || style === 'wattle' ? r() * 0.12 : 0), S.w);
    if (i === z) break;
    const q = way[i + 1], len = Math.hypot(q.x - p.x, q.z - p.z), y0 = lie(p.x, p.z), y1 = lie(q.x, q.z), nx = -(q.z - p.z) / len, nz = (q.x - p.x) / len;
    /** A point `t` of the way along this bay, `u` to the right, `y` up. */
    const e = (t: number, u: number, y: number): V => [p.x + (q.x - p.x) * t + nx * u, y0 + (y1 - y0) * t + y, p.z + (q.z - p.z) * t + nz * u];
    const bar = (y: number, t: number, hh: number, u = 0, B = L, t0 = 0, t1 = 1, rise = 0) => {
      B.quad(e(t0, u - t, y), e(t1, u - t, y + rise), e(t1, u - t, y + hh + rise), e(t0, u - t, y + hh));
      B.quad(e(t1, u + t, y + rise), e(t0, u + t, y), e(t0, u + t, y + hh), e(t1, u + t, y + hh + rise));
      B.quad(e(t0, u - t, y + hh), e(t1, u - t, y + hh + rise), e(t1, u + t, y + hh + rise), e(t0, u + t, y + hh));
    };
    const sheet = (y: number, hh: number, u: number, B = L) => B.quad(e(0, u, y), e(1, u, y), e(1, u, y + hh), e(0, u, y + hh));
    const pales = (gap: number, w: number, jag: number, tip: number, u: number) => {
      const n = Math.max(1, Math.round(len / gap));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, v = w / 2 / len, top = h - r() * jag;
        L.quad(e(t - v, u, 0.04), e(t + v, u, 0.04), e(t + v, u, top - tip), e(t - v, u, top - tip));
        if (tip) L.tri(e(t - v, u, top - tip), e(t + v, u, top - tip), e(t, u, top));
      }
    };
    if (style === 'rail') for (const y of [0.34, 0.7, 1.06]) bar((y * h) / 1.25, 0.03, 0.11, 0.05);
    else if (style === 'picket') { bar(0.22, 0.02, 0.08, 0, T); bar(h * 0.72, 0.02, 0.08, 0, T); pales(0.2, 0.09, 0, 0.09, 0.035); }
    else if (style === 'paling') { bar(0.3, 0.03, 0.09, 0, T); bar(h * 0.75, 0.03, 0.09, 0, T); pales(0.22, 0.13, 0.16, 0.07, 0.05); }
    else if (style === 'iron') { bar(0.14, 0.015, 0.05, 0, T); bar(h * 0.84, 0.015, 0.05, 0, T); pales(0.24, 0.035, 0, 0.1, 0); }
    else if (style === 'wire') for (const y of [0.4, 0.74, 1.08]) { const B = K.of(0x9aa09f), v = (y * h) / 1.15; B.quad(e(0, 0.05, v), e(1, 0.05, v), e(1, 0.05, v + 0.022), e(0, 0.05, v + 0.022)); }
    else if (style === 'board') { sheet(0.02, h - 0.06, 0.04); bar(h - 0.07, 0.05, 0.06, 0.02, T); }
    else if (style === 'wattle') for (let k = 0; k < 4; k++) { const B = k % 2 ? L : T, u = k % 2 ? 0.03 : -0.03; sheet(0.05 + k * h * 0.24, h * 0.24, u, B); }
    else if (style === 'mesh') { bar(h - 0.05, 0.02, 0.04, 0, T); for (let k = 0; k < 6; k++) { const v = 0.15 + (k * (h - 0.3)) / 5; L.quad(e(0, 0, v), e(1, 0, v), e(1, 0, v + 0.025), e(0, 0, v + 0.025)); } }
    else {
      // rails laid zigzag, each end resting on the last
      const side = i % 2 ? 1 : -1, n = 6;
      for (let k = 0; k < n; k++) { const t = 0.055, v = (k * h) / n + (i % 2 ? 0.05 : 0), c = (w: number, y: number, d: number): V => { const g = side * (1 - 2 * w) * 0.55; return [p.x + (q.x - p.x) * (w * 1.16 - 0.08) + nx * (g + d), y0 + (y1 - y0) * w + v + y, p.z + (q.z - p.z) * (w * 1.16 - 0.08) + nz * (g + d)]; }; const B = k % 2 ? L : T; B.quad(c(0, 0, t), c(1, 0, t), c(1, 0.14, 0), c(0, 0.14, 0)); B.quad(c(1, 0, -t), c(0, 0, -t), c(0, 0.14, 0), c(1, 0.14, 0)); }
    }
  }
  // gates hang in the gaps
  if (o.gate) for (const [s, w] of o.gaps ?? []) {
    const i = Math.max(1, way.findIndex((q) => q.s >= s)), p = way[i - 1], q = way[i], t = (s - p.s) / (q.s - p.s || 1), x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t, f = frame([x, lie(x, z), z], q.yaw - Math.PI / 2);
    for (const m of [-1, 1]) post(T, f, (m * w) / 2, 0, h + 0.15, S.w * 1.3);
    const n = h > 1.1 ? 5 : 4;
    for (let k = 0; k < n; k++) tbox(L, f, -w / 2 + 0.1, w / 2 - 0.1, 0.15 + (k * (h - 0.3)) / (n - 1), 0.23 + (k * (h - 0.3)) / (n - 1), -0.03, 0.03, true, false);
    for (const u of [-w / 2 + 0.12, 0, w / 2 - 0.12]) tbox(L, f, u - 0.04, u + 0.04, 0.1, h - 0.05, -0.04, 0.04, true, false);
  }
  K.done();
}

/** Trees in a row, for an avenue, a street or the bank of a canal, one about every `gap` metres. 30 to 130 triangles a tree. */
export function treeRow(b: Builder, lie: Lie, kind: SmallTree, pts: readonly XZ[], o: { gap?: number; h?: number; seed?: number; miss?: number; stagger?: number } = {}) {
  const K = kitbag(b, pts[0], o.seed), gap = o.gap ?? 9;
  let next = gap * 0.3;
  for (const q of walk(pts, 1)) {
    if (q.s < next) continue;
    next += gap;
    if (K.r() < (o.miss ?? 0.06)) continue;
    const u = (K.r() - 0.5) * (o.stagger ?? 0.6), x = q.x + q.nx * u, z = q.z + q.nz * u;
    plant(K, kind, [x, lie(x, z), z], (o.h ?? 10) * K.range(0.85, 1.12));
  }
  K.done();
}

// ------------------------------------------------------------------ gardens

/** A row of plants in a bed along local X: cabbages, leeks, beans on poles, potatoes, or flowers. */
function crop(K: Kitbag, s: Spot, x0: number, x1: number, z: number, kind: 'cabbage' | 'leek' | 'bean' | 'potato' | 'flower' | 'lettuce') {
  const { r } = K, n = Math.max(1, Math.round((x1 - x0) / (kind === 'bean' ? 0.9 : kind === 'flower' ? 0.75 : 0.65)));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    if (r() < 0.06) continue;
    if (kind === 'bean') {
      // a wigwam of poles with the vine run up it
      const T = K.of(0x6a8f45), f = s.f;
      limb(K.of(0x9a8560), f(x - 0.3, 0, z), f(x + 0.03, 2, z), 0.02, 0.02, 3);
      limb(K.of(0x9a8560), f(x + 0.3, 0, z), f(x - 0.03, 2, z), 0.02, 0.02, 3);
      leaves(T, r, f(x, 0.95, z), 0.28, 0.9, 4, 0.4);
    } else if (kind === 'leek') blades(K.of(0x7f9f6a), r, s.f(x, 0.05, z), 0.45, 0.14, 4, 0.03);
    else {
      const T = K.of(kind === 'flower' ? K.pick(FLOWERS) : kind === 'cabbage' ? 0x86a877 : kind === 'lettuce' ? 0x9dbb58 : 0x5d7f3c), q = kind === 'potato' ? 0.3 : 0.24;
      const o = s.f(x, 0.05, z), c = (k: number): V => [o[0] + Math.sin((k / 4) * TAU) * q, o[1], o[2] + Math.cos((k / 4) * TAU) * q], top: V = [o[0], o[1] + (kind === 'potato' ? 0.42 : kind === 'flower' ? 0.5 : 0.3), o[2]];
      for (let k = 0; k < 4; k++) T.tri(c(k), c(k + 1), top);
    }
  }
}
const CROPS = ['cabbage', 'leek', 'bean', 'potato', 'lettuce'] as const;

/** A dug bed with rows of crops along X. */
function bed(K: Kitbag, s: Spot, x0: number, x1: number, z0: number, z1: number, kind?: (typeof CROPS)[number] | 'flower') {
  drape(K.of(SOIL), s, x0, x1, z0, z1, 0.09, 4);
  const n = Math.max(1, Math.floor((z1 - z0) / (kind === 'flower' ? 0.8 : 0.85)));
  const mixed = kind === undefined;
  let c = kind ?? K.pick(CROPS);
  for (let i = 0; i < n; i++) {
    if (mixed && i % 2 === 0) c = K.pick(CROPS);
    crop(K, s, x0 + 0.2, x1 - 0.2, z0 + ((z1 - z0) * (i + 0.5)) / n, c);
  }
}

/**
 * The garden of a cottage, its gate at the middle of the +Z side and the house behind it at -Z: a path between
 * crowded flower beds, rows of vegetables, a fruit tree, a pair of skeps (bee hives of straw), and a fence or hedge
 * round it (`fence: false` for none). About 2,000 triangles for 12 × 10 m.
 */
export function cottageGarden(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 12, d = 10, o: { seed?: number; fence?: FenceStyle | 'hedge' | false; skeps?: boolean; path?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), [a, c] = [w / 2, d / 2], { r } = K, p = 0.6;
  drape(K.of(o.path ?? 0xb7a585), s, -p, p, -c, c + 0.4, 0.07);
  const side = r() < 0.5 ? 1 : -1, edge = (m: number, x0: number, x1: number): [number, number] => (m > 0 ? [x0, x1] : [-x1, -x0]);
  for (const m of [-1, 1]) {
    // flowers on both sides of the path, in no order
    const [x0, x1] = edge(m, p + 0.1, p + 1.5);
    drape(K.of(SOIL), s, x0, x1, -c + 0.3, c - 0.3, 0.09, 4);
    for (let z = -c + 0.6; z < c - 0.5; z += 0.62) for (let k = 0; k < 2; k++) {
      const q = s.f(x0 + 0.3 + k * 0.72 + r() * 0.25, 0.05, z + r() * 0.3), h = 0.35 + r() * 0.5;
      if (r() < 0.6) { const T = K.of(K.pick(FLOWERS)), e = (i: number): V => [q[0] + Math.sin(i * 2.1) * 0.22, q[1] + h * 0.5, q[2] + Math.cos(i * 2.1) * 0.22]; const G = K.of(0x6b8f49); for (let i = 0; i < 3; i++) { T.tri(e(i), e(i + 1), [q[0], q[1] + h, q[2]]); G.tri(e(i), e(i + 1), q); } }
      else leaves(K.of(K.pick([0x6b8f49, 0x7c9b55])), r, [q[0], q[1] + h * 0.35, q[2]], 0.3, h * 0.45, 4);
    }
  }
  const [vx0, vx1] = edge(side, p + 2, a - 0.5), [gx0, gx1] = edge(-side, p + 2, a - 0.5);
  if (vx1 - vx0 > 1) bed(K, s, vx0, vx1, -c + 0.6, c - 0.8);
  if (gx1 - gx0 > 1.5) {
    const gx = (gx0 + gx1) / 2, q = s.f(gx, 0, c * 0.2);
    plant(K, 'apple', q, K.range(3.6, 4.8));
    plant(K, 'bush', s.f(gx0 + 0.8, 0, c - 1.2), 0.9);
    plant(K, 'bush', s.f(gx1 - 0.7, 0, c - 1.3), 0.75);
    if (o.skeps !== false) for (const k of [0, 1]) { const f = s.on(gx - 0.5 + k, -c + 1.1); tbox(K.of(0x7d6b52), f, -0.34, 0.34, -0.1, 0.4, -0.3, 0.3); const e = f(0, 0, 0); turn(K.of(0xc2a363), [[0.27, 0.4], [0.27, 0.6], [0.17, 0.82], [0, 0.9]], 7, e[0], e[2], e[1]); }
  }
  K.done();
  if (o.fence === false) return;
  const ring: XZ[] = [s.xz(-0.7, c), s.xz(-a, c), s.xz(-a, -c), s.xz(a, -c), s.xz(a, c), s.xz(0.7, c)];
  if (o.fence === 'hedge') hedge(b, lie, ring, { clipped: true, h: 1.1, w: 0.6, seed: o.seed });
  else fence(b, lie, o.fence ?? 'paling', ring, { h: 1, seed: o.seed });
}

/**
 * The back garden of a suburban house (the house is at -Z): a terrace, a lawn with borders, a shed, a washing line and
 * a tree, and the things of its time: vegetables and an air-raid shelter in the 1940s, a swing in the 1950s to 1980s, a
 * greenhouse from about 1960, a trampoline from about 1995. Fenced unless `fence: false`. 900 to 1,900 triangles for 9 × 16 m: for the gardens seen close to, not for every house.
 */
export function backGarden(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 9, d = 16, o: { year?: number; seed?: number; fence?: FenceStyle | 'hedge' | false } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), [a, c] = [w / 2, d / 2], { r } = K, year = o.year ?? 2000, m = r() < 0.5 ? 1 : -1;
  const war = year >= 1939 && year < 1950, terrace = Math.min(3, d * 0.2);
  drape(K.of(tint(FLAGS, K.range(-0.05, 0.04))), s, -a + 0.1, a - 0.1, -c, -c + terrace, 0.07, 4);
  const z0 = -c + terrace, z1 = war ? 0 : c - 3.2;
  drape(K.of(K.pick([LAWN, 0x99b56c, 0x88a861])), s, -a + 0.9, a - 0.9, z0, z1, 0.05, 3);
  // borders down both sides
  for (const q of [-1, 1]) for (let z = z0 + 0.5; z < z1; z += K.range(0.8, 1.9)) { const h = K.range(0.4, 1.3), p = s.f(q * (a - 0.5), 0, z); leaves(K.of(r() < 0.28 ? K.pick(FLOWERS) : K.pick(HEDGE)), r, [p[0], p[1] + h * 0.35, p[2]], 0.42, h * 0.55, 5); }
  if (war || r() < 0.3) bed(K, s, -a + 0.6, a - 0.6, z1 + 0.3, c - 0.4);
  const shed = s.on(m * (a - 1.4), c - 1.5, 0, 1);
  if (war) {
    // an Anderson shelter: a hump of corrugated iron under a heap of earth
    const f = s.on(-m * (a - 1.8), c - 2, 0, 1), e = f(0, 0, 0);
    leaves(K.of(0x7d8a52), r, [e[0], e[1] + 0.35, e[2]], 1.5, 0.95, 8, 0.1, 1.7);
    K.of(0x2e2c29).quad(f(-0.4, 0, -1.66), f(0.4, 0, -1.66), f(0.4, 0.8, -1.45), f(-0.4, 0.8, -1.45));
  }
  hut(K, frame(shed(0, 0, 0), yaw + Math.PI), 2.2, 1.7, 2.3, K.pick([0x8d6d4a, 0x7a6650, 0x6d7f66]), 0x5a5651);
  // the washing line, and the week's wash on it
  const line = s.on(-m * (a - 2), z0 + 2.2), I = K.of(0x9aa09f);
  if (year < 1965 || r() < 0.35) {
    const z = z1 - z0 - 3;
    post(I, line, 0, 0, 2, 0.06); post(I, line, 0, z, 2, 0.06);
    I.quad(line(0, 1.93, 0), line(0, 1.93, z), line(0, 1.95, z), line(0, 1.95, 0));
    for (let q = 0.5; q < z - 0.8; q += K.range(0.8, 1.3)) { const h = K.range(0.5, 1.1), v = K.range(0.5, 0.8); K.of(K.pick([0xf1efe8, 0xf1efe8, 0x86a3bf, 0xc98a7c, 0xe3d9b0])).quad(line(0, 1.92 - h, q), line(0.12, 1.92 - h, q + v), line(0, 1.92, q + v), line(0, 1.92, q)); }
  } else {
    post(I, line, 0, 0, 1.9, 0.06);
    for (let k = 0; k < 4; k++) { const t = (k / 4) * TAU + 0.5, e = (q: number): V => line(Math.sin(q) * 1.2, 1.95, Math.cos(q) * 1.2); I.quad(line(0, 1.5, 0), e(t), [e(t)[0], e(t)[1] + 0.04, e(t)[2]], line(0, 1.55, 0)); I.quad(e(t), e(t + TAU / 4), [e(t + TAU / 4)[0], e(t)[1] + 0.03, e(t + TAU / 4)[2]], [e(t)[0], e(t)[1] + 0.03, e(t)[2]]); if (k < 2) K.of(K.pick([0xf1efe8, 0x86a3bf])).quad(line(Math.sin(t) * 1, 1.1, Math.cos(t) * 1), line(Math.sin(t + 1.3), 1.1, Math.cos(t + 1.3)), line(Math.sin(t + 1.3), 1.93, Math.cos(t + 1.3)), line(Math.sin(t) * 1, 1.93, Math.cos(t) * 1)); }
  }
  const mid = s.on(m * (a * 0.25), (z0 + z1) / 2 + 1), toy = r();
  if (year >= 1995 && toy < 0.5 && w > 6) {
    const e = mid(0, 0, 0), n = 10, q = 1.5;
    for (let k = 0; k < n; k++) {
      const c2 = (i: number, rr: number, y: number): V => [e[0] + Math.sin((i / n) * TAU) * rr, e[1] + y, e[2] + Math.cos((i / n) * TAU) * rr];
      K.of(0x2c2f33).tri(c2(k, q * 0.84, 0.74), c2(k + 1, q * 0.84, 0.74), [e[0], e[1] + 0.72, e[2]]);
      K.of(0x3f7f5c).quad(c2(k, q * 0.84, 0.75), c2(k + 1, q * 0.84, 0.75), c2(k + 1, q, 0.75), c2(k, q, 0.75));
      if (k % 2) limb(I, c2(k, q, 0), c2(k, q, year >= 2003 ? 2.4 : 0.72), 0.03, 0.03, 3);
    }
  } else if (year >= 1950 && year < 2010 && toy < 0.75) {
    for (const x of [-1, 1]) for (const z of [-0.7, 0.7]) limb(K.of(0x6f8f9a), mid(x, 0, z), mid(x, 2, 0), 0.03, 0.03, 3);
    limb(K.of(0x6f8f9a), mid(-1, 2, 0), mid(1, 2.02, 0), 0.03, 0.03, 3);
    for (const x of [-0.2, 0.2]) I.quad(mid(x, 0.5, 0), mid(x + 0.02, 0.5, 0), mid(x + 0.02, 2, 0), mid(x, 2, 0));
    tbox(K.of(0xa9573f), mid, -0.24, 0.24, 0.46, 0.5, -0.1, 0.1);
  } else plant(K, K.pick(['apple', 'round', 'birch']), mid(0, 0, 0), K.range(3.5, 5.5));
  if (year >= 1960 && !war && w > 7 && r() < 0.4) {
    const g = s.on(-m * (a - 1.6), c - 1.7, 0, 1);
    hut(K, g, 2, 2.6, 2.1, 0xa9c4c4, 0xbcd3d2, 0x8fb0b2);
    for (const x of [-1, 0, 1]) for (const z of [-1.3, 1.3]) tbox(K.of(0xdfe3e0), g, x - 0.03, x + 0.03, 0, 1.52, z - 0.03, z + 0.03, true, false);
  }
  K.done();
  if (o.fence === false) return;
  const ring: XZ[] = [s.xz(-a, -c), s.xz(-a, c), s.xz(a, c), s.xz(a, -c)];
  if (o.fence === 'hedge') hedge(b, lie, ring, { clipped: true, h: 1.5, w: 0.7, seed: o.seed });
  else fence(b, lie, o.fence ?? (year < 1950 ? 'paling' : 'board'), ring, { h: year < 1950 ? 1.2 : 1.7, seed: o.seed });
}

/** Allotments: strips of dug ground with grass paths between, each with its own crops, and here and there a shed made of what came to hand. About 5 triangles a square metre. */
export function allotments(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 40, d = 26, o: { seed?: number; plotW?: number; sheds?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, pw = o.plotW ?? 6, nx = Math.max(1, Math.round(w / pw)), nz = Math.max(1, Math.round(d / 13)), cw = w / nx, cd = d / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = -w / 2 + i * cw + 0.4, x1 = x0 + cw - 0.8, z0 = -d / 2 + j * cd + 0.6, z1 = z0 + cd - 1.2, shed = r() < (o.sheds ?? 0.5), top = shed ? z1 - 2.4 : z1;
    if (r() < 0.07) { for (let k = 0; k < 5; k++) plant(K, 'bush', s.f(K.range(x0, x1), 0, K.range(z0, z1)), K.range(0.5, 1.1)); continue; }
    for (let z = z0; z < top - 1; ) { const e = Math.min(top, z + K.range(2.2, 4.2)); bed(K, s, x0, x1, z, e - 0.25, K.pick(CROPS)); z = e; }
    if (shed) {
      const q = r() < 0.5;
      hut(K, s.on(q ? x0 + 1 : x1 - 1, z1 - 1, Math.PI, 0.8), 1.9, 1.6, 2.05, K.pick([0x7c6a50, 0x6f8475, 0x8a8377, 0x5f7684]), K.pick([0x6a6762, 0x84786a]));
      const e = s.f(q ? x0 + 2.4 : x1 - 2.4, 0, z1 - 1);
      turn(K.of(K.pick([0x3f5d52, 0x3c5f86])), [[0.28, -0.1], [0.3, 0.45], [0.28, 0.9], [0, 0.9]], 6, e[0], e[2], e[1]);
    }
  }
  K.done();
}

/**
 * The kitchen garden of a great house or a monastery: four quarters of beds edged with box, cross paths, a well or a
 * dipping pond in the middle and, with `wall`, a wall with fruit trees trained along it. About 3,700 triangles for 26 × 26 m.
 */
export function kitchenGarden(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 30, d = 30, o: { seed?: number; wall?: number | false; h?: number; centre?: 'well' | 'pond' } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, [a, c] = [w / 2, d / 2], p = 1, m = 1.9;
  const path = K.of(GRAVEL);
  drape(path, s, -a + m, a - m, -p, p, 0.06); drape(path, s, -p, p, -c + m, -p, 0.06); drape(path, s, -p, p, p, c + 0.3, 0.06);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const [x0, x1] = x > 0 ? [p + 0.5, a - m - 1] : [-a + m + 1, -p - 0.5], [z0, z1] = z > 0 ? [p + 0.5, c - m - 1] : [-c + m + 1, -p - 0.5], n = Math.max(1, Math.round((z1 - z0) / 3.4));
    for (let i = 0; i < n; i++) bed(K, s, x0, x1, z0 + ((z1 - z0) * i) / n + 0.2, z0 + ((z1 - z0) * (i + 1)) / n - 0.3, K.pick([...CROPS, 'flower'] as const));
    for (const q of [-1, 1]) plant(K, 'apple', s.f(q > 0 ? x1 : x0, 0, z > 0 ? z0 : z1), 2.4);
  }
  if (o.centre === 'pond') { drapeRound(K.of(0xb3ab98), s, 0, 0, 2.2, 2.2, 0.28, 14); drapeRound(K.of(0x4f7f8c), s, 0, 0, 1.9, 1.9, 0.3, 14); }
  else { const e = s.f(0, 0, 0); turn(K.of(0xa9a08c), [[0.95, -0.1], [0.95, 0.85], [0.7, 0.85], [0.7, 0.3]], 10, e[0], e[2], e[1]); const f = s.on(0, 0); for (const x of [-0.85, 0.85]) post(K.of(0x6d563d), f, x, 0, 2.2, 0.12); tbox(K.of(0x6d563d), f, -0.95, 0.95, 2.05, 2.18, -0.06, 0.06); }
  if (o.wall !== false) {
    const h = o.h ?? 3;
    // espaliers, flat against the warm side of the wall
    for (const [x, z, t] of [[-a + 0.35, 0, Math.PI / 2], [a - 0.35, 0, -Math.PI / 2], [0, -c + 0.35, 0]] as const) for (let u = -(t ? c : a) + 2; u < (t ? c : a) - 1.5; u += 3.4) { const f = s.on(x + (t ? 0 : u), z + (t ? u : 0), t); post(K.of(0x66533f), f, 0, 0, h * 0.75, 0.07); for (const y of [0.35, 0.55, 0.75]) tbox(K.of(K.pick([0x6f9448, 0x7a9c4e])), f, -1.3 - r() * 0.2, 1.3 + r() * 0.2, y * h - 0.12, y * h + 0.1, -0.1, 0.1); }
  }
  K.done();
  if (o.wall !== false) stoneWall(b, lie, [s.xz(-1.1, c), s.xz(-a, c), s.xz(-a, -c), s.xz(a, -c), s.xz(a, c), s.xz(1.1, c)], { mortared: true, h: o.h ?? 3, color: o.wall ?? P.brickRed, coping: P.limestone });
}

/**
 * A formal garden in compartments: box hedges in patterns on gravel, clipped cones at the corners and a fountain in the
 * middle. `style`: 'knot' (Tudor interlaced squares), 'broderie' (French scrolls of box on coloured gravel) or 'italian'
 * (plain hedged quarters with lemon pots). 1,300 to 2,300 triangles for 28 × 24 m.
 */
export function parterre(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 30, d = 24, o: { seed?: number; style?: 'knot' | 'broderie' | 'italian'; fountain?: boolean; gravel?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), style = o.style ?? 'broderie', [a, c] = [w / 2, d / 2], BOX = K.of(0x58784a), q = 2.2;
  drape(K.of(o.gravel ?? 0xd6c8a6), s, -a, a, -c, c, 0.05, 4);
  const strip = (pts: V2[], h = 0.45, t = 0.38) => { const way = walk(pts, 2.5); sweep(BOX, (x, z) => s.f(x, 0, z)[1], way, () => [[-t / 2, 0], [-t / 2, h], [t / 2, h], [t / 2, 0]]); };
  // (the strips are drawn in the garden's own axes and turned into place at the end)
  const first = BOX.p.length;
  const arc = (x: number, z: number, r0: number, r1: number, a0: number, a1: number, n = 10): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n, rr = r0 + ((r1 - r0) * i) / n; return [x + Math.sin(t) * rr, z + Math.cos(t) * rr]; });
  const cones: V2[] = [];
  const beds: [number, number, number, number][] = [];
  for (const mx of [-1, 1]) for (const mz of [-1, 1]) {
    const x0 = q, x1 = a - 1.2, z0 = q, z1 = c - 1.2, hw = (x1 - x0) / 2, hd = (z1 - z0) / 2, cx = x0 + hw, cz = z0 + hd, at2 = ([x, z]: V2): V2 => [x * mx, z * mz];
    strip(([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]] as V2[]).map(at2));
    beds.push([cx * mx, cz * mz, hw - 0.5, hd - 0.5]);
    for (const p of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as V2[]) cones.push(at2(p));
    if (style === 'broderie') for (const e of [-1, 1]) {
      const R = Math.min(hw, hd) * 0.55;
      strip(arc(cx + e * hw * 0.42, cz, R, R * 0.2, e > 0 ? 0 : Math.PI, (e > 0 ? 0 : Math.PI) + 8, 16).map(at2), 0.3, 0.28);
      strip(arc(cx, cz + e * hd * 0.1, R * 1.25, R * 0.9, e > 0 ? -1.1 : 2.05, e > 0 ? 1.1 : 4.25, 8).map(at2), 0.3, 0.28);
    } else if (style === 'knot') {
      const k = Math.min(hw, hd) - 0.9;
      strip(([[cx, cz - k], [cx + k, cz], [cx, cz + k], [cx - k, cz], [cx, cz - k]] as V2[]).map(at2), 0.36, 0.3);
      strip(arc(cx, cz, k * 0.62, k * 0.62, 0, TAU, 14).map(at2), 0.36, 0.3);
      for (const e of [-1, 1]) strip(([[cx - k, cz + e * k * 0.5], [cx + k, cz + e * k * 0.5]] as V2[]).map(at2), 0.36, 0.3);
    }
  }
  // turn the strips: local x, z to the world (their heights are right already)
  for (let i = first; i < BOX.p.length; i += 3) { const [x, z] = s.xz(BOX.p[i], BOX.p[i + 2]); BOX.p[i] = x; BOX.p[i + 2] = z; }
  for (const [x, z, hw, hd] of beds) {
    if (style === 'italian') { drape(K.of(LAWN), s, x - hw, x + hw, z - hd, z + hd, 0.08, 4); const e = s.f(x, 0, z); turn(K.of(0xb5735a), [[0.28, 0], [0.42, 0.6], [0.36, 0.6]], 8, e[0], e[2], e[1]); leaves(K.of(0x5b8a3c), K.r, [e[0], e[1] + 1.25, e[2]], 0.6, 0.65, 6); }
    else if (style === 'broderie') drape(K.of(K.pick([0xb86f55, 0xc98f74])), s, x - hw, x + hw, z - hd, z + hd, 0.08, 4);
    else for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = s.f(x + dx * hw * 0.72, 0.1, z + dz * hd * 0.72); leaves(K.of(K.pick(FLOWERS)), K.r, [p[0], p[1] + 0.12, p[2]], 0.6, 0.3, 6); }
  }
  for (const [x, z] of cones) { const e = s.f(x, 0, z); turn(BOX, [[0.42, 0], [0.42, 0.3], [0, 1.7]], 6, e[0], e[2], e[1]); }
  if (o.fountain !== false) {
    const e = s.f(0, 0, 0), S = K.of(0xcfc8b8), W = K.of(0x6fa3ad);
    turn(S, [[1.75, -0.1], [1.75, 0.5], [1.5, 0.5], [1.5, 0.3]], 12, e[0], e[2], e[1]); turn(W, [[1.5, 0.36], [0, 0.36]], 12, e[0], e[2], e[1]);
    turn(S, [[0.24, 0.3], [0.14, 1.1], [0.65, 1.35], [0.6, 1.42], [0, 1.36]], 8, e[0], e[2], e[1]); turn(K.of(0xdfecec), [[0.09, 1.4], [0.05, 2.1], [0, 2.2]], 5, e[0], e[2], e[1]);
  }
  K.done();
}

// ------------------------------------------------------------------ trees in number

/** An orchard in rows, on mown or grazed grass. `kind` any small tree (default apple); `gap` between trees (default 6 m). 30 triangles a tree. */
export function orchard(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 40, d = 30, o: { seed?: number; kind?: SmallTree; gap?: number; h?: number; color?: number; quincunx?: boolean; miss?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), g = o.gap ?? 6, n = Math.max(1, Math.floor(w / g)), m = Math.max(1, Math.floor(d / g)), { r } = K;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n - (o.quincunx && j % 2 ? 1 : 0); i++) {
    if (r() < (o.miss ?? 0.05)) continue;
    plant(K, o.kind ?? 'apple', s.f((i - n / 2 + (o.quincunx && j % 2 ? 0.5 : 0)) * g + (r() - 0.5) * 0.5, 0, (j - m / 2) * g + (r() - 0.5) * 0.5), (o.h ?? 4.4) * K.range(0.8, 1.15), o.color);
  }
  K.done();
}

/** A vineyard: rows along Z, `gap` apart, trained on stakes and wires (`style: 'row'`), as single bushes ('bush', the ancient and southern way), or high between small trees ('tree', as in old Italy). 4 triangles a metre of row; 20 a bush. */
export function vineyard(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 36, d = 30, o: { seed?: number; style?: 'row' | 'bush' | 'tree'; gap?: number; color?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, style = o.style ?? 'row', gap = o.gap ?? (style === 'tree' ? 6 : style === 'bush' ? 1.9 : 2.2), n = Math.max(1, Math.floor(w / gap)), c = o.color ?? 0x6f9145, V3 = [K.of(c), K.of(tint(c, -0.03)), K.of(tint(c, 0.03))], W = K.of(0x7a6750);
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * gap;
    if (style === 'bush') { for (let z = -d / 2; z <= d / 2; z += gap) if (r() > 0.04) { const p = s.f(x + (r() - 0.5) * 0.2, 0, z + (r() - 0.5) * 0.2); leaves(K.pick(V3), r, [p[0], p[1] + 0.48, p[2]], 0.5, 0.42, 5, 0.45); } continue; }
    if (style === 'tree') {
      for (let z = -d / 2; z <= d / 2; z += 6) { const p = s.f(x, 0, z); plant(K, 'apple', p, 4.2, 0x6c8c48); if (z + 6 <= d / 2) for (const k of [0, 1]) { const [y0, y1] = [2, 1.45 + r() * 0.2], a = k ? 3 : 0, b2 = k ? 6 : 3, [ya, yb] = k ? [y1, y0] : [y0, y1]; for (const q of [-0.16, 0.16]) K.pick(V3).quad(s.f(x + q, ya - 0.4, z + a), s.f(x + q, yb - 0.45, z + b2), s.f(x, yb, z + b2), s.f(x, ya, z + a)); } }
      continue;
    }
    const m = Math.max(1, Math.round(d / 3));
    let y0 = 1.25, g0 = 0.26;
    for (let j = 0; j < m; j++) {
      const z0 = -d / 2 + (d * j) / m, z1 = z0 + d / m, y1 = 1.15 + r() * 0.3, g1 = 0.2 + r() * 0.14, T = K.pick(V3);
      const e = (u: number, y: number, z: number) => s.f(x + u, y, z);
      T.quad(e(-g0, 0.5, z0), e(-g1, 0.5, z1), e(-g1 * 0.5, y1, z1), e(-g0 * 0.5, y0, z0));
      T.quad(e(g1, 0.5, z1), e(g0, 0.5, z0), e(g0 * 0.5, y0, z0), e(g1 * 0.5, y1, z1));
      T.quad(e(-g0 * 0.5, y0, z0), e(-g1 * 0.5, y1, z1), e(g1 * 0.5, y1, z1), e(g0 * 0.5, y0, z0));
      if (j % 2 === 0) { const q = s.f(x, 0, z0); limb(W, [q[0], q[1] - 0.1, q[2]], [q[0], q[1] + 1.55, q[2]], 0.035, 0.03, 3); }
      for (const t of [0.3, 0.75]) { const q = s.f(x, 0, z0 + (z1 - z0) * t); W.tri([q[0] - 0.05, q[1], q[2]], [q[0] + 0.05, q[1], q[2]], [q[0], q[1] + 0.6, q[2]]); }
      y0 = y1; g0 = g1;
    }
  }
  K.done();
}

/** A small wood: tall trees within an uneven oval of w × d, lower ones and bushes at its edge. One tree to `room` square metres (default 26); 60 triangles a tree. */
export function copse(b: Builder, lie: Lie, at: XZ, w = 36, d = 28, o: { seed?: number; yaw?: number; kinds?: SmallTree[]; h?: number; room?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, o.yaw ?? 0), { r } = K, n = Math.round((Math.PI * w * d) / 4 / (o.room ?? 26)), got: V2[] = [], phase = r() * TAU;
  for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
    const a = r() * TAU, t = Math.sqrt(r()), e = 0.86 + 0.14 * Math.sin(a * 3 + phase), x = Math.sin(a) * t * e * (w / 2), z = Math.cos(a) * t * e * (d / 2);
    if (got.some(([p, q]) => (p - x) ** 2 + (q - z) ** 2 < (o.room ?? 26) * 0.32)) continue;
    got.push([x, z]);
    i++;
    const rim = t > 0.82;
    if (rim && r() < 0.5) plant(K, 'bush', s.f(x, 0, z), K.range(1.4, 2.6));
    else plant(K, K.pick(o.kinds ?? ['tall', 'round', 'tall', 'birch']), s.f(x, 0, z), (o.h ?? 12) * (rim ? K.range(0.55, 0.85) : K.range(0.85, 1.2)));
  }
  K.done();
}

// ------------------------------------------------------------------ parks and play

/** An ornamental pond with a stone or planted edge, standing a hand above the ground. About 360 triangles, 200 with a stone edge. */
export function gardenPond(b: Builder, lie: Lie, at: XZ, rx = 6, rz = 4, o: { seed?: number; yaw?: number; edge?: 'stone' | 'reed'; lilies?: boolean } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, o.yaw ?? 0), { r } = K, seg = 18, ph = r() * TAU, nat = o.edge !== 'stone', wob = (k: number) => (nat ? 1 + 0.14 * Math.sin((k / seg) * TAU * 2 + ph) + 0.07 * Math.sin((k / seg) * TAU * 3 - ph) : 1);
  const flat: Spot = { ...s, f: (x, y, z) => { const [px, pz] = s.xz(x, z); return [px, lie(at[0], at[1]) + y, pz]; } };
  drapeRound(K.of(nat ? 0x7f8a55 : 0xb9b09c), flat, 0, 0, rx + 0.45, rz + 0.45, 0.1, seg, wob);
  drapeRound(K.of(0x4a7c8b), flat, 0, 0, rx, rz, 0.13, seg, wob);
  const edge = (k: number, t: number, y = 0.1) => flat.f(Math.sin((k / seg) * TAU) * rx * wob(k) * t, y, Math.cos((k / seg) * TAU) * rz * wob(k) * t);
  if (nat) for (let k = 0; k < seg; k++) if (Math.sin((k / seg) * TAU * 2 + ph * 2) > 0.1) for (let i = 0; i < 3; i++) blades(K.of(K.pick([0x7f9a4f, 0x8ea65a])), r, edge(k, 0.9 + r() * 0.12), K.range(0.7, 1.4), 0.3, 5);
  if (o.lilies !== false) for (let i = 0; i < 9; i++) pad(K, edge(Math.floor(r() * 4) + 3, 0.35 + r() * 0.45, 0.16), K.range(0.2, 0.36));
  K.done();
}

/** A bandstand: eight iron columns on a stone drum under a swept roof, with steps at +Z. About 370 triangles. */
export function bandstand(b: Builder, lie: Lie, at: XZ, yaw = 0, o: { r?: number; roof?: number; iron?: number } = {}) {
  const K = kitbag(b, at), s = spot(lie, at, yaw), R = o.r ?? 3.6, f = s.on(0, 0, 0, R), e = f(0, 0, 0), I = K.of(o.iron ?? 0x3f6a58);
  turn(K.of(0xb0a48e), [[R + 0.25, -0.5], [R + 0.25, 0.8], [R + 0.12, 0.95], [0, 0.95]], 8, e[0], e[2], e[1]);
  for (let k = 0; k < 8; k++) {
    const a = yaw + ((k + 0.5) / 8) * TAU, n = yaw + ((k + 1.5) / 8) * TAU, p = (t: number, rr: number, y: number): V => [e[0] + Math.sin(t) * rr, e[1] + y, e[2] + Math.cos(t) * rr];
    limb(I, p(a, R, 0.95), p(a, R, 3.7), 0.06, 0.05, 5);
    I.quad(p(a, R, 3.45), p(n, R, 3.45), p(n, R, 3.75), p(a, R, 3.75));
    if (k !== 7) for (const y of [1.15, 1.85]) I.quad(p(a, R, y), p(n, R, y), p(n, R, y + 0.06), p(a, R, y + 0.06));
    if (k !== 7) for (let i = 1; i < 6; i++) { const q = (t: number, y: number): V => { const u = p(a, R, y), v = p(n, R, y); return [u[0] + (v[0] - u[0]) * t, u[1], u[2] + (v[2] - u[2]) * t]; }; I.quad(q(i / 6 - 0.01, 1.15), q(i / 6 + 0.01, 1.15), q(i / 6 + 0.01, 1.9), q(i / 6 - 0.01, 1.9)); }
  }
  turn(K.of(o.roof ?? 0x6f8f86), [[R + 0.55, 3.62], [R + 0.5, 3.75], [R * 0.55, 4.45], [R * 0.2, 5.3], [0.12, 5.5]], 8, e[0], e[2], e[1]);
  turn(I, [[0.1, 5.45], [0.2, 5.75], [0.06, 5.95], [0, 6.5]], 6, e[0], e[2], e[1]);
  for (let i = 0; i < 4; i++) tbox(K.of(0xa89c86), f, -1, 1, -0.3, 0.76 - i * 0.2, R * 0.9, R + 0.5 + i * 0.32, true, false);
  K.done();
}

/** A children's playground: swings, a slide, a see-saw and a roundabout on soft ground, inside a low rail; from about 1990 a climbing tower in bright colours. About 1,000 triangles on 16 × 12 m. */
export function playground(b: Builder, lie: Lie, at: XZ, yaw = 0, o: { year?: number; seed?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), modern = (o.year ?? 2000) >= 1990, M = K.of(modern ? 0xc8402f : 0x58705f), N = K.of(modern ? 0x2f6fa8 : 0x58705f), Y = K.of(modern ? 0xe3b23a : 0x8d7350);
  drape(K.of(modern ? 0xa9745a : 0xb9a888), s, -8, 8, -6, 6, 0.06, 4);
  const sw = s.on(-4, -2.6);
  for (const x of [-2.2, 2.2]) for (const z of [-0.9, 0.9]) limb(M, sw(x, 0, z), sw(x, 2.5, 0), 0.05, 0.05, 4);
  limb(M, sw(-2.2, 2.5, 0), sw(2.2, 2.52, 0), 0.05, 0.05, 4);
  for (const x of [-1.1, 1.1]) { const k = x > 0 ? 0.35 : -0.1; for (const q of [-0.22, 0.22]) K.of(0x8c9296).quad(sw(x + q, 0.5, k), sw(x + q + 0.025, 0.5, k), sw(x + q + 0.025, 2.5, 0), sw(x + q, 2.5, 0)); tbox(Y, sw, x - 0.25, x + 0.25, 0.46, 0.5, k - 0.1, k + 0.1); }
  const sl = s.on(3.6, -2.2);
  for (const x of [-0.3, 0.3]) { limb(N, sl(x, 0, -1.6), sl(x, 2, -0.9), 0.04, 0.04, 4); limb(N, sl(x, 0, -0.3), sl(x, 1.95, -0.3), 0.04, 0.04, 4); }
  for (let i = 1; i < 6; i++) tbox(N, sl, -0.3, 0.3, i * 0.33, i * 0.33 + 0.04, -1.6 + i * 0.116 - 0.05, -1.6 + i * 0.116 + 0.05);
  const C = K.of(modern ? 0xe3b23a : 0xaeb5b6);
  C.quad(sl(-0.28, 1.95, -0.9), sl(0.28, 1.95, -0.9), sl(0.28, 1.95, -0.2), sl(-0.28, 1.95, -0.2));
  C.quad(sl(-0.28, 1.95, -0.2), sl(0.28, 1.95, -0.2), sl(0.28, 0.4, 2.5), sl(-0.28, 0.4, 2.5));
  C.quad(sl(-0.28, 0.4, 2.5), sl(0.28, 0.4, 2.5), sl(0.28, 0.3, 3.2), sl(-0.28, 0.3, 3.2));
  for (const x of [-0.28, 0.28]) M.quad(sl(x, 1.95, -0.2), sl(x, 0.4, 2.5), sl(x, 0.62, 2.5), sl(x, 2.2, -0.2));
  const se = s.on(-4, 3); tbox(M, se, -0.12, 0.12, 0, 0.55, -0.2, 0.2);
  { const q = (z: number, x: number, y: number): V => se(x, 0.58 + z * 0.17 + y, z); Y.quad(q(-1.9, -0.13, 0), q(-1.9, 0.13, 0), q(1.9, 0.13, 0), q(1.9, -0.13, 0)); Y.quad(q(-1.9, -0.13, -0.07), q(-1.9, 0.13, -0.07), q(1.9, 0.13, -0.07), q(1.9, -0.13, -0.07)); for (const x of [-0.13, 0.13]) Y.quad(q(-1.9, x, 0), q(1.9, x, 0), q(1.9, x, -0.07), q(-1.9, x, -0.07)); }
  const ro = s.f(0.4, 0, 3); turn(N, [[1.25, 0.15], [1.25, 0.28], [0, 0.3]], 10, ro[0], ro[2], ro[1]);
  for (let k = 0; k < 4; k++) { const t = (k / 4) * TAU, p = (rr: number, y: number): V => [ro[0] + Math.sin(t) * rr, ro[1] + y, ro[2] + Math.cos(t) * rr]; limb(M, p(1.05, 0.28), p(1.05, 1.05), 0.03, 0.03, 3); M.quad(p(0, 0.98), p(1.05, 1), p(1.05, 1.05), p(0, 1.05)); }
  if (modern) {
    const t = s.on(4.8, 3);
    for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) post(Y, t, x, z, 2.9, 0.12);
    tbox(N, t, -0.95, 0.95, 1.3, 1.4, -0.95, 0.95);
    for (const q of [-1, 1]) { tbox(M, t, q * 0.92 - 0.03, q * 0.92 + 0.03, 1.4, 2, -0.9, 0.9); N.quad(t(-1.1, 2.85, q * 1.1), t(1.1, 2.85, q * 1.1), t(0, 3.75, 0), t(0, 3.75, 0)); N.tri(t(q * 1.1, 2.85, -1.1), t(q * 1.1, 2.85, 1.1), t(0, 3.75, 0)); }
    for (let i = 0; i < 5; i++) for (const q of [0, 1]) K.of(0xd6cfbe).quad(q ? t(-0.8 + i * 0.4, 0, 2) : t(-0.8, i * 0.29, 2 - i * 0.23), q ? t(-0.76 + i * 0.4, 0, 2) : t(0.8, i * 0.29, 2 - i * 0.23), q ? t(-0.76 + i * 0.4, 1.4, 0.95) : t(0.8, i * 0.29 + 0.04, 2 - i * 0.23), q ? t(-0.8 + i * 0.4, 1.4, 0.95) : t(-0.8, i * 0.29 + 0.04, 2 - i * 0.23));
  }
  seat(K, s.on(0, -5.2), 1.8);
  K.done();
  fence(b, lie, 'rail', [s.xz(-1, 6.3), s.xz(-8.3, 6.3), s.xz(-8.3, -6.3), s.xz(8.3, -6.3), s.xz(8.3, 6.3), s.xz(1, 6.3)], { h: 0.95, color: modern ? 0x4b7a5a : 0x6c7f70 });
}

/**
 * A public park inside railings or a hedge: winding gravel walks from the gates at the middle of each side, lawns, beds
 * of bedding plants, seats, big trees, and as its size and year allow a pond, a bandstand (1860 on) and a playground
 * (1920 on). About 10,000 triangles for 70 × 50 m.
 */
export function park(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 70, d = 50, o: { year?: number; seed?: number; edge?: 'iron' | 'hedge' | false; pond?: boolean; bandstand?: boolean; playground?: boolean; trees?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, [a, c] = [w / 2, d / 2], year = o.year ?? 1900, big = w * d > 1800;
  drape(K.of(LAWN), s, -a, a, -c, c, 0.04, 5);
  const busy: [number, number, number][] = [[0, 0, 7]];
  const PATH = K.of(GRAVEL);
  const walkway = (pts: V2[], half = 1.3) => {
    const way = walk(pts, 2.6);
    for (let i = 0; i + 1 < way.length; i++) { const [p, q] = [way[i], way[i + 1]]; PATH.quad(s.f(p.x - p.nx * half, 0.08, p.z - p.nz * half), s.f(q.x - q.nx * half, 0.08, q.z - q.nz * half), s.f(q.x + q.nx * half, 0.08, q.z + q.nz * half), s.f(p.x + p.nx * half, 0.08, p.z + p.nz * half)); busy.push([p.x, p.z, 2.2]); }
  };
  const bow = (p: V2, q: V2, k: number): V2[] => Array.from({ length: 11 }, (_, i) => { const t = i / 10, v = Math.sin(t * Math.PI) * k; return [p[0] + (q[0] - p[0]) * t + v * (q[1] - p[1]) * 0.14, p[1] + (q[1] - p[1]) * t - v * (q[0] - p[0]) * 0.14]; });
  drapeRound(PATH, s, 0, 0, 6.5, 6.5, 0.085, 18);
  for (const [x, z] of [[a, 0], [-a, 0], [0, c], [0, -c]]) { const l = Math.hypot(x, z); walkway(bow([(x / l) * 6.2, (z / l) * 6.2], [x, z], r() < 0.5 ? 1 : -1)); }
  // a walk round the whole, a little way in from the edge
  walkway(Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * TAU, u = Math.sin(t), v = Math.cos(t), k = 0.9 / Math.max(Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6, 0.01) ** (1 / 2.6); return [u * k * (a - 2), v * k * (c - 2)]; }), 1.1);
  const parts: (() => void)[] = [];
  const quarter = (x: number, z: number, rr: number) => { busy.push([x, z, rr]); return s.xz(x, z); };
  if (o.pond ?? big) { const p = quarter(-a * 0.48, -c * 0.45, Math.min(a, c) * 0.42); parts.push(() => gardenPond(b, lie, p, Math.min(a, c) * 0.36, Math.min(a, c) * 0.24, { yaw, seed: o.seed })); }
  if ((o.playground ?? (big && year >= 1920)) && a > 20) { const p = quarter(a * 0.5, c * 0.46, 11); parts.push(() => playground(b, lie, p, yaw, { year })); }
  if (o.bandstand ?? (year >= 1860 && big)) parts.push(() => bandstand(b, lie, at, yaw, {}));
  else { const e = s.f(0, 0, 0); turn(K.of(0xb9b09c), [[2.1, 0], [2.1, 0.5], [1.85, 0.5], [1.85, 0.3]], 12, e[0], e[2], e[1]); turn(K.of(0x6fa3ad), [[1.85, 0.36], [0, 0.36]], 12, e[0], e[2], e[1]); turn(K.of(0xb9b09c), [[0.3, 0.3], [0.18, 1.3], [0.8, 1.55], [0, 1.5]], 8, e[0], e[2], e[1]); }
  // beds of bedding plants round the middle, and seats between them
  for (let k = 0; k < 4; k++) {
    const t = ((k + 0.5) / 4) * TAU, x = Math.sin(t) * 9.6, z = Math.cos(t) * 9.6;
    busy.push([x, z, 3]);
    drapeRound(K.of(SOIL), s, x, z, 2.1, 2.1, 0.12, 12);
    const two = [K.pick(FLOWERS), K.pick(FLOWERS)];
    for (let i = 0; i < 19; i++) { const q = i ? (i < 7 ? 0.8 : 1.6) : 0, u = i * (i < 7 ? 1.047 : 0.5236) + 0.3, p = s.f(x + Math.sin(u) * q, 0.1, z + Math.cos(u) * q); leaves(K.of(i < 7 ? two[0] : two[1]), r, [p[0], p[1] + 0.16, p[2]], 0.4, 0.28, 4); }
    const q = ((k + 0.1) / 4) * TAU + 0.35; seat(K, s.on(Math.sin(q) * 6, Math.cos(q) * 6, q + Math.PI));
  }
  const n = o.trees ?? Math.round((w * d) / 130);
  for (let i = 0, k = 0; i < n && k < n * 12; k++) {
    const x = K.range(-a + 2.5, a - 2.5), z = K.range(-c + 2.5, c - 2.5);
    if (busy.some(([p, q, rr]) => (p - x) ** 2 + (q - z) ** 2 < (rr + 1) ** 2)) continue;
    busy.push([x, z, 3.2]); i++;
    plant(K, K.pick(['tall', 'round', 'plane', 'tall', 'conifer', 'birch']), s.f(x, 0, z), K.range(7, 13));
  }
  K.done();
  for (const f of parts) f();
  if (o.edge === false) return;
  for (const q of [[[2, c], [a, c], [a, 2]], [[a, -2], [a, -c], [2, -c]], [[-2, -c], [-a, -c], [-a, -2]], [[-a, 2], [-a, c], [-2, c]]] as V2[][]) { const line = q.map(([x, z]) => s.xz(x, z)); if (o.edge === 'hedge') hedge(b, lie, line, { clipped: true, h: 1.4, w: 0.9 }); else fence(b, lie, 'iron', line); }
}

export type Sport = 'football' | 'rugby' | 'cricket' | 'tennis' | 'baseball' | 'basketball' | 'athletics' | 'bowls';
const COURT: Record<Sport, [number, number, number]> = { football: [64, 100, LAWN], rugby: [68, 110, LAWN], cricket: [100, 110, LAWN], tennis: [18, 36, 0x5f7f6c], baseball: [80, 80, LAWN], basketball: [15, 28, 0x8a5a48], athletics: [84, 160, 0xb0593f], bowls: [36, 36, 0x8cb05f] };

/** A playing field, its length along Z, marked out and with its goals, nets or wickets. `scale` shrinks it for a village or school. 250 to 1,300 triangles. */
export function sportsGround(b: Builder, lie: Lie, sport: Sport, at: XZ, yaw = 0, o: { scale?: number; stand?: boolean; lights?: boolean } = {}) {
  const K = kitbag(b, at), k = o.scale ?? 1, base = spot(lie, at, yaw), s: Spot = { f: (x, y, z) => base.f(x * k, y, z * k), xz: (x, z) => base.xz(x * k, z * k), on: (x, z, t, r) => base.on(x * k, z * k, t, r) };
  const [w, d, c] = COURT[sport], [a, e] = [w / 2, d / 2], W = K.of(0xeeeee6), m = 2.5 / k, t = 0.07 / k;
  const bar = (x0: number, z0: number, x1: number, z1: number) => { const way = walk([[x0, z0], [x1, z1]], 7 / k); for (let i = 0; i + 1 < way.length; i++) { const [p, q] = [way[i], way[i + 1]]; W.quad(s.f(p.x - p.nx * t, 0.1, p.z - p.nz * t), s.f(q.x - q.nx * t, 0.1, q.z - q.nz * t), s.f(q.x + q.nx * t, 0.1, q.z + q.nz * t), s.f(p.x + p.nx * t, 0.1, p.z + p.nz * t)); } };
  const ring = (x: number, z: number, r: number, a0 = 0, a1 = TAU, n = 20) => { for (let i = 0; i < n; i++) { const p = (j: number, rr: number) => { const u = a0 + ((a1 - a0) * j) / n; return s.f(x + Math.sin(u) * rr, 0.1, z + Math.cos(u) * rr); }; W.quad(p(i, r - t), p(i, r + t), p(i + 1, r + t), p(i + 1, r - t)); } };
  const box = (x0: number, z0: number, x1: number, z1: number) => { bar(x0, z0, x1, z0); bar(x0, z1, x1, z1); bar(x0, z0, x0, z1); bar(x1, z0, x1, z1); };
  if (sport === 'cricket' || sport === 'athletics') drapeRound(K.of(c), s, 0, 0, a, e, 0.06, 28, sport === 'athletics' ? (i) => { const u = (i / 28) * TAU, q = Math.abs(Math.sin(u)) ** 3 + Math.abs(Math.cos(u)) ** 3; return 0.94 / q ** (1 / 3); } : undefined);
  else if (sport === 'football' || sport === 'rugby' || sport === 'bowls') { const n = 10, B = [K.of(c), K.of(tint(c, 0.022))]; for (let i = 0; i < n; i++) drape(B[i % 2], s, -a - m, a + m, -e - m + ((d + 2 * m) * i) / n, -e - m + ((d + 2 * m) * (i + 1)) / n, 0.06, 9 / k); }
  else drape(K.of(c), s, -a - m * 0.5, a + m * 0.5, -e - m * 0.5, e + m * 0.5, 0.06, 7 / k);
  const goal = (z: number, gw: number, gh: number, net = true) => { const f = s.on(0, z, z > 0 ? Math.PI : 0), q = (gw / 2) * k; for (const x of [-q, q]) { limb(W, f(x, 0, 0), f(x, gh, 0), 0.06, 0.06, 4); if (net) limb(W, f(x, gh, 0), f(x, 0, -1.6), 0.03, 0.03, 3); } limb(W, f(-q, gh, 0), f(q, gh + 0.01, 0), 0.06, 0.06, 4); if (net) for (let i = 0; i <= 8; i++) { const x = -q + (2 * q * i) / 8; K.of(0xd7dad6).quad(f(x, gh, 0), f(x + 0.02, gh, 0), f(x + 0.02, 0, -1.6), f(x, 0, -1.6)); } };
  switch (sport) {
    case 'football': box(-a, -e, a, e); bar(-a, 0, a, 0); ring(0, 0, 9.15); for (const q of [-1, 1]) { const z = q * e; box(-20.15, Math.min(z, z - q * 16.5), 20.15, Math.max(z, z - q * 16.5)); box(-9.15, Math.min(z, z - q * 5.5), 9.15, Math.max(z, z - q * 5.5)); goal(z, 7.32, 2.44); } break;
    case 'rugby': box(-a, -e, a, e); for (const z of [-50, -28, 0, 28, 50]) bar(-a, z, a, z); for (const q of [-1, 1]) { const f = s.on(0, q * 50); for (const x of [-2.8, 2.8]) limb(W, f(x, 0, 0), f(x, 9, 0), 0.08, 0.05, 4); limb(W, f(-2.8, 3, 0), f(2.8, 3.01, 0), 0.06, 0.06, 4); } break;
    case 'bowls': box(-a + 1, -e + 1, a - 1, e - 1); break;
    case 'cricket': drape(K.of(0xa9a765), s, -1.6, 1.6, -11, 11, 0.09, 6 / k); ring(0, 0, a * 0.94, 0, TAU, 40); for (const z of [-10, 10]) { const f = s.on(0, z); for (const x of [-0.11, 0, 0.11]) post(K.of(0xd9c08a), f, x, 0, 0.72, 0.04, 0); } break;
    case 'athletics': drape(K.of(LAWN), s, -a * 0.62, a * 0.62, -e * 0.62, e * 0.62, 0.09, 9 / k); for (let i = 0; i < 4; i++) { const q = 0.76 + i * 0.06; for (const x of [-1, 1]) bar(x * a * q * 0.94, -e * 0.45, x * a * q * 0.94, e * 0.45); } break;
    case 'baseball': {
      // home plate at +Z, the diamond turned on its corner
      const D = K.of(0xb58a5e), h = e - 12, q = 19.4, f4: V2[] = [[0, h], [q, h - q], [0, h - 2 * q], [-q, h - q]];
      drapePoly(D, s, [[0, h + 5], [q + 9, h - q - 4], [q * 0.55, h - 2 * q - 7], [-q * 0.55, h - 2 * q - 7], [-q - 9, h - q - 4]], 0.09); drapePoly(K.of(LAWN), s, [[0, h - 4], [q - 4, h - q], [0, h - 2 * q + 4], [-q + 4, h - q]], 0.12); drapeRound(D, s, 0, h - q, 2.6, 2.6, 0.2, 10);
      for (const [x, z] of f4) drapePoly(W, s, [[x - 0.35, z], [x, z + 0.35], [x + 0.35, z], [x, z - 0.35]], 0.16);
      bar(1, h - 1, a, h - a); bar(-1, h - 1, -a, h - a); break;
    }
    case 'tennis': for (const z of [0]) { box(-5.49, -11.89 + z, 5.49, 11.89 + z); for (const x of [-4.11, 4.11]) bar(x, -11.89, x, 11.89); for (const q of [-6.4, 6.4]) bar(-4.11, q, 4.11, q); bar(0, -6.4, 0, 6.4); const f = s.on(0, z); for (const x of [-6.4 * k, 6.4 * k]) post(K.of(0x3f4a46), f, x, 0, 1.07, 0.08); K.of(0x3c4644).quad(f(-6.4 * k, 0.15, 0), f(6.4 * k, 0.15, 0), f(6.4 * k, 0.95, 0), f(-6.4 * k, 0.95, 0)); W.quad(f(-6.4 * k, 0.95, 0.01), f(6.4 * k, 0.95, 0.01), f(6.4 * k, 1.03, 0.01), f(-6.4 * k, 1.03, 0.01)); } break;
    case 'basketball': box(-a + 0.5, -e + 0.5, a - 0.5, e - 0.5); bar(-a + 0.5, 0, a - 0.5, 0); ring(0, 0, 1.8, 0, TAU, 14); for (const q of [-1, 1]) { box(-2.45, Math.min(q * (e - 0.5), q * (e - 6.3)), 2.45, Math.max(q * (e - 0.5), q * (e - 6.3))); ring(0, q * (e - 1.6), 6.75, q > 0 ? Math.PI / 2 : -Math.PI / 2, q > 0 ? Math.PI * 1.5 : Math.PI / 2, 14); const f = s.on(0, q * (e + 0.3), q > 0 ? Math.PI : 0); limb(K.of(0x4b5256), f(0, 0, 0), f(0, 3.2, 0.9), 0.09, 0.07, 4); tbox(W, f, -0.9, 0.9, 2.9, 3.95, 0.95, 1); const g = f(0, 3.05, 1.28); turn(K.of(0xd0602f), [[0.23, 0], [0.24, 0.04]], 8, g[0], g[2], g[1]); } break;
  }
  if (o.stand) { const f = s.on(a + 7 / k, 0, -Math.PI / 2, 3), L = Math.min(36, d * 0.5) / 2; for (let i = 0; i < 5; i++) { tbox(K.of(0xa7a399), f, -L, L, -0.4, 0.5 + i * 0.45, 1.6 - i * 0.85, 2.45 - i * 0.85, true, false); tbox(K.of(i % 2 ? 0x3f6a8c : 0x49749a), f, -L + 0.2, L - 0.2, 0.5 + i * 0.45, 0.62 + i * 0.45, 1.7 - i * 0.85, 2.05 - i * 0.85, false, false); } tbox(K.of(0x7f8f96), f, -L, L, 4.9, 5.05, -2.6, 2.6); tbox(K.of(0x8c9a9f), f, -L, L, -0.3, 4.9, -2.5, -2.35); for (let x = -L + 0.3; x <= L; x += (2 * L - 0.6) / 4) post(K.of(0x5b666b), f, x, 2.3, 4.9, 0.14); }
  if (o.lights) for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) { const f = s.on(x * (a + 4 / k), z * e, x > 0 ? -Math.PI / 2 : Math.PI / 2); post(K.of(0x8a9296), f, 0, 0, 14, 0.25); tbox(K.of(0xdfe2dd), f, -1.1, 1.1, 13.4, 14.7, 0.1, 0.35); }
  K.done();
  if (sport === 'tennis') fence(b, lie, 'mesh', [s.xz(-a - 1, -e - 1), s.xz(a + 1, -e - 1), s.xz(a + 1, e + 1), s.xz(-a - 1, e + 1)], { closed: true, h: 3, color: 0x4f6a5c, gaps: [[a, 1.2]] });
  if (sport === 'cricket') fence(b, lie, 'wire', Array.from({ length: 28 }, (_, i): XZ => s.xz(Math.sin((i / 28) * TAU) * (a + 1), Math.cos((i / 28) * TAU) * (e + 1))), { closed: true, h: 0.8, color: 0xeeeee6, gaps: [[10, 3]] });
}

/**
 * A burial ground in rows facing +Z. `style`: 'churchyard' (leaning headstones, a yew, mounds), 'victorian' (crosses,
 * obelisks, ledger stones, cypress or conifers and a main walk), 'lawn' (low even stones) or 'war' (rows of white
 * stones and a cross). Walls and gates are left to `stoneWall` and `fence`. 15 to 30 triangles a grave.
 */
export function cemetery(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 30, d = 24, o: { seed?: number; style?: 'churchyard' | 'victorian' | 'lawn' | 'war'; fill?: number; color?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, style = o.style ?? 'churchyard', old = style === 'churchyard', gx = style === 'war' ? 1.5 : old ? 2 : 2.2, gz = style === 'war' ? 2.8 : 3, [a, c] = [w / 2, d / 2], stones = o.color !== undefined ? [o.color, tint(o.color, -0.05), tint(o.color, 0.04)] : style === 'war' ? [0xebe8dd] : style === 'victorian' ? [0xcfcabc, 0xa8a69c, 0x8a8680, 0x5a5c5e] : style === 'lawn' ? [0x77787a, 0x9a9690, 0x4f5154] : [0xa6a08e, 0x959080, 0xb3ac97], half = old ? 0 : 1.1;
  if (!old) { drape(K.of(GRAVEL), s, -half, half, -c, c, 0.06, 4); if (style === 'victorian') drape(K.of(GRAVEL), s, -a, a, -half, half, 0.065, 4); }
  for (let z = -c + gz / 2; z < c - 0.4; z += gz) for (let x = -a + gx / 2; x < a - 0.3; x += gx) {
    if (Math.abs(x) < half + 0.7 || (style === 'victorian' && Math.abs(z) < half + 1) || r() > (o.fill ?? (old ? 0.62 : style === 'war' ? 1 : 0.84))) continue;
    const j = old ? 0.5 : 0.06, f0 = s.on(x + (r() - 0.5) * j, z + (r() - 0.5) * j, (r() - 0.5) * (old ? 0.24 : 0.02)), lean = old ? (r() - 0.5) * 0.24 : 0, tip = old ? (r() - 0.5) * 0.16 : 0, f: Frame = (u, v, q) => f0(u + v * tip, v, q + v * lean), T = K.of(K.pick(stones)), k = r();
    const slab = (hw: number, h: number, t: number, top: 'round' | 'flat' | 'point') => {
      const pts: V2[] = top === 'flat' ? [[-hw, -0.2], [hw, -0.2], [hw, h], [-hw, h]] : top === 'point' ? [[-hw, -0.2], [hw, -0.2], [hw, h * 0.86], [0, h], [-hw, h * 0.86]] : [[-hw, -0.2], [hw, -0.2], [hw, h * 0.78], [hw * 0.6, h * 0.95], [0, h], [-hw * 0.6, h * 0.95], [-hw, h * 0.78]];
      tflat(T, f, pts, t / 2); tflat(T, f, pts, -t / 2);
      for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i], pts[(i + 1) % pts.length]]; T.quad(f(p[0], p[1], t / 2), f(q[0], q[1], t / 2), f(q[0], q[1], -t / 2), f(p[0], p[1], -t / 2)); }
    };
    const kerb = () => tbox(K.of(0x9d988b), f0, -0.5, 0.5, -0.1, 0.16, 0.15, 2, true, false);
    if (style === 'war') slab(0.19, 0.82, 0.08, 'round');
    else if (style === 'lawn') { slab(0.42, 0.75, 0.13, 'flat'); if (r() < 0.3) leaves(K.of(K.pick(FLOWERS)), r, f0(0, 0.16, 0.35), 0.16, 0.16, 4); }
    else if (old) { if (k < 0.1) { tbox(T, f0, -0.45, 0.45, -0.1, 0.75, 0, 1.9, true, false); tbox(K.of(tint(stones[0], 0.04)), f0, -0.55, 0.55, 0.75, 0.87, -0.1, 2); } else slab(0.3 + r() * 0.1, 0.7 + r() * 0.5, 0.11, k < 0.6 ? 'round' : k < 0.8 ? 'point' : 'flat'); }
    else if (k < 0.3) { tbox(T, f, -0.3, 0.3, -0.1, 0.34, -0.2, 0.2); tbox(T, f, -0.08, 0.08, 0.34, 1.6, -0.07, 0.07); tbox(T, f, -0.34, 0.34, 1.08, 1.24, -0.07, 0.07); kerb(); }
    else if (k < 0.4) { const e = f0(0, 0, 0); tbox(T, f0, -0.42, 0.42, -0.1, 0.7, -0.42, 0.42, true, false); turn(T, [[0.38, 0.7], [0.24, 2.7], [0, 3]], 4, e[0], e[2], e[1]); }
    else if (k < 0.55) { tbox(T, f0, -0.5, 0.5, -0.1, 0.3, 0, 1.9, true, false); }
    else { slab(0.36, 1 + r() * 0.4, 0.13, k < 0.8 ? 'round' : 'point'); if (k < 0.72) kerb(); }
  }
  if (old) plant(K, 'bush', s.f(a * 0.55, 0, -c * 0.6), 4.5, 0x34512f);
  if (style === 'victorian') for (const q of [-1, 1]) for (let z = -c + 3; z < c - 2; z += 7.5) if (Math.abs(z) > 3) plant(K, r() < 0.7 ? 'cypress' : 'conifer', s.f(q * 1.75, 0, z), K.range(5, 7.5));
  if (style === 'war') { const f = s.on(0, -c - 1); tbox(K.of(0xddd8ca), f, -1.4, 1.4, -0.3, 0.5, -1, 1, true, false); tbox(K.of(0xddd8ca), f, -0.22, 0.22, 0.5, 5.4, -0.18, 0.18); tbox(K.of(0xddd8ca), f, -1, 1, 3.7, 4.1, -0.18, 0.18); }
  K.done();
}

// ------------------------------------------------------------------ the town's open places

/** A car park: marked bays in double rows along X with lanes between, `fill` of them taken (0..1, default 0.7), small trees and lamps in the strips. 2.5 × 5 m a bay; 120 triangles a car, 10 an empty bay. */
export function carPark(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 40, d = 32, o: { seed?: number; age?: TrafficAge; american?: boolean; fill?: number; surface?: 'tarmac' | 'gravel'; trees?: boolean } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, age = o.age ?? 'modern', bw = o.american ? 2.8 : 2.5, bl = o.american ? 5.8 : 5, tar = o.surface !== 'gravel', n = Math.floor((w - 1) / bw), W = K.of(0xe6e5de), mod = bl * 2 + 6, rows = Math.max(1, Math.floor((d + 0.5) / mod));
  drape(K.of(tar ? 0x53565a : 0xb5aa94), s, -w / 2, w / 2, -d / 2, d / 2, 0.06, 5);
  for (let k = 0; k < rows; k++) for (const q of [-1, 1]) {
    // the lane is down the middle of each module, cars nose out to both sides of it
    const zc = -d / 2 + (d * (k + 0.5)) / rows, z = zc + q * (3 + bl / 2);
    if (Math.abs(z) + bl / 2 > d / 2 + 0.3) continue;
    for (let i = 0; i <= n; i++) {
      const x = -(n * bw) / 2 + i * bw;
      if (tar) W.quad(s.f(x - 0.05, 0.1, z + bl / 2), s.f(x + 0.05, 0.1, z + bl / 2), s.f(x + 0.05, 0.1, z - bl / 2), s.f(x - 0.05, 0.1, z - bl / 2));
      if (i === n) break;
      if (o.trees !== false && tar && (i === 0 || i === n - 1)) { drape(K.of(LAWN), s, x + 0.25, x + bw - 0.25, z - bl / 2 + 0.4, z + bl / 2 - 0.4, 0.16, 6); plant(K, 'round', s.f(x + bw / 2, 0.1, z), K.range(4, 5.5)); continue; }
      if (r() > (o.fill ?? 0.7)) continue;
      const e = s.on(x + bw / 2 + (r() - 0.5) * 0.3, z + (r() - 0.5) * 0.5, (r() < 0.7 ? q > 0 : q < 0) ? 0 : Math.PI);
      vehicle(K.L, (u, v, t) => e(u, v + 0.07, t), r() < 0.07 ? 'van' : 'car', age, r, { american: o.american });
    }
  }
  if (tar) for (let k = 0; k < rows; k++) { const z = -d / 2 + (d * (k + 0.5)) / rows, f = s.on(0, z + 3 + bl); post(K.of(0x7f878b), f, 0, 0, 6, 0.14); tbox(K.of(0x7f878b), f, -0.9, 0.9, 5.95, 6.05, -0.1, 0.1); }
  K.done();
}

/** A bus stop facing the road at +Z: 'pole' (a flag on a post and a seat), 'timber' (the rustic shelters of the 1930s), 'concrete' (1950s) or 'glass' (from 1970). 30 to 120 triangles. */
export function busStop(b: Builder, lie: Lie, at: XZ, yaw = 0, o: { style?: 'pole' | 'timber' | 'concrete' | 'glass'; color?: number } = {}) {
  const K = kitbag(b, at), s = spot(lie, at, yaw), f = s.on(0, 0, 0, 1), style = o.style ?? 'glass', c = o.color ?? 0xb23a30;
  const g = s.on(2.6, 0.9); post(K.of(0x6a7074), g, 0, 0, 2.7, 0.08); tbox(K.of(c), g, 0.05, 0.5, 2.15, 2.65, -0.02, 0.02);
  if (style === 'pole') seat(K, f);
  else if (style === 'timber') { const T = K.of(0x7a5f43); tbox(T, f, -1.8, 1.8, -0.2, 2, -0.8, -0.7); for (const q of [-1, 1]) { tbox(T, f, q * 1.75 - 0.05, q * 1.75 + 0.05, -0.2, 2, -0.8, 0.4); post(T, f, q * 1.75, 0.7, 2.05, 0.12); } tbox(T, f, -1.6, 1.6, 0.42, 0.48, -0.7, -0.3); const R = K.of(0x8c5a45); for (const q of [-1, 1]) { R.quad(f(-2.05, 1.95, q * 1 - 0.05), f(2.05, 1.95, q * 1 - 0.05), f(1.5, 2.9, -0.05), f(-1.5, 2.9, -0.05)); R.tri(f(q * 2.05, 1.95, -1.05), f(q * 2.05, 1.95, 0.95), f(q * 1.5, 2.9, -0.05)); } }
  else if (style === 'concrete') { const T = K.of(0xbdb8ab); tbox(T, f, -1.9, 1.9, -0.2, 2.3, -0.8, -0.68); for (const q of [-1, 1]) tbox(T, f, q * 1.85 - 0.06, q * 1.85 + 0.06, -0.2, 2.3, -0.8, 0.2); tbox(T, f, -2.1, 2.1, 2.3, 2.45, -0.95, 1); tbox(K.of(0x7f6a4e), f, -1.6, 1.6, 0.42, 0.48, -0.68, -0.3); }
  else { const M = K.of(0x4a5154), G = K.of(0xa8c0c4); for (const x of [-1.9, 1.9]) for (const z of [-0.7, 0.5]) post(M, f, x, z, 2.3, 0.07); tbox(M, f, -2.05, 2.05, 2.3, 2.38, -0.85, 0.85); for (let i = 0; i < 3; i++) G.quad(f(-1.85 + i * 1.25, 0.25, -0.7), f(-0.65 + i * 1.25, 0.25, -0.7), f(-0.65 + i * 1.25, 2.1, -0.7), f(-1.85 + i * 1.25, 2.1, -0.7)); tbox(M, f, -1.9, -1.84, 0.2, 2.1, -0.7, 0.35); tbox(K.of(0xd9d6cc), f, -1.93, -1.81, 0.35, 1.95, -0.6, 0.25); tbox(K.of(c), f, -1.2, 1.4, 0.44, 0.5, -0.6, -0.25); }
  K.done();
}

/** Market stalls in rows facing +Z and -Z by turns, each with its goods. `style`: 'cloth' (poles and plain cloth, any time before about 1850), 'striped' (timber stalls with striped awnings) or 'gazebo' (the folding tents of today). About 70 triangles a stall. */
export function marketStalls(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 20, d = 14, o: { seed?: number; style?: 'cloth' | 'striped' | 'gazebo'; fill?: number; colors?: number[] } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, style = o.style ?? 'striped', gx = 3.4, n = Math.max(1, Math.floor(w / gx)), m = Math.max(1, Math.round(d / 5));
  const cloth = o.colors ?? (style === 'cloth' ? [0xd8cbaa, 0xc9b48a, 0xb98f6a, 0xa9a186] : style === 'striped' ? [0xa93f35, 0x3f6f58, 0x35588c, 0xc08a2f] : [0xf0eee8, 0x2f6f5c, 0xa93f35, 0x2f5f94]);
  const goods = [0xc9493f, 0xd9a03c, 0x7fa04a, 0xe0d2a8, 0x8a5f8c, 0xb5804f, 0xd9743a];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    if (r() > (o.fill ?? 0.88)) continue;
    const f = s.on((i - (n - 1) / 2) * gx, (j - (m - 1) / 2) * 5 + (r() - 0.5) * 0.3, (j % 2 ? Math.PI : 0) + (r() - 0.5) * 0.06, 1), c = K.pick(cloth), T = K.of(c), S = K.of(style === 'gazebo' ? 0xc9cdcc : 0x84694a), a = 1.35, e = 1.05, hi = 2.35, lo = style === 'gazebo' ? 2.15 : 2;
    for (const x of [-a, a]) for (const z of [-e, e]) limb(S, f(x, -0.1, z), f(x, z > 0 ? lo : style === 'gazebo' ? lo : hi, z), 0.035, 0.035, 3);
    if (style === 'gazebo') { for (let k = 0; k < 4; k++) { const q: V2[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]], p = (v: V2, y: number) => f(v[0] * (a + 0.1), y, v[1] * (e + 0.1)), u = q[k], v = q[(k + 1) % 4]; T.tri(p(u, lo), p(v, lo), f(0, 2.95, 0)); T.quad(p(u, lo - 0.22), p(v, lo - 0.22), p(v, lo), p(u, lo)); } }
    else { const k = style === 'striped' ? 7 : 1, white = K.of(style === 'striped' ? 0xefe9da : c); for (let q = 0; q < k; q++) { const x0 = -a - 0.15 + ((2 * a + 0.3) * q) / k, x1 = x0 + (2 * a + 0.3) / k, B = q % 2 ? white : T, sag = style === 'cloth' ? 0.14 : 0; if (sag) { B.quad(f(x0, hi, -e - 0.1), f(x1, hi, -e - 0.1), f(x1, (hi + lo) / 2 - sag, 0), f(x0, (hi + lo) / 2 - sag, 0)); B.quad(f(x0, (hi + lo) / 2 - sag, 0), f(x1, (hi + lo) / 2 - sag, 0), f(x1, lo, e + 0.35), f(x0, lo, e + 0.35)); } else B.quad(f(x0, hi, -e - 0.1), f(x1, hi, -e - 0.1), f(x1, lo, e + 0.35), f(x0, lo, e + 0.35)); B.quad(f(x0, lo - 0.2, e + 0.37), f(x1, lo - 0.2, e + 0.37), f(x1, lo, e + 0.35), f(x0, lo, e + 0.35)); } }
    tbox(K.of(0x8d7350), f, -a + 0.05, a - 0.05, 0.72, 0.8, 0.1, 0.95); K.of(style === 'cloth' ? 0x8d7350 : tint(c, -0.05)).quad(f(-a + 0.05, 0.05, 0.94), f(a - 0.05, 0.05, 0.94), f(a - 0.05, 0.74, 0.96), f(-a + 0.05, 0.74, 0.96));
    for (let q = 0; q < 4; q++) { const x = -0.95 + q * 0.63, G = K.of(K.pick(goods)), p = (u: number, v: number, y: number) => f(x + u * 0.28, y, 0.52 + v * 0.34); if (r() < 0.12) continue; for (const [u, v] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) G.tri(p(u[0], u[1], 0.81), p(v[0], v[1], 0.81), p(0, 0, 1.02 + r() * 0.1)); }
  }
  K.done();
}

// ------------------------------------------------------------------ the farm

export type HayKind = 'cock' | 'rick' | 'round' | 'stook' | 'bales' | 'rolls';

/**
 * Hay or corn in a field. 'cock': small heaps at hay-making, 'stook': sheaves set up at harvest, both scattered in rows
 * over w × d. 'rick': long thatched stacks beside each other; 'round': stacks about a pole. 'bales': a stack of square
 * bales (from 1950); 'rolls': big round bales lying about (from 1975). 12 triangles a cock, 24 a stook, 22 a rick, 80 a round stack, 40 a roll.
 */
export function haystacks(b: Builder, lie: Lie, kind: HayKind, at: XZ, yaw = 0, w = 40, d = 30, o: { seed?: number; n?: number; color?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), { r } = K, c = o.color ?? (kind === 'cock' ? 0xb3a75f : 0xcbb068), T = K.of(c), D = K.of(tint(c, -0.06));
  const over = (gx: number, gz: number, fn: (x: number, z: number) => void) => { for (let x = -w / 2 + gx / 2; x < w / 2; x += gx) for (let z = -d / 2 + gz / 2; z < d / 2; z += gz) if (r() > 0.1) fn(x + (r() - 0.5) * gx * 0.35, z + (r() - 0.5) * gz * 0.35); };
  const n = o.n ?? 2;
  if (kind === 'cock') over(7, 6, (x, z) => { const e = s.f(x, 0, z), q = K.range(0.8, 1.2); turn(r() < 0.5 ? T : D, [[q * 0.95, -0.1], [q * 0.75, q * 0.75], [0, q * 1.35]], 5, e[0], e[2], e[1]); });
  else if (kind === 'stook') over(6.5, 5, (x, z) => { const f = s.on(x, z, r() * 0.6); for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { const t = (i - 1) * 0.42, p = (u: number, v: number): V => f(t + u, 0, q * 0.42 + v); T.tri(p(-0.2, -0.16), p(0.2, -0.16), f(t, 1.05, 0)); D.tri(p(0.2, 0.16), p(-0.2, 0.16), f(t, 1.05, 0)); T.tri(p(0.2, -0.16), p(0.2, 0.16), f(t, 1.05, 0)); T.tri(p(-0.2, 0.16), p(-0.2, -0.16), f(t, 1.05, 0)); } });
  else if (kind === 'rolls') over(15, 12, (x, z) => { const f = s.on(x, z, r() * 3), R = 0.75; for (let i = 0; i < 10; i++) { const p = (k: number, x2: number): V => f(x2, R * 0.96 + Math.cos((k / 10) * TAU) * R, Math.sin((k / 10) * TAU) * R); T.quad(p(i, -0.6), p(i + 1, -0.6), p(i + 1, 0.6), p(i, 0.6)); for (const q of [-0.6, 0.6]) D.tri(p(i, q), p(i + 1, q), f(q, R * 0.96, 0)); } });
  else for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (kind === 'round' ? 7 : 7.5), f = s.on(x, (r() - 0.5) * 2, (r() - 0.5) * 0.12, 2);
    if (kind === 'round') { const e = f(0, 0, 0), h = K.range(4, 5.2); turn(T, [[1.7, -0.3], [2.15, h * 0.38], [1.9, h * 0.52]], 9, e[0], e[2], e[1]); turn(D, [[2.2, h * 0.5], [1.2, h * 0.78], [0.12, h]], 9, e[0], e[2], e[1]); limb(K.of(0x75634c), [e[0], e[1] + h * 0.9, e[2]], [e[0], e[1] + h + 0.9, e[2]], 0.05, 0.04, 3); }
    else if (kind === 'bales') { for (let y = 0; y < 5; y++) for (let k = 0; k < 2; k++) tbox(y % 2 === k % 2 ? T : D, f, -3 + y * 0.35 + k * (3 - y * 0.35), k * (3 - y * 0.35), y * 0.5 - (y ? 0 : 0.2), y * 0.5 + 0.5, -1.6 + y * 0.12, 1.6 - y * 0.12, true, false); }
    else {
      // a rick: walls that lean out to the eaves, and a thatched top with its ridge along Z
      const L = K.range(3.6, 4.6), q = (u: number, y: number, v: number) => f(u, y, v), ew = 2.5, hw = 2.1, ey = 2.6, ry = 4.6;
      for (const m of [-1, 1]) { T.quad(q(m * hw, -0.3, -L), q(m * hw, -0.3, L), q(m * ew, ey, L + 0.25), q(m * ew, ey, -L - 0.25)); T.quad(q(-hw, -0.3, m * L), q(hw, -0.3, m * L), q(ew, ey, m * (L + 0.25)), q(-ew, ey, m * (L + 0.25))); D.quad(q(m * (ew + 0.15), ey - 0.12, -L - 0.4), q(m * (ew + 0.15), ey - 0.12, L + 0.4), q(0, ry, L - 0.7), q(0, ry, -L + 0.7)); D.tri(q(-ew - 0.15, ey - 0.12, m * (L + 0.4)), q(ew + 0.15, ey - 0.12, m * (L + 0.4)), q(0, ry, m * (L - 0.7))); const S = K.of(0x8f7a4e); for (const v of [0.35, 0.75]) S.quad(q(m * (ew + 0.15) * (1 - v), ey - 0.06 + (ry - ey) * v, -L * 0.94), q(m * (ew + 0.15) * (1 - v), ey - 0.06 + (ry - ey) * v, L * 0.94), q(m * (ew + 0.15) * (1 - v) * 0.97, ey + 0.03 + (ry - ey) * v, L * 0.94), q(m * (ew + 0.15) * (1 - v) * 0.97, ey + 0.03 + (ry - ey) * v, -L * 0.94)); }
    }
  }
  K.done();
}

export type Beast = 'sheep' | 'cattle' | 'horse' | 'pig' | 'goose';
const BEAST: Record<Beast, { l: number; h: number; w: number; t: number; c: number[]; head: number | null }> = {
  sheep: { l: 1.05, h: 0.78, w: 0.44, t: 0.5, c: [0xe2dccb, 0xd8d0bc], head: 0x4a4038 },
  cattle: { l: 1.9, h: 1.35, w: 0.62, t: 0.72, c: [0x8b4a32, 0x7a3f2c, 0xd9cfbe, 0x3a3330], head: null },
  horse: { l: 1.9, h: 1.55, w: 0.52, t: 0.66, c: [0x6b4630, 0x4b3528, 0x8c6a4a], head: null },
  pig: { l: 1.15, h: 0.7, w: 0.42, t: 0.46, c: [0xd8a894, 0x9a6e58, 0x55443c], head: null },
  goose: { l: 0.55, h: 0.5, w: 0.26, t: 0.26, c: [0xeeebe2, 0xeeebe2, 0xa59f92], head: null },
};

/** Animals grazing, scattered within `r` metres of a place and mostly facing one way. `colors` for a breed (black and white Friesians: [0x26262a, 0xeeebe2]). 64 triangles a beast, 44 a goose. */
export function herd(b: Builder, lie: Lie, kind: Beast, at: XZ, n = 12, r = 16, o: { seed?: number; colors?: number[]; yaw?: number } = {}) {
  const K = kitbag(b, at, o.seed), B = BEAST[kind], got: V2[] = [], way = o.yaw ?? K.r() * TAU, cols = o.colors ?? B.c;
  for (let i = 0, k = 0; i < n && k < n * 10; k++) {
    const t = K.r() * TAU, q = Math.sqrt(K.r()) * r, x = at[0] + Math.sin(t) * q, z = at[1] + Math.cos(t) * q;
    if (got.some(([p, v]) => Math.hypot(p - x, v - z) < B.l * 1.5)) continue;
    got.push([x, z]); i++;
    const f = frame([x, lie(x, z), z], way + (K.r() - 0.5) * (K.r() < 0.25 ? 6 : 1.6)), T = K.of(K.pick(cols)), H = K.of(B.head ?? K.pick(cols)), L = K.of(B.head ?? 0x4a3c32), [l, w, top, bot] = [B.l / 2, B.w / 2, B.h, B.h - B.t];
    // the barrel: three sections of six
    const sec = (zz: number, k2: number): V[] => ([[-0.55, bot + 0.1 * B.t], [-1, bot + B.t * 0.5], [-0.6, top], [0.6, top], [1, bot + B.t * 0.5], [0.55, bot + 0.1 * B.t]] as V2[]).map(([u, y]) => f(u * w * k2, bot + B.t * 0.5 + (y - bot - B.t * 0.5) * (0.4 + 0.6 * k2), zz));
    const S = [sec(-l, 0.72), sec(0, 1), sec(l, 0.74)];
    for (let j = 0; j < 2; j++) for (let e = 0; e < 6; e++) T.quad(S[j][e], S[j][(e + 1) % 6], S[j + 1][(e + 1) % 6], S[j + 1][e]);
    for (const j of [0, 2]) for (let e = 1; e < 5; e++) T.tri(S[j][0], S[j][e], S[j][e + 1]);
    if (kind === 'goose') { limb(T, f(0, top * 0.8, l), f(0, top * 1.6, l + 0.12), 0.05, 0.035, 3); limb(K.of(0xd98a3a), f(0, top * 1.6, l + 0.08), f(0, top * 1.55, l + 0.26), 0.05, 0.01, 3); continue; }
    const graze = K.r() < 0.68 && kind !== 'pig', n0 = f(0, top - B.t * 0.25, l * 0.95), n1 = graze ? f(0, B.h * 0.24, l + B.h * 0.42) : f(0, top + (kind === 'horse' ? 0.35 : kind === 'pig' ? -0.2 : 0.12), l + B.h * 0.3), n2 = graze ? f(0, 0.07, l + B.h * 0.6) : f(0, top + (kind === 'horse' ? 0.1 : kind === 'pig' ? -0.38 : -0.06), l + B.h * 0.58);
    limb(kind === 'sheep' ? T : H, n0, n1, w * 0.5, w * 0.36, 4); limb(H, n1, n2, w * 0.42, w * 0.2, 4);
    for (const zz of [-l * 0.82, l * 0.78]) for (const u of [-1, 1]) { const p = f(u * w * 0.55, bot + B.t * 0.2, zz), q2 = f(u * w * 0.5, 0, zz); L.quad([p[0], p[1], p[2]], f(u * w * 0.55 - u * 0.09, bot + B.t * 0.2, zz), f(u * w * 0.5 - u * 0.06, 0, zz), q2); L.quad(f(u * w * 0.5, bot + B.t * 0.2, zz - 0.05), f(u * w * 0.5, bot + B.t * 0.2, zz + 0.05), f(u * w * 0.48, 0, zz + 0.035), f(u * w * 0.48, 0, zz - 0.035)); }
  }
  K.done();
}

/** Ploughed ground in real ridges along Z, for a field close to the eye (the land itself already shows furrows from afar). `rig` gives the broad ridge-and-furrow of the Middle Ages, 7 m across, under grass. 1 triangle a square metre, or a tenth of that for `rig`. */
export function ploughland(b: Builder, lie: Lie, at: XZ, yaw = 0, w = 24, d = 30, o: { rig?: boolean; gap?: number; color?: number; seed?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, yaw), g = o.gap ?? (o.rig ? 7 : 0.9), n = Math.max(1, Math.round(w / g)), m = Math.max(1, Math.round(d / (o.rig ? 6 : 5))), h = o.rig ? 0.42 : 0.16, c = o.color ?? (o.rig ? 0x7f9c50 : SOIL), A = K.of(c), B = K.of(tint(c, o.rig ? -0.02 : -0.05));
  // (a ridge of the Middle Ages bends like a long S, because the ox team had to turn)
  const bend = (z: number) => (o.rig ? Math.sin((z / d) * Math.PI) * d * 0.045 : 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const x0 = -w / 2 + (w * i) / n, x1 = x0 + w / n, xm = (x0 + x1) / 2, z0 = -d / 2 + (d * j) / m, z1 = z0 + d / m, p = (x: number, y: number, z: number) => s.f(x + bend(z), y, z), e0 = j === 0 ? 0.3 : 1, e1 = j === m - 1 ? 0.3 : 1;
    A.quad(p(x0, 0.04, z1), p(xm, 0.04 + h * e1, z1), p(xm, 0.04 + h * e0, z0), p(x0, 0.04, z0));
    B.quad(p(xm, 0.04 + h * e1, z1), p(x1, 0.04, z1), p(x1, 0.04, z0), p(xm, 0.04 + h * e0, z0));
  }
  K.done();
}

/** Planting of one's own: put single trees and bushes where they are wanted. [x, z, height, kind]. */
export function plantings(b: Builder, lie: Lie, list: readonly (readonly [number, number, number, SmallTree])[], o: { seed?: number } = {}) {
  if (!list.length) return;
  const K = kitbag(b, [list[0][0], list[0][1]], o.seed);
  for (const [x, z, h, kind] of list) plant(K, kind, [x, lie(x, z), z], h);
  K.done();
}
