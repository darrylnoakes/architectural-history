import * as THREE from 'three';
import { P, mix, tint, type Builder, type Facing } from '@ah/kit';

/** Helpers for the temple lineage. */

type V = [number, number, number];
type V2 = [number, number];
const TAU = Math.PI * 2;

/** A bag of triangles that becomes one piece. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V) {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: V, b: V, c: V, d: V) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** An axis-aligned box from corner to corner; the bottom is left off. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    const a: V = [x0, y0, z1], b: V = [x1, y0, z1], c: V = [x1, y1, z1], d: V = [x0, y1, z1];
    const e: V = [x0, y0, z0], g: V = [x1, y0, z0], h: V = [x1, y1, z0], k: V = [x0, y1, z0];
    this.quad(a, b, c, d);
    this.quad(d, c, h, k);
    this.quad(b, g, h, c);
    this.quad(e, a, d, k);
    this.quad(g, e, k, h);
  }
  put(b: Builder, color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean; at?: V }) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

// ------------------------------------------------------------------ rectilinear plans

/** A right-angled plan, anticlockwise seen from above with +z towards you, pushed out by `out` on every side. */
export function grow(pts: V2[], out: number): V2[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
    area += ax * bz - bx * az;
  }
  const s = area > 0 ? 1 : -1;
  const normal = (i: number): V2 => {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
    const l = Math.hypot(bx - ax, bz - az) || 1;
    return [((bz - az) / l) * s, (-(bx - ax) / l) * s];
  };
  return pts.map(([x, z], i) => {
    const p = normal((i + n - 1) % n), q = normal(i);
    return [x + (p[0] + q[0]) * out, z + (p[1] + q[1]) * out];
  });
}

/** A solid of that plan between two heights, with its top (and, for a ledge that is seen from below, its underside). */
export function prism(T: Bag, pts: V2[], y0: number, y1: number, under = false, cap = true) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
    T.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]);
  }
  if (!cap && !under) return;
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
    if (cap) T.tri([pts[i][0], y1, pts[i][1]], [pts[j][0], y1, pts[j][1]], [pts[k][0], y1, pts[k][1]]);
    if (under) T.tri([pts[i][0], y0, pts[i][1]], [pts[j][0], y0, pts[j][1]], [pts[k][0], y0, pts[k][1]]);
  }
}

/** Mirror a quarter of a plan (from the +x axis round to the +z axis) into the whole of it. */
export function fourfold(q: V2[]): V2[] {
  const out: V2[] = [...q];
  for (const [x, z] of [...q].reverse()) out.push([-x, z]);
  for (const [x, z] of q) out.push([-x, -z]);
  for (const [x, z] of [...q].reverse()) out.push([x, -z]);
  return out;
}

// ------------------------------------------------------------------ a tower of stages

/** The half-width of a curved spire at height fraction v (1 at the foot, `top` at the shoulder). */
export const bow = (v: number, top = 0.42, curve = 2.6) => 1 - (1 - top) * (0.14 * v + 0.86 * Math.pow(v, curve));

/** Plan of a tower w across with two offsets to each face: a square whose faces step out to the middle. */
export const rathaPlan = (w: number): V2[] => {
  const h = w / 2;
  return fourfold([[h, h * 0.28], [h * 0.91, h * 0.28], [h * 0.91, h * 0.6], [h * 0.8, h * 0.6], [h * 0.8, h * 0.8], [h * 0.6, h * 0.8], [h * 0.6, h * 0.91], [h * 0.28, h * 0.91], [h * 0.28, h]]);
};

/** The same with one offset to a face, for small towers. */
export const plainPlan = (w: number): V2[] => {
  const h = w / 2;
  return fourfold([[h, h * 0.46], [h * 0.87, h * 0.46], [h * 0.87, h * 0.87], [h * 0.46, h * 0.87], [h * 0.46, h]]);
};

/** Plainer still, for the smallest smooth ones: a square with its corners folded back. */
export const slimPlan = (w: number): V2[] => {
  const h = w / 2;
  return fourfold([[h, h * 0.42], [h * 0.84, h * 0.84], [h * 0.42, h]]);
};

export interface StagedSpire {
  w: number;
  /** Height from its foot to the shoulder, under the ribbed disc. */
  h: number;
  stages: number;
  top?: number;
  curve?: number;
  /** No ledges between the stages: the smooth concrete or marble-clad spire of the twentieth century. */
  smooth?: boolean;
  plan?: V2[];
}

