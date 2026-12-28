import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Monastery and Church".
 *
 * From 460 the monastery plot is one building in four states. The great church stands off the middle of
 * the plot, its axis at x = CX, so that there is room for a keep and later a new church on its +X side.
 * Its walls, sanctuary block, columns and keep are always built here from the same fixed numbers and
 * never from b.rand(), so that whatever survives a change stays exactly where it was.
 *
 * +Z is west in the town and -Z, the altar, east. +X is therefore south and -X north.
 */

// ------------------------------------------------------------------ hand-built triangles

type V2 = [number, number];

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
  /** A box from corner to corner, without its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    const a: Vec3 = [x0, y0, z1], b: Vec3 = [x1, y0, z1], c: Vec3 = [x1, y1, z1], d: Vec3 = [x0, y1, z1];
    const e: Vec3 = [x0, y0, z0], f: Vec3 = [x1, y0, z0], g: Vec3 = [x1, y1, z0], h: Vec3 = [x0, y1, z0];
    this.quad(a, b, c, d);
    this.quad(d, c, g, h);
    this.quad(b, f, g, c);
    this.quad(e, a, d, h);
    this.quad(f, e, h, g);
  }
  put(b: Builder, color: number, at: Vec3 = [0, 0, 0], jitter = false): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.computeVertexNormals();
    b.add(g, color, { at, jitter });
  }
}

/** A fixed pseudo-random number 0..1 for two whole numbers. */
export const hash = (i: number, j: number): number => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** A plain equal-armed cross standing on `at`. */
export function cross(b: Builder, h: number, color: number, at: Vec3, rotY = 0, glow?: boolean): void {
  const t = h * 0.13;
  b.group({ at, rotY }, () => {
    b.box(t, h, t, color, { jitter: false, glow });
    b.box(h * 0.66, t, t * 0.98, color, { at: [0, h * 0.56, 0], jitter: false, glow });
  });
}

/** A low dome of brick, r across the foot, cheaper than b.dome. */
export function smallDome(b: Builder, r: number, rise: number, color: number, at: Vec3, segs = 12, rows = 4): void {
  const pr: V2[] = [];
  for (let i = 0; i <= rows; i++) {
    const a = (i / rows) * (Math.PI / 2);
    pr.push([r * Math.cos(a), rise * Math.sin(a)]);
  }
  b.lathe(pr, color, { at, segs, jitter: false });
}

// ------------------------------------------------------------------ the great church

/** The axis of the great church, the ends of its outer walls at the foot, and half its width. */
export const CX = -4, Z0 = -31, Z1 = 16, HW = 13;
/** Height of the walls under the cornice, their lean outside, and their thickness at the foot. */
export const H = 10.6, BT = 0.08, T = 2.1;
export const CORN = 1.45;
export const IW = HW - T, IZ0 = Z0 + T, IZ1 = Z1 - T;
/** Front of the sanctuary block, its height, and the middle of the square under the dome. */
export const ZS = -17.4, HS = 8.6, ZC = -21.9;
/** The column lines of the nave and the columns along them. */
export const COLX = 5.4;
export const COLZ = [-14.7, -11.8, -8.9, -6, -3.1, -0.2, 2.7, 5.6, 8.5];
export const COLH = 4.4;

export const STONE = mix(P.cliffLimestone, P.gypsumWhite, 0.55);

type Side = 0 | 1 | 2 | 3; // front, +X, back, -X
const side = (s: Side) => {
  const alongX = s === 0 || s === 2, len = alongX ? HW : (Z1 - Z0) / 2, mid = alongX ? 0 : (Z0 + Z1) / 2;
  const sg = s === 0 || s === 1 ? 1 : -1;
  // u runs along the wall from its middle, `out` from the foot of the outer face
  const at = (u: number, y: number, out: number): Vec3 => {
    if (alongX) return [u, y, (s === 0 ? Z1 : Z0) + sg * (out - BT * y)];
    return [sg * (HW + out - BT * y), y, mid + u];
  };
  return { alongX, len, mid, sg, at };
};

/** The doors in the outer walls: side, middle along the wall, width, height. The two in the long sides open into the narthex. */
const DOORS: { s: Side; u: number; w: number; h: number }[] = [
  { s: 0, u: 0, w: 1.9, h: 3.6 },
  { s: 1, u: 19.4, w: 1.6, h: 3 },
  { s: 3, u: 19.4, w: 1.6, h: 3 },
];

