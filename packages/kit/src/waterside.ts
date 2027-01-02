import type { Builder } from './builder';
import { blades, hut, kitbag, leaves, pad, plant, post, spot, walk, type Kitbag, type Lie, type SmallTree, type XZ } from './landscape-parts';
import { P, tint } from './palette';
import { limb } from './prop-parts';
import { RIVER_WATER_Y, riverField } from './river';
import { TAU, frame, tbox, turn, type Frame, type V, type V2 } from './tris';
import type { RiverQuay, Site, WindingRiver } from './types';

/**
 * What stands in and beside the water: quays, weirs and sluices, jetties and steps, footbridges, fords, boats, reeds,
 * lilies and the trees of a river bank. Like `landscape.ts`, these are functions for `SiteProp.build(b, ground)`, in world
 * metres; +Z is the front. Those that stand in the water take its height as `level` (by default the usual -1.2: ask
 * `waterLevel(site.river, x, z)` above a weir or on a brook). To find a place beside a winding river, and the way the
 * water flows there, use `riverField(river).beside(...)` and `.line(...)`.
 */

/** The height of the water of a river at a place (-1.2 for a river given as a function of x). */
export function waterLevel(river: Site['river'], x: number, z: number): number {
  return river?.path ? riverField(river as WindingRiver).at(x, z).water : RIVER_WATER_Y;
}

// ------------------------------------------------------------------ plants

/** Reeds in clumps along a line in the shallows, `w` metres deep, and the odd bulrush. Take the line from `riverField(river).line(s0, s1, side, -0.3)`. About 26 triangles a metre. */
export function reedBed(b: Builder, pts: readonly XZ[], o: { w?: number; h?: number; level?: number; seed?: number; color?: number; density?: number } = {}) {
  if (pts.length < 2) return;
  const K = kitbag(b, pts[0], o.seed), { r } = K, w = o.w ?? 2.2, c = o.color ?? 0x8a9f55, cs = [c, tint(c, 0.04), tint(c, -0.04)], y = o.level ?? RIVER_WATER_Y;
  for (const q of walk(pts, 0.8 / (o.density ?? 1))) for (let k = 0; k < Math.ceil(w); k++) {
    // (the bed thins and swells along its length)
    if (r() < 0.3 + 0.35 * Math.sin(q.s * 0.21 + k)) continue;
    const u = (r() - 0.5) * w, at: V = [q.x + q.nx * u + (r() - 0.5) * 0.7, y - 0.1, q.z + q.nz * u + (r() - 0.5) * 0.7], h = (o.h ?? 1.7) * K.range(0.65, 1.1);
    blades(K.of(K.pick(cs)), r, at, h, h * 0.32, 7, 0.055);
    if (r() < 0.25) { const B = K.of(0x6b4a30), x = at[0] + 0.1, z = at[2]; limb(B, [x, y + h * 0.84, z], [x + 0.02, y + h * 1.02, z], 0.045, 0.04, 3); }
  }
  K.done();
}

/** Lily pads floating over w × d. 7 triangles a pad. */
export function lilyPads(b: Builder, at: XZ, w = 8, d = 4, o: { n?: number; level?: number; seed?: number; yaw?: number } = {}) {
  const K = kitbag(b, at, o.seed), f = frame([at[0], (o.level ?? RIVER_WATER_Y) + 0.03, at[1]], o.yaw ?? 0), n = o.n ?? Math.round(w * d * 0.9), { r } = K;
  for (let i = 0; i < n; i++) { const a = r() * TAU, t = Math.sqrt(r()); pad(K, f((Math.sin(a) * t * w) / 2, r() * 0.01, (Math.cos(a) * t * d) / 2), K.range(0.16, 0.34)); }
  K.done();
}

/** Stones, driftwood and a few tufts on a bar of gravel (the bar itself is made by the river: see `RiverIsland`, or the inside of any bend). About 9 triangles a stone. */
export function barStones(b: Builder, lie: Lie, at: XZ, w = 12, d = 4, o: { n?: number; yaw?: number; seed?: number; color?: number } = {}) {
  const K = kitbag(b, at, o.seed), s = spot(lie, at, o.yaw ?? 0), { r } = K, c = o.color ?? 0xb3aa95, n = o.n ?? Math.round(w * d * 0.7);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, t = Math.sqrt(r()), e = s.f((Math.sin(a) * t * w) / 2, 0, (Math.cos(a) * t * d) / 2), q = 0.08 + r() ** 3 * 0.42, T = K.of(K.pick([c, tint(c, -0.06), tint(c, 0.05)])), ph = r() * 6;
    const p = (k: number): V => [e[0] + Math.sin(ph + (k / 5) * TAU) * q * (k % 2 ? 1.25 : 0.9), e[1] - 0.03, e[2] + Math.cos(ph + (k / 5) * TAU) * q], top: V = [e[0] + q * 0.15, e[1] + q * 0.62, e[2]];
    for (let k = 0; k < 5; k++) T.tri(p(k), p((k + 1) % 5), top);
  }
  for (let i = 0; i < n / 14; i++) blades(K.of(0x8fa05c), r, s.f((r() - 0.5) * w * 0.7, 0, (r() - 0.5) * d * 0.7), 0.5, 0.3, 6);
  { const f = s.on((r() - 0.5) * w * 0.5, (r() - 0.5) * d * 0.4, r() * 3); limb(K.of(0xa39883), f(-1.5, 0.1, 0), f(1.3, 0.2, 0.3), 0.14, 0.07, 4); limb(K.of(0xa39883), f(0.3, 0.15, 0.1), f(1, 0.7, -0.4), 0.06, 0.02, 3); }
  K.done();
}

/** Trees along a bank in ones and twos, with bushes between: willows, pollards and alders. `line` is a line beside the water, 1 to 4 m from it. 50 to 130 triangles a tree. */
export function bankTrees(b: Builder, lie: Lie, line: readonly XZ[], o: { kinds?: SmallTree[]; gap?: number; h?: number; seed?: number; bushes?: number } = {}) {
  if (line.length < 2) return;
  const K = kitbag(b, line[0], o.seed), { r } = K, gap = o.gap ?? 13;
  let next = gap * r();
  for (const q of walk(line, 1.5)) {
    const u = (r() - 0.5) * 2.4, p = (v: number): V => [q.x + q.nx * v, lie(q.x + q.nx * v, q.z + q.nz * v), q.z + q.nz * v];
    if (q.s > next) { const k = K.pick(o.kinds ?? (['willow', 'alder', 'pollard', 'alder'] as SmallTree[])); plant(K, k, p(u), (o.h ?? (k === 'pollard' ? 6 : 9)) * K.range(0.8, 1.2)); next = q.s + gap * (r() < 0.3 ? 0.4 : K.range(0.7, 1.6)); }
    else if (r() < (o.bushes ?? 0.14)) plant(K, 'bush', p(u), K.range(0.8, 1.8), K.pick([0x6d8a4b, 0x7c9a58]));
  }
  K.done();
}

// ------------------------------------------------------------------ built edges

const QUAY = { stone: 0xb7ad98, rubble: 0x9c9482, timber: 0x7a674f, concrete: 0xb5b1a6, brick: 0x8f5240 };

/**
 * The wall, the coping and the paved strip of a stretch of quay, with its mooring posts and steps down to the water. The
 * engine builds every `quays` of a winding river with it, in the years it stands; call it yourself only for something
 * special. About 9 triangles a metre (timber 12).
 */
