import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { boat } from '../lineages/tank/shared';
import { WATER, field, ground, sandy, shore, type P2 } from './plan';
import { Layers, frame } from './small';
import { freeOnSand as free, rng } from './taken';
import { mover, type Mover } from './traffic';

/*
 * Life on the bed of sand, which the river covers only in the rains: for eight months of the year it is a road, a
 * garden and a beach for boats. Tufts of tall grass hold the drifts; cultivators dig their melon beds down to the
 * damp along the side channels, with a hut of thatch to watch from; ruts run from the crossings to the far villages.
 */
const NOW = 2026;
const piece = (id: string, since: number | undefined, until: number | undefined, fill: (L: Layers, b: Builder) => void): SiteProp => ({
  id,
  ...(since !== undefined ? { since } : {}),
  ...(until !== undefined ? { until } : {}),
  build(b) {
    const L = new Layers();
    fill(L, b);
    L.add(b);
  },
});
const dry = (x: number, z: number, m = 1.5) => sandy(x, z) > 0.9 && shore(x, z) > m && ground(x, z) > WATER + 0.35;
const at = (x: number, z: number, up = 0): Vec3 => [x, ground(x, z) + up, z];

/** Grass and tamarisk in drifts: thick along the edge of the fields, thin towards the water. */
const cover = piece('sands-grass', undefined, undefined, (L) => {
  const r = rng(61);
  const KANS = [mix(P.grassDry, P.riverSand, 0.35), mix(P.grassDry, P.wheatGreen, 0.25), mix(P.thatch, P.grassDry, 0.5)];
  for (let i = 0; i < 130; i++) {
    const [cx, cz] = [-880 + r() * 1760, 30 + Math.sqrt(r()) * 120];
    const thick = 4 + Math.floor(r() * 7);
    for (let k = 0; k < thick; k++) {
      const [x, z] = [cx + (r() - 0.5) * 17, cz + (r() - 0.5) * 8];
      const [s, h, a] = [0.35 + r() * 0.5, 0.7 + r() * 1.1, r() * 6];
      if (!dry(x, z) || !free(x, z, 1, -600, NOW)) continue;
      const T = L.of(k % 5 === 4 ? mix(P.leafDark, P.grassDry, 0.4) : KANS[i % 3]);
      // three spikes from one root, leaning apart
      for (const n of [0, 1, 2]) {
        const d = a + n * 2.1;
        const p = (m: number): Vec3 => at(x + Math.cos(d + m * 2.1) * s * 0.42 + Math.cos(d) * s * 0.3, z - Math.sin(d + m * 2.1) * s * 0.42 - Math.sin(d) * s * 0.3, -0.1);
        const top = at(x + Math.cos(d) * s * 1.5, z - Math.sin(d) * s * 1.5, h * (n ? 0.8 : 1));
        for (const m of [0, 1, 2]) T.tri(p(m), p(m + 1), top);
      }
    }
  }
});

/**
 * The marks of the river and the wind: long low bars of coarse pale sand with the dark of the damp in their lee, in
 * sheaves that run with the stream, closer together towards the water.
 */