export function outerWalls(b: Builder, o: { stone?: number; inside?: number; doors?: number; missing?: (s: number, i: number) => boolean; cornice?: number }): void {
  const stone = o.stone ?? STONE;
  b.group({ at: [CX, 0, 0] }, () => {
    const W = new Tri(), I = new Tri(), F = new Tri(), G = new Tri(), D = new Tri(), J = new Tri(), L = new Tri(), S = new Tri();
    for (const s of [0, 1, 2, 3] as Side[]) {
      const f = side(s);
      const e = (y: number) => f.len - BT * y, thick = (y: number) => T - BT * y, ie = f.len - T;
      const doors = DOORS.filter((d) => d.s === s);
      const d = doors[0];
      const ys = d ? [0, d.h, H] : [0, H];
      const us = d ? [d.u - d.w / 2, d.u + d.w / 2] : [];
      for (let j = 0; j + 1 < ys.length; j++) {
        const y0 = ys[j], y1 = ys[j + 1];
        const cells = us.length + 1;
        for (let i = 0; i < cells; i++) {
          if (d && j === 0 && i === 1) continue;
          const lo = (y: number, m: number) => (i === 0 ? -m : us[i - 1]), hi = (y: number, m: number) => (i === cells - 1 ? m : us[i]);
          W.quad(f.at(lo(y0, e(y0)), y0, 0), f.at(hi(y0, e(y0)), y0, 0), f.at(hi(y1, e(y1)), y1, 0), f.at(lo(y1, e(y1)), y1, 0));
          I.quad(f.at(lo(y0, ie), y0, -thick(y0)), f.at(hi(y0, ie), y0, -thick(y0)), f.at(hi(y1, ie), y1, -thick(y1)), f.at(lo(y1, ie), y1, -thick(y1)));
        }
      }
      // the top of the wall
      W.quad(f.at(-e(H), H, 0), f.at(e(H), H, 0), f.at(ie, H, -thick(H)), f.at(-ie, H, -thick(H)));
      if (d) {
        const a = us[0], c = us[1], h = d.h, w = d.w;
        I.quad(f.at(a, 0, 0), f.at(a, 0, -T), f.at(a, h, -thick(h)), f.at(a, h, 0));
        I.quad(f.at(c, 0, 0), f.at(c, 0, -T), f.at(c, h, -thick(h)), f.at(c, h, 0));
        I.quad(f.at(a, h, 0), f.at(c, h, 0), f.at(c, h, -thick(h)), f.at(a, h, -thick(h)));
        // jambs of reused red granite, a limestone lintel with its own hollow cornice, and closed leaves
        const bar = (B: Tri, u0: number, u1: number, y0: number, y1: number, p: number) => {
          const q = (u: number, y: number, k: number) => f.at(u, y, k);
          B.quad(q(u0, y0, p), q(u1, y0, p), q(u1, y1, p), q(u0, y1, p));
          B.quad(q(u0, y0, 0), q(u0, y0, p), q(u0, y1, p), q(u0, y1, 0));
          B.quad(q(u1, y0, 0), q(u1, y0, p), q(u1, y1, p), q(u1, y1, 0));
          B.quad(q(u0, y1, 0), q(u1, y1, 0), q(u1, y1, p), q(u0, y1, p));
          B.quad(q(u0, y0, 0), q(u1, y0, 0), q(u1, y0, p), q(u0, y0, p));
        };
        bar(G, a - 0.42, a, 0, h, 0.12);
        bar(G, c, c + 0.42, 0, h, 0.12);
        bar(S, a - 0.42, c + 0.42, h, h + 0.5, 0.14);
        bar(S, a - 0.5, c + 0.5, h + 0.5, h + 0.72, 0.24);
        bar(S, a - 0.62, c + 0.62, h + 0.72, h + 0.92, 0.42);
        J.quad(f.at(a, 0, -0.7), f.at(a + w, 0, -0.7), f.at(a + w, h, -0.7), f.at(a, h, -0.7));
      }
      // two rows of small windows, framed outside, with a splayed light patch inside
      const n = f.alongX ? 4 : 9;
      for (let k = 0; k < n; k++) for (const [y, w, h] of [[4.9, 0.8, 1.35], [8.0, 0.8, 1.35]] as const) {
        const u = -f.len + ((k + 0.5) * f.len * 2) / n;
        const q = (B: Tri, u0: number, u1: number, y0: number, y1: number, p: number) => B.quad(f.at(u0, y0, p), f.at(u1, y0, p), f.at(u1, y1, p), f.at(u0, y1, p));
        const m = 0.18;
        q(F, u - w / 2 - m, u - w / 2, y - m, y + h + m, 0.06);
        q(F, u + w / 2, u + w / 2 + m, y - m, y + h + m, 0.06);
        q(F, u - w / 2, u + w / 2, y - m, y, 0.06);
        q(F, u - w / 2, u + w / 2, y + h, y + h + m, 0.06);
        q(S, u - w / 2 - m - 0.08, u + w / 2 + m + 0.08, y + h + m, y + h + m + 0.16, 0.12);
        S.quad(f.at(u - w / 2 - m - 0.08, y + h + m + 0.16, 0.12), f.at(u + w / 2 + m + 0.08, y + h + m + 0.16, 0.12), f.at(u + w / 2 + m + 0.08, y + h + m + 0.16, 0), f.at(u - w / 2 - m - 0.08, y + h + m + 0.16, 0));
        q(D, u - w / 2, u + w / 2, y, y + h, 0.03);
        if (!(s === 2)) L.quad(f.at(u - w * 0.6, y, -thick(y) - 0.03), f.at(u + w * 0.6, y, -thick(y) - 0.03), f.at(u + w * 0.6, y + h, -thick(y + h) - 0.03), f.at(u - w * 0.6, y + h, -thick(y + h) - 0.03));
      }
      // water spouts under the cornice
      const ns = f.alongX ? 5 : 9;
      for (let k = 1; k < ns; k++) {
        const u = -f.len + (k * f.len * 2) / ns, y = H - 0.62;
        const p0 = f.at(u - 0.13, y, 0), p1 = f.at(u + 0.13, y + 0.26, 0.62);
        S.box(Math.min(p0[0], p1[0]), Math.max(p0[0], p1[0]), y, y + 0.26, Math.min(p0[2], p1[2]), Math.max(p0[2], p1[2]));
      }
    }
    W.put(b, stone);
    I.put(b, o.inside ?? tint(mix(stone, P.gypsumWhite, 0.25), -0.02));
    F.put(b, tint(stone, 0.05));
    S.put(b, tint(stone, 0.035));
    G.put(b, P.aswanGranite);
    J.put(b, o.doors ?? P.cedarMast);
    D.put(b, tint(stone, -0.42));
    L.put(b, tint(stone, -0.3));
    cornice(b, o.cornice ?? tint(stone, 0.03), o.missing);
  });
}

