import { P, mix, tint, type SiteProp } from '@ah/kit';
import { ground } from './bend';
import type { P2 } from './plan';
import { Layers, frame, goat, lowPear, lowTree, rng, stones, type Fr } from './small';
import { clearIn, freeIn, reserve } from './taken';

/*
 * The land about the town, near enough to walk to: plots of vines and figs in walls of field stone with a watchman's
 * tower, hedges of prickly pear (the plant comes from America; here from about 1700), the trodden trails of the flocks,
 * and the gravel beds of winter streams. On the plan, like the rest of the scenery.
 *
 * The same places are tried in every age, so a wall stays where it is for as long as its ground is free.
 */
const AGES: [from: number, to: number, share: number][] = [
  [-3300, -2000, 0.35], [-2000, -1150, 0.5], [-1150, -586, 0.85], [-586, -140, 0.45], [-140, 66, 0.9], [66, 300, 0.8], [300, 636, 1], [636, 1099, 0.8], [1099, 1291, 0.6], [1291, 1516, 0.55], [1516, 1700, 0.6], [1700, 1883, 0.8], [1883, 1950, 0.75], [1950, 1977, 0.3],
];
const STONE = [P.fieldStone, tint(P.fieldStone, 0.05), mix(P.fieldStone, P.nariChalk, 0.4)];
const VINE = [mix(P.leaf, P.oliveLeaf, 0.35), mix(P.leaf, P.leafDark, 0.4)];
const TILTH = mix(P.rendzinaSoil, P.terracotta, 0.16);

