import * as THREE from 'three';
import { P, curvedRoofHeight, bracketBandHeight, mix, tint, type Builder, type CurvedRoofOpts, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Shinto Shrine".
 *
 * `holyGround` (the rock and the big trees) is the same in every stage, from fixed numbers and with
 * no random positions, so it stays put while the halls come and go. `renewedPrecinct` is the shrine
 * of 1602, which the stages `momoyama-shrine` and `state-shrine` share.
 *
 * The plan, front (+Z) to back: torii at 26.5, gate at 18, dance stage at 8.5, worship hall at -4.5,
 * main hall inside its fence at -17, trees behind; the Buddhist buildings on the left (-X), the
 * priests on the right.
 */

export type Pt = [number, number];
const Q = { jitter: false as const };

/** A bag of triangles added as one piece. Everything is seen from both sides. */
export class Bag {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** Upright box without a bottom: 10 triangles. */
  box(x: number, y: number, z: number, w: number, h: number, d: number): void {
    const [a, b, c, e] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    const t = y + h;
    this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e]);
    this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c]);
    this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e]);
    this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c]);
    this.quad([a, t, e], [b, t, e], [b, t, c], [a, t, c]);
  }
  put(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

// ------------------------------------------------------------------ the rock and the grove

export const ROCK: Vec3 = [-11.6, 0, -21.6];
/** Height at which the straw rope goes round the rock. */
const ROPE_Y = 2.1;
const RINGS: [number, number][] = [[-0.3, 1.02], [1.0, 1.06], [ROPE_Y, 0.94], [3.4, 0.84], [4.5, 0.55]];
const WOBBLE = [1.0, 0.9, 1.06, 0.95, 1.08, 0.92, 1.0, 1.05, 0.88, 1.02];
const LEAN = 0.12;
const rockPoint = (i: number, k: number, grow = 1): Vec3 => {
  const [y, r] = RINGS[k];
  const a = (i / WOBBLE.length) * Math.PI * 2;
  const w = WOBBLE[(i + k) % WOBBLE.length] * r * grow;
  return [Math.sin(a) * 3.5 * w + y * LEAN, y, Math.cos(a) * 2.5 * w - y * 0.1];
};

/** A twisted straw rope along points, with tufts of straw and white strips hanging from it. */
export function rope(b: Builder, pts: Vec3[], o?: { r?: number; strips?: number; hang?: number; out?: number }): void {
  return b.loose(() => {
    const r = o?.r ?? 0.1;
    const out = o?.out ?? 0;
    const T = new Bag(), S = new Bag();
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
      const n: Pt = [-(q[2] - p[2]) / l, (q[0] - p[0]) / l];
      const sec = (v: Vec3): Vec3[] => [[v[0], v[1] + r, v[2]], [v[0] + n[0] * r, v[1], v[2] + n[1] * r], [v[0], v[1] - r, v[2]], [v[0] - n[0] * r, v[1], v[2] - n[1] * r]];
      const A = sec(p), B = sec(q);
      for (let j = 0; j < 4; j++) T.quad(A[j], A[(j + 1) % 4], B[(j + 1) % 4], B[j]);
      const m = o?.strips ?? 1;
      for (let k = 0; k < m; k++) {
        const t = (k + 0.5) / m;
        const c: Vec3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - r, p[2] + (q[2] - p[2]) * t];
        const d: Pt = [(q[0] - p[0]) / l, (q[2] - p[2]) / l];
        const at = (u: number, v: number, off: number): Vec3 => [c[0] + d[0] * u + n[0] * (off + v * out), c[1] - v, c[2] + d[1] * u + n[1] * (off + v * out)];
        const h = o?.hang ?? 0.55, w = h * 0.16;
        // a zigzag of three folds
        S.quad(at(-w, 0, 0), at(w, 0, 0), at(w, h * 0.4, 0.02), at(-w, h * 0.4, 0.02));
        S.quad(at(0, h * 0.33, 0.03), at(w * 2, h * 0.33, 0.03), at(w * 2, h * 0.72, 0.05), at(0, h * 0.72, 0.05));
        S.quad(at(w, h * 0.65, 0.06), at(w * 3, h * 0.65, 0.06), at(w * 3, h, 0.08), at(w, h, 0.08));
      }
    }
    T.put(b, P.reed);
    S.put(b, P.white);
  });
}

/** The great rock (iwakura), its companions and its rope. About 260 triangles. */
export function sacredRock(b: Builder): void {
  return b.lasting(() => {
    const n = WOBBLE.length;
    const T = new Bag();
    for (let k = 0; k + 1 < RINGS.length; k++) for (let i = 0; i < n; i++) T.quad(rockPoint(i, k), rockPoint((i + 1) % n, k), rockPoint((i + 1) % n, k + 1), rockPoint(i, k + 1));
    const top: Vec3 = [0.5, 5.0, -0.5];
    for (let i = 0; i < n; i++) T.tri(rockPoint(i, RINGS.length - 1), rockPoint((i + 1) % n, RINGS.length - 1), top);
    T.put(b, mix(P.ishigaki, P.ishigakiMoss, 0.35), { at: ROCK });
    const [x, , z] = ROCK;
    b.blob(1.7, P.ishigaki, { at: [x + 3.6, 0.35, z + 0.6], stretch: [1, 0.85, 0.8], detail: 1, rotY: 0.6, ...Q });
    b.blob(1.3, P.ishigakiMoss, { at: [x - 2.9, 0.3, z + 2.0], stretch: [1.1, 0.8, 0.9], detail: 0, rotY: 2, ...Q });
    b.blob(1.5, P.moss, { at: [x + 0.4, 4.35, z - 0.7], stretch: [1.1, 0.35, 0.8], detail: 0, rotY: 1, ...Q });
    b.group({ at: ROCK }, () => {
      const pts: Vec3[] = [];
      for (let i = 0; i <= n; i++) pts.push(rockPoint(i % n, 2, 1.05));
      rope(b, pts, { r: 0.13, hang: 0.8, out: 0.42 });
    });
    b.collider(7, 5, { at: ROCK });
  });
}

/** The old cedar with a rope round its trunk. */
export const SACRED_TREE: Vec3 = [10.2, 0, -23.2];

/** A Japanese cedar (sugi): a bare lower trunk and a narrow dark crown. About 85 triangles. */
export function sugi(b: Builder, x: number, z: number, h: number, turn: number, o?: { r?: number }): void {
  return b.lasting(() => {
    const r = o?.r ?? h * 0.024;
    b.cyl(r * 1.15, h * 0.5, P.bark, { at: [x, 0, z], rTop: r * 0.7, segs: 5, rotY: turn, ...Q });
    b.lathe(
      [[h * 0.03, h * 0.3], [h * 0.15, h * 0.34], [h * 0.09, h * 0.56], [h * 0.125, h * 0.55], [h * 0.06, h * 0.78], [h * 0.085, h * 0.77], [0, h]],
      tint(P.leafDark, ((turn * 37) % 5) * 0.012 - 0.03),
      { at: [x, 0, z], segs: 6, rotY: turn, ...Q },
    );
  });
}
/** An evergreen oak or chinquapin: a broad dark dome. */
function kashi(b: Builder, x: number, z: number, h: number, turn: number): void {
  return b.lasting(() => {
    b.cyl(h * 0.045, h * 0.5, P.bark, { at: [x, 0, z], rTop: h * 0.03, segs: 5, rotY: turn, ...Q });
    b.blob(h * 0.28, mix(P.leafDark, P.leaf, 0.3), { at: [x, h * 0.68, z], stretch: [1, 1.05, 1], rotY: turn, ...Q });
  });
}