const stains = piece('sands-tone', undefined, undefined, (L) => {
  const r = rng(62);
  const TONES = [mix(P.riverSand, P.mud, 0.13), tint(P.riverSand, 0.035), mix(P.riverSand, P.mud, 0.2), mix(P.riverSand, P.thatch, 0.25)];
  for (let i = 0; i < 130; i++) {
    const [cx, cz, turn, gap] = [-880 + r() * 1760, 28 + r() ** 1.3 * 108, (r() - 0.5) * 0.5, 2.6 + r() * 2.6];
    const sheaf = 3 + Math.floor(r() * 5);
    for (let k = 0; k < sheaf; k++) {
      const [long, wide, from] = [12 + r() * 24, 0.35 + r() * 0.7, (r() - 0.5) * 12];
      const n = Math.ceil(long / 4);
      const line = Array.from({ length: n + 1 }, (_, j): [number, number, number] => {
        const u = from + (j / n - 0.5) * long;
        const v = k * gap + Math.sin(u / 7 + i) * 0.9 + u * u * 0.004;
        return [cx + u * Math.cos(turn) - v * Math.sin(turn), cz + u * Math.sin(turn) + v * Math.cos(turn), wide * Math.sin((Math.PI * j) / n)];
      });
      if (!line.every(([x, z]) => dry(x, z, 1.4) && free(x, z, 0.8, -600, NOW))) continue;
      const T = L.of(TONES[(i + (k % 2)) % 4]);
      for (let j = 0; j < n; j++) {
        const [p, q] = [line[j], line[j + 1]];
        const e = (o: [number, number, number], s: number) => at(o[0] - Math.sin(turn) * s * o[2], o[1] + Math.cos(turn) * s * o[2], 0.05);
        if (p[2] < 0.02) T.tri(e(p, 0), e(q, 1), e(q, -1));
        else if (q[2] < 0.02) T.tri(e(p, -1), e(p, 1), e(q, 0));
        else T.quad(e(p, -1), e(p, 1), e(q, 1), e(q, -1));
      }
    }
  }
});

/** The melon beds: trenches from the channel's edge up the slope, a family's ground at a time. */
const melons = piece('melon-beds', -300, undefined, (L) => {
  const r = rng(63);
  const VINE = [mix(P.leaf, P.wheatGreen, 0.4), mix(P.leafDark, P.leaf, 0.5), mix(P.wheatGreen, P.grassDry, 0.3)];
  for (const [n, course] of field.courses.entries()) {
    if (n === 0 || n === 5) continue;
    for (const side of [-1, 1]) {
      let [left, skip, hut, deep] = [5 + Math.floor(r() * 9), Math.floor(r() * 8), false, 7 + r() * 6];
      for (let i = 6; i < course.n - 6; i++) {
        if (skip-- > 0) continue;
        if (left-- <= 0) {
          [left, skip, hut, deep] = [6 + Math.floor(r() * 11), 5 + Math.floor(r() * 13), false, 6 + r() * 9];
          continue;
        }
        const long = deep + r() * 1.5;
        const o = course.half[i] + 2.4;
        const p = (t: number, u: number): P2 => [course.x[i] - course.dz[i] * side * (o + t) + course.dx[i] * u, course.z[i] + course.dx[i] * side * (o + t) + course.dz[i] * u];
        const ends = [p(0, 0), p(long / 2, 0), p(long, 0)];
        if (!ends.every(([x, z]) => dry(x, z, 1.2) && free(x, z, 0.9, -300, NOW))) continue;
        // (inside a bend the beds draw together as they leave the water: every other one is left out there)
        const [q, o1] = [Math.min(course.n - 1, i + 1), course.half[Math.min(course.n - 1, i + 1)] + 2.4 + long];
        const next: P2 = [course.x[q] - course.dz[q] * side * o1, course.z[q] + course.dx[q] * side * o1];
        const gap = Math.hypot(next[0] - ends[2][0], next[1] - ends[2][1]);
        if (gap < 0.8 || (gap < 1.5 && i % 2)) continue;
        const T = L.of(VINE[(left + n) % 3]);
        const [m0, m1] = [at(...p(0.3, 0), 0.24), at(...p(long - 0.3, 0), 0.24)];
        for (const e of [-0.62, 0.62]) {
          const [e0, e1] = [at(...p(0, e), 0.02), at(...p(long, e), 0.02)];
          if (e > 0 === side > 0) T.quad(e0, e1, m1, m0);
          else T.quad(e1, e0, m0, m1);
        }
        if (!hut && left > 2) {
          // the watcher's hut, a tent of thatch open to the beds
          hut = true;
          const [hx, hz] = p(long + 3, 0);
          if (!dry(hx, hz, 2) || !free(hx, hz, 2, -300, NOW)) continue;
          const f = frame(hx, ground(hx, hz), hz, Math.atan2(course.dz[i] * side, -course.dx[i] * side));
          const R = L.of(mix(P.thatch, P.thatchOld, r()));
          for (const s of [-1, 1]) {
            R.quad(f(s * 1.3, 0, -1.5), f(s * 1.3, 0, 1.5), f(0, 1.9, 1.5), f(0, 1.9, -1.5));
            R.quad(f(s * 1.3, 0, 1.5), f(s * 1.3, 0, -1.5), f(0, 1.9, -1.5), f(0, 1.9, 1.5));
          }
          R.tri(f(1.3, 0, -1.45), f(-1.3, 0, -1.45), f(0, 1.9, -1.45));
          L.box(P.terracotta, f, 1.7, 2.1, 0, 0.45, 0.6, 1);
        }
      }
    }
  }
});