/** Stages `from` to `to` of a curved spire standing on `at`, each a little drum with a ledge under it. */
export function spireStages(b: Builder, S: StagedSpire, from: number, to: number, color: number, at: V) {
  const T = new Bag();
  const plan = S.plan ?? rathaPlan(S.w);
  const ring = (k: number, y: number): V[] => plan.map(([x, z]) => [x * k, y, z * k]);
  const join = (a: V[], c: V[]) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      T.quad(a[i], a[j], c[j], c[i]);
    }
  };
  const f = (v: number) => bow(v, S.top, S.curve);
  for (let i = from; i < to; i++) {
    const v0 = i / S.stages, v1 = (i + 1) / S.stages, dv = v1 - v0;
    if (S.smooth) join(ring(f(v0), v0 * S.h), ring(f(v1), v1 * S.h));
    else {
      // a drum that hardly leans, and the ledge where the next one is set back
      const k0 = f(v0), k1 = f(v1), c = ring(k0 + (k1 - k0) * 0.4, v1 * S.h - dv * S.h * 0.08);
      join(ring(k0, v0 * S.h), c);
      if (i + 1 < S.stages) join(c, ring(k1, v1 * S.h));
    }
  }
  // close the top, whether shoulder or broken stump
  const last = to === S.stages && !S.smooth;
  const k = last ? f((to - 1) / S.stages) * 0.6 + f(1) * 0.4 : f(to / S.stages), y = (to / S.stages) * S.h - (last ? (S.h / S.stages) * 0.08 : 0);
  const cap = ring(k, y);
  for (let i = 0; i < cap.length; i++) T.tri(cap[i], cap[(i + 1) % cap.length], [0, y, 0]);
  T.put(b, color, { at });
}

/** The ribbed disc (amalaka) and pot finial for a shoulder of half-width r. */
export function crown(b: Builder, r: number, color: number, at: V, finial = color, ribs = 12) {
  const T = new Bag();
  const small = ribs < 9;
  const rows: V2[] = small ? [[r * 0.7, 0], [r * 1.1, r * 0.36], [r * 1.02, r * 0.78], [r * 0.3, r * 1.05]] : [[r * 0.72, 0], [r * 0.66, r * 0.22], [r * 0.95, r * 0.3], [r * 1.12, r * 0.55], [r * 0.95, r * 0.82], [r * 0.55, r * 0.92], [r * 0.3, r * 1.05]];
  const n = small ? ribs : ribs * 2;
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j < n; j++) {
      const p = (a: number, m: number): V => {
        const rr = rows[a][0] * (!small && a > 1 && a < 5 && m % 2 ? 0.88 : 1);
        return [Math.sin((m / n) * TAU) * rr, rows[a][1], Math.cos((m / n) * TAU) * rr];
      };
      T.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j));
    }
  T.put(b, color, { at });
  b.lathe(small ? [[r * 0.3, 0], [r * 0.46, r * 0.3], [r * 0.16, r * 0.58], [0, r * 1.3]] : [[r * 0.3, 0], [r * 0.44, r * 0.2], [r * 0.4, r * 0.42], [r * 0.16, r * 0.56], [r * 0.24, r * 0.68], [r * 0.14, r * 0.86], [0, r * 1.3]], finial, { at: [at[0], at[1] + r * 1.02, at[2]], segs: small ? 5 : 8 });
}

/** The mesh of small arch motifs on the middle band of each face of `b.shikhara` with `ratha: 1`: w and h as given to it. */
export function archMesh(b: Builder, w: number, h: number, color: number, at: V, rows = 9) {
  const T = new Bag();
  const top = 0.46, body = h - (w / 2) * top * 2.03;
  const half = (v: number) => (w / 2) * bowKit(v, top);
  for (let k = 0; k < 4; k++) {
    const c = Math.cos((k * Math.PI) / 2), s = Math.sin((k * Math.PI) / 2);
    for (let i = 0; i < rows; i++) {
      const v0 = (i + 0.14) / rows, v1 = (i + 0.86) / rows;
      for (const side of i > rows * 0.72 ? [0] : [-1, 1]) {
        const pt = (u: number, t: number): V => {
          const v = v0 + (v1 - v0) * t, hw = half(v);
          const x = (side * 0.215 + u * (side ? 0.17 : 0.26)) * hw, z = hw * 1.12 + 0.05;
          return [x * c + z * s, v * body, -x * s + z * c];
        };
        // a horseshoe: two legs that lean in, and a pointed head
        const O: V2[] = [[-0.7, 0], [-1, 0.45], [-0.6, 0.85], [0, 1.06], [0.6, 0.85], [1, 0.45], [0.7, 0]];
        const I: V2[] = [[-0.34, 0], [-0.55, 0.42], [-0.32, 0.64], [0, 0.72], [0.32, 0.64], [0.55, 0.42], [0.34, 0]];
        for (let j = 0; j < 6; j++) T.quad(pt(...O[j]), pt(...O[j + 1]), pt(...I[j + 1]), pt(...I[j]));
      }
    }
  }
  T.put(b, color, { at });
}
const bowKit = (v: number, top: number) => 1 - (1 - top) * (0.12 * v + 0.88 * Math.pow(v, 2.3));

