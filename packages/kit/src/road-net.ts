import type { Builder } from './builder';
import { P, mix, tint } from './palette';
import { Line, align, clamp, climb, lerp, lineOf, profile, smooth, type Ground, type Hold, type Range, type RoadPoint, type Station } from './road-line';
import { CONCRETE, ROADS, SHADE, type RoadStyle, type RoadStyleName } from './road-styles';
import { Bags, tbox, topMatrix, turn, type Frame, type Tris, type V } from './tris';

/**
 * The engine under `roadworks.ts`: a set of ways that know of one another. Once they are all laid, each way gets its
 * bridges where it passes over another, its banks are run out until they meet the ground or the bank of the way beside
 * it, and everything is drawn. Internal to the kit.
 */

/** Painted lines lie this far over the surface. */
export const UP = 0.045;
const NONE = -1e9;
const WALL = tint(CONCRETE, -0.04);

export interface Aux {
  side: 1 | -1;
  /** From where to where the extra width lasts, with the lengths over which it opens and closes. */
  s0: number;
  s1: number;
  open: number;
  close: number;
  w: number;
}
export interface Span {
  s0: number;
  s1: number;
  piers: number[];
  /** Whether the way ends on ground at each end of the span (an abutment is needed). */
  ends: [boolean, boolean];
}
/** A strip that nothing may stand in and that bridges must clear: a river, a railway, a street. */
export interface Keep {
  line: Line;
  half: number;
  /** Height of its surface. */
  y: number;
  /** Clear height needed over it. */
  clear: number;
  /** Whether piers may stand in it (a wide river). */
  piers: boolean;
}

const minus = (r: Range, cuts: Range[]): Range[] => {
  let out: Range[] = [r];
  for (const [a, b] of cuts) out = out.flatMap(([p, q]): Range[] => (b <= p || a >= q ? [[p, q]] : ([[p, Math.max(p, a)], [Math.min(q, b), q]] as Range[]).filter(([u, v]) => v - u > 0.05)));
  return out;
};
const inside = (s: number, rs: Range[]) => rs.some(([a, b]) => s >= a && s <= b);
const sorted = (r: Range): Range => (r[0] <= r[1] ? r : [r[1], r[0]]);

export type WayUse = 'road' | 'slip' | 'ring' | 'track';

export class Way {
  aux: Aux[] = [];
  spans: Span[] = [];
  /** Lengths along each side where the edge is open: a side road or a slip road joins there. */
  mouths: Record<'1' | '-1', Range[]> = { '1': [], '-1': [] };
  /** Lengths along each side without the solid line at the edge of the lanes. */
  noEdge: Record<'1' | '-1', Range[]> = { '1': [], '-1': [] };
  /** Lengths without lines between the lanes (the middle of a junction, a toll plaza). */
  noLanes: Range[] = [];
  /** Lengths without the median, and without the barrier on it. */
  noMedian: Range[] = [];
  noBarrier: Range[] = [];
  /** Lengths traffic keeps out of. */
  noTraffic: Range[] = [];
  /** Lanes that a flyover has taken: this many each way from the middle, over these lengths. */
  taken: { r: Range; lanes: number }[] = [];
  /** Pockets for turning traffic cut into the median: where, on which side, how wide. */
  pockets: Aux[] = [];
  /** How far along the way a row of columns shifts for each metre to the right. */
  slant: (s: number) => number = () => 0;
  /** The middles of junctions on the level, where no pier may stand. */
  boxes: Range[] = [];
  /** What lies on a railway. */
  rails?: { gauge: number; n: number; color: number; wires: boolean };
  /** A way this one rises from the middle of: its lanes do not count as something to bridge. */
  ridesOn: Way | null = null;
  /** Lengths the author wants on piers. */
  viaducts: Range[] = [];
  /** Lengths without banks or walls (the way lies on another). */
  noBank: Range[] = [];
  /** Where traffic stops. `dir` is the way it runs along the line; up to `red` vehicles wait in each lane. */
  stops: { s: number; dir: 1 | -1; red: number }[] = [];
  /** Lengths at an end over which the shoulders come in, so that it meets a street of the engine. */
  narrow: [number, number] = [0, 0];
  joined: [boolean, boolean] = [false, false];
  /** The shoulder of the road a slip road runs out of or into at each end, from which its own widens. */
  hostShoulder: [number | null, number | null] = [null, null];
  /** The surface (colour) can be drawn in another material over some lengths. */
  readonly breaks = new Set<number>();

  constructor(
    readonly id: string,
    readonly line: Line,
    readonly style: RoadStyle,
    readonly use: WayUse,
  ) {}

  get length(): number {
    return this.line.length;
  }

  /** Offset of the outer edge of the lanes, without extra lanes. */
  lanesTo(side: 1 | -1): number {
    const t = this.style;
    if (t.way === 'dual') return t.median / 2 + t.strip + t.lanes * t.lane;
    return (t.lanes * t.lane) / 2 + 0 * side;
  }
  auxAt(side: 1 | -1, s: number): number {
    let w = 0;
    for (const a of this.aux) {
      if (a.side !== side || s < a.s0 || s > a.s1) continue;
      const k = Math.min(a.open > 0 ? (s - a.s0) / a.open : 1, a.close > 0 ? (a.s1 - s) / a.close : 1, 1);
      w += a.w * k;
    }
    return w;
  }
  private shoulder(side: 1 | -1, s: number): number {
    const t = this.style;
    const w = t.way === 'oneway' && side < 0 ? t.strip : t.shoulder;
    const [a, b] = this.narrow;
    if (side > 0) for (const [at, v] of [[0, this.hostShoulder[0]], [this.length, this.hostShoulder[1]]] as const) {
      if (v !== null && Math.abs(s - at) < 30) return lerp(v, w, smooth(Math.abs(s - at) / 30));
    }
    const k = Math.min(a ? s / a : 1, b ? (this.length - s) / b : 1, 1);
    return w * clamp(k, 0, 1);
  }
  /** Offset (positive) of the edge of the paving on a side. */
  outer(side: 1 | -1, s: number): number {
    return this.lanesTo(side) + this.auxAt(side, s) + this.shoulder(side, s);
  }
  /** Offset (positive) of the edge of a bridge's deck: the paving and the footway. */
  deck(side: 1 | -1, s: number): number {
    return this.outer(side, s) + (this.style.walk ?? 0);
  }
  /** Offset (positive) of the line at the edge of the outermost lane. */
  edge(side: 1 | -1, s: number): number {
    return this.lanesTo(side) + this.auxAt(side, s);
  }
  /** Offsets of the two edges of the median. */
  medianAt(s: number): [number, number] {
    const h = this.style.median / 2;
    const e: [number, number] = [-h, h];
    for (const p of this.pockets) {
      if (s < p.s0 || s > p.s1) continue;
      const k = Math.min(p.open > 0 ? (s - p.s0) / p.open : 1, p.close > 0 ? (p.s1 - s) / p.close : 1, 1);
      if (p.side > 0) e[1] -= p.w * k;
      else e[0] += p.w * k;
    }
    return e;
  }
  onSpan(s: number): boolean {
    return this.spans.some((q) => s > q.s0 && s < q.s1);
  }
  pt(s: number, off: number, up = 0): V {
    return this.line.pt(s, off, up);
  }
  /** A frame at a place on the way: x along it, y up, z to the right. With `dir` -1 it looks the other way. */
  frame(s: number, off = 0, dir: 1 | -1 = 1, level = true): Frame {
    const c = this.line.at(s);
    const l = Math.hypot(c.tx, c.tz) || 1;
    const [tx, tz] = [(c.tx / l) * dir, (c.tz / l) * dir];
    const [ox, oy, oz] = this.line.pt(s, off);
    const g = level ? 0 : this.line.grade(s) * dir;
    const r = level ? 0 : c.roll * dir;
    return (x, y, z) => [ox + tx * x - tz * z, oy + y + g * x + r * z, oz + tz * x + tx * z];
  }
}

/** A curved corner between a way that ends on another (or crosses it) and the other's edge. */
export interface Corner {
  c: [number, number];
  r: number;
  arc: { x: number; z: number; y: number; nx: number; nz: number }[];
  /** A point inside both ways. */
  p: V;
  host: Way;
  way: Way;
  sHost: number;
  sWay: number;
}

interface EdgePoint {
  x: number;
  y: number;
  z: number;
  /** The way out from the road. */
  nx: number;
  nz: number;
}
interface Toe {
  t: number;
  y: number;
  /** The bank ends over the paving of another way, which lies this low: a wall takes up the drop. */
  drop?: number;
  cut: boolean;
  /** Behind a wall in a cutting: the height of the land, and of the underside of a bridge over it. */
  land?: number;
  /** It runs under the foot of a higher bank. */
  buried?: boolean;
  roof?: number;
  /** It was stopped short: others carry it on. */
  open?: boolean;
}
type BankStyle = Pick<RoadStyle, 'posts' | 'verge' | 'slope' | 'sides' | 'walk' | 'rail' | 'posts' | 'lift'> & {
  /** The bank goes no further out than this: inside a curved corner those of the two roads take over at its middle. */
  most?: number;
  /** Width of the footway at each point, where it changes. */
  walks?: number[];
};

export interface RoadOpts {
  id?: string;
  style?: RoadStyleName | RoadStyle;
  /** Radius of the curves at the corners of the line (see `align`). Default 300 m. */
  radius?: number | number[];
  /** Pass over these: the road climbs to clear them, and gets a bridge. */
  over?: (Way | Keep)[];
  /** Pass under these: the ground is dug away for it. */
  under?: Way[];
  /** Cross these on the level. */
  level?: Way[];
  /** Begin or end at the edge of another way, with curved corners. */
  from?: Way | null;
  to?: Way | null;
  corner?: number;
  /** Begin or end level with a street of the engine: its width without shoulders, its height. */
  join?: 'start' | 'end' | 'both';
  /** Steepest climb. */
  grade?: number;
  /** Fixed heights along the line, as [x, z, y] (the road is held there over 10 m). */
  hold?: [number, number, number][];
  /** Stand on piers between these places (x, z), or wherever the road is higher than this over the ground. */
  viaduct?: [[number, number], [number, number]] | number;
  /** Clear height over what it passes. Default 5.3 m over roads. */
  clear?: number;
}

export class RoadNet {
  readonly ways: Way[] = [];
  readonly keeps: Keep[] = [];
  readonly corners: Corner[] = [];
  /** Things that do not work as laid out: too steep, too low, too tight. */
  readonly problems: string[] = [];
  protected later: ((L: Bags, b: Builder) => void)[] = [];
  /** What shines at night: lamps, signals. */
  protected lit = new Bags();
  private digs: { pts: [number, number][]; depth: number; slope: number }[] = [];
  private done = false;

  constructor(
    readonly ground: Ground,
    /** Colour of banks and verges, and of earth in cuttings. */
    readonly grass: number,
    /** 1 where traffic keeps right, -1 where it keeps left: every slip road is laid as for the first and driven the other way for the second. */
    readonly drive: 1 | -1,
  ) {}

  static styleOf(s: RoadStyleName | RoadStyle | undefined, or: RoadStyleName): RoadStyle {
    return typeof s === 'object' ? s : ROADS[s ?? or];
  }

  // ------------------------------------------------------------------ laying ways

