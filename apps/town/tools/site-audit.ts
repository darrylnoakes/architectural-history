// What lies on top of what, year by year: buildings, scenery, woodland, dug water, the river, walls,
// railways and streets.
//   cd apps/town && npx tsx tools/site-audit.ts <region> [years] [outDir] [x0,z0,x1,z1]
// `years` is a comma list, or `-` (the default) for every year in which anything changes: a
// building goes up, is altered or comes down, a prop, a street or an era begins or ends. Nothing
// changes between two such years, so the default misses nothing (MIN_GAP=n skips years closer
// together than n, for a quicker look). For each year everything that stands is drawn into a
// half-metre grid of the ground it covers: every building on its plot (all of it, flat paving and
// fields included, not only what stands tall), every site prop, the woodland trees the engine
// scatters, every hollow dug by a plot or a prop, every street at the width of its era, and the
// river. Then the tool lists where two of them share ground when they should not:
//   plot/plot       two plots' buildings
//   plot/scenery    a building and a site prop that is neither water, bridge nor wall
//                   (also a building and street furniture or a railway)
//   plot/water      a building standing in water dug by the site or by another plot, or in the river
//                   when its lineage has no river band
//   plot/street     a building, or its yard or field, on a carriageway
//   plot/pavement   a building reaching more than a metre onto the pavement beside a carriageway
//                   (fronts are meant to meet the pavement, and steps and eaves to lap onto it)
//   scenery/water   a site prop in dug water or the river
//   scenery/street  a site prop on a carriageway
//   scenery/scenery two site props
//   scenery/wall    a site prop and a wall
//   street/water    a street crossing dug water or the river with nothing to carry it over
//   street/wall     a street passing through a wall where no gate plot stands
//   rail/water      a railway over water with no bridge under it
//   rail/street     a railway crossing a street on the level (a list of the level crossings)
//   rail/wall       a railway through a wall
//   wall/water      a wall standing in the river or in water another prop dug
//   tree/...        woodland trees (the engine keeps them off streets, plots and the river, but
//                   knows nothing of props) standing in a prop, a wall, a railway or dug water
//   bridge/dry      a bridge prop that never has water under it
//   furniture/street  a lamp post, pole, sign, kiosk or street tree standing in a carriageway (more
//                   than half a metre in from its edge)
//   furniture/water a post, a tree, a parked car or anything else that stands in a street, in water
//   furniture/plot  the same under the roof or eaves of a building
//   furniture/no-street  a street lamp or street tree more than FAR metres (10 by default) from any
//                   street or square open in those years: put up before its street, or left after it
//   plot/no-street  a plot whose front is more than FRONT metres (14 by default) from any street
//                   or square open in those years: a farm in its fields, or a house facing the wrong way
//   plot/slope      a plot on ground that falls more than a metre from one side to the other
// Of a site prop only what stands on or near the ground counts (a tree is its trunk, a viaduct its
// piers); of a building, everything, eaves included. Street furniture and trees are thin, so of
// those every point near the ground counts, and one cell is a finding. The other clearance tools look only at what stands more than
// 0.3 m high, so they miss a field laid across a street or a house built in a paddy; this one does
// not. With `outDir` it also writes a plan as a PNG (2 px to the metre, north up, clashes in red)
// for each year of a list, or for a spread of two dozen of the years otherwise. Read the list: a
// gate on its street, a bridge on its river or a wharf in its canal is meant, and is listed all the
// same. Look at the plans too: a canal that joins nothing is not a clash, but it is plain to see.
//
// Much of what it finds is meant. Each region keeps a list of those in
// packages/region-<id>/site-audit.allow, one to a line:
//   type | a | b | up to m² | why it is meant
// `a` and `b` may use * for any run of characters; `up to` is the largest area allowed (- for any),
// so a contact that grows is listed again. Findings on the list are counted, not shown (ALL=1 shows
// them with their reasons); lines of the list that match nothing are reported as stale. With
// STRICT=1 the tool exits with an error if anything is left: `pnpm audit:sites` runs every region so.
// Environment: MIN_AREA (m², default 2), MIN_GAP (years, default 0), FRONT (m), FAR (m), NO_TREES=1 to
// leave the woodland out, ONLY=type[,type] to list only some types, ALL=1, STRICT=1.
import { deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { Builder, construct, mulberry32, type Cut, type Region } from '@ah/kit';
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
import { Land, STREET_STYLES, carriageway, pavementOf } from '../src/world/land';

const regions: Record<string, Region> = { england, italy, france, usa, china, japan, india, egypt, israel, greece };
const region = regions[process.argv[2] ?? 'china'];
if (!region) throw new Error(`no region "${process.argv[2]}"`);
const site = region.site;
const land = new Land(site);
const START = region.start;
const END = region.end;
const given = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',').map(Number) : null;
const outDir = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : '';
const bounds = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
const MIN_AREA = Number(process.env.MIN_AREA ?? 2);
const MIN_GAP = Number(process.env.MIN_GAP ?? 0);
const FRONT = Number(process.env.FRONT ?? 14);
const FAR = Number(process.env.FAR ?? 10);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

// ------------------------------------------------------------------ the grid

