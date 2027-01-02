import { drawn as plots } from '../plots';
import { MOUND, rim, type P2 } from './plan';
import { ways as roads } from './roads';
import { rng } from './small';
import { block, meet, sizeOf, stays, strips, type Block } from './sizes';
import { WALLED } from './wallground';

/*
 * The mass of the old town: the houses that fill the ground between and behind the plots, wall against wall, and the blind
 * alleys that lead in to them. This file finds the lots and their years; oldhouse.ts draws them.
 *
 * An old town of this country is no row of houses on lawns. Courtyard houses stand against one another on every side; a door on a
 * lane or at the end of an alley is all a passer-by sees of one. So every piece of ground that no plot, street, wall or alley
 * needs is a lot, for just the years in which it is free, the largest lots first. Each is then lived in while its quarter
 * is, and rebuilt about every 130 years in the manner of the day.
 *
 * Time is cut into courses (`CUTS`), and a lot's years are bits of a mask, so that thousands of places can be tried at once.
 * Everything is on the plan, before the bends (bend.ts).
 */
export const END = 2026;
const CUTS: number[] = [];
for (let y = -3000; y < -2500; y += 50) CUTS.push(y);
CUTS.push(-2500);
for (let y = -1740; y < -590; y += 36) CUTS.push(y);
CUTS.push(-586);
for (let y = -130; y < 1060; y += 26) CUTS.push(y);
for (let y = 1068; y < 1850; y += 26) CUTS.push(y);
for (let y = 1850; y < END; y += 8) CUTS.push(y);
CUTS.push(END);
const N = CUTS.length - 1;
const WORDS = Math.ceil(N / 32);
type Mask = Uint32Array;
/** The courses that overlap these years. */
const courses = (from: number, to: number): Mask => {
  const m = new Uint32Array(WORDS);
  for (let i = 0; i < N; i++) if (CUTS[i] < to && CUTS[i + 1] > from) m[i >> 5] |= 1 << (i & 31);
  return m;
};
const bit = (m: Mask, i: number): boolean => ((m[i >> 5] >>> (i & 31)) & 1) === 1;
const count = (m: Mask): number => {
  let n = 0;
  for (let w of m) for (; w; w &= w - 1) n++;
  return n;
};

/** What a quarter is, where, and how full of houses it is, year by year: [until, share of the lots lived in]. Ground gets empty at once in 1068, in an earthquake. */
interface Quarter {
  area: readonly [x0: number, x1: number, z0: number, z1: number];
  from: number;
  full: P2[];
  y: number;
}
const QUARTERS: Quarter[] = [
  { area: [98, 332, -84, 42], from: -3000, full: [[-2500, 0.7], [-1740, 0], [-1550, 0.85], [-1400, 0.7], [-1150, 0.8], [-1000, 0.6], [-733, 0.95], [-586, 0.75]], y: MOUND.h },
  { area: [-34, 78, -184, 106], from: -130, full: [[-40, 0.7], [66, 0.9], [100, 0.6], [300, 0.92], [716, 1]], y: 0 },
  { area: [-214, 78, -184, 104], from: 716, full: [[760, 0.6], [1030, 1], [1068, 0.85], [1190, 0.62], [1270, 0.74], [1350, 0.94], [1500, 0.8], [1700, 0.88], [1929, 0.98], [1951, 0.9], [1960, 0.6], [1972, 0.42], [END, 0.34]], y: 0 },
];