  /** The highest ground under a way at a distance. */
  private groundUnder(line: Line, s: number, half: number): number {
    let y = NONE;
    for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const [x, , z] = line.pt(s, half * k);
      y = Math.max(y, this.ground(x, z));
    }
    return y;
  }

  /** A strip bridges must clear and piers keep out of: a river, a street of the engine, a railway already drawn. */
  keep(pts: RoadPoint[], half: number, o: { y: number; clear?: number; piers?: boolean; radius?: number }): Keep {
    const k: Keep = { line: align(pts, { radius: o.radius ?? 300 }), half, y: o.y, clear: o.clear ?? 5.3, piers: !!o.piers };
    for (const q of k.line.p) q.y = o.y;
    this.keeps.push(k);
    return k;
  }

  protected addWay(w: Way): Way {
    this.ways.push(w);
    return w;
  }

  /** Lay a road along a line. See `RoadOpts`. */
  road(pts: RoadPoint[], o: RoadOpts = {}): Way {
    const st = RoadNet.styleOf(o.style, 'country');
    let line = align(pts, { radius: o.radius });
    // a road that begins or ends at another stops just inside its paving
    const trim = (host: Way, end: 0 | 1): number => {
      // (coming from the far end: the first place inside the other's edge)
      const L = line.length;
      for (let d = 0; d < L; d += 0.25) {
        const s = end ? d : L - d;
        const [x, , z] = line.pt(s);
        const r = host.line.beside(x, z);
        if (r.past < 0.5 && Math.abs(r.off) < host.outer(r.off < 0 ? -1 : 1, r.s) - 1) return s;
      }
      this.problems.push(`${o.id ?? 'a road'} does not reach the road it should meet`);
      return end ? L : 0;
    };
    const s0 = o.from ? trim(o.from, 0) : 0;
    const s1 = o.to ? trim(o.to, 1) : line.length;
    if (s0 > 0 || s1 < line.length) line = line.part(s0, s1);
    const w = new Way(o.id ?? `road-${this.ways.length}`, line, st, 'road');
    const J = o.join;
    w.joined = [J === 'start' || J === 'both', J === 'end' || J === 'both'];
    w.narrow = [w.joined[0] ? 30 : 0, w.joined[1] ? 30 : 0];
    const half = Math.max(w.outer(1, line.length / 2), w.outer(-1, line.length / 2)) + 1;
    const low = (s: number) => this.groundUnder(line, s, half) + st.lift;
    const up: Hold[] = [];
    const down: Hold[] = [];
    for (const h of o.over ?? []) {
      const c = line.cross(h.line);
      if (!c) {
        this.problems.push(`${w.id}: does not cross what it should pass over`);
        continue;
      }
      // the height is held over the whole width of what lies below, and of the road itself where they cross at a slant
      const reach = h instanceof Way ? Math.max(h.outer(1, c.t), h.outer(-1, c.t)) + 2 : h.half + 2;
      const [a, b] = [line.at(c.s), h.line.at(c.t)];
      const sin = Math.max(0.35, Math.abs(a.tx * b.tz - a.tz * b.tx));
      const cos = Math.abs(a.tx * b.tx + a.tz * b.tz);
      const hold = (reach + half * cos) / sin;
      const top = h instanceof Way ? Math.max(...[-1, 0, 1].map((k) => h.line.at(c.t + k * half).y)) : h.y;
      up.push({ s: c.s, half: hold, y: top + (o.clear ?? (h instanceof Way ? 5.3 : h.clear)) + st.depth });
    }
    for (const h of o.under ?? []) {
      const c = line.cross(h.line);
      if (!c) continue;
      down.push({ s: c.s, half: Math.max(h.outer(1, c.t), h.outer(-1, c.t)) + 2, y: h.line.at(c.t).y - h.style.depth - (o.clear ?? 5.3) });
    }
    for (const [x, z, y] of [...(o.hold ?? []), ...pts.flatMap((p): [number, number, number][] => (p.length === 3 ? [[p[0], p[1], p[2]]] : []))]) up.push({ s: line.beside(x, z).s, half: 5, y });
    const grade = o.grade ?? st.grade;
    const y = profile(line.length, low, {
      up, down, grade, ease: Math.min(60, line.length / 4),
      ends: [w.joined[0] ? this.groundUnder(line, 0, 0) + 0.075 : undefined, w.joined[1] ? this.groundUnder(line, line.length, 0) + 0.075 : undefined],
    });
    for (const q of line.p) q.y = y(q.s);
    this.addWay(w);
    const r = o.corner ?? 12;
    for (const [host, end] of [[o.from, 0], [o.to, 1]] as const) if (host) {
      const at = end ? line.length : 0;
      this.meet(w, host, at, r + half + 4);
      this.corners2(w, host, at, end ? -1 : 1, r);
    }
    for (const host of o.level ?? []) {
      const c = line.cross(host.line);
      if (!c) continue;
      this.meet(w, host, c.s, Math.max(host.outer(1, c.t), host.outer(-1, c.t)) + r + 4);
    }
    if (typeof o.viaduct === 'number') {
      let from = -1;
      for (let s = 0; s <= line.length; s += 2) {
        const high = line.at(s).y - this.ground(...this.xz(line, s)) > o.viaduct;
        if (high && from < 0) from = s;
        if ((!high || s + 2 > line.length) && from >= 0) {
          if (s - from > 12) w.viaducts.push([from, s]);
          from = -1;
        }
      }
    } else if (o.viaduct) w.viaducts.push(sorted([line.beside(...o.viaduct[0]).s, line.beside(...o.viaduct[1]).s]));
    return w;
  }

  protected xz(line: Line, s: number): [number, number] {
    const c = line.at(s);
    return [c.x, c.z];
  }

  /** Bring a way to the height and the slope of another where they share paving, within `zone` of `s`. */
  protected meet(w: Way, host: Way, s: number, zone: number): void {
    const line = w.line;
    line.insert([s - zone, s + zone, s - zone - 8, s + zone + 8]);
    const want = (c: Station) => {
      const y = host.line.heightAt(c.x, c.z);
      const d = 2;
      return { y, roll: (host.line.heightAt(c.x - c.tz * d, c.z + c.tx * d) - host.line.heightAt(c.x + c.tz * d, c.z - c.tx * d)) / (2 * d) };
    };
    const ends = [-1, 1].map((k) => {
      const e = clamp(s + k * zone, 0, line.length);
      const c = line.at(e);
      const v = want(c);
      return { dy: v.y - c.y, run: 20 + Math.abs(v.y - c.y) / 0.025 };
    });
    for (const q of line.p) {
      const d = Math.abs(q.s - s) - zone;
      if (d <= 0.01) {
        const v = want(q);
        q.y = v.y;
        q.roll = v.roll;
      } else {
        const e = ends[q.s < s ? 0 : 1];
        q.y += e.dy * (1 - smooth(d / e.run));
      }
    }
  }

  /**
   * The corner on one side of a leg of `w` that runs from the edge of `host` at `at` in direction `dir` along w.
   * `side` is the side of w's line.
   */
  protected corner(w: Way, host: Way, at: number, dir: 1 | -1, side: 1 | -1, r: number): Corner | null {
    const over = (s: number, off: number) => {
      const [x, , z] = w.pt(s, off);
      const h = host.line.beside(x, z);
      return { d: Math.abs(h.off) + h.past - host.outer(h.off < 0 ? -1 : 1, h.s), s: h.s, side: (h.off < 0 ? -1 : 1) as 1 | -1 };
    };
    const limit = dir > 0 ? w.length : 0;
    const find = (off: (s: number) => number, want: number): number => {
      let s = at;
      const n = 1;
      while ((limit - s) * dir > 0 && over(s, off(s)).d < want) s += dir * n;
      let [a, b] = [s - dir * n, s];
      for (let i = 0; i < 14; i++) {
        const m = (a + b) / 2;
        if (over(m, off(m)).d < want) a = m;
        else b = m;
      }
      return b;
    };
    const sw = find((s) => side * (w.outer(side, s) + r), r);
    if ((limit - sw) * dir < 0) return null;
    const [cx, , cz] = w.pt(sw, side * (w.outer(side, sw) + r));
    const h = over(sw, side * (w.outer(side, sw) + r));
    const tw = w.pt(sw, side * w.outer(side, sw));
    const th = host.pt(h.s, h.side * host.outer(h.side, h.s));
    const a0 = Math.atan2(tw[2] - cz, tw[0] - cx);
    let da = Math.atan2(th[2] - cz, th[0] - cx) - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const n = Math.max(4, Math.min(14, Math.ceil(Math.abs(da) * Math.max(3, Math.sqrt(r) * 1.3))));
    const arc = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n;
      const a = a0 + da * k;
      const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
      const y = lerp(w.line.heightAt(x, z), host.line.heightAt(x, z), smooth(k));
      return { x, z, y, nx: -Math.cos(a), nz: -Math.sin(a) };
    });
    // (the ends are the very points on the two edges)
    Object.assign(arc[0], { x: tw[0], y: tw[1], z: tw[2] });
    Object.assign(arc[n], { x: th[0], y: th[1], z: th[2] });
    const inset = (s: number) => side * (w.outer(side, s) - 1.2);
    const sp = find(inset, -1.2);
    const [px, , pz] = w.pt(sp, inset(sp));
    const c: Corner = { c: [cx, cz], r, arc, p: [px, host.line.heightAt(px, pz), pz], host, way: w, sHost: h.s, sWay: sw };
    this.corners.push(c);
    return c;
  }

  /** Both corners of a leg, and the openings they make in the edges. */
  protected corners2(w: Way, host: Way, at: number, dir: 1 | -1, r: number | [number, number]): [Corner | null, Corner | null] {
    const R = Array.isArray(r) ? r : [r, r];
    const a = this.corner(w, host, at, dir, 1, R[0]);
    const b = this.corner(w, host, at, dir, -1, R[1]);
    for (const [c, k] of [[a, '1'], [b, '-1']] as const) if (c) {
      w.mouths[k].push(sorted([at, c.sWay]));
      w.noEdge[k].push(sorted([at, c.sWay]));
    }
    if (a && b) {
      const [x, , z] = w.pt(at + dir * 3, 0);
      const k = host.line.beside(x, z).off < 0 ? '-1' : '1';
      for (const m of host.line.closed && Math.abs(a.sHost - b.sHost) > host.length / 2 ? ([[0, Math.min(a.sHost, b.sHost)], [Math.max(a.sHost, b.sHost), host.length]] as Range[]) : [sorted([a.sHost, b.sHost])]) {
        host.mouths[k].push(m);
        host.noEdge[k].push(m);
      }
    }
    return [a, b];
  }

  /**
   * A slip road along a ready-made line from one way to another. Where it starts or ends beside a way ('merge') it lies
   * in that way's surface until the two part, an extra lane opens on the way, and the gore between them is painted;
   * where it ends across one ('tee') it meets it on the level with curved corners.
   */
  protected link(line: Line, style: RoadStyle, a: LinkEnd, z: LinkEnd, o: { id?: string } = {}): Way {
    const w = new Way(o.id ?? `slip-${this.ways.length}`, line, style, 'slip');
    const L = line.length;
    // how far each end lies in the other way's surface
    const shared = (e: LinkEnd, end: 0 | 1): number => {
      const at = (d: number) => (end ? L - d : d);
      if (e.kind === 'tee') return Math.min(L * 0.4, (Array.isArray(e.corner) ? Math.max(...e.corner) : (e.corner ?? 12)) + 6);
      if (e.kind === 'run') return 3;
      let d = 0;
      while (d < L * 0.45) {
        const s = at(d);
        const [x, , q] = w.pt(s, -w.outer(-1, s));
        const r = e.way.line.beside(x, q);
        if (r.past > 0 || Math.abs(r.off) - e.way.outer(r.off < 0 ? -1 : 1, r.s) > 0.3) break;
        d += 1;
      }
      return Math.min(L * 0.45, d + 4);
    };
    const [m0, m1] = [shared(a, 0), L - shared(z, 1)];
    line.insert([m0, m1]);
    const lie = (e: LinkEnd, c: Station) => {
      const H = e.way.line;
      const d = 1.5;
      return { y: H.heightAt(c.x, c.z), roll: (H.heightAt(c.x - c.tz * d, c.z + c.tx * d) - H.heightAt(c.x + c.tz * d, c.z - c.tx * d)) / (2 * d) };
    };
    const end = (e: LinkEnd, s: number, out: 1 | -1) => {
      const [p, q] = [line.at(s), line.at(s - out * 2)];
      const [u, v] = [lie(e, p), lie(e, q)];
      return { ...u, g: ((u.y - v.y) / 2) * out };
    };
    const [A, Z] = [end(a, m0, 1), end(z, m1, -1)];
    // (Z's grade is measured going away from the way it meets: turn it round)
    const y = climb(m0, A.y, A.g, m1, Z.y, Z.g);
    const bend = (s: number) => {
      const r = line.radius(s);
      const q = Math.abs(r);
      return q > 700 ? 0 : -Math.sign(r) * (q < 90 ? 0.06 : q < 200 ? 0.045 : 0.03);
    };
    const roll = (s: number) => {
      let t = 0;
      for (let k = -3; k <= 3; k++) t += bend(clamp(s + k * 5, 0, L));
      return (t / 7) * Math.min(1, smooth((s - m0) / 28), smooth((m1 - s) / 28));
    };
    const half = Math.max(w.outer(1, L / 2), w.outer(-1, L / 2)) + 1;
    for (const c of line.p) {
      if (c.s <= m0 + 0.01) Object.assign(c, lie(a, c));
      else if (c.s >= m1 - 0.01) Object.assign(c, lie(z, c));
      else {
        c.roll = A.roll * (1 - smooth((c.s - m0) / 22)) + Z.roll * (1 - smooth((m1 - c.s) / 22)) + roll(c.s);
        c.y = Math.max(y(c.s), this.groundUnder(line, c.s, half) + 0.15 * smooth(Math.min(c.s - m0, m1 - c.s) / 15));
      }
    }
    let steep = 0;
    for (let s = m0; s < m1; s += 4) steep = Math.max(steep, Math.abs(line.grade(s)));
    if (steep > 0.08) this.problems.push(`${w.id}: climbs at ${(steep * 100).toFixed(1)} %`);
    this.addWay(w);
    for (const [e, k] of [[a, 0], [z, 1]] as const) if (e.flare) w.aux.push(k ? { side: -1, s0: Math.max(0, L - 62), s1: L, open: 28, close: 0, w: e.flare } : { side: -1, s0: 0, s1: Math.min(L, 62), open: 0, close: 28, w: e.flare });
    for (const [e, k] of [[a, 0], [z, 1]] as const) if (e.flare) this.later.push((B) => this.dashes(B.of(style.line), w, k ? [L - 34, L - 3] : [3, 34], () => -w.lanesTo(-1), 2, 2, 0.15));
    this.joinEnd(w, a, 0);
    this.joinEnd(w, z, 1);
    return w;
  }

  private joinEnd(w: Way, e: LinkEnd, end: 0 | 1): void {
    const L = w.length;
    const at = end ? L : 0;
    const dir = end ? -1 : 1;
    if (e.kind === 'tee') {
      this.corners2(w, e.way, at, dir, e.corner ?? 12);
      return;
    }
    if (e.kind === 'run') return;
    const host = e.way;
    const [x, , z] = w.pt(at, 0);
    const h = host.line.beside(x, z);
    const side = (h.off < 0 ? -1 : 1) as 1 | -1;
    const key = side > 0 ? '1' : '-1';
    w.hostShoulder[end] = host.style.shoulder;
    w.line.insert([10, 20, 30].map((d) => at + dir * d));
    // does the slip road run the way the host's line does?
    const c = w.line.at(at);
    const H = host.line.at(h.s);
    const along = (c.tx * H.tx + c.tz * H.tz > 0 ? 1 : -1) * dir;
    // where the two part: the edges of their paving, and the lines at the edges of their lanes
    const apart = (off: (s: number) => number, edge: (k: 1 | -1, s: number) => number, gap: number): { s: number; host: number } => {
      for (let d = 0; d < L * 0.5; d += 0.5) {
        const s = at + dir * d;
        const [px, , pz] = w.pt(s, off(s));
        const r = host.line.beside(px, pz);
        if (Math.abs(r.off) - edge(side, r.s) > gap || r.past > 0) return { s, host: r.s };
      }
      return { s: at + dir * L * 0.5, host: h.s };
    };
    const noAux = (k: 1 | -1, s: number) => host.outer(k, s) - host.auxAt(k, s);
    const nose = apart((s) => -w.outer(-1, s), noAux, 0);
    const split = apart((s) => -w.edge(-1, s), () => host.lanesTo(side), 0.25);
    host.mouths[key].push(sorted([h.s, nose.host]));
    w.mouths['-1'].push(sorted([at, nose.s]));
    w.noEdge['-1'].push(sorted([at, split.s]));
    // the extra lane on the host, before a slip road leaves and after one joins
    const wide = w.style.lanes * w.style.lane;
    if (e.lane) {
      const far = clamp(h.s - along * e.lane, 0, host.length);
      const taper = Math.min(e.taper ?? 70, Math.abs(far - h.s) * 0.6);
      const [s0, s1] = sorted([far, h.s]);
      host.aux.push({ side, s0, s1, open: along > 0 ? taper : 0, close: along > 0 ? 0 : taper, w: wide });
      host.noEdge[key].push([s0, s1]);
      const T = [s0, s1] as Range;
      this.later.push((L) => {
        // the line between the through lanes and the extra lane is broken, and the edge line runs round outside
        const X = L.of(host.style.line);
        this.dashes(X, host, T, () => side * host.lanesTo(side), 1.5, 2.5, 0.22);
        this.strip(X, host, T, (s) => side * host.edge(side, s) - 0.1, (s) => side * host.edge(side, s) + 0.1, UP);
      });
    } else if (e.weave) host.noEdge[key].push(sorted([h.s, e.weave]));
    // the gore: bands across it from where the two lines part to the nose
    this.later.push((L) => {
      const X = L.of(host.style.line);
      for (let s = split.s + dir * 5; (nose.s + dir * 9 - s) * dir > 0; s += dir * 3.4) {
        const q = w.pt(s, -w.edge(-1, s) - 0.25, UP);
        const r = host.line.beside(q[0], q[2]);
        const gap = Math.abs(r.off) - host.lanesTo(side) - 0.3;
        if (gap < 0.6 || gap > 9) continue;
        const p = host.pt(r.s, side * (host.lanesTo(side) + 0.3), UP);
        const t = w.line.at(s);
        // the point of each band looks toward the drivers who have to choose, or who are joining
        const k = gap * 0.55 * dir * this.drive;
        const m: V = [(p[0] + q[0]) / 2 + t.tx * k, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + t.tz * k];
        const e = 0.55;
        const on = (v: V): V => [v[0] + t.tx * e, v[1], v[2] + t.tz * e];
        // (the end beyond the nose lies on grass: stop where there is no paving under it)
        const mid = Math.abs(host.line.beside(m[0], m[2]).off) - noAux(side, r.s);
        const wm = w.line.beside(m[0], m[2]);
        if (mid > -0.1 && -wm.off - w.outer(-1, wm.s) > -0.1) continue;
        for (const [u, v] of [[p, m], [m, q]] as const) X.quad(u, on(u), on(v), v);
      }
    });
  }

  // ------------------------------------------------------------------ lines and strips on a surface

  /** A strip of a way's surface between two offsets that may change along it. */
  strip(T: Tris, w: Way, r: Range, a: (s: number) => number, b: (s: number) => number, up = 0): void {
    const st = w.line.slice(Math.max(0, r[0]), Math.min(w.length, r[1]));
    for (let i = 0; i + 1 < st.length; i++) {
      const [p, q] = [st[i], st[i + 1]];
      if (q.s - p.s < 0.01) continue;
      const [sa, sb] = [p.s + 1e-3, q.s - 1e-3];
      const [a0, a1, b0, b1] = [a(sa), a(sb), b(sa), b(sb)];
      if (b0 - a0 < 0.01 && b1 - a1 < 0.01) continue;
      const at = (c: Station, off: number): V => [c.x - c.tz * off, c.y + c.roll * off + up, c.z + c.tx * off];
      T.quad(at(p, b0), at(q, b1), at(q, a1), at(p, a0));
    }
  }

  /** Painted dashes along a way. */
  dashes(T: Tris, w: Way, r: Range, off: (s: number) => number, mark: number, gap: number, width = 0.15): void {
    for (let s = r[0] + gap / 2; s + mark < r[1]; s += mark + gap) {
      const [p, q] = [off(s), off(s + mark)];
      const k = width / 2;
      T.quad(w.pt(s, p + k, UP), w.pt(s + mark, q + k, UP), w.pt(s + mark, q - k, UP), w.pt(s, p - k, UP));
    }
  }

  // ------------------------------------------------------------------ bridges

  /** Work out where each way stands on a bridge, and where the piers go. */
  private bridges(): void {
    for (const u of this.ways) {
      const t = u.style;
      const blocked: { r: Range; wall: number; past: number }[] = [];
      const noPier: Range[] = [];
      // a row of columns stands along the road below, however that runs: the row's slant at each crossing
      const slants: { s: number; k: number }[] = [];
      for (const v of [...this.ways.filter((w) => w !== u && w !== u.ridesOn), ...this.keeps]) {
        const c = u.line.cross(v.line);
        if (!c || u.line.at(c.s).y - v.line.at(c.t).y < 3.2) continue;
        const [a, b] = [u.line.at(c.s), v.line.at(c.t)];
        const right = -a.tz * b.tx + a.tx * b.tz;
        slants.push({ s: c.s, k: clamp((a.tx * b.tx + a.tz * b.tz) / (Math.abs(right) < 0.1 ? 0.1 : right), -1.4, 1.4) });
      }
      const slant = (s: number) => {
        let [best, k] = [60, 0];
        for (const q of slants) if (Math.abs(q.s - s) < best) [best, k] = [Math.abs(q.s - s), q.k];
        return k;
      };
      u.slant = slant;
      const under = [
        ...this.ways.filter((w) => w !== u && w !== u.ridesOn).map((w) => ({ line: w.line, way: w as Way | null, keep: null as Keep | null })),
        ...this.keeps.map((k) => ({ line: k.line, way: null, keep: k })),
      ];
      const [x0, x1, z0, z1] = box(u.line);
      for (const v of under) {
        const [a0, a1, b0, b1] = box(v.line);
        if (a0 > x1 + 50 || a1 < x0 - 50 || b0 > z1 + 50 || b1 < z0 - 50) continue;
        const hit = (s: number, clear: number, lanes: boolean): boolean => {
          let [l, r] = [-u.deck(-1, s), u.deck(1, s)];
          if (lanes && u.style.pier === 'hammerhead' && r - l < 22) [l, r] = [(l + r) / 2 - 1.3, (l + r) / 2 + 1.3];
          const k0 = lanes ? slant(s) : 0;
          const n = Math.ceil((r - l) / 4);
          for (let i = 0; i <= n; i++) {
            const o0 = lerp(l, r, i / n);
            const [x, y, z] = u.pt(clamp(s + o0 * k0, 0, u.length), o0);
            const p = v.line.beside(x, z);
            if (p.past > 0) continue;
            const k = (p.off < 0 ? -1 : 1) as 1 | -1;
            const o = v.way ? v.way.outer(k, p.s) : v.keep!.half;
            if (y - v.line.at(p.s).y < 3.2) continue;
            if (Math.abs(p.off) > o + clear) continue;
            // a pier may stand in a median that is wide enough, or in a river if its author lets it
            if (lanes && v.way && v.way.style.way === 'dual' && v.way.style.median >= 1.6 && Math.abs(p.off) < v.way.style.median / 2 - 0.5) continue;
            if (lanes && v.keep?.piers) continue;
            return true;
          }
          return false;
        };
        for (const [clear, lanes] of [[1.6, false], [0.9, true]] as const) {
          let from = -1;
          for (let s = 0; s <= u.length; s += 0.5) {
            const on = hit(s, clear, lanes);
            if (on && from < 0) from = s;
            if (from >= 0 && (!on || s + 0.5 > u.length)) {
              if (lanes) noPier.push([from, s]);
              else {
                const m = u.line.at((from + s) / 2);
                const low = v.way ? v.line.heightAt(m.x, m.z) : v.keep!.y;
                // (over a road in a cutting the bridge goes on to the top of the slopes)
                const open = v.way && v.way.style.sides === 'bank' ? Math.max(0, this.ground(m.x, m.z) - low - 0.3) : 0;
                blocked.push({ r: [from, s], wall: m.y - low - open, past: open > 0.5 ? open * CUT_RUN + v.way!.style.verge - 0.6 : 0 });
              }
              from = -1;
            }
          }
        }
      }
        if (u.ridesOn) {
        const from = u.ridesOn.line.beside(u.line.p[0].x, u.line.p[0].z).s;
        for (const [a, b] of u.ridesOn.boxes) noPier.push([a - from, b - from]);
      }
      // the spans: what is blocked, carried on to the foot of an earth slope if that is how the bridge ends
      let rs: Range[] = [
        ...blocked.map(({ r, wall, past }): Range => {
          const e = t.abutment === 'spill' && u.use !== 'ring' ? Math.max(0, wall - t.depth - 0.5) * t.slope * 0.9 + 1 : 0.4;
          return [r[0] - e - past, r[1] + e + past];
        }),
        ...u.viaducts,
      ].map(([a, b]): Range => [Math.max(0, a), Math.min(u.length, b)]).sort((a, b) => a[0] - b[0]);
      const merged: Range[] = [];
      for (const r of rs) {
        const last = merged[merged.length - 1];
        if (last && r[0] < last[1] + 16) last[1] = Math.max(last[1], r[1]);
        else merged.push([...r]);
      }
      rs = merged;
      u.spans = rs.map(([s0, s1]) => ({ s0, s1, piers: this.piers(s0, s1, noPier, t), ends: [s0 > 0.5, s1 < u.length - 0.5] }));
      for (const q of u.spans) {
        const all = [q.s0, ...q.piers, q.s1];
        const long = Math.max(...all.slice(1).map((v, i) => v - all[i]));
        if (long > 62) this.problems.push(`${u.id}: a span of ${long.toFixed(0)} m: no room for a pier`);
      }
      // what hangs over each way: is it high enough?
      for (const v of this.ways) if (v !== u && v !== u.ridesOn && v.ridesOn !== u) {
        const c = u.line.cross(v.line);
        if (!c) continue;
        const d = u.line.at(c.s).y - v.line.at(c.t).y;
        if (d > 3.2 && d - t.depth < 4.9) this.problems.push(`${u.id} over ${v.id}: only ${(d - t.depth).toFixed(1)} m clear`);
        else if (d > 0.3 && d <= 3.2) this.problems.push(`${u.id} and ${v.id} cross ${d.toFixed(1)} m apart`);
      }
    }
    // a pier in a median stands in a guard, where the barrier stops
    for (const u of this.ways) for (const q of u.spans) for (const s of q.piers) {
      const [x, y, z] = u.pt(s, 0);
      for (const v of this.ways) if (v !== u && v !== u.ridesOn && v.style.way === 'dual') {
        const p = v.line.beside(x, z);
        if (p.past > 0 || Math.abs(p.off) > v.style.median / 2 + 6 || y - v.line.at(p.s).y < 3) continue;
        // (as long as the row of columns)
        const row = u.style.pier === 'hammerhead' ? 2.5 : (u.deck(1, s) + u.deck(-1, s)) * 0.5 * Math.hypot(1, u.slant(s)) + 1;
        v.noBarrier.push([p.s - row, p.s + row]);
        if (v.style.median < 5) this.later.push((L) => {
          const h = Math.min(0.75, v.style.median / 2 - 0.1);
          tbox(L.of(CONCRETE), v.frame(p.s), -row, row, -0.1, 0.85, -h, h, true, false);
        });
      }
    }
  }

  /** Places for piers: spans near 24 m and like one another, and none where the way below is. */
  private piers(s0: number, s1: number, no: Range[], t: RoadStyle): number[] {
    const ideal = t.deck === 'box' ? 30 : 22;
    const L = s1 - s0;
    if (L < ideal * 1.15) return [];
    const at = [s0];
    for (let s = s0 + 5; s <= s1 - 5; s += 1) if (!inside(s, no)) at.push(s);
    at.push(s1);
    const cost = at.map(() => Infinity);
    const prev = at.map(() => 0);
    cost[0] = 0;
    for (let i = 1; i < at.length; i++) for (let j = 0; j < i; j++) {
      const d = (at[i] - at[j]) / ideal;
      const c = cost[j] + Math.pow(Math.max(d, 0.35), 3) + (d < 0.3 ? 2 : 0) + (i < at.length - 1 ? 0.55 : 0);
      if (c < cost[i]) {
        cost[i] = c;
        prev[i] = j;
      }
    }
    const out: number[] = [];
    for (let i = prev[at.length - 1]; i > 0; i = prev[i]) out.unshift(at[i]);
    return out;
  }

  // ------------------------------------------------------------------ earthworks

  private near: Way[] = [];
  /** The height of other ways' surfaces and banks at a place, and whether it lies on their paving. */
  private formation(x: number, z: number, self: Way | Corner | null): { y: number; on: boolean } {
    let y = NONE;
    let on = false;
    for (const w of this.near) {
      // (a corner's own two roads run into it: their banks end where its own begins)
      if (w === self || w.use === 'track' || (self && 'arc' in self && (w === self.host || w === self.way))) continue;
      const r = w.line.beside(x, z);
      if (r.past > 0.05 || Math.abs(r.off) > 60) continue;
      if (w.onSpan(r.s)) continue;
      const k = (r.off < 0 ? -1 : 1) as 1 | -1;
      const e = w.outer(k, r.s);
      const d = Math.abs(r.off) - e;
      const c = w.line.at(r.s);
      const h = c.y + c.roll * clamp(r.off, -w.outer(-1, r.s), w.outer(1, r.s));
      const v = w.style.sides === 'wall' ? (d < 0.35 ? h : NONE) : h - fall(w.style, d);
      if (v > y) {
        y = v;
        on = d <= 0;
      }
    }
    for (const c of this.corners) {
      if (c === self || c.way === self || c.host === self) continue;
      const d = Math.hypot(x - c.c[0], z - c.c[1]);
      if (d > c.r + 30) continue;
      const u = inFan(c, x, z);
      if (!u) continue;
      const e = c.r - d;
      const h = c.arc[Math.min(c.arc.length - 1, Math.round(u.k * (c.arc.length - 1)))].y;
      const v = h - fall(c.host.style, e);
      if (v > y) {
        y = v;
        on = e <= 0;
      }
    }
    return { y, on };
  }

  /** Follow a bank out from an edge until it meets the ground, another bank or another way. */
  private toe(p: EdgePoint, t: BankStyle, self: Way | Corner | null): Toe {
    const at = (d: number): [number, number] => [p.x + p.nx * d, p.z + p.nz * d];
    const first = this.formation(...at(0.06), self);
    if (first.on && first.y > p.y - 0.04) return { t: 0, y: p.y, cut: false };
    // (under the foot of a higher bank it is carried on down to the land, so that nothing shows where that bank stops)
    const buried = first.y > p.y - 0.04;
    const g0 = this.ground(...at(t.verge + 0.6));
    if (!buried && g0 > p.y + 0.14) {
      // a cutting: up from the verge to the lie of the land
      let y = p.y - 0.05;
      for (let d = t.verge; d < 60; d += 0.5) {
        y = p.y - 0.05 + (d - t.verge) / CUT_RUN;
        const f = this.formation(...at(d), self);
        if (f.y > y) return { t: d, y, cut: true };
        if (this.ground(...at(d)) <= y) return { t: d, y, cut: true };
      }
      return { t: 60, y, cut: true };
    }
    const most = t.most ?? 70;
    let last = 0;
    let gap = p.y - Math.max(this.ground(...at(0)), buried ? NONE : first.y);
    for (let d = 0.5; d < 70; d += 0.5) {
      const y = p.y - fall(t, d);
      const f = this.formation(...at(d), self);
      const g = Math.max(this.ground(...at(d)), buried ? NONE : f.y);
      if (buried && d > 12) return { t: 12, y, cut: false, buried };
      if (d > most) return { t: most, y: p.y - fall(t, most), cut: false, open: true };
      if (!buried && f.on && f.y < y - 0.12) return { t: d - 0.25, y, drop: f.y, cut: false };
      const e = y - g;
      if (e <= 0) {
        const k = gap / (gap - e || 1);
        const m = lerp(last, d, clamp(k, 0, 1));
        return { t: Math.max(0, m), y: p.y - fall(t, Math.max(0, m)), cut: false, buried };
      }
      [last, gap] = [d, e];
    }
    return { t: 70, y: p.y - fall(t, 70), cut: false };
  }

  /** The bank, wall or footway outside an edge of paving. */
  private bank(L: Bags, pts: EdgePoint[], t: BankStyle, self: Way | Corner | null, o: { rail?: boolean } = {}): void {
    // (every face looks out or up, whichever way the points run)
    const right = pts.length < 2 || (pts[1].x - pts[0].x) * pts[0].nz - (pts[1].z - pts[0].z) * pts[0].nx > 0;
    const facing = (T: Tris) => ({ quad: (a: V, b: V, c: V, d: V) => (right ? T.quad(a, b, c, d) : T.quad(d, c, b, a)) });
    const G = facing(L.of(this.grass));
    const C = facing(L.of(WALL));
    const out = (p: EdgePoint, d: number, y: number): V => [p.x + p.nx * d, y, p.z + p.nz * d];
    const walk = t.walk ?? 0;
    const walks = t.walks ?? pts.map(() => walk);
    if (walk) {
      // a footway behind a kerb, its back edge turned down into the ground
      const K = facing(L.of(CONCRETE));
      const F = facing(L.of(FOOTWAY));
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const [wa, wb] = [Math.max(0.2, walks[i]), Math.max(0.2, walks[i + 1])];
        K.quad(out(b, 0, b.y - 0.03), out(a, 0, a.y - 0.03), out(a, 0, a.y + KERB), out(b, 0, b.y + KERB));
        K.quad(out(a, 0.18, a.y + KERB), out(b, 0.18, b.y + KERB), out(b, 0, b.y + KERB), out(a, 0, a.y + KERB));
        F.quad(out(a, wa, a.y + KERB), out(b, wb, b.y + KERB), out(b, 0.18, b.y + KERB), out(a, 0.18, a.y + KERB));
      }
      pts = pts.map((p, i) => ({ ...p, x: p.x + p.nx * walks[i], z: p.z + p.nz * walks[i], y: p.y + KERB * Math.min(1, walks[i] / 0.2) }));
    }
    // (an end is judged a little way in, clear of what carries the bank on from there)
    const judged = pts.map((p, i) => {
      if (i > 0 && i < pts.length - 1) return p;
      const q = pts[i ? i - 1 : 1];
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      const k = Math.min(0.45, 0.4 / (d || 1));
      return { ...p, x: lerp(p.x, q.x, k), z: lerp(p.z, q.z, k) };
    });
    let toes = judged.map((p) => (t.sides === 'wall' ? this.foot(p, self) : this.toe(p, { ...t, verge: walk ? 0.3 : t.verge }, self)));
    // (banks that run together near the middle of a corner meet at one point there, or slivers show between them)
    if (t.most) {
      const most = walks.map((w) => t.most! + walk - w);
      const met = (q: Toe, i: number) => q.open || (q.t > most[i] * 0.55 && !q.cut && q.drop === undefined);
      const low = toes.map((q, i) => (met(q, i) ? pts[i].y - fall({ verge: walk ? 0.3 : t.verge, slope: t.slope }, most[i]) : NaN)).filter((y) => y === y);
      const y = low.reduce((m, v) => m + v, 0) / (low.length || 1);
      toes = toes.map((q, i) => (met(q, i) ? { ...q, t: most[i], y, open: true } : q));
    }
    const asked = { pts, toes };
    if (t.sides !== 'wall' && pts.length > 1) {
      // each end is tucked a little way in under what carries on from it
      const tuck = (i: number, j: number): EdgePoint => {
        const [p, q] = [pts[i], pts[j]];
        const k = 0.4 / (Math.hypot(p.x - q.x, p.z - q.z) || 1);
        return { ...p, x: p.x + (p.x - q.x) * k, z: p.z + (p.z - q.z) * k, y: p.y + (p.y - q.y) * k - 0.02 };
      };
      const n = pts.length - 1;
      const low = (q: Toe): Toe => ({ ...q, y: q.y - 0.02 });
      pts = [tuck(0, 1), ...pts, tuck(n, n - 1)];
      toes = [low(toes[0]), ...toes, low(toes[n])];
    }
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      const [u, v] = [toes[i], toes[i + 1]];
      if (u.t === 0 && v.t === 0) continue;
      if (t.sides === 'wall' && (u.land !== undefined || v.land !== undefined)) {
        // below the land: a wall up to it with a breast wall on top, and turf behind that covers the edge of the hole
        const g = (p: EdgePoint, q: Toe) => Math.max(q.land ?? p.y, p.y);
        const h = (p: EdgePoint, q: Toe) => Math.min(g(p, q) + 0.9 * smooth((g(p, q) - p.y) / 0.8), q.roof ?? Infinity);
        C.quad(out(b, 0, b.y - 0.05), out(a, 0, a.y - 0.05), out(a, 0, h(a, u)), out(b, 0, h(b, v)));
        C.quad(out(a, 0.35, h(a, u)), out(b, 0.35, h(b, v)), out(b, 0, h(b, v)), out(a, 0, h(a, u)));
        C.quad(out(a, 0.35, g(a, u) - 0.4), out(b, 0.35, g(b, v) - 0.4), out(b, 0.35, h(b, v)), out(a, 0.35, h(a, u)));
        const back = (p: EdgePoint) => this.ground(p.x + p.nx * WALL_BACK, p.z + p.nz * WALL_BACK) - 0.12;
        if (u.roof === undefined || v.roof === undefined) G.quad(out(a, WALL_BACK, back(a)), out(b, WALL_BACK, back(b)), out(b, 0.3, g(b, v) + 0.02), out(a, 0.3, g(a, u) + 0.02));
        continue;
      }
      if (t.sides === 'wall') {
        // an upright wall with a breast wall on it, which comes up as the road leaves the ground
        const h = (p: EdgePoint, q: Toe) => p.y + 0.9 * smooth((p.y - q.y - 0.1) / 0.8);
        C.quad(out(a, 0.35, u.y), out(b, 0.35, v.y), out(b, 0.35, h(b, v)), out(a, 0.35, h(a, u)));
        C.quad(out(a, 0.35, h(a, u)), out(b, 0.35, h(b, v)), out(b, 0, h(b, v)), out(a, 0, h(a, u)));
        C.quad(out(b, 0, b.y - 0.05), out(a, 0, a.y - 0.05), out(a, 0, h(a, u)), out(b, 0, h(b, v)));
        continue;
      }
      const verge = walk ? 0.3 : t.verge;
      const [d0, d1] = [Math.min(u.t, verge), Math.min(v.t, verge)];
      const vy = (p: EdgePoint, q: Toe, d: number) => (q.cut ? p.y - 0.05 : p.y - fall({ verge, slope: t.slope }, d));
      const [va, vb] = [out(a, d0, vy(a, u, d0)), out(b, d1, vy(b, v, d1))];
      const [ea, eb] = [out(a, 0, a.y), out(b, 0, b.y)];
      G.quad(va, vb, eb, ea);
      // the slope, carried on a little under what it meets
      const end = (p: EdgePoint, q: Toe): V => {
        if (q.cut) return out(p, q.t, q.y + 0.12);
        if (q.drop !== undefined) return out(p, q.t, q.y);
        const more = q.t > 0 && !q.open ? 0.6 : 0;
        return out(p, q.t + more, q.y - more / t.slope - (q.t <= verge ? 0.25 : 0));
      };
      const [fa, fb] = [end(a, u), end(b, v)];
      G.quad(fa, fb, vb, va);
      if (u.cut || v.cut) {
        // the lip of a cutting: a low swell that dips back into the land
        const lip = (p: EdgePoint, q: Toe): V => (q.cut ? out(p, q.t + 1.6, this.ground(p.x + p.nx * (q.t + 1.6), p.z + p.nz * (q.t + 1.6)) - 0.25) : end(p, q));
        G.quad(lip(a, u), lip(b, v), fb, fa);
      }
      if (u.drop !== undefined || v.drop !== undefined) {
        const low = (p: EdgePoint, q: Toe): V => out(p, q.t, (q.drop ?? q.y) - 0.2);
        C.quad(low(a, u), low(b, v), fb, fa);
      }
    }
    if (o.rail && t.rail !== 'none' && t.sides !== 'wall' && !walk) this.railOn(L, asked.pts, asked.toes, t);
  }

  /** Where an upright wall at an edge meets what is below it. */
  private foot(p: EdgePoint, self: Way | Corner | null): Toe {
    const [x, z] = [p.x + p.nx * 0.4, p.z + p.nz * 0.4];
    const f = this.formation(x, z, self);
    if (f.y > p.y - 0.04) return { t: 0, y: p.y, cut: false };
    const g = Math.max(this.ground(x, z), f.on ? f.y : NONE);
    const land = this.ground(x, z);
    if (land > p.y + 0.02) {
      let roof: number | undefined;
      for (const w of this.near) {
        const r = w.line.beside(x, z);
        if (w !== self && r.past === 0 && w.onSpan(r.s) && Math.abs(r.off) < w.deck(r.off < 0 ? -1 : 1, r.s) + 0.5) roof = w.line.at(r.s).y - w.style.depth - 0.04;
      }
      return { t: 0.35, y: p.y - 0.3, cut: true, land, roof };
    }
    return { t: 0.35, y: Math.min(g, p.y) - 0.3, cut: false };
  }

  /** A guard rail on the verge wherever the bank falls more than two metres. */
  private railOn(L: Bags, pts: EdgePoint[], toes: Toe[], t: BankStyle): void {
    const high = (i: number) => toes[i].t > 0 && !toes[i].cut && !toes[i].buried && pts[i].y - toes[i].y > 2.1;
    for (let i = 0; i < pts.length; ) {
      if (!high(i)) {
        i++;
        continue;
      }
      let j = i;
      while (j + 1 < pts.length && high(j + 1)) j++;
      if (j > i) guard(L, pts.slice(i, j + 1).map((p): EdgePoint => ({ ...p, x: p.x + p.nx * 0.5, z: p.z + p.nz * 0.5, y: p.y - 0.03 })), t.rail, t.posts);
      i = j + 1;
    }
  }

  private edgePoints(w: Way, side: 1 | -1, r: Range): EdgePoint[] {
    return w.line.slice(r[0], r[1]).map((c, i, a) => {
      const s = clamp(c.s, r[0] + 1e-3, r[1] - 1e-3);
      const o = side * w.outer(side, s);
      const l = Math.hypot(c.tx, c.tz) || 1;
      void i;
      void a;
      return { x: c.x - c.tz * o, y: c.y + c.roll * o, z: c.z + c.tx * o, nx: (-c.tz / l) * side, nz: (c.tx / l) * side };
    });
  }

  // ------------------------------------------------------------------ everything worked out, then drawn

  /** Settle the bridges. Nothing can be added after this. */
  settle(): this {
    if (this.done) return this;
    this.done = true;
    this.bridges();
    for (const w of this.ways) {
      const at: number[] = [];
      for (const a of [...w.aux, ...w.pockets]) at.push(a.s0, a.s0 + a.open, a.s1 - a.close, a.s1);
      for (const q of w.spans) at.push(q.s0, q.s1, ...q.piers);
      for (const k of ['1', '-1'] as const) for (const r of [...w.mouths[k], ...w.noEdge[k]]) at.push(...r);
      at.push(...w.narrow.map((n, i) => (i ? w.length - n : n)));
      for (const r of [...w.noMedian, ...w.noLanes]) at.push(...r);
      w.line.insert(at);
    }
    return this;
  }

  draw(b: Builder): void {
    this.settle();
    const L = new Bags();
    for (const c of this.corners) this.drawCorner(L, c);
    for (const w of this.ways) {
      if (w.use === 'track') continue;
      this.surfaces(L, w);
      this.nearWay(box(w.line));
      for (const side of [1, -1] as const) {
        const key = side > 0 ? '1' : '-1';
        const cuts: Range[] = [...w.mouths[key], ...w.noBank, ...w.spans.map((q): Range => [q.s0, q.s1])];
        for (const r of minus([0, w.length], cuts)) this.bank(L, this.edgePoints(w, side, this.fine(w, r)), w.style, w, { rail: true });
      }
      this.dig(w);
      for (const q of w.spans) this.bridge(L, w, q);
    }
    for (const f of this.later) f(L, b);
    for (const d of this.digs) b.dig(d.pts, d.depth, { slope: d.slope, color: this.grass, open: [1, 3] });
    L.flush(b, { jitter: false, shade: false });
    this.lit.flush(b, { jitter: false, shade: false, glow: true });
  }

  /** Draw only what `fn` adds to the finished roads (lamps, signs), as a piece of its own that can have other years than they. */
  drawExtra(b: Builder, fn: () => void): void {
    this.settle();
    const [later, lit] = [this.later, this.lit];
    [this.later, this.lit] = [[], new Bags()];
    fn();
    const L = new Bags();
    for (const f of this.later) f(L, b);
    L.flush(b, { jitter: false, shade: false });
    this.lit.flush(b, { jitter: false, shade: false, glow: true });
    [this.later, this.lit] = [later, lit];
  }

  private fine(w: Way, r: Range): Range {
    // (a bank is followed in steps short enough for the ground to change between them)
    const at: number[] = [];
    const st = w.line.slice(r[0], r[1]);
    for (let i = 0; i + 1 < st.length; i++) {
      const d = st[i + 1].s - st[i].s;
      const n = Math.ceil(d / 12);
      for (let k = 1; k < n; k++) at.push(st[i].s + (d * k) / n);
    }
    w.line.insert(at);
    return r;
  }

  private nearWay([x0, x1, z0, z1]: [number, number, number, number], self?: Way): void {
    this.near = this.ways.filter((v) => {
      if (v === self) return false;
      const [a0, a1, b0, b1] = box(v.line);
      return a0 < x1 + 60 && a1 > x0 - 60 && b0 < z1 + 60 && b1 > z0 - 60;
    });
  }

  private drawCorner(L: Bags, c: Corner): void {
    const T = L.of(c.host.style.surface);
    for (let i = 0; i + 1 < c.arc.length; i++) {
      const [a, b] = [c.arc[i], c.arc[i + 1]];
      upTri(T, c.p, [a.x, a.y, a.z], [b.x, b.y, b.z]);
    }
    this.nearWay([c.c[0] - c.r, c.c[0] + c.r, c.c[1] - c.r, c.c[1] + c.r]);
    const [w0, w1] = [c.way.style.walk ?? 0, c.host.style.walk ?? 0];
    const walks = c.arc.map((_, i, a) => lerp(w0, w1, smooth(i / (a.length - 1))));
    this.bank(L, c.arc, { ...c.host.style, walk: Math.max(w0, w1), walks, most: c.r - Math.max(w0, w1) }, c);
    if (c.host.style.edgeLines) {
      const k = c.host.style.shoulder * 0.9;
      const X = L.of(c.host.style.outerLine ?? c.host.style.line);
      for (let i = 0; i + 1 < c.arc.length; i++) {
        const at = (p: Corner['arc'][number], d: number): V => [p.x - p.nx * d, p.y + UP, p.z - p.nz * d];
        const [a, b] = [c.arc[i], c.arc[i + 1]];
        X.quad(at(a, k), at(b, k), at(b, k + 0.18), at(a, k + 0.18));
      }
    }
  }

  /** The paving of a way, its lines and its median. */
  private surfaces(L: Bags, w: Way): void {
    const t = w.style;
    const all: Range = [0, w.length];
    const T = L.of(t.surface);
    const X = L.of(t.line);
    const line = (r: Range, off: (s: number) => number, width = 0.18, color = t.line) => this.strip(L.of(color), w, r, (s) => off(s) - width / 2, (s) => off(s) + width / 2, UP);
    const dual = t.way === 'dual';
    // paving: shoulders of another colour only where no other way shares them
    for (const side of [1, -1] as const) {
      const key = side > 0 ? '1' : '-1';
      const inner = (s: number) => (dual ? w.medianAt(s)[side > 0 ? 1 : 0] * side : 0);
      const both = (r: Range, color: number, a: (s: number) => number, b: (s: number) => number) =>
        side > 0 ? this.strip(L.of(color), w, r, a, b) : this.strip(L.of(color), w, r, (s) => -b(s), (s) => -a(s));
      const apart = t.hard === undefined ? [] : minus(all, w.mouths[key]);
      for (const r of apart) {
        both(r, t.surface, inner, (s) => w.edge(side, s));
        both(r, t.hard!, (s) => w.edge(side, s), (s) => w.outer(side, s));
      }
      if (!dual && t.hard === undefined) {
        if (side > 0) this.strip(T, w, all, (s) => -w.outer(-1, s), (s) => w.outer(1, s));
      } else for (const r of minus(all, apart)) both(r, t.surface, inner, (s) => w.outer(side, s));
      if (t.edgeLines)
        for (const r of minus(all, [...w.noEdge[key], ...w.noLanes])) {
          if (!t.edgeDash) {
            line(r, (s) => side * w.edge(side, s), 0.18, t.way === 'oneway' && side < 0 ? (t.inner ?? t.line) : (t.outerLine ?? t.line));
            continue;
          }
          const close = w.noEdge[key].map(([a, b]): Range => [Math.max(r[0], a - 150), Math.min(r[1], b + 150)]).filter(([a, b]) => b > a);
          const far = minus(r, close);
          for (const [list, d] of [[far, t.edgeDash.run], [minus(r, far), t.edgeDash.near]] as const) for (const q of list) this.dashes(X, w, q, (s) => side * w.edge(side, s), d[0], d[1], 0.22);
        }
      if (!dual) continue;
      if (t.edgeLines) for (const r of minus(all, [...w.noMedian, ...w.noLanes, ...w.taken.map((q) => q.r)])) line(r, (s) => side * (inner(s) + t.strip * 0.8), 0.18, t.inner ?? t.line);
      for (let i = 1; i < t.lanes; i++) for (const r of minus(all, [...w.noLanes, ...w.taken.filter((q) => q.lanes > i).map((q) => q.r)])) this.dashes(X, w, r, () => side * (t.median / 2 + t.strip + i * t.lane), t.dash[0], t.dash[1]);
    }
    if (!dual) {
      for (let i = 1; i < t.lanes; i++) {
        const off = (i - t.lanes / 2) * t.lane;
        const middle = t.way === 'single' && i * 2 === t.lanes;
        for (const r of minus(all, w.noLanes)) {
          if (middle && t.centre === 'double') for (const k of [-0.16, 0.16]) line(r, () => off + k, 0.13, t.middle ?? t.line);
          else if (!middle || t.centre !== 'none') this.dashes(middle && t.middle !== undefined ? L.of(t.middle) : X, w, r, () => off, t.dash[0], t.dash[1]);
        }
      }
    }
    if (t.joints) {
      // the joints across concrete paving
      const J = L.of(tint(t.surface, -0.1));
      for (let s = 7.5; s < w.length; s += 15) {
        const [l, r] = [-w.outer(-1, s), w.outer(1, s)];
        const [m0, m1] = dual ? w.medianAt(s) : [0, 0];
        for (const [a, c] of [[l, m0], [m1, r]]) J.quad(w.pt(s - 0.07, c, 0.015), w.pt(s + 0.07, c, 0.015), w.pt(s + 0.07, a, 0.015), w.pt(s - 0.07, a, 0.015));
      }
    }
    if (dual) this.median(L, w);
  }

  private median(L: Bags, w: Way): void {
    const t = w.style;
    const onBridge = w.spans.map((q): Range => [q.s0 - 1, q.s1 + 1]);
    const parts = minus([0, w.length], w.noMedian);
    for (const r of minus([0, w.length], parts)) this.strip(L.of(t.surface), w, r, (s) => w.medianAt(s)[0], (s) => w.medianAt(s)[1]);
    const green = t.medianKind === 'grass' || t.medianKind === 'planted' || (t.medianKind === 'steel' && t.median > 1.5);
    for (const r of parts) {
      for (const g of green ? minus(r, onBridge) : []) {
        // turf, a little domed
        const G = L.of(this.grass);
        this.strip(G, w, g, (s) => w.medianAt(s)[0], (s) => (w.medianAt(s)[0] + w.medianAt(s)[1]) / 2);
        this.strip(G, w, g, (s) => (w.medianAt(s)[0] + w.medianAt(s)[1]) / 2, (s) => w.medianAt(s)[1]);
      }
      const hard = green ? minus(r, minus(r, onBridge)) : [r];
      if (t.medianKind === 'kerb') {
        // a raised island behind kerbs, with turf on it
        const [K, G] = [L.of(CONCRETE), L.of(this.grass)];
        const e = (k: 0 | 1, d: number) => (s: number) => w.medianAt(s)[k] + (k ? -d : d);
        this.strip(K, w, r, e(0, 0), e(0, 0.25), KERB);
        this.strip(K, w, r, e(1, 0.25), e(1, 0), KERB);
        this.strip(G, w, r, e(0, 0.25), e(1, 0.25), KERB);
        for (const k of [0, 1] as const) this.upright(K, w, r, e(k, 0), -0.05, KERB, k ? 1 : -1);
        for (const [s, d] of [[r[0], -1], [r[1], 1]] as const) if (s > 0.5 && s < w.length - 0.5) {
          const [a, c] = w.medianAt(clamp(s, r[0] + 1e-3, r[1] - 1e-3));
          const q = [w.pt(s, a, -0.05), w.pt(s, c, -0.05), w.pt(s, c, KERB), w.pt(s, a, KERB)];
          if (d > 0) K.quad(q[3], q[2], q[1], q[0]);
          else K.quad(q[0], q[1], q[2], q[3]);
        }
      } else for (const g of hard) this.strip(L.of(t.medianKind === 'paint' ? t.surface : CONCRETE), w, g, (s) => w.medianAt(s)[0], (s) => w.medianAt(s)[1]);
      if (green && t.median > 3) for (const g of hard) for (const k of [0, 1] as const) {
        guard(L, w.line.slice(Math.max(0, g[0] - 6), Math.min(w.length, g[1] + 6)).map((c) => {
          const o = w.medianAt(c.s)[k] + (k ? -0.5 : 0.5);
          const m = k ? -1 : 1;
          return { x: c.x - c.tz * o, y: c.y + c.roll * o, z: c.z + c.tx * o, nx: -c.tz * m, nz: c.tx * m };
        }), 'steel', t.posts);
      }
      for (const g of minus(r, w.noBarrier)) {
        const mid = (s: number) => (w.medianAt(s)[0] + w.medianAt(s)[1]) / 2;
        const ends = w.line.slice(g[0], g[1]);
        if (t.medianKind === 'steel' || (t.medianKind === 'grass' && t.median < 5)) {
          const S = L.of(P.steel);
          this.strip(S, w, g, (s) => mid(s) - 0.2, (s) => mid(s) + 0.2, 0.8);
          for (const k of [-1, 1] as const) this.upright(S, w, g, (s) => mid(s) + k * 0.2, 0.46, 0.8, k);
          this.posts(L, w, g, mid, 8);
        } else if (t.medianKind === 'concrete') {
          const C = L.of(CONCRETE);
          for (const k of [-1, 1] as const) {
            this.upright(C, w, g, (s) => mid(s) + k * 0.3, 0, 0.25, k, k * -0.12);
            this.upright(C, w, g, (s) => mid(s) + k * 0.18, 0.25, 0.85, k, k * -0.07);
          }
          this.strip(C, w, g, (s) => mid(s) - 0.11, (s) => mid(s) + 0.11, 0.85);
          // (its blunt end)
          for (const e of [ends[0].s, ends[ends.length - 1].s]) if (e > 0.5 && e < w.length - 0.5) {
            const m = mid(e);
            const E = [w.pt(e, m - 0.3, 0), w.pt(e, m + 0.3, 0), w.pt(e, m + 0.11, 0.85), w.pt(e, m - 0.11, 0.85)];
            if (e === ends[0].s) C.quad(E[0], E[1], E[2], E[3]);
            else C.quad(E[3], E[2], E[1], E[0]);
          }
        }
      }
      if (t.medianKind === 'planted') {
        let n = 0;
        for (const g of minus(r, [...onBridge, ...w.noBarrier])) for (let s = g[0] + 5; s < g[1] - 4; s += t.planting ?? 9) {
          n++;
          const h = hash(s * 1.7 + n);
          const [x, y, z] = w.pt(s + h * 3, (h - 0.5) * (t.median - 2.4) * 0.6);
          const size = 0.55 + 0.45 * hash(s * 3.1);
          const B = L.of(n % 3 ? SHRUB : SHRUB2);
          turn(B, [[0.5 * size, 0], [0.95 * size, 0.5 * size], [0.6 * size, 1.05 * size], [0, 1.3 * size]], 6, x, z, y - 0.05);
        }
      }
    }
  }

  /** An upright face along a way at an offset, looking to `face`; `lean` moves its top edge sideways. */
  upright(T: Tris, w: Way, r: Range, off: (s: number) => number, y0: number, y1: number, face: 1 | -1, lean = 0): void {
    const st = w.line.slice(Math.max(0, r[0]), Math.min(w.length, r[1]));
    for (let i = 0; i + 1 < st.length; i++) {
      const [p, q] = [st[i], st[i + 1]];
      if (q.s - p.s < 0.01) continue;
      const [a, b] = [off(p.s + 1e-3), off(q.s - 1e-3)];
      const at = (c: Station, o: number, y: number): V => [c.x - c.tz * o, c.y + c.roll * o + y, c.z + c.tx * o];
      const f = [at(p, a, y0), at(q, b, y0), at(q, b + lean, y1), at(p, a + lean, y1)];
      if (face > 0) T.quad(f[0], f[1], f[2], f[3]);
      else T.quad(f[3], f[2], f[1], f[0]);
    }
  }
  private posts(L: Bags, w: Way, r: Range, off: (s: number) => number, every: number): void {
    const T = L.of(tint(P.steel, -0.12));
    for (let s = r[0] + 1; s < r[1]; s += every) tbox(T, w.frame(s, off(s)), -0.06, 0.06, -0.1, 0.78, -0.05, 0.05, true, false);
  }

  /** Dig the ground away where a way lies lower than the land. */
  private dig(w: Way): void {
    const wall = w.style.sides === 'wall';
    const at = (s: number, side: 1 | -1) => {
      const [p] = this.edgePoints(w, side, [s, s + 0.1]);
      const walk = w.style.walk ?? 0;
      if (walk) {
        p.x += p.nx * walk;
        p.z += p.nz * walk;
        p.y += KERB;
      }
      const verge = walk ? 0.3 : w.style.verge;
      const t = wall ? { t: 2.2, cut: true } : this.toe(p, { ...w.style, verge }, w);
      const d = wall ? WALL_BACK - 2.8 : t.cut ? t.t + 0.3 : 1;
      return { at: [p.x + p.nx * d, p.z + p.nz * d] as [number, number], run: wall ? 1.5 : t.cut ? Math.max(1, t.t - verge) : 1 };
    };
    const depth = (s: number) => {
      let d = NONE;
      for (const k of [-1, -0.5, 0, 0.5, 1]) {
        const off = k * w.deck(k < 0 ? -1 : 1, s);
        const [x, y, z] = w.pt(s, off);
        d = Math.max(d, this.ground(x, z) - y);
      }
      return d;
    };
    const step = 8;
    for (let s = 0; s < w.length - 0.5; s += step) {
      const e = Math.min(w.length, s + step);
      const d = Math.max(depth(s), depth((s + e) / 2), depth(e - 0.1));
      if (d < -0.06 || w.onSpan((s + e) / 2)) continue;
      const e1 = Math.min(e, w.length - 0.1);
      const q = [at(s, -1), at(e1, -1), at(e1, 1), at(s, 1)];
      // (the hollow falls a little below the sides of the cutting, and at the same slope)
      this.digs.push({ pts: q.map((v) => v.at), depth: d + Math.min(0.45, 0.2 + d * 0.3), slope: Math.min(...q.map((v) => v.run)) });
    }
  }

  /** One bridge: deck, breast walls, girders, piers and its two ends. */
  private bridge(L: Bags, w: Way, q: Span): void {
    const t = w.style;
    const C = L.of(CONCRETE);
    const D = L.of(SHADE);
    const r: Range = [q.ends[0] ? q.s0 - 0.5 : q.s0, q.ends[1] ? q.s1 + 0.5 : q.s1];
    const [eL, eR] = [(s: number) => -w.deck(-1, s), (s: number) => w.deck(1, s)];
    const walk = t.walk ?? 0;
    const SLAB_T = 0.38;
    for (const side of [1, -1] as const) {
      const e = (s: number) => side * w.deck(side, s);
      const key = side > 0 ? '1' : '-1';
      if (walk) {
        // the footway carried over
        const at = (d: number) => (s: number) => side * (w.outer(side, s) + d);
        this.upright(C, w, r, at(0), -0.03, KERB, -side as 1 | -1);
        this.top(C, w, r, at(0), at(0.18), KERB, side);
        this.top(L.of(FOOTWAY), w, r, at(0.18), at(walk), KERB, side);
      }
      // (no breast wall where another way opens off the bridge)
      for (const g of minus([r[0] - (q.ends[0] ? 3 : 0), r[1] + (q.ends[1] ? 3 : 0)], w.mouths[key])) {
        const out = (s: number) => e(s) + side * 0.4;
        if (t.parapet === 'steel') {
          this.upright(C, w, g, e, -0.02, 0.3, -side as 1 | -1);
          this.top(C, w, g, e, out, 0.3, side);
          this.upright(C, w, g, out, -SLAB_T, 0.3, side);
          const S = L.of(P.aluminium);
          for (const y of [0.62, 1.0]) {
            this.upright(S, w, g, (s) => e(s) + side * 0.16, y - 0.07, y + 0.07, -side as 1 | -1);
            this.upright(S, w, g, (s) => e(s) + side * 0.26, y - 0.07, y + 0.07, side);
            this.top(S, w, g, (s) => e(s) + side * 0.16, (s) => e(s) + side * 0.26, y + 0.07, side);
          }
          for (let s = g[0] + 0.5; s < g[1]; s += 3) tbox(S, w.frame(s, e(s) + side * 0.24), -0.06, 0.06, 0.28, 1.05, -0.06, 0.06, true, false);
        } else {
          const M = t.parapet === 'stone' ? L.of(STONE) : C;
          this.upright(M, w, g, e, -0.02, 0.95, -side as 1 | -1);
          this.top(M, w, g, e, out, 0.95, side);
          this.upright(M, w, g, out, -SLAB_T, 0.95, side);
        }
        for (const [s, k] of [[g[0], -1], [g[1], 1]] as const) {
          const h = t.parapet === 'steel' ? 0.3 : 0.95;
          const p = w.frame(s);
          const [a, b] = side > 0 ? [e(clamp(s, 0.01, w.length - 0.01)), out(s)] : [out(s), e(clamp(s, 0.01, w.length - 0.01))];
          const f = [p(0, -SLAB_T, a), p(0, -SLAB_T, b), p(0, h, b), p(0, h, a)];
          const E = t.parapet === 'stone' ? L.of(STONE) : C;
          if (k < 0) E.quad(f[0], f[1], f[2], f[3]);
          else E.quad(f[3], f[2], f[1], f[0]);
        }
      }
    }
    // the underside of the slab, and what carries it
    const under = (a: (s: number) => number, b: (s: number) => number, y: number) => this.strip2(D, w, r, a, b, y);
    under((s) => eL(s) - 0.4, (s) => eR(s) + 0.4, -SLAB_T);
    const width = (s: number) => eR(s) - eL(s);
    const mid = (q.s0 + q.s1) / 2;
    if (t.deck === 'girder') {
      const n = Math.max(2, Math.round(width(mid) / 2.9));
      const G = L.of(t.girder);
      for (let i = 0; i < n; i++) {
        const o = (s: number) => lerp(eL(s) + 0.5, eR(s) - 0.5, i / (n - 1));
        this.upright(G, w, r, (s) => o(s) - 0.24, -t.depth, -SLAB_T, -1);
        this.upright(G, w, r, (s) => o(s) + 0.24, -t.depth, -SLAB_T, 1);
        this.strip2(G, w, r, (s) => o(s) - 0.24, (s) => o(s) + 0.24, -t.depth);
      }
    } else if (t.deck === 'box') {
      // a trough under wings; two of them under a wide deck
      const n = width(mid) > 19 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const c = (s: number) => lerp(eL(s), eR(s), (i + 0.5) / n);
        const hw = (s: number) => (width(s) / n) * (n > 1 ? 0.3 : 0.27);
        const wing = (s: number) => (width(s) / n) * (n > 1 ? 0.42 : 0.4);
        this.upright(C, w, r, (s) => c(s) - hw(s), -t.depth, -SLAB_T, -1, -(wing(mid) - hw(mid)));
        this.upright(C, w, r, (s) => c(s) + hw(s), -t.depth, -SLAB_T, 1, wing(mid) - hw(mid));
        this.strip2(D, w, r, (s) => c(s) - hw(s), (s) => c(s) + hw(s), -t.depth);
      }
    } else {
      const M = t.parapet === 'stone' ? L.of(STONE) : C;
      this.upright(M, w, r, (s) => eL(s) + 0.1, -t.depth, -SLAB_T, -1);
      this.upright(M, w, r, (s) => eR(s) - 0.1, -t.depth, -SLAB_T, 1);
      this.strip2(D, w, r, (s) => eL(s) + 0.1, (s) => eR(s) - 0.1, -t.depth);
    }
    for (const s of q.piers) this.pier(L, w, s);
    for (const end of [0, 1] as const) if (q.ends[end]) this.abutment(L, w, end ? q.s1 : q.s0, end ? -1 : 1);
  }

  private top(T: Tris, w: Way, r: Range, a: (s: number) => number, b: (s: number) => number, y: number, side: 1 | -1): void {
    if (side > 0) this.strip(T, w, r, a, b, y);
    else this.strip(T, w, r, b, a, y);
  }
  /** A strip seen from below. */
  private strip2(T: Tris, w: Way, r: Range, a: (s: number) => number, b: (s: number) => number, y: number): void {
    const st = w.line.slice(Math.max(0, r[0]), Math.min(w.length, r[1]));
    for (let i = 0; i + 1 < st.length; i++) {
      const [p, q] = [st[i], st[i + 1]];
      if (q.s - p.s < 0.01) continue;
      const at = (c: Station, off: number): V => [c.x - c.tz * off, c.y + c.roll * off + y, c.z + c.tx * off];
      const [sa, sb] = [p.s + 1e-3, q.s - 1e-3];
      T.quad(at(p, a(sa)), at(q, a(sb)), at(q, b(sb)), at(p, b(sa)));
    }
  }

  private pier(L: Bags, w: Way, s: number): void {
    const t = w.style;
    const c = w.line.at(s);
    const k0 = t.pier === 'hammerhead' && w.deck(1, s) + w.deck(-1, s) < 22 ? 0 : w.slant(s);
    const f: Frame = (x, y, o) => {
      const p = w.pt(s + o * k0, o);
      return [p[0] + c.tx * x, c.y + y, p[2] + c.tz * x];
    };
    const C = L.of(tint(CONCRETE, -0.03));
    const [l, r] = [-w.deck(-1, s), w.deck(1, s)];
    const mid = (l + r) / 2;
    const wide = r - l;
    const under = (o: number) => w.pt(s + o * k0, o)[1] - c.y - t.depth;
    const foot = (o: number) => {
      const [x, , z] = f(0, 0, o);
      let y = this.ground(x, z);
      const g = this.ways.filter((v) => v !== w);
      for (const v of g) {
        const p = v.line.beside(x, z);
        if (p.past <= 0 && Math.abs(p.off) < v.outer(p.off < 0 ? -1 : 1, p.s) + 1 && v.line.at(p.s).y < c.y - 3) y = Math.min(Math.max(y, NONE), v.line.at(p.s).y);
      }
      return Math.min(y, this.ground(x, z)) - c.y - 0.6;
    };
    if (t.pier === 'hammerhead' && wide < 22) {
      // one column that widens into the head the deck lies on
      const [hw, d] = [Math.min(wide * 0.3, 3.6), 0.85];
      const col = Math.min(1.1, 0.55 + wide * 0.035);
      const y1 = under(mid);
      const y0 = foot(mid);
      const neck = y1 - Math.min(1.9, (y1 - y0) * 0.4);
      for (const k of [1, -1] as const) {
        const face: V[] = [f(k * d, y0, mid - col), f(k * d, y0, mid + col), f(k * d, neck, mid + col), f(k * d, y1 - 0.55, mid + hw), f(k * d, y1, mid + hw), f(k * d, y1, mid - hw), f(k * d, y1 - 0.55, mid - hw), f(k * d, neck, mid - col)];
        for (const [a, b, e, g] of [[0, 1, 2, 7], [7, 2, 3, 6], [6, 3, 4, 5]]) {
          if (k > 0) C.quad(face[g], face[e], face[b], face[a]);
          else C.quad(face[a], face[b], face[e], face[g]);
        }
      }
      for (const k of [1, -1]) {
        const e: [number, number][] = [[mid + k * col, y0], [mid + k * col, neck], [mid + k * hw, y1 - 0.55], [mid + k * hw, y1]];
        for (let i = 0; i < 3; i++) {
          const q = [f(-d, e[i][1], e[i][0]), f(d, e[i][1], e[i][0]), f(d, e[i + 1][1], e[i + 1][0]), f(-d, e[i + 1][1], e[i + 1][0])];
          if (k > 0) C.quad(q[0], q[1], q[2], q[3]);
          else C.quad(q[3], q[2], q[1], q[0]);
        }
      }
      return;
    }
    if (t.pier === 'wall') {
      const a = l + 0.4;
      const b = r - 0.4;
      const y0 = Math.min(foot(a), foot(mid), foot(b));
      tbox(t.parapet === 'stone' ? L.of(STONE) : C, f, -0.45, 0.45, y0, Math.max(under(a), under(b)) + 0.15, a, b, true, false);
      return;
    }
    // columns under a cross-head
    const n = clamp(Math.round(wide / 6.5), 2, 7);
    const head = 0.95;
    const y = (o: number) => under(o);
    const [a, b] = [l + 0.5, r - 0.5];
    const g = (x: number, o: number, up: number) => f(x, y(o) + up, o);
    C.quad(g(0.55, a, 0.05), g(0.55, b, 0.05), g(0.55, b, -head), g(0.55, a, -head));
    C.quad(g(-0.55, a, -head), g(-0.55, b, -head), g(-0.55, b, 0.05), g(-0.55, a, 0.05));
    C.quad(g(-0.55, a, -head), g(0.55, a, -head), g(0.55, b, -head), g(-0.55, b, -head));
    C.quad(g(-0.55, b, -head), g(0.55, b, -head), g(0.55, b, 0.05), g(-0.55, b, 0.05));
    C.quad(g(-0.55, a, 0.05), g(0.55, a, 0.05), g(0.55, a, -head), g(-0.55, a, -head));
    for (let i = 0; i < n; i++) {
      const o = lerp(a + 1.3, b - 1.3, n > 1 ? i / (n - 1) : 0.5);
      const [x, , z] = f(0, 0, o);
      turn(C, [[0.48, foot(o)], [0.48, y(o) - head + 0.05]], 8, x, z, c.y);
    }
  }

  /** The end of a bridge: a wall across under the deck, and wings that hold the ends of the banks; or an earth slope. `into` points along the span. */
  private abutment(L: Bags, w: Way, s: number, into: 1 | -1): void {
    const t = w.style;
    const C = L.of(t.parapet === 'stone' ? STONE : WALL);
    const c = w.line.at(s);
    const f = w.frame(s, 0, 1);
    this.nearWay(box(w.line));
    const walk = t.walk ?? 0;
    const [l, r] = [-w.deck(-1, s + into * 0.01) - 0.4, w.deck(1, s + into * 0.01) + 0.4];
    const low = (o: number, x = 0) => {
      const [px, , pz] = f(x, 0, o);
      return Math.min(this.ground(px, pz), c.y) - c.y - 0.5;
    };
    const under = (o: number) => c.roll * o - 0.36;
    const spill = t.abutment === 'spill' && w.use !== 'ring';
    const tall = spill ? t.depth + 0.9 : Infinity;
    const n = Math.max(1, Math.round((r - l) / 8));
    for (let i = 0; i < n; i++) {
      const [a, b] = [lerp(l, r, i / n), lerp(l, r, (i + 1) / n)];
      const q = [f(0, Math.max(low(a), under(a) - tall), a), f(0, Math.max(low(b), under(b) - tall), b), f(0, under(b), b), f(0, under(a), a)];
      if (into > 0) C.quad(q[3], q[2], q[1], q[0]);
      else C.quad(q[0], q[1], q[2], q[3]);
    }
    const dir = Math.hypot(c.tx, c.tz) || 1;
    const fwd: [number, number] = [(c.tx / dir) * into, (c.tz / dir) * into];
    for (const side of [1, -1] as const) {
      const key = side > 0 ? '1' : '-1';
      if (w.mouths[key].some(([a, b]) => s > a + 0.1 && s < b - 0.1)) continue;
      if (t.sides === 'wall') continue;
      const [e] = this.edgePoints(w, side, into > 0 ? [s - 0.1, s] : [s, s + 0.1]);
      if (walk) {
        e.x += e.nx * walk;
        e.z += e.nz * walk;
        e.y += KERB;
      }
      const k = this.toe(e, t, w);
      if (k.t === 0) continue;
      const top = (d: number): V => [e.x + e.nx * d, e.y - fall(t, d), e.z + e.nz * d];
      if (!spill) {
        // the wing wall follows the bank's slope down, a hand's breadth over it, half a metre thick
        const back: V = [-fwd[0] * 0.5, 0, -fwd[1] * 0.5];
        const end = k.t + 0.5;
        const P3 = [0.1, Math.min(t.verge, end), end].map((d) => {
          const [x, y, z] = top(d);
          return { x, z, y: y + 0.28, y0: Math.min(this.ground(x, z), y) - 0.5 };
        });
        const flip = side * into > 0;
        const put = (a: V, b: V, g: V, h: V) => (flip ? C.quad(h, g, b, a) : C.quad(a, b, g, h));
        for (let i = 0; i < 2; i++) {
          const [a, b] = [P3[i], P3[i + 1]];
          put([a.x, a.y0, a.z], [b.x, b.y0, b.z], [b.x, b.y, b.z], [a.x, a.y, a.z]);
          put([a.x, a.y, a.z], [b.x, b.y, b.z], [b.x + back[0], b.y, b.z + back[2]], [a.x + back[0], a.y, a.z + back[2]]);
          put([a.x + back[0], a.y, a.z + back[2]], [b.x + back[0], b.y, b.z + back[2]], [b.x + back[0], b.y - 0.6, b.z + back[2]], [a.x + back[0], a.y - 0.6, a.z + back[2]]);
        }
        const z = P3[2];
        put([z.x, z.y0, z.z], [z.x + back[0], z.y0, z.z + back[2]], [z.x + back[0], z.y, z.z + back[2]], [z.x, z.y, z.z]);
        continue;
      }
      // the bank turns round the end of the bridge: a quarter of a cone
      const G = L.of(this.grass);
      const fan = [0, 0.25, 0.5, 0.75, 1].map((u) => {
        const a = (u * Math.PI) / 2;
        const [nx, nz] = [e.nx * Math.cos(a) + fwd[0] * Math.sin(a), e.nz * Math.cos(a) + fwd[1] * Math.sin(a)];
        const p: EdgePoint = { ...e, nx, nz };
        const v = lerp(t.verge, 0, u);
        const m = this.toe(p, { ...t, verge: v }, w);
        const at = (d: number): V => [e.x + nx * d, e.y - fall({ verge: v, slope: t.slope }, d), e.z + nz * d];
        return { verge: at(Math.min(v, m.t)), toe: at(m.t + 0.6) };
      });
      for (let i = 0; i < 4; i++) {
        upTri(G, [e.x, e.y, e.z], fan[i].verge, fan[i + 1].verge);
        upTri(G, fan[i].verge, fan[i].toe, fan[i + 1].toe);
        upTri(G, fan[i].verge, fan[i + 1].toe, fan[i + 1].verge);
      }
    }
    if (spill) {
      // the slope under the end span, paved with slabs
      const S = L.of(tint(CONCRETE, -0.03));
      const row = Array.from({ length: n + 1 }, (_, i) => {
        const o = lerp(l, r, i / n);
        const [x, , z] = f(0, 0, o);
        const p: EdgePoint = { x, z, y: c.y + under(o) - 1.0, nx: fwd[0], nz: fwd[1] };
        const m = this.toe(p, { ...t, verge: 0 }, w);
        const y = (d: number) => p.y - fall({ verge: 0, slope: t.slope }, d);
        return { a: [x, p.y, z] as V, b: [x + fwd[0] * (m.t + 0.6), y(m.t + 0.6), z + fwd[1] * (m.t + 0.6)] as V };
      });
      for (let i = 0; i < n; i++) {
        upTri(S, row[i].a, row[i].b, row[i + 1].b);
        upTri(S, row[i].a, row[i + 1].b, row[i + 1].a);
      }
    }
  }
}