const GROVE: [number, number, number, 's' | 'k'][] = [
  [-17.2, -27.2, 16, 's'], [-6.6, -27.0, 17.5, 's'], [-1.2, -27.4, 15, 's'], [4.4, -27.0, 17, 's'], [16.8, -27, 15.5, 's'],
  [-17.8, -14.5, 14, 's'], [17.6, -19.6, 14.5, 's'], [17.9, -13.2, 7.5, 'k'], [-17.6, 1.9, 12.5, 's'], [-17.0, 26.6, 13, 's'], [17.2, 25.6, 8, 'k'],
];

/** The rock, the roped cedar and the big trees: identical in every stage. About 1,500 triangles. */
export function holyGround(b: Builder): void {
  return b.lasting(() => {
    sacredRock(b);
    GROVE.forEach(([x, z, h, k], i) => (k === 's' ? sugi(b, x, z, h, i * 1.3) : kashi(b, x, z, h, i * 1.3)));
    // undergrowth at the edge of the wood
    for (const [x, z, r] of [[-15.6, -28.2, 1.1], [-8.8, -28.4, 0.9], [1.7, -28.2, 1.0], [7.2, -28.3, 1.2], [14.3, -28, 1.1], [18.2, -23.4, 1.0], [-18.6, -18.4, 0.9], [-18.7, -9.6, 0.8]]) b.blob(r, mix(P.leafDark, P.moss, 0.4), { at: [x, r * 0.45, z], stretch: [1.2, 0.8, 1], detail: 0, rotY: x, ...Q });
    const [x, , z] = SACRED_TREE;
    sugi(b, x, z, 21, 0.7, { r: 0.85 });
    const pts: Vec3[] = [];
    for (let i = 0; i <= 8; i++) pts.push([x + Math.sin((i / 8) * Math.PI * 2) * 1.0, 1.9, z + Math.cos((i / 8) * Math.PI * 2) * 1.0]);
    rope(b, pts, { r: 0.1, hang: 0.5, out: 0.12 });
    b.collider(2, 2, { at: SACRED_TREE });
  });
}

// ------------------------------------------------------------------ ground, fences, small things

/** A strip or patch of gravel. */
export function gravel(b: Builder, x: number, z: number, w: number, d: number, color: number = P.gravel, h = 0.04): void {
  b.box(w, h, d, color, { at: [x, 0, z], ...Q });
}

/**
 * A timber fence through points: posts, rails and pales (`pale` is their width and `gap` the space
 * between; `gap` 0 is close boarding). `cap` puts a little board roof on it.
 */
export function fence(b: Builder, runs: Pt[][], h: number, color: number, o?: { pale?: number; gap?: number; cap?: number; post?: number; y?: number }): void {
  const T = new Bag(), C = new Bag();
  const y0 = o?.y ?? 0;
  const pale = o?.pale ?? 0.12, gap = o?.gap ?? 0.16;
  for (const pts of runs) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const d: Pt = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
      const at = (u: number, y: number, off = 0): Vec3 => [p[0] + d[0] * u - d[1] * off, y0 + y, p[1] + d[1] * u + d[0] * off];
      if (gap <= 0) T.quad(at(0, 0.1), at(L, 0.1), at(L, h), at(0, h));
      else {
        const n = Math.round(L / (pale + gap));
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) * L) / n;
          T.quad(at(u - pale / 2, 0.15), at(u + pale / 2, 0.15), at(u + pale / 2, h), at(u - pale / 2, h));
        }
      }
      for (const y of [0.32, h * 0.8]) for (const s of [1, -1]) {
        T.quad(at(0, y, s * 0.05), at(L, y, s * 0.05), at(L, y + 0.12, s * 0.05), at(0, y + 0.12, s * 0.05));
        T.quad(at(0, y + 0.12, 0), at(L, y + 0.12, 0), at(L, y + 0.12, s * 0.05), at(0, y + 0.12, s * 0.05));
      }
      const m = Math.max(1, Math.round(L / (o?.post ?? 2)));
      for (let k = 0; k <= m; k++) {
        const c = at((L * k) / m, 0);
        T.box(c[0], y0, c[2], 0.17, h + 0.12, 0.17);
      }
      if (o?.cap !== undefined) for (const s of [1, -1]) C.quad(at(-0.15, h + 0.34), at(L + 0.15, h + 0.34), at(L + 0.15, h + 0.08, s * 0.4), at(-0.15, h + 0.08, s * 0.4));
      b.collider(Math.abs(q[0] - p[0]) + 0.2, Math.abs(q[1] - p[1]) + 0.2, { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2] });
    }
  }
  T.put(b, color);
  C.put(b, o?.cap ?? color);
}

/** A stone lantern of the shrine kind, 2 m high, coarser than the kit's: about 75 triangles. */
export function lantern(b: Builder, x: number, z: number, h = 2.1, lit = false, color: number = P.ishigaki): void {
  return b.lasting(() => {
    const u = h / 2;
    b.group({ at: [x, 0, z] }, () => {
      b.lathe([[0.36 * u, 0], [0.13 * u, 0.25 * u], [0.13 * u, 1.04 * u], [0.32 * u, 1.2 * u], [0.18 * u, 1.27 * u]], color, { segs: 5, ...Q });
      b.box(0.34 * u, 0.07 * u, 0.34 * u, color, { at: [0, 1.53 * u, 0], ...Q });
      b.box(0.3 * u, 0.28 * u, 0.3 * u, lit ? P.windowLit : P.black, { at: [0, 1.27 * u, 0], ...Q });
      b.lathe([[0.45 * u, 1.6 * u], [0.12 * u, 1.84 * u], [0, 2 * u]], color, { segs: 5, ...Q });
      if (lit) b.light([0, 0, 0], 2.6, 0xffb060);
    });
  });
}

/** The water basin (chozuya) where worshippers rinse hands and mouth: a stone trough, with four posts and a roof over it if `roof`. */
export function basin(b: Builder, at: Vec3, timber: number, roof?: number): void {
  b.group({ at }, () => {
    b.box(1.9, 0.65, 0.95, P.ishigaki, Q);
    b.box(1.6, 0.03, 0.65, P.water, { at: [0, 0.64, 0], mat: 'glass', ...Q });
    b.beam([-0.95, 0.78, 0.15], [0.95, 0.78, 0.15], 0.05, 0.05, P.bamboo, Q);
    for (const x of [-0.4, 0.1]) {
      b.beam([x, 0.83, 0.5], [x, 0.83, -0.2], 0.03, 0.03, P.hinoki, Q);
      b.box(0.11, 0.09, 0.11, P.hinoki, { at: [x, 0.79, -0.22], ...Q });
    }
    if (roof === undefined) return;
    const T = new Bag();
    for (const x of [-1.35, 1.35]) for (const z of [-0.95, 0.95]) {
      T.box(x, 0, z, 0.17, 2.3, 0.17);
      b.box(0.36, 0.12, 0.36, P.ishigaki, { at: [x, 0, z], ...Q });
    }
    for (const z of [-0.95, 0.95]) T.box(0, 2.3, z, 3.2, 0.2, 0.16);
    for (const x of [-1.35, 1.35]) T.box(x, 2.18, 0, 0.14, 0.18, 2.3);
    T.put(b, timber);
    plainRoof(b, { at: [0, 2.5, 0], w: 2.7, d: 1.9, rise: 1.0, overhang: 0.6, edge: 0.13, color: roof, under: timber, gable: timber, gableAt: 0.3, verge: 0.3, ridge: P.ibushiTileOld });
  });
}