/**
 * A curved spire with half-spires leaning on the middle of its four faces (shekhari), standing on `at`.
 * H is the height to the shoulder of the tall one; the whole is about 1.3 w across.
 */
export function clustered(b: Builder, w: number, H: number, color: number, at: V, o?: { stages?: number; smooth?: boolean; crown?: number; finial?: number; subs?: number }) {
  const top = 0.42, n = o?.stages ?? 10, smooth = o?.smooth ?? false, cc = o?.crown ?? color, fc = o?.finial ?? cc;
  spireStages(b, { w, h: H, stages: n, top, smooth, plan: plainPlan(w) }, 0, n, color, at);
  crown(b, (w / 2) * top * 0.86, cc, [at[0], at[1] + H, at[2]], fc, 12);
  const sw = w * 0.54, sh = H * 0.56, e = w * 0.4, m = smooth ? 4 : Math.max(4, Math.round(n * 0.55));
  for (let k = 0; k < (o?.subs ?? 4); k++) {
    const p: V = [at[0] + Math.round(Math.sin((k * Math.PI) / 2)) * e, at[1], at[2] + Math.round(Math.cos((k * Math.PI) / 2)) * e];
    spireStages(b, { w: sw, h: sh, stages: m, top, smooth, plan: smooth ? slimPlan(sw) : plainPlan(sw) }, 0, m, tint(color, 0.02), p);
    crown(b, (sw / 2) * top * 0.86, cc, [p[0], p[1] + sh, p[2]], fc, 6);
  }
}

// ------------------------------------------------------------------ precinct pieces

/** A small oil lamp: a clay dish with a flame, and its little pool of light. */
export function oilLamp(b: Builder, at: V, r = 1.8, ground = 0) {
  return b.loose(() => {
    b.cyl(0.05, 0.04, P.terracotta, { at, rTop: 0.09, segs: 5, jitter: false });
    b.cone(0.035, 0.12, P.windowLit, { at: [at[0], at[1] + 0.04, at[2]], segs: 4, jitter: false });
    b.light([at[0], ground + 0.02, at[2]], r, 0xffa850);
  });
}

/** A wall round a w × d yard with an opening in the front, `gate` wide at x = `gx`. `at` is the yard's centre. */
export function yardWall(b: Builder, w: number, d: number, h: number, t: number, color: number, coping: number, gate: number, at: V = [0, 0, 0], gx = 0) {
  b.group({ at }, () => {
    const seg = (cx: number, cz: number, lx: number, lz: number) => {
      b.box(lx, h, lz, color, { at: [cx, 0, cz] });
      b.box(lx + 0.12, 0.12, lz + 0.12, coping, { at: [cx, h, cz] });
      b.collider(lx, lz, { at: [at[0] + cx, 0, at[2] + cz] });
    };
    seg(0, -d / 2 + t / 2, w, t);
    b.sym((s) => seg(s * (w / 2 - t / 2), 0, t, d - t * 2));
    const l = gx - gate / 2 + w / 2, r = w / 2 - gx - gate / 2;
    seg(-w / 2 + l / 2, d / 2 - t / 2, l, t);
    seg(w / 2 - r / 2, d / 2 - t / 2, r, t);
  });
}

/** A round draw-well with a low kerb, two posts and a beam. */
export function well(b: Builder, at: V, color: number, r = 0.9) {
  b.group({ at }, () => {
    b.cyl(r * 1.7, 0.18, tint(color, -0.03), { segs: 10 });
    b.lathe([[r, 0.18], [r, 0.8], [r * 0.72, 0.8], [r * 0.72, 0.2]], color, { segs: 12 });
    b.cyl(r * 0.72, 0.02, 0x2a3a3c, { at: [0, 0.3, 0], segs: 12, jitter: false });
    b.sym((s) => b.box(0.16, 1.9, 0.16, P.oak, { at: [s * r * 1.15, 0.1, 0] }));
    b.beam([-r * 1.35, 1.95, 0], [r * 1.35, 1.95, 0], 0.13, 0.13, P.oakDark);
  });
}

