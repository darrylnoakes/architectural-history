// What site scenery pushes through above the ground: a tree's crown in a roof or a town wall, an awning
// through a parapet, a pole through an upper floor.
//   cd apps/town && npx tsx tools/crown-clearance.ts <region> [propIdPrefix] [minCells]
// The other tools look at the ground plan, where a tree is only its trunk. This one draws every site prop,
// and every building on its plot and every solid prop (the town walls), into a grid of half-metre cubes,
// leaves out all that is less than half a metre above the ground, and lists for each pair whose years overlap how
// many cubes both pass through, in groups six metres across. A few cubes are a branch over an eaves; a score
// is a tree in a wall. ONLY=wall,plot limits what is looked at; PAIRS=n is the most lines to a pair (3).
import * as THREE from 'three';
import { Builder, construct, revisionYear, type Region } from '@ah/kit';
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

const regions: Record<string, Region> = { england, italy, france, usa, china, japan, india, egypt, israel };
const region = regions[process.argv[2] ?? 'france'];
if (!region) throw new Error(`no region "${process.argv[2]}"`);
const prefix = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : '';
const minCells = Number(process.argv[4] ?? 12);
const PAIRS = Number(process.env.PAIRS ?? 3);
const kinds = (process.env.ONLY ?? 'wall,plot').split(',');
const CELL = 0.5;
const STEP = 0.4;
const LOW = 0.5;

const relief = region.site.relief ?? (() => 0);
const heights = new Map<number, number>();
const height = (i: number, j: number): number => {
  const k = (i + 4096) * 8192 + (j + 4096);
  let h = heights.get(k);
  if (h === undefined) heights.set(k, (h = relief((i + 0.5) * CELL, (j + 0.5) * CELL)));
  return h;
};
type Cubes = Set<number>;
const key = (i: number, j: number, k: number) => ((i + 4096) * 8192 + (j + 4096)) * 512 + (k + 32);

/** The cubes that the faces of a model pass through. */
function cubes(object: THREE.Object3D, place: (x: number, y: number, z: number) => [number, number, number]): Cubes {
  const g: Cubes = new Set();
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const p = mesh.geometry.attributes.position.array as Float32Array;
    for (let t = 0; t < p.length; t += 9) {
      const a = place(p[t], p[t + 1], p[t + 2]);
      const b = place(p[t + 3], p[t + 4], p[t + 5]);
      const c = place(p[t + 6], p[t + 7], p[t + 8]);
      const long = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]));
      const n = Math.max(1, Math.ceil(long / STEP));
      if (n > 400) continue; // (sheets of ground)
      for (let u = 0; u <= n; u++)
        for (let v = 0; u + v <= n; v++) {
          const [s, q] = [u / n, v / n];
          const at = (k: 0 | 1 | 2) => a[k] + (b[k] - a[k]) * s + (c[k] - a[k]) * q;
          const [i, j, y] = [Math.floor(at(0) / CELL), Math.floor(at(2) / CELL), at(1)];
          if (y > height(i, j) + LOW) g.add(key(i, j, Math.floor(y / CELL)));
        }
    }
  });
  return g;
}

interface Thing {
  id: string;
  from: number;
  to: number;
  grid: Cubes;
}
const all = region.site.props.map((prop, i) => ({ prop, i }));
const build = ({ prop, i }: (typeof all)[number]): Thing => {
  const b = new Builder(77 + i);
  prop.build(b, () => 0);
  return { id: prop.id, from: prop.since ?? -Infinity, to: prop.until ?? Infinity, grid: cubes(b.finish().object, (x, y, z) => [x, y, z]) };
};
const loose = all.filter(({ prop }) => !prop.solid && prop.id.startsWith(prefix)).map(build);
const things: Thing[] = kinds.includes('wall') ? all.filter(({ prop }) => prop.solid).map(build) : [];
if (kinds.includes('plot')) {
  const seen = new Map<string, number>();
  for (const plot of region.plots) {
    const lin = region.lineages.find((l) => l.id === plot.lineage)!;
    const n = seen.get(lin.id) ?? 0;
    seen.set(lin.id, n + 1);
    const [cos, sin, y0] = [Math.cos(plot.rotY), Math.sin(plot.rotY), relief(plot.x, plot.z)];
    for (const e of plotSchedule(plot, lin, region.end)) {
      const def = lin.stages[e.index].def;
      if (e.state === 'ruin') continue;
      try {
        const grid = cubes(construct(def, plot.seed, plot.hero ? 0 : n, false, revisionYear(def, e.from)).object, (x, y, z) => [plot.x + x * cos + z * sin, y + y0, plot.z - x * sin + z * cos]);
        things.push({ id: `${plot.id} ${def.id}`, from: e.from, to: e.to, grid });
      } catch {
        // (a stage that cannot be drawn is another tool's business)
      }
    }
  }
}
const lines: [number, string][] = [];
for (const t of things)
  for (const p of loose) {
    if (p.from >= t.to || p.to <= t.from) continue;
    const spots = new Map<string, number>();
    const [few, many] = p.grid.size < t.grid.size ? [p.grid, t.grid] : [t.grid, p.grid];
    for (const k of few)
      if (many.has(k)) {
        const c = Math.floor(k / 512);
        const spot = `${Math.round((((Math.floor(c / 8192) - 4096) * CELL) / 6)) * 6},${Math.round((((c % 8192) - 4096) * CELL) / 6) * 6}`;
        spots.set(spot, (spots.get(spot) ?? 0) + 1);
      }
    [...spots].filter(([, n]) => n >= minCells).sort((a, b) => b[1] - a[1]).slice(0, PAIRS).forEach(([at, n]) =>
      lines.push([n, `${String(n).padStart(4)}  ${p.id.padEnd(26)} in ${t.id.padEnd(40)} ${Math.round(Math.max(p.from, t.from))}..${Math.min(p.to, t.to) === Infinity ? 'now' : Math.round(Math.min(p.to, t.to))}  about ${at}`]));
  }
lines.sort((a, b) => b[0] - a[0]);
for (const [, l] of lines) console.log(l);
console.log(lines.length ? `${lines.length} places` : 'nothing');