const CELL = 0.5;
/** The grid covers this far either side of the site's centre. */
const REACH = 900;
const W = Math.round((2 * REACH) / CELL);
const I0 = Math.floor((site.centre[0] - REACH) / CELL);
const J0 = Math.floor((site.centre[1] - REACH) / CELL);
/** The flat index of the cell in column i, row j, or -1 outside the grid. */
const cellAt = (i: number, j: number) => (i < I0 || j < J0 || i >= I0 + W || j >= J0 + W ? -1 : (j - J0) * W + (i - I0));
const cellX = (k: number) => ((k % W) + I0 + 0.5) * CELL;
const cellZ = (k: number) => (Math.floor(k / W) + J0 + 0.5) * CELL;

type Place = (x: number, z: number) => [number, number];
const same: Place = (x, z) => [x, z];

/**
 * The ground a model covers: every triangle not wholly under water, seen from above. With `low`,
 * only the triangles that come down to within a metre of the ground.
 */
function footprint(object: THREE.Object3D, place: Place, low = false, tall?: Set<number>): Int32Array {
  const g = new Set<number>();
  object.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  const p = new Float32Array(9);
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // the pools of light that lamps throw on the ground are not things
    if ((mesh.material as THREE.Material).blending === THREE.AdditiveBlending) return;
    const pos = mesh.geometry.attributes.position;
    const index = mesh.geometry.index;
    const n = index ? index.count : pos.count;
    for (let t = 0; t + 2 < n; t += 3) {
      for (let c = 0; c < 3; c++) {
        v.fromBufferAttribute(pos, index ? index.getX(t + c) : t + c).applyMatrix4(mesh.matrixWorld);
        p[c * 3] = v.x;
        p[c * 3 + 1] = v.y;
        p[c * 3 + 2] = v.z;
      }
      if (Math.max(p[1], p[4], p[7]) < -0.3) continue;
      if (low && Math.min(p[1], p[4], p[7]) > 1.0) continue;
      // what is overhead: a roof, its eaves, a canopy
      const high = tall && Math.max(p[1], p[4], p[7]) >= 2;
      const [ax, az] = place(p[0], p[2]);
      const [bx, bz] = place(p[3], p[5]);
      const [cx, cz] = place(p[6], p[8]);
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue; // upright faces cover no ground of their own
      // a little slack so that neighbouring triangles leave no gap: 2%, but never more than 5 cm
      const eps = Math.min(0.02, 0.05 / Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - bx, cz - bz), Math.hypot(ax - cx, az - cz)));
      const i0 = Math.floor(Math.min(ax, bx, cx) / CELL);
      const i1 = Math.floor(Math.max(ax, bx, cx) / CELL);
      const j0 = Math.floor(Math.min(az, bz, cz) / CELL);
      const j1 = Math.floor(Math.max(az, bz, cz) / CELL);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const x = (i + 0.5) * CELL;
          const z = (j + 0.5) * CELL;
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
          const w = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
          if (u >= -eps && w >= -eps && u + w <= 1 + eps) {
            const k = cellAt(i, j);
            if (k >= 0) g.add(k);
            if (k >= 0 && high) tall!.add(k);
          }
        }
      }
    }
  });
  return Int32Array.from(g);
}

/** Where a model's thin things stand: the cell under every point of it within a metre of the ground. */
function standingPoints(object: THREE.Object3D, place: Place): Int32Array {
  const g = new Set<number>();
  object.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh.material as THREE.Material).blending === THREE.AdditiveBlending) return;
    const pos = mesh.geometry.attributes.position;
    for (let n = 0; n < pos.count; n++) {
      v.fromBufferAttribute(pos, n).applyMatrix4(mesh.matrixWorld);
      if (v.y < -0.3 || v.y > 1) continue;
      const [x, z] = place(v.x, v.z);
      const k = cellAt(Math.floor(x / CELL), Math.floor(z / CELL));
      if (k >= 0) g.add(k);
    }
  });
  return Int32Array.from(g);
}

/** The ground inside the outlines of a model's cuts. */
function cutGrid(cuts: readonly Cut[], place: Place): Int32Array {
  const g = new Set<number>();
  for (const c of cuts) {
    const pts = c.pts.map(([x, z]) => place(x, z));
    const i0 = Math.floor(Math.min(...pts.map((q) => q[0])) / CELL);
    const i1 = Math.floor(Math.max(...pts.map((q) => q[0])) / CELL);
    const j0 = Math.floor(Math.min(...pts.map((q) => q[1])) / CELL);
    const j1 = Math.floor(Math.max(...pts.map((q) => q[1])) / CELL);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const x = (i + 0.5) * CELL;
        const z = (j + 0.5) * CELL;
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const [xa, za] = pts[a];
          const [xb, zb] = pts[b];
          if (za > z !== zb > z && x < ((xb - xa) * (z - za)) / (zb - za) + xa) inside = !inside;
        }
        const k = cellAt(i, j);
        if (inside && k >= 0) g.add(k);
      }
    }
  }
  return Int32Array.from(g);
}

// ------------------------------------------------------------------ everything, with its years

