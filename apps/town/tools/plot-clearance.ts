// Where the buildings of two plots share ground in the same years, and where a building stands on a street.
//   cd apps/town && npx tsx tools/plot-clearance.ts <region> [plotIdPrefix] [minArea]
// Every building on every plot, in every state of its schedule, is drawn into a half-metre grid of
// the ground it covers (anything standing more than 0.3 m high). For each pair of plots whose years
// overlap the area they share is listed; so is any building that reaches onto the carriageway of a
// street open in those years, or stands in the river away from its plot's own river band.
// Bridges and other plots that are meant to cross a road are listed too: read the list, do not
// expect it to be empty.
import * as THREE from 'three';
import { construct, revisionYear, type Region } from '@ah/kit';
import { plotSchedule } from '@ah/engine';
import england from '@ah/england';
import italy from '@ah/italy';
import france from '@ah/france';
import usa from '@ah/usa';
import china from '@ah/china';
import japan from '@ah/japan';
import india from '@ah/india';
import egypt from '@ah/egypt';
import israel from '@ah/israel';
import greece from '@ah/greece';

const regions: Record<string, Region> = { england, italy, france, usa, china, japan, india, egypt, israel, greece };
const region = regions[process.argv[2] ?? 'usa'];
const prefix = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : '';
const minArea = Number(process.argv[4] ?? 2);
const CELL = 0.5;

type Grid = Set<number>;
const key = (i: number, j: number) => (i + 4000) * 8192 + (j + 4000);
const unkey = (k: number): [number, number] => [Math.floor(k / 8192) - 4000, (k % 8192) - 4000];

function footprint(object: THREE.Object3D, place: (x: number, z: number) => [number, number]): Grid {
  const g: Grid = new Set();
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const p = mesh.geometry.attributes.position.array as Float32Array;
    for (let t = 0; t < p.length; t += 9) {
      if (Math.max(p[t + 1], p[t + 4], p[t + 7]) < 0.3) continue;
      const [ax, az] = place(p[t], p[t + 2]);
      const [bx, bz] = place(p[t + 3], p[t + 5]);
      const [cx, cz] = place(p[t + 6], p[t + 8]);
      const i0 = Math.floor(Math.min(ax, bx, cx) / CELL);
      const i1 = Math.floor(Math.max(ax, bx, cx) / CELL);
      const j0 = Math.floor(Math.min(az, bz, cz) / CELL);
      const j1 = Math.floor(Math.max(az, bz, cz) / CELL);
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) {
        // an upright face covers only its line on the ground: walk the longest of its three edges
        // (not the box round it, which for a wall at an angle would be a whole rectangle)
        let best: [number, number, number, number] = [ax, az, bx, bz];
        for (const e of [[bx, bz, cx, cz], [cx, cz, ax, az]] as [number, number, number, number][]) {
          if (Math.hypot(e[2] - e[0], e[3] - e[1]) > Math.hypot(best[2] - best[0], best[3] - best[1])) best = e;
        }
        const steps = Math.max(1, Math.ceil(Math.hypot(best[2] - best[0], best[3] - best[1]) / (CELL / 2)));
        for (let k = 0; k <= steps; k++) {
          g.add(key(Math.floor((best[0] + ((best[2] - best[0]) * k) / steps) / CELL), Math.floor((best[1] + ((best[3] - best[1]) * k) / steps) / CELL)));
        }
        continue;
      }
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const x = (i + 0.5) * CELL;
          const z = (j + 0.5) * CELL;
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
          const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
          if (u >= -0.02 && v >= -0.02 && u + v <= 1.02) g.add(key(i, j));
        }
      }
    }
  });
  return g;
}

interface Standing {
  plot: string;
  what: string;
  from: number;
  to: number;
  grid: Grid;
  box: [number, number, number, number];
}

