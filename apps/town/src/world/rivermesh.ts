import { islandEdge, type RiverField } from '@ah/kit';
import { triangulate } from './delaunay';
import type { Land, Rect } from './land';

/**
 * The ground and the water along a winding river. The land's own grid runs square to the compass and
 * is coarse away from the town: a river across it would have saw-tooth banks. So the cells of the
 * grid near the water are taken out, and the gap is filled with triangles whose corners lie along the
 * river: on the edge of the water, on the top of the bank, on the shore of each island. The surface
 * of the water is made of the same triangles, so that it can neither gap nor lie on itself, however
 * tightly the river turns and whatever runs into it.
 */
export interface RiverMesh {
  x: Float64Array;
  z: Float64Array;
  /** Height of the ground, and whether the point lies on the rim of the gap and must stay there. */
  y: Float32Array;
  rim: Uint8Array;
  ground: Uint32Array;
  water: Uint32Array;
  /** Height of the water at each point, and how deep it is. */
  level: Float32Array;
  depth: Float32Array;
}

/** A grid of ground as the mesh needs to see it. */
export interface Gridded {
  xs: Float32Array;
  zs: Float32Array;
  /** 1 for a cell already given to a finer sheet. */
  gone: Uint8Array;
  surface(x: number, z: number): number;
}

/** Room kept between the top of the bank and the edge of the gap. */
const MARGIN = 3.5;

/** Which cells of the grid lie along the river: 1 for those to be taken out, 2 for those a finer sheet already has. */
export function riverCells(field: RiverField, g: Gridded): Uint8Array {
  const [nx, nz] = [g.xs.length - 1, g.zs.length - 1];
  const out = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    const cz = (g.zs[j] + g.zs[j + 1]) / 2;
    // (a cell far from the water says how many after it must be dry too)
    let dry = -Infinity;
    for (let i = 0; i < nx; i++) {
      const cx = (g.xs[i] + g.xs[i + 1]) / 2;
      if (cx < dry) continue;
      const r = Math.hypot(g.xs[i + 1] - g.xs[i], g.zs[j + 1] - g.zs[j]) / 2;
      const q = field.at(cx, cz);
      if (q.e - r > 24) dry = cx + (q.e - 110) * 0.9;
      if (q.e - r < 20 && q.e - r < field.bankRun(q.inner, q.half, q.quay) + MARGIN) out[j * nx + i] = g.gone[j * nx + i] ? 2 : 1;
    }
  }
  return out;
}