const PROFILE: V2[] = [[0, 0], [0.15, 0.08], [0.17, 0.2], [0.04, 0.3], [0.09, 0.62], [0.3, 0.95], [0.72, 1.17], [0.72, CORN], [BT * H - T + 0.02, CORN], [BT * H - T + 0.02, 0]];

/** The roll and hollow cornice, in sections about 5 m long so that a ruin can lose some. */
function cornice(b: Builder, color: number, missing?: (s: number, i: number) => boolean): void {
  for (const s of [0, 1, 2, 3] as Side[]) {
    const f = side(s), e = f.len - BT * H, n = f.alongX ? 5 : 9;
    const at = (t: number, [out, y]: V2): Vec3 => {
      // out at an end is also along: the corners are mitred
      const u = t === 0 ? -e - out : t === n ? e + out : -e + (2 * e * t) / n;
      const p = f.at(u, H, out);
      return [p[0], H + y, p[2]];
    };
    for (let i = 0; i < n; i++) {
      if (missing?.(s, i)) continue;
      const Q = new Tri();
      for (let j = 0; j + 1 < PROFILE.length; j++) Q.quad(at(i, PROFILE[j]), at(i + 1, PROFILE[j]), at(i + 1, PROFILE[j + 1]), at(i, PROFILE[j + 1]));
      if (missing) for (const t of [i, i + 1]) for (let j = 1; j + 1 < PROFILE.length; j++) Q.tri(at(t, PROFILE[0]), at(t, PROFILE[j]), at(t, PROFILE[j + 1]));
      Q.put(b, color);
    }
  }
}