const all: Standing[] = [];
const seen = new Map<string, number>();
for (const plot of region.plots) {
  const lin = region.lineages.find((l) => l.id === plot.lineage);
  if (!lin) {
    console.log(`${plot.id}: no lineage "${plot.lineage}"`);
    continue;
  }
  const n = seen.get(lin.id) ?? 0;
  seen.set(lin.id, n + 1);
  const variant = plot.hero ? 0 : n;
  const cos = Math.cos(plot.rotY);
  const sin = Math.sin(plot.rotY);
  const place = (x: number, z: number): [number, number] => [plot.x + x * cos + z * sin, plot.z - x * sin + z * cos];
  const schedule = plotSchedule(plot, lin, region.end);
  if (!schedule.length) console.log(`${plot.id}: nothing ever stands here`);
  for (const e of schedule) {
    const def = lin.stages[e.index].def;
    let grid: Grid;
    try {
      grid = footprint(construct(def, plot.seed, variant, false, revisionYear(def, e.from)).object, place);
    } catch (err) {
      console.log(`${plot.id}: ${def.id} failed to build: ${String(err).slice(0, 120)}`);
      continue;
    }
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const k of grid) {
      const [i, j] = unkey(k);
      x0 = Math.min(x0, i); x1 = Math.max(x1, i);
      z0 = Math.min(z0, j); z1 = Math.max(z1, j);
    }
    all.push({ plot: plot.id, what: def.id + (e.state === 'ruin' ? ' (ruin)' : ''), from: e.from, to: e.to, grid, box: [x0, x1, z0, z1] });
  }
}

const span = (a: number, c: number) => `${String(Math.round(a)).padStart(5)}..${c === Infinity ? 'now' : Math.round(c)}`;
const extent = (cells: number[]) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const k of cells) {
    const [i, j] = unkey(k);
    x0 = Math.min(x0, i * CELL); x1 = Math.max(x1, (i + 1) * CELL);
    z0 = Math.min(z0, j * CELL); z1 = Math.max(z1, (j + 1) * CELL);
  }
  return `x ${x0}..${x1} z ${z0}..${z1}`;
};

let found = 0;
// --- plot against plot
for (let a = 0; a < all.length; a++) {
  const A = all[a];
  for (let c = a + 1; c < all.length; c++) {
    const C = all[c];
    if (A.plot === C.plot) continue;
    if (prefix && !A.plot.startsWith(prefix) && !C.plot.startsWith(prefix)) continue;
    if (A.from >= C.to || C.from >= A.to) continue;
    if (A.box[0] > C.box[1] || C.box[0] > A.box[1] || A.box[2] > C.box[3] || C.box[2] > A.box[3]) continue;
    const shared: number[] = [];
    const [small, big] = A.grid.size < C.grid.size ? [A.grid, C.grid] : [C.grid, A.grid];
    for (const k of small) if (big.has(k)) shared.push(k);
    const area = shared.length * CELL * CELL;
    if (area < minArea) continue;
    found++;
    console.log(`${(A.plot + ' ' + A.what).padEnd(44)} x ${(C.plot + ' ' + C.what).padEnd(44)} ${span(Math.max(A.from, C.from), Math.min(A.to, C.to))} ${area.toFixed(0).padStart(5)} m²  ${extent(shared)}`);
  }
}

// --- plot against street and river
const site = region.site;
const HALF = { main: 3.5, lane: 2.5, highway: 7.2, path: 1.2 };
for (const A of all) {
  if (prefix && !A.plot.startsWith(prefix)) continue;
  for (const r of site.roads) {
    const since = r.since ?? -Infinity;
    const until = r.until ?? Infinity;
    if (A.from >= until || since >= A.to) continue;
    const half = HALF[r.kind];
    const hit: number[] = [];
    for (const k of A.grid) {
      const [i, j] = unkey(k);
      const x = (i + 0.5) * CELL;
      const z = (j + 0.5) * CELL;
      for (let s = 0; s < r.pts.length - 1; s++) {
        const [ax, az] = r.pts[s];
        const [bx, bz] = r.pts[s + 1];
        const dx = bx - ax;
        const dz = bz - az;
        if (!dx && !dz) continue;
        // square ends, as the street is drawn: it stops at its last point (a bend is rounded)
        const u = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
        if ((u < 0 && s === 0) || (u > 1 && s === r.pts.length - 2)) continue;
        const t = Math.max(0, Math.min(1, u));
        if (Math.hypot(x - (ax + t * dx), z - (az + t * dz)) < half) {
          hit.push(k);
          break;
        }
      }
    }
    const area = hit.length * CELL * CELL;
    if (area < minArea) continue;
    found++;
    console.log(`${(A.plot + ' ' + A.what).padEnd(44)} on ${r.id.padEnd(26)} ${span(Math.max(A.from, since), Math.min(A.to, until))} ${area.toFixed(0).padStart(5)} m²  ${extent(hit)}`);
  }
}
console.log(found ? `${found} findings` : 'nothing shares ground');
