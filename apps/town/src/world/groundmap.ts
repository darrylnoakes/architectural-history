import * as THREE from 'three';
import { P, hash2, mix, type Era, type GroundStyle, type Region, type StreetSurface } from '@ah/kit';
import { plotSchedule, scheduleAt, type PlotStage } from '@ah/engine';
import { STREET_STYLES, carriageway, pavementOf, type Land } from './land';

/*
 * The ground between the buildings, painted from above: each plot has its own piece of land behind
 * and beside its building, trodden, dug, mown or paved; there is a worn strip along the streets and a
 * path from each front door to the road. It is one picture of the town about a metre to the dot,
 * laid over the colours of the land by the ground's shader. A change of one building repaints only
 * the ground round it.
 */

type Treat = 'yard' | 'kitchen' | 'lawn' | 'rough' | 'paved' | 'dust';

const SIZE = 1024;
const TILE = 256;

/** Smooth noise that repeats every TILE dots, 0..1: two sizes of blotch, and grain. */
function noiseTile(cells: number, salt: number): Float32Array {
  const out = new Float32Array(TILE * TILE);
  const at = (i: number, j: number) => hash2((i % cells) + salt, (j % cells) * 1.7 - salt);
  for (let j = 0; j < TILE; j++)
    for (let i = 0; i < TILE; i++) {
      const [x, z] = [(i / TILE) * cells, (j / TILE) * cells];
      const [a, b] = [Math.floor(x), Math.floor(z)];
      let [u, v] = [x - a, z - b];
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const [p, q, r, s] = [at(a, b), at(a + 1, b), at(a, b + 1), at(a + 1, b + 1)];
      out[j * TILE + i] = p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
    }
  return out;
}
let tiles: { broad: Float32Array; fine: Float32Array; grain: Float32Array } | null = null;
const noises = () => (tiles ??= { broad: noiseTile(20, 3), fine: noiseTile(64, 11), grain: Float32Array.from({ length: TILE * TILE }, (_, i) => hash2(i % 251, i * 0.37)) });

let noiseTex: THREE.DataTexture | null = null;
/** The same blotches as a picture that repeats, for the shader: broad ones in red, fine ones in green. */
export function noiseTexture(): THREE.DataTexture {
  if (noiseTex) return noiseTex;
  const { broad, fine } = noises();
  const data = new Uint8Array(TILE * TILE * 4);
  for (let i = 0; i < TILE * TILE; i++) data.set([broad[i] * 255, fine[i] * 255, 0, 255], i * 4);
  noiseTex = new THREE.DataTexture(data, TILE, TILE);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.minFilter = THREE.LinearMipmapLinearFilter;
  noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.generateMipmaps = true;
  noiseTex.needsUpdate = true;
  return noiseTex;
}

/** What the yards of a town with such streets are like, the commonest first. */
const USUAL: Record<StreetSurface, Treat[]> = {
  track: ['yard', 'kitchen', 'rough', 'yard'],
  mud: ['yard', 'kitchen', 'rough', 'yard', 'kitchen'],
  paved: ['yard', 'kitchen', 'yard', 'rough'],
  cobble: ['yard', 'kitchen', 'kitchen', 'yard', 'rough'],
  setts: ['kitchen', 'yard', 'lawn', 'kitchen', 'yard'],
  macadam: ['kitchen', 'lawn', 'yard', 'kitchen', 'lawn'],
  tarmac: ['lawn', 'lawn', 'kitchen', 'lawn', 'rough', 'lawn'],
};

interface Parcel {
  x: number;
  z: number;
  cos: number;
  sin: number;
  hw: number;
  hd: number;
  kind: string;
  seed: number;
  schedule: PlotStage[];
  inTown: boolean;
  barren: boolean;
  /** How far its ground reaches beyond the building: left, right, back and front, as last clipped by the roads. */
  ext: [number, number, number, number];
  treat: Treat | null;
  /** 0 nothing yet, 1 standing, 2 ruined or cleared. */
  state: number;
  box: [number, number, number, number];
}

interface Strip {
  id: string;
  pts: [number, number][];
  kind: 'main' | 'lane' | 'highway' | 'path';
  width?: number;
  pavement?: false;
  since: number;
  until: number;
  on: boolean;
}

/** Rows painted in one go when a picture is spread over several frames. */
const BAND = 128;

const rgb = (h: number): [number, number, number] => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

