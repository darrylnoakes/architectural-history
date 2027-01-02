import * as THREE from 'three';
import { P, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the Workshop and Mill lineage. Every stage is a different building, so nothing
 * here has to stay in place from one to the next. Small parts of one colour go into a `Bag` and
 * become one piece of the model: that is what keeps the mill and the refinery light.
 */

export type V = [number, number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];

type Put = { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean };

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): this { this.p.push(...a, ...b, ...c); return this; }
  quad(a: V, b: V, c: V, d: V): this { return this.tri(a, b, c).tri(a, c, d); }
  /** A box without its underside. */
  box(x: number, y: number, z: number, w: number, h: number, d: number): this {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    return this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
  }
  /** Anything turned: [radius, height] pairs from bottom to top, on the ground point x, z. */
  turn(x: number, z: number, prof: [number, number][], n = 8): this {
    const f = (r: number, y: number, i: number): V => [x + Math.sin((i / n) * Math.PI * 2) * r, y, z + Math.cos((i / n) * Math.PI * 2) * r];
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1];
      for (let i = 0; i < n; i++) {
        if (r0 > 0.001) this.tri(f(r0, y0, i), f(r0, y0, i + 1), f(r1, y1, i + 1));
        if (r1 > 0.001) this.tri(f(r0, y0, i), f(r1, y1, i + 1), f(r1, y1, i));
      }
    }
    return this;
  }
  /** An upright cylinder with a flat top. */
  cyl(x: number, y: number, z: number, r: number, h: number, n = 8, rTop = r): this {
    return this.turn(x, z, [[r, y], [rTop, y + h], [0, y + h]], n);
  }
  /** A straight bar with no ends, w across, between two points. */
  bar(a: V, c: V, w: number, h = w): this {
    const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
    const up = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const s = new THREE.Vector3().crossVectors(up, d).normalize().multiplyScalar(w / 2);
    const t = new THREE.Vector3().crossVectors(d, s).normalize().multiplyScalar(h / 2);
    const k = (p: V, i: number, j: number): V => [p[0] + s.x * i + t.x * j, p[1] + s.y * i + t.y * j, p[2] + s.z * i + t.z * j];
    const R: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [u, v] = R[i], [m, n] = R[(i + 1) % 4]; this.quad(k(a, u, v), k(a, m, n), k(c, m, n), k(c, u, v)); }
    return this;
  }
  put(b: Builder, color: number, o?: Put): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: Put): void {
  const B = new Bag();
  for (const x of list) B.box(...x);
  B.put(b, color, o);
}

/** Many bars of one colour in one piece: from, to, thickness. */
export function bars(b: Builder, list: readonly [V, V, number, number?][], color: number, o?: Put): void {
  const B = new Bag();
  for (const x of list) B.bar(...x);
  B.put(b, color, o);
}

/** A thin sheet of trodden or paved ground of any outline ([x, z] points), its top at `y`, with holes. */
export function ground(b: Builder, pts: [number, number][], color: number, o?: { holes?: [number, number][][]; y?: number; t?: number }): void {
  const t = o?.t ?? 0.05, y = o?.y ?? 0.05;
  const flip = (l: [number, number][]): [number, number][] => l.map(([x, z]) => [x, -z]);
  b.extrude(flip(pts), t, color, { at: [0, y - t / 2, 0], rot: [-Math.PI / 2, 0, 0], jitter: false, holes: o?.holes?.map(flip) });
}

/** Points of a circle, for a hole or a patch. */
export function ring(x: number, z: number, r: number, n = 14, wob = 0): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, q = r * (1 + wob * Math.sin(i * 2.7 + x));
    return [x + Math.sin(a) * q, z + Math.cos(a) * q];
  });
}

/** A heap of loose stuff: ash, chips, kankar, cotton. `sx`, `sz` stretch it. */
export function heap(b: Builder, x: number, z: number, r: number, h: number, color: number, o?: { sx?: number; sz?: number; n?: number; y?: number; jitter?: boolean }): void {
  return b.loose(() => {
    const n = o?.n ?? 9, y = o?.y ?? 0, B = new Bag();
    const f = (q: number, yy: number, i: number, k: number): V => {
      const a = ((i % n) / n) * Math.PI * 2, w = q * (1 + 0.14 * Math.sin((i % n) * 2.3 + k * 1.7 + x));
      return [x + Math.sin(a) * w * (o?.sx ?? 1), yy, z + Math.cos(a) * w * (o?.sz ?? 1)];
    };
    const T: [number, number][] = [[r, y], [r * 0.62, y + h * 0.62], [r * 0.22, y + h * 0.95]];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 2; k++) B.quad(f(T[k][0], T[k][1], i, k), f(T[k][0], T[k][1], i + 1, k), f(T[k + 1][0], T[k + 1][1], i + 1, k + 1), f(T[k + 1][0], T[k + 1][1], i, k + 1));
      B.tri(f(T[2][0], T[2][1], i, 2), f(T[2][0], T[2][1], i + 1, 2), [x, y + h, z]);
    }
    B.put(b, color, { jitter: o?.jitter });
  });
}