interface Taken {
  b: Block;
  /** Its reach along x and z. */
  ex: number;
  ez: number;
  m: Mask;
}
const CELL = 12;
const cells = new Map<number, Taken[]>();
const key = (i: number, j: number) => i * 4096 + j;
const all: Taken[] = [];
function take(b: Block, m: Mask): void {
  const t: Taken = { b, ex: Math.abs(b.w * b.cos) + Math.abs(b.d * b.sin), ez: Math.abs(b.w * b.sin) + Math.abs(b.d * b.cos), m };
  all.push(t);
  for (let i = Math.floor((b.x - t.ex) / CELL); i <= Math.floor((b.x + t.ex) / CELL); i++)
    for (let j = Math.floor((b.z - t.ez) / CELL); j <= Math.floor((b.z + t.ez) / CELL); j++) {
      const k = key(i + 2000, j + 2000);
      const l = cells.get(k);
      if (l) l.push(t);
      else cells.set(k, [t]);
    }
}
/** The courses in which a rectangle is not free. */
function busy(x: number, z: number, w: number, d: number, gap: number): Mask {
  const out = new Uint32Array(WORDS);
  const me = block(x, z, w, d, 0);
  for (let i = Math.floor((x - w / 2 - gap) / CELL); i <= Math.floor((x + w / 2 + gap) / CELL); i++)
    for (let j = Math.floor((z - d / 2 - gap) / CELL); j <= Math.floor((z + d / 2 + gap) / CELL); j++)
      for (const t of cells.get(key(i + 2000, j + 2000)) ?? []) {
        if (Math.abs(t.b.x - x) >= t.ex + w / 2 + gap || Math.abs(t.b.z - z) >= t.ez + d / 2 + gap) continue;
        if (Math.abs(t.b.sin * t.b.cos) > 0.01 && !meet(t.b, me, gap)) continue;
        for (let k = 0; k < WORDS; k++) out[k] |= t.m[k];
      }
  return out;
}

/** The houses of the plots that front a street square to it, for what stands before them: their size along and across their front. */
export const homes: { x: number; z: number; w: number; d: number; q: number; from: number; to: number }[] = [];
const lived: { x: number; z: number; w: number; d: number; from: number; to: number }[] = [];
for (const p of plots) {
  for (const s of stays(p)) {
    const [w, d] = sizeOf(p.lineage, s.stage);
    const b = block(p.x, p.z, w, d, p.rotY);
    // (the streets beside a large plot bend, and it does not)
    const slack = Math.max(w, d) > 26 ? 1.2 : 0.25;
    take({ ...b, w: b.w + slack, d: b.d + slack }, courses(s.from, s.to));
    if (p.lineage === 'home' && Math.abs(Math.sin(2 * p.rotY)) < 0.01 && rim(p.x, p.z)[0] > 20) homes.push({ x: p.x, z: p.z, w, d, q: ((Math.round(p.rotY / (Math.PI / 2)) % 4) + 4) % 4, from: s.from, to: s.to });
    if (p.lineage === 'home' || p.lineage === 'villa' || p.lineage === 'market') lived.push({ x: p.x, z: p.z, w: Math.abs(b.w * b.cos) + Math.abs(b.d * b.sin), d: Math.abs(b.w * b.sin) + Math.abs(b.d * b.cos), from: s.from, to: s.to });
  }
  // (plain houses with a yard stand on these sites for two centuries, see `huts` in blocks.ts)
  if (p.lineage === 'home') take(block(p.x, p.z, 11, 13, p.rotY), courses(-1146, -965));
}
/** From the middle of a street to the fronts along it. */
const FRONT = { main: 5.5, lane: 4.65, path: 1.7, highway: 18 };
const street: Block[] = [];
for (const r of roads) for (const b of strips(r.pts, FRONT[r.kind])) {
  take({ ...b, w: b.w + (r.kind === 'path' ? 0.6 : 2) }, courses(r.since ?? -4000, r.until ?? 3000));
  street.push(b);
}
for (const w of WALLED) take(w.b, courses(w.from, w.to));
for (const [x, z] of [[-6, -62], [78, 30], [96, 68]] as P2[]) take(block(x, z, 6, 6, 0), courses(-4000, 3000));

// ------------------------------------------------------------------ alleys