/** The masonry of the east end: one block with a square and three apses hollowed out of it, and two corner rooms. */
export function sanctuaryBlock(b: Builder, color: number): void {
  const R = 3.1, Q = 3.9, pts: V2[] = [];
  const arc = (cx: number, cz: number, a0: number, a1: number) => {
    for (let i = 0; i <= 8; i++) {
      const a = a0 + ((a1 - a0) * i) / 8;
      pts.push([cx + R * Math.cos(a), -(cz + R * Math.sin(a))]);
    }
  };
  const h = Math.PI / 2, ze = -25.4;
  pts.push([-IW, -IZ0], [-IW, -ZS], [-2.8, -ZS], [-2.8, 18.3], [-Q, 18.3]);
  arc(-Q, ZC, h, 3 * h);
  pts.push([-Q, -ze]);
  arc(0, ze, Math.PI, 2 * Math.PI);
  pts.push([Q, -ze]);
  arc(Q, ZC, -h, h);
  pts.push([Q, 18.3], [2.8, 18.3], [2.8, -ZS], [IW, -ZS], [IW, -IZ0]);
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const m of [1, -1]) s.holes.push(new THREE.Path([[4.4, 25.7], [10.3, 25.7], [10.3, 28.4], [4.4, 28.4]].map(([x, y]) => new THREE.Vector2(m * x, y))));
  const g = new THREE.ExtrudeGeometry(s, { depth: HS, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [CX, 0, 0], jitter: false });
}

/** Two tiers of shell-headed niches between small columns, round the three apses. For the cut-away. */
export function shellNiches(b: Builder, wall: number): void {
  const N = new Tri(), C = new Tri(), S = new Tri(), G = new Tri(), Y = new Tri();
  const R = 3.05;
  for (const [cx, cz, mid] of [[-3.9, ZC, Math.PI], [0, -25.4, -Math.PI / 2], [3.9, ZC, 0]] as const) {
    for (const tier of [0, 1]) for (let i = 0; i < 5; i++) {
      const a = mid + (i - 2) * 0.62, y = tier ? 4.9 : 1.3, w = 0.44, h = 2.2;
      const nx = -Math.cos(a), nz = -Math.sin(a), tx = -nz, tz = nx;
      const f = (u: number, v: number, o: number): Vec3 => [cx + Math.cos(a) * R + tx * u + nx * o, y + v, cz + Math.sin(a) * R + tz * u + nz * o];
      const k = 6, top: Vec3[] = [];
      for (let j = 0; j <= k; j++) top.push(f(Math.cos((j / k) * Math.PI) * w, h - w + Math.sin((j / k) * Math.PI) * w, 0.05));
      N.quad(f(-w, 0, 0.05), f(w, 0, 0.05), f(w, h - w, 0.05), f(-w, h - w, 0.05));
      for (let j = 0; j < k; j++) (j % 2 ? S : Y).tri(f(0, h - w, 0.07), top[j], top[j + 1]);
      // the columns at its sides and a little gable over it
      for (const m of [1, -1]) {
        const u = m * (w + 0.13), t = 0.09, B = (i + tier) % 2 ? C : G;
        B.quad(f(u - t, -0.1, 0.24), f(u + t, -0.1, 0.24), f(u + t, h - 0.2, 0.24), f(u - t, h - 0.2, 0.24));
        B.quad(f(u - t, -0.1, 0), f(u - t, -0.1, 0.24), f(u - t, h - 0.2, 0.24), f(u - t, h - 0.2, 0));
        B.quad(f(u + t, -0.1, 0), f(u + t, -0.1, 0.24), f(u + t, h - 0.2, 0.24), f(u + t, h - 0.2, 0));
      }
      S.tri(f(-0.72, h + 0.02, 0.22), f(0.72, h + 0.02, 0.22), f(0, h + 0.5, 0.22));
      S.quad(f(-0.72, h + 0.02, 0), f(-0.72, h + 0.02, 0.22), f(0, h + 0.5, 0.22), f(0, h + 0.5, 0));
      S.quad(f(0.72, h + 0.02, 0), f(0.72, h + 0.02, 0.22), f(0, h + 0.5, 0.22), f(0, h + 0.5, 0));
    }
  }
  const at: Vec3 = [CX, 0, 0];
  N.put(b, tint(P.reliefRed, -0.08), at);
  S.put(b, tint(wall, 0.08), at);
  Y.put(b, P.reliefYellow, at);
  C.put(b, tint(P.reliefGreen, 0.02), at);
  G.put(b, P.reliefRed, at);
}