export class GroundMap {
  /** The picture being faded out of, and the one that shows. */
  from: THREE.DataTexture;
  to: THREE.DataTexture;
  /** World position of its corner, and its side in metres. */
  readonly x0: number;
  readonly z0: number;
  readonly span: number;
  private px: number;
  private parcels: Parcel[] = [];
  private strips: Strip[] = [];
  private best = new Float32Array(SIZE * SIZE);
  private next = new Float32Array(SIZE * SIZE);
  private own = new Int16Array(SIZE * SIZE);
  private road = new Float32Array(SIZE * SIZE);
  private eraId = '';
  private left: { era: Era; g: GroundStyle; row: number } | null = null;

  constructor(
    private land: Land,
    region: Region,
  ) {
    const site = land.site;
    this.span = Math.min(1400, site.radius * 2.15);
    this.px = this.span / SIZE;
    this.x0 = site.centre[0] - this.span / 2;
    this.z0 = site.centre[1] - this.span / 2;
    const tex = () => {
      const t = new THREE.DataTexture(new Uint8Array(SIZE * SIZE * 4), SIZE, SIZE);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 4;
      t.needsUpdate = true;
      return t;
    };
    this.from = tex();
    this.to = tex();
    const squares = site.squares;
    for (const plot of region.plots) {
      const lin = region.lineages.find((l) => l.id === plot.lineage);
      if (!lin || lin.river || lin.kind === 'crossing') continue;
      if (land.riverDist(plot.x, plot.z) < land.riverHalf) continue;
      const near = squares.some((q) => plot.x > q.x0 - 60 && plot.x < q.x1 + 60 && plot.z > q.z0 - 60 && plot.z < q.z1 + 60);
      this.parcels.push({
        x: plot.x,
        z: plot.z,
        cos: Math.cos(plot.rotY),
        sin: Math.sin(plot.rotY),
        hw: lin.plotSize[0] / 2,
        hd: lin.plotSize[1] / 2,
        kind: lin.kind,
        seed: plot.seed,
        schedule: plotSchedule(plot, lin, region.end),
        inTown: near,
        barren: !!site.barren && !!site.fertile && site.fertile(plot.x, plot.z) < 0.5,
        ext: [0, 0, 0, 0],
        treat: null,
        state: 0,
        box: [0, 0, 0, 0],
      });
    }
    for (const r of site.roads) this.strips.push({ id: r.id, pts: r.pts, kind: r.kind, width: r.width, pavement: r.pavement, since: r.since ?? -Infinity, until: r.until ?? Infinity, on: false });
    this.road.fill(99);
  }

  /** The way the ground is kept in an era. */
  private style(era: Era): GroundStyle {
    return { ...this.land.site.groundStyle, ...era.env.groundStyle };
  }

  /**
   * Bring the picture up to a year. Returns 'era' if all of it was painted afresh (the old one is then
   * in `from`), 'part' if some of it was, or null if nothing has changed. With `later`, a whole picture is only
   * begun, and is to be finished by calls of `step`.
   */
  setYear(era: Era, year: number, later = false): 'era' | 'part' | null {
    while (this.step());
    const fresh = era.id !== this.eraId;
    const boxes: [number, number, number, number][] = [];
    const st = STREET_STYLES[era.env.streets];
    for (const s of this.strips) {
      const on = s.since <= year && s.until > year;
      if (on === s.on) continue;
      s.on = on;
      const w = carriageway(s, st) / 2 + pavementOf(s, st) + 30;
      const xs = s.pts.map((p) => p[0]);
      const zs = s.pts.map((p) => p[1]);
      boxes.push([Math.min(...xs) - w, Math.min(...zs) - w, Math.max(...xs) + w, Math.max(...zs) + w]);
    }
    const g = this.style(era);
    const reach = g.reach ?? 13;
    for (const p of this.parcels) {
      const i = scheduleAt(p.schedule, year);
      const state = i < 0 ? (p.schedule.some((e) => e.to <= year) ? 2 : 0) : p.schedule[i].state === 'ruin' ? 2 : 1;
      if (state === p.state && !fresh) continue;
      p.state = state;
      const r = Math.hypot(p.hw, p.hd) + reach * 1.7;
      boxes.push([p.x - r, p.z - r, p.x + r, p.z + r]);
    }
    if (!fresh && !boxes.length) return null;
    if (fresh) {
      this.eraId = era.id;
      [this.from, this.to] = [this.to, this.from];
      if (later) {
        this.measure(era, g, 0, 0, SIZE - 1, SIZE - 1);
        this.left = { era, g, row: 0 };
        return 'era';
      }
      this.paint(era, g, 0, 0, SIZE - 1, SIZE - 1);
    } else {
      // (many small changes at once, as when time is skipped: one box round all costs less than each)
      let area = 0;
      for (const b of boxes) area += (b[2] - b[0]) * (b[3] - b[1]);
      const list = area > this.span * this.span * 0.6 ? [[this.x0, this.z0, this.x0 + this.span, this.z0 + this.span]] : boxes;
      for (const [a, b, c, d] of list) {
        const i0 = Math.max(0, Math.floor((a - this.x0) / this.px));
        const j0 = Math.max(0, Math.floor((b - this.z0) / this.px));
        const i1 = Math.min(SIZE - 1, Math.ceil((c - this.x0) / this.px));
        const j1 = Math.min(SIZE - 1, Math.ceil((d - this.z0) / this.px));
        if (i1 > i0 && j1 > j0) this.paint(era, g, i0, j0, i1, j1);
      }
    }
    this.to.needsUpdate = true;
    return fresh ? 'era' : 'part';
  }