export interface Alley {
  x: number;
  z: number;
  /** Half its length, and whether it runs along z. */
  half: number;
  alongZ: boolean;
  /** The years in which it is open. */
  spans: P2[];
  mask: Mask;
}
export const ALLEY = 2.1;
const spansOf = (m: Mask): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < N; i++) if (bit(m, i)) {
    const last = out[out.length - 1];
    if (last && last[1] === CUTS[i]) last[1] = CUTS[i + 1];
    else out.push([CUTS[i], CUTS[i + 1]]);
  }
  return out;
};
export const alleys: Alley[] = [];
for (const q of QUARTERS.slice(1)) {
  const r = rng(4001 + q.from);
  const open = courses(q.from, q.full[q.full.length - 1][0]);
  for (const road of roads) {
    if ((road.kind !== 'main' && road.kind !== 'lane') || (road.since ?? -9999) > 1300 || (road.until ?? 9999) < 1900) continue;
    for (let i = 1; i < road.pts.length; i++) {
      const [[ax, az], [bx, bz]] = [road.pts[i - 1], road.pts[i]];
      const alongX = Math.abs(az - bz) < 0.5;
      if ((!alongX && Math.abs(ax - bx) > 0.5) || Math.hypot(ax - bx, az - bz) < 30) continue;
      const [lo, hi] = alongX ? [Math.max(q.area[0], Math.min(ax, bx)), Math.min(q.area[1], Math.max(ax, bx))] : [Math.max(q.area[2], Math.min(az, bz)), Math.min(q.area[3], Math.max(az, bz))];
      for (const s of [-1, 1]) {
        let last = -999;
        for (let t = lo + 7 + r() * 4; t < hi - 6; t += 1.5) {
          if (t - last < 19) continue;
          for (const long of [25, 19, 14]) {
            const mid = FRONT[road.kind] - 0.4 + long / 2;
            const [x, z] = alongX ? [t, az + s * mid] : [ax + s * mid, t];
            if (x < q.area[0] || x > q.area[1] || z < q.area[2] - 10 || z > q.area[3] + 6) continue;
            const b = busy(x, z, alongX ? ALLEY : long - 1, alongX ? long - 1 : ALLEY, -0.2);
            const m = open.map((v, k) => v & ~b[k]);
            if (count(m) < count(open) * 0.45) continue;
            alleys.push({ x, z, half: long / 2, alongZ: alongX, spans: spansOf(m), mask: m });
            take(block(x, z, alongX ? ALLEY : long, alongX ? long : ALLEY, 0), m);
            last = t;
            break;
          }
        }
      }
    }
  }
}

// ------------------------------------------------------------------ lots

