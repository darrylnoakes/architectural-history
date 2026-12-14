// What lies on top of what, year by year: buildings, scenery, dug water and streets.
//   cd apps/town && npx tsx tools/site-audit.ts <region> [years] [outDir] [x0,z0,x1,z1]
// `years` is a comma list (default: a spread through the region's span). For each year everything
// that stands is drawn into a half-metre grid of the ground it covers: every building on its plot
// (all of it, flat paving and fields included, not only what stands tall), every site prop, every
// hollow dug by a plot or a prop, every street, and the river. Then the tool lists where two of
// them share ground when they should not:
//   plot/plot      two plots' buildings
//   plot/scenery   a building and a site prop that is neither water, bridge nor wall
//                  (also a building and a piece of street furniture: a lamp, a well, a parked car)
//   plot/water     a building standing in water dug by the site or by another plot
//   scenery/water  a site prop in dug water or the river
//   scenery/street a site prop on a carriageway
//   scenery/scenery two site props
//   street/water   a street crossing dug water with nothing to carry it over
// Of a site prop only what stands on or near the ground counts (a tree is its trunk, a viaduct its
// piers); of a building, everything, eaves included. Street furniture is expected on streets and is
// checked against buildings only. The other clearance tools look only at what stands more than 0.3 m high, so they miss a field laid
// across a street or a house built in a paddy; this one does not. With `outDir` it also writes a
// plan of each year as a PNG (2 px to the metre, north up) with every clash in red. Read the list:
// a gate meeting its wall or a wharf standing in its canal is meant, and it is listed all the same.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { Builder, construct, revisionYear, type Cut, type Region } from '@ah/kit';
import { plotSchedule } from '@ah/engine';
import england from '@ah/england';
import italy from '@ah/italy';
import france from '@ah/france';
import usa from '@ah/usa';
import china from '@ah/china';

const regions: Record<string, Region> = { england, italy, france, usa, china };
const region = regions[process.argv[2] ?? 'china'];
const site = region.site;
const span = [Math.min(...region.eras.map((e) => e.from)), region.end ?? 2025];
const years = process.argv[3] && process.argv[3] !== '-'
  ? process.argv[3].split(',').map(Number)
  : Array.from({ length: 24 }, (_, i) => Math.round(span[0] + ((span[1] - span[0]) * i) / 23));
const outDir = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : '';
const CELL = 0.5;

type Grid = Set<number>;
const key = (i: number, j: number) => (i + 4000) * 8192 + (j + 4000);
const unkey = (k: number): [number, number] => [Math.floor(k / 8192) - 4000, (k % 8192) - 4000];
type Place = (x: number, z: number) => [number, number];
const same: Place = (x, z) => [x, z];

/**
 * The ground a model covers: every triangle not wholly under water, seen from above. With `low`,
 * only the triangles that come down to within a metre of the ground.
 */
function footprint(object: THREE.Object3D, place: Place, low = false): Grid {
  const g: Grid = new Set();
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // the pools of light that lamps throw on the ground are not things
    if ((mesh.material as THREE.Material).blending === THREE.AdditiveBlending) return;
    const p = mesh.geometry.attributes.position.array as Float32Array;
    for (let t = 0; t < p.length; t += 9) {
      if (Math.max(p[t + 1], p[t + 4], p[t + 7]) < -0.3) continue;
      if (low && Math.min(p[t + 1], p[t + 4], p[t + 7]) > 1.0) continue;
      const [ax, az] = place(p[t], p[t + 2]);
      const [bx, bz] = place(p[t + 3], p[t + 5]);
      const [cx, cz] = place(p[t + 6], p[t + 8]);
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
          const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
          if (u >= -eps && v >= -eps && u + v <= 1 + eps) g.add(key(i, j));
        }
      }
    }
  });
  return g;
}

/** The ground inside the outlines of a model's cuts. */
function cutGrid(cuts: readonly Cut[], place: Place): Grid {
  const g: Grid = new Set();
  for (const c of cuts) {
    const pts = c.pts.map(([x, z]) => place(x, z));
    const i0 = Math.floor(Math.min(...pts.map((p) => p[0])) / CELL);
    const i1 = Math.floor(Math.max(...pts.map((p) => p[0])) / CELL);
    const j0 = Math.floor(Math.min(...pts.map((p) => p[1])) / CELL);
    const j1 = Math.floor(Math.max(...pts.map((p) => p[1])) / CELL);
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
        if (inside) g.add(key(i, j));
      }
    }
  }
  return g;
}

// ------------------------------------------------------------------ everything, with its years

type Kind = 'plot' | 'water' | 'bridge' | 'wall' | 'scenery' | 'furniture' | 'afloat';
interface Thing {
  id: string;
  kind: Kind;
  from: number;
  to: number;
  stuff: Grid;
  cuts: Grid;
}