/** A frog-leg strut (kaerumata), w wide: legs in `color` with a carved and painted panel between them. */
export function frogStrut(b: Builder, x: number, y: number, z: number, w: number, color: number, inner?: number): void {
  const h = w * 0.42;
  const pts: Pt[] = [[-0.5, 0], [0.5, 0], [0.47, 0.22], [0.3, 0.42], [0.17, 0.8], [0.17, 1], [-0.17, 1], [-0.17, 0.8], [-0.3, 0.42], [-0.47, 0.22]].map(([u, v]) => [u * w, v * h]);
  b.extrude(pts, 0.1, color, { at: [x, y, z], ...Q });
  if (inner !== undefined) {
    const ins: Pt[] = [[-0.36, 0.08], [0.36, 0.08], [0.24, 0.36], [0.1, 0.72], [-0.1, 0.72], [-0.24, 0.36]].map(([u, v]) => [u * w, v * h]);
    b.extrude(ins, 0.16, inner, { at: [x, y, z], ...Q });
  }
}

// ------------------------------------------------------------------ cheap roofs and posts

/** Upright round posts of six sides without ends, one piece: 12 triangles each. */
export function posts(b: Builder, pts: Pt[], r: number, y0: number, y1: number, color: number): void {
  const T = new Bag();
  for (const [x, z] of pts) for (let j = 0; j < 6; j++) {
    const p = (k: number, y: number): Vec3 => [x + Math.sin((k * Math.PI) / 3) * r, y, z + Math.cos((k * Math.PI) / 3) * r];
    T.quad(p(j, y0), p(j + 1, y0), p(j + 1, y1), p(j, y1));
  }
  T.put(b, color);
}

export interface PlainRoof {
  at: Vec3;
  /** Post lines, as for the kit's `curvedRoof`; the ridge runs along X unless `rotY` turns it. */
  w: number;
  d: number;
  rise: number;
  overhang: number;
  drop?: number;
  sag?: number;
  /** Depth of the bark or shingle edge. */
  edge: number;
  color: number;
  under: number;
  /** Colour of the gable; without it the roof is hipped to the ridge (or to a point if w = d). */
  gable?: number;
  /** Where the hips stop and the gable begins, as a fraction of the rise, and the overhang past it. */
  gableAt?: number;
  verge?: number;
  barge?: number;
  ridge?: number;
  /** Colour of tiled ridges down the hips. */
  hips?: number;
  rotY?: number;
}

/** A hip-and-gable or hipped roof with a thick edge and a level eave, in about 100 triangles: for the lesser halls. */
export function plainRoof(b: Builder, o: PlainRoof): void {
  const A = o.w / 2, C = o.d / 2, ov = o.overhang, sag = o.sag ?? 0.28, drop = o.drop ?? ov * 0.32;
  const yAt = (dist: number) => {
    if (dist >= C) return (-drop * (dist - C)) / ov + o.edge;
    const u = 1 - dist / C;
    return o.rise * ((1 - sag) * u + sag * u * u) + o.edge;
  };
  const uOf = (f: number) => (-(1 - sag) + Math.sqrt((1 - sag) ** 2 + 4 * sag * f)) / (2 * sag);
  const G = o.gable === undefined ? 0 : C * (1 - uOf(o.gableAt ?? 0.28));
  const R = new Bag(), E = new Bag(), S = new Bag(), W = new Bag(), H = new Bag();
  const low = o.gable === undefined ? [C + ov, C, C * 0.6, C * 0.25, 0] : [C + ov, C, (C + G) / 2, G];
  for (let i = 0; i + 1 < low.length; i++) {
    const [p, q] = [low[i], low[i + 1]];
    const [yp, yq, ap, aq] = [yAt(p), yAt(q), A + p - C, A + q - C];
    for (const s of [1, -1]) {
      R.quad([-ap, yp, s * p], [ap, yp, s * p], [aq, yq, s * q], [-aq, yq, s * q]);
      R.quad([s * ap, yp, -p], [s * ap, yp, p], [s * aq, yq, q], [s * aq, yq, -q]);
    }
  }
  // the edge and the boarded underside
  const [e, a, y] = [C + ov, A + ov, yAt(C + ov)];
  const yb = y - o.edge, i0 = 0.07;
  for (const s of [1, -1]) {
    E.quad([-a, y, s * e], [a, y, s * e], [a - i0, yb, s * (e - i0)], [-a + i0, yb, s * (e - i0)]);
    E.quad([s * a, y, -e], [s * a, y, e], [s * (a - i0), yb, e - i0], [s * (a - i0), yb, -e + i0]);
    S.quad([-a + i0, yb, s * (e - i0)], [a - i0, yb, s * (e - i0)], [A, 0, s * C], [-A, 0, s * C]);
    S.quad([s * (a - i0), yb, -e + i0], [s * (a - i0), yb, e - i0], [s * A, 0, C], [s * A, 0, -C]);
  }
  let top = A - C;
  if (o.gable !== undefined) {
    const g = A - (C - G), L = g + (o.verge ?? 0.5);
    top = L;
    const up = [G, G * 0.62, G * 0.28, 0];
    for (let i = 0; i + 1 < up.length; i++) for (const s of [1, -1]) {
      const [p, q] = [up[i], up[i + 1]];
      R.quad([-L, yAt(p), s * p], [L, yAt(p), s * p], [L, yAt(q), s * q], [-L, yAt(q), s * q]);
      for (const x of [L, -L]) {
        E.quad([x, yAt(p), s * p], [x, yAt(q), s * q], [x, yAt(q) - o.edge * 0.6, s * q], [x, yAt(p) - o.edge * 0.6, s * p]);
        const xb = x * (1 - 0.06 / L);
        H.quad([xb, yAt(p) - 0.05, s * p], [xb, yAt(q) - 0.05, s * q], [xb, yAt(q) - o.edge * 0.6 - 0.24, s * q], [xb, yAt(p) - o.edge * 0.6 - 0.24, s * p]);
      }
    }
    for (const x of [g, -g]) W.tri([x, yAt(G) - 0.05, G], [x, yAt(G) - 0.05, -G], [x, yAt(0) - 0.05, 0]);
  }
  const at = { at: o.at, rotY: o.rotY };
  if (o.hips !== undefined) {
    const N = new Bag();
    for (let i = 0; i + 1 < low.length; i++) for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const [p, q] = [low[i], low[i + 1]];
      const v = (dist: number, side: number, up: number): Vec3 => [sx * (A + dist - C) + sx * side * 0.1, yAt(dist) + up, sz * dist - sz * side * 0.1];
      N.quad(v(p, 1, 0), v(q, 1, 0), v(q, 0, 0.17), v(p, 0, 0.17));
      N.quad(v(p, -1, 0), v(q, -1, 0), v(q, 0, 0.17), v(p, 0, 0.17));
    }
    N.put(b, o.hips, at);
  }
  R.put(b, o.color, at);
  E.put(b, tint(o.color, 0.05), at);
  S.put(b, o.under, at);
  W.put(b, o.gable ?? o.under, at);
  H.put(b, o.barge ?? o.under, at);
  if (o.ridge !== undefined && top > 0.1) {
    const K = new Bag();
    K.box(0, yAt(0) - 0.08, 0, top * 2 + 0.1, 0.3, 0.26);
    for (const s of [1, -1]) K.box(s * (top + 0.02), yAt(0) - 0.1, 0, 0.12, 0.46, 0.36);
    K.put(b, o.ridge, at);
  }
}