export function quay(b: Builder, lie: Lie, river: WindingRiver, q: RiverQuay) {
  const F = riverField(river), course = q.stream === undefined ? 0 : q.stream + 1, side = q.side === 'right' ? 1 : -1, style = q.style ?? 'stone', c = QUAY[style], W = q.width ?? 3;
  let [s0, s1] = [F.along(q.from[0], q.from[1], course), F.along(q.to[0], q.to[1], course)];
  if (s1 < s0) [s0, s1] = [s1, s0];
  const K = kitbag(b, q.from), n = Math.max(1, Math.round((s1 - s0) / 3)), len = s1 - s0, wood = style === 'timber';
  const at = (s: number, e: number) => F.beside(s, side, e, course);
  const mid = at((s0 + s1) / 2, -0.3), level = F.at(mid.x, mid.z).water;
  // the top of the wall is one straight line between its ends
  const ground = (s: number) => { const g = at(s, W + 0.6), h = at(s, 1.4); return Math.max(level + 0.5, lie(g.x, g.z), lie(h.x, h.z)); };
  let [y0, y1] = [ground(s0), ground(s1)], up = 0;
  for (let i = 1; i < n; i++) up = Math.max(up, ground(s0 + (len * i) / n) - y0 - ((y1 - y0) * i) / n);
  [y0, y1] = [y0 + up + 0.12, y1 + up + 0.12];
  const top = (s: number) => y0 + ((y1 - y0) * (s - s0)) / (len || 1);
  const p = (s: number, e: number, y: number): V => { const g = at(s, e); return [g.x, y, g.z]; };
  const flip = side < 0;
  const Q = (T: ReturnType<Kitbag['of']>, A: V, B: V, C: V, D: V) => (flip ? T.quad(A, B, C, D) : T.quad(B, A, D, C));
  const steps: number[] = [];
  for (let s = s0 + Math.min(len / 2, 16); s < s1 - 4; s += 46) steps.push(s);
  const T = K.of(c), D = K.of(tint(c, -0.07)), C = K.of(wood ? tint(c, 0.03) : style === 'brick' ? P.limestone : tint(c, 0.06)), PV = K.of(wood ? tint(c, 0.05) : style === 'concrete' ? 0xa9a69c : 0xa79f8d), face = -0.1, cop = wood ? 0.25 : 0.5;
  for (let i = 0; i < n; i++) {
    const [s, t] = [s0 + (len * i) / n, s0 + (len * (i + 1)) / n], [ya, yb] = [top(s), top(t)];
    // dark and wet below, dry above
    Q(D, p(s, face - 0.08, level - 1.3), p(t, face - 0.08, level - 1.3), p(t, face - 0.03, level + 0.28), p(s, face - 0.03, level + 0.28));
    Q(T, p(s, face - 0.03, level + 0.28), p(t, face - 0.03, level + 0.28), p(t, face, yb - 0.16), p(s, face, ya - 0.16));
    Q(C, p(s, face - 0.12, ya - 0.16), p(t, face - 0.12, yb - 0.16), p(t, face - 0.12, yb), p(s, face - 0.12, ya));
    Q(C, p(s, face - 0.12, ya), p(t, face - 0.12, yb), p(t, face + cop, yb), p(s, face + cop, ya));
    Q(PV, p(s, face + cop, ya - 0.01), p(t, face + cop, yb - 0.01), p(t, W, yb - 0.01), p(s, W, ya - 0.01));
    Q(PV, p(t, W, yb - 0.01), p(s, W, ya - 0.01), p(s, W + 0.25, ya - 0.7), p(t, W + 0.25, yb - 0.7));
  }
  for (const [s, y] of [[s0, y0], [s1, y1]]) { const E = K.of(c), k = [p(s, face - 0.08, level - 1.3), p(s, W, level - 0.3), p(s, W, y), p(s, face - 0.1, y)]; E.quad(k[0], k[1], k[2], k[3]); }
  const near = (s: number, d: number) => steps.some((q2) => Math.abs(q2 - s) < d);
  if (wood) for (let s = s0 + 0.5; s < s1; s += 1.9) { const g = at(s, face - 0.2), f = frame([g.x, 0, g.z], g.yaw); tbox(D, f, -0.13, 0.13, level - 1.3, top(s) + 0.1, -0.02, 0.2, false, false); }
  for (let s = s0 + 4; s < s1 - 2; s += 11) {
    if (near(s, 3)) continue;
    const g = at(s, 0.65), e: V = [g.x, top(s), g.z], M = K.of(wood ? tint(c, -0.1) : 0x3b3e40);
    turn(M, wood ? [[0.13, -0.1], [0.12, 0.7], [0, 0.74]] : [[0.17, -0.05], [0.12, 0.3], [0.2, 0.46], [0, 0.52]], 6, e[0], e[2], e[1]);
  }
  // steps: a flight along the face of the wall, down to the water
  for (const s of steps) {
    const m = 9, h = (top(s) - level + 0.35) / m;
    for (let i = 0; i < m; i++) { const t = s + i * 0.36, y = top(s) - (i + 1) * h, A = K.of(i % 2 ? c : tint(c, 0.04)); Q(A, p(t, face - 1.35, y), p(t + 0.36, face - 1.35, y), p(t + 0.36, face - 0.05, y), p(t, face - 0.05, y)); Q(A, p(t, face - 1.35, level - 1.3), p(t + 0.36, face - 1.35, level - 1.3), p(t + 0.36, face - 1.35, y), p(t, face - 1.35, y)); A.quad(p(t, face - 1.35, y), p(t, face - 0.05, y), p(t, face - 0.05, y + h), p(t, face - 1.35, y + h)); }
    const A = K.of(c), t = s + m * 0.36; A.quad(p(t, face - 1.35, level - 1.3), p(t, face - 0.05, level - 1.3), p(t, face - 0.05, top(s) - m * h), p(t, face - 1.35, top(s) - m * h)); A.quad(p(s, face - 1.35, level - 1.3), p(s, face - 0.05, level - 1.3), p(s, face - 0.05, top(s) - h), p(s, face - 1.35, top(s) - h));
  }
  K.done();
}