/** A dry-stone wall from place to place, its top uneven, with a gap here and there where it has fallen. */
function wall(L: Layers, a: P2, c: P2, color: number, r: () => number): void {
  const long = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const n = Math.max(1, Math.round(long / 4.5));
  const [ux, uz] = [(c[0] - a[0]) / long, (c[1] - a[1]) / long];
  for (let i = 0; i < n; i++) {
    const fallen = r() < 0.1;
    const h = fallen ? 0.3 : 0.75 + r() * 0.3;
    const t = ((i + 0.5) * long) / n;
    const [x, z] = [a[0] + ux * t, a[1] + uz * t];
    const f = frame(x, ground(x, z), z, -Math.atan2(uz, ux));
    const w = long / n / 2 + 0.05;
    const wide = fallen ? 0.55 : 0.32;
    const T = L.of(color);
    T.quad(f(-w, -0.2, wide), f(w, -0.2, wide), f(w, h, 0.2), f(-w, h, 0.2));
    T.quad(f(w, -0.2, -wide), f(-w, -0.2, -wide), f(-w, h, -0.2), f(w, h, -0.2));
    T.quad(f(-w, h, 0.2), f(w, h, 0.2), f(w, h, -0.2), f(-w, h, -0.2));
    T.quad(f(w, -0.2, wide), f(w, -0.2, -wide), f(w, h, -0.2), f(w, h, 0.2));
    T.quad(f(-w, -0.2, -wide), f(-w, -0.2, wide), f(-w, h, 0.2), f(-w, h, -0.2));
  }
}
/** The watchman's tower: a round or square hut of field stones, a shade of branches on top in the summer. */
function watchtower(L: Layers, f: Fr, k: number): void {
  const c = STONE[Math.floor(k * 3)];
  if (k < 0.6) L.heap(c, f, 0, 0, [[1.9, -0.2], [1.65, 1.6], [1.5, 3.2], [1.35, 3.25], [0, 3.1]], 9);
  else {
    L.box(c, f, -1.6, 1.6, -0.2, 1.8, -1.6, 1.6);
    L.box(tint(c, 0.03), f, -1.35, 1.35, 1.8, 3.4, -1.35, 1.35);
  }
  L.of(0x2a2420).quad(f(-0.4, 0, 1.88), f(0.4, 0, 1.88), f(0.35, 1.3, 1.78), f(-0.35, 1.3, 1.78));
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) L.box(P.oakDark, f, x - 0.05, x + 0.05, 3.1, 4.9, z - 0.05, z + 0.05);
  L.box(mix(P.reedMat, P.oliveLeaf, 0.4), f, -1.3, 1.3, 4.85, 5, -1.3, 1.3);
}
interface Close { x: number; z: number; w: number; d: number; rot: number; k: number; kind: number }
const closes = AGES.map(([a, c, share]): Close[] => {
  const r = rng(6301);
  const [open, clear] = [freeIn(a, c), clearIn(a, c)];
  const out: Close[] = [];
  for (let i = 0; i < 1700; i++) {
    const [x, z, w, d, rot, k, kind, s] = [-560 + r() * 1020, -560 + r() * 1060, 24 + r() * 20, 18 + r() * 14, (r() - 0.5) * 0.5 + (r() < 0.5 ? 0 : Math.PI / 2), r(), r(), r()];
    if (s > share || Math.hypot(x - 20, z + 20) > 560 || out.length > 46) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < (Math.hypot(o.w, o.d) + Math.hypot(w, d)) / 2 + 3)) continue;
    const f = frame(x, 0, z, rot);
    let good = true;
    for (let u = -2; u <= 2 && good; u++) for (let v = -2; v <= 2 && good; v++) {
      const [px, , pz] = f((u * w) / 4, 0, (v * d) / 4);
      good = open(px, pz, 4.5) && clear(px, pz, 3) && Math.abs(ground(px, pz) - ground(x, z)) < 0.25;
    }
    if (good) out.push({ x, z, w, d, rot, k, kind });
  }
  for (const o of out) reserve(o.x, o.z, o.w + 2, o.d + 2, o.rot, a, c, true);
  return out;
});
const vineyards = AGES.map(([a, c], n): SiteProp => ({
  id: `fields-closes-${n + 1}`,
  since: a,
  until: c,
  build(b) {
    const L = new Layers();
    for (const o of closes[n]) {
      const r = rng(Math.floor(o.k * 1e6));
      const g = ground(o.x, o.z);
      const f = frame(o.x, g, o.z, o.rot);
      const at = (x: number, z: number): P2 => { const p = f(x, 0, z); return [p[0], p[2]]; };
      const [w, d] = [o.w / 2, o.d / 2];
      const T = L.of(o.kind < 0.72 ? TILTH : mix(TILTH, P.summerGrass, 0.5));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const [u0, u1, v0, v1] = [-w + (i * o.w) / 4, -w + ((i + 1) * o.w) / 4, -d + (j * o.d) / 3, -d + ((j + 1) * o.d) / 3];
        T.quad(f(u0, 0.05, v1), f(u1, 0.05, v1), f(u1, 0.05, v0), f(u0, 0.05, v0));
      }
      // from 1700 on half of the closes have pear instead of a wall on two sides
      const pear = a >= 1700 && a < 1950 && o.k > 0.45;
      const color = STONE[Math.floor(o.k * 30) % 3];
      const sides: [P2, P2][] = [[at(-w, d), at(-2, d)], [at(1, d), at(w, d)], [at(w, d), at(w, -d)], [at(w, -d), at(-w, -d)], [at(-w, -d), at(-w, d)]];
      sides.forEach(([p, q], i) => {
        if (!pear || i < 2) return wall(L, p, q, color, r);
        const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (let t = 1.2; t < long - 1; t += 2.3) lowPear(L, p[0] + ((q[0] - p[0]) * t) / long + (r() - 0.5) * 0.5, g, p[1] + ((q[1] - p[1]) * t) / long + (r() - 0.5) * 0.5, r());
      });
      if (o.kind < 0.5) {
        // vines trailing in rows
        for (let v = -d + 2; v < d - 1.4; v += 2.4) for (let u = -w + 1.6 + r() * 2; u < w - 3; ) {
          const long = 3 + r() * 5;
          const e = Math.min(w - 1.4, u + long);
          const V = L.of(VINE[Math.floor(r() * 2)]);
          const h = 0.5 + r() * 0.3;
          V.quad(f(u, 0, v + 0.5), f(e, 0, v + 0.5), f(e - 0.3, h, v), f(u + 0.3, h, v));
          V.quad(f(e, 0, v - 0.5), f(u, 0, v - 0.5), f(u + 0.3, h, v), f(e - 0.3, h, v));
          V.tri(f(e, 0, v + 0.5), f(e, 0, v - 0.5), f(e - 0.3, h, v));
          V.tri(f(u, 0, v - 0.5), f(u, 0, v + 0.5), f(u + 0.3, h, v));
          u = e + 0.5 + r() * 1.2;
        }
      } else for (let u = -w + 4; u < w - 2.5; u += 6.5) for (let v = -d + 4; v < d - 2.5; v += 6.5) if (r() < 0.82) {
        const [x, z] = at(u + (r() - 0.5) * 1.6, v + (r() - 0.5) * 1.6);
        lowTree(L, o.kind < 0.72 ? 'fig' : o.kind < 0.86 ? 'almond' : 'olive', x, g, z, 3 + r() * 1.2, r());
      }
      if (o.k < 0.62 && o.kind < 0.8 && a >= -2000) { const [x, z] = at(w - 3.2, -d + 3.2); watchtower(L, frame(x, g, z, o.rot), (o.k * 7) % 1); }
      if (r() < 0.5) { const [x, z] = at(-w + 2.2, d - 2.4); stones(L, frame(x, g, z), 1, color); }
    }
    L.add(b);
  },
}));

