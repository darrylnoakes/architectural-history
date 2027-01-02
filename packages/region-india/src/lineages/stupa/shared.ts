import * as THREE from 'three';
import { P, mix, neem, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Stupa, Monastery and Ashram".
 *
 * The first five stages are one place. The stupa's centre is at (0, SZ) in every one of them, and it
 * grows by being encased: 12 m across, then 18 m inside a stone railing, then a square terrace built
 * round that. The stone railing and its gateways of -100 stand in the same spot until the ruin; the
 * monastery (`vihara`) of 130 is the same building in 440. Everything here is placed from fixed numbers,
 * never from b.rand(), so that a piece which survives does not move.
 *
 * Orientation: the main gateway and the monastery's gate face +Z, which is east in the town.
 */

// ------------------------------------------------------------------ hand-built triangles

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A box from corner to corner without its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
    this.obox((x, y, z) => [x, y, z], x0, x1, y0, y1, z0, z1, bottom);
  }
  /** The same in a frame of its own. */
  obox(f: Frame, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
    const a = f(x0, y0, z1), b = f(x1, y0, z1), c = f(x1, y1, z1), d = f(x0, y1, z1);
    const e = f(x0, y0, z0), g = f(x1, y0, z0), h = f(x1, y1, z0), k = f(x0, y1, z0);
    this.quad(a, b, c, d);
    this.quad(d, c, h, k);
    this.quad(b, g, h, c);
    this.quad(e, a, d, k);
    this.quad(g, e, k, h);
    if (bottom) this.quad(e, g, b, a);
  }
  /** A box in a frame with only the named faces: f front, b back, t top, u underside, l and r the ends. */
  slab(f: Frame, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, faces: string): void {
    const p = (i: number, j: number, k: number): Vec3 => f(i ? x1 : x0, j ? y1 : y0, k ? z1 : z0);
    if (faces.includes('f')) this.quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1));
    if (faces.includes('b')) this.quad(p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0));
    if (faces.includes('t')) this.quad(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0));
    if (faces.includes('u')) this.quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1));
    if (faces.includes('l')) this.quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0));
    if (faces.includes('r')) this.quad(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1));
  }
  put(b: Builder, color: number, o?: { jitter?: boolean; glow?: boolean; mat?: 'matte' | 'glass' }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

export type Frame = (x: number, y: number, z: number) => Vec3;
/** A frame at (ox, oy, oz) turned `a` about Y: local +z points along (sin a, cos a). */
export function frame(ox: number, oy: number, oz: number, a: number): Frame {
  const c = Math.cos(a), s = Math.sin(a);
  return (x, y, z) => [ox + c * x + s * z, oy + y, oz - s * x + c * z];
}

/** A fixed pseudo-random number 0..1 for a pair of integers: the same on every plot. */
export function hash(i: number, j: number): number {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

/**
 * A fence along a line in local X, or a square one all round (`d`): square posts, `rails` flat
 * rails and a coping. The same form in timber and in stone, which is the point of it.
 */
export function squareRailing(b: Builder, w: number, y: number, h: number, step: number, color: number, gap = 0): void {
  const T = new Tri();
  const n = Math.max(2, Math.round(w / step));
  for (let k = 0; k < 4; k++) {
    const f = frame(0, y, 0, (k * Math.PI) / 2);
    const runs: [number, number][] = k === 0 && gap ? [[-w / 2, -gap / 2], [gap / 2, w / 2]] : [[-w / 2, w / 2]];
    for (const [x0, x1] of runs) {
      const m = Math.max(1, Math.round((n * (x1 - x0)) / w));
      for (let i = 0; i <= m; i++) {
        if (i === m && !(k === 0 && gap)) break; // the corner post belongs to the next side
        const x = x0 + ((x1 - x0) * i) / m;
        T.slab(f, x - 0.09, x + 0.09, 0, h - 0.16, w / 2 - 0.09, w / 2 + 0.09, 'fblr');
      }
      for (const v of [0.24, 0.5]) T.obox(f, x0, x1, h * v, h * (v + 0.16), w / 2 - 0.035, w / 2 + 0.035, true);
      T.obox(f, x0 - 0.1, x1 + 0.1, h - 0.16, h, w / 2 - 0.12, w / 2 + 0.12, true);
    }
  }
  T.put(b, color);
}

/** Panels round a drum of radius r: n plain sunk niches between flat pilasters, each under a small gable or lintel. */
export function niches(b: Builder, r: number, y: number, h: number, n: number, wall: number, dark: number): void {
  const F = new Tri(), D = new Tri();
  const w = ((2 * Math.PI * r) / n) * 0.5;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const f = frame(Math.sin(a) * r, y, Math.cos(a) * r, a);
    const x = w / 2, t = h * 0.64;
    D.quad(f(-x, h * 0.14, 0.04), f(x, h * 0.14, 0.04), f(x, t, 0.04), f(-x, t, 0.04));
    for (const s of [-1, 1]) F.slab(f, s * (x + 0.09) - 0.09, s * (x + 0.09) + 0.09, 0, t, 0, 0.17, 'flr');
    if (i % 2) F.slab(f, -x - 0.3, x + 0.3, t, t + h * 0.1, -0.1, 0.24, 'ftulr');
    else {
      F.quad(f(-x - 0.28, t, 0.22), f(x + 0.28, t, 0.22), f(x * 0.35, t + h * 0.27, 0.16), f(-x * 0.35, t + h * 0.27, 0.16));
      F.quad(f(-x - 0.28, t, 0.22), f(-x * 0.35, t + h * 0.27, 0.16), f(-x * 0.35, t + h * 0.27, -0.1), f(-x - 0.28, t, -0.1));
      F.quad(f(x + 0.28, t, 0.22), f(x + 0.28, t, -0.1), f(x * 0.35, t + h * 0.27, -0.1), f(x * 0.35, t + h * 0.27, 0.16));
      F.quad(f(-x - 0.28, t, 0.22), f(-x - 0.28, t, -0.1), f(x + 0.28, t, -0.1), f(x + 0.28, t, 0.22));
    }
  }
  D.put(b, dark, { jitter: false });
  F.put(b, wall);
}

/** Swags of flowers hung from pegs round a surface of radius r (at the pegs) that leans in by `lean` a metre. */
export function garlands(b: Builder, r: number, y: number, n: number, sag: number, lean: number, color: number): void {
  return b.loose(() => {
    const T = new Tri(), G = new Tri();
    const at = (a: number, dy: number, out: number): Vec3 => [Math.sin(a) * (r - lean * dy + out), y + dy, Math.cos(a) * (r - lean * dy + out)];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, da = (Math.PI * 2) / n;
      for (let j = 0; j < 4; j++) {
        const u0 = j / 4, u1 = (j + 1) / 4;
        const s0 = -sag * 4 * u0 * (1 - u0), s1 = -sag * 4 * u1 * (1 - u1);
        T.quad(at(a0 + da * u0, s0 - 0.24, 0.14), at(a0 + da * u1, s1 - 0.24, 0.14), at(a0 + da * u1, s1, 0.1), at(a0 + da * u0, s0, 0.1));
      }
      const f = frame(...at(a0, -0.1, 0), a0);
      G.obox(f, -0.08, 0.08, 0, 0.18, -0.1, 0.3, true);
    }
    T.put(b, color);
    G.put(b, P.sikriRedDark);
  });
}