export interface LinkEnd {
  way: Way;
  /** merge = it leaves or joins beside the way; tee = it ends across it; run = it goes on from the end of half of it. */
  kind: 'merge' | 'tee' | 'run';
  /** Width of a turning lane that opens before a 'tee', on the left of the slip road. */
  flare?: number;
  /** Radius of the corners of a 'tee': to the right and to the left of the slip road's line, if they differ. */
  corner?: number | [number, number];
  /** Length of the extra lane on the way it leaves or joins, with its taper. */
  lane?: number;
  taper?: number;
  /** Where another slip road shares the extra lane: how far along the way that lane goes (it is laid by the caller). */
  weave?: number;
}

/** Run of the side of a cutting for each metre it rises. */
const CUT_RUN = 1.4;
/** How far the turf behind the wall of a cutting reaches. */
const WALL_BACK = 5.6;
const KERB = 0.11;
const FOOTWAY = 0xbfbcb3;
const STONE = mix(P.stoneSlate, P.concrete, 0.4);
const SHRUB = mix(P.hedge, P.leafDark, 0.4);
const SHRUB2 = mix(P.hedge, P.leaf, 0.4);
const hash = (v: number) => {
  const h = Math.sin(v * 12.9898) * 43758.5453;
  return h - Math.floor(h);
};