/** A pipal: a pale fluted trunk that forks low, and an open, spreading, light green crown. */
export function pipal(b: Builder, h: number, at: V) {
  return b.lasting(() => {
    b.group({ at }, () => {
      const bark = mix(P.bark, P.oakSilver, 0.45);
      b.cyl(h * 0.075, h * 0.3, bark, { rTop: h * 0.045, segs: 7 });
      for (const [a, r, y] of [[0.4, 0.26, 0.6], [2.3, 0.28, 0.56], [4.1, 0.25, 0.62], [5.4, 0.2, 0.72]] as V[]) b.beam([0, h * 0.24, 0], [Math.sin(a) * h * r, h * y, Math.cos(a) * h * r], h * 0.035, h * 0.035, bark);
      const leaf = mix(P.leaf, P.wheatGreen, 0.4);
      for (const [x, y, z, r, k] of [[0.24, 0.62, 0.22, 0.2, 0], [-0.25, 0.6, 0.18, 0.21, 0.02], [0.2, 0.66, -0.24, 0.2, -0.02], [-0.22, 0.68, -0.2, 0.19, 0.01], [0, 0.82, 0, 0.23, 0.03], [0.02, 0.6, 0.02, 0.22, -0.05]] as [number, number, number, number, number][])
        b.blob(h * r, tint(leaf, k), { at: [x * h, y * h, z * h], stretch: [1.1, 0.72, 1.1] });
    });
  });
}

/** A plain standing stone with a cloth tied round it and a red mark: no figure is drawn. */
export function standingStone(b: Builder, h: number, at: V, color: number, cloth?: number, rotY = 0) {
  return b.lasting(() => {
    b.group({ at, rotY }, () => {
      b.box(h * 0.46, h * 0.07, h * 0.36, tint(color, -0.04));
      b.extrude([[-h * 0.17, 0], [h * 0.17, 0], [h * 0.2, h * 0.5], [h * 0.17, h * 0.72], [h * 0.09, h * 0.82], [h * 0.09, h * 0.93], [0, h], [-h * 0.09, h * 0.93], [-h * 0.09, h * 0.82], [-h * 0.17, h * 0.72], [-h * 0.2, h * 0.5]], h * 0.2, color, { at: [0, h * 0.07, 0] });
      if (cloth !== undefined) b.loose(() => b.box(h * 0.42, h * 0.2, h * 0.25, cloth, { at: [0, h * 0.34, 0] }));
    });
  });
}

/** Abstract strokes for a cut inscription along a face: no letters. */
export function strokes(b: Builder, w: number, h: number, color: number, at: V, facing: Facing, n = 12, rows = 1) {
  const T = new Bag();
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < n; i++) {
      const u = ((i * 7 + r * 5) % 5) / 5, c = -w / 2 + ((i + 0.5) / n) * w, ww = (w / n) * (0.3 + u * 0.25);
      const y0 = (h / rows) * (r + 0.2), y1 = (h / rows) * (r + 0.62 + u * 0.25);
      T.quad([c - ww, y0, 0.02], [c + ww, y0, 0.02], [c + ww, y1, 0.02], [c - ww, y1, 0.02]);
    }
  const a = typeof facing === 'number' ? facing : { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.group({ at, rotY: a }, () => T.put(b, color, { jitter: false }));
}

/** A plain niche on a wall: a small frame with a plain upright block in shadow. */
export function niche(b: Builder, w: number, h: number, color: number, at: V, facing: Facing) {
  b.panel(w, h, tint(color, 0.03), { at, facing, depth: 0.14 });
  b.panel(w * 0.66, h * 0.72, tint(color, -0.16), { at: [at[0], at[1] + h * 0.1, at[2]], facing, depth: 0.16 });
  b.panel(w * 0.3, h * 0.5, tint(color, -0.02), { at: [at[0], at[1] + h * 0.1, at[2]], facing, depth: 0.22 });
}

/**
 * A slab w × h standing `t` proud of a wall, with a four-centred or round arch cut in it and darkness behind:
 * what `b.archway` with `blind` draws, at a quarter of the triangles. `at` is its foot on the wall face.
 */
