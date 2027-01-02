import type { Builder } from './builder';
import { P, mix, tint } from './palette';
import { board, delineator, gantry, lampColumn, mastArm, phone, railMast, signalPost, vergeSign, SIGNS, type SignLook } from './road-furniture';
import { Line, align, clamp, lerp, lineOf, profile, ringLine, smooth, travel, type Ground, type Hold, type Move, type Range, type RoadPoint } from './road-line';
import { RoadNet, UP, Way, box, guard, upTri, type Corner, type Keep, type LinkEnd, type RoadOpts } from './road-net';
import { CONCRETE, PAINT, ROADS, SHADE, TAR, type RoadStyle, type RoadStyleName } from './road-styles';
import { LAMP, TAIL, VEHICLE_LENGTH, vehicle, type TrafficAge, type VehicleKind } from './road-vehicles';
import { mulberry32 } from './rng';
import type { SiteProp } from './types';
import { Bags, tbox, turn, type Frame, type V } from './tris';

export { ROADS, TAR, type RoadStyle, type RoadStyleName } from './road-styles';
export { SIGNS, type SignLook } from './road-furniture';
export { Way, type Keep, type RoadOpts } from './road-net';
export type { RoadPoint, Ground } from './road-line';
export type { TrafficAge, VehicleKind } from './road-vehicles';

/*
 * Roads, junctions and bridges.
 *
 * An author gives centre lines and gets engineered roads: smooth curves, climbs to clear whatever lies below, banks
 * that meet the ground, bridges on piers that stand clear of the lanes, slip roads with tapers and gores, signs, lamps
 * and traffic. See "Roads, junctions and bridges" in docs/BUILDING_GUIDE.md.
 *
 *   const junction = roadworks({ side: 'left', age: 'modern' }, (w) => {
 *     const a = w.road([[-700, -260], [0, -240], [700, -300]], { style: 'motorway' });
 *     const b = w.road([[20, -420], [0, -60]], { style: 'street4', over: [a], join: 'both' });
 *     w.diamond(a, b);
 *   });
 *   props: [junction.prop('motorway', 1972), junction.trafficProp('motorway-cars', 1972)]
 *
 * Every slip road is laid out as for traffic that keeps right. Where it keeps left the same junction is driven the
 * other way round, which is exactly its mirror image: nothing else changes but signs, arrows, stop lines and cars.
 */

export interface RoadworksOpts {
  /** The side of the road traffic keeps to. */
  side: 'left' | 'right';
  /** Colour of verges and banks (default grass). Take it from the land round about. */
  grass?: number;
  /** The age of the traffic and of signals and lamps. Default modern. */
  age?: TrafficAge;
  /** Big American cars, signals on mast arms, signs with tabs. */
  american?: boolean;
  /** Colour of direction signs on main roads. Default blue; green in the United States, Italy, Switzerland, Japan, Greece. */
  signs?: number;
  seed?: number;
}

export interface RampOpts {
  /** Lanes of each slip road. */
  lanes?: 1 | 2;
  /** Length of the extra lanes where slip roads leave and join, as a share of today's (default 1). Junctions of the 1950s made do with half. */
  run?: number;
  /** Solid lines along the edges of the slip roads. If not given they have them where the main road has, and on a city avenue. */
  edgeLines?: boolean;
}
export type Control = 'signals' | 'stop' | 'none';