/** How far a bank has fallen `d` metres out from the edge of the paving: gently over the verge, then at its slope. */
const fall = (t: { verge: number; slope: number }, d: number) => (d <= 0 ? 0 : d <= t.verge ? d * 0.04 : t.verge * 0.04 + (d - t.verge) / t.slope);

export const box = (l: Line): [number, number, number, number] => {
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of l.p) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x);
    z0 = Math.min(z0, p.z);
    z1 = Math.max(z1, p.z);
  }
  return [x0, x1, z0, z1];
};

/** Whether a place lies in the wedge a corner covers, and how far round its arc. */
const inFan = (c: Corner, x: number, z: number): { k: number } | null => {
  const a = (px: number, pz: number) => Math.atan2(pz - c.c[1], px - c.c[0]);
  const a0 = a(c.arc[0].x, c.arc[0].z);
  const wrap = (v: number) => Math.atan2(Math.sin(v), Math.cos(v));
  const da = wrap(a(c.arc[c.arc.length - 1].x, c.arc[c.arc.length - 1].z) - a0);
  const k = wrap(a(x, z) - a0) / (da || 1);
  if (k < 0 || k > 1) return null;
  // (beyond the point the corner is drawn from there is only the two ways)
  const far = Math.hypot(c.p[0] - c.c[0], c.p[2] - c.c[1]);
  return Math.hypot(x - c.c[0], z - c.c[1]) < far ? { k } : null;
};