export interface Life {
  from: number;
  to: number;
  /** The year whose manner it is built in, and a chance of its own. */
  manner: number;
  seed: number;
}
export interface Lot {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  /** Which way it looks: quarter turns, 0 toward +z, 1 toward +x. */
  front: number;
  /** Whether each of its sides (by the same count) stands against something else while it is lived in. */
  shut: [boolean, boolean, boolean, boolean];
  /** Whether its front is on a street. */
  street: boolean;
  lives: Life[];
}
/** Breadths and depths tried, the largest first. */
const SIZES: P2[] = [[12, 11], [10.5, 10], [9, 9], [11, 6.5], [6.5, 10], [7.5, 7], [6, 6], [7.5, 4.6], [4.6, 7], [4.8, 4.6]];
const STEP = 1.5;
export const lots: Lot[] = [];
for (const q of QUARTERS) {
  const open = courses(q.from, q.full[q.full.length - 1][0]);
  const whole = count(open);
  const [x0, x1, z0, z1] = q.area;
  const r = rng(7100 + q.from);
  const fits = (x: number, z: number, w: number, d: number): Mask | null => {
    if (q.y > 0 && [[-1, -1], [1, -1], [1, 1], [-1, 1]].some(([s, t]) => rim(x + (s * w) / 2, z + (t * d) / 2)[0] > -11)) return null;
    const b = busy(x, z, w, d, 0.12);
    return open.map((v, k) => v & ~b[k]);
  };
  // the free years of each small square of the quarter: a place is tried in earnest only if the squares under it agree
  const [nx, nz] = [Math.ceil((x1 - x0) / STEP), Math.ceil((z1 - z0) / STEP)];
  const grid = new Uint32Array(nx * nz * WORDS);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const m = fits(x0 + (i + 0.5) * STEP, z0 + (j + 0.5) * STEP, 0.3, 0.3);
    if (m) grid.set(m, (i * nz + j) * WORDS);
  }
  const common = new Uint32Array(WORDS);
  const hopeful = (i0: number, j0: number, n: number, m: number, least: number): boolean => {
    common.fill(0xffffffff);
    for (let i = i0; i < i0 + n; i++) for (let j = j0; j < j0 + m; j++) {
      const at = (i * nz + j) * WORDS;
      let any = 0;
      for (let k = 0; k < WORDS; k++) any |= common[k] &= grid[at + k];
      if (!any) return false;
    }
    return count(common) >= least;
  };
  const near = (x: number, z: number, m: number) => lived.filter((t) => Math.abs(t.x - x) < t.w + m && Math.abs(t.z - z) < t.d + m);
  for (const [w0, d0] of SIZES)
    for (let i = 0; i + w0 / STEP < nx; i++)
      for (let j = 0; j + d0 / STEP < nz; j++) {
        const least = Math.max(4, whole * (w0 * d0 > 60 ? 0.3 : 0.14));
        if (!hopeful(i, j, Math.round(w0 / STEP), Math.round(d0 / STEP), least)) continue;
        const [gx, gz] = [x0 + i * STEP + w0 / 2, z0 + j * STEP + d0 / 2];
        const first = fits(gx, gz, w0, d0);
        const live = first ? count(first) : 0;
        if (!first || live < least) continue;
        // it grows till it meets what stands on each side, as long as it loses no year by it
        let [l, rr, n, s] = [gx - w0 / 2, gx + w0 / 2, gz - d0 / 2, gz + d0 / 2];
        for (let side = 0; side < 4; side++)
          for (let k = 0; k < 7; k++) {
            const [a, b, c, d] = [l - (side === 0 ? 0.25 : 0), rr + (side === 1 ? 0.25 : 0), n - (side === 2 ? 0.25 : 0), s + (side === 3 ? 0.25 : 0)];
            const m = fits((a + b) / 2, (c + d) / 2, b - a, d - c);
            if (!m || count(m) < live) break;
            [l, rr, n, s] = [a, b, c, d];
          }
        const [x, z, w, d] = [(l + rr) / 2, (n + s) / 2, rr - l, s - n];
        const about = near(x, z, q.y > 0 ? 17 : 22);
        if (!about.length) continue;
        take(block(x, z, w, d, 0), first);
        for (let a = Math.max(0, Math.floor((l - x0) / STEP)); a < Math.min(nx, (rr - x0) / STEP); a++) for (let c = Math.max(0, Math.floor((n - z0) / STEP)); c < Math.min(nz, (s - z0) / STEP); c++) {
          const [cx, cz, at] = [x0 + (a + 0.5) * STEP, z0 + (c + 0.5) * STEP, (a * nz + c) * WORDS];
          if (cx > l && cx < rr && cz > n && cz < s) for (let k2 = 0; k2 < WORDS; k2++) grid[at + k2] &= ~first[k2];
        }
        const [k, late, turn] = [r(), r(), r()];
        // who lives here, course by course
        const lives: Life[] = [];
        for (let i = 0; i < N; i++) {
          if (!bit(first, i)) continue;
          const y = (CUTS[i] + CUTS[i + 1]) / 2;
          const at = y + (late - 0.5) * (Math.abs(y - 1068) < 45 || (y > 1940 && y < 1980) ? 4 : 50);
          const full = q.full.find(([until]) => at < until) ?? q.full[q.full.length - 1];
          if (k > full[1] || !about.some((t) => t.from < CUTS[i + 1] && t.to > CUTS[i])) continue;
          // (a house is made anew about every 130 years, each in its own year; in the last century seldom)
          const era = y > 1880 ? Math.floor((y - 1880 + turn * 50) / 75) + 1000 : Math.floor((y + 4000 + turn * 130) / 130);
          const last = lives[lives.length - 1];
          if (last && last.to === CUTS[i] && last.seed === era) last.to = CUTS[i + 1];
          else lives.push({ from: CUTS[i], to: CUTS[i + 1], manner: CUTS[i], seed: era });
        }
        const long = lives.filter((v) => v.to - v.from > 30 || v.to === END || v.from > 1880);
        if (!long.length) continue;
        for (const v of long) v.seed = Math.floor((k * 7919 + v.seed * 31 + turn * 1301) % 9973);
        // which way it looks: to a street before all, else to an alley, else to open ground
        const sides: P2[] = [[x, s + 0.7], [rr + 0.7, z], [x, n - 0.7], [l - 0.7, z]];
        const onto = (list: Block[], [px, pz]: P2) => list.some((t) => Math.abs((px - t.x) * t.cos - (pz - t.z) * t.sin) < t.w && Math.abs((px - t.x) * t.sin + (pz - t.z) * t.cos) < t.d);
        const lanes = alleys.map((a) => block(a.x, a.z, a.alongZ ? ALLEY + 1 : a.half * 2, a.alongZ ? a.half * 2 : ALLEY + 1, 0));
        const score = sides.map((p, i) => (onto(street, p) ? 4 : 0) + (onto(lanes, p) ? 2 : 0) + (i === Math.floor(turn * 4) ? 0.5 : 0) + ((i % 2 ? d : w) > 5 ? 0.3 : 0));
        const front = score.indexOf(Math.max(...score));
        lots.push({ x, z, w, d, y: q.y, front, street: score[front] >= 4, shut: [false, false, false, false], lives: long });
      }
}
// what stands against each side (in the middle of the lot's first life)
for (const lot of lots) {
  const v = lot.lives[0];
  const y = (v.from + v.to) / 2;
  const probe: P2[] = [[lot.x, lot.z + lot.d / 2 + 0.8], [lot.x + lot.w / 2 + 0.8, lot.z], [lot.x, lot.z - lot.d / 2 - 0.8], [lot.x - lot.w / 2 - 0.8, lot.z]];
  lot.shut = probe.map(([px, pz]) => lots.some((o) => o !== lot && Math.abs(o.x - px) < o.w / 2 && Math.abs(o.z - pz) < o.d / 2 && o.lives.some((u) => u.from <= y && u.to > y))) as Lot['shut'];
}
/** The ground of the lots while they are lived in, for everything that comes after. */
export const lotGround = lots.flatMap((l) => l.lives.map((v) => ({ b: block(l.x, l.z, l.w, l.d, 0), from: v.from, to: v.to })));