  /** Paint the next band of a picture begun with `later`. Returns false when there was nothing left to do. */
  step(): boolean {
    const l = this.left;
    if (!l) return false;
    const end = Math.min(SIZE, l.row + BAND);
    this.plots(l.era, l.g, 0, l.row, SIZE - 1, end - 1);
    l.row = end;
    if (end === SIZE) {
      this.left = null;
      this.to.needsUpdate = true;
    }
    return true;
  }

  get unfinished(): boolean {
    return !!this.left;
  }

  private treatOf(p: Parcel, era: Era, g: GroundStyle): Treat | null {
    if (!p.state) return null;
    if (p.state === 2) return p.barren ? 'dust' : 'rough';
    const street = era.env.streets;
    const made = street !== 'track' && street !== 'mud';
    const pick = hash2(p.seed * 1.37 + 5, p.x * 0.11 + p.z * 0.07);
    if (p.barren) return p.kind === 'market' || p.kind === 'power' ? 'yard' : 'dust';
    switch (p.kind) {
      case 'market':
      case 'office':
        return made ? 'paved' : 'yard';
      case 'power':
      case 'culture':
        return made ? (pick < 0.5 ? 'paved' : 'lawn') : 'yard';
      case 'worship':
      case 'monastery':
        return 'lawn';
      case 'work':
      case 'transport':
        return made && pick < 0.4 ? 'paved' : 'yard';
      case 'castle':
      case 'defence':
        return 'rough';
      case 'farm':
        return pick < 0.6 ? 'yard' : 'kitchen';
    }
    // (round the market place of a paved town there is little open ground that is not paved)
    if (p.inTown && made && !g.plots && pick < 0.5) return 'paved';
    const list = g.plots ?? USUAL[street];
    return list[Math.floor(hash2(p.seed * 2.11 - 3, p.z * 0.13 - p.x * 0.05) * list.length) % list.length];
  }

  /** Work out the ground of the dots from (i0, j0) to (i1, j1). */
  private paint(era: Era, g: GroundStyle, i0: number, j0: number, i1: number, j1: number) {
    this.measure(era, g, i0, j0, i1, j1);
    this.plots(era, g, i0, j0, i1, j1);
  }