/** The lopsided gabled roof of a small nagare hall as one curved slab: back eave, ridge, long front eave. About 70 triangles. */
export function flowSlab(b: Builder, len: number, line: Pt[], t: number, color: number, at: Vec3): void {
  const up: Pt[] = line.map(([z, y]) => [z, y + t]);
  b.extrude([...line, ...up.reverse()], len, color, { at, rotY: -Math.PI / 2, ...Q });
}

// ------------------------------------------------------------------ halls

export interface HondenOpts {
  at: Vec3;
  /** Width and depth of the core, its floor height and the height of its walls above the floor. */
  W: number;
  D: number;
  xs: number[];
  floor: number;
  wallH: number;
  rise: number;
  /** How far the front slope runs on beyond the ordinary eave. */
  front: number;
  timber: number;
  wall: number;
  door: number;
  rail: number;
  roof?: number;
  rafters?: number;
  /** Posts of the step canopy. */
  kohai: number[];
  /** Colours of the painted carving in the frog-leg struts; undefined for plain ones. */
  paint?: number[];
  /** Gilt fittings and black lacquer. */
  gilt?: boolean;
  steps?: number;
  /** Height of the stone podium (default 0.4); a high one gets stone steps in front. */
  podium?: number;
}

/** A nagare-zukuri main hall: raised floor, railed veranda on three sides, long front slope over the steps. */
export function honden(b: Builder, o: HondenOpts): void {
  const { W, D, floor, wallH, timber } = o;
  const X = W / 2, Z = D / 2;
  const base = o.podium ?? 0.4;
  const br = { size: 0.2, tiers: 1, perBay: 0, xs: o.xs, zs: [-Z, Z], corners: false, plate: true, beam: true };
  const bh = bracketBandHeight(br);
  const roof: CurvedRoofOpts = {
    form: 'xuanshan', edge: 0.3, overhang: 1.15, front: o.front, sag: 0.32, verge: 0.95, hips: false, segs: 3,
    ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.45, ridgeColor: P.ibushiTileOld, soffit: timber, rafters: o.rafters, barge: o.gilt ? P.lacquerBlack : timber, wall: o.wall, jitter: false,
  };
  b.group({ at: o.at }, () => {
    const pz = Z + 0.35 + o.front;
    b.box(W + 3.2, base, D + o.front + 3.0, P.ishigaki, { at: [0, 0, (o.front + 1.0) / 2], ...Q });
    if (base > 0.5) for (let i = 0; i < 3; i++) b.box(2.4, (base * (3 - i)) / 4, 0.34, P.ishigaki, { at: [0, 0, D / 2 + o.front + 2.17 + i * 0.32], ...Q });
    b.box(W + 0.7, 0.28, D + 0.7, P.shikkuiAged, { at: [0, base, 0], ...Q });
    b.group({ at: [0, base, 0] }, () => {
      b.box(W, 0.16, D, timber, { at: [0, floor - 0.16, 0], ...Q });
      posts(b, o.xs.flatMap((x) => [[x, -Z], [x, Z]] as Pt[]), 0.14, 0.28, floor + wallH, timber);
      gallery(b, W, D, 0.95, floor - 0.1, timber, o.rail, o.steps ?? 2, 0, [o.at[0], o.at[1] + base, o.at[2]]);
      // the screens that end the side verandas
      b.sym((s) => b.box(0.85, 1.5, 0.07, o.wall, { at: [s * (X + 0.5), floor - 0.1, -Z + 0.1], ...Q }));
      b.sym((s) => b.box(1.0, 0.1, 0.13, o.rail, { at: [s * (X + 0.5), floor + 1.4, -Z + 0.1], ...Q }));
      // walls: panels between the posts at the back and sides, doors in front
      const y = floor + 0.02;
      b.box(W, wallH, 0.08, o.wall, { at: [0, y, -Z], ...Q });
      b.sym((s) => b.box(0.08, wallH, D, o.wall, { at: [s * X, y, 0], ...Q }));
      const rails = new Bag();
      for (const yr of [floor + 0.02, floor + wallH * 0.68, floor + wallH - 0.24]) {
        const h = 0.17;
        rails.box(0, yr, Z, W + 0.34, h, 0.24);
        rails.box(0, yr, -Z, W + 0.34, h, 0.24);
        for (const s of [1, -1]) rails.box(s * X, yr, 0, 0.24, h, D + 0.34);
      }
      rails.put(b, timber);
      b.box(W, wallH * 0.32, 0.06, o.wall, { at: [0, floor + wallH * 0.68, Z], ...Q });
      for (let i = 0; i + 1 < o.xs.length; i++) {
        const w = o.xs[i + 1] - o.xs[i] - 0.26, cx = (o.xs[i] + o.xs[i + 1]) / 2;
        const dh = wallH * 0.68 - 0.2;
        b.lattice(w, dh, o.door, { at: [cx, floor + 0.19, Z - 0.02], facing: '+z', pattern: 'grid', cells: [5, 5], backing: o.gilt ? P.lacquerBlack : P.sugiBoard, lower: 0.25, ...Q });
        if (o.gilt) b.panel(0.16, 0.34, P.gold, { at: [cx, floor + 0.75, Z + 0.09], facing: '+z', depth: 0.03, ...Q });
      }
      // one-step brackets with frog-leg struts between them, front and sides
      bracketBlocks(b, o.xs, [-Z, Z], floor + wallH, bh, timber);
      b.box(W - 0.05, bh, D - 0.05, o.wall, { at: [0, floor + wallH, 0], ...Q });
      const inner = (i: number) => (o.paint ? o.paint[i % o.paint.length] : undefined);
      for (let i = 0; i + 1 < o.xs.length; i++) frogStrut(b, (o.xs[i] + o.xs[i + 1]) / 2, floor + wallH + 0.05, Z + 0.1, Math.min(0.85, bh / 0.44), timber, inner(i));
      b.curvedRoof(W, D, o.rise, o.roof ?? P.hiwada, { at: [0, floor + wallH + bh, 0], ...roof });
      // the step canopy: posts, a beam across them, struts on it, ties back to the hall
      const top = floor + wallH + bh + curvedRoofHeight(D, o.rise, pz, roof) - 0.3 - 0.14;
      const K = new Bag();
      for (const x of o.kohai) {
        K.box(x, 0, pz, 0.22, top - 0.5, 0.22);
        K.box(x, top - 0.5, pz, 0.4, 0.16, 0.4);
        K.box(x, top - 0.34, pz, 0.9, 0.14, 0.18);
        b.box(0.46, 0.14, 0.46, P.ishigaki, { at: [x, 0, pz], ...Q });
      }
      const kw = o.kohai[o.kohai.length - 1] - o.kohai[0];
      K.box(0, top - 0.88, pz, kw + 0.9, 0.24, 0.17);
      K.box(0, top - 0.2, pz, W + 0.5, 0.2, 0.2);
      K.put(b, timber);
      for (const x of [o.kohai[0], o.kohai[o.kohai.length - 1]]) {
        const mx = x > 0 ? X : -X;
        b.beam([x, top - 0.75, pz], [(x + mx) / 2, top - 0.25, (pz + Z) / 2], 0.14, 0.2, timber, Q);
        b.beam([(x + mx) / 2, top - 0.25, (pz + Z) / 2], [mx, floor + wallH - 0.15, Z], 0.14, 0.2, timber, Q);
      }
      if (o.kohai.length === 2) frogStrut(b, 0, top - 0.64, pz, 0.95, timber, inner(1));
      else for (let i = 0; i + 1 < o.kohai.length; i++) frogStrut(b, (o.kohai[i] + o.kohai[i + 1]) / 2, top - 0.64, pz, 0.8, timber, inner(i + 1));
      if (o.gilt) {
        for (const x of o.kohai) b.box(0.25, 0.2, 0.25, P.gold, { at: [x, 0.55, pz], ...Q });
        b.sym((s) => b.box(0.05, 0.18, 0.2, P.gold, { at: [s * (kw / 2 + 0.46), top - 0.85, pz], ...Q }));
      }
    });
  });
  b.collider(W + 2, D + 2, { at: o.at });
}