/** Rooms on a vault over an alley, where a house stands on both its sides. */
export interface Vault {
  x: number;
  z: number;
  alongZ: boolean;
  from: number;
  to: number;
  seed: number;
}
export const vaults: Vault[] = alleys.flatMap((a, i): Vault[] => {
  const out: Vault[] = [];
  for (const off of [-a.half * 0.35, a.half * 0.25]) {
    const [x, z] = a.alongZ ? [a.x, a.z + off] : [a.x + off, a.z];
    const side = (s: number) => [
      ...lots.filter((l) => l.y === 0).map((l) => ({ x: l.x, z: l.z, w: l.w / 2, d: l.d / 2, lives: l.lives as { from: number; to: number }[] })),
      ...lived.map((l) => ({ x: l.x, z: l.z, w: l.w, d: l.d, lives: [l] })),
    ].filter((l) => Math.abs(l.x - (a.alongZ ? x + s * 1.9 : x)) < l.w - (a.alongZ ? 0 : 1.6) && Math.abs(l.z - (a.alongZ ? z : z + s * 1.9)) < l.d - (a.alongZ ? 1.6 : 0));
    let best: P2 | null = null;
    for (const p of side(-1)) for (const o of side(1)) for (const u of p.lives) for (const v of o.lives) for (const s of a.spans) {
      const [f, t] = [Math.max(u.from, v.from, s[0], 300), Math.min(u.to, v.to, s[1])];
      if (t - f > 30 && f < 1950 && (!best || t - f > best[1] - best[0])) best = [f, t];
    }
    if (best) out.push({ x, z, alongZ: a.alongZ, from: best[0], to: best[1], seed: i * 2 + (off > 0 ? 1 : 0) });
  }
  return out;
});