/** Scattered chips and lumps, as one piece: n of them round x, z. */
export function scatter(b: Builder, x: number, z: number, rx: number, rz: number, n: number, size: number, color: number, y = 0.05): void {
  return b.loose(() => {
    const B = new Bag();
    for (let i = 0; i < n; i++) {
      const a = i * 2.399, q = Math.sqrt((i + 0.5) / n), s = size * (0.55 + ((i * 7) % 5) * 0.18);
      const u = x + Math.sin(a) * q * rx, v = z + Math.cos(a) * q * rz;
      B.tri([u - s, y, v + s * 0.6], [u + s, y, v + s * 0.5], [u, y + s, v]).tri([u + s, y, v + s * 0.5], [u, y, v - s], [u, y + s, v]).tri([u, y, v - s], [u - s, y, v + s * 0.6], [u, y + s, v]);
    }
    B.put(b, color);
  });
}

/** A drift of smoke or steam leaning with the wind towards +X or -X. */
export function smoke(b: Builder, at: V, size: number, color: number = 0xb9b7b2, n = 4, dir: 1 | -1 = 1): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      b.blob(size * (0.5 + i * 0.28), tint(color, i * 0.02), {
        at: [at[0] + dir * size * i * i * 0.24, at[1] + size * (0.35 + i * 0.95), at[2] + (i % 2 ? 0.15 : -0.1) * size],
        stretch: [1.25, 0.85, 1], detail: 0, rotY: i * 1.3,
      });
    }
  });
}

/** A round pot with a neck, or a shallow dish (`dish`). */
export function pots(b: Builder, list: readonly V[], r: number, color: number, o?: { dish?: boolean; n?: number }): void {
  return b.loose(() => {
    const B = new Bag();
    for (const [x, y, z] of list) {
      if (o?.dish) B.turn(x, z, [[r * 0.6, y], [r, y + r * 0.5], [r * 0.85, y + r * 0.5], [0, y + r * 0.2]], o.n ?? 7);
      else B.turn(x, z, [[r * 0.4, y], [r, y + r * 0.75], [r * 0.85, y + r * 1.3], [r * 0.42, y + r * 1.6], [r * 0.6, y + r * 1.85], [0, y + r * 1.75]], o?.n ?? 7);
    }
    B.put(b, color);
  });
}

/** A row of round posts as one piece. */
export function posts(b: Builder, list: readonly [number, number][], h: number, r: number, color: number, o?: { y?: number; n?: number }): void {
  const B = new Bag();
  for (const [x, z] of list) B.cyl(x, o?.y ?? 0, z, r, h, o?.n ?? 6);
  B.put(b, color);
}

/** A roof of country tile: two slopes with rows of raised tile and a ridge, ridge along X. `at` is the plate centre. */
export function tileRoof(b: Builder, w: number, d: number, h: number, color: number, at: V, o?: { ov?: number; wall?: number; rib?: number }): void {
  const ov = o?.ov ?? 0.5, t = 0.14;
  b.gable(w, d, h, color, { at, overhang: ov, thick: t, wall: o?.wall });
  const half = d / 2, up = (t * Math.hypot(half, h)) / half, R: [V, V, number, number][] = [];
  const n = Math.round((w + ov * 2) / (o?.rib ?? 0.9));
  for (let i = 0; i <= n; i++) {
    const x = at[0] - w / 2 - ov + 0.08 + ((w + ov * 2 - 0.16) * i) / n;
    for (const s of [1, -1]) R.push([[x, at[1] + h + up, at[2]], [x, at[1] - (ov * h) / half + up, at[2] + s * (half + ov)], 0.14, 0.12]);
  }
  bars(b, R, tint(color, -0.05));
  b.box(w + ov * 2, 0.16, 0.34, tint(color, -0.07), { at: [at[0], at[1] + h + up - 0.04, at[2]] });
}

/** A plain well: a masonry ring with a dark disc of shade some way down it, never dug. */
export function wellHead(b: Builder, x: number, z: number, r: number, h: number, color: number): void {
  new Bag().turn(x, z, [[r + 0.35, 0], [r + 0.35, h], [r, h], [r, 0.12]], 14).put(b, color);
  new Bag().turn(x, z, [[r, 0.14], [0, 0.14]], 14).put(b, 0x2a2f2c, { jitter: false });
}

