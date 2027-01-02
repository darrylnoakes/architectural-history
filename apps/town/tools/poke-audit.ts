// What passes through what: crowns of trees in walls, awnings in houses, one building's stair in the next one's yard.
//   cd apps/town && npx tsx tools/poke-audit.ts <region> [x0,z0,x1,z1] [minVolume]
// The other clearance tools look at the ground things cover near their feet, so a tree whose trunk stands beside a town
// wall and whose crown goes through it passes them. This one keeps, for every half metre of ground, the lowest and the
// highest point of each thing over it, and lists each place where two things that stand in the same years share more than
// 0.25 m of height above the ground: site props of every kind, the buildings on the plots in every state, and the
// woodland trees the engine scatters (in the eras whose tree cover lets them grow). One line to a place: the two things,
// their years, how much they share (m³), and where. Pieces of one site prop are not compared with one another.
// Within a half metre of ground it also asks whether the two really meet: walls of neighbouring houses that stand a few
// centimetres apart do not count.
// A wall drawn in several props, a gate in its wall or houses built wall to wall are listed too: read the list.
import * as THREE from 'three';
import { Builder, construct, mulberry32, type Region } from '@ah/kit';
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
import { Land } from '../src/world/land';

const regions: Record<string, Region> = { england, italy, france, usa, china, japan, india, egypt, israel };
const region = regions[process.argv[2] ?? 'israel'];
if (!region) throw new Error(`no region "${process.argv[2]}"`);
const [X0, Z0, X1, Z1] = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',').map(Number) : [-700, -700, 700, 700];
const MIN = Number(process.argv[4] ?? 0.4);
const site = region.site;
const land = new Land(site);
const CELL = 0.5;
const key = (x: number, z: number) => Math.floor(x / CELL + 4000) * 8192 + Math.floor(z / CELL + 4000);
const cellX = (k: number) => (Math.floor(k / 8192) - 4000 + 0.5) * CELL;
const cellZ = (k: number) => ((k % 8192) - 4000 + 0.5) * CELL;

/** Lowest and highest point over a cell, and the part of the cell it covers: x from, to, z from, to. */
type Over = [number, number, number, number, number, number];
type Heights = Map<number, Over>;
interface Thing {
  id: string;
  what: 'prop' | 'plot' | 'tree';
  from: number;
  to: number;
  at: Heights;
}
const whole = (k: number, lo: number, hi: number): Over => [lo, hi, cellX(k) - CELL / 2, cellX(k) + CELL / 2, cellZ(k) - CELL / 2, cellZ(k) + CELL / 2];
/** The lowest and highest point of a model over each cell, from points strewn on its triangles. */
function heights(object: THREE.Object3D, base?: THREE.Matrix4): Heights {
  const out: Heights = new Map();
  object.updateMatrixWorld(true);
  const [a, b, c, p] = [0, 1, 2, 3].map(() => new THREE.Vector3());
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh.material as THREE.Material).blending === THREE.AdditiveBlending) return;
    const pos = mesh.geometry.attributes.position;
    const index = mesh.geometry.index;
    const n = index ? index.count : pos.count;
    for (let t = 0; t + 2 < n; t += 3) {
      [a, b, c].forEach((v, i) => {
        v.fromBufferAttribute(pos, index ? index.getX(t + i) : t + i).applyMatrix4(mesh.matrixWorld);
        if (base) v.applyMatrix4(base);
      });
      if (Math.max(a.x, b.x, c.x) < X0 || Math.min(a.x, b.x, c.x) > X1 || Math.max(a.z, b.z, c.z) < Z0 || Math.min(a.z, b.z, c.z) > Z1) continue;
      const [tx0, tx1, tz0, tz1] = [Math.min(a.x, b.x, c.x), Math.max(a.x, b.x, c.x), Math.min(a.z, b.z, c.z), Math.max(a.z, b.z, c.z)];
      const m = Math.min(400, Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.35)));
      for (let i = 0; i <= m; i++)
        for (let j = 0; i + j <= m; j++) {
          p.set(0, 0, 0).addScaledVector(a, i / m).addScaledVector(b, j / m).addScaledVector(c, (m - i - j) / m);
          const k = key(p.x, p.z);
          const h = out.get(k);
          const [u, v] = [Math.floor(p.x / CELL) * CELL, Math.floor(p.z / CELL) * CELL];
          const [x0, x1, z0, z1] = [Math.max(u, tx0), Math.min(u + CELL, tx1), Math.max(v, tz0), Math.min(v + CELL, tz1)];
          if (!h) out.set(k, [p.y, p.y, x0, x1, z0, z1]);
          else {
            if (x0 < h[2]) h[2] = x0;
            if (x1 > h[3]) h[3] = x1;
            if (z0 < h[4]) h[4] = z0;
            if (z1 > h[5]) h[5] = z1;
            if (p.y < h[0]) h[0] = p.y;
            if (p.y > h[1]) h[1] = p.y;
          }
        }
    }
  });
  return out;
}

