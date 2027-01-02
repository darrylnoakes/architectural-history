import * as THREE from 'three';
import { P, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the Tank, Stepwell and Ghat lineage.
 *
 * The rule of every stage here: the ground can only slope, so a cut (`b.dig`) starts 2 m behind the
 * face of the masonry, and a floor or paving with a hole in it (`floor`) covers those 2 m. The masonry
 * goes down past the bottom of the cut's mesh, and each sheet of water has a level stated in its file.
 */

export type V = [number, number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
/** x0, x1, z0, z1. */
export type Rect = [number, number, number, number];
export type Frame = (x: number, y: number, z: number) => V;

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): void { this.p.push(...a, ...b, ...c); }
  quad(a: V, b: V, c: V, d: V): void { this.tri(a, b, c); this.tri(a, c, d); }
  /** A box without its underside. */
  box([x, y, z, w, h, d]: Bx, f: Frame = (u, v, s) => [u, v, s]): void {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
    this.quad(f(x0, y, z1), f(x1, y, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y, z0), f(x0, y, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y, z1), f(x1, y, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y, z0), f(x0, y, z1), f(x0, y1, z1), f(x0, y1, z0));
  }
  put(b: Builder, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}

/** Turned by `a` about the vertical: local +z points outward from the origin on that side. */
export function turned(a: number, cx = 0, cz = 0): Frame {
  const c = Math.cos(a), s = Math.sin(a);
  return (x, y, z) => [cx + c * x + s * z, y, cz - s * x + c * z];
}

/** A level floor `t` thick, its top at `y`, with rectangular and round ([x, z, r]) holes in it (a rectangle 2 cm larger, to stand clear of the wall lining it). */
export function floor(b: Builder, [x0, x1, z0, z1]: Rect, y: number, t: number, color: number, rects: readonly Rect[] = [], rounds: readonly [number, number, number][] = [], jitter = true): void {
  const holes: [number, number][][] = rects.map(([a, c, d, e]) => [[a - 0.02, 0.02 - d], [c + 0.02, 0.02 - d], [c + 0.02, -e - 0.02], [a - 0.02, -e - 0.02]]);
  for (const [x, z, r] of rounds) holes.push(Array.from({ length: 12 }, (_, i) => [x + Math.sin((i / 12) * Math.PI * 2) * r, -z + Math.cos((i / 12) * Math.PI * 2) * r] as [number, number]));
  b.extrude([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]], t, color, { at: [0, y - t / 2, 0], rot: [-Math.PI / 2, 0, 0], holes, jitter });
}

/** Walkable strips round a rectangular hole. */
export function deckRing(b: Builder, [x0, x1, z0, z1]: Rect, [a0, a1, c0, c1]: Rect, y: number): void {
  const d = (p0: number, p1: number, q0: number, q1: number) => { if (p1 > p0 && q1 > q0) b.deck(p1 - p0, q1 - q0, y, { at: [(p0 + p1) / 2, 0, (q0 + q1) / 2] }); };
  d(x0, x1, c1, z1); d(x0, x1, z0, c0); d(x0, a0, c0, c1); d(a1, x1, c0, c1);
}

export function digRect(b: Builder, [x0, x1, z0, z1]: Rect, depth: number, color: number = P.mud, slope = 1.5): void {
  b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], depth, { slope, color });
}

/** A sheet of water, its surface at `y`. */
export function sheet(b: Builder, [x0, x1, z0, z1]: Rect, y: number, color: number): void {
  b.box(x1 - x0, 0.03, z1 - z0, color, { at: [(x0 + x1) / 2, y - 0.03, (z0 + z1) / 2], mat: 'glass', jitter: false });
}

/** A round pot with a neck. */
export function pot(b: Builder, r: number, at: V, color: number = P.terracotta, segs = 7): void {
  return b.loose(() => {
    b.lathe([[r * 0.35, 0], [r, r * 0.75], [r * 0.85, r * 1.3], [r * 0.42, r * 1.6], [r * 0.6, r * 1.85]], color, { at, segs });
  });
}

/** Rows of short strokes standing for an inscription (never letters), on a surface facing +z. */
export function strokes(b: Builder, w: number, h: number, rows: number, at: V, color: number): void {
  const B = new Bag();
  const n = Math.round((w * rows) / h / 0.7), s = w / n, k = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const x = at[0] - w / 2 + (i + 0.5) * s, y = at[1] + h - (j + 0.8) * k, hh = k * (0.35 + 0.3 * (((i * 7 + j * 5) % 4) / 3)), q = s * (i % 3 ? 0.16 : 0.32);
    B.quad([x - q, y, at[2]], [x + q, y, at[2]], [x + q, y + hh, at[2]], [x - q, y + hh, at[2]]);
  }
  B.put(b, color, { jitter: false });
}