export function archSlab(b: Builder, w: number, h: number, open: number, openH: number, color: number, dark: number, at: V, facing: Facing, o?: { t?: number; shape?: 'four-centred' | 'cusped' | 'flat'; n?: number }) {
  const t = o?.t ?? 0.3, n = o?.n ?? 1, T = new Bag(), D = new Bag();
  const a = open / 2, bay = w / n;
  const heads: Record<string, V2[]> = {
    'four-centred': [[-a, openH * 0.62], [-a * 0.78, openH * 0.82], [0, openH], [a * 0.78, openH * 0.82], [a, openH * 0.62]],
    cusped: [[-a, openH * 0.62], [-a * 0.72, openH * 0.7], [-a * 0.66, openH * 0.82], [-a * 0.3, openH * 0.86], [0, openH], [a * 0.3, openH * 0.86], [a * 0.66, openH * 0.82], [a * 0.72, openH * 0.7], [a, openH * 0.62]],
    flat: [[-a, openH], [a, openH]],
  };
  const arc = heads[o?.shape ?? 'four-centred'];
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + bay * (i + 0.5);
    const line: V2[] = [[-a, 0], ...arc, [a, 0]];
    const poly: V2[] = [[-bay / 2, 0], ...line, [bay / 2, 0], [bay / 2, h], [-bay / 2, h]];
    for (const [j, k, l] of THREE.ShapeUtils.triangulateShape(poly.map(([x, y]) => new THREE.Vector2(x, y)), [])) T.tri([c + poly[j][0], poly[j][1], t], [c + poly[k][0], poly[k][1], t], [c + poly[l][0], poly[l][1], t]);
    for (let j = 0; j + 1 < line.length; j++) T.quad([c + line[j][0], line[j][1], t], [c + line[j + 1][0], line[j + 1][1], t], [c + line[j + 1][0], line[j + 1][1], 0], [c + line[j][0], line[j][1], 0]);
  }
  T.quad([-w / 2, h, t], [w / 2, h, t], [w / 2, h, 0], [-w / 2, h, 0]);
  T.quad([w / 2, 0, t], [w / 2, 0, 0], [w / 2, h, 0], [w / 2, h, t]);
  T.quad([-w / 2, 0, 0], [-w / 2, 0, t], [-w / 2, h, t], [-w / 2, h, 0]);
  D.quad([-w / 2 + 0.05, 0, 0.02], [w / 2 - 0.05, 0, 0.02], [w / 2 - 0.05, openH + 0.02, 0.02], [-w / 2 + 0.05, openH + 0.02, 0.02]);
  const ang = typeof facing === 'number' ? facing : { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.group({ at, rotY: ang }, () => {
    T.put(b, color);
    D.put(b, dark, { jitter: false });
  });
}

/** A balcony on brackets with pillars, a leaning parapet and a stone eave: w wide, h from floor to eave. */
export function balcony(b: Builder, w: number, h: number, color: number, at: V, facing: Facing, o?: { depth?: number; bays?: number; dark?: number; back?: boolean }) {
  const d = o?.depth ?? 1.1, n = o?.bays ?? 3, light = tint(color, 0.05);
  const a = typeof facing === 'number' ? facing : { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.group({ at, rotY: a }, () => {
    const T = new Bag();
    T.box(-w / 2 - 0.1, w / 2 + 0.1, -0.18, 0, 0, d);
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + 0.14 + ((w - 0.28) * i) / n;
      // bracket below, post above, and a capital under the beam
      T.box(x - 0.1, x + 0.1, -0.5, -0.18, 0, d * 0.8);
      T.box(x - 0.1, x + 0.1, -0.85, -0.5, 0, d * 0.45);
      T.box(x - 0.1, x + 0.1, 0, h - 0.3, d - 0.24, d - 0.04);
      T.box(x - 0.28, x + 0.28, h - 0.48, h - 0.3, d - 0.26, d - 0.02);
    }
    T.box(-w / 2, w / 2, h - 0.3, h, 0, d);
    T.put(b, color);
    // the sloping seat-back (kakshasana)
    const K = new Bag();
    const y0 = 0.28, y1 = 0.82;
    K.quad([-w / 2, y0, d - 0.02], [w / 2, y0, d - 0.02], [w / 2, y1, d + 0.26], [-w / 2, y1, d + 0.26]);
    K.quad([-w / 2, 0, d], [w / 2, 0, d], [w / 2, y0, d], [-w / 2, y0, d]);
    for (const s of [-1, 1]) K.quad([(s * w) / 2, 0, 0], [(s * w) / 2, 0, d], [(s * w) / 2, y1, d + 0.26], [(s * w) / 2, y1, 0]);
    K.put(b, light);
    if (o?.back !== false) b.box(w - 0.1, h - 0.3, 0.05, o?.dark ?? tint(color, -0.22), { at: [0, 0, 0.02], jitter: false });
    b.chhajja(w + 0.2, 0.75, light, { at: [0, h - 0.02, d - 0.04], spacing: w / n, bracketH: 0.26, bracketW: 0.1 });
  });
}