/** A side shrine (sessha): a one-bay nagare hall in little, on a stone. About 330 triangles. */
export function sideShrine(b: Builder, at: Vec3, timber: number, o?: { roof?: number; wall?: number; s?: number }): void {
  b.group({ at, scale: o?.s ?? 1 }, () => {
    b.box(2.5, 0.4, 3.0, P.ishigaki, { at: [0, 0, 0.35], ...Q });
    const T = new Bag();
    for (const x of [-0.7, 0.7]) for (const z of [-0.55, 0.55]) T.box(x, 0.4, z, 0.14, 2.15, 0.14);
    for (const x of [-0.7, 0.7]) T.box(x, 0.4, 1.45, 0.12, 1.5, 0.12);
    T.box(0, 1.76, 1.45, 1.7, 0.14, 0.12);
    T.box(0, 0.98, 0.15, 1.8, 0.1, 1.75);
    T.box(0, 0.7, 1.15, 1.0, 0.09, 0.28);
    T.box(0, 2.35, 0.55, 1.7, 0.16, 0.16);
    T.box(0, 2.35, -0.55, 1.7, 0.16, 0.16);
    T.put(b, timber);
    b.box(1.36, 1.4, 1.06, o?.wall ?? timber, { at: [0, 1.08, 0], ...Q });
    b.panel(0.9, 1.15, tint(timber, -0.1), { at: [0, 1.12, 0.55], facing: '+z', depth: 0.05, ...Q });
    b.panel(0.05, 1.15, P.gold, { at: [0, 1.12, 0.61], facing: '+z', depth: 0.02, ...Q });
    // the roof, its bargeboards, the gables
    const line: Pt[] = [[-1.05, 2.32], [-0.55, 2.58], [-0.2, 3.05], [0, 3.42], [0.2, 3.05], [0.55, 2.62], [1.1, 2.26], [1.85, 1.94]];
    flowSlab(b, 2.2, line, 0.17, o?.roof ?? P.hiwada, [0, 0, 0]);
    flowSlab(b, 2.08, line.map(([z, y]) => [z * 0.97, y - 0.11] as Pt), 0.12, timber, [0, 0, 0]);
    b.extrude([[-0.52, 2.45], [0.52, 2.45], [0, 3.3]], 1.36, o?.wall ?? timber, { rotY: -Math.PI / 2, ...Q });
    b.box(2.26, 0.2, 0.24, tint(timber, -0.12), { at: [0, 3.52, 0], ...Q });
  });
  b.collider(2.2, 2.4, { at });
}

/** A one-step bracket band in little: a block and a cross-arm on every post and a beam on top, 20 triangles a set. */
export function bracketBlocks(b: Builder, xs: number[], zs: number[], y: number, h: number, color: number): void {
  const T = new Bag();
  const [x0, x1, z0, z1] = [xs[0], xs[xs.length - 1], zs[0], zs[zs.length - 1]];
  const set = (x: number, z: number, alongX: boolean) => {
    T.box(x, y, z, 0.26, h * 0.45, 0.26);
    T.box(x, y + h * 0.4, z, alongX ? 0.85 : 0.2, h * 0.32, alongX ? 0.2 : 0.85);
  };
  for (const z of [z0, z1]) for (const x of xs) set(x, z, true);
  for (const x of [x0, x1]) for (const z of zs) if (z !== z0 && z !== z1) set(x, z, false);
  for (const z of [z0, z1]) T.box(0, y + h * 0.7, z, x1 - x0 + 0.5, h * 0.3, 0.2);
  for (const x of [x0, x1]) T.box(x, y + h * 0.7, 0, 0.2, h * 0.3, z1 - z0 + 0.5);
  T.put(b, color);
}

/**
 * A boarded walk with a railing along the front and sides of a w × d hall, its floor at y; open for `gap` in the middle, with steps.
 * `origin` is where the group it is drawn in stands in the building's frame: the walkable deck does not follow a group.
 */
export function gallery(b: Builder, w: number, d: number, depth: number, y: number, color: number, rail: number | undefined, gap: number, foot = 0, origin: Vec3 = [0, 0, 0]): void {
  const F = new Bag(), R = new Bag();
  const [X, Z] = [w / 2 + depth, d / 2 + depth];
  F.box(0, y - 0.14, Z - depth / 2, 2 * X, 0.14, depth);
  for (const s of [1, -1]) {
    F.box(s * (X - depth / 2), y - 0.14, 0, depth, 0.14, d);
    for (let i = 0; i < 4; i++) F.box(s * (X - 0.12) * (1 - (i * 2) / 7), foot, Z - 0.12, 0.13, y - 0.14 - foot, 0.13);
    F.box(s * (X - 0.12), foot, -d / 2 + 0.1, 0.13, y - 0.14 - foot, 0.13);
    if (rail === undefined) continue;
    for (const h of [0.08, 0.32, 0.56]) {
      R.box((s * (X + gap / 2)) / 2, y + h, Z - 0.08, X - gap / 2 + 0.15, 0.06, 0.06);
      R.box(s * (X - 0.08), y + h, depth / 2, 0.06, 0.06, d + depth + 0.15);
    }
    for (const x of [gap / 2, (X + gap / 2) / 2, X - 0.08]) R.box(s * x, y, Z - 0.08, 0.09, 0.66, 0.09);
    for (const z of [0, -d / 2]) R.box(s * (X - 0.08), y, z, 0.09, 0.66, 0.09);
  }
  const n = 4;
  for (let i = 0; i < n; i++) F.box(0, foot, Z + 0.15 + i * 0.3, gap, (y - foot) * (1 - (i + 1) / (n + 1)), 0.32);
  F.put(b, color);
  R.put(b, rail ?? color);
  b.deck(2 * X, 2 * Z - depth, origin[1] + y, { at: [origin[0], 0, origin[2] + depth / 2] });
}