/** A jetty on posts from the bank at `at`, running out `len` metres along +Z; with `head` a cross-piece at its end. 'timber', or 'pontoon' (a floating one of today, at water level, on a hinged ramp). About 250 triangles for 5 m and a head. */
export function jetty(b: Builder, lie: Lie, at: XZ, yaw: number, len = 8, o: { w?: number; level?: number; style?: 'timber' | 'pontoon'; head?: number; color?: number } = {}) {
  const K = kitbag(b, at), level = o.level ?? RIVER_WATER_Y, y = Math.max(lie(at[0], at[1]) + 0.05, level + 0.5), f = frame([at[0], y, at[1]], yaw), w = (o.w ?? 1.5) / 2, c = o.color ?? 0x8d785b, T = [K.of(c), K.of(tint(c, 0.035))], L = K.of(tint(c, -0.09)), lo = level - y;
  const planks = (x0: number, x1: number, z0: number, z1: number, top: number) => { const n = Math.max(1, Math.round((z1 - z0) / 0.5)); for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, e = a + (z1 - z0) / n - 0.03; T[i % 2].quad(f(x0, top, e), f(x1, top, e), f(x1, top, a), f(x0, top, a)); } for (const x of [x0 + 0.06, x1 - 0.06]) tbox(L, f, x - 0.06, x + 0.06, top - 0.24, top - 0.03, z0, z1); };
  const pile = (x: number, z: number, up: number) => limb(L, f(x, lo - 1.4, z), f(x, up, z), 0.11, 0.1, 5);
  if (o.style === 'pontoon') {
    const top = lo + 0.45;
    for (let i = 0; i < 6; i++) T[i % 2].quad(f(-w, (top * (i + 1)) / 6, -0.5 + 0.6 * (i + 1)), f(w, (top * (i + 1)) / 6, -0.5 + 0.6 * (i + 1)), f(w, (top * i) / 6, -0.5 + 0.6 * i), f(-w, (top * i) / 6, -0.5 + 0.6 * i));
    for (const x of [-w, w]) { L.quad(f(x, 0.9, -0.5), f(x, top + 0.9, 3.1), f(x, top + 0.96, 3.1), f(x, 0.96, -0.5)); for (const t of [0, 0.5, 1]) { const q = f(x, top * t, -0.5 + 3.6 * t); tbox(L, frame(q, yaw), -0.03, 0.03, 0, 0.95, -0.03, 0.03, true, false); } }
    planks(-w, w, 3.1, 3.1 + len, top); const h = o.head ?? 0; if (h) planks(-h / 2, h / 2, 3.1 + len, 5.3 + len, top);
    const F = K.of(0x8c9497); for (let z = 3.3; z < 3.1 + len; z += 2.4) tbox(F, f, -w, w, lo - 0.3, top - 0.24, z, Math.min(z + 1.9, 3.1 + len)); if (h) tbox(F, f, -h / 2, h / 2, lo - 0.3, top - 0.24, 3.2 + len, 5.2 + len);
    for (const z of [4, 2.8 + len]) for (const x of [-w - 0.14, w + 0.14]) pile(x, z, 1);
  } else {
    planks(-w, w, -0.7, len, 0);
    for (let z = 1; z <= len + 0.1; z += 2.4) for (const x of [-w + 0.05, w - 0.05]) pile(x, Math.min(z, len - 0.15), z + 2.4 > len ? 0.75 : 0.02);
    const h = o.head; if (h) { planks(-h / 2, h / 2, len, len + 2, 0); for (const x of [-h / 2 + 0.2, 0, h / 2 - 0.2]) for (const z of [len + 0.3, len + 1.8]) pile(x, z, z > len + 1 ? 0.75 : 0); }
    tbox(L, f, w - 0.02, w + 0.04, lo - 0.4, 0.5, len * 0.6, len * 0.6 + 0.05); tbox(L, f, w - 0.02, w + 0.04, lo - 0.4, 0.5, len * 0.6 + 0.5, len * 0.6 + 0.55); for (let i = 0; i < 4; i++) tbox(L, f, w, w + 0.04, lo + i * 0.3, lo + i * 0.3 + 0.05, len * 0.6, len * 0.6 + 0.55);
  }
  K.done();
}

/** Stone steps down a bank into the water, the water at +Z, between low cheek walls. About 60 triangles. */
export function landingSteps(b: Builder, lie: Lie, at: XZ, yaw: number, w = 4, o: { level?: number; run?: number; color?: number; cheeks?: boolean } = {}) {
  const K = kitbag(b, at), y = lie(at[0], at[1]) + 0.08, level = o.level ?? RIVER_WATER_Y, f = frame([at[0], y, at[1]], yaw), c = o.color ?? 0xb4aa95, drop = y - level + 0.5, n = Math.max(3, Math.round(drop / 0.19)), run = o.run ?? n * 0.36, A = [K.of(c), K.of(tint(c, 0.035))];
  for (let i = 0; i < n; i++) { const z = (run * i) / n, h = -(drop * i) / n; tbox(A[i % 2], f, -w / 2, w / 2, -drop - 0.5, h, z - (i ? 0 : 0.9), z + run / n, false, false); }
  if (o.cheeks !== false) for (const s of [-1, 1]) { const T = K.of(tint(c, -0.05)), x0 = s * (w / 2) - 0.02, x1 = s * (w / 2 + 0.4); for (const x of [x0, x1]) T.quad(f(x, -drop - 0.5, -0.9), f(x, -drop - 0.5, run + 0.3), f(x, -drop + 0.25, run + 0.3), f(x, 0.25, -0.2)); for (const x of [x0, x1]) T.tri(f(x, -drop - 0.5, -0.9), f(x, 0.25, -0.2), f(x, 0.25, -0.9)); T.quad(f(x0, 0.25, -0.9), f(x1, 0.25, -0.9), f(x1, 0.25, -0.2), f(x0, 0.25, -0.2)); T.quad(f(x0, 0.25, -0.2), f(x1, 0.25, -0.2), f(x1, -drop + 0.25, run + 0.3), f(x0, -drop + 0.25, run + 0.3)); T.quad(f(x0, -drop - 0.5, run + 0.3), f(x1, -drop - 0.5, run + 0.3), f(x1, -drop + 0.25, run + 0.3), f(x0, -drop + 0.25, run + 0.3)); }
  K.done();
}

/** A paved slope into the water for launching boats, the water at +Z. 'stone', 'concrete' or 'timber' (greased baulks, for building boats on). About 45 triangles. */
export function slipway(b: Builder, lie: Lie, at: XZ, yaw: number, w = 4, len = 10, o: { level?: number; style?: 'stone' | 'concrete' | 'timber' } = {}) {
  const K = kitbag(b, at), y = lie(at[0], at[1]) + 0.07, level = o.level ?? RIVER_WATER_Y, f = frame([at[0], y, at[1]], yaw), end = level - y - 0.6, style = o.style ?? 'stone', c = style === 'concrete' ? 0xb3afa5 : style === 'timber' ? 0x8a7c66 : 0xa39a86, n = 7, A = [K.of(c), K.of(tint(c, style === 'concrete' ? 0.01 : -0.035))], h = (z: number) => (end * z) / len;
  for (let i = 0; i < n; i++) { const [z0, z1] = [(len * i) / n, (len * (i + 1)) / n]; A[i % 2].quad(f(-w / 2, h(z1), z1), f(w / 2, h(z1), z1), f(w / 2, h(z0), z0), f(-w / 2, h(z0), z0)); for (const x of [-w / 2, w / 2]) A[0].quad(f(x, h(z0) - 0.9, z0), f(x, h(z1) - 0.9, z1), f(x, h(z1), z1), f(x, h(z0), z0)); }
  A[0].quad(f(-w / 2, -0.9, 0), f(w / 2, -0.9, 0), f(w / 2, 0, 0), f(-w / 2, 0, 0));
  if (style === 'timber') for (let z = 0.4; z < len; z += 1.1) tbox(K.of(0x6b5b46), f, -w / 2, w / 2, h(z) - 0.05, h(z) + 0.12, z, z + 0.22, true, false);
  K.done();
}

// ------------------------------------------------------------------ works in the stream

/** Where a river is crossed: a level frame at its middle with +Z downstream, half the width, and the water above and below. */
function across(river: WindingRiver, at: XZ) {
  const F = riverField(river), s = F.along(at[0], at[1]), m = F.beside(s, 1, 0), c = F.beside(s, 1, -m.half), lv = (q: number) => { const p = F.beside(s + q, 1, -m.half * 0.5); return F.at(p.x, p.z).water; };
  return { f: frame([c.x, 0, c.z], c.flow), half: m.half, up: lv(-5), down: lv(8) };
}

/**
 * The weir itself, at a place listed in the river's `weirs`: a sill from bank to bank, a sloping apron with the water
 * sliding down it, and stone abutments. 'stone' (dressed, straight), 'rubble' (a mill dam of boulders) or 'timber' (piles
 * and planks). `gates` puts a sluice of so many paddles at the left bank. About 20 triangles a metre of its length, and 90 a gate.
 */
