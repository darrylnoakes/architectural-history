import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { ground, type P2 } from './plan';
import { Bag, Layers, frame, rng } from './small';
import { WALLS, type Wall } from './wallground';

/*
 * The town walls outside the plots of the gates and the castle, along the lines of wallground.ts. Each kind has the
 * measures and the colours of the gate or the castle it meets. A wall goes over uneven ground in steps: every piece of
 * it, some five metres long, has a level top. When a wall's time is over it lies broken along the same line.
 */
interface Kind {
  /** Heights: of the stone foot (all stone if it is the walk's), of the walk, of the breast wall, of its merlons. */
  foot: number;
  walk: number;
  top: number;
  merlon: [w: number, gap: number, h: number] | null;
  /** How far the breast wall reaches in from the outer face. */
  breast: number;
  stone: number;
  body: number;
  tile?: number;
  block: [length: number, course: number, share: number];
  /** Great blocks fitted close: the face between them is dark. */
  great?: boolean;
}
/** A wall's measures: its kind's, or its own where it has them. */
const kindOf = (w: Wall): Kind => {
  const k = KINDS[w.kind];
  return w.walk === undefined ? k : { ...k, foot: w.walk, walk: w.walk, top: w.top ?? w.walk + 0.9, merlon: w.plain ? null : k.merlon };
};
const LIME = tint(P.rubble, 0);
const BOULDER = P.citadelStone;
const KINDS: Record<Wall['kind'], Kind> = {
  mudbrick: { foot: 0.95, walk: 4.6, top: 5.65, merlon: null, breast: 0.5, stone: tint(P.fieldStone, 0.02), body: mix(P.mudbrick, P.mudPlaster, 0.6), tile: P.corinthTile, block: [0.8, 0.32, 0.5] },
  classical: { foot: 2, walk: 6.2, top: 7.1, merlon: [1.3, 0.9, 0.9], breast: 0.55, stone: tint(P.porosStone, -0.04), body: mix(P.mudPlaster, P.stucco, 0.35), tile: P.corinthTile, block: [1.35, 0.5, 0.75] },
  late: { foot: 6.4, walk: 6.4, top: 7.3, merlon: [1.2, 0.8, 0.85], breast: 0.6, stone: tint(P.porosStone, -0.03), body: tint(P.porosStone, -0.03), block: [1.15, 0.6, 0.35] },
  rock: { foot: 4, walk: 4, top: 4.9, merlon: [1, 0.75, 0.85], breast: 0.5, stone: LIME, body: LIME, block: [1.2, 0.6, 0.35] },
  greek: { foot: 4, walk: 4, top: 4.9, merlon: null, breast: 0.6, stone: tint(P.citadelStone, 0.02), body: tint(P.citadelStone, 0.02), block: [1.25, 0.8, 1], great: true },
  cyclopean: { foot: 5.4, walk: 5.4, top: 6.3, merlon: null, breast: 0.75, stone: BOULDER, body: tint(P.mudbrick, 0.04), block: [1.75, 1.1, 1], great: true },
  port: { foot: 3.7, walk: 3.7, top: 5.3, merlon: null, breast: 1.5, stone: P.porosStone, body: P.porosStone, block: [1, 0.46, 0.3] },
};
interface Piece {
  a: P2;
  c: P2;
  /** Directions of the cuts at its two ends, square to the wall or along the mitre of a corner. */
  na: P2;
  nc: P2;
  y: number;
  /** Lowest ground under it. */
  low: number;
  /** Its two ends are hidden in the next pieces, which are as high. */
  ja?: boolean;
  jc?: boolean;
}
const left = ([ax, az]: P2, [cx, cz]: P2): P2 => {
  const l = Math.hypot(cx - ax, cz - az);
  return [(cz - az) / l, -(cx - ax) / l];
};
/** The wall cut into short pieces, with its openings left out. */
function pieces(w: Wall, step = 5.4): Piece[] {
  const out: Piece[] = [];
  const n = w.pts.length - 1;
  const sides = w.pts.slice(1).map((c, i) => left(w.pts[i], c));
  // (where another length of the same wall goes on from its end, the two are cut to one mitre)
  const same = (a: P2, c: P2) => Math.hypot(a[0] - c[0], a[1] - c[1]) < 0.01;
  const goesOn = (v: Wall) => v !== w && v.kind === w.kind && v.since === w.since;
  const before = WALLS.find((v) => goesOn(v) && same(v.pts[v.pts.length - 1], w.pts[0]))?.pts.slice(-2);
  const after = WALLS.find((v) => goesOn(v) && same(v.pts[0], w.pts[n]))?.pts.slice(0, 2);
  const mitre = (i: number): P2 => {
    const p = i > 0 ? sides[i - 1] : before ? left(before[0], before[1]) : sides[0];
    const q = i < n ? sides[i] : after ? left(after[0], after[1]) : sides[n - 1];
    const k = 1 + p[0] * q[0] + p[1] * q[1];
    return [(p[0] + q[0]) / k, (p[1] + q[1]) / k];
  };
  for (let i = 0; i < n; i++) {
    const [a, c, s] = [w.pts[i], w.pts[i + 1], sides[i]];
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const [ux, uz] = [(c[0] - a[0]) / L, (c[1] - a[1]) / L];
    // the stretches between the openings on this side
    const cuts = (w.gates ?? []).map((g) => ({ t: (g.x - a[0]) * ux + (g.z - a[1]) * uz, d: Math.abs((g.x - a[0]) * uz - (g.z - a[1]) * ux), h: g.w / 2 })).filter((g) => g.d < 1 && g.t > 0 && g.t < L).sort((p, q) => p.t - q.t);
    let from = 0;
    for (const [t0, t1] of [...cuts.map((g): P2 => [g.t - g.h, g.t + g.h]), [L, L] as P2]) {
      const m = Math.max(1, Math.round((t0 - from) / step));
      for (let k = 0; k < m; k++) {
        const [u, v] = [from + ((t0 - from) * k) / m, from + ((t0 - from) * (k + 1)) / m];
        const at = (t: number): P2 => [a[0] + ux * t, a[1] + uz * t];
        const [p, q] = [at(u), at(v)];
        const hs = [0, 0.5, 1].flatMap((f) => [-w.inn, w.out].map((o) => ground(p[0] + (q[0] - p[0]) * f + s[0] * o, p[1] + (q[1] - p[1]) * f + s[1] * o)));
        out.push({ a: p, c: q, na: u === 0 ? mitre(i) : s, nc: v === L ? mitre(i + 1) : s, y: hs.reduce((e, h) => e + h, 0) / 6, low: Math.min(...hs) - 0.3 });
      }
      from = t1;
    }
  }
  for (let k = 1; k < out.length; k++) {
    const [p, q] = [out[k - 1], out[k]];
    if (Math.hypot(p.c[0] - q.a[0], p.c[1] - q.a[1]) < 0.01 && Math.abs(p.y - q.y) < 0.01) p.jc = q.ja = true;
  }
  return out;
}
/** A block of wall along a piece, between two distances from its line (outward is positive). */
function slab(T: Bag, p: Piece, o0: number, o1: number, y0: number, y1: number, t0 = 0, t1 = 1): void {
  const at = (t: number, o: number, y: number): [number, number, number] => {
    const [nx, nz] = [p.na[0] + (p.nc[0] - p.na[0]) * t, p.na[1] + (p.nc[1] - p.na[1]) * t];
    return [p.a[0] + (p.c[0] - p.a[0]) * t + nx * o, y, p.a[1] + (p.c[1] - p.a[1]) * t + nz * o];
  };
  // (walking from a to c the outside is on the left)
  T.quad(at(t1, o1, y0), at(t0, o1, y0), at(t0, o1, y1), at(t1, o1, y1));
  T.quad(at(t0, o0, y0), at(t1, o0, y0), at(t1, o0, y1), at(t0, o0, y1));
  T.quad(at(t1, o0, y1), at(t1, o1, y1), at(t0, o1, y1), at(t0, o0, y1));
  if (!(p.ja && t0 === 0)) T.quad(at(t0, o1, y0), at(t0, o0, y0), at(t0, o0, y1), at(t0, o1, y1));
  if (!(p.jc && t1 === 1)) T.quad(at(t1, o0, y0), at(t1, o1, y0), at(t1, o1, y1), at(t1, o0, y1));
}
/** Stones drawn on a face, a little proud of it. */
function faced(L: Layers, p: Piece, o: number, y0: number, y1: number, color: number, [len, course, share]: Kind['block'], r: () => number, great = false): void {
  const W = Math.hypot(p.c[0] - p.a[0], p.c[1] - p.a[1]);
  const [ux, uz] = [(p.c[0] - p.a[0]) / W, (p.c[1] - p.a[1]) / W];
  const s = left(p.a, p.c);
  const e = o + Math.sign(o) * 0.025;
  const at = (t: number, y: number): [number, number, number] => [p.a[0] + ux * t + s[0] * e, y, p.a[1] + uz * t + s[1] * e];
  for (let y = y0, j = 0; y < y1 - 0.12; y += course, j++)
    for (let t = great ? 0.02 : 0.1 + (j % 2 ? len / 2 : 0), first = great && j % 2 ? len / 2 : 0; t < W - 0.35; t += first || len, first = 0) {
      const [k, q] = [r(), r()];
      if (k > share) continue;
      const [u, v] = [t + 0.03, Math.min(W - 0.05, t + len * (great ? 0.97 : 0.72 + q * 0.25))];
      const [h0, h1] = [y + 0.03, Math.min(y1, y + course) - 0.03];
      const T = L.of(tint(color, q < 0.35 ? 0.03 : q < 0.7 ? -0.025 : 0.012));
      if (o > 0) T.quad(at(v, h0), at(u, h0), at(u, h1), at(v, h1));
      else T.quad(at(u, h0), at(v, h0), at(v, h1), at(u, h1));
    }
}
const solid = (b: Builder, p: Piece, w: Wall): void => {
  const s = left(p.a, p.c);
  const off = (w.out - w.inn) / 2;
  b.collider(Math.hypot(p.c[0] - p.a[0], p.c[1] - p.a[1]) + 0.2, w.out + w.inn, { at: [(p.a[0] + p.c[0]) / 2 + s[0] * off, 0, (p.a[1] + p.c[1]) / 2 + s[1] * off], rotY: Math.atan2(-(p.c[1] - p.a[1]), p.c[0] - p.a[0]) });
};
/** The stone body of a length of wall. Where its blocks are great ones, what shows between them is dark and its top is of their colour. */
const foot = (L: Layers, K: Kind, p: Piece, w: Wall, top: number, color: number): void => {
  slab(L.of(K.great ? tint(color, -0.11) : color), p, -w.inn, w.out, p.low, K.great ? top - 0.1 : top);
  if (K.great) slab(L.of(color), p, -w.inn - 0.02, w.out + 0.02, top - 0.1, top);
};
/** The towers on a wall's line, `k` of their height still standing. */
const towers = (b: Builder, L: Layers, w: Wall, K: Kind, r: () => number, k = 1): void => {
  for (const { x, z, s, h } of w.towers ?? []) {
    const e = s / 2;
    const hs = [-e, 0, e].flatMap((u) => [-e, 0, e].map((v) => ground(x + u, z + v)));
    const [low, y] = [Math.min(...hs) - 0.4, Math.max(...hs)];
    const [f, color, top] = [frame(x, 0, z), k < 1 ? mix(K.stone, P.rendzinaSoil, 0.14) : K.stone, y + h * k];
    L.box(K.great ? tint(color, -0.11) : color, f, -e, e, low, top - 0.1, -e, e);
    L.box(color, f, -e - 0.02, e + 0.02, top - 0.1, top, -e - 0.02, e + 0.02);
    const q: P2[] = [[x + e, z - e], [x - e, z - e], [x - e, z + e], [x + e, z + e]];
    q.forEach((c, i) => {
      const [a, n] = [q[(i + 1) % 4], left(q[(i + 1) % 4], c)];
      const p: Piece = { a, c, na: n, nc: n, y, low };
      faced(L, p, 0.002, low + 0.2, top, color, K.block, r, K.great);
      if (k < 1) return;
      slab(L.of(color), p, -0.5, -0.01, top, top + 0.9);
      if (K.merlon) for (const t of [0.01, 0.38, 0.75]) slab(L.of(color), p, -0.5, -0.01, top + 0.9, top + 1.75, t, t + 0.24);
    });
    b.collider(s, s, { at: [x, 0, z] });
  }
};
const standing = (w: Wall) => (b: Builder): void => {
  const [K, L, r] = [kindOf(w), new Layers(), rng(w.id.length * 31 + Math.abs(w.since))];
  for (const p of pieces(w)) {
    const y = p.y;
    foot(L, K, p, w, y + K.foot, K.stone);
    faced(L, p, w.out, y + 0.05, y + K.foot, K.stone, K.block, r, K.great);
    faced(L, p, -w.inn, y + 0.05, y + K.foot, K.stone, [K.block[0], K.block[1], K.great ? 1 : K.block[2] * 0.5], r, K.great);
    if (K.walk > K.foot) slab(L.of(K.body), p, -w.inn + 0.08, w.out - 0.08, y + K.foot, y + K.walk);
    slab(L.of(K.body), p, w.out - 0.05 - K.breast, w.out - 0.05, y + K.walk, y + K.top);
    if (K.tile !== undefined && !K.merlon) slab(L.of(K.tile), p, w.out - K.breast - 0.25, w.out + 0.12, y + K.top, y + K.top + 0.16);
    if (K.merlon) {
      const W = Math.hypot(p.c[0] - p.a[0], p.c[1] - p.a[1]);
      const n = Math.max(1, Math.round(W / (K.merlon[0] + K.merlon[1])));
      for (let i = 0; i < n; i++) {
        const [t0, t1] = [(i + 0.2) / n, (i + 0.2) / n + K.merlon[0] / W];
        slab(L.of(K.body), p, w.out - 0.05 - K.breast, w.out - 0.05, y + K.top, y + K.top + K.merlon[2], t0, t1);
        if (K.tile !== undefined) slab(L.of(K.tile), p, w.out - 0.12 - K.breast, w.out + 0.02, y + K.top + K.merlon[2], y + K.top + K.merlon[2] + 0.1, t0 - 0.02, t1 + 0.02);
      }
    }
    solid(b, p, w);
  }
  // the openings: two posts and a beam of oak over the road
  for (const g of w.gates ?? []) {
    const i = w.pts.findIndex((a, k) => k + 1 < w.pts.length && Math.abs((g.x - a[0]) * (w.pts[k + 1][1] - a[1]) - (g.z - a[1]) * (w.pts[k + 1][0] - a[0])) < 1 && Math.min(a[0], w.pts[k + 1][0]) - 1 < g.x && Math.max(a[0], w.pts[k + 1][0]) + 1 > g.x && Math.min(a[1], w.pts[k + 1][1]) - 1 < g.z && Math.max(a[1], w.pts[k + 1][1]) + 1 > g.z);
    const [a, c] = [w.pts[i], w.pts[i + 1]];
    const f = frame(g.x, ground(g.x, g.z), g.z, Math.atan2(-(c[1] - a[1]), c[0] - a[0]) + Math.PI);
    const h = g.h ?? Math.min(4, K.walk - 0.5);
    if (g.h === undefined) L.box(P.oakDark, f, -g.w / 2 - 0.2, g.w / 2 + 0.2, h - 0.35, h, -w.inn - 0.05, w.out + 0.05);
    else L.box(P.porosStone, f, -g.w / 2 - 0.3, g.w / 2 + 0.3, h - 0.45, h, -w.inn - 0.03, w.out + 0.03);
    const t = g.h === undefined ? 0.1 : 0;
    L.box(K.body, f, -g.w / 2, g.w / 2, h, K.walk, -w.inn + t, w.out - t);
    if (t === 0) {
      const [u, v] = [(c[0] - a[0]) / Math.hypot(c[0] - a[0], c[1] - a[1]), (c[1] - a[1]) / Math.hypot(c[0] - a[0], c[1] - a[1])];
      const [p, q]: P2[] = [[g.x - (u * g.w) / 2, g.z - (v * g.w) / 2], [g.x + (u * g.w) / 2, g.z + (v * g.w) / 2]];
      const y = ground(g.x, g.z);
      for (const o of [w.out, -w.inn]) faced(L, { a: p, c: q, na: left(p, q), nc: left(p, q), y, low: y }, o, y + h + 0.05, y + K.walk, K.body, K.block, r, K.great);
    }
    L.box(K.body, f, -g.w / 2, g.w / 2, K.walk, K.top, w.out - 0.05 - K.breast, w.out - 0.05);
    if (g.h === undefined) for (const s of [-1, 1]) L.box(tint(P.oak, -0.04), f, s * (g.w / 2 - 0.09) - 0.09, s * (g.w / 2 - 0.09) + 0.09, 0, h - 0.35, -w.inn - g.w / 2 + 0.2, -w.inn);
  }
  towers(b, L, w, K, r);
  L.add(b);
};
/** What is left of it: stretches of its foot and heaps of stone, with gaps where the stone has been carried off. */
const broken = (w: Wall, high: number, share: number) => (b: Builder): void => {
  const [K, L, r] = [KINDS[w.kind], new Layers(), rng(w.id.length * 57 + 11)];
  const color = mix(K.stone, P.rendzinaSoil, 0.14);
  for (const p of pieces(w, 2.7)) {
    p.ja = p.jc = false;
    const [k, h, q] = [r(), r(), r()];
    if (k > share) {
      if (k > 0.93) L.heap(mix(color, P.rendzinaSoil, 0.3), frame((p.a[0] + p.c[0]) / 2, p.low + 0.3, (p.a[1] + p.c[1]) / 2, k * 40), 0, 0, [[1.5, 0], [0.9, 0.45], [0, 0.65]], 7, 0.7);
      continue;
    }
    const top = p.y + high * (0.3 + 0.7 * h * h) + 0.15;
    foot(L, K, p, w, top, color);
    const s = left(p.a, p.c);
    const turns = Math.hypot(p.na[0] - s[0], p.na[1] - s[1]) + Math.hypot(p.nc[0] - s[0], p.nc[1] - s[1]) > 0.05;
    if (q < 0.6 && !turns) slab(L.of(tint(color, -0.02)), p, -w.inn + 0.3, w.out - 0.2, top, top + 0.45, 0.1 + q * 0.3, 0.6 + q * 0.5);
    faced(L, p, w.out, p.y + 0.05, top, color, K.block, r, K.great);
    faced(L, p, -w.inn, p.y + 0.05, top, color, K.block, r, K.great);
    if (high > 1.6) solid(b, p, w);
  }
  towers(b, L, w, K, r, 0.45);
  L.add(b);
};
const BROKEN: Record<Wall['kind'], [high: number, share: number]> = { mudbrick: [0.8, 0.5], classical: [1.7, 0.62], late: [2.1, 0.55], rock: [3.3, 0.88], greek: [2.6, 0.72], cyclopean: [3.2, 0.93], port: [1, 0.4] };
export const wallProps: SiteProp[] = WALLS.flatMap((w): SiteProp[] => {
  const up: SiteProp = { id: `wall-${w.id}`, since: w.since, until: w.until, solid: true, build: standing(w) };
  if (w.ruin === undefined) return [up];
  const down: SiteProp = { id: `wall-${w.id}-broken`, since: w.until, solid: true, build: broken(w, ...BROKEN[w.kind]) };
  if (w.ruin < 2026) down.until = w.ruin;
  return [up, down];
});