/** A small solid stupa given by a pilgrim or in memory of a monk. `r` is the radius of its dome. */
export function votive(b: Builder, x: number, z: number, r: number, color: number, stone: number): void {
  b.group({ at: [x, 0, z] }, () => {
    b.solid(() => {
      b.box(r * 2.9, r * 0.9, r * 2.9, tint(color, -0.04));
      b.lathe([[r * 1.2, r * 0.9], [r * 1.18, r * 1.55], [r, r * 1.6], [r * 0.82, r * 2.3], [r * 0.3, r * 2.78]], color, { segs: 8 });
    });
    b.box(r * 0.5, r * 0.36, r * 0.5, stone, { at: [0, r * 2.75, 0] });
    b.lathe([[0.05, r * 3.1], [0.04, r * 3.5], [r * 0.42, r * 3.5], [0.02, r * 3.68]], stone, { segs: 6 });
  });
}

/**
 * What stands on a stupa's dome: the railed box (harmika) `s` across, a mast h high and `n` parasols,
 * the lowest `r` in radius. \`y\` is the level crown it stands on.
 */
export function crown(b: Builder, y: number, s: number, h: number, n: number, r: number, color: number): void {
  const T = new Tri();
  const bh = s * 0.55, e = s / 2;
  b.box(s * 0.7, bh + 0.5, s * 0.7, tint(color, -0.08), { at: [0, y - 0.5, 0] });
  for (let k = 0; k < 4; k++) {
    const f = frame(0, y, 0, (k * Math.PI) / 2);
    for (let i = 0; i < 4; i++) {
      const x = -e + (s * i) / 4 + 0.05 * s;
      T.slab(f, x - 0.045 * s, x + 0.045 * s, -0.5, bh, e - 0.09 * s, e, 'fblr');
    }
    for (const v of [0.12, 0.5]) T.slab(f, -e, e, bh * v, bh * (v + 0.24), e - 0.07 * s, e - 0.02 * s, 'fbtu');
    T.slab(f, -e - 0.05 * s, e + 0.05 * s, bh - 0.04 * s, bh + 0.09 * s, e - 0.13 * s, e + 0.05 * s, 'fbtulr');
  }
  T.put(b, color);
  b.cyl(Math.max(0.07, r * 0.07), h, tint(color, -0.04), { at: [0, y + bh, 0], segs: 6 });
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.9 : 0.22 + (0.74 * i) / (n - 1);
    const rr = n === 1 ? r : r * (1 - (0.66 * i) / (n - 1));
    b.lathe([[0.02, 0.03], [rr, 0], [0.02, 0.08 + rr * 0.24]], tint(color, 0.03), { at: [0, y + bh + h * u, 0], segs: 11 });
  }
}