/** Lines of wheel ruts over the sand, from the crossings of the day to the lanes of the far bank. */
const RUTS: Record<string, P2[]> = {
  landing: [[-305, 30], [-322, 74], [-372, 112], [-410, 166]],
  ferry: [[-300, 34], [-330, 52], [-420, 74], [-520, 88]],
  boats: [[22, 34], [44, 66], [52, 108], [96, 140], [130, 168]],
  boatsWest: [[22, 36], [8, 72], [-22, 104], [-60, 128], [-110, 166]],
  iron: [[226, 40], [246, 70], [256, 112], [300, 138], [352, 166]],
  strand: [[40, 36], [120, 46], [200, 42]],
  gravel: [[370, 166], [364, 138], [366, 104], [370, 62], [366, 34]],
};
function route(pts: P2[], step: number): { x: number; z: number; a: number }[] {
  const out: { x: number; z: number; a: number }[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const n = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const c = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3);
      out.push({ x: c(0), z: c(1), a: 0 });
    }
  }
  out.forEach((p, i) => {
    const [q, o] = [out[Math.min(out.length - 1, i + 1)], out[Math.max(0, i - 1)]];
    p.a = Math.atan2(q.x - o.x, q.z - o.z);
  });
  return out;
}
const ruts = (id: string, names: string[], since: number | undefined, until: number | undefined) =>
  piece(`sands-ruts-${id}`, since, until, (L) => {
    const T = L.of(mix(P.riverSand, P.mud, 0.34));
    for (const name of names) {
      const r = route(RUTS[name], 5);
      for (const [off, w] of [[-0.75, 0.22], [0.75, 0.22], [2.3, 0.35]]) for (let i = 0; i + 1 < r.length; i++) {
        const [p, q] = [r[i], r[i + 1]];
        if (sandy(p.x, p.z) < 0.4 || sandy(q.x, q.z) < 0.4 || shore(p.x, p.z) < 0.8 || shore(q.x, q.z) < 0.8) continue;
        const e = (o: { x: number; z: number; a: number }, s: number): Vec3 => at(o.x + Math.cos(o.a) * (off + s * w), o.z - Math.sin(o.a) * (off + s * w), 0.07);
        T.quad(e(p, -1), e(p, 1), e(q, 1), e(q, -1));
      }
    }
  });
/** Who is on the way: a file of things along one of the lines, both ways. */
const caravan = (id: string, since: number, until: number, list: [string, number, Mover[]][]) =>
  piece(`sands-caravan-${id}`, since, until >= NOW ? undefined : until, (L) => {
    for (const [name, step, kinds] of list) {
      const r = rng(name.length * 7 + since);
      route(RUTS[name], 2).forEach((p, i, all) => {
        if (i % Math.round(step / 2) !== 3) return;
        const k = Math.floor(i / Math.round(step / 2));
        const dir = k % 3 === 2 ? -1 : 1;
        const o = dir < 0 ? 3.4 : 0;
        const [x, z] = [p.x + Math.cos(p.a) * o, p.z - Math.sin(p.a) * o];
        if (!dry(x, z, 2) || !free(x, z, 1.6, since, until) || i > all.length - 3) return;
        mover(L, kinds[k % kinds.length], at(x, z), p.a + (dir < 0 ? Math.PI : 0) + (r() - 0.5) * 0.12, k * 3 + since);
      });
    }
  });