/** Trails the flocks have trodden between the town, the wadi and the hills. */
const TRAILS: P2[][] = [
  [[104, 92], [170, 178], [262, 196], [330, 214], [400, 158], [452, 120]],
  [[300, 84], [352, 60], [404, 74], [456, 20]],
  [[120, -174], [168, -208], [196, -262]],
  [[-60, 128], [-40, 240], [-90, 330], [-60, 460], [-130, 600]],
  [[-214, 60], [-300, 30], [-360, 54], [-450, -20], [-560, 10], [-680, -40]],
  [[330, -150], [372, -90], [420, -76], [470, -90]],
  [[-20, -350], [40, -430], [20, -520], [90, -640]],
];
const TRAIL = mix(P.rendzinaSoil, P.nariChalk, 0.35);
const trails: SiteProp = {
  id: 'fields-trails',
  since: -3300,
  until: 1900,
  build(b) {
    const L = new Layers();
    for (const [k, t] of TRAILS.entries()) for (const off of [0, 1.3]) {
      const line: P2[] = [];
      for (let i = 0; i + 1 < t.length; i++) {
        const [p, q] = [t[i], t[i + 1]];
        const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5);
        for (let j = 0; j < n; j++) {
          const s = (i + j / n) * 5;
          line.push([p[0] + ((q[0] - p[0]) * j) / n + Math.sin(s * 1.7 + k) * 2.2 + off * Math.sin(s * 0.9 + 1), p[1] + ((q[1] - p[1]) * j) / n + Math.cos(s * 1.3 + k * 2) * 2.2 + off * Math.cos(s * 0.7)]);
        }
      }
      for (let i = 0; i + 1 < line.length; i++) {
        const [[x, z], [u, v]] = [line[i], line[i + 1]];
        const l = Math.hypot(u - x, v - z);
        const [nx, nz] = [(-(v - z) / l) * 0.28, ((u - x) / l) * 0.28];
        const y = (px: number, pz: number) => ground(px, pz) + 0.06 + off * 0.045;
        L.of(TRAIL).quad([x + nx, y(x + nx, z + nz), z + nz], [u + nx, y(u + nx, v + nz), v + nz], [u - nx, y(u - nx, v - nz), v - nz], [x - nx, y(x - nx, z - nz), z - nz]);
      }
    }
    L.add(b);
  },
};

/** Winter streams that come down to the wadi: a bed of gravel, dry from April to November, with bushes along it. */
const BEDS: [P2, number][][] = [
  [[[-300, -640], 1.6], [[-286, -560], 2], [[-312, -480], 2.4], [[-284, -420], 2.8], [[-300, -366], 3.4]],
  [[[236, -600], 1.4], [[208, -520], 2], [[230, -440], 2.4], [[196, -380], 3], [[206, -318], 3.6]],
  [[[-380, -196], 1.2], [[-366, -238], 1.8], [[-384, -286], 2.4], [[-376, -326], 3.2]],
];
const beds: SiteProp = {
  id: 'fields-winter-streams',
  build(b) {
    const L = new Layers();
    const r = rng(6400);
    for (const bed of BEDS) {
      const pts: [number, number, number][] = [];
      for (let i = 0; i + 1 < bed.length; i++) for (let j = 0; j < 12; j++) {
        const [[p, a], [q, c]] = [bed[i], bed[i + 1]];
        const t = j / 12;
        const s = (i + t) * 4;
        pts.push([p[0] + (q[0] - p[0]) * t + Math.sin(s * 1.9) * 5, p[1] + (q[1] - p[1]) * t, (a + (c - a) * t) * (0.8 + 0.3 * Math.sin(s * 3.1))]);
      }
      for (let i = 0; i + 1 < pts.length; i++) {
        const [[x, z, w], [u, v, e]] = [pts[i], pts[i + 1]];
        const q = (x0: number, z0: number, y: number): [number, number, number] => [x0, ground(x0, z0) + y, z0];
        L.of(mix(P.wadiGravel, P.rendzinaSoil, 0.45)).quad(q(x - w - 1.2, z, 0.04), q(u - e - 1.2, v, 0.04), q(u + e + 1.2, v, 0.04), q(x + w + 1.2, z, 0.04));
        L.of(P.wadiGravel).quad(q(x - w * 0.6, z, 0.085), q(u - e * 0.6, v, 0.085), q(u + e * 0.6, v, 0.085), q(x + w * 0.6, z, 0.085));
        if (r() < 0.55) { const s = r() < 0.5 ? -1 : 1; lowTree(L, 'bush', x + s * (w + 1.5 + r()), ground(x, z), z + r() * 3, 0.8 + r() * 0.9, r()); }
        if (r() < 0.2) stones(L, frame(x + (r() - 0.5) * w, ground(x, z), z), 0.6, P.wadiGravel);
      }
    }
    L.add(b);
  },
};
/** A flock on the way, with its herd. */
const flocks = AGES.map(([a, c]): SiteProp => ({
  id: `fields-flocks-${a}`,
  since: a,
  until: c,
  build(b) {
    const L = new Layers();
    const r = rng(6500 + Math.abs(a));
    for (const [x, z] of [[176, 176], [398, 160], [-52, 300], [30, -470]] as P2[]) for (let i = 0; i < 9; i++) {
      const [px, pz] = [x + (r() - 0.5) * 11, z + (r() - 0.5) * 9];
      goat(L, frame(px, ground(px, pz), pz, r() * 6.28), [P.castIron, 0x4a3a2e, 0xd8cdb8, 0x8a6a4a][Math.floor(r() * 4)]);
    }
    L.add(b);
  },
}));

export const countryProps: SiteProp[] = [beds, trails, ...vineyards, ...flocks];