/**
 * The stone railing bent into a ring, open at the four quarters: square posts with a round medallion,
 * three rails of lens-shaped section and a heavy rounded coping.
 */
function ringRailing(b: Builder, color: number, medal: number, coping: number): void {
  const T = new Tri(), C = new Tri(), M = new Tri();
  const per = 10, h = RAIL_H, half = (GAP / 2 + 0.2) / RING, pw = 0.2, top = h - 0.36;
  const sec: [number, number][] = [[-0.25, 0], [-0.25, 0.2], [-0.12, 0.36], [0.12, 0.36], [0.25, 0.2], [0.25, 0]];
  for (let q = 0; q < 4; q++) {
    const a0 = (q * Math.PI) / 2 + half, da = (Math.PI / 2 - 2 * half) / per;
    const at = (a: number, out: number, y: number): Vec3 => [Math.sin(a) * (RING + out), y, Math.cos(a) * (RING + out)];
    for (let i = 0; i <= per; i++) {
      const a = a0 + i * da;
      const f = frame(Math.sin(a) * RING, 0, Math.cos(a) * RING, a);
      T.slab(f, -pw, pw, 0, top, -pw, pw, 'fblr');
      const ring = [0, 1, 2, 3, 4, 5].map((k) => f(Math.sin((k * Math.PI) / 3) * 0.17, h * 0.47 + Math.cos((k * Math.PI) / 3) * 0.17, pw + 0.015));
      for (let k = 1; k < 5; k++) M.tri(ring[0], ring[k + 1], ring[k]);
      if (i === 0 || i === per) for (let k = 1; k < 5; k++) C.tri(at(a, sec[0][0], top), at(a, sec[k][0], top + sec[k][1]), at(a, sec[k + 1][0], top + sec[k + 1][1]));
      if (i === per) break;
      const c = a + da;
      for (const v of [0.18, 0.42, 0.66]) {
        const y = h * v, e = 0.2;
        // flat behind, where the path is, and lens-shaped to the outside
        T.quad(at(a, 0, y - e), at(c, 0, y - e), at(c, 0.14, y), at(a, 0.14, y));
        T.quad(at(a, 0.14, y), at(c, 0.14, y), at(c, 0, y + e), at(a, 0, y + e));
        T.quad(at(a, -0.05, y - e), at(c, -0.05, y - e), at(c, -0.05, y + e), at(a, -0.05, y + e));
      }
      for (let k = 0; k < 6; k++) {
        const [o0, y0] = sec[k], [o1, y1] = sec[(k + 1) % 6];
        C.quad(at(a, o0, top + y0), at(c, o0, top + y0), at(c, o1, top + y1), at(a, o1, top + y1));
      }
    }
  }
  T.put(b, color);
  C.put(b, coping);
  M.put(b, medal);
}

/**
 * A stone gateway: two posts with block capitals and 1 or 3 curved beams whose ends roll up like a
 * scroll. `b.torana` of the kit with fewer facets, since four stand here and none can be seen close
 * to another.
 */