const things: Thing[] = [];
site.props.forEach((prop, i) => {
  const b = new Builder(77 + i);
  prop.build(b, land.height);
  const at = heights(b.finish().object);
  if (at.size) things.push({ id: prop.id, what: 'prop', from: prop.since ?? -Infinity, to: prop.until ?? Infinity, at });
});
const seen = new Map<string, number>();
for (const plot of region.plots) {
  const lin = region.lineages.find((l) => l.id === plot.lineage)!;
  const n = seen.get(lin.id) ?? 0;
  seen.set(lin.id, n + 1);
  if (plot.x < X0 - 40 || plot.x > X1 + 40 || plot.z < Z0 - 40 || plot.z > Z1 + 40) continue;
  const base = new THREE.Matrix4().makeRotationY(plot.rotY).setPosition(plot.x, land.natural(plot.x, plot.z), plot.z);
  for (const e of plotSchedule(plot, lin, region.end)) {
    const def = lin.stages[e.index].def;
    const starts = [e.from, ...(def.revisions ?? []).map((r) => r.year).filter((y) => y > e.from && y < e.to)].sort((a, b) => a - b);
    starts.forEach((from, s) => {
      const built = construct(def, plot.seed, plot.hero ? 0 : n, false, from);
      things.push({ id: `${plot.id}:${def.id}${e.state === 'ruin' ? ' (ruin)' : ''}`, what: 'plot', from, to: starts[s + 1] ?? e.to, at: heights(built.object, base) });
    });
  }
}
// the engine's woodland, as apps/town/src/world/scenery.ts scatters it: each tree a crown on a trunk
if (site.trees.length) {
  const rng = mulberry32(4242);
  const blocked = (x: number, z: number) => {
    if (site.fertile && site.fertile(x, z) < 0.5) return true;
    if (land.inSquare(x, z, 6) || land.distToRoad(x, z) < 8 || land.riverDist(x, z) < land.riverHalf + 5 || land.inLake(x, z, 1)) return true;
    for (const c of site.clearings ?? []) if (Math.hypot(x - c.x, z - c.z) < c.r) return true;
    for (const p of region.plots) {
      const lin = region.lineages.find((l) => l.id === p.lineage);
      if (lin && Math.hypot(x - p.x, z - p.z) < Math.hypot(...lin.plotSize) / 2 + 3) return true;
    }
    return false;
  };
  const COUNT = 2200;
  let [guard, n] = [0, 0];
  while (n < COUNT && guard++ < COUNT * 30) {
    const r = 30 + 620 * Math.pow(rng(), 0.72);
    const a = rng() * Math.PI * 2;
    const [x, z] = [site.centre[0] + Math.cos(a) * r, site.centre[1] + Math.sin(a) * r];
    if (blocked(x, z)) continue;
    n++;
    rng();
    const far = Math.min(1, Math.max(0, (r - 45) / 420));
    rng();
    const h = 7 + rng() * 9 - (site.trees[0].kind === 'olive' ? 5 : 0);
    const score = 0.38 * far + 0.62 * rng();
    if (x < X0 || x > X1 || z < Z0 || z > Z1) continue;
    const at: Heights = new Map();
    const y = land.natural(x, z);
    const R = h * 0.42;
    for (let u = -R; u <= R; u += 0.25) for (let v = -R; v <= R; v += 0.25) {
      const d = Math.hypot(u, v) / R;
      const k = key(x + u, z + v);
      if (d < 1) at.set(k, whole(k, y + h * (0.6 - 0.35 * Math.sqrt(1 - d * d)), y + h * (0.6 + 0.4 * Math.sqrt(1 - d * d))));
    }
    at.set(key(x, z), whole(key(x, z), y, y + h));
    for (const e of region.eras) if (score > 1 - e.env.treeCover) things.push({ id: `woodland ${x.toFixed(0)},${z.toFixed(0)} h${h.toFixed(0)}`, what: 'tree', from: e.from, to: e.to, at });
  }
}