/** A reused column: shafts of unlike stone, each with its own limestone capital. */
export function oldColumn(b: Builder, i: number, x: number, z: number, y = 0, h = COLH, r = 0.36): void {
  const stones = [P.aswanGranite, P.greyGranite, P.thebanLimestone, P.aswanGranite, P.cairoLimestone];
  const c = stones[Math.floor(hash(i, 5) * 5)], foot = 0.2 + hash(i, 9) * 0.35;
  b.lathe([[r * 1.35, 0], [r * 1.35, foot], [r, foot], [r * 0.88, h - 0.72], [r * 1.5, h - 0.16]], c, { at: [CX + x, y, z], segs: 8, jitter: false });
  b.box(r * 3, 0.18, r * 3, tint(STONE, 0.04), { at: [CX + x, y + h - 0.18, z], jitter: false });
}

/** The two rows of the nave. `keep` says which still stand; one that has gone may be a brick pier. */
export function naveColumns(b: Builder, keep: (i: number) => boolean | 'pier' = () => true): void {
  let i = 0;
  for (const s of [-1, 1]) for (const z of COLZ) {
    const k = keep(i);
    if (k === 'pier') b.box(0.95, COLH, 0.95, mix(P.romanBrickEgypt, P.mudPlasterNile, 0.35), { at: [CX + s * COLX, 0, z], jitter: false });
    else if (k) oldColumn(b, i, s * COLX, z);
    i++;
  }
}

export function paving(b: Builder, color: number): void {
  b.box(IW * 2, 0.06, IZ1 - ZS, color, { at: [CX, 0, (IZ1 + ZS) / 2], jitter: false });
  b.box(20.6, 0.05, 11.2, color, { at: [CX, 0, (ZS + IZ0) / 2], jitter: false });
}

/** Solid ground plan of the great walls, with the west door left open or not. */
export function churchColliders(b: Builder, solid: boolean): void {
  if (solid) {
    b.collider(HW * 2, Z1 - Z0, { at: [CX, 0, (Z0 + Z1) / 2] });
    return;
  }
  b.collider(T, Z1 - Z0, { at: [CX - HW + T / 2, 0, (Z0 + Z1) / 2] });
  b.collider(T, Z1 - Z0, { at: [CX + HW - T / 2, 0, (Z0 + Z1) / 2] });
  for (const s of [1, -1]) b.collider(HW - 0.95, T, { at: [CX + s * (HW + 0.95) / 2, 0, Z1 - T / 2] });
  b.collider(HW * 2, ZS + 1.1 - Z0, { at: [CX, 0, (Z0 + ZS + 1.1) / 2] });
}

// ------------------------------------------------------------------ the keep