/** A triangle that faces up, whichever way its corners are given. */
export const upTri = (T: Tris, a: V, b: V, c: V) => {
  const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(n) < 1e-6) return;
  if (n > 0) T.tri(a, b, c);
  else T.tri(a, c, b);
};

/** A guard rail through points that know the way out from the road. */
export function guard(L: Bags, pts: { x: number; y: number; z: number; nx: number; nz: number }[], kind: RoadStyle['rail'], posts = 6): void {
  const T = L.of(kind === 'timber' ? P.oak : kind === 'concrete' ? CONCRETE : P.steel);
  const [y0, y1, t] = kind === 'concrete' ? [-0.1, 0.8, 0.14] : kind === 'timber' ? [0.45, 0.72, 0.09] : [0.45, 0.76, 0.05];
  let run = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const at = (p: typeof a, d: number, y: number): V => [p.x + p.nx * d, p.y + y, p.z + p.nz * d];
    // does the line run with the outside on its right?
    const right = -(b.z - a.z) * a.nx + (b.x - a.x) * a.nz > 0;
    const q = (A: V, B: V, C: V, D: V) => (right ? T.quad(A, B, C, D) : T.quad(D, C, B, A));
    q(at(a, t, y0), at(b, t, y0), at(b, t, y1), at(a, t, y1));
    q(at(b, -t, y0), at(a, -t, y0), at(a, -t, y1), at(b, -t, y1));
    q(at(a, t, y1), at(b, t, y1), at(b, -t, y1), at(a, -t, y1));
    if (kind === 'concrete') continue;
    const l = Math.hypot(b.x - a.x, b.z - a.z);
    for (; run < l; run += posts) {
      const k = run / l;
      const p = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), nx: a.nx, nz: a.nz };
      const [ux, uz] = [(b.x - a.x) / l, (b.z - a.z) / l];
      tbox(T, (x, y, z) => [p.x + ux * x + p.nx * z, p.y + y, p.z + uz * x + p.nz * z], -0.06, 0.06, -0.3, y1 - 0.02, t, t + 0.12, false, false);
    }
    run -= l;
  }
}

export { lineOf, topMatrix };