export function weir(b: Builder, river: WindingRiver, at: XZ, o: { style?: 'stone' | 'rubble' | 'timber'; gates?: number; seed?: number } = {}) {
  const { f, half, up, down } = across(river, at), K = kitbag(b, at, o.seed), { r } = K, style = o.style ?? 'stone', c = style === 'stone' ? 0xaaa18d : style === 'rubble' ? 0x8f8877 : 0x77664f, T = K.of(c), run = Math.max(2.6, (up - down) * 5), gates = o.gates ?? 0, x1 = half + 0.5, x0 = -half - 0.5 + 0, open = gates * 1.5;
  const lim = half - open;
  // the crest and the apron, the water drawn over them in streaks
  T.quad(f(x0, up - 1.6, -0.5), f(lim, up - 1.6, -0.5), f(lim, up - 0.05, -0.4), f(x0, up - 0.05, -0.4));
  const n = Math.max(4, Math.round((lim - x0) / 0.5)), W = [K.of(0xb4ced2), K.of(0xcfdfe0), K.of(0xa3c3ca)];
  for (let i = 0; i < n; i++) {
    const a = x0 + ((lim - x0) * i) / n, e = x0 + ((lim - x0) * (i + 1)) / n, A = W[Math.floor(r() * 3)];
    A.quad(f(a, up + 0.03, 0.15), f(e, up + 0.03, 0.15), f(e, up + 0.03, -0.9), f(a, up + 0.03, -0.9));
    A.quad(f(a, down + 0.12, run * 0.85), f(e, down + 0.12, run * 0.85), f(e, up + 0.03, 0.15), f(a, up + 0.03, 0.15));
    W[1].quad(f(a, down + 0.03, run * (1.1 + r() * 0.16)), f(e, down + 0.03, run * (1.1 + r() * 0.16)), f(e, down + 0.12, run * 0.85), f(a, down + 0.12, run * 0.85));
    if (style === 'rubble' && r() < 0.35) { const q = r(), p = f((a + e) / 2, up + (down - up) * q + 0.05, run * q); leaves(T, r, p, 0.38, 0.26, 5); }
    if (style === 'timber' && i % 2) tbox(T, f, a - 0.07, a + 0.07, up - 1.5, up + 0.16, -0.25, -0.05, true, false);
  }
  // abutments
  const S = K.of(style === 'timber' ? 0x8a7b62 : tint(c, 0.03)), cap = K.of(tint(c, 0.07)), bank = Math.max(0.2, up + 0.7);
  for (const q of [-1, 1]) { const a = q * (half - 0.1), e = q * (half + 1.5); tbox(S, f, Math.min(a, e), Math.max(a, e), down - 1.3, bank, -1.4, run * 0.8, true, false); tbox(cap, f, Math.min(a, e) - 0.06, Math.max(a, e) + 0.06, bank, bank + 0.14, -1.5, run * 0.8 + 0.1, true, false); }
  if (gates) sluiceFrame(K, f, half - open - 0.05, half - 0.1, up, down, gates);
  K.done();
}

/** Posts, a beam with its winding gear, paddles, and a walkway over them, between x0 and x1. */
function sluiceFrame(K: Kitbag, f: Frame, x0: number, x1: number, up: number, down: number, n: number) {
  const O = K.of(0x6f5b43), M = K.of(0x3a3d3e), B = K.of(0x8a7355), top = up + 2.1, w = (x1 - x0) / n;
  for (let i = 0; i <= n; i++) { const x = x0 + w * i; tbox(O, f, x - 0.11, x + 0.11, down - 1.3, top, -0.14, 0.14, true, false); }
  tbox(O, f, x0 - 0.3, x1 + 0.3, top, top + 0.22, -0.16, 0.16);
  for (let i = 0; i < n; i++) { const a = x0 + w * i + 0.1, e = a + w - 0.2, lift = i % 2 ? 0.45 : 0.1, m = (a + e) / 2; tbox(B, f, a, e, down - 0.9 + lift, up + 0.2 + lift, -0.06, 0.02); tbox(M, f, m - 0.05, m + 0.05, up + 0.2 + lift, top + 0.7, -0.05, 0.03, true, false); tbox(M, f, m - 0.24, m + 0.24, top + 0.22, top + 0.42, -0.13, 0.13, true, false); const W = K.of(0xd9e8e8); W.quad(f(a, down + 0.05, 2.4), f(e, down + 0.05, 2.4), f(e, down + 0.35, 0.1), f(a, down + 0.35, 0.1)); }
  tbox(B, f, x0 - 0.5, x1 + 0.8, up + 0.75, up + 0.83, -0.95, -0.2);
  tbox(O, f, x0 - 0.5, x1 + 0.8, up + 1.65, up + 1.73, -0.98, -0.92); for (let x = x0 - 0.45; x <= x1 + 0.8; x += 1.6) tbox(O, f, x - 0.04, x + 0.04, up + 0.75, up + 1.7, -0.99, -0.91, true, false);
}

/** A sluice across a leat or a brook at a place, its gates facing upstream (-Z); `w` is the width of the channel. About 120 triangles for two gates. */
export function sluice(b: Builder, lie: Lie, at: XZ, yaw: number, w = 3, o: { gates?: number; level?: number; drop?: number } = {}) {
  const K = kitbag(b, at), up = o.level ?? RIVER_WATER_Y, f = frame([at[0], 0, at[1]], yaw), n = o.gates ?? Math.max(1, Math.round(w / 1.5)), S = K.of(0xa49b87), y = Math.max(lie(at[0], at[1]), up + 0.7);
  for (const q of [-1, 1]) tbox(S, f, q > 0 ? w / 2 : -w / 2 - 1, q > 0 ? w / 2 + 1 : -w / 2, up - 1.6, y + 0.2, -1, 1.6, true, false);
  sluiceFrame(K, f, -w / 2 + 0.1, w / 2 - 0.1, up, up - (o.drop ?? 0.5), n);
  K.done();
}

/**
 * A mill race: a leat in a stone channel along a line, `w` wide, its water at `level`, with a trodden bank beside it. It
 * lies in the ground: the channel is dug with `b.dig`, so call it outside any `b.group`, where the ground is fine (in a
 * `detailPatches` outside the town). At its ends it goes under a stone slab, unless `open` says that it runs on into
 * other water there: [at the start, at the end]. About 30 triangles a metre.
 */