  /** Wipe those dots, and measure how far each is from a street. */
  private measure(era: Era, g: GroundStyle, i0: number, j0: number, i1: number, j1: number) {
    const { best, next, own, road, px } = this;
    const data = this.to.image.data as Uint8Array;
    const st = STREET_STYLES[era.env.streets];
    const base = rgb(era.env.ground);
    const words = new Uint32Array(data.buffer, data.byteOffset, SIZE * SIZE);
    const blank = new Uint32Array(new Uint8Array([...base, 0]).buffer)[0];
    const strength = g.strength ?? 1;
    for (let j = j0; j <= j1; j++) {
      const [a, b] = [j * SIZE + i0, j * SIZE + i1 + 1];
      best.fill(9, a, b);
      next.fill(9, a, b);
      own.fill(-1, a, b);
      road.fill(99, a, b);
      words.fill(blank, a, b);
    }
    if (strength <= 0) return;
    const X = (i: number) => this.x0 + (i + 0.5) * px;
    const Z = (j: number) => this.z0 + (j + 0.5) * px;
    const I = (x: number) => (x - this.x0) / px - 0.5;
    const J = (z: number) => (z - this.z0) / px - 0.5;

    // ---- how far each dot is from the edge of the nearest street
    for (const s of this.strips) {
      if (!s.on) continue;
      const w = carriageway(s, st) / 2 + pavementOf(s, st);
      const r = w + 5;
      for (let k = 0; k < s.pts.length - 1; k++) {
        const [ax, az] = s.pts[k];
        const [bx, bz] = s.pts[k + 1];
        const a0 = Math.max(i0, Math.ceil(I(Math.min(ax, bx) - r)));
        const a1 = Math.min(i1, Math.floor(I(Math.max(ax, bx) + r)));
        const b0 = Math.max(j0, Math.ceil(J(Math.min(az, bz) - r)));
        const b1 = Math.min(j1, Math.floor(J(Math.max(az, bz) + r)));
        const dx = bx - ax;
        const dz = bz - az;
        const l2 = dx * dx + dz * dz || 1;
        for (let j = b0; j <= b1; j++)
          for (let i = a0; i <= a1; i++) {
            const qx = X(i) - ax;
            const qz = Z(j) - az;
            let t = (qx * dx + qz * dz) / l2;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const d = Math.sqrt((qx - dx * t) ** 2 + (qz - dz * t) ** 2) - w;
            const at = j * SIZE + i;
            if (d < road[at]) road[at] = d;
          }
      }
    }

  }

  /** Give those dots to the plots they belong to, and colour them. */
  private plots(era: Era, g: GroundStyle, i0: number, j0: number, i1: number, j1: number) {
    const { best, next, own, road, px } = this;
    const data = this.to.image.data as Uint8Array;
    const st = STREET_STYLES[era.env.streets];
    const strength = g.strength ?? 1;
    if (strength <= 0) return;
    const X = (i: number) => this.x0 + (i + 0.5) * px;
    const Z = (j: number) => this.z0 + (j + 0.5) * px;
    const I = (x: number) => (x - this.x0) / px - 0.5;
    const J = (z: number) => (z - this.z0) / px - 0.5;

    // ---- whose ground each dot is
    const reach = g.reach ?? 13;
    const roadAt = (x: number, z: number) => {
      const i = Math.round(I(x));
      const j = Math.round(J(z));
      return i < 0 || j < 0 || i >= SIZE || j >= SIZE ? 99 : road[j * SIZE + i];
    };
    const [rx0, rz0, rx1, rz1] = [X(i0), Z(j0), X(i1), Z(j1)];
    this.parcels.forEach((p, id) => {
      const r = Math.hypot(p.hw, p.hd) + reach * 1.7;
      if (p.x + r < rx0 || p.x - r > rx1 || p.z + r < rz0 || p.z - r > rz1) return;
      p.treat = this.treatOf(p, era, g);
      if (!p.treat) return;
      // its ground stops at the first street on each side; in front it goes on to the street
      const wide = 0.75 + 0.5 * hash2(p.seed + 2, p.x);
      const want = [reach * 0.55, reach * 0.55, reach * (p.kind === 'farm' ? 1.5 : 1.35) * wide, reach];
      const out = (lx: number, lz: number, dx: number, dz: number, far: number) => {
        for (let d = 0; d < far; d += px) {
          const [u, v] = [lx + dx * d, lz + dz * d];
          if (roadAt(p.x + u * p.cos + v * p.sin, p.z - u * p.sin + v * p.cos) < 0.4) return Math.max(0.01, d);
        }
        return far;
      };
      for (let k = 0; k < 4; k++) {
        let d = want[k];
        for (const f of [-0.9, 0, 0.9]) {
          if (k === 0) d = Math.min(d, out(-p.hw, f * p.hd, -1, 0, d));
          else if (k === 1) d = Math.min(d, out(p.hw, f * p.hd, 1, 0, d));
          else if (k === 2) d = Math.min(d, out(f * p.hw, -p.hd, 0, -1, d));
          else d = Math.min(d, out(f * p.hw, p.hd, 0, 1, d));
        }
        p.ext[k] = d;
      }
      const [el, er, eb, ef] = p.ext;
      // (the box round its four corners as it lies, which is half of the box round its circle)
      let [xa, xb, za, zb] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const u of [-p.hw - el, p.hw + er])
        for (const v of [-p.hd - eb, p.hd + ef]) {
          const [x, z] = [p.x + u * p.cos + v * p.sin, p.z - u * p.sin + v * p.cos];
          [xa, xb, za, zb] = [Math.min(xa, x), Math.max(xb, x), Math.min(za, z), Math.max(zb, z)];
        }
      const a0 = Math.max(i0, Math.ceil(I(xa)));
      const a1 = Math.min(i1, Math.floor(I(xb)));
      const b0 = Math.max(j0, Math.ceil(J(za)));
      const b1 = Math.min(j1, Math.floor(J(zb)));
      for (let j = b0; j <= b1; j++)
        for (let i = a0; i <= a1; i++) {
          const dx = X(i) - p.x;
          const dz = Z(j) - p.z;
          const lx = dx * p.cos - dz * p.sin;
          const lz = dx * p.sin + dz * p.cos;
          const n = Math.max(lx < 0 ? (-lx - p.hw) / el : (lx - p.hw) / er, lz < 0 ? (-lz - p.hd) / eb : (lz - p.hd) / ef);
          if (n >= 1) continue;
          const at = j * SIZE + i;
          if (n < best[at]) {
            next[at] = best[at];
            best[at] = n;
            own[at] = id;
          } else if (n < next[at]) next[at] = n;
        }
    });