export const KX = 15.4, KZ = -14, KW = 8;
/** Three floors of mud brick with a door on the first floor, reached by a bridge from a separate stair. `tall` adds a fourth and a chapel dome. */
export function keep(b: Builder, o: { tall?: boolean; plaster?: number; bridge?: 'draw' | 'fixed' | 'none'; worn?: boolean }): void {
  const wall = o.plaster ?? P.mudPlasterNile, y = 9.6;
  b.batterWall(KW, y, KW, wall, { at: [KX, 0, KZ], batter: 0.025, jitter: false });
  const slit = (yy: number, u: number, f: '+z' | '-z' | '+x' | '-x') => {
    const d = KW / 2 - 0.025 * yy;
    const at: Vec3 = f === '+z' ? [KX + u, yy, KZ + d] : f === '-z' ? [KX + u, yy, KZ - d] : f === '+x' ? [KX + d, yy, KZ + u] : [KX - d, yy, KZ + u];
    b.panel(0.35, 0.8, tint(wall, -0.4), { at, facing: f, depth: 0.05 });
  };
  for (const f of ['+z', '-z', '+x', '-x'] as const) for (const yy of [5.2, 8]) for (const u of [-2.3, 2.3]) slit(yy, u, f);
  // the door, 4 m up
  b.panel(1.5, 2.3, tint(wall, 0.05), { at: [KX, 3.9, KZ + KW / 2 - 0.1], depth: 0.1 });
  b.panel(1.0, 1.95, P.cedarMast, { at: [KX, 4, KZ + KW / 2 - 0.1], depth: 0.16 });
  // the stair: a separate block, 3 m away
  const zs = KZ + KW / 2 + 3;
  b.box(2, 4, 1.8, tint(wall, -0.03), { at: [KX, 0, zs + 0.9], jitter: false });
  b.stairs(1.4, 4, 4.6, 14, tint(wall, 0.02), { at: [KX, 0, zs + 1.8 + 2.3] });
  if (o.bridge !== 'none') {
    b.box(1.2, 0.14, 3.2, P.palmLog, { at: [KX, 3.94, zs - 1.55], jitter: false });
    if (o.bridge !== 'fixed') for (const s of [1, -1]) b.beam([KX + s * 0.55, 4.05, zs - 0.4], [KX + s * 0.55, 6.6, KZ + KW / 2 - 0.18], 0.05, 0.05, P.palmLog, { jitter: false });
  }
  const w1 = KW - 0.05 * y;
  if (o.tall) {
    b.batterWall(w1, 3.3, w1, tint(wall, 0.02), { at: [KX, y, KZ], batter: 0.025, jitter: false });
    for (const s of [1, -1]) {
      b.panel(0.6, 1.1, tint(wall, -0.4), { at: [KX + s * 1.8, y + 1.2, KZ + w1 / 2 - 0.03], shape: 'pointed', depth: 0.05 });
      b.panel(0.6, 1.1, tint(wall, -0.4), { at: [KX + w1 / 2 - 0.03, y + 1.2, KZ + s * 1.8], facing: '+x', shape: 'pointed', depth: 0.05 });
      b.panel(0.6, 1.1, tint(wall, -0.4), { at: [KX - w1 / 2 + 0.03, y + 1.2, KZ + s * 1.8], facing: '-x', shape: 'pointed', depth: 0.05 });
    }
    const w2 = w1 - 0.05 * 3.3;
    b.mudRoof(w2, w2, wall, { at: [KX, y + 3.3, KZ], parapet: 0.7, spacing: 0.9 });
    b.mudDome(3.4, 1.3, P.limewashNile, { at: [KX - 1.5, y + 3.5, KZ - 1.5], opening: false, low: true });
  } else b.mudRoof(w1, w1, wall, { at: [KX, y, KZ], parapet: o.worn ? 0.25 : 0.7, spacing: 0.9 });
}
export function keepColliders(b: Builder): void {
  b.collider(KW, KW, { at: [KX, 0, KZ] });
  b.collider(2, 6.4, { at: [KX, 0, KZ + KW / 2 + 6.2] });
}

// ------------------------------------------------------------------ the yard

/** The mud wall of the holding, tied to the back corners of the church, with one gate in front. */
export function yardWall(b: Builder, color: number, worn = false): void {
  const h = 3.4, t = 0.9, X = 21.3, zb = -30.3, zf = 31.3, g = 1.5;
  const run = (x0: number, z0: number, x1: number, z1: number, k: number) => {
    const alongX = z0 === z1, len = alongX ? x1 - x0 : z1 - z0, n = worn ? Math.max(1, Math.round(len / 6)) : 1;
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) / n, hh = worn ? 0.5 + hash(i, k) * 2.4 : h, L = len / n + (worn ? 0 : 0);
      b.batterWall(alongX ? L : t, hh, alongX ? t : L, color, { at: [x0 + (x1 - x0) * c, 0, z0 + (z1 - z0) * c], batter: alongX ? { front: 0.05, back: 0.05, side: 0 } : { front: 0, back: 0, side: 0.05 }, jitter: false });
    }
    b.collider(alongX ? len : t, alongX ? t : len, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
  };
  run(-X, zb, -X, zf, 1);
  run(X, zb, X, zf, 2);
  run(-X, zb, CX - HW + 0.5, zb, 3);
  run(CX + HW - 0.5, zb, X, zb, 4);
  run(-X - t / 2, zf, CX - g, zf, 5);
  run(CX + g, zf, X + t / 2, zf, 6);
  if (!worn) {
    b.batterWall(6, 4.8, 2.2, tint(color, 0.02), { at: [CX, 0, zf - 0.4], batter: 0.03, door: { w: 1.7, h: 2.7, through: true, frame: P.thebanLimestone, cavetto: false }, jitter: false });
  }
}

