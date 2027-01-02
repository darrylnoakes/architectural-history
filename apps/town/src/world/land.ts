import { CutField, riverField, smoothstep, type Cut, type RiverField, type Road, type Site, type StreetSurface } from '@ah/kit';

export const WATER_Y = -1.2;

export interface StreetStyle {
  color: number;
  main: number;
  lane: number;
  /** Width of a raised pavement each side, 0 for none. */
  pavement: number;
  pavementColor: number;
  /** Painted centre line. */
  lines: boolean;
}

export const STREET_STYLES: Record<StreetSurface, StreetStyle> = {
  track: { color: 0x8b7658, main: 3.4, lane: 2.2, pavement: 0, pavementColor: 0, lines: false },
  paved: { color: 0xb3ab98, main: 6, lane: 3.6, pavement: 0.5, pavementColor: 0xcfc8b6, lines: false },
  mud: { color: 0x7d6a50, main: 4.2, lane: 2.6, pavement: 0, pavementColor: 0, lines: false },
  cobble: { color: 0x8f897c, main: 5.4, lane: 3.4, pavement: 0, pavementColor: 0, lines: false },
  setts: { color: 0x74726c, main: 6.4, lane: 4.2, pavement: 1.6, pavementColor: 0xb7b2a6, lines: false },
  macadam: { color: 0x6f6b64, main: 6.8, lane: 4.6, pavement: 1.6, pavementColor: 0xbab6ab, lines: false },
  tarmac: { color: 0x4c4e52, main: 7, lane: 5, pavement: 1.7, pavementColor: 0xbfbcb3, lines: true },
};

/**
 * A path (a footpath, a towpath, a farm track) is the same in every age: narrow and unkerbed, of
 * trodden earth until the roads are tarred and of that afterwards.
 */
export const PATH_WIDTH = 2.4;
export function pathColor(surface: StreetSurface): number {
  return surface === 'macadam' || surface === 'tarmac' || surface === 'mud' ? STREET_STYLES[surface].color : STREET_STYLES.track.color;
}

/** The width of a road's carriageway in streets of a style. */
export function roadWidth(kind: 'main' | 'lane' | 'highway' | 'path', st: StreetStyle): number {
  return kind === 'path' ? Math.min(PATH_WIDTH, st.lane) : kind === 'highway' ? highwayWidth(st) : kind === 'main' ? st.main : st.lane;
}

/** The same for one road, which may have a width of its own. */
export const carriageway = (r: Pick<Road, 'kind' | 'width'>, st: StreetStyle): number => r.width ?? roadWidth(r.kind, st);
/** The width of a road's pavement on each side. */
export const pavementOf = (r: Pick<Road, 'kind' | 'pavement'>, st: StreetStyle): number => (r.kind === 'path' || r.pavement === false ? 0 : st.pavement);

/** The carriageway of a highway: twice a main street and a divider. */
export function highwayWidth(st: StreetStyle): number {
  return st.main * 2 + 0.4;
}

/** A rectangle of ground, in metres. */
export interface Rect {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/**
 * A region's site turned into the questions the renderer and the walker ask: how high is the
 * ground here, where is the river, how far is the nearest road. Everything is a pure function of
 * position, so terrain, roads, trees and the walker all agree.
 */
export class Land {
  readonly riverHalf: number;
  /** A river that winds, with its streams and islands; null if there is none or it is a plain function of x. */
  readonly water: RiverField | null;
  /** The ditches and other hollows dug by whatever stands in the current year. */
  cuts = new CutField([]);
  /** Goes up each time the cuts change, so the terrain and the roads know to follow. */
  cutsVersion = 0;
  /** Where the ground has been dug or filled since the terrain last took the list (it empties it). */
  dirty: Rect[] = [];
  private cutBoxes = new Map<string, Rect>();