    // ---- and what it looks like
    const { broad, fine, grain } = noises();
    const made = era.env.streets !== 'track' && era.env.streets !== 'mud';
    const modern = era.env.streets === 'tarmac' || era.env.streets === 'macadam';
    const dry = !!this.land.site.barren;
    const earth = rgb(g.earth ?? mix(dry ? 0xb9a482 : 0x9a8463, era.env.ground, 0.3));
    const lawn = rgb(g.lawn ?? (modern ? 0x83a655 : 0x8fa763));
    const border = rgb(0x6c7f45);
    const soil = rgb(0x7a6247);
    const rough1 = rgb(0x99a468);
    const rough2 = rgb(0x7f9253);
    const paved = rgb(mix(st.pavementColor || 0xb1a993, 0xa9a394, 0.55));
    const dust = rgb(mix(era.env.ground, 0xcbb791, 0.45));
    const path = rgb(g.path ?? (modern ? 0xbdb6a6 : made ? 0xa99c83 : 0x95805f));
    const beds = [soil, rgb(0x7c9a4c), rgb(0x64833f), rgb(0xa2a862), rgb(0x86764f), rgb(0x8fa651)];
    const verge = rgb(made ? (dry ? 0xc3b08c : 0x8ea35f) : 0x8a7557);
    const wear = (g.wear ?? 0.7) * (modern ? 0.35 : 1);
    const bounds = g.bounds ?? 0.7;
    const paths = g.paths ?? 0.85;
    const along = g.verge ?? 0.7;
    const c: [number, number, number] = [0, 0, 0];
    const set = (v: readonly number[]) => {
      c[0] = v[0];
      c[1] = v[1];
      c[2] = v[2];
    };
    const to = (v: readonly number[], k: number) => {
      c[0] += (v[0] - c[0]) * k;
      c[1] += (v[1] - c[1]) * k;
      c[2] += (v[2] - c[2]) * k;
    };
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const at = j * SIZE + i;
        const rd = road[at];
        const id = own[at];
        if (id < 0 && rd > 3.4) continue;
        const t = (j & 255) * TILE + (i & 255);
        const big = broad[t];
        const mid = fine[t];
        let a = 0;
        if (id >= 0) {
          const p = this.parcels[id];
          const n = best[at];
          const dx = X(i) - p.x;
          const dz = Z(j) - p.z;
          const lx = dx * p.cos - dz * p.sin;
          const lz = dx * p.sin + dz * p.cos;
          const off = Math.max(Math.abs(lx) - p.hw, Math.abs(lz) - p.hd);
          a = 0.9;
          switch (p.treat) {
            case 'kitchen': {
              // beds in rows across the plot, with trodden ways between them
              const u = lx + 200;
              const v = -lz + 200 + (p.seed % 7);
              const bu = Math.floor(u / 3.2);
              const bv = Math.floor(v / 9.5);
              const way = u - bu * 3.2 < 0.95 || v - bv * 9.5 < 1.1;
              const dug = hash2(Math.floor(bu / 3) + p.seed, bv * 2.3 + 5) < 0.58;
              if (lz > p.hd) {
                set(lawn);
                to(earth, 0.35 + 0.3 * mid);
              } else if (!dug) {
                // (a good part of it is grass, under the fruit trees and round the hen house)
                set(lawn);
                to(rough1, 0.3 + 0.4 * big);
              } else if (way) {
                set(earth);
                to(lawn, 0.25);
              } else {
                set(beds[Math.floor(hash2(bu + p.seed, bv * 1.3) * beds.length) % beds.length]);
                to(earth, 0.3 + 0.2 * mid);
              }
              break;
            }
            case 'lawn':
              set(lawn);
              to(rough1, 0.45 * big);
              break;
            case 'rough':
              set(rough1);
              to(rough2, big > 0.5 ? 0.9 : 0.2);
              to(earth, mid > 0.62 ? 0.6 : 0.08);
              break;
            case 'paved':
              set(paved);
              to(earth, 0.22 * big);
              break;
            case 'dust':
              set(dust);
              to(earth, 0.5 * big);
              break;
            default: {
              // trodden bare in the middle, and going over to weeds towards the edges
              const out = (Math.max(0, off) / Math.max(4, p.ext[2])) * 0.9 + (big - 0.5) * 1.1;
              set(earth);
              to(soil, mid > 0.66 ? 0.3 : 0);
              to(rough1, out > 0.42 ? 0.75 : out > 0.3 ? 0.4 : 0.08);
            }
          }
          // feet wear the ground bare round a building, and in front of it most
          if (wear > 0 && p.treat !== 'paved' && off > -1) {
            const k = lz > p.hd ? 1 - (lz - p.hd) / (p.treat === 'lawn' ? 3.5 : 8) : 1 - off / 2.6;
            if (k > 0) to(earth, Math.min(1, k * (0.6 + 0.8 * mid)) * wear);
          }
          if (paths > 0 && lz > p.hd - 0.5 && Math.abs(lx) < 1.15 && p.ext[3] > 1.2) to(path, paths * Math.min(1, (1.4 - Math.abs(lx)) * 1.3));
          // the line between one plot and the next: a fence, a hedge, a strip of weeds
          const [el, er, eb] = p.ext;
          const side = lx < -p.hw ? el : lx > p.hw ? er : eb;
          const room = lz < -p.hd ? Math.max(side, eb) : side;
          const d = Math.min((1 - n) * room, next[at] < 2 ? (next[at] - n) * room * 0.5 : 9);
          if (bounds > 0 && d < 1.3 && lz < p.hd + 1 && p.treat !== 'paved' && p.treat !== 'dust') to(p.treat === 'yard' ? soil : border, bounds * Math.min(1, 1.5 - d));
          if (p.barren && next[at] > 2) {
            // (trodden ground in the desert has no edge: it thins out into the sand, further here than there)
            const r = Math.pow((lx / (p.hw + 4)) ** 4 + (lz / (p.hd + 4)) ** 4, 0.25);
            const k = Math.min(1, Math.max(0, (1 - r) * 2.2 + (big - 0.5) * 0.9 + (mid - 0.5) * 0.3));
            a *= k * k * (3 - 2 * k);
          } else if (n > 0.93 && next[at] > 2) a *= 1 - (n - 0.93) * 6;
          if (p.state === 2) a *= 0.8;
        } else set(verge);
        if (rd < 3.4 && along > 0) {
          const k = Math.min(1, (3.4 - rd) / 1.6) * along * (made ? 0.75 : 0.55 + 0.45 * big);
          if (id < 0) {
            set(verge);
            a = Math.max(a, k);
          } else if (this.parcels[id].treat !== 'paved') to(verge, k * 0.8);
        }
        const f = 0.965 + 0.07 * grain[t];
        const k = at * 4;
        data[k] = c[0] * f;
        data[k + 1] = c[1] * f;
        data[k + 2] = c[2] * f;
        data[k + 3] = 255 * Math.min(1, a * strength);
      }
  }

  dispose() {
    this.from.dispose();
    this.to.dispose();
  }
}

/** Colours of the open ground of a town between its plots: what grows there, and what is trodden bare. */
export function openGround(era: Era, style: GroundStyle, dry: boolean): { grass: number; earth: number; amount: number } {
  const s = era.env.streets;
  const modern = s === 'tarmac' || s === 'macadam';
  const grass = style.lawn ?? (modern ? 0x8cab5e : 0x95a566);
  return {
    grass: dry ? mix(era.env.ground, P.summerGrass, 0.35) : grass,
    earth: style.earth ?? mix(era.env.ground, dry ? 0xb9a482 : 0x9c8a68, 0.55),
    amount: (style.strength ?? 1) * (modern ? 0.62 : 0.55),
  };
}