function gateway(b: Builder, a: number, h: number, beams: number, color: number, relief?: number): void {
  const T = new Tri(), R = new Tri();
  const f = frame(Math.sin(a) * (RING + 0.75), 0, Math.cos(a) * (RING + 0.75), a);
  const X = (GAP + 0.55) / 2, p = 0.23, bh = 0.44, gap = 0.6, L = X + 1.15;
  const y0 = h - beams * bh - (beams - 1) * gap;
  for (const s of [-1, 1]) {
    T.slab(f, s * X - p, s * X + p, 0, y0 - 0.45, -p, p, 'fblr');
    T.slab(f, s * X - p - 0.09, s * X + p + 0.09, y0 - 0.45, y0, -p - 0.07, p + 0.07, 'fblru');
    if (relief !== undefined) for (let i = 0; i < 3; i++) R.slab(f, s * X - 0.16, s * X + 0.16, 0.9 + i * 1.0, 1.6 + i * 1.0, p, p + 0.02, 'f');
  }
  for (let i = 0; i < beams; i++) {
    const y = y0 + i * (bh + gap), l = L * (1 - i * 0.05), t = 0.18, N = 6;
    const bend = (x: number) => 0.2 * (1 - (x / l) ** 2);
    const q = (x: number, v: number, z: number) => f(x, y + v + bend(x), z);
    for (let j = 0; j < N; j++) {
      const c = -l + (2 * l * j) / N, d = -l + (2 * l * (j + 1)) / N;
      for (const s of [t, -t]) T.quad(q(c, 0, s), q(d, 0, s), q(d, bh, s), q(c, bh, s));
      T.quad(q(c, bh, t), q(d, bh, t), q(d, bh, -t), q(c, bh, -t));
      T.quad(q(c, 0, t), q(d, 0, t), q(d, 0, -t), q(c, 0, -t));
    }
    // the rolled ends
    for (const s of [-1, 1]) {
      const cx = s * l, cy = y + bh * 0.5, r = 0.34;
      const e = (k: number, rr: number, z: number) => f(cx + Math.sin((k * Math.PI) / 3.5) * rr, cy + Math.cos((k * Math.PI) / 3.5) * rr, z);
      for (let k = 0; k < 7; k++) {
        T.quad(e(k, r, 0.22), e(k + 1, r, 0.22), e(k + 1, r, -0.22), e(k, r, -0.22));
        for (const z of [0.22, -0.22]) T.tri(e(k, r, z), e(k + 1, r, z), f(cx, cy, z * 0.6));
      }
    }
    if (relief !== undefined) for (let j = -2; j <= 2; j++) {
      const c = j * 0.6;
      R.quad(q(c - 0.22, 0.09, t + 0.02), q(c + 0.22, 0.09, t + 0.02), q(c + 0.22, bh - 0.09, t + 0.02), q(c - 0.22, bh - 0.09, t + 0.02));
    }
    if (i + 1 < beams) for (const x of [-X, -0.6, 0.6, X]) {
      const w = Math.abs(x) === X ? 0.2 : 0.08;
      T.slab(f, x - w, x + w, y + bh + bend(x) - 0.02, y + bh + gap + 0.22, -0.13, 0.13, 'fblr');
    }
  }
  if (beams > 1) {
    // the wheel and the tridents that crowned it, as plain shapes
    const yt = h + 0.18;
    const w = (k: number, r: number) => f(Math.sin((k * Math.PI) / 5) * r, yt + 0.42 + Math.cos((k * Math.PI) / 5) * r, 0);
    for (let k = 0; k < 10; k++) T.quad(w(k, 0.42), w(k + 1, 0.42), w(k + 1, 0.26), w(k, 0.26));
    for (const x of [-0.05, 0.05]) T.quad(f(x - 0.03, yt, 0), f(x + 0.03, yt, 0), f(x + 0.03, yt + 0.8, 0), f(x - 0.03, yt + 0.8, 0));
    for (const s of [-1, 1]) for (const d of [-0.22, 0, 0.22]) T.slab(f, s * X + d - 0.05, s * X + d + 0.05, h - 0.02, h + (d ? 0.5 : 0.66), -0.05, 0.05, 'fblrt');
  }
  T.put(b, color);
  R.put(b, relief ?? color);
}

// ------------------------------------------------------------------ the one place

/** The stupa's centre stands here, at x = 0, in all five stages. */
export const SZ = 17;
/** Radius of the stone railing, its height, and the width of its four openings. */
export const RING = 16;
export const RAIL_H = 2.3;
export const GAP = 2.8;
/** Side and height of the square terrace of 130, and the size of the stupa on it. */
export const TERR = 21.2;
export const TERR_H = 2.4;
export const T1 = { r: 9.0, h: 3.0 };
export const T2 = { r: 7.8, h: 2.4 };
export const DOME = 6.5;
const DOME_RISE = 0.92;
/** Height of the foot of the last dome, and of its top. */
export const DOME_Y = TERR_H + T1.h + T2.h;
export const DOME_TOP = DOME_Y + DOME * DOME_RISE;