export function millRace(b: Builder, lie: Lie, pts: readonly XZ[], o: { w?: number; level?: number; depth?: number; color?: number; bank?: number; open?: [boolean, boolean] } = {}) {
  if (pts.length < 2) return;
  const K = kitbag(b, pts[0]), w = (o.w ?? 2) / 2, way = walk(pts, 3), c = o.color ?? 0xa49b87, depth = o.depth ?? 1.3, S = K.of(c), C = K.of(tint(c, 0.05)), W = K.of(0x4d87a0), B = K.of(o.bank ?? 0xa6b373);
  // (the ground cannot fall straight: it is dug `back` metres behind the walls, and the bank lies over that)
  const back = 1.9, far = w + back + 0.7;
  const e = way.map((q) => { const g = lie(q.x, q.z), p = (u: number, y: number): V => [q.x + q.nx * u, y, q.z + q.nz * u], on = (u: number, up: number): V => p(u, lie(q.x + q.nx * u, q.z + q.nz * u) + up); return { g, p, on, y: o.level ?? g - 0.35 }; });
  for (let i = 0; i + 1 < e.length; i++) {
    const [a, d] = [e[i], e[i + 1]];
    W.quad(a.p(-w, a.y), a.p(w, a.y), d.p(w, d.y), d.p(-w, d.y));
    for (const q of [-1, 1]) {
      S.quad(a.p(q * w, a.y - 0.5), d.p(q * w, d.y - 0.5), d.p(q * w, d.g + 0.14), a.p(q * w, a.g + 0.14));
      C.quad(a.p(q * w, a.g + 0.14), d.p(q * w, d.g + 0.14), d.p(q * (w + 0.4), d.g + 0.14), a.p(q * (w + 0.4), a.g + 0.14));
      C.quad(a.p(q * (w + 0.4), a.g + 0.14), d.p(q * (w + 0.4), d.g + 0.14), d.p(q * (w + 0.4), d.g - 0.2), a.p(q * (w + 0.4), a.g - 0.2));
      B.quad(a.p(q * (w + 0.38), a.g + 0.05), d.p(q * (w + 0.38), d.g + 0.05), d.on(q * (w + 1.5), 0.06), a.on(q * (w + 1.5), 0.06));
      B.quad(a.on(q * (w + 1.5), 0.06), d.on(q * (w + 1.5), 0.06), d.on(q * far, -0.05), a.on(q * far, -0.05));
    }
  }
  const ends: [XZ, XZ, number][] = [[pts[0], pts[1], 0], [pts[pts.length - 1], pts[pts.length - 2], 1]];
  for (const [p, q, k] of ends) {
    if (o.open?.[k]) continue;
    const f = frame([p[0], 0, p[1]], Math.atan2(p[0] - q[0], p[1] - q[1])), g = lie(p[0], p[1]);
    tbox(C, f, -w - 0.5, w + 0.5, g - 0.1, g + 0.3, -0.35, 0.25); // the lintel over the mouth
    for (const [x0, x1] of [[-far, 0], [0, far]]) { const at = (x: number, z: number): V => { const v = f(x, 0, z); return [v[0], lie(v[0], v[2]) + (z > 2 || Math.abs(x) > w + 2 ? -0.05 : 0.06), v[2]]; }; B.quad(at(x0, 0), at(x1, 0), at(x1, back + 0.6), at(x0, back + 0.6)); }
    tbox(K.of(0x33403f), f, -w, w, g - 1, g - 0.1, 0.1, 0.2);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], h = w + back, at = (x: number, u: number): XZ => [p[0] + t[0] * x - t[1] * u, p[1] + t[1] * x + t[0] * u];
    b.dig([at(-back, -h), at(l + back, -h), at(l + back, h), at(-back, h)], depth, { color: 0x5f665a });
  }
  K.done();
}

export type FootbridgeStyle = 'plank' | 'timber' | 'stone' | 'iron' | 'modern';

/**
 * A footbridge from bank to bank between two places. 'plank' (logs and planks, one rail), 'timber' (trestles and
 * rails), 'stone' (a narrow humped arch), 'iron' (a lattice girder of the 1890s) or 'modern' (a slim steel arch with a
 * glass rail). People do not walk over it: for a bridge that carries a path, make a plot of kind 'bridge'. 120 to 1,100 triangles.
 */
export function footbridge(b: Builder, lie: Lie, style: FootbridgeStyle, from: XZ, to: XZ, o: { w?: number; rise?: number; level?: number; color?: number } = {}) {
  const K = kitbag(b, from), L = Math.hypot(to[0] - from[0], to[1] - from[1]), yaw = Math.atan2(to[0] - from[0], to[1] - from[1]), [y0, y1] = [lie(...from), lie(...to)], g = frame([from[0], 0, from[1]], yaw), rise = o.rise ?? { plank: 0.15, timber: 0.5, stone: L * 0.16, iron: 0.35, modern: L * 0.05 }[style], w = (o.w ?? { plank: 0.9, timber: 1.5, stone: 1.9, iron: 1.9, modern: 2.6 }[style]) / 2, low = (o.level ?? RIVER_WATER_Y) - 1.3;
  const top = (t: number) => y0 + (y1 - y0) * t + 0.08 + rise * 4 * t * (1 - t), n = Math.max(6, Math.round(L / 1.2)), f = (x: number, up: number, t: number): V => g(x, top(t) + up, L * t);
  const deck = (c: number, th: number) => { const A = [K.of(c), K.of(tint(c, 0.03))]; for (let i = 0; i < n; i++) { const [s, t] = [i / n, (i + 1) / n]; A[i % 2].quad(f(-w, 0, t), f(w, 0, t), f(w, 0, s), f(-w, 0, s)); for (const q of [-w, w]) A[0].quad(f(q, -th, s), f(q, -th, t), f(q, 0, t), f(q, 0, s)); } };
  const rail = (x: number, up: number, c: number, h = 0.07) => { const T = K.of(c); for (let i = 0; i < n; i++) { const [s, t] = [i / n, (i + 1) / n]; for (const q of [-0.03, 0.03]) T.quad(f(x + q, up - h, s), f(x + q, up - h, t), f(x + q, up, t), f(x + q, up, s)); T.quad(f(x - 0.04, up, s), f(x + 0.04, up, s), f(x + 0.04, up, t), f(x - 0.04, up, t)); } };
  const posts = (gap: number, c: number, h = 1.05, t = 0.09) => { const m = Math.max(2, Math.round(L / gap)); for (let i = 0; i <= m; i++) for (const q of [-w + 0.05, w - 0.05]) { const e = f(q, 0, i / m); tbox(K.of(c), frame(e, yaw), -t / 2, t / 2, -0.2, h, -t / 2, t / 2, true, false); } };
  const c = o.color;
  if (style === 'plank') { deck(c ?? 0x9a8565, 0.08); for (const q of [-w + 0.2, w - 0.2]) limb(K.of(0x7a664b), f(q, -0.2, 0.001), f(q, -0.2, 1), 0.13, 0.12, 5); for (const t of [0.02, 0.5, 0.98]) tbox(K.of(0x7a664b), frame(f(w - 0.05, 0, t), yaw), -0.04, 0.04, -0.2, 1, -0.04, 0.04, true, false); rail(w - 0.05, 1, 0x8d785b); }
  else if (style === 'timber') { const k = c ?? 0x86704f; deck(tint(k, 0.06), 0.28); posts(1.9, k); for (const q of [-w + 0.05, w - 0.05]) { rail(q, 1.1, k, 0.1); rail(q, 0.6, k); } const m = Math.max(1, Math.round(L / 5) - 1); for (let i = 1; i <= m; i++) { const t = i / (m + 1), e = top(t); for (const q of [-1, 1]) limb(K.of(tint(k, -0.07)), g(q * (w + 0.5), low, L * t), g(q * (w - 0.1), e - 0.25, L * t), 0.14, 0.12, 5); tbox(K.of(tint(k, -0.07)), g, -w - 0.15, w + 0.15, e - 0.5, e - 0.28, L * t - 0.1, L * t + 0.1); } }
  else if (style === 'stone') {
    const k = c ?? 0xaba28e, T = K.of(k), C = K.of(tint(k, 0.06)), foot = Math.min(1.2, L * 0.12), spring = low + 1.2, arch = (t: number) => { const u = (t * L - foot) / (L - 2 * foot); return u <= 0 || u >= 1 ? low : spring + (top(0.5) - 0.38 - spring) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); }, m = 16;
    for (let i = 0; i < m; i++) { const [s, t] = [i / m, (i + 1) / m]; for (const q of [-w, w]) T.quad(g(q, arch(s), L * s), g(q, arch(t), L * t), g(q, top(t) + 0.55, L * t), g(q, top(s) + 0.55, L * s)); for (const q of [-1, 1]) { C.quad(g(q * (w + 0.06), top(s) + 0.55, L * s), g(q * (w + 0.06), top(t) + 0.55, L * t), g(q * (w - 0.26), top(t) + 0.55, L * t), g(q * (w - 0.26), top(s) + 0.55, L * s)); T.quad(g(q * (w - 0.26), top(s), L * s), g(q * (w - 0.26), top(t), L * t), g(q * (w - 0.26), top(t) + 0.55, L * t), g(q * (w - 0.26), top(s) + 0.55, L * s)); } C.quad(g(-w, top(s), L * s), g(w, top(s), L * s), g(w, top(t), L * t), g(-w, top(t), L * t)); K.of(tint(k, -0.08)).quad(g(-w, arch(s), L * s), g(w, arch(s), L * s), g(w, arch(t), L * t), g(-w, arch(t), L * t)); }
  } else if (style === 'iron') { const k = c ?? 0x40584f; deck(0x8a7a62, 0.16); const T = K.of(k), m = Math.max(4, Math.round(L / 1.3)); for (const q of [-w, w]) { rail(q, 1.25, k, 0.12); rail(q, 0.02, k, 0.3); for (let i = 0; i < m; i++) for (const d of [0, 1]) { const [a, e] = [(i + d) / m, (i + 1 - d) / m], x = q + (d ? 0.02 : -0.02); T.quad(f(x, 0, a), f(x, 0.07, a), f(x, 1.2, e), f(x, 1.13, e)); } } for (const t of [0, 1]) tbox(K.of(0xa39a86), g, -w - 0.3, w + 0.3, low, top(t) - 0.28, t * L - (t ? 0.2 : 0.9), t * L + (t ? 0.9 : 0.2), true, false); }
  else { const k = c ?? 0xe3e4e1, T = K.of(k), G = K.of(0xa9c4c8), H = L * 0.14; deck(0xb9ab94, 0.25); posts(2.4, 0x6f7a7e, 1.1, 0.05); for (const q of [-w, w]) { rail(q, 1.15, 0x6f7a7e, 0.04); for (let i = 0; i < n; i++) G.quad(f(q, 0.1, (i + 0.06) / n), f(q, 0.1, (i + 0.94) / n), f(q, 1, (i + 0.94) / n), f(q, 1, (i + 0.06) / n)); const arc = (t: number): V => f(q * (1.12 + 0.5 * 4 * t * (1 - t)), H * 4 * t * (1 - t) - 0.2, t), m = 12; for (let i = 0; i < m; i++) limb(T, arc(i / m), arc((i + 1) / m + 1e-4), 0.13, 0.13, 5); for (let i = 2; i < m - 1; i++) { const e = arc(i / m), d = f(q, 0, i / m); T.quad(d, [d[0], d[1], d[2] + 0.03], [e[0], e[1], e[2] + 0.03], e); } } for (const t of [0, 1]) tbox(K.of(0xb5b1a6), g, -w - 0.4, w + 0.4, low, top(t) - 0.25, t * L - (t ? 0 : 1), t * L + (t ? 1 : 0), true, false); }
  K.done();
}