/** A lorry of the 1960s on, nose toward local +Z, about 7 m long: open body (`load`) or a tank (`tank`). */
export function lorry(b: Builder, cab: number, body: number, at: V, rotY: number, o?: { load?: number; tank?: boolean }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      boxes(b, [[0, 0.75, 2.7, 2.1, 1.75, 1.5], [0, 0.75, 3.75, 1.7, 0.9, 0.7]], cab, { jitter: false });
      b.box(1.8, 0.7, 0.05, P.windowDark, { at: [0, 1.7, 3.46], glow: false, jitter: false });
      if (o?.tank) b.log(1.1, 5, body, { at: [0, 0.95, -0.75], axis: 'z', segs: 10, jitter: false });
      else {
        boxes(b, [[-1.1, 0.9, -0.75, 0.08, 1.2, 5], [1.1, 0.9, -0.75, 0.08, 1.2, 5], [0, 0.9, 1.7, 2.2, 1.5, 0.08], [0, 0.9, -3.2, 2.2, 1.2, 0.08], [0, 0.85, -0.75, 2.2, 0.12, 5]], body, { jitter: false });
        if (o?.load !== undefined) b.box(2.0, 1.3, 4.6, o.load, { at: [0, 0.97, -0.75], jitter: false });
      }
      b.box(1.0, 0.25, 6.6, 0x26282a, { at: [0, 0.6, 0], jitter: false });
      for (const z of [2.8, -1.4, -2.5]) b.log(0.46, 2.1, 0x1d1d1f, { at: [0, 0, z], segs: 8, jitter: false });
    });
  });
}

/** A plain painted signboard: a colour, a band and a disc, never lettering. `at` is its bottom centre; it faces local +Z turned by rotY. */
export function sign(b: Builder, w: number, h: number, back: number, mark: number, at: V, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.box(w, h, 0.1, back, { jitter: false });
    boxes(b, [[w * 0.14, h * 0.52, 0.06, w * 0.55, h * 0.2, 0.02], [w * 0.05, h * 0.22, 0.06, w * 0.36, h * 0.12, 0.02]], mark, { jitter: false });
    b.panel(h * 0.6, 1, mark, { at: [-w * 0.33, h * 0.2, 0.05], facing: '+z', shape: 'circle', depth: 0.02 });
  });
}

/** Panels standing 6 cm off a wall as one piece: [x, y, z] bottom centre on the wall, width, height; all face one way. */
export function panes(b: Builder, list: readonly [V, number, number][], facing: '+z' | '-z' | '+x' | '-x', color: number, o?: Put & { out?: number }): void {
  const B = new Bag(), e = o?.out ?? 0.06, s = facing[0] === '+' ? 1 : -1;
  for (const [[x, y, z], w, h] of list) {
    if (facing[1] === 'z') B.box(x, y, z + (s * e) / 2, w, h, e);
    else B.box(x + (s * e) / 2, y, z, e, h, w);
  }
  B.put(b, color, o);
}

/** Windows in a wall: a frame, a pane and a cross bar, all in three pieces however many there are. */
export function windows(b: Builder, list: readonly [V, number, number][], facing: '+z' | '-z' | '+x' | '-x', frame: number): void {
  panes(b, list.map(([[x, y, z], w, h]) => [[x, y - 0.12, z], w + 0.24, h + 0.24]), facing, frame, { jitter: false });
  panes(b, list, facing, P.windowDark, { out: 0.085, jitter: false });
  panes(b, list.flatMap(([[x, y, z], w, h]) => [[[x, y + h * 0.62, z], w, 0.06], [[x, y, z], 0.06, h]] as [V, number, number][]), facing, frame, { out: 0.1, jitter: false });
}

/** A railway track along X on a gravel bed, broad-gauge or narrower. */
export function track(b: Builder, x0: number, x1: number, z: number, gauge = 1.0, step = 1.6): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, n = Math.round(L / step);
  b.box(L, 0.1, gauge + 1.7, tint(P.gravel, -0.12), { at: [xc, 0, z] });
  boxes(b, Array.from({ length: n }, (_, i) => [x0 + 0.8 + ((L - 1.6) * i) / (n - 1), 0.08, z, 0.24, 0.07, gauge + 0.9] as Bx), P.oakDark, { jitter: false });
  boxes(b, [1, -1].map((s) => [xc, 0.14, z + (s * gauge) / 2, L, 0.13, 0.08] as Bx), P.iron, { jitter: false });
}