/** A round stone well-head with its pulley frame. */
export function well(b: Builder, at: Vec3): void {
  b.group({ at }, () => {
    b.lathe([[1.05, 0], [1.0, 0.75], [0.72, 0.75], [0.7, 0.1]], P.thebanLimestone, { segs: 10, jitter: false });
    b.cyl(0.7, 0.04, tint(P.nileWater, -0.25), { at: [0, 0.12, 0], segs: 10, jitter: false });
    for (const s of [1, -1]) b.box(0.13, 2.1, 0.13, P.palmLog, { at: [s * 0.95, 0, 0], jitter: false });
    b.log(0.07, 2.2, P.palmLog, { at: [0, 2.02, 0], segs: 6, jitter: false });
  });
}

/**
 * A row of vaulted mud-brick cells along Z, doors on the side `face` (+1 looks to +X). Each is `w` wide and
 * `len` deep, rising h over walls. One piece each for walls, vaults and doors: about 30 triangles a cell.
 */
export function cellRow(b: Builder, x: number, z: number, face: 1 | -1, n: number, o: { w: number; len: number; walls: number; h: number; wall?: number; vault?: number }): void {
  const V = new Tri(), W = new Tri(), D = new Tri(), J = new Tri(), X = o.len / 2, k = 5;
  const curve: V2[] = [];
  for (let i = 0; i <= k; i++) {
    const c = -Math.cos((i / k) * Math.PI);
    curve.push([(c * o.w) / 2, o.walls + o.h * (1 - c * c)]);
  }
  for (let i = 0; i < n; i++) {
    const zc = (i - (n - 1) / 2) * o.w;
    for (let j = 0; j < k; j++) V.quad([-X, curve[j][1], zc + curve[j][0]], [X, curve[j][1], zc + curve[j][0]], [X, curve[j + 1][1], zc + curve[j + 1][0]], [-X, curve[j + 1][1], zc + curve[j + 1][0]]);
    for (const s of [1, -1]) for (let j = 1; j < k - 0; j++) W.tri([s * X, o.walls, zc - o.w / 2], [s * X, curve[j][1], zc + curve[j][0]], [s * X, curve[j + 1][1], zc + curve[j + 1][0]]);
    const f = face * (X + 0.03), g = face * (X + 0.06), dw = 0.42, dh = 1.75;
    J.quad([f, 0, zc - dw - 0.14], [f, 0, zc + dw + 0.14], [f, dh + 0.16, zc + dw + 0.14], [f, dh + 0.16, zc - dw - 0.14]);
    D.quad([g, 0, zc - dw], [g, 0, zc + dw], [g, dh, zc + dw], [g, dh, zc - dw]);
    const r = -face * (X + 0.03);
    D.quad([r, o.walls + 0.1, zc - 0.18], [r, o.walls + 0.1, zc + 0.18], [r, o.walls + 0.5, zc + 0.18], [r, o.walls + 0.5, zc - 0.18]);
  }
  W.box(-X, X, 0, o.walls, (-n * o.w) / 2, (n * o.w) / 2);
  const wall = o.wall ?? P.mudPlasterNile, at: Vec3 = [x, 0, z];
  V.put(b, o.vault ?? P.mudBrickEgypt, at);
  W.put(b, wall, at);
  J.put(b, tint(wall, 0.06), at);
  D.put(b, tint(wall, -0.45), at);
}

/**
 * A round-headed opening drawn flat on a wall: a pale surround and the opening itself, 7 triangles each.
 * `at` is the foot of the opening on the wall's face; `rotY` 0 looks to +Z.
 */
export function flatArch(b: Builder, w: number, h: number, at: Vec3, rotY: number, o: { frame?: number; glass?: number; edge?: number }): void {
  const fan = (ww: number, hh: number, y0: number, d: number, color: number) => {
    const T = new Tri(), r = ww / 2, pts: V2[] = [[-r, y0], [r, y0]];
    for (let i = 0; i <= 5; i++) pts.push([r * Math.cos((i / 5) * Math.PI), hh - r + r * Math.sin((i / 5) * Math.PI)]);
    for (let i = 1; i + 1 < pts.length; i++) T.tri([pts[0][0], pts[0][1], d], [pts[i][0], pts[i][1], d], [pts[i + 1][0], pts[i + 1][1], d]);
    T.put(b, color, [0, 0, 0]);
  };
  const e = o.edge ?? 0.16;
  b.group({ at, rotY }, () => {
    if (o.frame !== undefined) fan(w + e * 2, h + e, -e * 0.7, 0.05, o.frame);
    fan(w, h, 0, 0.09, o.glass ?? P.windowDark);
  });
}