/** Stepping stones from bank to bank. 20 triangles a stone. */
export function steppingStones(b: Builder, from: XZ, to: XZ, o: { level?: number; gap?: number; seed?: number; color?: number } = {}) {
  const K = kitbag(b, from, o.seed), y = (o.level ?? RIVER_WATER_Y) + 0.22, L = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(2, Math.round(L / (o.gap ?? 0.85))), yaw = Math.atan2(to[0] - from[0], to[1] - from[1]), c = o.color ?? 0xa9a290;
  for (let i = 0; i <= n; i++) { const t = i / n, f = frame([from[0] + (to[0] - from[0]) * t + (K.r() - 0.5) * 0.12, y + (K.r() - 0.5) * 0.06, from[1] + (to[1] - from[1]) * t], yaw + (K.r() - 0.5) * 0.3), T = K.of(K.pick([c, tint(c, -0.04), tint(c, 0.03)])), p = (k: number, rr: number, h: number): V => f(Math.sin((k / 6) * TAU) * 0.42 * rr, h, Math.cos((k / 6) * TAU) * 0.3 * rr), o2 = f(0, 0.02, 0); for (let k = 0; k < 6; k++) { T.tri(p(k, 1, 0), p(k + 1, 1, 0), o2); T.quad(p(k, 1.2, -1.2), p(k + 1, 1.2, -1.2), p(k + 1, 1, 0), p(k, 1, 0)); } }
  K.done();
}

/** A ford: a causeway of pitched stones just under the water between two places, rutted ramps at both ends, and marker posts. 10 triangles a metre. */
export function ford(b: Builder, lie: Lie, from: XZ, to: XZ, o: { w?: number; level?: number; color?: number; posts?: boolean } = {}) {
  const K = kitbag(b, from), level = o.level ?? RIVER_WATER_Y, L = Math.hypot(to[0] - from[0], to[1] - from[1]), g = frame([from[0], 0, from[1]], Math.atan2(to[0] - from[0], to[1] - from[1])), w = (o.w ?? 4) / 2, c = o.color ?? 0xa79c84, A = [K.of(c), K.of(tint(c, -0.03))], n = Math.max(6, Math.round(L / 1.6));
  // (it follows the banks down, and lies a hand below the water between)
  const y = (t: number) => { const p = g(0, 0, L * t); return Math.max(lie(p[0], p[2]) + 0.07, level - 0.06); };
  for (let i = 0; i < n; i++) { const [s, t] = [i / n, (i + 1) / n], p = (x: number, q: number, d = 0) => g(x, y(q) - d, L * q); A[i % 2].quad(p(-w, t), p(w, t), p(w, s), p(-w, s)); for (const x of [-w, w]) A[0].quad(p(x, s, 0.8), p(x, t, 0.8), p(x, t), p(x, s)); }
  if (o.posts !== false) for (const t of [0.14, 0.5, 0.86]) for (const q of [-1, 1]) { const e = g(q * (w + 0.25), y(t), L * t); tbox(K.of(0xddd6c4), frame(e, 0), -0.08, 0.08, -0.9, 1.1, -0.08, 0.08, true, false); }
  K.done();
}

// ------------------------------------------------------------------ boats

export type BoatKind = 'dugout' | 'raft' | 'punt' | 'rowing' | 'barge' | 'narrowboat' | 'lighter' | 'launch' | 'cruiser';
const HULL: Record<BoatKind, { l: number; w: number; h: number; bow: number; stern: number; c: number }> = {
  dugout: { l: 6, w: 0.85, h: 0.34, bow: 0.3, stern: 0.4, c: 0x6f563c },
  raft: { l: 9, w: 3, h: 0.25, bow: 1, stern: 1, c: 0x8a7350 },
  punt: { l: 7.4, w: 1, h: 0.36, bow: 0.75, stern: 0.8, c: 0x6a4a30 },
  rowing: { l: 4.4, w: 1.45, h: 0.45, bow: 0.02, stern: 0.68, c: 0xe6e1d2 },
  barge: { l: 17, w: 4.2, h: 0.95, bow: 0.25, stern: 0.55, c: 0x5b4a38 },
  narrowboat: { l: 19, w: 2.1, h: 0.62, bow: 0.05, stern: 0.55, c: 0x27382f },
  lighter: { l: 15, w: 4.4, h: 0.85, bow: 0.8, stern: 0.85, c: 0x3b3a38 },
  launch: { l: 12, w: 2.7, h: 0.72, bow: 0.03, stern: 0.6, c: 0xe9e5d8 },
  cruiser: { l: 8.5, w: 2.9, h: 0.85, bow: 0.03, stern: 0.85, c: 0xf0f0ec },
};

