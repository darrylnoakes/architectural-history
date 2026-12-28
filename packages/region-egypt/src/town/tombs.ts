import { P, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { CLIFF_STEP, TERRACE, TOMBS, TOMB_FACE, TOMB_PORCH, cliff, cliffFoot } from './plan';
import { Layers, frame, rubbish } from './small';

/*
 * The rock tombs of lesser men in the foot of the cliff, either side of the great one, in the manner of Qubbet
 * el-Hawa, Beni Hasan and Qau: a ramp up the fallen rock to a levelled forecourt, a front cut back upright into the
 * slope, in it a plain doorway or a porch on pillars left standing in the rock, and below it the chips that came
 * out. The relief (plan.ts) has a pocket at each; `skin` closes the rock over it as it lay before.
 */
type T = (typeof TOMBS)[number];
const END = 2026;
const ROCK = mix(P.desertSand, P.cliffLimestone, 0.45);
const CUT = tint(mix(P.cliffLimestone, P.thebanLimestone, 0.5), 0.02);
const SHADE = 0x2a221b;

/** The cliff as it was before anything was cut in it. */
const rock = (x: number, z: number): number => TERRACE + cliff(x, z, false);
/** Four corners as two triangles that face the way `n` points. */
function face(b: Bag, n: Vec3, p: Vec3, q: Vec3, r: Vec3, s: Vec3): void {
  const [a, c] = [[r[0] - p[0], r[1] - p[1], r[2] - p[2]], [s[0] - q[0], s[1] - q[1], s[2] - q[2]]];
  const dot = (a[1] * c[2] - a[2] * c[1]) * n[0] + (a[2] * c[0] - a[0] * c[2]) * n[1] + (a[0] * c[1] - a[1] * c[0]) * n[2];
  if (dot > 0) b.quad(p, q, r, s);
  else b.quad(s, r, q, p);
}
const spread = (a: number, c: number, step: number): number[] => {
  const n = Math.max(1, Math.round((c - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / n);
};
/** The surface of the cliff over a tomb's pocket; `whole` before the tomb was cut, else open over the forecourt. */
function skin(b: Bag, t: T, whole: boolean): void {
  const z0 = cliffFoot(t.x);
  const [h, out] = [t.half, t.half + 2 * CLIFF_STEP];
  const us = [...spread(-out, -h, 2), ...spread(-h, h, 1.3).slice(1), ...spread(h, out, 2).slice(1)];
  const es = [...spread(-1, TOMB_FACE, 1.2), ...spread(TOMB_FACE, TOMB_FACE + TOMB_PORCH + 2 * CLIFF_STEP, 1.3).slice(1)];
  const at = (u: number, e: number): Vec3 => [t.x + u, rock(t.x + u, z0 + e) + 0.12, z0 + e - 0.1];
  for (let i = 0; i + 1 < us.length; i++)
    for (let k = 0; k + 1 < es.length; k++) {
      if (!whole && us[i] > -h - 0.01 && us[i + 1] < h + 0.01 && es[k + 1] < TOMB_FACE + 0.01) continue;
      face(b, [0, 1, -1], at(us[i], es[k]), at(us[i + 1], es[k]), at(us[i + 1], es[k + 1]), at(us[i], es[k + 1]));
    }
}
/** The height of the opening of a front over its floor. */
const OPEN = 2.9;
function tomb(L: Layers, t: T): void {
  const [z0, h] = [cliffFoot(t.x), t.half];
  const fl = TERRACE + t.floor;
  const p = (u: number, y: number, e: number): Vec3 => [t.x + u, y, z0 + e];
  const f = frame(t.x, 0, z0, 0);
  const F = TOMB_FACE;
  const [C, D, S, R] = [L.of(CUT), L.of(tint(CUT, -0.05)), L.of(SHADE), L.of(ROCK)];
  skin(R, t, false);
  // the two sides of the cut, from the forecourt up to the rock
  const es = spread(0.6, F, 1.4);
  for (const s of [-1, 1])
    for (let k = 0; k + 1 < es.length; k++) {
      const top = (e: number) => Math.max(fl, rock(t.x + s * h, z0 + e) + 0.12);
      face(D, [-s, 0, 0], p(s * h, fl, es[k]), p(s * h, fl, es[k + 1]), p(s * h, top(es[k + 1]), es[k + 1]), p(s * h, top(es[k]), es[k]));
    }
  // the forecourt, made up in front with rubble, and the ramp
  L.box(tint(CUT, -0.03), f, -h, h, TERRACE - 0.3, fl, 0.6, F + 0.2);
  L.box(P.desertGravel, f, -h, h, TERRACE - 0.3, fl + 0.35, 0.25, 0.62);
  const run = t.floor * 2.3;
  const ramp = L.of(tint(P.desertGravel, 0.05));
  face(ramp, [0, 1, 0], p(-0.8, fl + 0.38, 0.3), p(0.8, fl + 0.38, 0.3), p(0.8, TERRACE + 0.02, 0.3 - run), p(-0.8, TERRACE + 0.02, 0.3 - run));
  for (const s of [-0.8, 0.8]) face(ramp, [s, 0, 0], p(s, TERRACE - 0.1, 0.3), p(s, fl + 0.38, 0.3), p(s, TERRACE + 0.02, 0.3 - run), p(s, TERRACE - 0.1, 0.3 - run));
  // the dressed front over the opening, up to where the rock was left rough
  const us = spread(-h, h, 1.3);
  for (let i = 0; i + 1 < us.length; i++) {
    const top = (u: number) => rock(t.x + u, z0 + F) + 0.12;
    face(C, [0, 0, -1], p(us[i], fl + OPEN, F), p(us[i + 1], fl + OPEN, F), p(us[i + 1], top(us[i + 1]), F), p(us[i], top(us[i]), F));
  }
  if (t.pillars) {
    // a porch: jambs at the ends, pillars, a dim back wall with the door and a window either side of it
    const [w, back] = [h - 0.7, F + TOMB_PORCH];
    for (const s of [-1, 1]) L.box(CUT, f, Math.min(s * h, s * w), Math.max(s * h, s * w), fl, fl + OPEN, F, back);
    face(L.of(tint(CUT, -0.3)), [0, 0, -1], p(-w, fl, back), p(w, fl, back), p(w, fl + OPEN, back), p(-w, fl + OPEN, back));
    face(L.of(tint(CUT, -0.36)), [0, -1, 0], p(-w, fl + OPEN, F), p(w, fl + OPEN, F), p(w, fl + OPEN, back), p(-w, fl + OPEN, back));
    face(L.of(tint(CUT, -0.12)), [0, 1, 0], p(-w, fl + 0.03, F), p(w, fl + 0.03, F), p(w, fl + 0.03, back), p(-w, fl + 0.03, back));
    face(S, [0, 0, -1], p(-0.6, fl, back - 0.04), p(0.6, fl, back - 0.04), p(0.6, fl + 2.1, back - 0.04), p(-0.6, fl + 2.1, back - 0.04));
    L.box(CUT, f, -w, w, fl + OPEN - 0.42, fl + OPEN, F + 0.12, F + 0.8);
    for (let i = 0; i < t.pillars; i++) {
      const u = -w + (2 * w * (i + 1)) / (t.pillars + 1);
      if (t.pillars > 2) {
        // cut to eight sides, with a square slab under the beam
        L.heap(CUT, f, u, F + 0.46, [[0.36, fl], [0.31, fl + OPEN - 0.55]], 8);
        L.box(CUT, f, u - 0.36, u + 0.36, fl + OPEN - 0.58, fl + OPEN - 0.4, F + 0.1, F + 0.82);
      } else L.box(CUT, f, u - 0.33, u + 0.33, fl, fl + OPEN - 0.4, F + 0.14, F + 0.8);
    }
  } else {
    // a doorway in a frame, under a drum and a lintel
    face(C, [0, 0, -1], p(-h, fl, F), p(h, fl, F), p(h, fl + OPEN, F), p(-h, fl + OPEN, F));
    face(S, [0, 0, -1], p(-0.55, fl, F - 0.03), p(0.55, fl, F - 0.03), p(0.55, fl + 2, F - 0.03), p(-0.55, fl + 2, F - 0.03));
    for (const s of [-1, 1]) L.box(tint(CUT, 0.04), f, s * 0.75 - 0.2, s * 0.75 + 0.2, fl, fl + 2, F - 0.2, F);
    L.box(tint(CUT, 0.04), f, -1.15, 1.15, fl + 2, fl + 2.42, F - 0.26, F);
  }
  // what came out, tipped down the slope on one side
  const side = t.x % 2 ? 1 : -1;
  L.heap(P.desertGravel, frame(t.x + side * (h * 0.55 + 1.6), TERRACE - 0.1, z0 - 1.2, 0), 0, 0, [[3.6, 0], [2.4, 0.8], [1.1, 1.35], [0, 1.5]], 9, 0.75);
}

const prop = (id: string, since: number | undefined, until: number, build: SiteProp['build']): SiteProp => ({ id, ...(since === undefined ? {} : { since }), ...(until < END ? { until } : {}), build });
const YEARS = [...new Set(TOMBS.map((t) => t.year))];
export const uncut: SiteProp[] = YEARS.map((y) =>
  prop(`cliff-uncut-${-y}`, undefined, y, (b) => {
    const L = new Layers();
    for (const t of TOMBS) if (t.year === y) skin(L.of(ROCK), t, true);
    L.add(b);
  }),
);
export const cliffTombs = (y: number): SiteProp =>
  prop(`tomb-doors-${-y}`, y, END, (b) => {
    const L = new Layers();
    for (const t of TOMBS) if (t.year === y) tomb(L, t);
    L.add(b);
  });

/** The holes of those who came for the gold: rough mouths in the slope with their chips below them. */
export const robbers = prop('tomb-holes', -1050, END, (b) => {
  const L = new Layers();
  for (const [x, e, r] of [[-122, 4.6, 0.7], [-102.5, 3.4, 0.6], [-6, 4.8, 0.65], [16.5, 3.8, 0.7], [41, 4.4, 0.8], [-168, 4, 0.7]]) {
    const z = cliffFoot(x) + e;
    const y = rock(x, z);
    const pts = Array.from({ length: 7 }, (_, i): Vec3 => {
      const a = (i / 7) * Math.PI * 2 + x;
      const k = r * (0.8 + 0.3 * Math.sin(i * 2.4 + x));
      return [x + Math.cos(a) * k * 1.15, y + 0.75 + Math.sin(a) * k, z - 0.55 + Math.sin(a) * k * 0.75];
    });
    for (let i = 1; i + 1 < pts.length; i++) L.of(SHADE).tri(pts[0], pts[i + 1], pts[i]);
    L.heap(P.desertGravel, frame(x, rock(x, z - 2.6) - 0.3, z - 2.6, 0), 0, 0, [[1.9, 0], [0.9, 0.6], [0, 0.75]], 7, 0.8);
  }
  L.add(b);
});

/** Hermits in two of the tombs, from the fourth century: mud walls between the pillars and before a door, limewashed; after them ruined. */
const hermits = (id: string, since: number, until: number, whole: boolean): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    const wash = whole ? P.limewashNile : mix(P.limewashNile, P.mudBrickPale, 0.55);
    for (const x of [-133, -14]) {
      const t = TOMBS.find((k) => k.x === x)!;
      const f = frame(t.x, TERRACE + t.floor, cliffFoot(t.x), 0);
      const [w, F] = [t.pillars ? t.half - 0.7 : t.half - 0.1, TOMB_FACE + (t.pillars ? 0.3 : -2.3)];
      const top = whole ? 2.4 : 1.1;
      L.box(wash, f, -w, -0.9, 0, top, F, F + 0.35);
      L.box(tint(wash, -0.03), f, 0.1, w, 0, whole ? top : 0.6, F, F + 0.35);
      if (!whole) continue;
      L.box(wash, f, -0.9, 0.1, 1.85, top, F, F + 0.35);
      L.box(P.palmLog, f, -0.85, 0.05, 0, 1.85, F + 0.15, F + 0.22);
      L.box(SHADE, f, w * 0.5, w * 0.5 + 0.45, 1.35, 1.8, F - 0.02, F);
      // a bench, a jar and a bin by the wall of the court
      L.box(wash, f, 1, w - 0.2, 0, 0.42, F - 0.6, F);
      L.heap(P.terracotta, f, -w + 0.5, F - 0.6, [[0.14, 0], [0.32, 0.4], [0.16, 0.8]], 6);
    }
    if (whole) rubbish(L, frame(-128, TERRACE, cliffFoot(-128) - 5, 0), 0.7, P.mudBrickPale);
    L.add(b);
  });
export const hermitages = [hermits('tomb-hermits', 380, 1080, true), hermits('tomb-hermits-ruined', 1080, 1700, false)];