type Kind = 'plot' | 'water' | 'bridge' | 'rail' | 'wall' | 'scenery' | 'furniture' | 'afloat';
interface Thing {
  id: string;
  kind: Kind;
  from: number;
  to: number;
  stuff: Int32Array;
  cuts: Int32Array;
  /** For a plot: its cuts as a set, and whether its lineage has a river band. */
  own?: Set<number>;
  onRiver?: boolean;
  /** For a plot: the ground under its roofs. */
  tall?: Int32Array;
  /** For street furniture and trees: where each stands. */
  posts?: Int32Array;
}

/** Trees a site plants, by id. */
const isTrees = (id: string) => /trees|cypress/.test(id);
/** Furniture that stands beside a carriageway, never in it. */
const standsBeside = (id: string) => /lamps|lights|poles|telegraph|catenary|pillar-box|kiosk|billboards|signs|hoardings|slogan|flagpole/.test(id) || isTrees(id);
/** Lamps and trees that line a street, and so want one. */
const linesAStreet = (id: string) => /lamps|lights/.test(id) || (isTrees(id) && !/subdivision/.test(id));

/**
 * What a site prop is, from its id: the names the regions use. Water is what a prop digs and its
 * banks; a bridge carries something over water; a railway lies on the ground and crosses streets on
 * the level; furniture stands in streets (lamps, poles, parked cars, a pump, a pillar box).
 */
function propKind(id: string): Kind {
  if (/^(boats|ships|barges)/.test(id)) return 'afloat';
  if (/bridge|sluice|viaduct|aqueduct/.test(id)) return 'bridge';
  if (/^(water(?!-tower)|quays|canal|moat|lake|district-lake|river|pond)/.test(id)) return 'water';
  if (/^(railway|railroad|branch-line|trolley|tram)/.test(id) && !/crossing/.test(id)) return 'rail';
  if (/wall|rampart|circuit|castrum/.test(id)) return 'wall';
  if (/lamps|lights|poles|telegraph|catenary|^cars|^carts|bicycles|pillar-box|kiosk|billboards|signs|hoardings|slogan|^wells|archway|flagpole|pump|stalls|crossing/.test(id)) return 'furniture';
  return 'scenery';
}

const things: Thing[] = [];
site.props.forEach((prop, i) => {
  // paving that a site lays itself is the surface of its streets and yards, and everything there stands on it
  if (/^paving-/.test(prop.id)) return;
  const b = new Builder(77 + i);
  try {
    prop.build(b, () => 0);
  } catch (err) {
    console.log(`prop ${prop.id} failed to build: ${String(err).slice(0, 120)}`);
    return;
  }
  const built = b.finish();
  const kind = propKind(prop.id);
  // of a bridge the whole deck counts, since it is the deck that carries a street over
  const posts = kind === 'furniture' || (kind === 'scenery' && isTrees(prop.id)) ? standingPoints(built.object, same) : undefined;
  things.push({ id: prop.id, kind, from: prop.since ?? -Infinity, to: prop.until ?? Infinity, stuff: footprint(built.object, same, kind !== 'bridge'), cuts: cutGrid(built.cuts, same), posts });
});
if (site.turbines) {
  const g = new Set<number>();
  for (const [x, z] of site.turbines.at) for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) g.add(cellAt(Math.floor(x / CELL) + a, Math.floor(z / CELL) + c));
  g.delete(-1);
  things.push({ id: 'turbines', kind: 'scenery', from: site.turbines.since, to: Infinity, stuff: Int32Array.from(g), cuts: new Int32Array(0) });
}

interface Standing {
  plot: string;
  from: number;
  to: number;
  /** The middle of the plot's front edge, and of its other three. */
  edges: [number, number][];
}
const standing: Standing[] = [];
const slopes: { type: string; a: string; b: string; area: number; text: string }[] = [];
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
  const place: Place = (x, z) => [plot.x + x * cos + z * sin, plot.z - x * sin + z * cos];
  const [pw, pd] = lin.plotSize;
  const schedule = plotSchedule(plot, lin, END);
  if (!schedule.length) {
    console.log(`${plot.id}: nothing ever stands here`);
    continue;
  }
  standing.push({ plot: plot.id, from: schedule[0].from, to: schedule[schedule.length - 1].to, edges: [place(0, pd / 2), place(0, -pd / 2), place(pw / 2, 0), place(-pw / 2, 0)] });
  if (!lin.river) {
    // a building stands level at the height of the ground under its middle
    const hs: number[] = [];
    for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const w of [-0.5, -0.25, 0, 0.25, 0.5]) hs.push(land.natural(...place(u * pw, w * pd)));
    const fall = Math.max(...hs) - Math.min(...hs);
    if (fall > 1) slopes.push({ type: 'plot/slope', a: plot.id, b: '', area: fall, text: `${'plot/slope'.padEnd(16)} ${plot.id.padEnd(26)} the ground falls ${fall.toFixed(1)} m across the plot (${pw} x ${pd} m) at x ${plot.x.toFixed(0)} z ${plot.z.toFixed(0)}` });
  }
  for (const e of schedule) {
    const def = lin.stages[e.index].def;
    // the building as first built in this state, and again after each of its revisions
    const starts = [e.from, ...(def.revisions ?? []).map((r) => r.year).filter((y) => y > e.from && y < e.to)].sort((a, b) => a - b);
    starts.forEach((from, s) => {
      const to = starts[s + 1] ?? e.to;
      try {
        const built = construct(def, plot.seed, variant, false, from);
        const cuts = cutGrid(built.cuts, place);
        const tall = new Set<number>();
        const stuff = footprint(built.object, place, false, tall);
        things.push({ id: plot.id, kind: 'plot', from, to, stuff, cuts, own: new Set(cuts), onRiver: !!lin.river, tall: Int32Array.from(tall) });
      } catch (err) {
        console.log(`${plot.id}: ${def.id} failed to build: ${String(err).slice(0, 120)}`);
      }
    });
  }
}
if (things.length > 65000) throw new Error('too many things for the grid');