const QUARTERS = [0, 1, 2, 3].map((k) => (k * Math.PI) / 2);

/** The stone railing of -100, its paved path and its four gateways, unchanged until the ruin. */
export function stoneRailing(b: Builder, tone: number, path: number): void {
  b.group({ at: [0, 0, SZ] }, () => {
    b.cyl(RING + 1.7, 0.08, path, { segs: 36 });
    ringRailing(b, tone, tint(tone, 0.09), tint(tone, 0.04));
    QUARTERS.forEach((a, k) => gateway(b, a, k === 0 ? 6.8 : k === 2 ? 6.2 : 4.4, k % 2 ? 1 : 3, tone, k === 0 ? tint(tone, 0.09) : undefined));
  });
}

export interface StupaLook {
  body: number;
  trim: number;
  niche: number;
  stone: number;
  terrace: number;
}

/** The stupa as enlarged about 130: square terrace, two-tiered drum, smaller dome, seven parasols. */
export function kushanStupa(b: Builder, c: StupaLook): void {
  b.group({ at: [0, 0, SZ] }, () => {
    const H = TERR / 2;
    b.solid(() => b.terrace(TERR, TERR, TERR_H, c.terrace, { stairs: [{ side: '+z', w: 3.6 }], top: tint(c.terrace, 0.03), stairColor: c.stone }));
    // a plinth and a cornice, and flat pilasters along the walls
    const T = new Tri();
    for (let k = 0; k < 4; k++) {
      const f = frame(0, 0, 0, (k * Math.PI) / 2);
      const runs: [number, number][] = k === 0 ? [[-H, -2.35], [2.35, H]] : [[-H, H]];
      for (const [x0, x1] of runs) {
        T.obox(f, x0, x1, 0, 0.42, H - 0.05, H + 0.2);
        T.obox(f, x0, x1, TERR_H - 0.3, TERR_H + 0.04, H - 0.05, H + 0.18, true);
        const n = Math.round((x1 - x0) / 3.1);
        for (let i = 0; i <= n; i++) {
          const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / n;
          T.slab(f, x - 0.16, x + 0.16, 0.42, TERR_H - 0.3, H, H + 0.1, 'flr');
        }
      }
    }
    b.solid(() => T.put(b, c.trim));
    squareRailing(b, TERR - 0.5, TERR_H, 1.05, 3.2, c.stone, 3.8);
    // the two free-standing pillars that flank the head of the stair on the carved slabs
    b.sym((s) => {
      b.group({ at: [s * 3.0, TERR_H, H - 1.0] }, () => {
        b.box(0.8, 0.4, 0.8, c.stone);
        b.lathe([[0.24, 0.4], [0.2, 4.3], [0.36, 4.45], [0.22, 4.95]], c.stone, { segs: 8 });
        b.box(0.62, 0.22, 0.62, c.stone, { at: [0, 4.95, 0] });
        b.box(0.44, 0.6, 0.8, tint(c.stone, 0.05), { at: [0, 5.17, 0] });
      });
    });
    // the drum in two tiers, each with its cornice
    let y = TERR_H;
    for (const [t, n] of [[T1, 16], [T2, 14]] as const) {
      b.solid(() => {
        b.lathe([[t.r + 0.22, y], [t.r, y + 0.34], [t.r, y + t.h - 0.36], [t.r + 0.3, y + t.h - 0.3], [t.r + 0.3, y + t.h], [t.r - 1.6, y + t.h + 0.02]], c.body, { segs: 26 });
        niches(b, t.r, y + 0.34, t.h - 0.7, n, c.trim, c.niche);
      });
      y += t.h;
    }
    b.solid(() => b.indoDome(DOME, c.body, { at: [0, y, 0], profile: 'hemisphere', rise: DOME_RISE, segs: 26, rows: 6, finial: 'none' }));
    crown(b, DOME_TOP - 0.25, 2.5, 7.0, 7, 1.75, c.stone);
    b.lathe([[DOME + 0.16, y], [DOME + 0.16, y + 0.35], [DOME - 0.05, y + 0.42]], c.trim, { segs: 26 });
  });
  b.deck(TERR, TERR, TERR_H, { at: [0, 0, SZ] });
  b.collider(T1.r * 1.75, T1.r * 1.75, { at: [0, 0, SZ] });
}