export function riverMesh(land: Land, field: RiverField, g: Gridded, cells: Uint8Array): RiverMesh {
  const [NX, NZ] = [g.xs.length - 1, g.zs.length - 1];
  const site = land.site;
  const [cx, cz] = site.centre;
  /** How far apart points lie here: close in the town, wider towards the horizon. */
  const gap = (x: number, z: number) => Math.min(16, (2.1 + Math.max(0, Math.hypot(x - cx, z - cz) - site.radius * 0.6) * 0.019) * (field.spec.grain ?? 1));

  const X: number[] = [];
  const Z: number[] = [];
  const R: number[] = [];
  const HASH = 4;
  const hash = new Map<number, number[]>();
  const key = (i: number, j: number) => (i + 8192) * 16384 + j + 8192;
  const clear = (x: number, z: number, r: number) => {
    const n = Math.ceil(r / HASH);
    const [i, j] = [Math.floor(x / HASH), Math.floor(z / HASH)];
    for (let b = j - n; b <= j + n; b++)
      for (let a = i - n; a <= i + n; a++) {
        const l = hash.get(key(a, b));
        if (l) for (const k of l) if ((X[k] - x) ** 2 + (Z[k] - z) ** 2 < r * r) return false;
      }
    return true;
  };
  // (a point inside the circle on a piece of the rim would cut that piece in two: none is put there)
  const pieces = new Map<number, number[]>();
  const offRim = (x: number, z: number) => {
    const [i, j] = [Math.floor(x / 16), Math.floor(z / 16)];
    for (let b = j - 1; b <= j + 1; b++)
      for (let a = i - 1; a <= i + 1; a++) {
        const l = pieces.get(key(a, b));
        if (l) for (let k = 0; k < l.length; k += 3) if ((l[k] - x) ** 2 + (l[k + 1] - z) ** 2 < l[k + 2]) return false;
      }
    return true;
  };
  const add = (x: number, z: number, room: number) => {
    if (clear(x, z, room) && offRim(x, z)) put(x, z, 0);
  };
  const put = (x: number, z: number, rim: 0 | 1) => {
    const k = key(Math.floor(x / HASH), Math.floor(z / HASH));
    const l = hash.get(k);
    if (l) l.push(X.length);
    else hash.set(k, [X.length]);
    X.push(x);
    Z.push(z);
    R.push(rim);
  };
  const find = (a: Float32Array, v: number) => {
    if (v < a[0] || v > a[a.length - 1]) return -1;
    let lo = 0;
    let hi = a.length - 2;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (a[m] <= v) lo = m;
      else hi = m - 1;
    }
    return lo;
  };
  const cellAt = (x: number, z: number) => {
    const i = find(g.xs, x);
    const j = find(g.zs, z);
    return i < 0 || j < 0 ? 0 : cells[j * NX + i];
  };

  // ---- the rim: every grid line between a cell of the gap and one that is not (or one already given away)
  const side = (i: number, j: number) => (i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : cells[j * NX + i]);
  const corner = new Set<number>();
  const rimLine = (ax: number, az: number, bx: number, bz: number, ia: number, ib: number) => {
    if (!corner.has(ia)) {
      corner.add(ia);
      put(ax, az, 1);
    }
    if (!corner.has(ib)) {
      corner.add(ib);
      put(bx, bz, 1);
    }
    const len = Math.hypot(bx - ax, bz - az);
    // (in short pieces, or their circles take the top of a bank that runs close by)
    const n = Math.max(1, Math.round(len / Math.min(6, gap((ax + bx) / 2, (az + bz) / 2))));
    for (let k = 1; k < n; k++) put(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, 1);
    for (let k = 0; k < n; k++) {
      const [mx, mz] = [ax + ((bx - ax) * (k + 0.5)) / n, az + ((bz - az) * (k + 0.5)) / n];
      const at = key(Math.floor(mx / 16), Math.floor(mz / 16));
      const l = pieces.get(at);
      const q = ((len / n) * 0.52) ** 2;
      if (l) l.push(mx, mz, q);
      else pieces.set(at, [mx, mz, q]);
    }
  };
  for (let j = 0; j <= NZ; j++)
    for (let i = 0; i <= NX; i++) {
      const v = (a: number, b: number) => b * (NX + 1) + a;
      const here = side(i, j);
      if (i < NX && (here === 1) !== (side(i, j - 1) === 1)) rimLine(g.xs[i], g.zs[j], g.xs[i + 1], g.zs[j], v(i, j), v(i + 1, j));
      if (j < NZ && (here === 1) !== (side(i - 1, j) === 1)) rimLine(g.xs[i], g.zs[j], g.xs[i], g.zs[j + 1], v(i, j), v(i, j + 1));
    }

  // ---- lines along the water
  const line = (x: number, z: number, e: number, room: number) => {
    if (!cellAt(x, z)) return;
    const off = field.at(x, z).e - e;
    if (Math.abs(off) > 0.35) return;
    if (Math.abs(off) > 0.02) {
      // drawn onto the very line: a hand's breadth to this side of it is turf and to that side mud, and the bank would be streaked
      const gx = field.at(x + 0.1, z).e - field.at(x - 0.1, z).e;
      const gz = field.at(x, z + 0.1).e - field.at(x, z - 0.1).e;
      const g = (gx * gx + gz * gz) * 5;
      if (g > 0.05) {
        x -= (off * gx) / g;
        z -= (off * gz) / g;
      }
    }
    add(x, z, room);
  };
  const lake = site.lake;
  if (lake) {
    // (the river's water stops on the edge of the lake's)
    const edge = (x: number, z: number) => {
      if (cellAt(x, z) && field.at(x, z).e < 5) add(x, z, 0.9);
    };
    for (let x = lake.x0; x <= lake.x1; x += 2) for (const z of [lake.z0, lake.z1]) edge(x, z);
    for (let z = lake.z0; z <= lake.z1; z += 2) for (const x of [lake.x0, lake.x1]) edge(x, z);
  }
  for (const isl of field.islands) {
    const [a, c] = [isl.length / 2, isl.width / 2];
    const h = Math.min(gap(isl.at[0], isl.at[1]), isl.width / 4);
    const n = Math.max(10, Math.round((Math.PI * (a + c)) / h));
    for (const want of isl.kind === 'bar' ? [0, 1.6, -0.6, -c * 0.5] : [0, 1.5, -1.5]) {
      for (let k = 0; k < n; k++) {
        const w = (k / n) * Math.PI * 2;
        // (round an ellipse at an even pace, near enough, then out along the ray to the line wanted)
        const t = (isl.turn ?? 0);
        const [u, v] = [Math.cos(w) * a, Math.sin(w) * c];
        const [dx, dz] = [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];
        let [lo, hi] = [0.05, 1.8];
        for (let m = 0; m < 14; m++) {
          const mid = (lo + hi) / 2;
          if (islandEdge(isl, isl.at[0] + dx * mid, isl.at[1] + dz * mid) < want) lo = mid;
          else hi = mid;
        }
        const [x, z] = [isl.at[0] + dx * lo, isl.at[1] + dz * lo];
        if (cellAt(x, z) && field.at(x, z).e < -0.8) add(x, z, h * 0.5);
      }
    }
  }
  for (let ci = 0; ci < field.courses.length; ci++) {
    const c = field.courses[ci];
    const len = field.length(ci);
    let s = 0;
    while (s < len) {
      let next = 16;
      for (const sd of [1, -1] as const) {
        const p = field.beside(s, sd, 0, ci);
        const h = gap(p.x, p.z);
        const q = field.at(p.x, p.z);
        const mine = q.course === ci && Math.abs(q.e) < 0.35;
        const run = mine ? field.bankRun(q.inner, q.half, q.quay) : field.bankRun(0, p.half);
        const quay = mine && q.quay;
        const step = Math.hypot(p.x - cx, p.z - cz) < site.radius * 1.05 ? Math.min(h, Math.max(1.3, run * 1.8)) : h;
        next = Math.min(next, step);
        if (!mine) continue;
        line(p.x, p.z, 0.03, step * 0.5);
        const m = Math.max(1, Math.floor(run / (step * 0.62)));
        for (let k = 1; k <= m; k++) {
          const e = (run * k) / m;
          const w = field.beside(s, sd, e, ci);
          // (where the steps are long the rows still stand as close as the bank is steep, or its top comes and goes)
          line(w.x, w.z, e, Math.min(step * 0.45, (run * 0.8) / m));
        }
        const o = field.beside(s, sd, run + step, ci);
        line(o.x, o.z, run + step, step * 0.5);
        const shelf = field.shelfRun(q.half, quay);
        if (shelf < q.half * 0.9) {
          const i = field.beside(s, sd, -shelf, ci);
          line(i.x, i.z, -shelf, Math.min(step * 0.45, shelf * 0.8));
        }
      }
      // (a brook's middle needs its own line, or it is bridged from bank to bank)
      if (c.half[0] < 6) {
        const m = field.beside(s, 1, 0, ci);
        const mid = field.beside(s, 1, -m.half, ci);
        if (cellAt(mid.x, mid.z)) add(mid.x, mid.z, Math.min(next, m.half) * 0.6);
      }
      s += next;
    }
    // an end that lies in no other water (a spring, a bend cut off) is round
    if (ci)
      for (const [s0, back] of [[0, Math.PI], [len, 0]] as const) {
        const p = field.beside(s0, 1, 0, ci);
        const o = field.beside(s0, 1, -p.half, ci);
        const run = field.bankRun(0, p.half);
        const h = Math.min(gap(o.x, o.z), Math.max(0.9, p.half * 0.5));
        for (const e of [-Math.min(field.shelfRun(p.half), p.half * 0.6), 0, run * 0.5, run, run + h]) {
          const r = p.half + e;
          const n = Math.max(3, Math.round((Math.PI * r) / h));
          for (let k = 0; k <= n; k++) {
            const t = o.flow + back + (k / n - 0.5) * Math.PI;
            line(o.x + Math.sin(t) * r, o.z + Math.cos(t) * r, e, h * 0.45);
          }
        }
      }
  }

  // ---- and the rest of the gap filled, a little unevenly
  let seed = 12345;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      if (!cells[j * NX + i]) continue;
      const [w, d] = [g.xs[i + 1] - g.xs[i], g.zs[j + 1] - g.zs[j]];
      const h = gap(g.xs[i], g.zs[j]);
      const [nx, nz] = [Math.max(1, Math.round(w / h)), Math.max(1, Math.round(d / h))];
      for (let b = 0; b < nz; b++)
        for (let a = 0; a < nx; a++) {
          const x = g.xs[i] + ((a + 0.25 + rand() * 0.5) * w) / nx;
          const z = g.zs[j] + ((b + 0.25 + rand() * 0.5) * d) / nz;
          // (out on a broad river nothing has an edge: the points draw apart there)
          const out = field.spec.broad ? -field.at(x, z).e - 9 : 0;
          add(x, z, out > 0 ? Math.min(18, h * 0.8 + out * 0.4) : h * 0.8);
        }
    }

  // ---- joined up, in an order in which neighbours follow each other
  const n = X.length;
  const order = Array.from({ length: n }, (_, k) => k);
  const strip = X.map((x) => Math.floor(x / 24));
  order.sort((a, b) => strip[a] - strip[b] || (strip[a] & 1 ? Z[b] - Z[a] : Z[a] - Z[b]));
  const x = Float64Array.from(order, (k) => X[k]);
  const z = Float64Array.from(order, (k) => Z[k]);
  const rim = Uint8Array.from(order, (k) => R[k]);
  const tris = triangulate(x, z);

  const y = new Float32Array(n);
  const level = new Float32Array(n);
  const depth = new Float32Array(n);
  const wet = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    const nat = land.natural(x[k], z[k]);
    const q = field.at(x[k], z[k]);
    y[k] = rim[k] ? g.surface(x[k], z[k]) : nat;
    level[k] = q.water;
    depth[k] = q.water - nat;
    wet[k] = q.e < 3.2 ? 1 : 0;
  }
  const ground: number[] = [];
  const water: number[] = [];
  for (let t = 0; t < tris.length; t += 3) {
    const [a, b, c] = [tris[t], tris[t + 1], tris[t + 2]];
    const mx = (x[a] + x[b] + x[c]) / 3;
    const mz = (z[a] + z[b] + z[c]) / 3;
    const cell = cellAt(mx, mz);
    if (!cell) continue;
    if (cell === 1) ground.push(a, b, c);
    if (!wet[a] && !wet[b] && !wet[c]) continue;
    if (lake && mx > lake.x0 && mx < lake.x1 && mz > lake.z0 && mz < lake.z1) continue;
    water.push(a, b, c);
  }
  return { x, z, y, rim, ground: Uint32Array.from(ground), water: Uint32Array.from(water), level, depth };
}

/** Whether `r` and the cells of a river's gap overlap at all. */
export function touches(a: Rect, b: Rect): boolean {
  return a.x1 >= b.x0 && a.x0 <= b.x1 && a.z1 >= b.z0 && a.z0 <= b.z1;
}