// ------------------------------------------------------------------ who shares room with whom

const cells = new Map<number, number[]>();
things.forEach((t, i) => {
  for (const k of t.at.keys()) {
    const [x, z] = [cellX(k), cellZ(k)];
    if (x < X0 || x > X1 || z < Z0 || z > Z1) continue;
    const l = cells.get(k);
    if (l) l.push(i);
    else cells.set(k, [i]);
  }
});
interface Hit {
  a: number;
  b: number;
  cells: Map<number, number>;
  top: number;
}
const hits = new Map<string, Hit>();
for (const [k, l] of cells) {
  if (l.length < 2) continue;
  const floor = land.natural(cellX(k), cellZ(k)) + 0.3;
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++) {
      const [s, t] = [things[l[i]], things[l[j]]];
      if (s.from >= t.to || t.from >= s.to || (s.what === 'tree' && t.what === 'tree') || (s.what === 'plot' && t.what === 'plot' && s.id.split(':')[0] === t.id.split(':')[0])) continue;
      const [p, q] = [s.at.get(k)!, t.at.get(k)!];
      const share = Math.min(p[1], q[1]) - Math.max(p[0], q[0], floor);
      if (share < 0.25) continue;
      if (Math.min(p[3], q[3]) - Math.max(p[2], q[2]) < 0.03 || Math.min(p[5], q[5]) - Math.max(p[4], q[4]) < 0.03) continue;
      const id = `${l[i]}|${l[j]}`;
      let h = hits.get(id);
      if (!h) hits.set(id, (h = { a: l[i], b: l[j], cells: new Map(), top: 0 }));
      h.cells.set(k, share);
      h.top = Math.max(h.top, share);
    }
}
const year = (v: number) => (Number.isFinite(v) ? String(v) : v < 0 ? '..' : 'now');
const lines: { text: string; vol: number }[] = [];
for (const h of hits.values()) {
  const left = new Set(h.cells.keys());
  while (left.size) {
    // one place: cells within a metre of one another
    const todo = [left.values().next().value as number];
    left.delete(todo[0]);
    const place: number[] = [];
    while (todo.length) {
      const k = todo.pop()!;
      place.push(k);
      for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (left.delete(k + u * 8192 + v)) todo.push(k + u * 8192 + v);
    }
    const vol = place.reduce((s, k) => s + h.cells.get(k)!, 0) * CELL * CELL;
    if (vol < MIN) continue;
    const [s, t] = [things[h.a], things[h.b]];
    const mean = (f: (k: number) => number) => (place.reduce((sum, k) => sum + f(k), 0) / place.length).toFixed(0);
    lines.push({ vol, text: `${vol.toFixed(1).padStart(7)} m³  ${s.id.padEnd(38)} x ${t.id.padEnd(38)} ${year(Math.max(s.from, t.from))}..${year(Math.min(s.to, t.to))}  at x ${mean(cellX)} z ${mean(cellZ)}, up to ${h.top.toFixed(1)} m` });
  }
}
lines.sort((a, b) => b.vol - a.vol);
for (const l of lines) console.log(l.text);
console.log(`${lines.length} places`);