// ------------------------------------------------------------------ streets, squares, the river and the woodland

const eraAt = (year: number) => region.eras.find((e) => year >= e.from && year < e.to) ?? region.eras[region.eras.length - 1];

/** The cells within `half` of a street's centre line. */
function ribbonCells(pts: [number, number][], half: number): Int32Array {
  const g = new Set<number>();
  for (let s = 0; s < pts.length - 1; s++) {
    const [ax, az] = pts[s];
    const [bx, bz] = pts[s + 1];
    const dx = bx - ax;
    const dz = bz - az;
    if (!dx && !dz) continue;
    const i0 = Math.floor((Math.min(ax, bx) - half) / CELL);
    const i1 = Math.floor((Math.max(ax, bx) + half) / CELL);
    const j0 = Math.floor((Math.min(az, bz) - half) / CELL);
    const j1 = Math.floor((Math.max(az, bz) + half) / CELL);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const x = (i + 0.5) * CELL;
        const z = (j + 0.5) * CELL;
        // square ends: a street stops at its last point, it does not bulge past it (a bend is rounded)
        const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
        const bend = (s > 0 && t < 0) || (s < pts.length - 2 && t > 1);
        const tc = Math.max(0, Math.min(1, t));
        if ((bend || (t >= 0 && t <= 1)) && Math.hypot(x - (ax + tc * dx), z - (az + tc * dz)) < half) {
          const k = cellAt(i, j);
          if (k >= 0) g.add(k);
        }
      }
    }
  }
  return Int32Array.from(g);
}
const ribbons = new Map<string, Int32Array>();
function ribbon(n: number, half: number): Int32Array {
  const id = `${n}|${half}`;
  let g = ribbons.get(id);
  if (!g) ribbons.set(id, (g = ribbonCells(site.roads[n].pts, half)));
  return g;
}

/** How far (x, z) is from the nearest street or square open in `year` (streets at a nominal width). */
const HALF = { main: 3.5, lane: 2.5, highway: 7.2, path: 1.2 };
function toStreet(x: number, z: number, year: number): number {
  let best = Infinity;
  for (const r of site.roads) {
    if ((r.since ?? -Infinity) > year || (r.until ?? Infinity) <= year) continue;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const [ax, az] = r.pts[i];
      const [bx, bz] = r.pts[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      if (!dx && !dz) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, Math.hypot(x - (ax + t * dx), z - (az + t * dz)) - (r.width !== undefined ? r.width / 2 : HALF[r.kind]));
    }
  }
  for (const q of site.squares) {
    if ((q.since ?? -Infinity) > year) continue;
    best = Math.min(best, Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1)));
  }
  return best;
}

/** The engine's woodland, as apps/town/src/world/scenery.ts scatters it (at its fullest count). */
const trees: { k: number; score: number }[] = [];
// (a region that plants every tree itself, as a prop, lists no kinds and gets none from the engine)
if (!process.env.NO_TREES && site.trees.length) {
  const rng = mulberry32(4242);
  const radii = region.plots.map((p) => {
    const lin = region.lineages.find((l) => l.id === p.lineage);
    return lin ? Math.hypot(lin.plotSize[0], lin.plotSize[1]) / 2 + 3 : 0;
  });
  const blocked = (x: number, z: number) => {
    if (land.inSquare(x, z, 6)) return true;
    if (land.distToRoad(x, z) < 8) return true;
    if (land.riverDist(x, z) < land.riverHalf + 5) return true;
    if (land.inLake(x, z, 1)) return true;
    for (const c of site.clearings ?? []) if (Math.hypot(x - c.x, z - c.z) < c.r) return true;
    for (let i = 0; i < region.plots.length; i++) if (radii[i] && Math.hypot(x - region.plots[i].x, z - region.plots[i].z) < radii[i]) return true;
    return false;
  };
  // (a site that plants its own woods gives the engine no mix, and it draws none)
  const COUNT = site.trees.length ? 2200 : 0;
  let guard = 0;
  while (trees.length < COUNT && guard++ < COUNT * 30) {
    const r = 30 + 620 * Math.pow(rng(), 0.72);
    const a = rng() * Math.PI * 2;
    const x = site.centre[0] + Math.cos(a) * r;
    const z = site.centre[1] + Math.sin(a) * r;
    if (blocked(x, z)) continue;
    // the engine draws the same numbers in the same order: kind, turn, height, score
    rng();
    const far = Math.min(1, Math.max(0, (r - 45) / 420));
    rng();
    rng();
    trees.push({ k: cellAt(Math.floor(x / CELL), Math.floor(z / CELL)), score: 0.38 * far + 0.62 * rng() });
  }
}