/** The little stupas round the great one, in the four corners outside the railing. */
export const VOTIVES: [number, number, number][] = [
  [-21.5, 30, 1.15], [-25.6, 27.0, 0.8], [22.0, 30.2, 1.05], [25.6, 26.4, 0.95], [22.5, 4.4, 0.85], [-22.6, 5.0, 1.0],
];

// ------------------------------------------------------------------ the monastery

/** Centre and outer side of the monastery's square, and its parts. */
export const VZ = -18.4;
export const V = 26.6;
export const CELL = 3.2; // from one party wall to the next: a room of 2.5 m and a wall of 0.7
export const OUT = 0.8; // thickness of the outer wall
export const INN = 0.6; // of the wall to the veranda
export const ROOM = 2.6;
export const VER = 2.3;
export const FLOOR = 0.5;
export const WALL_H = 3.3;
export const ROOF = 0.4;
const RANGE = OUT + ROOM + INN;
/** Half the width of the square of veranda columns, and of the court. */
export const COURT = V / 2 - RANGE - VER;

export interface ViharaLook {
  brick: number;
  plaster: number;
  roof: number;
  stone: number;
  /** Which cell doors are walled up: called with the side (0 front, 1 right, 2 back, 3 left) and the cell's number. */
  shut?: (side: number, i: number) => boolean;
  shutColor?: number;
}