/** What a site prop is, from its id: the names the regions use for water, bridges and walls. */
function propKind(id: string): Kind {
  if (/^(water|quays|canal|moat|lake|district-lake|river|pond)/.test(id)) return 'water';
  if (/^(bridge|viaduct|high-speed-viaduct|railway|sluice)/.test(id) || /bridge|sluice/.test(id)) return 'bridge';
  if (/wall|rampart|circuit/.test(id)) return 'wall';
  if (/^(boats|ships|barges)/.test(id)) return 'afloat';
  if (/^(lamps|wells|archway|poles|cars|carts|bicycles|slogan|hoardings|signs|stalls)/.test(id)) return 'furniture';
  return 'scenery';
}

const things: Thing[] = [];
site.props.forEach((prop, i) => {
  const b = new Builder(77 + i);
  prop.build(b, () => 0);
  const built = b.finish();
  things.push({ id: prop.id, kind: propKind(prop.id), from: prop.since ?? -Infinity, to: prop.until ?? Infinity, stuff: footprint(built.object, same, true), cuts: cutGrid(built.cuts, same) });
});

const seen = new Map<string, number>();
for (const plot of region.plots) {
  const lin = region.lineages.find((l) => l.id === plot.lineage)!;
  const n = seen.get(lin.id) ?? 0;
  seen.set(lin.id, n + 1);
  const variant = plot.hero ? 0 : n;
  const cos = Math.cos(plot.rotY);
  const sin = Math.sin(plot.rotY);
  const place: Place = (x, z) => [plot.x + x * cos + z * sin, plot.z - x * sin + z * cos];
  for (const e of plotSchedule(plot, lin, region.end)) {
    if (!years.some((y) => y >= e.from && y < e.to)) continue;
    const def = lin.stages[e.index].def;
    try {
      const built = construct(def, plot.seed, variant, false, revisionYear(def, e.from));
      things.push({ id: plot.id, kind: 'plot', from: e.from, to: e.to, stuff: footprint(built.object, place), cuts: cutGrid(built.cuts, place) });
    } catch {
      /* a building that will not build is some other tool's finding */
    }
  }
}

const HALF = { main: 3.5, lane: 2.5, highway: 7.2 };
function roadGrid(year: number): Map<number, string> {
  const g = new Map<number, string>();
  for (const r of site.roads) {
    if ((r.since ?? -Infinity) > year || (r.until ?? Infinity) <= year) continue;
    const half = HALF[r.kind];
    for (let s = 0; s < r.pts.length - 1; s++) {
      const [ax, az] = r.pts[s];
      const [bx, bz] = r.pts[s + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const i0 = Math.floor((Math.min(ax, bx) - half) / CELL);
      const i1 = Math.floor((Math.max(ax, bx) + half) / CELL);
      const j0 = Math.floor((Math.min(az, bz) - half) / CELL);
      const j1 = Math.floor((Math.max(az, bz) + half) / CELL);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const x = (i + 0.5) * CELL;
          const z = (j + 0.5) * CELL;
          // square ends: a street stops at its last point, it does not bulge past it
          const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
          if (t >= 0 && t <= 1 && Math.hypot(x - (ax + t * dx), z - (az + t * dz)) < half) g.set(key(i, j), r.id);
        }
      }
    }
  }
  return g;
}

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
}
const clashes = new Map<string, Clash>();
const bounds = process.argv[5] ? process.argv[5].split(',').map(Number) : null;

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