const heading = (w: Way, s: number, dir: 1 | -1) => {
  const c = w.line.at(s);
  return Math.atan2(c.tz * dir, c.tx * dir);
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const deg = (a: number) => (a * 180) / Math.PI;
const rad = (a: number) => (a * Math.PI) / 180;
const reversed = (pts: [number, number][]) => [...pts].reverse();

/** The set of roads inside a `roadworks` plan: lay roads with `road`, then put junctions on them. */
export class Roadworks extends RoadNet {
  constructor(
    ground: Ground,
    readonly o: RoadworksOpts,
  ) {
    super(ground, o.grass ?? P.grass, o.side === 'left' ? -1 : 1);
  }

  /** Direction signs drawn by themselves (`signsProp`), for a country that changed their colour while the road stayed. */
  private apart: ((L: Bags, color?: number) => void)[] = [];
  drawSigns(b: Builder, color: number): void {
    this.settle();
    const L = new Bags();
    for (const f of this.apart) f(L, color);
    L.flush(b, { jitter: false, shade: false });
  }
  private hang(f: (L: Bags, color?: number) => void, apart?: boolean): void {
    if (apart) this.apart.push(f);
    else this.later.push((L) => f(L));
  }
  private get sign(): number {
    return this.o.signs ?? (this.o.american ? SIGNS.green : SIGNS.blue);
  }
  private slipStyle(o: RampOpts, main: Way): RoadStyle {
    // (a slip road is paved as the road it leaves, so that they share one surface where they meet)
    const s = o.lanes === 2 ? ROADS.slip2 : ROADS.slip;
    return { ...s, edgeLines: o.edgeLines ?? (s.edgeLines && (main.style.edgeLines || main.style.medianKind === 'kerb')), inner: main.style.inner, surface: main.style.surface, line: main.style.line, hard: main.style.hard, girder: main.style.girder, parapet: main.style.parapet, rail: main.style.rail, slope: main.style.slope };
  }
  /** Offset to the right of the way traffic runs (`dir`) of the middle of an extra lane beside the lanes. */
  private beside(w: Way, slip: RoadStyle): number {
    return w.lanesTo(1) + (slip.lanes * slip.lane) / 2;
  }

  // ------------------------------------------------------------------ slip roads between ways

  /**
   * A path from beside one way to beside another, both met along their own line. `moves` makes the turns, given the
   * whole turn in degrees from one heading to the other (right positive, -180 to 180).
   */
  private sweep(a: Way, da: 1 | -1, sa: number, offA: number, b: Way, db: 1 | -1, sb: number, offB: number, moves: (turn: number) => Move[]): [number, number][] {
    let pts: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const [ha, hb] = [heading(a, sa, da), heading(b, sb, db)];
      const A = a.pt(sa, da * offA);
      const B = b.pt(sb, db * offB);
      const t = travel(A[0], A[2], ha, moves(deg(wrap(hb - ha))));
      pts = t.pts;
      // slide the start along the first way until the end falls on the second
      const [nx, nz] = [-Math.sin(hb), Math.cos(hb)];
      const u = ((B[0] - t.x) * nx + (B[2] - t.z) * nz) / (Math.cos(ha) * nx + Math.sin(ha) * nz);
      sa = clamp(sa + u * da, 0, a.length);
      sb = b.line.beside(t.x + Math.cos(ha) * u, t.z + Math.sin(ha) * u).s;
      if (Math.abs(u) < 0.02) break;
    }
    return pts;
  }

  /**
   * A path from a point and a heading to beside a way: a turn, a straight of whatever length it needs, and a turn of
   * `merge` degrees onto the way's line. `off` is the offset to the right of `dir` (negative: left) it ends on.
   */
  private reach(x: number, z: number, h: number, a: Way, dir: 1 | -1, off: number, o: { merge: number; r0: number; r1: number; lead?: number; way?: 1 | -1 }): { pts: [number, number][]; run: number } {
    let sa = a.line.beside(x, z).s;
    let out: { pts: [number, number][]; run: number } = { pts: [], run: 0 };
    for (let i = 0; i < 6; i++) {
      const ha = heading(a, sa, dir);
      const k = off > 0 ? 1 : -1;
      const pre = ha - k * rad(o.merge);
      let first = deg(wrap(pre - h));
      if (o.way && Math.sign(first) !== o.way && Math.abs(first) > 2) first += 360 * o.way;
      const moves = (run: number): Move[] => [{ run: o.lead ?? 0 }, { turn: first, r: o.r0, ease: o.r0 * 0.4 }, { run }, { turn: k * o.merge, r: o.r1, ease: 30 }];
      const t = travel(x, z, h, moves(0));
      const A = a.pt(sa, dir * off);
      const [nx, nz] = [-Math.sin(ha), Math.cos(ha)];
      const run = ((A[0] - t.x) * nx + (A[2] - t.z) * nz) / (Math.cos(pre) * nx + Math.sin(pre) * nz);
      const e = travel(x, z, h, moves(Math.max(0, run)));
      out = { pts: e.pts, run };
      const s = a.line.beside(e.x, e.z).s;
      if (Math.abs(s - sa) < 0.05) break;
      sa = s;
    }
    if (out.run < -1) this.problems.push(`a slip road of ${a.id} has no room: give it a longer or wider place`);
    return out;
  }

  /** The middle of the circle through the sharpest part of a path, for keeping another path clear of it. */
  private middle(pts: [number, number][]): [number, number, number] {
    const l = lineOf(pts);
    const [a, b, c] = [0.3, 0.5, 0.7].map((k) => this.xz(l, l.length * k));
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) || 1e-6;
    const q = [a, b, c].map(([x, z]) => x * x + z * z);
    const x = (q[0] * (b[1] - c[1]) + q[1] * (c[1] - a[1]) + q[2] * (a[1] - b[1])) / d;
    const z = (q[0] * (c[0] - b[0]) + q[1] * (a[0] - c[0]) + q[2] * (b[0] - a[0])) / d;
    return [x, z, Math.hypot(a[0] - x, a[1] - z)];
  }

  /** Whether a slip road along a path between two ways climbs no more steeply than it should. */
  private gentle(pts: [number, number][], a: Way, b: Way): boolean {
    const l = lineOf(pts);
    const near = 50;
    const h = (w: Way, d: number) => w.line.heightAt(...this.xz(l, d));
    const [y0, y1] = [h(a, near), h(b, l.length - near)];
    const [g0, g1] = [(y0 - h(a, near - 20)) / 20, (h(b, l.length - near + 20) - y1) / 20];
    const L = l.length - 2 * near;
    if (L < 40) return false;
    const e = Math.min(45, L * 0.35);
    return Math.abs((y1 - y0 - ((g0 + g1) * e) / 2) / (L - e)) < 0.055;
  }

  /** An extra lane shared by a slip road that joins at `s0` and one that leaves at `s1`, on the right of `dir`. */
  private weave(w: Way, side: 1 | -1, s0: number, s1: number, width: number): void {
    const r: Range = s0 < s1 ? [s0, s1] : [s1, s0];
    w.aux.push({ side, s0: r[0], s1: r[1], open: 0, close: 0, w: width });
    w.noEdge[side > 0 ? '1' : '-1'].push(r);
    this.later.push((L) => {
      const X = L.of(w.style.line);
      this.dashes(X, w, r, () => side * w.lanesTo(side), 1.5, 2.5, 0.22);
      this.strip(X, w, r, (s) => side * w.edge(side, s) - 0.1, (s) => side * w.edge(side, s) + 0.1, UP);
    });
  }

  private crossing(a: Way, b: Way): { a: number; b: number } | null {
    const c = a.line.cross(b.line);
    if (!c) {
      this.problems.push(`${a.id} and ${b.id} do not cross: no junction`);
      return null;
    }
    return { a: c.s, b: c.t };
  }

  /** Lengths of the extra lanes: a lane to slow down in is shorter than one to gather speed in. */
  private lanesFor(main: Way, leaves: boolean, share = 1): { lane: number; taper: number } {
    const old = main.style.surface !== TAR && !this.o.american;
    const k = share * (old ? 0.5 : main.style.lane < 3.5 ? 0.65 : 1);
    const out = leaves === this.drive > 0;
    return out ? { lane: 120 * k, taper: 65 * k } : { lane: 190 * k, taper: 75 * k };
  }

  // ------------------------------------------------------------------ junctions on two levels

  /**
   * A diamond: four slip roads from a main road to a road that passes over or under it, which they meet on the level at
   * two places `at` metres from the main road's middle.
   *
   * `length` is the length of each slip road along the main road (default 190 m). `control` at the two terminals:
   * signals, stop lines, or none (when the author puts roundabouts there).
   */
  diamond(main: Way, minor: Way, o: RampOpts & { at?: number; length?: number; control?: Control; sides?: (1 | -1)[] } = {}): Way[] {
    const c = this.crossing(main, minor);
    if (!c) return [];
    const st = this.slipStyle(o, main);
    const off = this.beside(main, st);
    const D = o.at ?? main.outer(1, c.a) + 52;
    const out: Way[] = [];
    for (const side of o.sides ?? ([1, -1] as const)) {
      // where the slip roads meet the minor road, on this side of the main one
      const probe = minor.line.at(c.b);
      const H = main.line.at(c.a);
      const k = ((-H.tz * probe.tx + H.tx * probe.tz) * side > 0 ? 1 : -1) as 1 | -1;
      const sb = c.b + k * D;
      if (sb < 20 || sb > minor.length - 20) {
        this.problems.push(`${minor.id} is too short for the slip roads of ${main.id}`);
        continue;
      }
      const ends: { way: Way; stop: 1 | -1 }[] = [];
      for (const go of [1, -1] as const) {
        // go = 1: away from the junction along the traffic of this side of the main road (the slip road that joins it)
        const dir = (side * go) as 1 | -1;
        const B = minor.line.at(sb);
        const edgeSide = ((B.tx * H.tz - B.tz * H.tx) * dir > 0 ? 1 : -1) as 1 | -1;
        const [x, , z] = minor.pt(sb, edgeSide * (minor.outer(edgeSide, sb) - 1));
        const h = Math.atan2(B.tx * edgeSide, -B.tz * edgeSide);
        // (as long as it needs to climb to the other road)
        let r = { pts: [] as [number, number][], run: 0 };
        for (let long = o.length ?? 190; long < 480; long += 20) {
          const angle = clamp(deg(Math.atan2(D - off, long - 60)), 6, 42);
          r = this.reach(x, z, h, main, dir, go > 0 ? off : -off, { merge: angle, r0: 60, r1: 260, lead: 20 });
          if (o.length || this.gentle(r.pts, minor, main)) break;
        }
        const pts = go > 0 ? r.pts : reversed(r.pts);
        const joins = go > 0;
        const arrives = joins !== this.drive > 0;
        const tee: LinkEnd = { way: minor, kind: 'tee', corner: 13, ...(arrives ? { flare: 3.4 } : {}) };
        const merge: LinkEnd = { way: main, kind: 'merge', ...this.lanesFor(main, !joins, o.run) };
        const w = this.link(lineOf(pts), st, joins ? tee : merge, joins ? merge : tee, { id: `${main.id}-slip-${side > 0 ? 'a' : 'b'}${joins ? 2 : 1}` });
        out.push(w);
        if (arrives) ends.push({ way: w, stop: joins ? -1 : 1 });
      }
      this.terminal(minor, sb, ends, o.control ?? 'signals');
    }
    return out;
  }

  /** What is painted and set up where slip roads meet a road on the level. */
  private terminal(minor: Way, s: number, arriving: { way: Way; stop: 1 | -1 }[], control: Control): void {
    const near = this.corners.filter((c) => c.host === minor && Math.abs(c.sHost - s) < 45);
    const lo = Math.min(s - 6, ...near.map((c) => c.sHost));
    const hi = Math.max(s + 6, ...near.map((c) => c.sHost));
    minor.noLanes.push([lo, hi]);
    minor.noBarrier.push([lo - 2, hi + 2]);
    if (minor.style.way === 'dual') minor.noMedian.push([lo, hi]);
    for (const { way, stop } of arriving) {
      const at = stop > 0 ? way.length - 2.2 : 2.2;
      this.stopLine(way, at, stop, -way.edge(-1, at) + 0.15, way.edge(1, at) - 0.15, control === 'signals' ? 4 : 2);
      way.noTraffic.push(stop > 0 ? [at - 1, way.length] : [0, at + 1]);
      if (control === 'signals') this.signal(way, at + stop * -0.5, stop, way.outer(1, at) + 0.9, 'red');
    }
    if (control !== 'signals') return;
    for (const dir of [1, -1] as const) {
      const at = dir > 0 ? lo - 3 : hi + 3;
      const [a, b] = this.half(minor, at, dir);
      this.stopLine(minor, at, dir, a, b, 0);
      this.signal(minor, at, dir, (dir * this.drive > 0 ? 1 : -1) * (minor.outer(1, at) + 0.9), 'green', dir > 0 ? hi + 2 : lo - 2);
      minor.noLanes.push(dir > 0 ? [at - 0.5, lo] : [hi, at + 0.5]);
    }
  }

  /** The offsets between which traffic in direction `dir` along a way drives. */
  private half(w: Way, s: number, dir: 1 | -1): [number, number] {
    const side = (dir * this.drive) as 1 | -1;
    const inner = w.style.way === 'dual' ? w.medianAt(s)[side > 0 ? 1 : 0] + side * w.style.strip * 0.5 : side * 0.15;
    const outer = side * (w.edge(side, s) - 0.15);
    return inner < outer ? [inner, outer] : [outer, inner];
  }

  private stopLine(w: Way, s: number, dir: 1 | -1, a: number, b: number, red: number): void {
    w.stops.push({ s, dir, red });
    this.later.push((L) => {
      L.of(w.style.line).quad(w.pt(s - 0.2, b, UP), w.pt(s + 0.2, b, UP), w.pt(s + 0.2, a, UP), w.pt(s - 0.2, a, UP));
    });
  }

  /** Signals for traffic in direction `dir` at `s`; `far` is where the junction ends beyond. `off` is along the way's own right. */
  private signal(w: Way, s: number, dir: 1 | -1, off: number, on: 'red' | 'green', far?: number): void {
    this.later.push((L) => {
      if (this.o.american && far !== undefined) {
        const reach = Math.abs(off) - (w.style.way === 'dual' ? w.style.median / 2 : 0) - 1.2;
        const F = w.frame(far, off * 1.02, dir);
        const inward = Math.sign(off) * dir;
        const heads = [reach - 0.4, ...(reach > 7 ? [reach - 4] : [])];
        mastArm(L, this.lit, (x, y, z) => F(x, y, z * inward), reach, heads, on);
        return;
      }
      const F = w.frame(s, off, dir);
      const inward = Math.sign(off) * dir;
      signalPost(L, this.lit, (x, y, z) => F(x, y, z * inward), on, this.o.age === 'modern' && w.style.lanes > 2 ? 4.2 : 0);
    });
  }

  /**
   * A full cloverleaf: a loop and an outer slip road in each of the four quarters, as built in the United States from
   * 1929 and by the hundred in the 1950s. Both roads are main roads; one must pass over the other (`over`).
   */
  clover(a: Way, b: Way, o: RampOpts & { radius?: number; quarters?: number[] } = {}): Way[] {
    const c = this.crossing(a, b);
    if (!c) return [];
    const st = this.slipStyle(o, a);
    const R = o.radius ?? 52;
    const out: Way[] = [];
    const ends = new Map<string, { join?: number; leave?: number }>();
    const end = (w: Way, side: number) => {
      const k = `${w === a ? 'a' : 'b'}${side}`;
      let e = ends.get(k);
      if (!e) ends.set(k, (e = {}));
      return e;
    };
    for (const [p, q, sp, sq] of [[a, b, c.a, c.b], [b, a, c.b, c.a]] as const) for (const dp of [1, -1] as const) {
      // the way of q that lies to the left of this direction of p: reached by a loop to the right
      const [hp, hq] = [heading(p, sp, dp), heading(q, sq, 1)];
      const dq = (Math.sin(hq - hp) < 0 ? 1 : -1) as 1 | -1;
      const loop = this.sweep(p, dp, sp + dp * R, this.beside(p, st), q, dq, sq - dq * R, this.beside(q, st), (t) => [{ turn: t < 0 ? t + 360 : t, r: R, ease: 34 }]);
      const w = this.link(lineOf(loop), st, { way: p, kind: 'merge', weave: 0 }, { way: q, kind: 'merge', weave: 0 }, { id: `loop-${out.length}` });
      out.push(w);
      end(p, dp).leave = p.line.beside(...loop[0]).s;
      end(q, dq).join = q.line.beside(...loop[loop.length - 1]).s;
      // the outer slip road of the same quarter turns off q before the crossing and runs to p beyond it: it must clear the loop
      const [mx, mz, mr] = this.middle(loop);
      const clear = mr + (st.lanes * st.lane) / 2 + st.shoulder + 7 + (st.lanes * st.lane) / 2 + st.strip;
      let outer: [number, number][] = [];
      for (let run = 0; run < 640; run += 8) {
        outer = this.sweep(q, dq, sq - dq * (R * 2 + run), this.beside(q, st), p, dp, sp + dp * (R * 2 + run), this.beside(p, st), (t) => [{ turn: t / 2, r: 90, ease: 40 }, { run }, { turn: t / 2, r: 90, ease: 40 }]);
        if (Math.min(...outer.map(([x, z]) => Math.hypot(x - mx, z - mz))) > clear && this.gentle(outer, q, p)) break;
      }
      out.push(this.link(lineOf(outer), st, { way: q, kind: 'merge', ...this.lanesFor(q, true, o.run) }, { way: p, kind: 'merge', ...this.lanesFor(p, false, o.run) }, { id: `outer-${out.length}` }));
    }
    for (const [k, e] of ends) if (e.join !== undefined && e.leave !== undefined) this.weave(k[0] === 'a' ? a : b, (k.endsWith('-1') ? -1 : 1) as 1 | -1, e.join, e.leave, st.lanes * st.lane);
    return out;
  }

  /**
   * A half cloverleaf: in two opposite quarters a loop and a slip road beside it, both meeting the lesser road on the
   * level. Needs room on two sides only; common all over Europe.
   */
  parclo(main: Way, minor: Way, o: RampOpts & { radius?: number; control?: Control } = {}): Way[] {
    const c = this.crossing(main, minor);
    if (!c) return [];
    const st = this.slipStyle(o, main);
    const off = this.beside(main, st);
    const R = o.radius ?? 48;
    const out: Way[] = [];
    for (const dir of [1, -1] as const) {
      // the quarter ahead of the crossing, to the right of the traffic
      const H = main.line.at(c.a);
      const [fx, fz] = [H.tx * dir, H.tz * dir];
      const B = minor.line.at(c.b);
      const away = ((-fz * B.tx + fx * B.tz) > 0 ? 1 : -1) as 1 | -1;
      const edgeSide = ((-B.tz * fx + B.tx * fz) > 0 ? 1 : -1) as 1 | -1;
      const into = Math.atan2(-B.tx * edgeSide, B.tz * edgeSide);
      // the loop leaves the main road and turns back to the lesser one
      let sa = c.a + dir * (R + minor.outer(1, c.b) + 14);
      let pts: [number, number][] = [];
      for (let i = 0; i < 5; i++) {
        const ha = heading(main, sa, dir);
        const A = main.pt(sa, dir * off);
        let t = deg(wrap(into - ha));
        if (t < 0) t += 360;
        const p = travel(A[0], A[2], ha, [{ turn: t, r: R, ease: 30 }, { run: 26 }]);
        pts = p.pts;
        const r = minor.line.beside(p.x, p.z);
        const gap = Math.abs(r.off) - (minor.outer(edgeSide, r.s) - 1);
        // slide along the main road until it ends at the edge of the lesser one
        const side = Math.sign(r.off) === edgeSide ? 1 : -1;
        sa -= dir * (side > 0 ? gap : -Math.abs(r.off) - minor.outer(edgeSide, r.s));
      }
      const [lx, lz] = pts[pts.length - 1];
      const sLoop = minor.line.beside(lx, lz).s;
      const exits = this.drive > 0;
      const loop = this.link(lineOf(pts), st, { way: main, kind: 'merge', ...this.lanesFor(main, true, o.run) }, { way: minor, kind: 'tee', corner: [12, 4], ...(exits ? { flare: 3.4 } : {}) }, { id: `loop-${dir}` });
      // beside it the other slip road, round the outside of the loop
      // (far enough from it for the small corners between the two)
      const sep = st.lanes * st.lane + 2 * st.strip + 3.4 + 9.5;
      const sOut = sLoop + away * sep;
      const [x, , z] = minor.pt(sOut, edgeSide * (minor.outer(edgeSide, sOut) - 1));
      const h = Math.atan2(minor.line.at(sOut).tx * edgeSide, -minor.line.at(sOut).tz * edgeSide);
      const [mx, mz, mr] = this.middle(pts);
      const clear = mr + st.lanes * st.lane + st.strip + st.shoulder + 6;
      let r = { pts: [] as [number, number][], run: 0 };
      for (let lead = 20; lead < 240; lead += 6) {
        r = this.reach(x, z, h, main, dir, off, { merge: 38, r0: 75, r1: 180, lead });
        if (Math.min(...r.pts.filter(([u, v]) => Math.hypot(u - x, v - z) > lead * 0.7).map(([u, v]) => Math.hypot(u - mx, v - mz))) > clear) break;
      }
      const outer = this.link(lineOf(r.pts), st, { way: minor, kind: 'tee', corner: [12, 4], ...(exits ? {} : { flare: 3.4 }) }, { way: main, kind: 'merge', ...this.lanesFor(main, false, o.run) }, { id: `outer-${dir}` });
      this.terminal(minor, (sLoop + sOut) / 2, [exits ? { way: loop, stop: 1 } : { way: outer, stop: -1 }], o.control ?? 'stop');
      out.push(loop, outer);
    }
    return out;
  }

  /**
   * A trumpet: a road that ends at a motorway, all of it without a crossing on the level; the usual way to and from a
   * toll motorway, since everyone passes one plaza. `pts` runs from far away to the motorway and some 120 m beyond it.
   * Returns the stem; put a `tollPlaza` on it.
   */
  trumpet(main: Way, pts: RoadPoint[], o: RampOpts & RoadOpts & { loop?: number } = {}): Way | null {
    const st = this.slipStyle(o, main);
    const R = o.loop ?? 46;
    const wide = typeof o.style === 'object' ? o.style : o.style ? ROADS[o.style] : { ...ROADS.motorway, lanes: 1, lane: st.lane, strip: st.strip, shoulder: st.shoulder, median: 3, surface: main.style.surface, girder: main.style.girder, parapet: main.style.parapet };
    const whole = align(pts, { radius: o.radius });
    const c0 = whole.cross(main.line);
    if (!c0) {
      this.problems.push('a trumpet whose stem does not reach its motorway');
      return null;
    }
    const off = this.beside(main, st);
    // the loop: off the motorway beyond the bridge, round to the right and down the stem, which ends where it comes in
    const plan = new Way('', whole, wide, 'road');
    const lane = wide.median / 2 + wide.strip + wide.lane * wide.lanes - (st.lanes * st.lane) / 2;
    const d = (Math.sin(heading(plan, c0.s, 1) - heading(main, c0.t, 1)) > 0 ? 1 : -1) as 1 | -1;
    const loop = this.sweep(main, d, c0.t + d * R, off, plan, -1, c0.s + R + off, lane, (t) => [{ turn: t < 0 ? t + 360 : t, r: R, ease: 34 }]);
    const tail = loop[loop.length - 1];
    const end = whole.beside(tail[0], tail[1]);
    if (end.past > 0) this.problems.push('the stem of a trumpet must run on further beyond its motorway');
    const stem = this.road(whole.part(0, end.s).p.map((q): RoadPoint => [q.x, q.z]), { ...o, style: wide, over: [...(o.over ?? []), main], radius: 4000, join: undefined });
    const c = this.crossing(stem, main)!;
    const e = stem.length;
    this.link(lineOf(loop), st, { way: main, kind: 'merge', ...this.lanesFor(main, true) }, { way: stem, kind: 'run' }, { id: 'trumpet-loop' });
    // the wide curve round it
    const [mx, mz, mr] = this.middle(loop);
    const clear = mr + st.lanes * st.lane + st.strip + st.shoulder + 7;
    const S = stem.pt(e, lane);
    let best = { pts: [] as [number, number][], run: 0 };
    search: for (let r0 = R + 10; r0 < R + 60; r0 += 5) for (let k = 2; k < 40; k += 6) {
      best = this.reach(S[0], S[2], heading(stem, e, 1), main, d, off, { merge: 34, r0, r1: 170, lead: k, way: -1 });
      if (Math.min(...best.pts.slice(6).map(([x, z]) => Math.hypot(x - mx, z - mz))) > clear - 1) break search;
    }
    this.link(lineOf(best.pts), st, { way: stem, kind: 'run' }, { way: main, kind: 'merge', ...this.lanesFor(main, false) }, { id: 'trumpet-bell' });
    // and the two straight turns on the near side
    const near = (from: Way, df: 1 | -1, sf: number, to: Way, dt: 1 | -1, sT: number, id: string) => {
      let pts: [number, number][] = [];
      for (let r = 72; r < 260; r += 8) {
        pts = this.sweep(from, df, sf, this.beside(from, st), to, dt, sT, this.beside(to, st), (t) => [{ turn: t, r, ease: 45 }]);
        if (this.gentle(pts, from, to)) break;
      }
      return this.link(lineOf(pts), st, { way: from, kind: 'merge', ...(from === stem ? { lane: 70, taper: 45 } : this.lanesFor(from, true)) }, { way: to, kind: 'merge', ...(to === stem ? { lane: 70, taper: 45 } : this.lanesFor(to, false)) }, { id });
    };
    near(main, -d as 1 | -1, c.b + d * 90, stem, -1, c.a - 90, 'trumpet-in');
    near(stem, 1, c.a - 90, main, -d as 1 | -1, c.b - d * 90, 'trumpet-out');
    // the earth between the two at the head of the stem
    this.later.push((L) => {
      const w = stem.medianAt(e)[1] + 3;
      const T = L.of(this.grass);
      T.quad(stem.pt(e, -w, -5), stem.pt(e, -w, -0.02), stem.pt(e, w, -0.02), stem.pt(e, w, -5));
    });
    return stem;
  }

  // ------------------------------------------------------------------ roundabouts

  /**
   * A roundabout on the level. `arms` are roads' points, each from far away to the middle; they end at the ring, part
   * round islands, and give way. `radius` is to the outer edge of the ring (18 to 28 m). `roads` gives single arms
   * options of their own, by their place in the list: a style, what they pass over.
   */
  roundabout(x: number, z: number, arms: RoadPoint[][], o: { radius?: number; lanes?: 1 | 2; style?: RoadStyleName | RoadStyle; join?: boolean; crossings?: boolean; island?: 'grass' | 'garden' | 'plain'; roads?: (RoadOpts | undefined)[] } = {}): { ring: Way; arms: Way[] } {
    const R = o.radius ?? 22;
    const style = typeof o.style === 'object' ? o.style : ROADS[o.style ?? 'street'];
    const st: RoadStyle = { ...ROADS.ring, lanes: o.lanes ?? 1, lane: o.lanes === 2 ? 4.2 : 5.4, surface: style.surface, line: style.line, shoulder: 0.5, walk: style.walk, verge: style.walk ? 0 : 1.2, lift: style.lift, rail: 'none' };
    const mid = R - st.shoulder - (st.lanes * st.lane) / 2;
    let y = -1e9;
    for (let i = 0; i < 12; i++) y = Math.max(y, this.ground(x + Math.cos(i) * R, z + Math.sin(i) * R));
    const ring = this.addWay(new Way('ring', ringLine(x, z, mid, y + st.lift), st, 'ring'));
    const legs = arms.map((pts, i) => this.road(pts, { id: `arm-${i}`, style, to: ring, corner: R * 0.75, join: o.join === false ? undefined : 'start', radius: 120, ...o.roads?.[i] }));
    for (const leg of legs) this.mouth(leg, ring, { crossing: o.crossings ?? !!style.walk });
    this.island(ring, x, z, o.island ?? 'garden');
    return { ring, arms: legs };
  }

  /** The end of a road at a ring: a splitter island, a broken line to give way at, and a crossing. */
  private mouth(leg: Way, ring: Way, o: { crossing?: boolean } = {}): void {
    const e = leg.length;
    const from = Math.min(...(['1', '-1'] as const).flatMap((k) => leg.mouths[k].map((m) => m[0])), e - 10);
    const len = Math.min(22, e * 0.4);
    leg.noLanes.push([e - len - 4, e]);
    leg.noTraffic.push([e - 3, e]);
    if (leg.style.way === 'dual') leg.noMedian.push([e - 4, e]);
    const dir = 1;
    leg.stops.push({ s: e - 1.5, dir, red: 2 });
    const arrive = this.drive;
    this.later.push((L) => {
      // the line to give way at runs along the ring's edge, across the lanes that arrive
      const X = L.of(ring.style.line);
      const [x, , z] = leg.pt(e, arrive * leg.edge(arrive, e) * 0.5);
      const s = ring.line.beside(x, z).s;
      const w = leg.edge(arrive, e - 1) + 2.5;
      for (let k = -w / 2; k < w / 2; k += 1.1) {
        const q = (u: number, off: number) => ring.pt(s + u, off, UP);
        const off = ring.outer(1, s) + 0.1;
        X.quad(q(k, off + 0.35), q(k + 0.65, off + 0.35), q(k + 0.65, off), q(k, off));
      }
      if (leg.style.way !== 'dual') {
        // the splitter island: a long tear of kerbed paving between the two lanes
        const p = (s: number, off: number) => [s, off] as [number, number];
        const near = e - 1.6;
        const half = Math.min(2.2, leg.edge(1, e) * 0.5);
        this.raised(L, leg, [p(near, -half), p(near, half), p(near - len * 0.45, half * 0.62), p(near - len, 0.12), p(near - len, -0.12), p(near - len * 0.45, -half * 0.62)], this.grass);
        for (const k of [-1, 1] as const) this.strip(X, leg, [e - len - 4, near - len * 0.1], (s) => k * lerp(0.2, half + 0.5, smooth((s - (e - len - 4)) / len)) - 0.07, (s) => k * lerp(0.2, half + 0.5, smooth((s - (e - len - 4)) / len)) + 0.07, UP);
      }
      if (o.crossing) this.zebra(L, leg, Math.max(e - len * 0.75, from - 5));
    });
  }

  /** The middle of a ring: a kerb, an apron, a mound and what grows on it. */
  private island(ring: Way, x: number, z: number, kind: 'grass' | 'garden' | 'plain'): void {
    this.later.push((L) => {
      const s = 0;
      const r = Math.hypot(ring.line.at(s).x - x, ring.line.at(s).z - z) - ring.outer(-1, s);
      const y = ring.line.at(0).y;
      const n = Math.max(16, Math.round(r * 1.6));
      turn(L.of(CONCRETE), [[r, -0.05], [r, 0.12], [r - 0.3, 0.12]], n, x, z, y);
      const inner = r > 7 ? r - 1.8 : r - 0.3;
      if (r > 7) turn(L.of(mix(CONCRETE, P.terracotta, 0.35)), [[r - 0.3, 0.12], [inner, 0.16]], n, x, z, y);
      const h = kind === 'plain' ? 0.25 : Math.min(1.5, r * 0.09);
      turn(L.of(this.grass), [[inner, 0.14], [inner * 0.6, h * 0.8], [0, h]], n, x, z, y);
      if (kind !== 'garden') return;
      const k = Math.max(3, Math.round(inner * 0.7));
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2;
        const q = inner * 0.55;
        turn(L.of(i % 2 ? mix(P.hedge, P.leafDark, 0.4) : mix(P.hedge, P.leaf, 0.5)), [[0.5, 0], [0.9, 0.5], [0.5, 1.05], [0, 1.2]], 6, x + Math.cos(a) * q, z + Math.sin(a) * q, y + h * 0.75);
      }
    });
  }

  /**
   * A roundabout over a motorway (or under it): a ring on two bridges, four slip roads and the lesser roads, as at
   * hundreds of British junctions. `arms` as for `roundabout`, one or more on each side.
   */
  ringOver(main: Way, arms: RoadPoint[][], o: RampOpts & { radius?: number; style?: RoadStyleName | RoadStyle; at?: [number, number]; lanes?: 2 | 3 } = {}): { ring: Way; arms: Way[]; slips: Way[] } {
    const first = arms[0][arms[0].length - 1];
    const s0 = main.line.beside(...(o.at ?? [first[0], first[1]])).s;
    const O = main.line.at(s0);
    const R = o.radius ?? Math.max(48, main.outer(1, s0) + 30);
    const st: RoadStyle = { ...ROADS.ring, lanes: o.lanes ?? 2, surface: main.style.surface, line: main.style.line, girder: main.style.girder, lift: 0.3, verge: 1.5, slope: main.style.slope };
    const mid = R - st.shoulder - (st.lanes * st.lane) / 2;
    let top = -1e9;
    for (let s = s0 - R; s <= s0 + R; s += 5) top = Math.max(top, main.line.at(clamp(s, 0, main.length)).y);
    const y = top + 5.3 + st.depth;
    const ring = this.addWay(new Way('ring', ringLine(O.x, O.z, mid, y), st, 'ring'));
    const style = typeof o.style === 'object' ? o.style : ROADS[o.style ?? 'country'];
    const legs = arms.map((pts, i) => {
      const line = align(pts, { radius: 200 });
      const e = line.at(line.length);
      const d = Math.hypot(e.x - O.x, e.z - O.z);
      void d;
      // it is held at the ring's height where it comes to it
      const far = pts[pts.length - 2];
      const l = Math.hypot(far[0] - O.x, far[1] - O.z);
      const P2: [number, number, number] = [O.x + ((far[0] - O.x) / l) * (R + 8), O.z + ((far[1] - O.z) / l) * (R + 8), y];
      return this.road(pts, { id: `arm-${i}`, style, to: ring, corner: 15, radius: 200, hold: [P2], join: 'start' });
    });
    for (const leg of legs) this.mouth(leg, ring);
    const slip = this.slipStyle(o, main);
    const off = this.beside(main, slip);
    const slips: Way[] = [];
    for (const side of [1, -1] as const) for (const go of [1, -1] as const) {
      const dir = (side * go) as 1 | -1;
      // the point of the ring on this side of the motorway, and the way out of it there
      const a = rad(45);
      const [ax, az] = [O.tx * dir, O.tz * dir];
      const [rx, rz] = [-O.tz * side, O.tx * side];
      const [ux, uz] = [ax * Math.cos(a) + rx * Math.sin(a), az * Math.cos(a) + rz * Math.sin(a)];
      const x = O.x + ux * (mid + ring.outer(1, 0) - 1);
      const z = O.z + uz * (mid + ring.outer(1, 0) - 1);
      // slip roads come off the ring at a slant, along the way the traffic goes round
      const h = Math.atan2(uz * 0.78 + az * 0.62, ux * 0.78 + ax * 0.62);
      const r = this.reach(x, z, h, main, dir, go > 0 ? off : -off, { merge: 11, r0: 70, r1: 300, lead: 16 });
      const joins = go > 0;
      const arrives = joins !== this.drive > 0;
      const tee: LinkEnd = { way: ring, kind: 'tee', corner: 18, ...(arrives ? { flare: 3.2 } : {}) };
      const merge: LinkEnd = { way: main, kind: 'merge', ...this.lanesFor(main, !joins) };
      const w = this.link(lineOf(joins ? r.pts : reversed(r.pts)), slip, joins ? tee : merge, joins ? merge : tee, { id: `slip-${slips.length}` });
      slips.push(w);
      if (arrives) {
        const at = joins ? 1.4 : w.length - 1.4;
        w.noTraffic.push(joins ? [0, 3] : [w.length - 3, w.length]);
        this.later.push((L) => this.dashes2(L, w, at));
      }
    }
    return { ring, arms: legs, slips };
  }

  /**
   * Four slip roads between a main road and two roundabouts on the level, one on each side of it, which the lesser road
   * joins under it (a "dumb-bell"): a diamond without signals. `length` is how far along the main road each one runs.
   */
  dumbbell(main: Way, rings: [Way, Way], o: RampOpts & { length?: number } = {}): Way[] {
    const st = this.slipStyle(o, main);
    const off = this.beside(main, st);
    const out: Way[] = [];
    for (const ring of rings) {
      const n = 12;
      const [cx, cz] = [0, 1].map((k) => Array.from({ length: n }, (_, i) => this.xz(ring.line, (ring.length * i) / n)[k]).reduce((a, b) => a + b, 0) / n);
      const at = main.line.beside(cx, cz);
      const side = (at.off > 0 ? 1 : -1) as 1 | -1;
      const O = main.line.at(at.s);
      for (const go of [1, -1] as const) {
        const dir = (side * go) as 1 | -1;
        const [ax, az] = [O.tx * dir, O.tz * dir];
        const [rx, rz] = [-O.tz * side, O.tx * side];
        // it leaves the ring on the side away from the main road's middle line, and turns along that road
        const a = rad(68);
        const [ux, uz] = [ax * Math.sin(a) + rx * Math.cos(a), az * Math.sin(a) + rz * Math.cos(a)];
        const r0 = Math.hypot(ring.line.at(0).x - cx, ring.line.at(0).z - cz) + ring.outer(1, 0) - 1;
        const angle = clamp(deg(Math.atan2(Math.abs(at.off) - off, (o.length ?? 190) - 60)), 5, 30);
        const r = this.reach(cx + ux * r0, cz + uz * r0, Math.atan2(uz, ux), main, dir, go > 0 ? off : -off, { merge: angle, r0: 70, r1: 260, lead: 14 });
        const joins = go > 0;
        const arrives = joins !== this.drive > 0;
        const tee: LinkEnd = { way: ring, kind: 'tee', corner: 14, ...(arrives ? { flare: 3 } : {}) };
        const merge: LinkEnd = { way: main, kind: 'merge', ...this.lanesFor(main, !joins, o.run) };
        const w = this.link(lineOf(joins ? r.pts : reversed(r.pts)), st, joins ? tee : merge, joins ? merge : tee, { id: `${main.id}-slip-${out.length}` });
        out.push(w);
        if (!arrives) continue;
        const end = joins ? 1.4 : w.length - 1.4;
        w.noTraffic.push(joins ? [0, 3] : [w.length - 3, w.length]);
        this.later.push((L) => this.dashes2(L, w, end));
      }
    }
    return out;
  }

  /** A broken line across a way. */
  private dashes2(L: Bags, w: Way, s: number): void {
    const [a, b] = [-w.edge(-1, s), w.edge(1, s)];
    for (let o = a; o + 0.6 < b; o += 1) L.of(w.style.line).quad(w.pt(s - 0.15, o + 0.6, UP), w.pt(s + 0.15, o + 0.6, UP), w.pt(s + 0.15, o, UP), w.pt(s - 0.15, o, UP));
  }

  // ------------------------------------------------------------------ junctions on the level

  /**
   * A junction on the level where `b` crosses `a` (lay b with `level: [a]`) or ends at it (`to` or `from`: a T). Gives
   * curved corners, stop lines, crossings with refuges, pockets for turning traffic where the median is wide enough,
   * arrows in the lanes and signals.
   */
  crossroads(a: Way, b: Way, o: { corner?: number; control?: Control; crossings?: boolean; pockets?: boolean; slipLanes?: boolean } = {}): void {
    const c = a.line.cross(b.line);
    const r = o.corner ?? 9;
    const signals = (o.control ?? 'signals') === 'signals';
    let sa: number;
    const legs: { at: number; dir: 1 | -1 }[] = [];
    if (c && c.t > 12 && c.t < b.length - 12) {
      sa = c.s;
      for (const dir of [1, -1] as const) {
        legs.push({ at: c.t, dir });
        this.corners2(b, a, c.t, dir, r);
      }
    } else {
      const end = a.line.beside(b.pt(0, 0)[0], b.pt(0, 0)[2]);
      const other = a.line.beside(b.pt(b.length, 0)[0], b.pt(b.length, 0)[2]);
      const atStart = Math.abs(end.off) < Math.abs(other.off);
      sa = atStart ? end.s : other.s;
      legs.push(atStart ? { at: 0, dir: 1 } : { at: b.length, dir: -1 });
    }
    const mine = this.corners.filter((k) => k.host === a && Math.abs(k.sHost - sa) < 60);
    const [lo, hi] = [Math.min(...mine.map((k) => k.sHost)), Math.max(...mine.map((k) => k.sHost))];
    const walks = o.crossings ?? !!a.style.walk;
    const back = walks ? 5.6 : 1.4;
    const box = (w: Way, r: Range) => {
      w.noLanes.push(r);
      w.noMedian.push(r);
      w.noBarrier.push([r[0] - 2, r[1] + 2]);
    };
    box(a, [lo - back + 1.2, hi + back - 1.2]);
    const arms: { w: Way; s: number; dir: 1 | -1; end: number }[] = [
      { w: a, s: lo, dir: 1, end: hi },
      { w: a, s: hi, dir: -1, end: lo },
    ];
    for (const l of legs) {
      const cs = this.corners.filter((k) => k.host === a && mine.includes(k) && (k.sWay - l.at) * l.dir >= -0.5 && Math.abs(k.sWay - l.at) < 60);
      const s = l.at + l.dir * Math.max(...cs.map((k) => Math.abs(k.sWay - l.at)), 4);
      arms.push({ w: b, s, dir: -l.dir as 1 | -1, end: l.at - l.dir * (s - l.at) * l.dir });
      box(b, l.dir > 0 ? [l.at, s + back - 1.2] : [s - back + 1.2, l.at]);
      if (b.style.edgeLines) b.noEdge['1'].push(l.dir > 0 ? [l.at, s] : [s, l.at]);
    }
    // (a pier of a flyover keeps out of the crossing traffic's way and off the crossings for people)
    const [ta, tb] = [a.line.at(sa), b.line.at(legs[0].at)];
    const mid = b.outer(1, legs[0].at) + 5;
    const wide = mid / Math.max(0.5, Math.abs(ta.tx * tb.tz - ta.tz * tb.tx));
    a.boxes.push([sa - wide, sa + wide]);
    if (walks) a.boxes.push([lo - back - 0.5, lo], [hi, hi + back + 0.5]);
    for (const q of arms) {
      const side = (q.dir * this.drive) as 1 | -1;
      const at = q.s - q.dir * back;
      const pocket = (o.pockets ?? true) && q.w.style.way === 'dual' && q.w.style.median >= 3.9;
      if (pocket) {
        const [s0, s1] = q.dir > 0 ? [at - 62, at + 1.2] : [at - 1.2, at + 62];
        q.w.pockets.push({ side, s0, s1, open: q.dir > 0 ? 22 : 0, close: q.dir > 0 ? 0 : 22, w: 3.1 });
      }
      if (signals || q.w !== a) {
        const [u, v] = this.half(q.w, at, q.dir);
        this.stopLine(q.w, at - q.dir * 0.3, q.dir, u, v, q.w === a ? 0 : signals ? 4 : 2);
        q.w.noTraffic.push(q.w === a ? [0, 0] : q.dir > 0 ? [at, q.s + 30] : [q.s - 30, at]);
      }
      if (signals) this.signal(q.w, at - q.dir * 0.4, q.dir, side * (q.w.outer(side, at) + 0.8), q.w === a ? 'green' : 'red', q.w === a || legs.length > 1 ? q.end + q.dir * 1.5 : undefined);
      this.later.push((L) => {
        if (walks) {
          const s = q.s - q.dir * (back - 2.6);
          this.zebra(L, q.w, s);
          // a refuge in the middle of a wide road
          const [m0, m1] = q.w.style.way === 'dual' ? q.w.medianAt(at) : [-0.8, 0.8];
          if (q.w.style.way === 'dual' || q.w.style.lanes >= 4) {
            const e = Math.min(0.5, (m1 - m0) * 0.3);
            for (const k of [-1, 1] as const) {
              const [p0, p1] = k * q.dir < 0 && q.w.style.way === 'dual' ? [0, 0] : [s + k * 1.9, s + k * 3.1];
              if (p0 !== p1) this.raised(L, q.w, [[p0, m0], [p0, m1], [p1, m1 - e], [p1, m0 + e]], CONCRETE);
            }
          }
        }
        // arrows in the lanes
        const t = q.w.style;
        const first = t.way === 'dual' ? t.median / 2 + t.strip : 0;
        const n = t.way === 'dual' ? t.lanes : t.lanes / 2;
        if (n >= 2) for (let i = 0; i < n; i++) this.arrow(L, q.w, at - q.dir * 12, q.dir, side * (first + (i + 0.5) * t.lane), i === n - 1 ? 'outer' : 'on');
        if (pocket) this.arrow(L, q.w, at - q.dir * 12, q.dir, side * (t.median / 2 - 3.1 / 2), 'inner');
      });
    }
  }

  /** A raised piece of ground on a way, its outline given as [distance, offset], convex. */
  private raised(L: Bags, w: Way, pts: [number, number][], color: number, h = 0.12): void {
    const top = pts.map(([s, o]) => w.pt(s, o, h));
    const foot = pts.map(([s, o]) => w.pt(s, o, -0.04));
    const [cs, co] = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
    const inner = pts.map(([s, o]) => {
      const d = Math.hypot(s - cs, o - co) || 1;
      const k = Math.max(0, 1 - 0.22 / d);
      return w.pt(cs + (s - cs) * k, co + (o - co) * k, h);
    });
    const K = L.of(CONCRETE);
    const area = pts.reduce((a, p, i) => a + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0);
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      if (area > 0) K.quad(foot[j], foot[i], top[i], top[j]);
      else K.quad(foot[i], foot[j], top[j], top[i]);
      upTri(K, top[i], top[j], inner[j]);
      upTri(K, top[i], inner[j], inner[i]);
      if (i > 0 && i + 1 < pts.length) upTri(L.of(color), inner[0], inner[i], inner[i + 1]);
    }
  }

  /** A crossing for people on foot: bars along the traffic's way, over the whole width. */
  private zebra(L: Bags, w: Way, s: number): void {
    const X = L.of(w.style.line);
    const [a, b] = [-w.outer(-1, s), w.outer(1, s)];
    const n = Math.round((b - a) / 1.1);
    const p = (b - a) / n;
    const [m0, m1] = w.style.way === 'dual' ? w.medianAt(s) : [0, 0];
    for (let i = 0; i < n; i++) {
      const o = a + (i + 0.5) * p;
      if (o > m0 - 0.1 && o < m1 + 0.1 && m1 - m0 > 1) continue;
      X.quad(w.pt(s - 1.5, o + 0.27, UP), w.pt(s + 1.5, o + 0.27, UP), w.pt(s + 1.5, o - 0.27, UP), w.pt(s - 1.5, o - 0.27, UP));
    }
  }

  /** An arrow in a lane. on = ahead; outer = ahead and toward the edge; inner = toward the middle. */
  private arrow(L: Bags, w: Way, s: number, dir: 1 | -1, off: number, kind: 'on' | 'outer' | 'inner'): void {
    const X = L.of(w.style.line);
    // (u along the traffic's way, v to its right)
    const p = (u: number, v: number): V => w.pt(s + dir * u, off + dir * v, UP);
    const q = (a: V, b: V, c: V, d: V) => {
      upTri(X, a, b, c);
      upTri(X, a, c, d);
    };
    const e = this.drive;
    if (kind !== 'inner') {
      q(p(-2, -0.09), p(-2, 0.09), p(1, 0.09), p(1, -0.09));
      upTri(X, p(1, -0.4), p(1, 0.4), p(2.4, 0));
    }
    if (kind !== 'on') {
      const k = kind === 'outer' ? e : -e;
      if (kind === 'inner') q(p(-2, -0.09), p(-2, 0.09), p(0.6, 0.09), p(0.6, -0.09));
      q(p(-0.4, 0), p(0, 0), p(0.75, k * 0.55), p(0.35, k * 0.55));
      upTri(X, p(0.95, k * 0.45), p(0.05, k * 0.55), p(0.75, k * 1.15));
    }
  }

  // ------------------------------------------------------------------ over the city

  /**
   * A flyover along the middle of a wide street that carries its inner lanes over the crossings given: ramps between
   * walls, then a viaduct on single piers, with the outer lanes left on the level beside and under it. The street must
   * be dual with a narrow median and at least one lane more each way than the flyover takes.
   */
  flyover(street: Way, over: Way[], o: { lanes?: 1 | 2; clear?: number; grade?: number; style?: RoadStyle } = {}): Way | null {
    const at = over.map((w) => street.line.cross(w.line)).filter((c): c is { s: number; t: number } => !!c);
    if (!at.length) return null;
    const st = o.style ?? { ...ROADS.flyover, lanes: o.lanes ?? 2, lane: street.style.lane, surface: street.style.surface, line: street.style.line };
    const need = (o.clear ?? 5.5) + st.depth;
    const grade = o.grade ?? 0.05;
    const reach = need / grade + 75;
    const s0 = Math.max(0, Math.min(...at.map((c) => c.s)) - reach);
    const s1 = Math.min(street.length, Math.max(...at.map((c) => c.s)) + reach);
    const line = street.line.part(s0, s1);
    const extra: number[] = [];
    for (let s = 8; s < line.length; s += 8) extra.push(s);
    line.insert(extra);
    const holds: Hold[] = at.map((c, i) => ({ s: c.s - s0, half: Math.max(over[i].outer(1, c.t), over[i].outer(-1, c.t)) + 14, y: need }));
    const h = profile(line.length, () => 0, { up: holds, grade, ease: 50, ends: [0, 0] });
    for (const q of line.p) q.y += h(q.s);
    const w = new Way(`flyover-${this.ways.length}`, line, st, 'road');
    w.ridesOn = street;
    this.addWay(w);
    // it stands on piers once it is high enough to be seen under
    const high = (s: number) => h(s) > 3.9;
    let from = -1;
    for (let s = 0; s <= line.length; s += 1) {
      if (high(s) && from < 0) from = s;
      if (!high(s) && from >= 0) {
        w.viaducts.push([from, s]);
        from = -1;
      }
    }
    const half = w.outer(1, 10) + 0.4;
    street.noMedian.push([s0, s1]);
    street.noBarrier.push([s0, s1]);
    street.taken.push({ r: [s0, s1], lanes: st.lanes });
    const free = street.style.median / 2 + street.style.strip + st.lanes * street.style.lane - half;
    if (free < -0.4) this.problems.push(`${w.id} is ${(-free).toFixed(1)} m too wide for the lanes it takes from ${street.id}`);
    // under the deck the middle of the street is a raised island, open at the crossings
    this.later.push((L) => {
      const K = L.of(CONCRETE);
      for (const [a, b] of w.viaducts) {
        let p: Range[] = [[s0 + a + 1, s0 + b - 1]];
        for (const r of street.noLanes) p = p.flatMap(([u, v]): Range[] => (r[1] <= u || r[0] >= v ? [[u, v]] : ([[u, r[0] - 1], [r[1] + 1, v]] as Range[]).filter(([m, n]) => n - m > 3)));
        for (const r of p) {
          const e = half - 1.2;
          this.strip(L.of(tint(CONCRETE, -0.06)), street, r, () => -e, () => e, 0.14);
          this.upright(K, street, r, () => e, -0.05, 0.14, 1);
          this.upright(K, street, r, () => -e, -0.05, 0.14, -1);
          for (const [s, d] of [[r[0], -1], [r[1], 1]] as const) {
            const q = [street.pt(s, -e, -0.05), street.pt(s, e, -0.05), street.pt(s, e, 0.14), street.pt(s, -e, 0.14)];
            if (d < 0) K.quad(q[0], q[1], q[2], q[3]);
            else K.quad(q[3], q[2], q[1], q[0]);
          }
        }
      }
      // marks on the street where the flyover rises out of it: a striped nose to its walls
      for (const [e, d] of [[s0, 1], [s1, -1]] as const) for (const k of [-1, 1] as const) {
        const F = street.frame(e + d * 14, k * (half - 0.15), d as 1 | -1);
        tbox(L.of(0xd9a92e), F, -0.1, 0.1, 0, 1, -0.2, 0.2, true, false);
      }
    });
    return w;
  }

  // ------------------------------------------------------------------ toll plazas and roadside

  /** A toll plaza across a road at `s` (a distance, or a place beside it): `booths` lanes each way under one roof. */
  tollPlaza(w: Way, where: number | [number, number], o: { booths?: number; roof?: number; modern?: boolean } = {}): void {
    const s = typeof where === 'number' ? where : w.line.beside(...where).s;
    const n = o.booths ?? 4;
    const pitch = 5.1;
    const wide = n * pitch + 1.2;
    const add = wide - w.lanesTo(1);
    const [a, b] = [s - 105, s + 105];
    for (const side of [1, -1] as const) w.aux.push({ side, s0: a, s1: b, open: 78, close: 78, w: add });
    w.noLanes.push([a + 14, b - 14]);
    w.noMedian.push([a + 52, b - 52]);
    w.noBarrier.push([a + 40, b - 40]);
    w.noTraffic.push([s - 62, s + 62]);
    this.plazas.push({ w, s, n, pitch });
    this.later.push((L, bld) => {
      const X = L.of(w.style.line);
      const roof = o.roof ?? 0xe4e6e4;
      const F = w.frame(s, 0);
      const c = w.line.at(s);
      for (const side of [1, -1] as const) for (let i = 0; i <= n; i++) {
        const off = side * (i * pitch + 0.6 * (i === 0 ? 0 : 1));
        if (i === 0 && side < 0) continue;
        // an island with a booth and a barrier, its noses painted
        const hw = 0.95;
        const len = 13;
        this.raised(L, w, [[s - len, off - 0.3], [s - len + 2, off - hw], [s + len - 2, off - hw], [s + len, off - 0.3], [s + len, off + 0.3], [s + len - 2, off + hw], [s - len + 2, off + hw], [s - len, off + 0.3]], tint(CONCRETE, 0.04), 0.22);
        const f: Frame = (x, y, z) => F(x, y + c.roll * off, z + off);
        for (const e of [-1, 1]) tbox(L.of(0xd9a92e), f, e * (len - 1.6) - 0.35, e * (len - 1.6) + 0.35, 0.2, 1.15, -0.35, 0.35, true, false);
        if (i < n) {
          tbox(L.of(0xd8dcda), f, -1.5, 1.5, 0.2, 1.15, -0.75, 0.75, true, false);
          tbox(L.of(P.glassDark), f, -1.45, 1.45, 1.15, 2.3, -0.7, 0.7, false, false);
          tbox(L.of(0xd8dcda), f, -1.65, 1.65, 2.3, 2.5, -0.9, 0.9, true, false);
        }
        for (const e of [-5.2, 5.2]) tbox(L.of(P.steel), f, e - 0.16, e + 0.16, 0.2, 5.6, -0.16, 0.16, true, false);
        // the arm across each lane on the driver's side, and the light over it
        if (i === n) continue;
        const dir = (side * this.drive) as 1 | -1;
        const z0 = side * 0.9;
        const z1 = side * (pitch - 1.2);
        tbox(L.of(0xd8342a), f, dir * 3 - 0.05, dir * 3 + 0.05, 0.95, 1.07, Math.min(z0, z1), Math.max(z0, z1), true, true);
        tbox(L.of(0x2b2d30), f, dir * 3 - 0.2, dir * 3 + 0.2, 0.2, 1.1, side * 0.7 - 0.15, side * 0.7 + 0.15, true, false);
        const g = side * pitch * 0.5;
        const on = (i * 7 + (side > 0 ? 1 : 3)) % 5 === 0 ? 0xd8342a : 0x2fae6a;
        this.lit.of(on).quad(f(-dir * 6.72, 5.75, g - 0.3), f(-dir * 6.72, 5.75, g + 0.3), f(-dir * 6.72, 6.3, g + 0.3), f(-dir * 6.72, 6.3, g - 0.3));
        void bld;
      }
      // the roof
      const r = wide + 1.6;
      tbox(L.of(roof), F, -6.6, 6.6, 5.55, 6.5, -r, r);
      tbox(L.of(this.sign), F, -6.66, 6.66, 5.9, 6.2, -r - 0.05, r + 0.05, true, false);
      // lines that lead to the lanes
      for (const e of [-1, 1]) for (const side of [1, -1] as const) for (let i = 1; i < n; i++) {
        const off = side * (i * pitch + 0.6);
        X.quad(w.pt(s + e * 26 - 11, off + 0.08, UP), w.pt(s + e * 26 + 11, off + 0.08, UP), w.pt(s + e * 26 + 11, off - 0.08, UP), w.pt(s + e * 26 - 11, off - 0.08, UP));
      }
    });
  }
  /** A gantry with direction signs over one side of a road, for traffic in direction `dir` along its line. */
  gantry(w: Way, where: number | [number, number], dir: 1 | -1 = 1, o: { exit?: boolean; style?: 'lattice' | 'beam'; arm?: boolean; color?: number; tab?: boolean; apart?: boolean } = {}): this {
    const s = typeof where === 'number' ? where : w.line.beside(...where).s;
    const side = (dir * this.drive) as 1 | -1;
    this.hang((L, color = o.color ?? this.sign) => {
      const t = w.style;
      const outer = w.outer(side, s) + 1.3;
      // (z runs to the right of the traffic: where it keeps left, the verge is at negative z)
      const F = w.frame(s, 0, dir);
      const m = side * dir;
      const mid = t.way === 'dual' ? t.median / 2 + t.strip : 0;
      const lane = (i: number) => mid + i * t.lane;
      const boards: { z0: number; z1: number; h: number; look: SignLook }[] = [];
      const over = (a: number, b: number, h: number, look: SignLook) => boards.push({ z0: m > 0 ? a : -b, z1: m > 0 ? b : -a, h, look });
      if (o.exit) {
        over(mid + 0.5, lane(t.lanes) - 0.9, 2.7, { color, arrow: 'down', lines: 2, shield: this.o.american ? 0x24528f : undefined });
        over(lane(t.lanes) - 0.4, Math.min(outer - 0.4, lane(t.lanes) + 4.4), 2.9, { color, arrow: m > 0 ? 'right' : 'left', lines: 3, tab: o.tab ?? this.o.american });
      } else for (let i = 0; i < t.lanes; i++) over(lane(i) + 0.35, lane(i + 1) - 0.35, 2.2, { color, arrow: 'down', lines: 2 });
      const foot = (off: number) => {
        const p = F(0, 0, off * m);
        const r = w.line.beside(p[0], p[2]);
        return Math.abs(r.off) > w.outer(r.off < 0 ? -1 : 1, r.s) && !w.onSpan(s) ? clamp(this.ground(p[0], p[2]) - p[1], -2.4, -0.1) : 0;
      };
      // (on a median too narrow for a leg, the gantry reaches over the whole road)
      const wide = t.way === 'dual' && t.median < 1.6;
      const inner = wide ? -outer : t.way === 'dual' ? 0 : -w.outer(-1, s) - 1.2;
      const ends: [number, number] = m > 0 ? [inner, outer] : [-outer, -inner];
      const feet: [number, number] = m > 0 ? [foot(inner), foot(outer)] : [foot(outer), foot(inner)];
      gantry(L, F, ends[0], ends[1], boards, { style: o.style ?? (this.o.american ? 'lattice' : 'beam'), arm: o.arm && !wide ? (m > 0 ? 'z1' : 'z0') : undefined, foot: feet });
    }, o.apart);
    return this;
  }

  /** A direction sign on posts on the verge for traffic in direction `dir`. */
  verge(w: Way, where: number | [number, number], dir: 1 | -1 = 1, o: { w?: number; h?: number; look?: Partial<SignLook>; off?: number; apart?: boolean } = {}): this {
    const s = typeof where === 'number' ? where : w.line.beside(...where).s;
    const side = (dir * this.drive) as 1 | -1;
    this.hang((L, color = this.sign) => {
      const width = o.w ?? 3.6;
      const off = side * (w.outer(side, s) + (o.off ?? 0.9) + width / 2);
      const F = w.frame(s, off, dir);
      const p = F(0, 0, 0);
      vergeSign(L, (x, y, z) => F(x, y - 0.35, z), width, o.h ?? 2.4, { color, lines: 3, arrow: 'none', ...o.look });
      void p;
    }, o.apart);
    return this;
  }

  /**
   * Lamp columns along a road: in the median with an arm each way, or along the edges. `from`, `to` are distances; by
   * default the whole road. `light` is the colour of the lamps: bluish white for mercury vapour, orange for sodium,
   * cold white for LEDs; `pole` that of the columns.
   */
  lamps(w: Way, o: { every?: number; where?: 'median' | 'right' | 'left' | 'both'; h?: number; from?: number; to?: number; age?: 'modern' | '1960' | '1935'; reach?: number; light?: number; pole?: number } = {}): this {
    const every = o.every ?? 38;
    const age = o.age ?? (this.o.age === '1930s' ? '1935' : this.o.age === '1950s' || this.o.age === '1970s' ? '1960' : 'modern');
    this.later.push((L, b) => {
      const where = o.where ?? (w.style.way === 'dual' && w.style.median >= 0.6 ? 'median' : 'right');
      let n = 0;
      for (let s = (o.from ?? 0) + every / 2; s < (o.to ?? w.length); s += every) {
        n++;
        if (where === 'median') {
          if (w.noMedian.some(([a, c]) => s > a && s < c)) continue;
          if (this.ways.some((v) => v !== w && v.line.cross(w.line) && v.spans.some((q) => {
            const [x, , z] = w.pt(s, 0);
            const r = v.line.beside(x, z);
            return r.past === 0 && r.s > q.s0 - 2 && r.s < q.s1 + 2 && Math.abs(r.off) < v.outer(1, r.s) + 3 && v.line.at(r.s).y > w.line.at(s).y + 3;
          }))) continue;
          const F = w.frame(s, 0);
          lampColumn(L, this.lit, b, F, { h: o.h ?? 11, double: true, age, reach: o.reach ?? 2.4, light: o.light, pole: o.pole });
          continue;
        }
        for (const k of where === 'both' ? ([1, -1] as const) : where === 'right' ? ([1] as const) : ([-1] as const)) {
          if (where === 'both' && n % 2 === (k > 0 ? 0 : 1)) continue;
          if (w.mouths[k > 0 ? '1' : '-1'].some(([a, c]) => s > a - 1 && s < c + 1)) continue;
          const F = w.frame(s, k * (w.outer(k, s) + (w.onSpan(s) ? 0.2 : w.style.walk ? 0.5 : 0.8)), k);
          lampColumn(L, this.lit, b, F, { h: o.h ?? 9, age, reach: o.reach ?? 2, light: o.light, pole: o.pole });
        }
      }
    });
    return this;
  }

  /** Marker posts along both edges, and (a modern motorway) orange telephones every so often. */
  markers(w: Way, o: { every?: number; phones?: number } = {}): this {
    this.later.push((L) => {
      for (const k of [1, -1] as const) {
        const shut = [...w.mouths[k > 0 ? '1' : '-1'], ...w.spans.map((q): Range => [q.s0 - 2, q.s1 + 2])];
        for (let s = 10; s < w.length; s += o.every ?? 50) if (!shut.some(([a, c]) => s > a && s < c)) delineator(L, w.frame(s, k * (w.outer(k, s) + 0.45), (k * this.drive) as 1 | -1));
        if (o.phones) for (let s = o.phones / 2; s < w.length; s += o.phones) if (!shut.some(([a, c]) => s > a && s < c)) phone(L, w.frame(s, k * (w.outer(k, s) + 1.1)));
      }
    });
    return this;
  }

  /** A sound wall beside a road between two distances: on the verge, or on the breast wall of a bridge. */
  soundWall(w: Way, side: 1 | -1, from: number, to: number, o: { h?: number; color?: number; glass?: boolean } = {}): this {
    this.later.push((L) => {
      const h = o.h ?? 3.2;
      const color = o.color ?? 0x9fb0a6;
      const wall = w.style.sides === 'wall';
      const off = (s: number) => side * (w.outer(side, s) + (wall || w.onSpan(s) ? 0.17 : w.style.verge * 0.75));
      const base = (s: number) => (wall || w.onSpan(s) ? 0.88 : -0.15);
      const every = 4;
      const cuts = w.mouths[side > 0 ? '1' : '-1'];
      const T = L.of(color);
      const S = L.of(P.steel);
      for (let s = from; s + every <= to; s += every) {
        if (cuts.some(([a, b]) => s + every > a && s < b)) continue;
        const at = (q: number, d: number, y: number) => w.pt(q, off(q) + d, y);
        const e = s + every;
        const [y0, y1] = [base(s + 0.01), base(e - 0.01)];
        for (const k of [1, -1] as const) {
          const [p, q, r, u] = [at(s, k * 0.06, y0), at(e, k * 0.06, y1), at(e, k * 0.06, y1 + h), at(s, k * 0.06, y0 + h)];
          if (k > 0) T.quad(p, q, r, u);
          else T.quad(u, r, q, p);
        }
        T.quad(at(s, 0.06, y0 + h), at(e, 0.06, y1 + h), at(e, -0.06, y1 + h), at(s, -0.06, y0 + h));
        tbox(S, w.frame(s, off(s)), -0.08, 0.08, y0 - 0.1, y0 + h + 0.1, -0.11, 0.11, true, false);
      }
    });
    return this;
  }

  // ------------------------------------------------------------------ railways

  /**
   * A railway on ballast along a line: it follows the ground, climbs at 1 in 60 to pass `over` roads, and roads laid
   * after it can pass over it (`over: [railway]`). `tracks` are 4 m apart. `wires`: masts and contact wires.
   */
  track(pts: RoadPoint[], o: { tracks?: 1 | 2; gauge?: number; over?: (Way | Keep)[]; wires?: boolean; radius?: number; rail?: number; ballast?: number; grade?: number; viaduct?: RoadOpts['viaduct']; hold?: RoadOpts['hold'] } = {}): Way {
    const n = o.tracks ?? 2;
    const ballast = o.ballast ?? mix(P.gravel, P.concreteDark, 0.25);
    const st: RoadStyle = { ...ROADS.country, lanes: n, lane: 4, shoulder: 0.9, surface: ballast, edgeLines: false, centre: 'none', verge: 0.6, grade: o.grade ?? 0.016, lift: 0.25, rail: 'none', depth: 1.6, deck: 'girder', walk: undefined, pier: 'wall' };
    const w = this.road(pts, { style: st, over: o.over, radius: o.radius ?? 500, viaduct: o.viaduct, hold: o.hold, clear: 5.3 });
    w.rails = { gauge: o.gauge ?? 1.435, n, color: o.rail ?? P.steel, wires: !!o.wires };
    w.noTraffic.push([0, w.length]);
    w.noLanes.push([0, w.length]);
    this.later.push((L) => this.rails(L, w));
    return w;
  }

  private rails(L: Bags, w: Way): void {
    const { gauge, n, color, wires } = w.rails!;
    const S = L.of(P.concrete);
    const T = L.of(color);
    const all: Range = [0, w.length];
    for (let i = 0; i < n; i++) {
      const c = (i - (n - 1) / 2) * 4;
      // the ballast stands up round the sleepers
      const B = L.of(w.style.surface);
      const h = 0.22;
      this.strip(B, w, all, () => c - 1.45, () => c + 1.45, h);
      this.upright(B, w, all, () => c + 1.8, 0, h, 1, -0.35);
      this.upright(B, w, all, () => c - 1.8, 0, h, -1, 0.35);
      for (let s = 0.9; s < w.length; s += 1.8) S.quad(w.pt(s - 0.15, c + 1.25, h + 0.04), w.pt(s + 0.15, c + 1.25, h + 0.04), w.pt(s + 0.15, c - 1.25, h + 0.04), w.pt(s - 0.15, c - 1.25, h + 0.04));
      for (const k of [-1, 1]) {
        const e = c + (k * gauge) / 2;
        this.strip(T, w, all, () => e - 0.05, () => e + 0.05, h + 0.2);
        this.upright(T, w, all, () => e + 0.05, h, h + 0.2, 1);
        this.upright(T, w, all, () => e - 0.05, h, h + 0.2, -1);
      }
    }
    if (!wires) return;
    const every = 48;
    const under = (s: number) => this.ways.some((v) => v !== w && v.spans.some((q) => {
      const [x, y, z] = w.pt(s, 0);
      const r = v.line.beside(x, z);
      return r.past === 0 && r.s > q.s0 && r.s < q.s1 && Math.abs(r.off) < v.outer(1, r.s) + 2 && v.line.at(r.s).y > y + 3;
    }));
    const at: number[] = [];
    for (let s = every / 2; s < w.length; s += every) at.push(under(s) ? s + 14 : s);
    const C = L.of(P.castIron);
    for (const k of n > 1 ? ([1, -1] as const) : ([1] as const)) {
      const c = n > 1 ? k * 2 : 0;
      for (const s of at) railMast(L, w.frame(s, k * (w.outer(1, s) - 0.1), k), w.outer(1, s) - 0.1 - Math.abs(c));
      // (the contact wire hangs level; the one it hangs from dips between the masts)
      const wire = (a: V, b: V) => {
        C.quad([a[0], a[1] - 0.03, a[2]], [b[0], b[1] - 0.03, b[2]], [b[0], b[1] + 0.03, b[2]], [a[0], a[1] + 0.03, a[2]]);
        C.quad([a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], [b[0], b[1] - 0.03, b[2]], [a[0], a[1] - 0.03, a[2]]);
      };
      for (let i = 0; i + 1 < at.length; i++) {
        const steps = 4;
        for (let j = 0; j < steps; j++) {
          const [a, b] = [lerp(at[i], at[i + 1], j / steps), lerp(at[i], at[i + 1], (j + 1) / steps)];
          const sag = (t: number) => 6.55 - 0.9 * 4 * t * (1 - t) * 0.5;
          wire(w.pt(a, c, 5.72), w.pt(b, c, 5.72));
          wire(w.pt(a, c, sag(j / steps)), w.pt(b, c, sag((j + 1) / steps)));
        }
      }
    }
  }

  /** A level crossing where a road (laid with `level: [railway]`) crosses a railway: planks, barriers and lights. */
  levelCrossing(rail: Way, road: Way, o: { gates?: boolean } = {}): void {
    const c = road.line.cross(rail.line);
    if (!c) return;
    const half = rail.outer(1, c.t);
    road.noLanes.push([c.s - half - 5, c.s + half + 5]);
    road.noTraffic.push([c.s - half - 6, c.s + half + 6]);
    // the road's surface goes up to the rails and down again
    road.noBank.push([c.s - half, c.s + half]);
    const r = rail.outer(1, c.t) + 1;
    for (const k of ['1', '-1'] as const) rail.mouths[k].push([c.t - road.outer(1, c.s) - 0.5, c.t + road.outer(1, c.s) + 0.5]);
    this.later.push((L) => {
      const T = L.of(road.style.surface);
      const up = 0.4;
      const w = (s: number) => road.outer(1, s);
      this.strip(T, road, [c.s - half + 0.3, c.s + half - 0.3], (s) => -w(s), w, up);
      for (const k of [-1, 1]) {
        const [a, b] = [c.s + k * (half - 0.3), c.s + k * (half + 7)];
        const e = (s: number, off: number, y: number) => road.pt(s, off, y);
        upTri(T, e(a, -w(a), up), e(b, -w(b), 0.015), e(b, w(b), 0.015));
        upTri(T, e(a, -w(a), up), e(b, w(b), 0.015), e(a, w(a), up));
        for (const q of [-1, 1] as const) {
          const G = L.of(this.grass);
          upTri(G, e(a, q * w(a), up), e(b, q * w(b), 0.015), e(a, q * (w(a) + 1.4), -0.3));
          upTri(G, e(b, q * w(b), 0.015), e(b, q * (w(b) + 0.3), -0.3), e(a, q * (w(a) + 1.4), -0.3));
        }
      }
      // rails through the planks
      const R = L.of(rail.rails!.color);
      const n = rail.rails!.n;
      for (let i = 0; i < n; i++) for (const k of [-1, 1]) {
        const off = (i - (n - 1) / 2) * 4 + (k * rail.rails!.gauge) / 2;
        this.strip(R, rail, [c.t - w(c.s), c.t + w(c.s)], () => off - 0.06, () => off + 0.06, 0.44);
      }
      if (o.gates === false) return;
      for (const dir of [1, -1] as const) {
        const side = dir * this.drive;
        const s = c.s - dir * (half + 1.8);
        const F = road.frame(s, side * (w(s) + 0.7), dir);
        const inward = side * dir;
        const f: Frame = (x, y, z) => F(x, y, z * inward);
        tbox(L.of(0xd8dcda), f, -0.25, 0.25, -0.4, 1.15, -0.25, 0.25, true, false);
        // the arm stands open, striped
        for (let i = 0; i < 5; i++) tbox(L.of(i % 2 ? 0xf0efe8 : 0xc8352b), f, -0.05, 0.05, 1.05 + i * 0.95, 1.05 + (i + 1) * 0.95, -0.08 - i * 0.1, 0.02 - i * 0.1, true, false);
        tbox(L.of(0x25282b), f, -0.75, -0.65, 1.9, 2.25, -0.45, 0.45, true, false);
        tbox(L.of(P.steel), f, -0.7, -0.6, -0.4, 2.9, -0.05, 0.05, true, false);
        for (const [a, b] of [[-0.55, 0.55], [0.55, -0.55]]) L.of(0xf0efe8).quad(f(-0.72, 2.45, a), f(-0.72, 2.6, a), f(-0.72, 3.05, b), f(-0.72, 2.9, b));
      }
      void r;
    });
  }

  // ------------------------------------------------------------------ traffic

  /** Put vehicles on every road, in their lanes and the right way round, lying on the surface. */
  traffic(b: Builder, o: TrafficOpts = {}): void {
    this.settle();
    const L = new Bags();
    const age = o.age ?? this.o.age ?? 'modern';
    const r = mulberry32((o.seed ?? this.o.seed ?? 1) * 977 + 31);
    const heavy = o.heavy ?? 0.14;
    const american = this.o.american;
    const put = (w: Way, s: number, off: number, dir: 1 | -1, slow: boolean) => {
      const k = r();
      const kind: VehicleKind = k < heavy * (slow ? 1.5 : 0.5) ? (r() < 0.55 && w.use === 'road' && w.style.way === 'dual' ? 'artic' : 'lorry') : k < heavy * 1.5 + 0.02 ? (w.style.walk ? 'bus' : 'coach') : k < heavy * 1.5 + 0.09 ? 'van' : 'car';
      const c = w.line.at(s);
      const l = Math.hypot(c.tx, c.tz);
      const [fx, fz] = [(c.tx / l) * dir, (c.tz / l) * dir];
      const g = w.line.grade(s, 3) * dir;
      const q = c.roll * dir;
      const [x0, y0, z0] = w.pt(s, off + (r() - 0.5) * 0.35, 0.01);
      const n = 1 / Math.hypot(1, g);
      // x to the left of the vehicle, y up, z forward; it leans with the surface
      const f: Frame = (x, y, z) => [x0 + fz * x + fx * (z * n - y * g), y0 + y - q * x + g * z * n, z0 - fx * x + fz * (z * n - y * g)];
      vehicle(L, f, kind, age, r, { american });
      return VEHICLE_LENGTH[kind];
    };
    for (const w of this.ways) {
      if (w.use === 'track') continue;
      const t = w.style;
      const lanes: { off: number; dir: 1 | -1; slow: boolean; from: number }[] = [];
      if (t.way === 'dual') for (const side of [1, -1] as const) for (let i = 0; i < t.lanes; i++) lanes.push({ off: side * (t.median / 2 + t.strip + (i + 0.5) * t.lane), dir: (side * this.drive) as 1 | -1, slow: i === t.lanes - 1, from: i });
      else if (t.way === 'single') for (let i = 0; i < t.lanes; i++) {
        const off = (i + 0.5 - t.lanes / 2) * t.lane;
        lanes.push({ off, dir: (Math.sign(off) * this.drive) as 1 | -1, slow: true, from: 9 });
      } else for (let i = 0; i < t.lanes; i++) lanes.push({ off: (i + 0.5 - t.lanes / 2) * t.lane, dir: this.drive, slow: true, from: 9 });
      const gap = (o.gap ?? 55) * (w.use === 'slip' ? 1.3 : w.use === 'ring' ? 0.9 : t.way === 'single' ? 1.5 : 1);
      for (const lane of lanes) {
        // (where a queue stands nobody drives)
        const waits = w.stops.filter((q) => q.red && q.dir === lane.dir).map((q): Range => (q.dir > 0 ? [q.s - 6 * q.red!, q.s] : [q.s, q.s + 6 * q.red!]));
        const shut = [...waits, ...w.noTraffic, ...w.taken.filter((q) => q.lanes > lane.from).map((q) => q.r)];
        for (let s = r() * gap * 1.3 + 4; s < w.length - 6; ) {
          const bad = shut.find(([a, c]) => s > a - 5 && s < c + 5);
          if (bad) {
            s = bad[1] + 6 + r() * 6;
            continue;
          }
          s += put(w, s, lane.off, lane.dir, lane.slow) + 6 + gap * (lane.slow ? 0.9 : 1.1) * (0.25 + r() * 1.5);
        }
        // those who wait at a stop line
        for (const q of w.stops) if (q.red && q.dir === lane.dir && !w.taken.some((k) => k.lanes > lane.from && q.s > k.r[0] && q.s < k.r[1])) {
          let s = q.s - q.dir * 3.6;
          for (let n = Math.floor(r() * q.red) + 1; n > 0 && s > 8 && s < w.length - 8; n--) s -= q.dir * (put(w, s, lane.off, lane.dir, false) + 1.6 + r());
        }
      }
    }
    for (const { w, s, n, pitch } of this.plazas) for (const side of [1, -1] as const) for (let i = 0; i < n; i++) {
      const dir = (side * this.drive) as 1 | -1;
      let at = s - dir * (1 + r() * 2);
      const k = Math.floor(r() * 4);
      for (let j = 0; j < k; j++) at -= dir * (put(w, at, side * (i * pitch + pitch / 2 + 0.3), dir, false) + 2 + r() * 2);
    }
    L.flush(b, (c) => ({ jitter: false, shade: false, glow: c === LAMP || c === TAIL }));
  }
  private plazas: { w: Way; s: number; n: number; pitch: number }[] = [];

  // ------------------------------------------------------------------ the ground it stands on

  /** Circles that cover every road with its banks, for `site.clearings`. */
  clearings(margin = 3): { x: number; z: number; r: number }[] {
    const out: { x: number; z: number; r: number }[] = [];
    for (const w of this.ways) {
      for (let s = 0; s < w.length; ) {
        const c = w.line.at(s);
        const high = Math.max(0, c.y - this.ground(c.x, c.z));
        const r = Math.max(w.outer(1, s), w.outer(-1, s)) + (w.style.sides === 'wall' ? 0.5 : w.style.verge + high * w.style.slope) + margin;
        out.push({ x: Math.round(c.x * 10) / 10, z: Math.round(c.z * 10) / 10, r: Math.round(r * 10) / 10 });
        s += Math.max(6, r * 0.9);
      }
    }
    return out;
  }
}