/** An open hall: posts, a low floor and a roof, no walls (worship hall or dance stage). */
export function openHall(b: Builder, o: { at: Vec3; xs: number[]; zs: number[]; floor: number; h: number; timber: number; rail?: number; roof: (at: Vec3, w: number, d: number) => void; steps?: ('+z' | '-z')[] }): void {
  const W = o.xs[o.xs.length - 1] - o.xs[0], D = o.zs[o.zs.length - 1] - o.zs[0];
  b.group({ at: o.at }, () => {
    b.box(W + 1.5, 0.15, D + 1.5, P.ishigaki, Q);
    b.group({ at: [0, 0.15, 0] }, () => {
      b.raisedFloor(W, D, o.floor, o.timber, { square: true, r: 0.12, stones: P.ishigaki, postsTo: o.floor + o.h, xs: o.xs, zs: o.zs, ...Q });
      const T = new Bag();
      for (const y of [o.floor + o.h - 0.22, o.floor + o.h * 0.72]) {
        const t = y > o.floor + o.h * 0.8 ? 0.22 : 0.13;
        for (const z of [o.zs[0], o.zs[o.zs.length - 1]]) T.box(0, y, z, W + 0.4, t, 0.18);
        for (const x of [o.xs[0], o.xs[o.xs.length - 1]]) T.box(x, y, 0, 0.18, t, D + 0.4);
      }
      if (o.rail !== undefined) for (const y of [0.18, 0.5]) for (const x of [o.xs[0], o.xs[o.xs.length - 1]]) T.box(x, o.floor + y, 0, 0.07, 0.07, D);
      T.put(b, o.timber);
      for (const s of o.steps ?? ['+z']) for (let i = 0; i < 2; i++) b.box(1.7, (o.floor * (i + 1)) / 3, 0.36, o.timber, { at: [0, 0, (s === '+z' ? 1 : -1) * (D / 2 + 0.6 - i * 0.34)], ...Q });
      o.roof([0, o.floor + o.h, 0], W, D);
    });
  });
}

/** The two-storey gate (romon): one roof only, above; a railed balcony marks the upper storey. */
export function romon(b: Builder, o: { at: Vec3; timber: number; wall: number; rail: number; roof: 'thatch' | 'bark'; bars: number }): void {
  const xs = [-3.1, -1.35, 1.35, 3.1], zs = [-1.7, 0, 1.7];
  const W = 6.2, D = 3.4, h1 = 3.3;
  b.group({ at: o.at }, () => {
    b.box(W + 1.6, 0.2, D + 1.6, P.ishigaki, Q);
    posts(b, xs.flatMap((x) => zs.map((z) => [x, z] as Pt)), 0.18, 0.2, 0.2 + h1, o.timber);
    const T = new Bag();
    for (const y of [h1 - 0.1, h1 * 0.76]) {
      for (const z of zs) if (z || y > 3) T.box(0, y, z, W + 0.5, 0.24, 0.2);
      for (const x of xs) T.box(x, y, 0, 0.18, 0.24, D + 0.4);
    }
    T.box(0, 2.75, 0, W, 0.2, 0.2);
    T.put(b, o.timber);
    // the side bays are closed by a wall on the middle line and hold the guardian archers behind bars
    b.sym((s) => {
      b.box(1.75, h1 - 0.1, 0.08, o.wall, { at: [s * 2.22, 0.2, 0], ...Q });
      b.box(0.08, h1 - 0.1, D / 2, o.wall, { at: [s * 3.1, 0.2, 0.85], ...Q });
      b.lattice(1.4, 1.5, o.bars, { at: [s * 2.22, 0.75, 1.7], facing: '+z', pattern: 'bars', cells: [7, 1], backing: null, ...Q });
      b.box(1.5, 0.55, 0.12, o.timber, { at: [s * 2.22, 0.25, 1.7], ...Q });
      // a seated archer in court dress
      b.lathe([[0.62, 0.55], [0.5, 0.85], [0.26, 1.05], [0.34, 1.5], [0.12, 1.72]], s > 0 ? P.norenIndigo : P.templeRed, { at: [s * 2.22, 0, 0.75], segs: 7, ...Q });
      b.box(0.24, 0.28, 0.24, P.shikkuiAged, { at: [s * 2.22, 1.7, 0.78], ...Q });
      b.box(0.28, 0.2, 0.28, P.black, { at: [s * 2.22, 1.95, 0.74], ...Q });
      b.box(1.3, 0.35, 1.2, o.timber, { at: [s * 2.22, 0.2, 0.75], ...Q });
      // the open door leaves
      b.box(0.08, 2.3, 1.25, o.timber, { at: [s * 1.25, 0.4, -0.72], ...Q });
    });
    // brackets carry the balcony
    const y2 = h1 + 0.4;
    bracketBlocks(b, xs, [-1.7, 1.7], y2 - 0.02, 0.3, o.timber);
    bracketBlocks(b, xs.map((x) => x * 1.14), [-2.1, 2.1], y2 + 0.24, 0.36, o.timber);
    b.box(W + 1.6, 0.16, D + 1.6, o.timber, { at: [0, y2 + 0.6, 0], ...Q });
    const B = new Bag();
    for (const y of [0.1, 0.34, 0.58]) for (const s of [1, -1]) {
      B.box(0, y2 + 0.76 + y, s * (D / 2 + 0.7), W + 1.8, 0.07, 0.07);
      B.box(s * (W / 2 + 0.7), y2 + 0.76 + y, 0, 0.07, 0.07, D + 1.8);
    }
    for (const x of [-3.8, -1.3, 1.3, 3.8]) for (const s of [1, -1]) B.box(x, y2 + 0.76, s * (D / 2 + 0.7), 0.1, 0.68, 0.1);
    for (const s of [1, -1]) B.box(s * 3.8, y2 + 0.76, 0, 0.1, 0.68, 0.1);
    B.put(b, o.rail);
    const y3 = y2 + 0.74, h2 = 2.05;
    b.box(W - 0.4, h2, D - 0.4, o.wall, { at: [0, y3, 0], ...Q });
    posts(b, xs.flatMap((x) => [-1.52, 1.52].map((z) => [x * 0.935, z] as Pt)), 0.14, y3, y3 + h2, o.timber);
    const R = new Bag();
    for (const y of [y3 + 0.05, y3 + h2 - 0.2]) for (const z of [-1.5, 1.5]) R.box(0, y, z, W, 0.18, 0.2);
    for (const y of [y3 + 0.05, y3 + h2 - 0.2]) for (const x of [-2.9, 2.9]) R.box(x, y, 0, 0.2, 0.18, D);
    R.box(0, y3 + 0.1, 1.5, 1.5, 1.45, 0.14);
    R.box(0, y3 + 0.1, -1.5, 1.5, 1.45, 0.14);
    R.put(b, o.timber);
    for (const z of [1, -1]) b.sym((s) => b.panel(1.2, 0.85, tint(o.bars, 0.03), { at: [s * 2.05, y3 + 0.45, z * 1.5], facing: z > 0 ? '+z' : '-z', depth: 0.05, ...Q }));
    const y4 = y3 + h2;
    if (o.roof === 'bark') bracketBlocks(b, xs.map((x) => x * 0.935), [-1.5, 1.5], y4, 0.36, o.timber);
    else b.box(W - 0.3, 0.36, D - 0.3, o.timber, { at: [0, y4, 0], ...Q });
    if (o.roof === 'thatch') b.thatchRoof(W - 0.4, D - 0.4, 2.05, P.kayaThatchOld, { at: [0, y4 + 0.36, 0], form: 'irimoya', overhang: 0.95, thick: 0.38, ridge: 'boards', wall: o.timber, ...Q });
    else plainRoof(b, { at: [0, y4 + 0.36, 0], w: W - 0.4, d: D - 0.4, rise: 2.2, overhang: 1.5, drop: 0.42, edge: 0.26, color: P.hiwada, under: o.timber, gable: o.wall, gableAt: 0.28, verge: 0.6, ridge: P.ibushiTileOld });
  });
  b.sym((s) => b.collider(1.8, 3.6, { at: [o.at[0] + s * 2.25, 0, o.at[2]] }));
}