for (const year of years) {
  const live = things.filter((t) => t.from <= year && t.to > year);
  /** Who covers each cell, by kind. */
  const cover = new Map<number, { plot?: string; plot2?: string; scenery?: string; scenery2?: string; furniture?: string; deck?: boolean; wall?: string; bank?: boolean }>();
  const dug = new Map<number, string>();
  const at = (k: number) => {
    let c = cover.get(k);
    if (!c) cover.set(k, (c = {}));
    return c;
  };
  for (const t of live) {
    for (const k of t.cuts) if (!dug.has(k) || t.kind !== 'plot') dug.set(k, t.kind === 'plot' ? t.id : 'site:' + t.id);
    for (const k of t.stuff) {
      const c = at(k);
      if (t.kind === 'plot') {
        if (c.plot && c.plot !== t.id) c.plot2 = t.id;
        else c.plot = t.id;
      } else if (t.kind === 'scenery') {
        if (c.scenery && c.scenery !== t.id) c.scenery2 = t.id;
        else c.scenery = t.id;
      } else if (t.kind === 'furniture') c.furniture = t.id;
      else if (t.kind === 'afloat') continue;
      else if (t.kind === 'bridge') c.deck = true;
      else if (t.kind === 'wall') c.wall = t.id;
      else c.bank = true;
    }
  }
  // a plot's own cuts, so that a building standing in its own canal strip is not a clash
  const ownCut = new Map<number, Set<string>>();
  for (const t of live) if (t.kind === 'plot') for (const k of t.cuts) ownCut.set(k, (ownCut.get(k) ?? new Set()).add(t.id));
  const roads = roadGrid(year);
  const riverHalf = site.river?.half ?? 0;
  const inRiver = (k: number) => {
    if (!site.river) return false;
    const [i, j] = unkey(k);
    return Math.abs((j + 0.5) * CELL - site.river.z((i + 0.5) * CELL)) < riverHalf;
  };

  const red: Grid = new Set();
  const note = (type: string, a: string, b: string, k: number) => {
    red.add(k);
    const id = `${type}|${a}|${b}`;
    let c = clashes.get(id);
    if (!c) clashes.set(id, (c = { type, a, b, years: [], area: 0, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }));
    if (c.years[c.years.length - 1] !== year) c.years.push(year);
    const [i, j] = unkey(k);
    c.x0 = Math.min(c.x0, i * CELL);
    c.x1 = Math.max(c.x1, (i + 1) * CELL);
    c.z0 = Math.min(c.z0, j * CELL);
    c.z1 = Math.max(c.z1, (j + 1) * CELL);
    yearArea.set(id, (yearArea.get(id) ?? 0) + CELL * CELL);
  };
  const yearArea = new Map<string, number>();

  for (const [k, c] of cover) {
    const water = dug.get(k);
    if (c.plot && c.plot2) note('plot/plot', c.plot, c.plot2, k);
    if (c.plot && c.scenery) note('plot/scenery', c.plot, c.scenery, k);
    if (c.plot && c.furniture) note('plot/scenery', c.plot, c.furniture, k);
    if (c.plot && water && water !== c.plot && !ownCut.get(k)?.has(c.plot)) note('plot/water', c.plot, water, k);
    if (c.scenery && (water || inRiver(k))) note('scenery/water', c.scenery, water ?? 'river', k);
    if (c.scenery && roads.has(k)) note('scenery/street', c.scenery, roads.get(k)!, k);
    if (c.scenery && c.scenery2) note('scenery/scenery', c.scenery, c.scenery2, k);
    if (c.scenery && c.wall) note('scenery/wall', c.scenery, c.wall, k);
  }
  for (const [k, id] of roads) {
    const water = dug.get(k);
    if (!water) continue;
    const c = cover.get(k);
    if (c?.deck || c?.plot) continue;
    note('street/water', id, water, k);
  }
  for (const [id, a] of yearArea) clashes.get(id)!.area = Math.max(clashes.get(id)!.area, a);

  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    let [x0, z0, x1, z1] = bounds ?? [Infinity, Infinity, -Infinity, -Infinity];
    if (!bounds) {
      for (const k of [...cover.keys(), ...dug.keys()]) {
        const [i, j] = unkey(k);
        x0 = Math.min(x0, i * CELL);
        x1 = Math.max(x1, i * CELL);
        z0 = Math.min(z0, j * CELL);
        z1 = Math.max(z1, j * CELL);
      }
      [x0, z0, x1, z1] = [Math.max(x0, site.centre[0] - 700), Math.max(z0, site.centre[1] - 700), Math.min(x1, site.centre[0] + 700), Math.min(z1, site.centre[1] + 700)];
    }
    const w = Math.round((x1 - x0) / CELL);
    const h = Math.round((z1 - z0) / CELL);
    const rgb = new Uint8Array(w * h * 3);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = key(Math.floor(x0 / CELL) + x, Math.floor(z0 / CELL) + y);
        const c = cover.get(k);
        let col = [214, 222, 190]; // open ground
        if (roads.has(k)) col = [150, 132, 110];
        if (inRiver(k)) col = [96, 150, 190];
        if (dug.has(k)) col = dug.get(k)!.startsWith('site:') ? [110, 165, 205] : [150, 195, 225];
        if (c?.bank) col = [120, 120, 130];
        if (c?.scenery) col = [120, 185, 110];
        if (c?.wall) col = [90, 80, 70];
        if (c?.deck) col = [190, 150, 90];
        if (c?.plot) col = [70, 70, 90];
        if (red.has(k)) col = [235, 30, 30];
        // a 50 m graticule
        const wx = x0 + x * CELL;
        const wz = z0 + y * CELL;
        if (!red.has(k) && (Math.abs(wx % 50) < CELL || Math.abs(wz % 50) < CELL)) col = col.map((v) => Math.round(v * 0.85));
        rgb.set(col, (y * w + x) * 3);
      }
    }
    writeFileSync(`${outDir}/${region.id}-${year}.png`, png(w, h, rgb));
    console.error(`${outDir}/${region.id}-${year}.png  x ${x0}..${x1}  z ${z0}..${z1}`);
  }
}

const list = [...clashes.values()].filter((c) => c.area >= Number(process.env.MIN_AREA ?? 2)).sort((p, q) => (p.type === q.type ? q.area - p.area : p.type < q.type ? -1 : 1));
for (const c of list) {
  const when = c.years.length > 3 ? `${c.years[0]}..${c.years[c.years.length - 1]} (${c.years.length} of the years)` : c.years.join(', ');
  console.log(`${c.type.padEnd(16)} ${c.a.padEnd(22)} x ${c.b.padEnd(30)} ${c.area.toFixed(0).padStart(5)} m²  x ${c.x0}..${c.x1} z ${c.z0}..${c.z1}  ${when}`);
}
console.log(list.length ? `${list.length} clashes` : 'no clashes');