export interface TrafficOpts {
  age?: TrafficAge;
  /** Metres between vehicles in a lane, on average. Default 55 (a busy road). */
  gap?: number;
  /** Share of lorries, 0 to 1. Default 0.14. */
  heavy?: number;
  seed?: number;
}

export interface RoadPlan {
  /** Lay it out on a piece of ground. The same ground gives the same object back. */
  on(ground: Ground): Roadworks;
  /** Draw it. Use in a site prop's `build`. */
  build(b: Builder, ground: Ground): void;
  traffic(b: Builder, ground: Ground, o?: TrafficOpts): void;
  /** The roads as a site prop. */
  prop(id: string, since?: number, until?: number): SiteProp;
  /** The gantries and signs laid with `apart`, in a colour of their own years. */
  signsProp(id: string, color: number, since?: number, until?: number): SiteProp;
  /** Their traffic as another, so that the cars can change with the age while the road stays. */
  trafficProp(id: string, since?: number, until?: number, o?: TrafficOpts): SiteProp;
  /** Things put up along the finished roads, in years of their own: lamps that are changed while the road stays. */
  extraProp(id: string, since: number | undefined, until: number | undefined, add: (w: Roadworks) => void): SiteProp;
  /** Circles for `site.clearings`. */
  clearings(ground?: Ground, margin?: number): { x: number; z: number; r: number }[];
  /** Rectangles for `site.detailPatches`, so that the land is meshed finely enough beside the banks. */
  patches(o?: { step?: number; margin?: number; within?: [x: number, z: number, r: number] }): { x0: number; z0: number; x1: number; z1: number; step: number }[];
  /** A relief with the bumps taken out of it under the roads and for `margin` metres (default 30) on each side. */
  level(relief: Ground, margin?: number): Ground;
  /** What does not work as laid out. Print it while you write a plan. */
  problems(ground?: Ground): string[];
}