// ------------------------------------------------------------------ the years

const inSpan = (y: number) => y >= START && y <= END;
function changeYears(): number[] {
  const all = new Set<number>([START, END]);
  for (const t of things) for (const y of [t.from, t.to]) if (Number.isFinite(y) && inSpan(y)) all.add(y);
  for (const r of site.roads) for (const y of [r.since, r.until]) if (y !== undefined && inSpan(y)) all.add(y);
  for (const q of site.squares) if (q.since !== undefined && inSpan(q.since)) all.add(q.since);
  for (const e of region.eras) if (inSpan(e.from)) all.add(e.from);
  const sorted = [...all].sort((a, b) => a - b);
  if (MIN_GAP <= 0) return sorted;
  const out: number[] = [];
  for (const y of sorted) if (!out.length || y - out[out.length - 1] >= MIN_GAP || y === END) out.push(y);
  return out;
}
const years = given ?? changeYears();
const plans = new Set(given ?? Array.from({ length: 24 }, (_, i) => years[Math.round(((years.length - 1) * i) / 23)]));

// ------------------------------------------------------------------ the clashes of each year

interface Clash {
  type: string;
  a: string;
  b: string;
  years: number[];
  area: number;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  note?: string;
}
const clashes = new Map<string, Clash>();

function png(w: number, h: number, rgb: Uint8Array): Buffer {
  const crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (buf: Buffer) => {
    let c = -1;
    for (const v of buf) c = crcTable[(c ^ v) & 255] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// one layer of the grid for each kind of thing: 0, or the index of a thing (or street) plus one
const N = W * W;
const L = {
  plot: new Uint16Array(N),
  plot2: new Uint16Array(N),
  scenery: new Uint16Array(N),
  scenery2: new Uint16Array(N),
  furniture: new Uint16Array(N),
  wall: new Uint16Array(N),
  deck: new Uint16Array(N),
  rail: new Uint16Array(N),
  bank: new Uint16Array(N),
  dugSite: new Uint16Array(N),
  dugPlot: new Uint16Array(N),
  road: new Uint16Array(N),
  core: new Uint16Array(N),
  pave: new Uint16Array(N),
  post: new Uint16Array(N),
  roofed: new Uint16Array(N),
  tree: new Uint8Array(N),
  square: new Uint8Array(N),
  red: new Uint8Array(N),
};
const river = new Uint8Array(N);
if (site.river) for (let k = 0; k < N; k++) if (land.riverDist(cellX(k), cellZ(k)) < land.riverHalf) river[k] = 1;
// a lake is the same water as the river: whatever stands in it is in the river
if (site.lake) for (let k = 0; k < N; k++) if (land.inLake(cellX(k), cellZ(k))) river[k] = 1;

// the rows and columns anything ever touches, so that each year looks at no more of the grid than that
let rowLo = W, rowHi = 0, colLo = W, colHi = 0;
const reach = (k: number) => {
  const row = Math.floor(k / W);
  const col = k % W;
  if (row < rowLo) rowLo = row;
  if (row > rowHi) rowHi = row;
  if (col < colLo) colLo = col;
  if (col > colHi) colHi = col;
};
for (const t of things) {
  for (const k of t.stuff) reach(k);
  for (const k of t.cuts) reach(k);
  for (const k of t.posts ?? []) reach(k);
}
site.roads.forEach((_, n) => ribbon(n, 8).forEach(reach));
for (const t of trees) if (t.k >= 0) reach(t.k);
rowLo = Math.max(0, rowLo - 2);
rowHi = Math.min(W - 1, rowHi + 2);
colLo = Math.max(0, colLo - 2);
colHi = Math.min(W - 1, colHi + 2);

/** Bridge props, and whether each ever has water under it. */
const wet = new Map<string, boolean>();
for (const t of things) if (t.kind === 'bridge' && /bridge/.test(t.id)) wet.set(t.id, false);

let yearArea = new Map<string, number>();
function note(type: string, a: string, b: string, k: number, year: number) {
  L.red[k] = 1;
  const id = `${type}|${a}|${b}`;
  let c = clashes.get(id);
  if (!c) clashes.set(id, (c = { type, a, b, years: [], area: 0, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }));
  if (c.years[c.years.length - 1] !== year) c.years.push(year);
  const x = cellX(k);
  const z = cellZ(k);
  c.x0 = Math.min(c.x0, x - CELL / 2);
  c.x1 = Math.max(c.x1, x + CELL / 2);
  c.z0 = Math.min(c.z0, z - CELL / 2);
  c.z1 = Math.max(c.z1, z + CELL / 2);
  yearArea.set(id, (yearArea.get(id) ?? 0) + CELL * CELL);
}

for (const year of years) {
  for (const layer of Object.values(L)) layer.fill(0, rowLo * W, (rowHi + 1) * W);
  yearArea = new Map();
  things.forEach((t, n) => {
    if (t.from > year || t.to <= year) return;
    const id = n + 1;
    const dug = t.kind === 'plot' ? L.dugPlot : L.dugSite;
    for (const k of t.cuts) dug[k] = id;
    if (t.kind === 'afloat') return;
    for (const k of t.posts ?? []) L.post[k] = id;
    for (const k of t.tall ?? []) L.roofed[k] = id;
    if (t.kind === 'plot') {
      for (const k of t.stuff) {
        const p = L.plot[k];
        if (p && things[p - 1].id !== t.id) L.plot2[k] = id;
        else L.plot[k] = id;
      }
    } else if (t.kind === 'scenery') {
      for (const k of t.stuff) {
        if (L.scenery[k]) L.scenery2[k] = id;
        else L.scenery[k] = id;
      }
    } else {
      const layer = t.kind === 'furniture' ? L.furniture : t.kind === 'wall' ? L.wall : t.kind === 'bridge' ? L.deck : t.kind === 'rail' ? L.rail : L.bank;
      for (const k of t.stuff) layer[k] = id;
    }
  });
  // (by each bridge's own cells: a deck laid on an older bridge hides it from the map of decks)
  for (const t of things) if (wet.get(t.id) === false && t.from <= year && t.to > year && t.stuff.some((k) => L.dugSite[k] || L.dugPlot[k] || river[k])) wet.set(t.id, true);
  const era = eraAt(year);
  const st = STREET_STYLES[era.env.streets];
  site.roads.forEach((r, n) => {
    if ((r.since ?? -Infinity) > year || (r.until ?? Infinity) <= year) return;
    const w = carriageway(r, st);
    // (the pavement, less the outer metre of it that fronts, steps and eaves may lap onto; a path has none)
    if (pavementOf(r, st) > 1) for (const k of ribbon(n, w / 2 + st.pavement - 1)) L.pave[k] = n + 1;
    for (const k of ribbon(n, w / 2)) L.road[k] = n + 1;
    for (const k of ribbon(n, w / 2 - 0.5)) L.core[k] = n + 1;
  });
  for (const q of site.squares) {
    if ((q.since ?? -Infinity) > year) continue;
    for (let i = Math.floor(q.x0 / CELL); i < q.x1 / CELL; i++) for (let j = Math.floor(q.z0 / CELL); j < q.z1 / CELL; j++) if (cellAt(i, j) >= 0) L.square[cellAt(i, j)] = 1;
  }
  const cover = era.env.treeCover;
  for (const t of trees) {
    if (t.k < 0 || t.score <= 1 - cover) continue;
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) L.tree[t.k + a + c * W] = 1;
  }

  const name = (n: number) => things[n - 1].id;
  for (let row = rowLo; row <= rowHi; row++) {
    for (let k = row * W + colLo, end = row * W + colHi; k <= end; k++) {
      const p = L.plot[k];
      const s = L.scenery[k];
      const rd = L.road[k];
      const w = L.wall[k];
      const rl = L.rail[k];
      const tr = L.tree[k];
      const d = L.deck[k];
      const po = L.post[k];
      if (!p && !s && !rd && !w && !rl && !tr && !d && !po) continue;
      const ds = L.dugSite[k];
      const dp = L.dugPlot[k];
      const water = ds ? 'site:' + name(ds) : dp ? name(dp) : river[k] ? 'river' : '';
      if (p) {
        const P = things[p - 1];
        if (L.plot2[k]) note('plot/plot', P.id, name(L.plot2[k]), k, year);
        if (s) note('plot/scenery', P.id, name(s), k, year);
        if (L.furniture[k]) note('plot/scenery', P.id, name(L.furniture[k]), k, year);
        if (rl) note('plot/scenery', P.id, name(rl), k, year);
        if (ds && !P.own!.has(k)) note('plot/water', P.id, 'site:' + name(ds), k, year);
        else if (dp && name(dp) !== P.id && !P.own!.has(k)) note('plot/water', P.id, name(dp), k, year);
        else if (river[k] && !ds && !dp && !P.onRiver) note('plot/water', P.id, 'river', k, year);
        if (rd) note('plot/street', P.id, site.roads[rd - 1].id, k, year);
        else if (L.pave[k] && !L.square[k]) note('plot/pavement', P.id, site.roads[L.pave[k] - 1].id, k, year);
      }
      if (s) {
        if (water) note('scenery/water', name(s), water, k, year);
        if (rd) note('scenery/street', name(s), site.roads[rd - 1].id, k, year);
        if (L.scenery2[k]) note('scenery/scenery', name(s), name(L.scenery2[k]), k, year);
        if (w) note('scenery/wall', name(s), name(w), k, year);
      }
      if (rd && !d && !p) {
        if (water) note('street/water', site.roads[rd - 1].id, water, k, year);
        if (w) note('street/wall', site.roads[rd - 1].id, name(w), k, year);
      }
      if (rl) {
        if (water && !d && !p) note('rail/water', name(rl), water, k, year);
        if (rd && !/trolley|tram/.test(name(rl))) note('rail/street', name(rl), site.roads[rd - 1].id, k, year);
        if (w) note('rail/wall', name(rl), name(w), k, year);
      }
      if (w) {
        // (a wall's own ditch is its own affair; where that ditch runs out into the river, it is the river the wall stands in)
        const other = ds && name(ds) !== name(w) ? 'site:' + name(ds) : dp ? name(dp) : river[k] ? 'river' : '';
        if (other) note('wall/water', name(w), other, k, year);
      }
      if (po) {
        const f = name(po);
        if (water && !d && !p && !L.bank[k]) note('furniture/water', f, water, k, year);
        if (L.core[k] && standsBeside(f) && !/crossing/.test(f)) note('furniture/street', f, site.roads[L.core[k] - 1].id, k, year);
        if (L.roofed[k]) note('furniture/plot', f, name(L.roofed[k]), k, year);
        if (linesAStreet(f) && !p && !s && !d && !L.bank[k] && !L.square[k] && !rd && toStreet(cellX(k), cellZ(k), year) > FAR) note('furniture/no-street', f, '', k, year);
      }
      if (tr) {
        if (p) note('tree/plot', 'woodland', name(p), k, year);
        else if (s) note('tree/scenery', 'woodland', name(s), k, year);
        else if (w) note('tree/wall', 'woodland', name(w), k, year);
        else if (rl) note('tree/rail', 'woodland', name(rl), k, year);
        else if (d) note('tree/bridge', 'woodland', name(d), k, year);
        else if (ds || dp) note('tree/water', 'woodland', water, k, year);
      }
    }
  }
  for (const [id, a] of yearArea) clashes.get(id)!.area = Math.max(clashes.get(id)!.area, a);

  // plots whose front is far from any street
  for (const sp of standing) {
    if (sp.from > year || sp.to <= year) continue;
    const front = toStreet(sp.edges[0][0], sp.edges[0][1], year);
    if (front <= FRONT) continue;
    const dist = sp.edges.map(([x, z]) => Math.max(0, toStreet(x, z, year)));
    const near = Math.min(dist[1], dist[2], dist[3]);
    const id = `plot/no-street|${sp.plot}|`;
    let c = clashes.get(id);
    if (!c) clashes.set(id, (c = { type: 'plot/no-street', a: sp.plot, b: '', years: [], area: 0, x0: sp.edges[0][0], x1: sp.edges[0][0], z0: sp.edges[0][1], z1: sp.edges[0][1] }));
    c.years.push(year);
    if (front >= c.area) {
      c.area = front;
      c.note = `front ${Math.round(front)} m from a street` + (near < FRONT ? (dist[1] === near ? `, BACK ${Math.round(near)} m` : `, a side ${Math.round(near)} m`) : '');
    }
  }

  if (outDir && plans.has(year)) {
    mkdirSync(outDir, { recursive: true });
    let [x0, z0, x1, z1] = bounds ?? [Infinity, Infinity, -Infinity, -Infinity];
    if (!bounds) {
      for (let row = rowLo; row <= rowHi; row++) {
        for (let k = row * W + colLo, end = row * W + colHi; k <= end; k++) {
          if (!L.plot[k] && !L.scenery[k] && !L.road[k] && !L.wall[k] && !L.dugSite[k] && !L.rail[k]) continue;
          x0 = Math.min(x0, cellX(k));
          x1 = Math.max(x1, cellX(k));
          z0 = Math.min(z0, cellZ(k));
          z1 = Math.max(z1, cellZ(k));
        }
      }
      [x0, z0, x1, z1] = [Math.max(x0 - 20, site.centre[0] - 700), Math.max(z0 - 20, site.centre[1] - 700), Math.min(x1 + 20, site.centre[0] + 700), Math.min(z1 + 20, site.centre[1] + 700)];
    }
    const w = Math.round((x1 - x0) / CELL);
    const h = Math.round((z1 - z0) / CELL);
    const rgb = new Uint8Array(w * h * 3);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = cellAt(Math.floor(x0 / CELL) + x, Math.floor(z0 / CELL) + y);
        let col = [214, 222, 190]; // open ground
        if (k >= 0) {
          if (L.square[k]) col = [200, 196, 184];
          if (L.pave[k]) col = [186, 178, 162];
          if (L.road[k]) col = [150, 132, 110];
          if (river[k]) col = [96, 150, 190];
          if (L.dugPlot[k]) col = [150, 195, 225];
          if (L.dugSite[k]) col = [110, 165, 205];
          if (L.bank[k]) col = [120, 120, 130];
          if (L.scenery[k]) col = [120, 185, 110];
          if (L.tree[k]) col = [40, 110, 50];
          if (L.wall[k]) col = [90, 80, 70];
          if (L.rail[k]) col = [120, 60, 60];
          if (L.deck[k]) col = [190, 150, 90];
          if (L.plot[k]) col = [70, 70, 90];
          if (L.furniture[k] || L.post[k]) col = [20, 20, 20];
          if (L.red[k]) col = [235, 30, 30];
        }
        // a 50 m graticule
        const wx = x0 + x * CELL;
        const wz = z0 + y * CELL;
        if (!(k >= 0 && L.red[k]) && (Math.abs(wx % 50) < CELL || Math.abs(wz % 50) < CELL)) col = col.map((c) => Math.round(c * 0.85));
        rgb.set(col, (y * w + x) * 3);
      }
    }
    writeFileSync(`${outDir}/${region.id}-${year}.png`, png(w, h, rgb));
    console.error(`${outDir}/${region.id}-${year}.png  x ${x0}..${x1}  z ${z0}..${z1}`);
  }
}