/** A straw or cloth umbrella on a pole, as the ghat priests use. */
export function umbrella(b: Builder, r: number, h: number, at: V, color: number): void {
  return b.loose(() => {
    b.cyl(0.04, h, P.bamboo, { at, segs: 5 });
    b.cone(r, r * 0.42, color, { at: [at[0], at[1] + h - r * 0.3, at[2]], segs: 8 });
  });
}

/** A flat-bottomed plank boat L long, bow towards local +x, floating with the water at `at`'s level. */
export function boat(b: Builder, L: number, at: V, rotY: number, color: number, o?: { awning?: number }): void {
  return b.loose(() => {
    const W = L * 0.13;
    const S: [number, number, number, number][] = [[-L / 2, W * 0.45, 0.05, 0.62], [-L * 0.25, W, -0.25, 0.4], [L * 0.2, W, -0.25, 0.4], [L / 2, W * 0.12, 0.2, 0.85]];
    b.group({ at, rotY }, () => {
      const H = new Bag(), D = new Bag();
      for (let i = 0; i < 3; i++) {
        const [x, w, y, t] = S[i], [X, w2, y2, t2] = S[i + 1];
        for (const s of [1, -1]) H.quad([x, y, s * w * 0.6], [X, y2, s * w2 * 0.6], [X, t2, s * w2], [x, t, s * w]);
        H.quad([x, y, -w * 0.6], [X, y2, -w2 * 0.6], [X, y2, w2 * 0.6], [x, y, w * 0.6]);
        D.quad([x, t - 0.22, -w], [X, t2 - 0.22, -w2], [X, t2 - 0.22, w2], [x, t - 0.22, w]);
      }
      const [x, w, y, t] = S[0];
      H.quad([x, y, -w * 0.6], [x, y, w * 0.6], [x, t, w], [x, t, -w]);
      H.put(b, color);
      D.put(b, tint(P.pine, -0.1));
      if (o?.awning !== undefined) {
        const l = L * 0.34;
        boxes(b, [-1, 1].flatMap((s) => [-1, 1].map((k) => [s * l * 0.46 - L * 0.03, 0.2, k * W * 0.85, 0.06, 1.35, 0.06] as Bx)), P.bamboo);
        b.vault(W * 2, l, o.awning, { at: [-L * 0.03, 1.5, 0], axis: 'x', squash: 0.3, segs: 6 });
      }
    });
  });
}

/** A pillared kiosk like `b.chhatri` w across and h to the finial, drawn with 160 or 300 triangles whatever its size. */
export function kiosk(b: Builder, w: number, h: number, color: number, at: V, o?: { sides?: 4 | 8; dome?: number; bulb?: boolean; jitter?: boolean }): void {
  const n = o?.sides ?? 8, j = o?.jitter, k = 1 / Math.cos(Math.PI / n), r = w * 0.4;
  const dh = (o?.bulb ? 1.5 : 1.08) * r, y = h - dh - r * 0.2, beam = w * 0.08, pw = w * 0.085;
  const ring = (T: Bag, pr: [number, number][]) => {
    const p = (q: number, yy: number, i: number): V => [Math.sin(((i + 0.5) / n) * Math.PI * 2) * q * k, yy, Math.cos(((i + 0.5) / n) * Math.PI * 2) * q * k];
    for (let i = 0; i + 1 < pr.length; i++) for (let m = 0; m < n; m++) T.quad(p(pr[i][0], pr[i][1], m), p(pr[i][0], pr[i][1], m + 1), p(pr[i + 1][0], pr[i + 1][1], m + 1), p(pr[i + 1][0], pr[i + 1][1], m));
  };
  b.group({ at }, () => {
    const B = new Bag(), E = new Bag();
    ring(B, [[w / 2, 0], [w / 2, h * 0.05], [0.01, h * 0.05]]);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2, R = (w / 2 - pw) * k, f = turned(a);
      for (const [u0, v0, u1, v1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) B.quad(f(u0 * pw * 0.5, h * 0.05, R + v0 * pw * 0.5), f(u1 * pw * 0.5, h * 0.05, R + v1 * pw * 0.5), f(u1 * pw * 0.5, y - beam, R + v1 * pw * 0.5), f(u0 * pw * 0.5, y - beam, R + v0 * pw * 0.5));
    }
    ring(B, [[w * 0.36, y - beam], [w / 2 - pw * 0.3, y - beam], [w / 2 - pw * 0.3, y]]);
    ring(E, [[w * 0.47, y - w * 0.03], [w * 0.66, y - w * 0.12], [w * 0.66, y - w * 0.09], [w * 0.47, y], [0.01, y]]);
    const C = new Bag(), G = new Bag(), y0 = y + r * 0.2;
    ring(B, [[r * 1.02, y], [r * 1.02, y0], [r * 0.9, y0]]);
    ring(C, o?.bulb ? [[r * 0.92, y0], [r * 1.12, y0 + r * 0.42], [r * 0.92, y0 + r * 0.9], [r * 0.42, y0 + r * 1.28], [0.01, y0 + dh]] : [[r, y0], [r * 0.93, y0 + r * 0.42], [r * 0.62, y0 + r * 0.8], [0.01, y0 + dh]]);
    B.put(b, color, { jitter: j });
    E.put(b, tint(color, 0.03), { jitter: j });
    C.put(b, o?.dome ?? color, { jitter: j });
    // the finial: a drop on a point
    const g = r * 0.15, t = y0 + dh - r * 0.06;
    for (let i = 0; i < 4; i++) {
      const c = (q: number, yy: number, m: number): V => [Math.sin((m * Math.PI) / 2) * q, yy, Math.cos((m * Math.PI) / 2) * q];
      G.tri(c(g, t + g * 1.2, i), c(g, t + g * 1.2, i + 1), [0, t + g * 4, 0]);
      G.quad(c(g * 0.5, t, i), c(g * 0.5, t, i + 1), c(g, t + g * 1.2, i + 1), c(g, t + g * 1.2, i));
    }
    G.put(b, P.kalashGold, { jitter: j });
  });
}