/** Lay out roads and junctions. `plan` is given the works to lay them in; see the top of this file. */
export function roadworks(o: RoadworksOpts, plan: (w: Roadworks) => void): RoadPlan {
  const made = new WeakMap<Ground, Roadworks>();
  const flat: Ground = () => 0;
  const on = (ground: Ground): Roadworks => {
    let w = made.get(ground);
    if (!w) {
      w = new Roadworks(ground, o);
      plan(w);
      made.set(ground, w);
    }
    return w;
  };
  const span = (since?: number, until?: number) => ({ ...(since === undefined ? {} : { since }), ...(until === undefined ? {} : { until }) });
  return {
    on,
    build: (b, ground) => on(ground).draw(b),
    traffic: (b, ground, t) => on(ground).traffic(b, t),
    prop: (id, since, until) => ({ id, ...span(since, until), build: (b, ground) => on(ground).draw(b) }),
    signsProp: (id, color, since, until) => ({ id, ...span(since, until), build: (b, ground) => on(ground).drawSigns(b, color) }),
    trafficProp: (id, since, until, t) => ({ id, ...span(since, until), build: (b, ground) => on(ground).traffic(b, t) }),
    extraProp: (id, since, until, add) => ({ id, ...span(since, until), build: (b, ground) => on(ground).drawExtra(b, () => add(on(ground))) }),
    clearings: (ground = flat, margin) => on(ground).clearings(margin),
    patches({ step = 3, margin = 12, within } = {}) {
      const w = on(flat);
      const out: { x0: number; z0: number; x1: number; z1: number; step: number }[] = [];
      let all: [number, number, number, number] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const c of w.clearings(margin)) {
        if (within && Math.hypot(c.x - within[0], c.z - within[1]) > within[2]) continue;
        all = [Math.min(all[0], c.x - c.r), Math.max(all[1], c.x + c.r), Math.min(all[2], c.z - c.r), Math.max(all[3], c.z + c.r)];
      }
      if (all[0] < all[1]) out.push({ x0: all[0], x1: all[1], z0: all[2], z1: all[3], step });
      return out;
    },
    level(relief, margin = 30) {
      const w = on(flat);
      const ways = w.ways.map((v) => {
        // the lie of the land along each road, without its bumps
        const raw = (q: number) => {
          const c = v.line.at(clamp(q, 0, v.length));
          return relief(c.x, c.z);
        };
        const even = new Line(v.line.p.map((p) => {
          let t = 0;
          for (let k = -4; k <= 4; k++) t += raw(p.s + k * 12);
          return { ...p, y: t / 9 };
        }));
        return { v, even, b: box(v.line) };
      });
      return (x, z) => {
        const y = relief(x, z);
        let sum = 0;
        let all = 0;
        let most = 0;
        for (const { v, even, b } of ways) {
          if (x < b[0] - 90 || x > b[1] + 90 || z < b[2] - 90 || z > b[3] + 90) continue;
          const r = v.line.beside(x, z);
          const d = Math.hypot(Math.max(0, Math.abs(r.off) - v.outer(r.off < 0 ? -1 : 1, r.s) - 8), r.past);
          const k = 1 - smooth(d / margin);
          if (k <= 0) continue;
          sum += even.at(r.s).y * k * k;
          all += k * k;
          most = Math.max(most, k);
        }
        return all > 0 ? lerp(y, sum / all, most) : y;
      };
    },
    problems: (ground = flat) => on(ground).settle().problems,
  };
}