  /**
   * Say what is dug now. Most changes of building change nothing in the ground, or only a pond in
   * one yard: so the cuts that have come or gone are found, and only the ground round them is marked
   * to be worked again.
   */
  setCuts(cuts: readonly Cut[]) {
    const next = new Map<string, Rect>();
    for (const c of cuts) {
      let x0 = Infinity;
      let z0 = Infinity;
      let x1 = -Infinity;
      let z1 = -Infinity;
      let key = `${c.depth}|${c.slope}|${c.color ?? ''}|${c.open?.join('.') ?? ''}`;
      for (const [x, z] of c.pts) {
        key += `|${Math.round(x * 100)},${Math.round(z * 100)}`;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
      next.set(key, { x0, z0, x1, z1 });
    }
    const changed: Rect[] = [];
    for (const [k, r] of next) if (!this.cutBoxes.has(k)) changed.push(r);
    for (const [k, r] of this.cutBoxes) if (!next.has(k)) changed.push(r);
    this.cutBoxes = next;
    if (!changed.length) return;
    this.cuts = new CutField(cuts);
    this.cutsVersion++;
    this.dirty.push(...changed);
  }

  constructor(readonly site: Site) {
    const river = site.river;
    this.water = river?.path ? riverField(river).on(site.relief) : null;
    this.riverHalf = river && !river.path ? river.half : 0;
  }

  /** z of the centre line at x of a river that is a function of x (NaN if the site has no such river). */
  riverZ(x: number): number {
    const r = this.site.river;
    return r && !r.path ? r.z(x) : NaN;
  }

  /**
   * How far (x, z) is from the river, so that `riverDist - riverHalf` is the distance to the water of
   * any kind of river (Infinity without one). For a river that winds that is this number itself:
   * its `riverHalf` is 0, and in the water the distance is negative.
   */
  riverDist(x: number, z: number): number {
    if (this.water) return this.water.edge(x, z);
    const r = this.site.river;
    return r && !r.path ? Math.abs(z - r.z(x)) : Infinity;
  }

  /** Height of the ground as it is now: the natural ground less whatever has been dug out of it. */
  height = (x: number, z: number): number => {
    const h = this.natural(x, z);
    return this.cuts.empty ? h : h - this.cuts.depth(x, z);
  };

  /** Whether (x, z) lies in the site's lake: inside its rectangle, where the relief is below the water. */
  inLake(x: number, z: number, margin = 0): boolean {
    const k = this.site.lake;
    if (!k || x < k.x0 || x > k.x1 || z < k.z0 || z > k.z1) return false;
    return this.site.relief(x, z) < WATER_Y + margin;
  }

  /** Height of the natural ground: the site's relief with the river channel cut into it. */
  natural = (x: number, z: number): number => {
    let h = this.site.relief(x, z);
    const river = this.site.river;
    if (this.water) {
      if (h <= 0 && this.site.lake) {
        // (a lake bed has no banks: only the channel runs on into it)
        const q = this.water.at(x, z);
        return q.e < 0 ? Math.min(h, q.water - 1.2) : h;
      }
      return this.water.carve(x, z, h);
    }
    if (river && !river.path) {
      const d = Math.abs(z - river.z(x));
      const half = this.riverHalf;
      // level the banks (a lake bed has none: the river simply runs out into it), then cut the channel
      if (h > 0 || !this.site.lake) h *= smoothstep(half + 2, half + 30, d);
      h -= 2.4 * (1 - smoothstep(half - 1.8, half + 2.5, d));
    }
    return h;
  };

  roadsAt(year: number): Road[] {
    return this.site.roads.filter((r) => (r.since ?? -Infinity) <= year && (r.until ?? Infinity) > year);
  }

  /** Distance from (x, z) to the nearest road centre line, whenever it was laid. */
  distToRoad(x: number, z: number): number {
    let best = Infinity;
    for (const r of this.site.roads) {
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i];
        const [bx, bz] = r.pts[i + 1];
        const dx = bx - ax;
        const dz = bz - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        const d = Math.hypot(x - (ax + t * dx), z - (az + t * dz));
        if (d < best) best = d;
      }
    }
    return best;
  }

  inSquare(x: number, z: number, margin = 0): boolean {
    return this.site.squares.some((q) => x > q.x0 - margin && x < q.x1 + margin && z > q.z0 - margin && z < q.z1 + margin);
  }
}