/** Flat pointed arches on a wall, merged: [u, y, w, h] along the wall's local x, standing at local z. */
export function archFlats(T: Bag, list: readonly [number, number, number, number][], z: number, f: Frame = (x, y, s) => [x, y, s]): void {
  for (const [u, y, w, h] of list) {
    const s = h - w * 0.62, a = w / 2;
    const pts: [number, number][] = [[a, s], [a * 0.68, s + w * 0.4], [0, h], [-a * 0.68, s + w * 0.4], [-a, s]];
    T.quad(f(u - a, y, z), f(u + a, y, z), f(u + a, y + s, z), f(u - a, y + s, z));
    for (let i = 0; i < 4; i++) T.tri(f(u, y + s, z), f(u + pts[i][0], y + pts[i][1], z), f(u + pts[i + 1][0], y + pts[i + 1][1], z));
  }
}

/** A light arcade in one bag: `n` open arches in a wall len x h, its face at local z and its soffits `t` deep behind. `cusps` lobes a side of the crown (0 = plain pointed). */
export function lightArcade(T: Bag, len: number, h: number, n: number, z: number, t: number, o: { pier: number; crown: number; cusps?: number }, f: Frame = (x, y, s) => [x, y, s]): void {
  const bay = len / n, a = (bay - o.pier) / 2, s = o.crown - a * 0.95, half: [number, number][] = [[a, 0], [a, s]];
  const at = (q: number): [number, number] => [a * Math.cos(q * Math.PI * 0.5) ** 0.85, s + (o.crown - s) * Math.sin(q * Math.PI * 0.5)];
  const c = o.cusps ?? 0;
  if (!c) half.push(at(0.33), at(0.66));
  else for (let i = 0; i < c; i++) {
    const e = at((i + 0.5) / c), g = at((i + 1) / c);
    half.push([e[0] + a * 0.02, e[1] + a * 0.03]);
    if (i < c - 1) half.push([g[0] * 0.86, g[1] - (g[1] - s) * 0.1]);
  }
  half.push([0, o.crown]);
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + (i + 0.5) * bay;
    for (const m of [1, -1]) {
      T.quad(f(u + m * a, 0, z), f(u + (m * bay) / 2, 0, z), f(u + (m * bay) / 2, h, z), f(u + m * a, h, z));
      for (let k = 0; k + 1 < half.length; k++) {
        const [x0, y0] = half[k], [x1, y1] = half[k + 1];
        T.quad(f(u + m * x0, y0, z), f(u + m * x0, y0, z - t), f(u + m * x1, y1, z - t), f(u + m * x1, y1, z));
        if (k) T.quad(f(u + m * x0, y0, z), f(u + m * x1, y1, z), f(u + m * x1, h, z), f(u + m * x0, h, z));
      }
    }
  }
}