/**
 * A boat afloat, its bow to +Z: 'dugout' and 'raft' (any time), 'punt', 'rowing', 'barge' (a river sailing barge with
 * its mast; `sail` sets it), 'narrowboat' (English canals from the 1770s), 'lighter' (a dumb barge with a cargo), 'launch'
 * (steam or motor, with an awning, from the 1880s), 'cruiser' (a motor cruiser, from about 1960). 150 to 410 triangles.
 */
export function riverBoat(b: Builder, kind: BoatKind, at: XZ, yaw = 0, o: { level?: number; color?: number; trim?: number; cargo?: number | false; sail?: number | boolean; seed?: number } = {}) {
  const K = kitbag(b, at, o.seed), H = HULL[kind], { r } = K, f = frame([at[0], o.level ?? RIVER_WATER_Y, at[1]], yaw + (r() - 0.5) * 0.04), c = o.color ?? H.c, l = H.l / 2, T = K.of(c), trim = K.of(o.trim ?? tint(c, c > 0xa00000 ? -0.25 : 0.12));
  if (kind === 'raft') { for (let i = 0; i < 8; i++) { const x = -1.35 + i * 0.385, e = r() * 0.5; for (const A of [K.of(i % 2 ? c : tint(c, 0.04))]) { const p = (k: number, z: number): V => f(x + Math.sin((k / 6) * TAU) * 0.2, Math.cos((k / 6) * TAU) * 0.2 + 0.05, z); for (let k = 0; k < 6; k++) A.quad(p(k, -l + e), p(k + 1, -l + e), p(k + 1, l - e), p(k, l - e)); for (const z of [-l + e, l - e]) for (let k = 1; k < 5; k++) A.tri(p(0, z), p(k, z), p(k + 1, z)); } } for (const z of [-l + 1, 0, l - 1]) tbox(K.of(0x6b583e), f, -1.5, 1.5, 0.22, 0.34, z - 0.08, z + 0.08); hut(K, frame(f(0, 0.25, -l + 2.2), yaw), 1.7, 1.5, 1.4, 0xa08a5f, 0xb39a62); limb(K.of(0x8a7350), f(0.9, 0.5, -l + 0.4), f(0.2, 0.15, -l - 2.6), 0.05, 0.04, 3); return K.done(); }
  // the hull: sections from stern to bow, each [half-width, height of the side]
  const n = 8, sec = (i: number) => { const t = i / n, bow = Math.max(0, (t - 0.55) / 0.45), st = Math.max(0, (0.3 - t) / 0.3), wide = Math.max(0.02, (1 - (1 - H.bow) * bow ** 2.1) * (1 - (1 - H.stern) * st ** 2)), flat = kind === 'punt' || kind === 'lighter' || kind === 'dugout'; return { z: -l + H.l * t, w: (H.w / 2) * wide, y: H.h * (1 + (flat ? 0.12 : 0.5) * bow ** 2 + (flat ? 0.1 : 0.22) * st ** 2), up: flat ? 0.45 * Math.max(bow, st) ** 2 : 0 }; };
  const S = Array.from({ length: n + 1 }, (_, i) => sec(i)), sole = Math.min(0.16, H.h * 0.35), IN = K.of(kind === 'rowing' || kind === 'cruiser' ? 0xb08a5c : tint(c, kind === 'narrowboat' ? 0.1 : 0.08));
  for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
    const [a, e] = [S[i], S[i + 1]], dr = 0.35;
    T.quad(f(q * a.w * 0.72, -dr + a.up, a.z), f(q * e.w * 0.72, -dr + e.up, e.z), f(q * e.w, e.y, e.z), f(q * a.w, a.y, a.z));
    T.quad(f(0, -dr + a.up, a.z), f(0, -dr + e.up, e.z), f(q * e.w * 0.72, -dr + e.up, e.z), f(q * a.w * 0.72, -dr + a.up, a.z));
    IN.quad(f(0, sole + a.up * 0.5, a.z), f(0, sole + e.up * 0.5, e.z), f(q * e.w * 0.95, sole + e.up * 0.5, e.z), f(q * a.w * 0.95, sole + a.up * 0.5, a.z));
    trim.quad(f(q * a.w * 1.03, a.y + 0.01, a.z), f(q * e.w * 1.03, e.y + 0.01, e.z), f(q * Math.max(0, e.w - 0.09), e.y + 0.01, e.z), f(q * Math.max(0, a.w - 0.09), a.y + 0.01, a.z));
  }
  for (const a of [S[0], S[n]]) T.quad(f(-a.w * 0.72, -0.35 + a.up, a.z), f(a.w * 0.72, -0.35 + a.up, a.z), f(a.w, a.y, a.z), f(-a.w, a.y, a.z));
  const W = K.of(0x8d6f4c);
  const plank = (z: number, y: number, d = 0.22) => { const t = (z + l) / H.l, k = sec(t * n).w * 0.96; tbox(W, f, -k, k, y, y + 0.05, z - d / 2, z + d / 2, true, false); };
  const cabin = (x: number, z0: number, z1: number, y0: number, y1: number, wall: number, roof: number, panes: number, lean = 0.06) => { const A = K.of(wall), R = K.of(roof), G = K.of(0x39474f), p = (q: number, y: number, z: number) => f(q * (x - (y - y0) * lean), y, z); for (const q of [-1, 1]) { A.quad(p(q, y0, z0), p(q, y0, z1), p(q, y1, z1 - (y1 - y0) * lean), p(q, y1, z0 + (y1 - y0) * lean)); for (let i = 0; i < panes; i++) { const a = z0 + ((z1 - z0) * (i + 0.22)) / panes, e = z0 + ((z1 - z0) * (i + 0.78)) / panes, yy = (t: number) => y0 + (y1 - y0) * t, out = (y: number, z: number) => f(q * (x - (y - y0) * lean + 0.012), y, z); G.quad(out(yy(0.45), a), out(yy(0.45), e), out(yy(0.82), e), out(yy(0.82), a)); } } for (const z of [z0, z1]) A.quad(p(-1, y0, z), p(1, y0, z), p(1, y1, z + (z === z0 ? 1 : -1) * (y1 - y0) * lean), p(-1, y1, z + (z === z0 ? 1 : -1) * (y1 - y0) * lean)); const t = x - (y1 - y0) * lean + 0.06; R.quad(f(-t, y1, z1), f(0, y1 + 0.12, z1), f(0, y1 + 0.12, z0), f(-t, y1, z0)); R.quad(f(0, y1 + 0.12, z1), f(t, y1, z1), f(t, y1, z0), f(0, y1 + 0.12, z0)); };
  switch (kind) {
    case 'dugout': plank(-1.2, 0.2, 0.3); limb(W, f(0.15, 0.34, -1.6), f(-0.3, 0.42, 0.6), 0.03, 0.05, 3); break;
    case 'punt': for (const z of [-3.2, 3.2]) { const k = 0.44; tbox(W, f, -k, k, 0.3, 0.37, z - 0.5, z + 0.5, true, false); } for (const z of [-0.5, 1]) { tbox(K.of(0x9c3f38), f, -0.42, 0.42, 0.16, 0.28, z - 0.4, z + 0.3, true, false); tbox(W, f, -0.45, 0.45, 0.16, 0.62, z - 0.5, z - 0.42); } limb(W, f(0.35, 0.42, -3.2), f(0.42, 0.44, 2.4), 0.025, 0.025, 3); break;
    case 'rowing': for (const z of [-1.5, -0.2, 1]) plank(z, 0.3); for (const q of [-1, 1]) { limb(W, f(q * 0.3, 0.4, -1.3), f(q * 0.42, 0.5, 1.2), 0.025, 0.025, 3); tbox(W, f, q * 0.42 - 0.06, q * 0.42 + 0.06, 0.47, 0.5, 1.1, 1.7); } break;
    case 'barge': {
      tbox(W, f, -1.75, 1.75, 0.75, 0.86, 4, 6.3, true, false); tbox(K.of(0x8a7254), f, -1.5, 1.5, 0.7, 0.86, -7, -4.4, true, false); cabin(1.35, -6.8, -4.6, 0.86, 1.6, 0x7a6144, 0x5f5548, 2);
      if (o.cargo !== false) for (let i = 0; i < 9; i++) { const p = f(-1 + (i % 3), 0.35, -3.2 + Math.floor(i / 3) * 2.4); turn(K.of(o.cargo ?? K.pick([0xb59d6a, 0xa58a5c, 0x8f7c5e])), i % 2 ? [[0.42, 0], [0.48, 0.45], [0.4, 0.95], [0, 0.95]] : [[0.7, 0], [0.6, 0.5], [0, 0.8]], 6, p[0], p[2], p[1]); }
      limb(K.of(0x9a7c52), f(0, 0.3, 2.8), f(0, 11, 2.6), 0.14, 0.08, 5); if (o.sail) { const A = K.of(typeof o.sail === 'number' ? o.sail : 0xa5573a), y = (t: number) => 2.2 + t * 7.6; for (let i = 0; i < 4; i++) { const [s, t] = [i / 4, (i + 1) / 4], belly = (q: number) => 0.9 * Math.sin(q * Math.PI * 0.9 + 0.2); A.quad(f(belly(s), y(s), 2.5), f(belly(t), y(t), 2.5), f(belly(t) + 0.5, y(t) + 0.4, -3.2 + t * 1.6), f(belly(s) + 0.9, y(s) - 0.3, -3.6 + s * 1.6)); } limb(K.of(0x9a7c52), f(0.1, 2, 2.5), f(1, 1.9, -4), 0.07, 0.05, 4); } else limb(K.of(0xb0562f), f(0.12, 2.1, 2.6), f(0.1, 1.9, -4.6), 0.28, 0.2, 5);
      limb(W, f(0, 0.9, -l + 0.1), f(0.2, 1.25, -l + 2), 0.05, 0.04, 3); break;
    }
    case 'narrowboat': { const col = o.trim ?? K.pick([0x2f5d47, 0x8e2f2b, 0x27466e]); cabin(0.9, -l + 2.2, l - 3.2, 0.5, 1.62, col, 0x4b4f4c, 7, 0.09); for (const q of [-1, 1]) K.of(0xd9b04a).quad(f(q * 0.9, 0.6, -l + 2.4), f(q * 0.9, 0.6, l - 3.4), f(q * 0.9, 0.66, l - 3.4), f(q * 0.9, 0.66, -l + 2.4)); { const p = f(0.45, 1.68, -l + 3.4); turn(K.of(0x26282a), [[0.09, 0], [0.09, 0.75], [0.12, 0.8]], 6, p[0], p[2], p[1]); } for (const z of [-2, 0.5]) { const p = f(-0.35, 1.7, z); turn(K.of(0x8e2f2b), [[0.16, 0], [0.22, 0.24]], 6, p[0], p[2], p[1]); leaves(K.of(K.pick([0xd97ba0, 0xe0b23c])), r, [p[0], p[1] + 0.36, p[2]], 0.28, 0.2, 5); } limb(K.of(0xb9a98a), f(0, 0.9, -l + 0.2), f(0, 1.15, -l + 1.7), 0.05, 0.04, 3); break; }
    case 'lighter': if (o.cargo !== false) { const C2 = K.of(o.cargo ?? 0x2b2b2c), p = (x: number, z: number, y: number) => f(x, y, z); for (let i = 0; i < 3; i++) { const [a, e] = [-5.5 + i * 3.7, -1.8 + i * 3.7], h = K.range(1, 1.4), m = (a + e) / 2, k: V2[] = [[-1.9, a], [1.9, a], [1.9, e], [-1.9, e]]; for (let j = 0; j < 4; j++) C2.tri(p(k[j][0], k[j][1], 0.45), p(k[(j + 1) % 4][0], k[(j + 1) % 4][1], 0.45), p(0, m, h)); } } for (const z of [-6.6, 6.6]) tbox(W, f, -1.9, 1.9, 0.72, 0.8, z - 0.5, z + 0.5, true, false); break;
    case 'launch': cabin(0.95, -1.2, 2.2, 0.6, 1.75, 0x8a5b38, 0xd9d2bd, 4); for (const z of [-4.8, -3.2, -1.6]) for (const q of [-1, 1]) limb(K.of(0xc9b26a), f(q * 0.98, 0.7, z), f(q * 0.98, 2.1, z), 0.025, 0.025, 3); { const A = K.of(0xe6dfca); A.quad(f(-1.15, 2.1, -1.2), f(0, 2.25, -1.2), f(0, 2.25, -5.1), f(-1.15, 2.1, -5.1)); A.quad(f(0, 2.25, -1.2), f(1.15, 2.1, -1.2), f(1.15, 2.1, -5.1), f(0, 2.25, -5.1)); } for (const q of [-1, 1]) tbox(K.of(0x7c3f33), f, q > 0 ? 0.55 : -0.95, q > 0 ? 0.95 : -0.55, 0.16, 0.5, -4.6, -1.5, true, false); { const p = f(0, 1.8, 0.8); turn(K.of(0xc9a24a), [[0.15, 0], [0.13, 1.1], [0.18, 1.2]], 7, p[0], p[2], p[1]); } plank(3.6, 0.55, 1.6); break;
    case 'cruiser': { cabin(1.05, -1.1, 2.4, 0.8, 1.75, 0xf3f3ef, 0xf3f3ef, 2, 0.28); tbox(K.of(0xf3f3ef), f, -1.15, 1.15, 0.3, 0.86, 1.6, 2.9, true, false); for (const q of [-1, 1]) K.of(o.trim ?? 0x2f5b8a).quad(f(q * 1.455, 0.45, -3.4), f(q * 1.455, 0.45, 0.6), f(q * 1.455, 0.6, 0.6), f(q * 1.455, 0.6, -3.4)); for (const z of [-3.3, -2]) tbox(K.of(0xd8cfbc), f, -0.9, 0.9, 0.25, 0.62, z - 0.25, z + 0.25, true, false); limb(K.of(0xc9ced1), f(-0.9, 0.9, 3.6), f(0.9, 1.25, 3.3), 0.02, 0.02, 3); break; }
  }
  K.done();
}

/** A towpath or riverside walk: a strip of gravel along a line by the water. 2 triangles a metre. */
export function towpath(b: Builder, lie: Lie, line: readonly XZ[], o: { w?: number; color?: number } = {}) {
  const K = kitbag(b, line[0] ?? [0, 0]), T = K.of(o.color ?? 0xb9a985), w = (o.w ?? 2) / 2, way = walk(line, 2.5), p = (q: (typeof way)[number], u: number): V => { const x = q.x + q.nx * u, z = q.z + q.nz * u; return [x, lie(x, z) + 0.07, z]; };
  for (let i = 0; i + 1 < way.length; i++) T.quad(p(way[i], -w), p(way[i + 1], -w), p(way[i + 1], w), p(way[i], w));
  K.done();
}