// ------------------------------------------------------------------ the list

/** The years of a clash as ranges: a clash seen in one of the years lasts until the next. */
const yearIndex = new Map(years.map((y, i) => [y, i]));
function when(seenIn: number[]): string {
  if (given) return seenIn.join(', ');
  const runs: [number, number][] = [];
  for (const y of seenIn) {
    const i = yearIndex.get(y)!;
    const last = runs[runs.length - 1];
    if (last && last[1] === i - 1) last[1] = i;
    else runs.push([i, i]);
  }
  const text = runs.slice(0, 3).map(([a, b]) => (b >= years.length - 1 ? `${years[a]}..now` : `${years[a]}..${years[b + 1]}`));
  return text.join(', ') + (runs.length > 3 ? `, and ${runs.length - 3} more spans, the last to ${runs[runs.length - 1][1] >= years.length - 1 ? 'now' : years[runs[runs.length - 1][1] + 1]}` : '');
}

interface Finding {
  type: string;
  a: string;
  b: string;
  area: number;
  text: string;
}
const found: Finding[] = [];
for (const [id, ok] of wet) {
  if (ok) continue;
  const t = things.find((x) => x.id === id)!;
  if (!years.some((y) => y >= t.from && y < t.to)) continue;
  found.push({ type: 'bridge/dry', a: id, b: '', area: 0, text: `${'bridge/dry'.padEnd(16)} ${id.padEnd(26)} never has water under it` });
}
const list = [...clashes.values()]
  .filter((c) => c.type === 'plot/no-street' || c.type.startsWith('furniture/') || c.area >= MIN_AREA)
  .sort((p, q) => (p.type === q.type ? q.area - p.area : p.type < q.type ? -1 : 1));