/** The square of cells round a court, with a veranda, a gate towards the stupa and a shrine opposite it. */
export function vihara(b: Builder, c: ViharaLook): void {
  b.group({ at: [0, 0, VZ] }, () => {
    const H = V / 2, y0 = FLOOR, y1 = FLOOR + WALL_H;
    // the platform it all stands on, and the court let down into it
    const base = new Tri();
    for (let k = 0; k < 4; k++) base.obox(frame(0, 0, 0, (k * Math.PI) / 2), -H - 0.3, H - RANGE - VER + 0.3, 0, FLOOR, COURT - 0.3, H + 0.3);
    base.put(b, tint(c.brick, -0.03));
    b.box(COURT * 2, 0.12, COURT * 2, P.dungFloor, { at: [0, 0, 0] });

    const walls = new Tri(), inner = new Tri(), lint = new Tri(), shut = new Tri(), beds = new Tri();
    const n = 6; // cells to a side between the corner rooms
    const span = n * CELL;
    for (let k = 0; k < 4; k++) {
      const f = frame(0, 0, 0, (k * Math.PI) / 2);
      const gate = k === 0 || k === 2 ? 2 : -1; // the middle two bays: the gate in front, the shrine behind
      const mid = k === 0 ? 1.5 : 3.2;
      // outer wall
      if (gate >= 0) {
        walls.obox(f, -H, -mid, y0, y1, H - OUT, H);
        walls.obox(f, mid, H - OUT, y0, y1, H - OUT, H);
      } else walls.obox(f, -H, H - OUT, y0, y1, H - OUT, H);
      // party walls
      for (let i = 0; i <= n; i++) {
        if (gate >= 0 && i === 3) continue;
        const x = -span / 2 + i * CELL;
        walls.slab(f, x - 0.35, x + 0.35, y0, y1, H - OUT - ROOM, H - OUT, 'lrt');
      }
      // the wall to the veranda, cell by cell, with its doors
      const zi = H - RANGE;
      for (let i = 0; i < n; i++) {
        const x = -span / 2 + (i + 0.5) * CELL;
        if (gate >= 0 && (i === 2 || i === 3)) continue;
        for (const s of [-1, 1]) inner.slab(f, s > 0 ? x + 0.45 : x - CELL / 2, s > 0 ? x + CELL / 2 : x - 0.45, y0, y1, zi, zi + INN, s > 0 ? 'fbtl' : 'fbtr');
        inner.slab(f, x - 0.45, x + 0.45, y0 + 1.95, y1, zi, zi + INN, 'fbtu');
        lint.slab(f, x - 0.66, x + 0.66, y0 + 1.95, y0 + 2.17, zi - 0.07, zi, 'bul');
        if (c.shut?.(k, i)) shut.obox(f, x - 0.45, x + 0.45, y0, y0 + 1.95, zi + 0.08, zi + 0.4);
        // the monk's bed is a brick bench along one wall
        if (k === 1) beds.slab(f, x - 1.2, x + 1.2, y0, y0 + 0.4, H - OUT - 0.95, H - OUT, 'tb');
      }
      if (k !== 2) {
        const e = -span / 2 - 0.35;
        inner.obox(f, -H + RANGE, e + 0.4, y0, y1, zi, zi + INN);
      }
    }
    walls.put(b, c.brick);
    inner.put(b, c.plaster);
    lint.put(b, c.stone);
    beds.put(b, tint(c.plaster, -0.05));
    shut.put(b, c.shutColor ?? c.brick, { jitter: false });

    // the flat roof: timber, reed and beaten earth, with a low brick parapet. Open the right-hand range to show the cells
    const roof = new Tri(), par = new Tri();
    for (let k = 0; k < 4; k++) {
      if (k === 1 && b.cutaway) continue;
      const f = frame(0, 0, 0, (k * Math.PI) / 2);
      const long = k % 2 === 0;
      const x = long ? H + 0.15 : H - RANGE;
      // the shrine rises through the roof at the back
      const runs: [number, number][] = k === 2 ? [[-x, -3.2], [3.2, x]] : [[-x, x]];
      for (const [x0, x1] of runs) {
        roof.obox(f, x0, x1, y1, y1 + ROOF, H - RANGE - 0.12, H + 0.15, true);
        par.obox(f, x0, x1, y1 + ROOF, y1 + ROOF + 0.45, H - 0.25, H + 0.05);
      }
    }
    roof.put(b, c.roof);
    par.put(b, c.brick);

    // the veranda: stone columns, a beam, and a lean-to of slabs a little below the roof
    const q = COURT + 0.05, yb = y0 + 2.45;
    const xs = [-1, -0.5, 0, 0.5, 1].map((u) => u * q);
    const col = new Tri();
    for (const x of xs) for (const z of xs) {
      if (Math.abs(x) < q - 0.01 && Math.abs(z) < q - 0.01) continue;
      const f = frame(x, y0, z, 0);
      col.slab(f, -0.24, 0.24, 0, 0.3, -0.24, 0.24, 'fblrt');
      col.slab(f, -0.3, 0.3, 2.23, 2.45, -0.3, 0.3, 'fblru');
      const r = (k: number): [number, number] => [Math.sin(((k + 0.5) * Math.PI) / 4) * 0.17, Math.cos(((k + 0.5) * Math.PI) / 4) * 0.17];
      for (let k = 0; k < 8; k++) {
        const [ax, az] = r(k), [bx, bz] = r(k + 1);
        col.quad(f(ax, 0.3, az), f(bx, 0.3, bz), f(bx, 2.23, bz), f(ax, 2.23, az));
      }
    }
    col.put(b, c.stone);
    const beam = new Tri(), lean = new Tri();
    for (let k = 0; k < 4; k++) {
      const f = frame(0, 0, 0, (k * Math.PI) / 2);
      beam.obox(f, -q - 0.15, q - 0.15, yb, yb + 0.28, q - 0.15, q + 0.15, true);
      const a = q - 0.45, w = H - RANGE;
      lean.quad(f(-a, yb + 0.28, a), f(a, yb + 0.28, a), f(w, yb + 0.72, w), f(-w, yb + 0.72, w));
      lean.quad(f(-a, yb + 0.4, a), f(a, yb + 0.4, a), f(w, yb + 0.84, w), f(-w, yb + 0.84, w));
      lean.quad(f(-a, yb + 0.28, a), f(a, yb + 0.28, a), f(a, yb + 0.4, a), f(-a, yb + 0.4, a));
    }
    beam.put(b, c.stone);
    lean.put(b, tint(c.roof, 0.03));

    // ---- the gate towards the stupa: a passage between two walls, a stone frame, steps
    b.sym((s) => {
      b.box(0.55, WALL_H + 1.1, RANGE + 0.5, c.plaster, { at: [s * 1.75, y0, H - RANGE / 2 + 0.05] });
      b.box(0.34, 2.7, 0.4, c.stone, { at: [s * 1.3, y0, H + 0.25] });
    });
    b.box(3.4, 0.34, 0.5, c.stone, { at: [0, y0 + 2.7, H + 0.25] });
    b.box(4.05, 0.85, RANGE + 0.5, c.plaster, { at: [0, y0 + 3.55, H - RANGE / 2 + 0.05] });
    b.box(4.5, 0.2, RANGE + 0.9, c.stone, { at: [0, y0 + 4.4, H - RANGE / 2 + 0.05] });
    b.stairs(3.2, FLOOR, 0.9, 3, c.stone, { at: [0, 0, H + 0.75] });
    b.stairs(2.6, FLOOR, 0.9, 3, c.stone, { at: [0, 0, COURT - 0.75], rotY: Math.PI });

    // ---- the shrine opposite: higher than the cells, running out behind, with a plain seat inside
    const sw = 6.4, sh = 5.4, z0 = -H - 2.4, z1 = -H + RANGE;
    const S = new Tri();
    S.box(-sw / 2, -sw / 2 + 0.8, 0, y0 + sh, z0, z1);
    S.box(sw / 2 - 0.8, sw / 2, 0, y0 + sh, z0, z1);
    S.box(-sw / 2 + 0.8, sw / 2 - 0.8, 0, y0 + sh, z0, z0 + 0.8);
    for (const s of [-1, 1]) S.box(s * 1.75 - 0.75, s * 1.75 + 0.75, y0, y0 + sh, z1 - 0.7, z1);
    S.box(-1, 1, y0 + 2.6, y0 + sh, z1 - 0.7, z1, true);
    S.box(-sw / 2, sw / 2, 0, y0, z0, z1);
    S.put(b, c.plaster);
    b.box(sw + 0.5, 0.35, z1 - z0 + 0.5, c.roof, { at: [0, y0 + sh, (z0 + z1) / 2] });
    b.box(sw + 0.25, 0.3, z1 - z0 + 0.25, c.stone, { at: [0, y0 + sh + 0.35, (z0 + z1) / 2] });
    b.sym((s) => b.box(0.26, 2.6, 0.3, c.stone, { at: [s * 1.1, y0, z1 + 0.05] }));
    b.box(2.9, 0.3, 0.36, c.stone, { at: [0, y0 + 2.6, z1 + 0.05] });
    b.box(2.4, 0.9, 1.3, c.stone, { at: [0, y0, z0 + 1.6] });
    b.box(1.9, 2.2, 0.25, tint(c.stone, 0.06), { at: [0, y0 + 0.9, z0 + 1.0] });
    b.light([0, y0, -H + RANGE + 1.2], 3.2, 0xffb060);
    b.box(0.2, 0.16, 0.2, P.windowLit, { at: [1.0, y0 + 0.9, z0 + 1.9], jitter: false });
  });
  // decks and colliders are placed in the building's frame, so they stand outside the group
  const H = V / 2;
  // the raised floor is a ring (ranges and veranda): the court in the middle is at ground level
  const R = H - COURT;
  b.sym((k) => b.deck(V, R, FLOOR, { at: [0, 0, VZ + k * (H + COURT) / 2] }));
  b.sym((k) => b.deck(R, COURT * 2, FLOOR, { at: [k * (H + COURT) / 2, 0, VZ] }));
  b.sym((s) => b.collider(RANGE, V, { at: [s * (H - RANGE / 2), 0, VZ] }));
  b.sym((s) => b.collider(H - 1.5, RANGE, { at: [s * (H + 1.5) / 2, 0, VZ + H - RANGE / 2] }));
  b.collider(V, RANGE, { at: [0, 0, VZ - H + RANGE / 2] });
}