// ------------------------------------------------------------------ the Buddhist buildings

/** The square Buddhist hall: a hipped roof, a deep front bay, white walls between posts. */
export function buddhistHall(b: Builder, o: { at: Vec3; timber: number; wall: number; roof: 'bark' | 'tile' }): void {
  const xs = [-3.3, -1.2, 1.2, 3.3], D = 6.0, H = 2.9;
  b.group({ at: o.at }, () => {
    b.box(8.6, 0.45, 8.0, P.ishigaki, Q);
    b.box(2.6, 0.24, 0.8, P.ishigaki, { at: [0, 0, 4.3], ...Q });
    b.group({ at: [0, 0.45, 0] }, () => {
      posts(b, [...xs.flatMap((x) => [[x, -3], [x, 3]] as Pt[]), ...[-1, 1].flatMap((z) => [[-3.3, z], [3.3, z]] as Pt[])], 0.16, 0, H, o.timber);
      b.box(6.5, H, 0.08, o.wall, { at: [0, 0, -3], ...Q });
      b.sym((s) => b.box(0.08, H, D, o.wall, { at: [s * 3.3, 0, 0], ...Q }));
      b.box(6.5, H * 0.3, 0.08, o.wall, { at: [0, H * 0.7, 3], ...Q });
      const T = new Bag();
      for (const y of [0.08, H * 0.68, H - 0.2]) {
        for (const z of [-3, 3]) T.box(0, y, z, 7.0, 0.2, 0.22);
        for (const s of [1, -1]) T.box(s * 3.3, y, 0, 0.22, 0.2, 6.4);
      }
      T.put(b, o.timber);
      for (const x of [-2.25, 2.25]) b.lattice(1.8, H * 0.6, o.timber, { at: [x, 0.28, 2.98], facing: '+z', pattern: 'grid', cells: [7, 6], backing: P.sugiBoard, ...Q });
      b.sym((s) => b.box(1.02, H * 0.6, 0.08, tint(o.timber, -0.05), { at: [s * 0.54, 0.28, 2.98], ...Q }));
      bracketBlocks(b, xs, [-3, -1, 1, 3], H, 0.36, o.timber);
      b.box(6.5, 0.36, 5.9, o.wall, { at: [0, H, 0], ...Q });
      const bark = o.roof === 'bark';
      plainRoof(b, { at: [0, H + 0.36, 0], w: 6.6, d: 6, rise: 2.7, overhang: 1.35, edge: bark ? 0.26 : 0.12, color: bark ? P.hiwada : P.ibushiTile, under: o.timber, ridge: P.ibushiTileOld, hips: bark ? undefined : P.ibushiTileOld });
    });
  });
  b.collider(7, 6.4, { at: o.at });
}

/** A tahoto: a square lower storey, a white plaster dome, a round neck and a square roof with a bronze spire. About 10.5 m. */
export function tahoto(b: Builder, o: { at: Vec3; timber: number; wall: number; bark?: boolean }): void {
  const w = 3.9, H = 2.7;
  b.group({ at: o.at }, () => {
    b.box(5.8, 0.5, 5.8, P.ishigaki, Q);
    b.box(1.6, 0.25, 0.5, P.ishigaki, { at: [0, 0, 3.1], ...Q });
    b.group({ at: [0, 0.5, 0] }, () => {
      const xs = [-w / 2, -0.65, 0.65, w / 2];
      b.box(w - 0.1, H, w - 0.1, o.wall, Q);
      posts(b, xs.flatMap((x) => xs.filter((z) => Math.abs(x) > 1 || Math.abs(z) > 1).map((z) => [x, z] as Pt)), 0.13, 0, H, o.timber);
      const T = new Bag();
      for (const y of [0.05, H * 0.72, H - 0.18]) {
        for (const s of [1, -1]) {
          T.box(0, y, (s * w) / 2, w + 0.3, 0.18, 0.18);
          T.box((s * w) / 2, y, 0, 0.18, 0.18, w + 0.3);
        }
      }
      for (const s of [1, -1]) {
        T.box(0, 0.2, s * (w / 2 - 0.01), 1.1, H * 0.62, 0.12);
        T.box(s * (w / 2 - 0.01), 0.2, 0, 0.12, H * 0.62, 1.1);
      }
      T.put(b, o.timber);
      bracketBlocks(b, [-w / 2, 0, w / 2], [-w / 2, 0, w / 2], H - 0.02, 0.34, o.timber);
      const col = o.bark ? P.hiwada : P.ibushiTile;
      const tile = o.bark ? { edge: 0.2, color: col, under: o.timber } : { edge: 0.1, color: col, under: o.timber, hips: P.ibushiTileOld };
      plainRoof(b, { at: [0, H + 0.3, 0], w, d: w, rise: 1.3, overhang: 1.3, ...tile });
      // the dome, the neck with its railing, and the ring of brackets
      b.dome(1.5, P.shikkui, { at: [0, H + 1.0, 0], squash: 0.6, segs: 10, ...Q });
      b.cyl(1.0, 1.5, o.wall, { at: [0, H + 1.6, 0], segs: 12, ...Q });
      b.lathe([[1.3, H + 1.85], [1.3, H + 2.0], [1.0, H + 2.0]], o.timber, { segs: 8, ...Q });
      b.lathe([[1.28, H + 2.25], [1.28, H + 2.32]], o.timber, { segs: 8, ...Q });
      const N = new Bag();
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        N.box(Math.sin(a) * 1.0, H + 1.9, Math.cos(a) * 1.0, 0.13, 0.95, 0.13);
      }
      N.put(b, o.timber);
      b.lathe([[1.02, H + 2.75], [1.25, H + 2.9], [1.25, H + 3.0], [1.55, H + 3.15], [1.55, H + 3.35], [1.0, H + 3.4]], o.timber, { segs: 8, rotY: Math.PI / 8, ...Q });
      plainRoof(b, { at: [0, H + 3.45, 0], w: 2.9, d: 2.9, rise: 1.6, overhang: 1.35, ...tile });
      b.box(0.6, 0.35, 0.6, P.bronze, { at: [0, H + 5.1, 0], ...Q });
      b.cyl(0.05, 2.3, P.bronze, { at: [0, H + 5.4, 0], segs: 5, ...Q });
      for (let i = 0; i < 5; i++) b.cyl(0.24 - i * 0.025, 0.06, P.bronze, { at: [0, H + 5.75 + i * 0.26, 0], segs: 5, ...Q });
      b.sphere(0.13, P.bronze, { at: [0, H + 7.65, 0], segs: 6, ...Q });
    });
  });
  b.collider(4.4, 4.4, { at: o.at });
}