/** Boats hauled out above the water for tarring, keel down or up, with their planks beside them. */
const hauled = (id: string, since: number, until: number, xs: number[], color: number) =>
  piece(`sands-boats-${id}`, since, until >= NOW ? undefined : until, (L, b) => {
    xs.forEach((x0, i) => {
      for (let z = 24; z < 62; z += 1) {
        if (!dry(x0, z, 4.5) || !free(x0, z, 3.6, since, until)) continue;
        const a = 0.25 + (i % 4) * 0.35;
        boat(b, 7 + (i % 3), at(x0, z, 0.26), a, i % 3 === 1 ? tint(color, 0.08) : color);
        const f = frame(x0, ground(x0, z), z, a);
        L.box(P.pine, f, -2, 1.6, 0, 0.16, 2, 2.5);
        for (const e of [-1.6, 1.4]) L.box(P.oakDark, f, e - 0.1, e + 0.1, -0.1, 0.3, -1.2, 1.2);
        break;
      }
    });
  });

/** Boys at cricket: two wickets and a field. */
const cricket = piece('sands-cricket', 1890, undefined, (L) => {
  const [cx, cz] = [158, 62];
  const f = frame(cx, ground(cx, cz), cz, 0.5);
  for (const e of [-9, 9]) for (const s of [-0.12, 0, 0.12]) L.box(P.oak, f, s - 0.02, s + 0.02, 0, 0.75, e - 0.02, e + 0.02);
  [[0.6, -8], [0.3, 11], [-4, -13], [9, 2], [-11, 4], [14, -9], [-7, 16], [1.5, 8]].forEach(([x, z], i) => {
    const [px, , pz] = f(x, 0, z);
    if (dry(px, pz, 1)) mover(L, 'walker', at(px, pz), i * 1.3, i * 4);
  });
});

export const sandProps: SiteProp[] = [
  cover,
  stains,
  melons,
  ruts('early', ['landing', 'ferry'], undefined, 1570),
  ruts('boats', ['boats', 'boatsWest', 'strand'], 1570, 1884),
  ruts('late', ['iron', 'strand', 'boatsWest'], 1884, undefined),
  ruts('sand-trade', ['gravel'], 1962, undefined),
  caravan('early', -300, 1200, [['landing', 15, ['bullocks', 'walker', 'walker', 'herd', 'camel']], ['ferry', 26, ['walker', 'bullocks', 'walker']]]),
  caravan('sultans', 1200, 1570, [['landing', 13, ['camel', 'camel', 'walker', 'bullocks', 'camel']], ['ferry', 22, ['walker', 'herd', 'bullocks']]]),
  caravan('boats', 1570, 1884, [['boats', 11, ['camel', 'camel', 'bullocks', 'walker', 'camel', 'bullocks', 'walker']], ['boatsWest', 13, ['bullocks', 'walker', 'bullocks', 'herd', 'walker']], ['strand', 17, ['walker', 'camel', 'walker']]]),
  caravan('iron', 1884, 1962, [['iron', 15, ['bullocks', 'walker', 'camelcart', 'walker', 'herd']], ['boatsWest', 17, ['walker', 'bullocks', 'walker']], ['strand', 19, ['walker', 'bullocks', 'walker']]]),
  caravan('late', 1962, NOW, [['iron', 24, ['walker', 'camelcart', 'walker', 'cyclist']], ['gravel', 15, ['trolley', 'camelcart', 'trolley', 'walker', 'bullocks']], ['strand', 22, ['walker', 'walker', 'camelcart']]]),
  hauled('early', -300, 1570, [-282, -246, -344, -352], P.oakDark),
  hauled('boats', 1570, 1884, [-50, 64, 84, 104, -76, 128], P.oakDark),
  hauled('late', 1884, NOW, [-46, 76, 98, 262, -84], P.distemperBlue),
  cricket,
];