/** The brick-and-stone bathing tank beside the monastery, the same in both its stages. */
export const TANK: Vec3 = [22.1, 0, -20];
export function bathingTank(b: Builder, color: number, green: number): void {
  b.tank(9.6, 13, 2.6, { at: TANK, sides: ['+z', '-z'], color, paving: tint(color, 0.05), water: 1.5, waterColor: mix(green, P.algaeGreen, 0.35), every: 0, riser: 0.26, tread: 0.4 });
}

/** The low brick wall round the whole holding, open towards the town. */
export function precinctWall(b: Builder, color: number): void {
  const T = new Tri();
  T.box(-29.6, -29.0, 0, 0.95, -35.6, 35.4);
  T.box(29.0, 29.6, 0, 0.95, -35.6, 35.4);
  T.box(-29.0, 29.0, 0, 0.95, -35.6, -35.1);
  T.box(-29.0, -4, 0, 0.95, 34.9, 35.4);
  T.box(4, 29.0, 0, 0.95, 34.9, 35.4);
  for (const s of [-1, 1]) T.box(s * 4 - 0.45, s * 4 + 0.45, 0, 1.7, 34.7, 35.6);
  T.put(b, color);
}

/** Old trees of the grove: they stay from stage to stage. */
export function grove(b: Builder, which: number[]): void {
  const at: [number, number, number][] = [[-25, -31, 9], [25.4, -6, 8.5], [-25.5, 17, 9.5], [25.8, 15, 9]];
  for (const i of which) neem(b, at[i][2], [at[i][0], 0, at[i][1]], { seed: 3 + i, color: mix(P.leafDark, P.leaf, 0.3 + 0.15 * i) });
}