for (const c of list) {
  const text =
    c.type === 'plot/no-street'
      ? `${c.type.padEnd(16)} ${c.a.padEnd(26)} ${c.note!.padEnd(46)} front at x ${c.x0.toFixed(0)} z ${c.z0.toFixed(0)}  ${when(c.years)}`
      : `${c.type.padEnd(16)} ${c.a.padEnd(26)} x ${c.b.padEnd(30)} ${c.area.toFixed(c.area < 10 ? 1 : 0).padStart(5)} m²  x ${c.x0}..${c.x1} z ${c.z0}..${c.z1}  ${when(c.years)}`;
  found.push({ type: c.type, a: c.a, b: c.b, area: c.type === 'plot/no-street' ? 0 : c.area, text });
}
found.push(...slopes);

interface Allow {
  type: string;
  a: RegExp;
  b: RegExp;
  upTo: number;
  why: string;
  line: string;
  used: number;
}
const glob = (g: string) => new RegExp('^' + g.split('*').map((q) => q.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
const allowFile = fileURLToPath(new URL(`../../../packages/region-${region.id}/site-audit.allow`, import.meta.url));
const allows: Allow[] = [];
if (existsSync(allowFile)) {
  for (const raw of readFileSync(allowFile, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const f = line.split('|').map((q) => q.trim());
    if (f.length < 5 || !f[4]) {
      console.log(`site-audit.allow: cannot read "${line}" (type | a | b | up to m² | why)`);
      continue;
    }
    allows.push({ type: f[0], a: glob(f[1] || '*'), b: glob(f[2] || '*'), upTo: f[3] === '-' || f[3] === '' ? Infinity : Number(f[3]), why: f.slice(4).join(' | '), line, used: 0 });
  }
}
const wanted = found.filter((f) => !ONLY || ONLY.includes(f.type)).sort((p, q) => (p.type < q.type ? -1 : p.type > q.type ? 1 : 0));
const left: Finding[] = [];
let allowed = 0;
for (const f of wanted) {
  const by = allows.find((al) => al.type === f.type && al.a.test(f.a) && al.b.test(f.b) && Math.round(f.area) <= al.upTo);
  if (!by) left.push(f);
  else {
    by.used++;
    allowed++;
    if (process.env.ALL) console.log(`${f.text}\n${' '.repeat(16)} allowed: ${by.why}`);
  }
}
for (const f of left) console.log(f.text);
const stale = ONLY || given || MIN_GAP > 0 ? [] : allows.filter((al) => !al.used);
for (const al of stale) console.log(`stale            site-audit.allow: nothing matches "${al.line}"`);
const counts = new Map<string, number>();
for (const f of left) counts.set(f.type, (counts.get(f.type) ?? 0) + 1);
const meant = allowed ? ` (and ${allowed} that are meant: ALL=1 lists them)` : '';
console.log(left.length ? `${left.length} findings in ${years.length} years: ${[...counts].map(([t, n]) => `${n} ${t}`).join(', ')}${meant}` : `nothing in ${years.length} years${meant}`);
if (process.env.STRICT && (left.length || stale.length)) process.exit(1);