/** A temple bell in an open frame of four leaning posts, under a gabled roof. */
export function bellTower(b: Builder, o: { at: Vec3; timber: number; roof: number }): void {
  b.group({ at: o.at }, () => {
    b.box(4.0, 0.7, 4.0, P.ishigaki, Q);
    b.box(1.2, 0.35, 0.5, P.ishigaki, { at: [0, 0, 2.2], ...Q });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam([x * 1.45, 0.7, z * 1.45], [x * 1.2, 3.5, z * 1.2], 0.24, 0.24, o.timber, Q);
    const T = new Bag();
    for (const s of [1, -1]) {
      T.box(0, 3.35, s * 1.2, 3.3, 0.24, 0.2);
      T.box(s * 1.2, 3.35, 0, 0.2, 0.24, 3.3);
      T.box(0, 1.25, s * 1.38, 2.8, 0.14, 0.12);
      T.box(s * 1.38, 1.25, 0, 0.12, 0.14, 2.8);
    }
    T.box(0, 3.4, 0, 2.6, 0.26, 0.26);
    T.put(b, o.timber);
    b.lathe([[0.5, 1.75], [0.52, 1.85], [0.47, 2.2], [0.42, 2.8], [0.3, 3.02], [0, 3.1]], P.bronze, { segs: 10, ...Q });
    b.cyl(0.05, 0.35, P.bronze, { at: [0, 3.08, 0], segs: 5, ...Q });
    b.log(0.1, 1.5, P.hinokiAged, { at: [0, 1.9, 1.35], axis: 'z', segs: 6, ...Q });
    b.beam([0, 2.1, 0.9], [0, 3.4, 0.9], 0.03, 0.03, P.reed, Q);
    b.beam([0, 2.1, 1.7], [0, 3.6, 1.25], 0.03, 0.03, P.reed, Q);
    plainRoof(b, { at: [0, 3.55, 0], w: 2.6, d: 2.6, rise: 1.5, overhang: 1.0, edge: 0.18, color: o.roof, under: o.timber, gable: o.timber, gableAt: 0.35, verge: 0.3, ridge: P.ibushiTileOld });
  });
  b.collider(4, 4, { at: o.at });
}

// ------------------------------------------------------------------ the shrine of 1602 (momoyama-shrine and state-shrine)

export const HONDEN_AT: Vec3 = [0, 0, -17.6];
export const GATE_AT: Vec3 = [0, 0, 18];
export const STAGE_AT: Vec3 = [0, 0, 8.6];

const vermilion = mix(P.shuNuri, P.lacquerRed, 0.25);

/** What the shrine of 1602 and the shrine of 1915 have in common, built from the same numbers. */
export function renewedPrecinct(b: Builder): void {
  holyGround(b);
  gravel(b, 0, 22.6, 4.6, 14.4, P.gravel);
  gravel(b, 0, 4, 13, 21, mix(P.rakedGravel, P.gravel, 0.5), 0.05);

  // the main hall in its fence
  honden(b, {
    at: HONDEN_AT, W: 5.8, D: 3.3, xs: [-2.9, -1.0, 1.0, 2.9], floor: 1.35, wallH: 2.45, rise: 2.45, front: 2.1, kohai: [-1.5, 1.5], steps: 2.4,
    timber: P.lacquerBlack, wall: P.gold, door: vermilion, rail: vermilion, paint: [P.totanBlue, P.sloganRed, P.cladGreen], gilt: true, podium: 1.0,
  });
  // the carved and painted panels under the eaves and on the side walls: flowers and birds
  b.group({ at: [HONDEN_AT[0], 1.0 + 1.35, HONDEN_AT[2]] }, () => {
    const cols = [P.cladGreen, P.white, P.sloganRed, P.totanBlue, P.cladGreen, P.pinkWash];
    b.sym((s) => {
      for (const z of [-0.8, 0.8]) {
        b.panel(1.15, 1.1, tint(P.lacquerRed, -0.02), { at: [s * 2.95, 0.4, z], facing: s > 0 ? '+x' : '-x', depth: 0.03, ...Q });
        carving(b, [s * 3.0, 0.5, z], s > 0 ? '+x' : '-x', 1.0, 0.9, cols, z > 0 ? 0 : 2);
      }
    });
    for (let i = 0; i < 3; i++) carving(b, [[-1.95, 0, 1.95][i], 1.86, 1.7], '+z', 1.4, 0.34, cols, i);
    for (let i = 0; i < 3; i++) carving(b, [[-1.95, 0, 1.95][i], 0.4, -1.7], '-z', 1.3, 0.9, cols, i + 1);
  });
  const fx = 6.1, zf = -11.4, zb = -21.6;
  fence(b, [[[-1.3, zf], [-fx, zf], [-fx, zb], [fx, zb], [fx, zf], [1.3, zf]]], 1.5, vermilion, { cap: P.hiwada, gap: 0.3, pale: 0.14 });
  // a small gate in the fence
  b.sym((s) => b.box(0.2, 2.6, 0.2, vermilion, { at: [s * 1.3, 0, zf], ...Q }));
  b.box(3.0, 0.18, 0.2, vermilion, { at: [0, 2.5, zf], ...Q });
  b.curvedRoof(2.6, 0.6, 0.6, P.hiwada, { at: [0, 2.68, zf], form: 'xuanshan', ridge: 'x', overhang: 0.5, verge: 0.4, sag: 0.2, segs: 2, hips: false, edge: 0.12, ridgeEnds: 'none', ridgeH: 0.14, ridgeW: 0.16, wall: vermilion, ...Q });

  sideShrine(b, [9.3, 0, -14.6], vermilion, { wall: P.shikkui });
  sideShrine(b, [12.9, 0, -14.6], vermilion, { wall: P.shikkui });

  romon(b, { at: GATE_AT, timber: vermilion, wall: P.shikkui, rail: vermilion, roof: 'bark', bars: P.lacquerBlack });

  // the dance stage, its gable to the front
  openHall(b, {
    at: STAGE_AT, xs: [-2.4, 0, 2.4], zs: [-2.4, 0, 2.4], floor: 0.85, h: 2.75, timber: P.hinokiAged, steps: ['-z'], rail: P.hinokiAged,
    roof: (at, w, d) => plainRoof(b, { at, w, d, rise: 2.4, overhang: 1.25, edge: 0.22, color: P.hiwada, under: P.hinokiAged, gable: P.shikkui, gableAt: 0.3, verge: 0.55, ridge: P.ibushiTileOld, rotY: Math.PI / 2 }),
  });
  b.collider(4.8, 4.8, { at: STAGE_AT });

  basin(b, [9.4, 0, 21.4], P.hinokiAged, P.kokera);
  // the lanterns given in the first century of the new shrine
  b.sym((s) => {
    lantern(b, s * 3.4, 23.6, 2.3, true);
    lantern(b, s * 4.6, 1.2, 2.1, true);
  });
}

/** Low relief of leaves and flowers: a scatter of small coloured lozenges in a w × h panel, `at` its bottom centre on the surface. */
export function carving(b: Builder, at: Vec3, facing: '+z' | '-z' | '+x' | '-x', w: number, h: number, cols: number[], seed = 0): void {
  const yaw = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[facing];
  const n = Math.max(3, Math.round((w * h) / 0.11));
  cols.forEach((c, k) => {
    const T = new Bag();
    for (let i = k; i < n; i += cols.length) {
      const u = ((i + 0.5) / n - 0.5) * (w - 0.2);
      const v = h * (0.5 + 0.32 * Math.sin((i + seed) * 2.1));
      const r = 0.12 + 0.04 * ((i * 7 + seed) % 3);
      const e = Math.min(r, h / 2 - 0.02);
      T.tri([u - r, v, 0.02], [u, v - e, 0.02], [u, v, 0.07]);
      T.tri([u, v - e, 0.02], [u + r, v, 0.02], [u, v, 0.07]);
      T.tri([u + r, v, 0.02], [u, v + e, 0.02], [u, v, 0.07]);
      T.tri([u, v + e, 0.02], [u - r, v, 0.02], [u, v, 0.07]);
    }
    T.put(b, c, { at, rotY: yaw });
  });
}
export { Q };
