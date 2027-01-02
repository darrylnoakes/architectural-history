import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for the inns. What repeats (rooms, beds, balconies, stones) is drawn into a `Bag`: boxes, flat
 * patches and rods merged into one piece per colour. What a revision adds goes into a bag of its own,
 * flushed after everything that stays. Only `rooms-to-let` stands on many plots: it is varied by `trait`,
 * which depends on the plot's seed and a name and not on the random stream. The rest are one-offs.
 */

export const Q = { jitter: false as const };
/** The dark of an open doorway or an unglazed window: not a glazing colour, which would light up. */
export const SHADE = 0x3f362d;

export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return mulberry32((h ^ (h >>> 16)) >>> 0)();
}
/** One of a list, by the plot's seed; the main plot always has the first. */
export const oneOf = <T>(b: Builder, name: string, items: readonly T[]): T =>
  b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
/** True on a share `p` of the plots; the main plot has what `hero` says. */
export const maybe = (b: Builder, name: string, p: number, hero = true): boolean => (b.variant === 0 ? hero : trait(b, name) < p);
/** Which way round the plan lies: 1, or -1 for a plot built as its mirror image. */
export const hand = (b: Builder): 1 | -1 => (maybe(b, 'hand', 0.5) ? 1 : -1);

/** `n` places from a to e, both ends included. */
export const row = (n: number, a: number, e: number): number[] => Array.from({ length: n }, (_, i) => a + ((e - a) * i) / (n - 1));

export type V = [number, number, number];
export type Side = '+z' | '-z' | '+x' | '-x';
export const TURN: Record<Side, number> = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };
/** A gap in a wall: its middle along the wall, its width, the height of its sill and its own height. */
export type Gap = [p: number, w: number, sill: number, h: number];

export class Bag {
  private sets = new Map<string, { c: number; glow?: boolean; fate: '' | 'loose' | 'lasting'; pos: number[] }>();
  private fate: '' | 'loose' | 'lasting' = '';
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();
  /** With `h` -1 everything is drawn as its mirror image in x. */
  constructor(private b: Builder, readonly h: 1 | -1 = 1) {}

  /** Draw `fn` in a frame moved to (x, y, z) and turned by `rot` about the vertical. */
  at(x: number, y: number, z: number, fn: () => void, rot = 0): void {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
  }
  /** What `fn` draws is goods or furniture: the ruin clears it. */
  loose(fn: () => void): void {
    const keep = this.fate;
    this.fate = 'loose';
    fn();
    this.fate = keep;
  }
  /** What `fn` draws stands whole in the ruin. Loose wins when the two are nested. */
  lasting(fn: () => void): void {
    const keep = this.fate;
    this.fate = keep || 'lasting';
    fn();
    this.fate = keep;
  }
  tri(p: V, q: V, r: V, c: number, glow?: boolean): void {
    const k = `${c}|${glow ?? ''}|${this.fate}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, glow, fate: this.fate, pos: [] }));
    for (const a of this.h > 0 ? [p, q, r] : [p, r, q]) {
      this.v.set(a[0], a[1], a[2]).applyMatrix4(this.m);
      s.pos.push(this.v.x * this.h, this.v.y, this.v.z);
    }
  }
  /** Four corners, anticlockwise as seen. */
  quad(p: V, q: V, r: V, s: V, c: number, glow?: boolean): void {
    this.tri(p, q, r, c, glow);
    this.tri(p, r, s, c, glow);
  }
  /** A box by its limits, without its underside unless `under`. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number, o: { under?: boolean; glow?: boolean } = {}): void {
    const g = o.glow;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c, g);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c, g);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c, g);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c, g);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c, g);
    if (o.under) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c, g);
  }
  /** A level rectangle facing up. */
  floor(x0: number, x1: number, z0: number, z1: number, y: number, c: number): void {
    this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c);
  }
  /** An upright rectangle on a wall: `p` its middle along the wall, `d` the wall's distance from the frame's middle. Seen from `s`. */
  pane(s: Side, p: number, d: number, w: number, y: number, h: number, c: number, glow?: boolean): void {
    this.at(0, 0, 0, () => {
      const x = s === '+x' ? -p : s === '-x' ? p : s === '-z' ? -p : p;
      this.quad([x - w / 2, y, d], [x + w / 2, y, d], [x + w / 2, y + h, d], [x - w / 2, y + h, d], c, glow);
    }, TURN[s]);
  }
  /** A wall along x (from a to e, between z0 and z1), or with `alongZ` along z (between x0 and x1), with gaps cut through it. */
  wall(a: number, e: number, t0: number, t1: number, y0: number, y1: number, c: number, gaps: Gap[] = [], alongZ = false): void {
    // faces, tops and undersides of the pieces, and ends only where they show: a hidden joint would print as a line
    const q = (k: V[]) => { const m = alongZ ? k.map(([x, y, z]): V => [z, y, x]).reverse() : k; this.quad(m[0], m[1], m[2], m[3], c); };
    const put = (p0: number, p1: number, u0: number, u1: number, under = false) => {
      if (p1 - p0 < 0.01 || u1 - u0 < 0.01) return;
      q([[p0, u0, t1], [p1, u0, t1], [p1, u1, t1], [p0, u1, t1]]);
      q([[p1, u0, t0], [p0, u0, t0], [p0, u1, t0], [p1, u1, t0]]);
      q([[p0, u1, t1], [p1, u1, t1], [p1, u1, t0], [p0, u1, t0]]);
      if (under) q([[p0, u0, t0], [p1, u0, t0], [p1, u0, t1], [p0, u0, t1]]);
    };
    const end = (p: number, u0: number, u1: number, dir: 1 | -1) => {
      if (u1 - u0 < 0.01) return;
      const k: V[] = [[p, u0, t1], [p, u0, t0], [p, u1, t0], [p, u1, t1]];
      q(dir > 0 ? k : k.reverse());
    };
    let from = a;
    end(a, y0, y1, -1); end(e, y0, y1, 1);
    for (const [p, w, sill, h] of [...gaps].sort((q0, r) => q0[0] - r[0])) {
      if (y0 + sill >= y1 || p - w / 2 < a || p + w / 2 > e) continue;
      put(from, p - w / 2, y0, y1);
      put(p - w / 2, p + w / 2, y0, y0 + sill);
      put(p - w / 2, p + w / 2, y0 + sill + h, y1, true);
      end(p - w / 2, y0 + sill, Math.min(y1, y0 + sill + h), 1); end(p + w / 2, y0 + sill, Math.min(y1, y0 + sill + h), -1);
      from = p + w / 2;
    }
    put(from, e, y0, y1);
  }
  /** Two door jambs, their inner faces x either side of the middle, on the wall face at z = d. */
  sym(x: number, d: number, y0: number, y1: number, c: number): void {
    for (const k of [1, -1]) this.box(Math.min(k * x, k * (x + 0.3)), Math.max(k * x, k * (x + 0.3)), y0, y1, d, d + 0.1, c);
  }
  /** A square rod between two points, without ends. */
  rod(p: V, q: V, t: number, c: number, glow?: boolean): void {
    const A = new THREE.Vector3(...p), D = new THREE.Vector3(...q).sub(A).normalize();
    const X = new THREE.Vector3().crossVectors(D, Math.abs(D.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(t / 2);
    const Y = new THREE.Vector3().crossVectors(X, D).normalize().multiplyScalar(t / 2);
    const at = (o: V, i: number, j: number): V => [o[0] + X.x * i + Y.x * j, o[1] + X.y * i + Y.y * j, o[2] + X.z * i + Y.z * j];
    const k: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let i = 0; i < 4; i++) {
      const [a, d] = [k[i], k[(i + 1) % 4]];
      this.quad(at(p, ...a), at(p, ...d), at(q, ...d), at(q, ...a), c, glow);
    }
  }
  /** A bed or couch, its head at -x: a frame, a mattress and a pillow. */
  bed(x: number, y: number, z: number, rot: number, frame: number, cover: number, w = 0.9, l = 1.95, h = 0.42): void {
    this.loose(() => this.at(x, y, z, () => {
      this.box(-l / 2, l / 2, 0, h, -w / 2, w / 2, frame);
      this.box(-l / 2 + 0.06, l / 2 - 0.06, h, h + 0.12, -w / 2 + 0.05, w / 2 - 0.05, cover);
      this.box(-l / 2 + 0.08, -l / 2 + 0.42, h + 0.12, h + 0.24, -w / 2 + 0.12, w / 2 - 0.12, P.linenSail);
    }, rot));
  }
  flush(b = this.b): void {
    // what stands is made in one call, so that the ruin judges a tree's trunk and crown as one thing
    const standing: (() => void)[] = [];
    for (const { c, glow, fate, pos } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const add = (): void => { b.add(g, c, { jitter: false, ...(glow === undefined ? {} : { glow }) }); };
      if (fate === 'lasting') standing.push(add);
      else if (fate) b[fate](add);
      else add();
    }
    if (standing.length) b.lasting(() => { for (const f of standing) f(); });
    this.sets.clear();
  }
}

/** Squared blocks as thin patches on a wall that is there already, from p0 to p1 along it and up through `rows`. */
export function blocks(B: Bag, s: Side, d: number, p0: number, p1: number, rows: [y0: number, y1: number, len: number][], c: number, seed: number, clear: Gap[] = []): void {
  const r = mulberry32(seed);
  rows.forEach(([y0, y1, len], i) => {
    const n = Math.max(1, Math.round((p1 - p0) / len)), w = (p1 - p0) / n;
    for (let k = i % 2 ? -0.5 : 0; k < n; k++) {
      const a = Math.max(p0, p0 + k * w) + 0.025, e = Math.min(p1, p0 + (k + 1) * w) - 0.025, q = Math.floor(r() * 3);
      if (clear.some(([p, gw, sill, h]) => a < p + gw / 2 + 0.02 && e > p - gw / 2 - 0.02 && y0 < sill + h + 0.02 && y1 > sill - 0.02)) continue;
      B.pane(s, (a + e) / 2, d + 0.02, e - a, y0 + 0.02, y1 - y0 - 0.04, tint(c, q * 0.03 - 0.02));
    }
  });
}

export interface RingRoofOpts {
  /** Half-width (x) and half-depth (z) of the outer walls, and the middle of the ring. */
  X: number; Z: number; cx?: number; cz?: number;
  /** How far in from the outer wall the ridge and the inner wall or posts stand. */
  ridge: number; inner: number;
  /** Height of the outer wall's top, of the ridge, and of the inner side's top. */
  y: number; top: number; yIn: number;
  over?: number;
  /** The wings that have a roof, and for each the limits along it (left to right as seen from outside) beyond which it is left off. */
  sides: Partial<Record<Side, [number, number] | true>>;
  color: number;
  /** Distance between the rows of cover tiles, and the colour of the triangle that closes a cut end. */
  rows?: number; wall: number;
}
/** A roof of two slopes running round a court, mitred at the corners, in tiles: the piece the kit's `tileRoof` has no form for. */
export function ringRoof(B: Bag, o: RingRoofOpts): void {
  const { X, Z, ridge: k, inner: m, y, top, yIn, over = 0.45, color: c } = o, rows = o.rows ?? 1.2;
  const out = (top - y) / k, inn = (top - yIn) / (m - k), dark = tint(c, -0.08), cover = tint(c, 0.045);
  B.at(o.cx ?? 0, 0, o.cz ?? 0, () => {
    for (const s of ['+z', '-z', '+x', '-x'] as Side[]) {
      const lim = o.sides[s];
      if (!lim) continue;
      const [H, D] = s.endsWith('z') ? [X, Z] : [Z, X], [l0, l1] = lim === true ? [-Infinity, Infinity] : lim;
      const h = (i: number) => (i <= k ? y + i * out : top - (i - k) * inn);
      const at = (p: number, i: number, dy = 0): V => [p, h(i) + dy, D - i];
      const ends = (i: number) => [Math.max(-(H - i), l0), Math.min(H - i, l1)];
      B.at(0, 0, 0, () => {
        const a = ends(-over), r = ends(k), n = ends(m + over);
        B.quad(at(a[0], -over), at(a[1], -over), at(r[1], k), at(r[0], k), c);
        B.quad(at(n[1], m + over), at(n[0], m + over), at(r[0], k), at(r[1], k), c);
        // undersides and the edges of the eaves
        const t = -0.16;
        B.quad(at(a[1], -over, t), at(a[0], -over, t), at(r[0], k, t), at(r[1], k, t), dark);
        B.quad(at(n[0], m + over, t), at(n[1], m + over, t), at(r[1], k, t), at(r[0], k, t), dark);
        B.quad(at(a[0], -over, t), at(a[1], -over, t), at(a[1], -over), at(a[0], -over), dark);
        B.quad(at(n[1], m + over, t), at(n[0], m + over, t), at(n[0], m + over), at(n[1], m + over), dark);
        for (const q of [l0, l1]) if (Number.isFinite(q)) {
          const e: V[] = [at(q, 0.02, t), at(q, m, t), at(q, k, 0)];
          B.tri(e[0], e[1], e[2], o.wall); B.tri(e[0], e[2], e[1], o.wall);
        }
        // rows of cover tiles
        const N = Math.floor((H * 2) / rows);
        for (let j = 0; j < N; j++) {
          const p = (j - (N - 1) / 2) * rows;
          if (p < l0 + 0.1 || p > l1 - 0.1) continue;
          const reach = H - Math.abs(p);
          const strip = (i0: number, i1: number) => {
            if (Math.abs(i1 - i0) < 0.3) return;
            const u = 0.09, e = i1 > i0 ? 0.09 : -0.09; // the inner slope faces the other way
            B.quad(at(p - e, i0, 0.005), at(p, i0, u), at(p, i1, u), at(p - e, i1, 0.005), cover);
            B.quad(at(p, i0, u), at(p + e, i0, 0.005), at(p + e, i1, 0.005), at(p, i1, u), cover);
          };
          strip(-over, Math.min(k, reach));
          if (reach > k) strip(Math.min(m + over, reach), k);
        }
        B.box(r[0], r[1], top - 0.03, top + 0.13, D - k - 0.13, D - k + 0.13, cover);
      }, TURN[s]);
    }
  });
}

/** A few plain people: a robe, a head, a hat or hood. [x, y, z, robe, head]. */
export function people(b: Builder, list: [number, number, number, number, number?][]): void {
  return b.loose(() => {
    for (const [x, y, z, c, hat] of list) {
      b.cyl(0.23, 1.35, c, { at: [x, y, z], rTop: 0.15, segs: 6, ...Q });
      b.cyl(0.12, 0.26, 0xb98a68, { at: [x, y + 1.36, z], segs: 5, ...Q });
      if (hat !== undefined) b.cone(0.16, 0.16, hat, { at: [x, y + 1.56, z], segs: 5, ...Q });
    }
  });
}

/** A lit oil lamp hanging on a chain from `top`, with its pool of light on the floor at height `floor`. */
export function oilLamp(b: Builder, x: number, y: number, z: number, top: number, floor: number, r = 2.6): void {
  return b.loose(() => {
    b.box(0.025, top - y, 0.025, P.bronze, { at: [x, y, z], ...Q });
    b.cyl(0.1, 0.07, P.bronze, { at: [x, y - 0.06, z], segs: 6, rTop: 0.13, ...Q }).cone(0.05, 0.13, P.windowLit, { at: [x, y + 0.01, z + 0.08], segs: 4, ...Q });
    b.light([x, floor, z], r, 0xffbf7a);
  });
}
