import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';
import { Q, SHADE, dungCakes, flats, floors, leaves, oneOf, opening, pot, trait } from '../home/shared';

/*
 * The farm. The plot is 34 × 34 (x and z from -17 to 17), a lane along the front (+Z). On the main plot
 * the yard stands front left (x -16 to 2.5, z 0 to 15.5), the well or the pump front right, and field
 * strips fill the back and the rest of the right side. Other plots are the same thing or its mirror
 * image, by seed: everything goes through `mirror`, so a building is written once for the main plot.
 *
 * Farms repeat by the dozen, so all of it is cheap: a row of crops is a prism, a beast or a cart is one
 * mesh with only the faces that are seen.
 *
 * The season is early winter, when most of what this country grows stands together: wheat and barley
 * just up, mustard in flower, the last cotton in the boll, cane uncut, millet stooked on its stubble.
 */

export { Q, SHADE, oneOf, trait };

export type Rect = [number, number, number, number];
type Pt = [number, number];

export const HALF = 16.9;

// ---------------------------------------------------------------- the mirror

export interface Mirror {
  s: 1 | -1;
  /** A point. */
  p(x: number, y: number, z: number): Vec3;
  /** A box by its limits. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o?: { jitter?: boolean; glow?: boolean }): void;
  /** A mud wall or room by its limits: a box a little narrower at the top. */
  mud(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, inset?: number): void;
  /** Level flat ground or roof by its limits. */
  flat(rects: Rect[], y: number, color: number): void;
  f(facing: '+x' | '-x' | '+z' | '-z'): Facing;
  /** A turn about the vertical. */
  r(a: number): number;
  solid(x0: number, x1: number, z0: number, z1: number): void;
}

/** The main plot has its well on the right; half the others have it on the left. */
export function mirror(b: Builder): Mirror {
  const s: 1 | -1 = b.variant === 0 || trait(b, 'hand') < 0.5 ? 1 : -1;
  const lim = (x0: number, x1: number): Pt => (s > 0 ? [x0, x1] : [-x1, -x0]);
  return {
    s,
    p: (x, y, z) => [s * x, y, z],
    box(x0, x1, y0, y1, z0, z1, color, o = Q) {
      b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(s * (x0 + x1)) / 2, y0, (z0 + z1) / 2], ...o });
    },
    mud(x0, x1, y0, y1, z0, z1, color, inset = 0.09) {
      const S = new Soup();
      const [a, c] = lim(x0, x1);
      const lo: Vec3[] = [[a, y0, z1], [c, y0, z1], [c, y0, z0], [a, y0, z0]];
      const hi: Vec3[] = [[a + inset, y1, z1 - inset], [c - inset, y1, z1 - inset], [c - inset, y1, z0 + inset], [a + inset, y1, z0 + inset]];
      for (let i = 0; i < 4; i++) S.quad(lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]);
      S.quad(hi[0], hi[1], hi[2], hi[3]);
      S.add(b, color);
    },
    flat(rects, y, color) {
      floors(b, rects.map(([x0, x1, z0, z1]) => [...lim(x0, x1), z0, z1] as Rect), y, color);
    },
    f: (facing) => (s > 0 || facing.endsWith('z') ? facing : facing === '+x' ? '-x' : '+x'),
    r: (a) => s * a,
    solid(x0, x1, z0, z1) {
      b.collider(x1 - x0, z1 - z0, { at: [(s * (x0 + x1)) / 2, 0, (z0 + z1) / 2] });
    },
  };
}

// ---------------------------------------------------------------- a bag of faces

/** Loose faces gathered into one piece. */
export class Soup {
  pos: number[] = [];
  tri(a: Vec3, c: Vec3, d: Vec3): void {
    this.pos.push(...a, ...c, ...d);
  }
  quad(a: Vec3, c: Vec3, d: Vec3, e: Vec3): void {
    this.tri(a, c, d);
    this.tri(a, d, e);
  }
  /** A box by its limits, without the underside: ten triangles. `top` false leaves the lid off too. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    const p: Pt[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    for (let i = 0; i < 4; i++) {
      const [a, c] = [p[i], p[(i + 1) % 4]];
      this.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]);
    }
    if (top) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  /** A wheel standing in the YZ plane at x: a tread and two faces. */
  wheel(x: number, y: number, z: number, r: number, w: number, n = 9): void {
    const p = (k: number, xx: number, rr = r): Vec3 => [xx, y + Math.cos((k / n) * Math.PI * 2) * rr, z + Math.sin((k / n) * Math.PI * 2) * rr];
    for (let k = 0; k < n; k++) {
      this.quad(p(k, x - w / 2), p(k + 1, x - w / 2), p(k + 1, x + w / 2), p(k, x + w / 2));
      for (const e of [-1, 1]) this.tri(p(k, x + (e * w) / 2), p(k + 1, x + (e * w) / 2), [x + (e * w) / 2, y, z]);
    }
  }
  /** An open wheel: a flat rim and spokes, seen from both sides. */
  spoked(x: number, y: number, z: number, r: number, n = 12, spokes = 8): void {
    const p = (k: number, rr: number): Vec3 => [x, y + Math.cos((k / n) * Math.PI * 2) * rr, z + Math.sin((k / n) * Math.PI * 2) * rr];
    for (let k = 0; k < n; k++) this.quad(p(k, r), p(k + 1, r), p(k + 1, r * 0.84), p(k, r * 0.84));
    for (let k = 0; k < spokes; k++) {
      const a = ((k + 0.5) / spokes) * n;
      this.quad(p(a - 0.9, r * 0.12), p(a + 0.9, r * 0.12), p(a + 0.09, r * 0.86), p(a - 0.09, r * 0.86));
    }
  }
  add(b: Builder, color: number, at: Vec3 = [0, 0, 0], rotY = 0, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { at, rotY, jitter: false, ...o });
  }
}

// ---------------------------------------------------------------- fields

export type Crop = 'wheat' | 'ripe' | 'barley' | 'mustard' | 'gram' | 'cotton' | 'millet' | 'cane' | 'fodder' | 'tobacco' | 'indigo' | 'rice' | 'ploughed';

const SOIL = 0xa98f6b;

/** Crop rows running along Z: each a low prism, broken into `n` lengths of uneven height. */
function rows(b: Builder, [x0, x1, z0, z1]: Rect, y0: number, h: number, step: number, wide: number, color: number, o: { n?: number; rough?: number; seed?: number; flat?: number } = {}): void {
  const S = new Soup();
  const n = o.n ?? 1;
  const rnd = mulberry32(o.seed ?? 5);
  const count = Math.max(1, Math.floor((x1 - x0) / step));
  const pitch = (x1 - x0) / count;
  const w = (pitch * wide) / 2;
  const t = w * (o.flat ?? 0);
  for (let i = 0; i < count; i++) {
    const x = x0 + pitch * (i + 0.5);
    let ha = h * (1 - rnd() * (o.rough ?? 0));
    for (let k = 0; k < n; k++) {
      const [za, zb] = [z0 + 0.2 + ((z1 - z0 - 0.4) * k) / n, z0 + 0.2 + ((z1 - z0 - 0.4) * (k + 1)) / n];
      const hb = h * (1 - rnd() * (o.rough ?? 0));
      for (const e of [-1, 1]) S.quad([x + e * w, y0, za], [x + e * w, y0, zb], [x + e * t, y0 + hb, zb], [x + e * t, y0 + ha, za]);
      if (t) S.quad([x - t, y0 + ha, za], [x + t, y0 + ha, za], [x + t, y0 + hb, zb], [x - t, y0 + hb, zb]);
      ha = hb;
    }
    if (h > 0.4) for (const z of [z0 + 0.2, z1 - 0.2]) S.tri([x - w, y0, z], [x + w, y0, z], [x, y0 + h * 0.9, z]);
  }
  S.add(b, color);
}

/** Little upright flecks scattered over a field: bolls, flower heads. Two triangles each. */
function flecks(b: Builder, [x0, x1, z0, z1]: Rect, n: number, y: number, size: number, color: number, seed: number): void {
  const S = new Soup();
  const rnd = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const [x, z, yy] = [x0 + 0.4 + rnd() * (x1 - x0 - 0.8), z0 + 0.4 + rnd() * (z1 - z0 - 0.8), y * (0.75 + rnd() * 0.4)];
    S.tri([x - size, yy, z], [x + size, yy, z], [x, yy + size * 1.5, z]);
    S.tri([x, yy, z - size], [x, yy, z + size], [x, yy + size * 1.5, z]);
  }
  S.add(b, color);
}

/** One field strip under one crop. Its rows run along Z (or along X if `across`, on a strip wider than deep). */
export function crop(b: Builder, m: Mirror, rect: Rect, kind: Crop, seed: number): void {
  return b.lasting(() => {
    const [a, c] = m.s > 0 ? [rect[0], rect[1]] : [-rect[1], -rect[0]];
    const r: Rect = [a, c, rect[2], rect[3]];
    const wide = c - a > (r[3] - r[2]) * 1.4;
    const tone = ((seed * 7) % 5) * 0.008 - 0.016;
    const soil: Partial<Record<Crop, number>> = { ripe: P.wheatRipe, millet: 0xbfa878, fodder: 0x8a9a5c };
    floors(b, [r], 0.035, tint(soil[kind] ?? SOIL, tone));
    const draw = (q: Rect): void => {
      const area = (q[1] - q[0]) * (q[3] - q[2]);
      if (kind === 'wheat') rows(b, q, 0.03, 0.24, 1.0, 0.86, tint(P.wheatGreen, tone));
      else if (kind === 'barley') rows(b, q, 0.03, 0.3, 1.05, 0.84, tint(mix(P.wheatGreen, P.wheatRipe, 0.35), tone));
      else if (kind === 'ripe') rows(b, q, 0.03, 0.55, 1.1, 0.95, tint(P.wheatRipe, tone), { flat: 0.4 });
      else if (kind === 'gram') rows(b, q, 0.03, 0.2, 1.2, 0.6, tint(P.leaf, tone));
      else if (kind === 'fodder') rows(b, q, 0.03, 0.3, 0.95, 0.9, tint(mix(P.leaf, P.wheatGreen, 0.4), tone), { flat: 0.55 });
      else if (kind === 'rice') rows(b, q, 0.03, 0.42, 1.0, 0.7, tint(mix(P.paddyGreen, P.paddyStubble, 0.6), tone));
      else if (kind === 'ploughed') rows(b, q, 0.02, 0.14, 0.95, 0.96, tint(SOIL, -0.06));
      else if (kind === 'indigo') rows(b, q, 0.03, 0.6, 1.2, 0.7, tint(0x5c8268, tone), { flat: 0.3 });
      else if (kind === 'tobacco') rows(b, q, 0.03, 0.5, 1.4, 0.72, tint(0x7f9a4a, tone), { flat: 0.45, n: 5, rough: 0.5, seed });
      else if (kind === 'mustard') {
        rows(b, q, 0.03, 0.6, 1.15, 0.95, tint(0x809a48, tone), { flat: 0.5 });
        rows(b, q, 0.5, 0.45, 1.15, 0.85, tint(P.mustardField, tone), { flat: 0.3, n: 4, rough: 0.4, seed });
      } else if (kind === 'cotton') {
        rows(b, q, 0.03, 0.72, 1.35, 0.62, tint(mix(P.leafDark, P.bark, 0.18), tone), { flat: 0.35, n: 3, rough: 0.35, seed });
        flecks(b, q, Math.round(area * 0.75), 0.5, 0.17, P.white, seed);
      } else if (kind === 'cane') {
        rows(b, q, 0.03, 1.5, 1.25, 0.72, tint(0xa3a45e, tone), { flat: 0.75 });
        rows(b, q, 1.2, 1.35, 1.25, 1.0, tint(0x86a452, tone), { flat: 0.25, n: 6, rough: 0.45, seed });
      } else {
        // millet cut and stooked on its stubble
        rows(b, q, 0.03, 0.14, 1.1, 0.35, tint(P.thatchOld, 0.06));
        const n = Math.max(3, Math.round(area / 15));
        const long = q[3] - q[2];
        for (let i = 0; i < n; i++) b.cyl(0.52, 1.7, tint(P.reed, (i % 3) * 0.03 - 0.05), { at: [(q[0] + q[1]) / 2 + (i % 2 ? 1 : -1) * (q[1] - q[0]) * 0.22, 0.03, q[2] + (long * (i + 0.5)) / n], segs: 6, rTop: 0.2, ...Q });
      }
    };
    // rows that run across: the strip is drawn turned a quarter round
    if (wide) b.group({ rotY: Math.PI / 2 }, () => draw([-r[3], -r[2], r[0], r[1]]));
    else draw(r);
  });
}

/** `n` crops for this plot, all different, from the list given. The main plot takes the first ones. */
export function crops(b: Builder, key: string, list: readonly Crop[], n: number): Crop[] {
  if (b.variant === 0) return list.slice(0, n);
  return [...list].map((c, i): [number, Crop] => [trait(b, `${key}${i}`), c]).sort((x, y) => x[0] - y[0]).map(([, c]) => c).slice(0, n);
}

/** Low earth banks along lines given as [x0, z0, x1, z1], square to the plot. One piece, six triangles each. */
export function bunds(b: Builder, m: Mirror, lines: [number, number, number, number][], h = 0.2, w = 0.6, color = mix(P.grassDry, P.dungFloor, 0.45)): void {
  const S = new Soup();
  for (const [x0, z0, x1, z1] of lines) {
    const l = Math.hypot(x1 - x0, z1 - z0) || 1;
    const [nx, nz] = [((z1 - z0) / l) * w * 0.5, (-(x1 - x0) / l) * w * 0.5];
    const p = (x: number, y: number, z: number): Vec3 => m.p(x, y, z);
    for (const e of [1, -1]) S.quad(p(x0 + e * nx, 0, z0 + e * nz), p(x1 + e * nx, 0, z1 + e * nz), p(x1, h, z1), p(x0, h, z0));
    S.tri(p(x0 + nx, 0, z0 + nz), p(x0 - nx, 0, z0 - nz), p(x0, h, z0));
    S.tri(p(x1 + nx, 0, z1 + nz), p(x1 - nx, 0, z1 - nz), p(x1, h, z1));
  }
  S.add(b, color);
}

/** The bank round the plot, with a gap for the way in from the lane (x from g0 to g1). */
export function edge(b: Builder, m: Mirror, g0: number, g1: number, back = true): void {
  const e = HALF - 0.3;
  const l: [number, number, number, number][] = [[-e, -e, -e, e], [e, -e, e, e], [-e, e, g0, e], [g1, e, e, e]];
  if (back) l.push([-e, -e, e, -e]);
  bunds(b, m, l);
}

/** The fields at the back, cut into strips that run away from the yard. Returns where they are cut. */
export function backFields(b: Builder, m: Mirror, list: readonly Crop[], z0: number, z1: number, n: number): void {
  const x0 = -HALF + 0.6;
  const w = (HALF * 2 - 1.2) / n;
  const ks = crops(b, 'back', list, n);
  const lines: [number, number, number, number][] = [];
  ks.forEach((k, i) => {
    crop(b, m, [x0 + w * i + 0.25, x0 + w * (i + 1) - 0.25, z0, z1], k, b.seed * 5 + i + 1);
    if (i) lines.push([x0 + w * i, z0, x0 + w * i, z1]);
  });
  bunds(b, m, lines, 0.14, 0.45);
}

/** A raised field channel: two earth banks and the water between them. `along` is the run, `across` its middle. */
export function channel(b: Builder, m: Mirror, axis: 'x' | 'z', along: Pt, across: number, w = 0.5, h = 0.22, bank: number = P.dungFloor): void {
  const k = w / 2 + 0.22;
  const line = (o: number): [number, number, number, number] => (axis === 'x' ? [along[0], across + o, along[1], across + o] : [across + o, along[0], across + o, along[1]]);
  bunds(b, m, [line(k), line(-k)], h, 0.5, bank);
  water(b, m, axis === 'x' ? [along[0], along[1], across - k, across + k] : [across - k, across + k, along[0], along[1]], h * 0.55);
}

export function water(b: Builder, m: Mirror, r: Rect, y: number): void {
  const [a, c] = m.s > 0 ? [r[0], r[1]] : [-r[1], -r[0]];
  const S = new Soup();
  S.quad([a, y, r[3]], [c, y, r[3]], [c, y, r[2]], [a, y, r[2]]);
  S.add(b, mix(P.water, P.dungFloor, 0.35), [0, 0, 0], 0, { mat: 'glass' });
}

// ---------------------------------------------------------------- beasts and carts

/** A water buffalo, black, long-backed and without a hump, its horns laid back, nose toward local +Z: about 70 triangles. */
export function buffalo(b: Builder, at: Vec3, rotY: number, lying = false): void {
  return b.loose(() => {
    const d = lying ? -0.55 : 0;
    const S = new Soup();
    const ring = (z: number, w: number, y0: number, y1: number): Vec3[] => [[-w, y0 + d, z], [w, y0 + d, z], [w * 0.75, y1 + d, z], [-w * 0.75, y1 + d, z]];
    const R = [ring(-0.95, 0.24, 0.8, 1.2), ring(-0.5, 0.4, 0.58, 1.36), ring(0.5, 0.38, 0.6, 1.34), ring(0.85, 0.2, 0.86, 1.3), ring(1.4, 0.11, 0.88, 1.12)];
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 4; j++) S.quad(R[i][j], R[i][(j + 1) % 4], R[i + 1][(j + 1) % 4], R[i + 1][j]);
    S.quad(R[0][0], R[0][1], R[0][2], R[0][3]);
    S.quad(R[4][0], R[4][1], R[4][2], R[4][3]);
    if (!lying) for (const x of [-0.24, 0.24]) for (const z of [-0.65, 0.5]) S.box(x - 0.08, x + 0.08, 0, 0.72, z - 0.08, z + 0.08, false);
    S.add(b, 0x3b3633, at, rotY);
    const H = new Soup();
    for (const e of [1, -1]) {
      H.tri([e * 0.12, 1.24 + d, 0.98], [e * 0.12, 1.3 + d, 0.88], [e * 0.42, 1.3 + d, 0.62]);
      H.tri([e * 0.42, 1.3 + d, 0.62], [e * 0.34, 1.24 + d, 0.66], [e * 0.36, 1.44 + d, 0.42]);
    }
    H.add(b, 0x6b6156, at, rotY);
  });
}

/** A farm cart resting on its pole (which points along local +Z): solid wheels for the early centuries, spoked later. 110 to 150 triangles. */
export function cart(b: Builder, at: Vec3, rotY: number, solid: boolean, load?: number): void {
  return b.loose(() => {
    const wood = solid ? P.sugiBoard : P.tungOilWood;
    const W = new Soup();
    for (const e of [1, -1]) solid ? W.wheel(e * 0.8, 0.6, -0.5, 0.6, 0.12, 10) : W.spoked(e * 0.85, 0.72, -0.5, 0.72);
    W.add(b, tint(wood, -0.1), at, rotY);
    b.group({ at, rotY }, () => {
      const T = new Soup();
      T.box(-0.68, 0.68, 0.72, 0.84, -1.6, 0.7);
      for (const e of [1, -1]) {
        T.box(e * 0.66 - 0.04, e * 0.66 + 0.04, 0.84, 1.16, -1.6, 0.7);
        T.quad([e * 0.5, 0.7, 0.6], [e * 0.5, 0.84, 0.6], [e * 0.08, 0.2, 3.0], [e * 0.08, 0.06, 3.0]);
      }
      T.box(-0.8, 0.8, 0.08, 0.2, 2.9, 3.02);
      T.add(b, wood);
      if (load !== undefined) {
        const L = new Soup();
        const lo: Vec3[] = [[-0.62, 0.84, 0.6], [0.62, 0.84, 0.6], [0.62, 0.84, -1.55], [-0.62, 0.84, -1.55]];
        const mid: Vec3[] = [[-0.95, 1.45, 0.85], [0.95, 1.45, 0.85], [0.95, 1.45, -1.8], [-0.95, 1.45, -1.8]];
        const hi: Vec3[] = [[-0.4, 2.0, 0.4], [0.4, 2.0, 0.4], [0.4, 2.0, -1.4], [-0.4, 2.0, -1.4]];
        for (let i = 0; i < 4; i++) {
          L.quad(lo[i], lo[(i + 1) % 4], mid[(i + 1) % 4], mid[i]);
          L.quad(mid[i], mid[(i + 1) % 4], hi[(i + 1) % 4], hi[i]);
        }
        L.quad(hi[0], hi[1], hi[2], hi[3]);
        L.add(b, load);
      }
    });
  });
}

/** A tractor, nose toward local +Z, 3.3 m long, of the plain make of the 1960s and after: about 190 triangles. */
export function tractor(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Soup();
      for (const e of [1, -1]) {
        T.wheel(e * 0.72, 0.68, -0.75, 0.68, 0.34, 11);
        T.wheel(e * 0.62, 0.36, 1.25, 0.36, 0.2, 8);
      }
      T.box(-0.28, 0.28, 0.45, 0.85, -1.0, 1.4);
      T.box(-0.24, 0.24, 1.05, 1.15, -0.95, -0.5);
      T.box(0.16, 0.22, 1.3, 2.05, 0.7, 0.76);
      T.quad([-0.22, 1.36, -0.12], [0.22, 1.36, -0.12], [0.22, 1.5, 0.14], [-0.22, 1.5, 0.14]);
      T.add(b, TYRE);
      const C = new Soup();
      C.box(-0.3, 0.3, 0.82, 1.32, 0.15, 1.5);
      for (const e of [1, -1]) C.box(e * 0.72 - 0.2, e * 0.72 + 0.2, 1.36, 1.44, -1.25, -0.2);
      C.box(-0.26, 0.26, 1.15, 1.5, -1.08, -0.98);
      C.add(b, color);
      const H = new Soup();
      for (const e of [1, -1]) {
        H.wheel(e * 0.9, 0.68, -0.75, 0.3, 0.04, 6);
        H.quad([e * 0.18 - 0.08, 1.0, 1.52], [e * 0.18 + 0.08, 1.0, 1.52], [e * 0.18 + 0.08, 1.16, 1.52], [e * 0.18 - 0.08, 1.16, 1.52]);
      }
      H.add(b, 0xd9d3bd);
    });
  });
}
const TYRE = 0x26262a;

/** The two-wheeled steel trolley a tractor pulls, its drawbar toward local +Z: about 110 triangles. */
export function trolley(b: Builder, at: Vec3, rotY: number, color: number, load?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const W = new Soup();
      for (const e of [1, -1]) W.wheel(e * 0.85, 0.45, -0.3, 0.45, 0.24, 9);
      W.box(-0.06, 0.06, 0.5, 0.6, 1.5, 2.9);
      W.add(b, TYRE);
      const T = new Soup();
      T.box(-0.95, 0.95, 0.75, 0.87, -1.7, 1.5);
      for (const e of [1, -1]) T.box(e * 0.92 - 0.04, e * 0.92 + 0.04, 0.87, 1.4, -1.7, 1.5);
      for (const z of [-1.67, 1.47]) T.box(-0.9, 0.9, 0.87, 1.4, z - 0.04, z + 0.04);
      T.add(b, color);
      if (load !== undefined) b.group({ at: [0, 1.15, -0.1] }, () => b.hip(1.75, 3.0, 0.65, load, { ridge: 1.4, ...Q }));
    });
  });
}

// ---------------------------------------------------------------- about the yard

/** A round stack of straw or cut stalks with a thatched cap: about 65 triangles. */
export function stack(b: Builder, at: Vec3, r: number, h: number, color: number): void {
  return b.loose(() => {
    b.lathe([[r * 0.85, 0], [r, h * 0.55], [r * 0.62, h * 0.82], [0, h]], color, { at, segs: 9 });
    b.cone(r * 0.28, h * 0.12, tint(color, -0.1), { at: [at[0], at[1] + h * 0.92, at[2]], segs: 6, ...Q });
  });
}

/** A bitaura: dung cakes piled for the rains and plastered over, long and round-backed, scored by hand. About 50 triangles. */
export function bitaura(b: Builder, m: Mirror, x: number, z: number, l: number, rotY = 0): void {
  return b.loose(() => {
    b.group({ at: m.p(x, 0, z), rotY: m.r(rotY) }, () => {
      const S = new Soup();
      const pr: Pt[] = [[0.75, 0], [0.82, 0.8], [0.5, 1.45], [0, 1.72], [-0.5, 1.45], [-0.82, 0.8], [-0.75, 0]];
      for (let i = 0; i + 1 < pr.length; i++) {
        const [[a, y0], [c, y1]] = [pr[i], pr[i + 1]];
        S.quad([a, y0, l / 2], [a, y0, -l / 2], [c, y1, -l / 2 + y1 * 0.12], [c, y1, l / 2 - y1 * 0.12]);
        for (const e of [1, -1]) S.tri([a, y0, e * (l / 2 - y0 * 0.12)], [c, y1, e * (l / 2 - y1 * 0.12)], [0, 0, e * (l / 2)]);
      }
      S.add(b, 0x8a7656);
      for (const [f, x0] of [['+x', 0.83], ['-x', -0.83]] as const) flats(b, [0.25, 0.5, 0.75].map((k): Rect => [(k - 0.5) * l, 0.1, 0.09, 0.62]), 0x74624a, [x0, 0, 0], f, 0.01);
    });
  });
}

/** A mud wall along X or Z from a to c with its top rounded off, and nothing else: ten triangles. */
export function yardWall(b: Builder, m: Mirror, axis: 'x' | 'z', a: number, c: number, at: number, h: number, color: number, t = 0.5): void {
  if (axis === 'x') m.mud(a, c, 0, h, at - t / 2, at + t / 2, color, t * 0.24);
  else m.mud(at - t / 2, at + t / 2, 0, h, a, c, color, t * 0.24);
  if (axis === 'x') m.solid(a, c, at - t / 2, at + t / 2);
  else m.solid(at - t / 2, at + t / 2, a, c);
}

/** A flat earth roof over a room: a slab of beaten earth on branches, a little wider than the walls. */
export function earthRoof(m: Mirror, x0: number, x1: number, z0: number, z1: number, y: number, color: number, over = 0.12): void {
  m.box(x0 - over, x1 + over, y - 0.02, y + 0.2, z0 - over, z1 + over, color);
}

/** A plain door on a wall. */
export function door(b: Builder, m: Mirror, x: number, z: number, facing: '+x' | '-x' | '+z' | '-z', color: number = P.oak, w = 0.9, h = 1.85): void {
  flats(b, [[0, 0, w + 0.24, h + 0.12]], tint(color, -0.08), m.p(x, 0, z), m.f(facing), 0.02);
  leaves(b, w, h, color, m.p(x, 0, z), m.f(facing), 0.035);
}

/** A cooking hearth of clay, burning, with a pot on it. */
export function hearth(b: Builder, m: Mirror, x: number, z: number, mud: number): void {
  b.lathe([[0.42, 0], [0.4, 0.24], [0.24, 0.24], [0.24, 0]], tint(mud, -0.1), { at: m.p(x, 0.04, z), segs: 6, start: 0.5, sweep: 5.3, ...Q });
  b.loose(() => {
    b.cyl(0.2, 0.07, P.windowLit, { at: m.p(x, 0.07, z), segs: 5, ...Q });
    pot(b, m.p(x, 0.26, z), 0.2, 0x5a4a42);
    b.light(m.p(x, 0, z), 2.6, 0xff8a3c);
  });
}

// ---------------------------------------------------------------- the mud house, 1300 to the 1980s

/** Where the parts of the mud house stand (main plot; `mirror` turns it round). Three stages share them. */
export const MH = { x0: -15.2, x1: 1.0, back: 1.2, mid: 5.6, front: 14.4, gate: -3.4 };

/** The mud colour of this plot's house. */
export const mudOf = (b: Builder): number => oneOf(b, 'mud', [P.mudWall, tint(P.mudWall, 0.05), mix(P.mudWall, P.gobarPlaster, 0.5), mix(P.mudWall, P.ochreWash, 0.18)]);

export interface House {
  mud: number;
  roof: number;
  /** Heights of the two rooms of the back range, and where they meet. */
  h1: number;
  h2: number;
  cut: number;
  /** Front end of the side range, and its height. */
  side: number;
  hs: number;
  two: boolean;
}

export function houseOf(b: Builder): House {
  const mud = mudOf(b);
  return {
    mud,
    roof: tint(mix(P.dungFloor, mud, 0.3), 0.04),
    h1: 3.1,
    h2: 2.65,
    cut: b.variant === 0 ? -7.6 : -9.5 + trait(b, 'cut') * 3.6,
    side: b.variant === 0 ? 11.2 : 9 + trait(b, 'side') * 3,
    hs: 2.35,
    two: b.variant === 0 || trait(b, 'two') < 0.65,
  };
}

/**
 * The house of the well farm and the canal farm, and what is left of it beside the tube well: two flat-roofed
 * rooms at the back of the yard, a cattle byre down one side. `part` 'old' leaves only the back range.
 */
export function mudHouse(b: Builder, m: Mirror, h: House, part: 'all' | 'old' = 'all'): void {
  const { mud, roof } = h;
  const { x0, x1, back, mid } = MH;
  const end = h.two ? x1 : -4.2;
  // the back range
  m.mud(x0, h.cut, 0, h.h1, back, mid, mud);
  earthRoof(m, x0, h.cut, back, mid, h.h1, roof);
  m.mud(h.cut, end, 0, h.h2, back + 0.15, mid - 0.1, tint(mud, 0.02));
  earthRoof(m, h.cut + 0.13, end, back + 0.15, mid - 0.1, h.h2, tint(roof, 0.02));
  m.solid(x0, end, back, mid);
  door(b, m, (x0 + h.cut) / 2 + 1.2, mid - 0.05, '+z', P.oakDark);
  door(b, m, (h.cut + end) / 2, mid - 0.14, '+z', P.oak);
  // beam ends in the wall, and small vents: no windows on the outside
  const ends: Rect[] = [];
  for (let x = x0 + 0.8; x < h.cut - 0.4; x += 1.1) ends.push([m.s * x, h.h1 - 0.34, 0.15, 0.15]);
  flats(b, ends, P.oakDark, [0, 0, mid - 0.09], '+z', 0.02);
  flats(b, ends.map(([x, y, w, k]): Rect => [-x, y, w, k]), P.oakDark, [0, 0, back + 0.09], '-z', 0.02); // on a back wall x runs the other way
  flats(b, [[-(h.cut + end) / 2, 1.75, 0.3, 0.3], [-(x0 + h.cut) / 2 - 1, 2.0, 0.3, 0.3], [-(x0 + h.cut) / 2 + 1.6, 2.0, 0.3, 0.3]].map(([x, y, w, k]): Rect => [m.s * x, y, w, k]), SHADE, [0, 0, back + 0.09], '-z', 0.02);
  // clay spouts through the edge of the roof
  for (const x of [x0 + 1.6, h.cut - 1.4]) b.beam(m.p(x, h.h1 + 0.02, back - 0.05), m.p(x, h.h1 - 0.12, back - 0.65), 0.16, 0.12, P.terracotta, Q);
  if (part === 'old') return;
  // the byre: open to the yard on forked posts, a manger inside
  const bx1 = x0 + 4.2;
  m.mud(x0, x0 + 0.5, 0, h.hs, mid, h.side, mud, 0.05);
  m.mud(x0 + 0.5, bx1, 0, h.hs, h.side - 0.45, h.side, mud, 0.05);
  earthRoof(m, x0, bx1, mid + 0.15, h.side, h.hs, tint(roof, -0.02), 0.2);
  m.box(x0 + 0.5, x0 + 1.2, 0, 0.6, mid + 0.4, h.side - 0.8, tint(mud, 0.05));
  for (const z of [mid + 0.7, (mid + h.side) / 2, h.side - 0.7]) b.cyl(0.1, h.hs, P.oakDark, { at: m.p(bx1 - 0.15, 0, z), segs: 5, ...Q });
  m.solid(x0, bx1, mid, h.side);
}

/** The yard: beaten floor, mud walls and the gap for the gate. */
export function mudYard(b: Builder, m: Mirror, h: House): void {
  const { x0, x1, back, mid, front, gate } = MH;
  m.flat([[x0, x1 + 0.2, back, front], [gate - 1.2, gate + 1.2, front, HALF]], 0.05, tint(P.dungFloor, 0.04));
  const w = tint(h.mud, -0.02);
  const H = 1.75;
  yardWall(b, m, 'x', x0, gate - 1.35, front, H, w);
  yardWall(b, m, 'x', gate + 1.35, x1 + 0.25, front, H, w);
  yardWall(b, m, 'z', h.side, front - 0.25, x0 + 0.25, H, tint(w, 0.015));
  yardWall(b, m, 'z', h.two ? mid - 0.2 : back, front - 0.25, x1, H, tint(w, 0.015));
  if (!h.two) yardWall(b, m, 'x', -4.2, x1, back + 0.25, H, w);
}

/** Cattle fed at the byre: buffaloes and bullocks by seed. */
export function byre(b: Builder, m: Mirror, h: House, n: number): void {
  for (let i = 0; i < n; i++) {
    const z = MH.mid + 1.2 + i * 1.75;
    if (z > h.side - 0.5) return;
    buffalo(b, m.p(MH.x0 + 3, 0.05, z), m.r(-Math.PI / 2 + trait(b, `b${i}`) * 0.3), i % 2 === 1);
  }
}

/** Dung cakes drying on the outside of a wall. */
export function cakes(b: Builder, m: Mirror, x: number, z: number, facing: '+x' | '-x' | '+z' | '-z', n = 8, rows = 4): void {
  return b.loose(() => {
    dungCakes(b, n, rows, m.p(x, 0.35, z), m.f(facing));
  });
}

// ---------------------------------------------------------------- the bullock well

/** Where the well stands, and how high its mound is. */
export const WELL = { x: 9.6, z: 2.6, h: 1.25, r: 1.5, foot: 14.2 };

/**
 * A masonry well on an earth mound with the bullocks' ramp falling away toward the lane. `working`: the
 * leather bucket, the rope and the pair of bullocks at the foot of the ramp.
 */
export function bullockWell(b: Builder, m: Mirror, working: boolean): void {
  const { x, z, h, r, foot } = WELL;
  const earth = tint(P.dungFloor, 0.02);
  const brick = P.lakhauri;
  // the mound: a flat top round the well, sides sloping out, and the long ramp
  const S = new Soup();
  const T: Vec3[] = [[x - 2.5, h, z + 2.2], [x + 2.5, h, z + 2.2], [x + 2.5, h, z - 2.3], [x - 2.5, h, z - 2.3]].map(([a, y, c]) => m.p(a, y, c));
  const G: Vec3[] = [[x - 3.7, 0, z + 2.2], [x + 3.7, 0, z + 2.2], [x + 3.7, 0, z - 3.3], [x - 3.7, 0, z - 3.3]].map(([a, y, c]) => m.p(a, y, c));
  S.quad(T[0], T[1], T[2], T[3]);
  S.quad(T[1], T[2], G[2], G[1]);
  S.quad(T[2], T[3], G[3], G[2]);
  S.quad(T[3], T[0], G[0], G[3]);
  S.quad(T[0], T[1], G[1], G[0]);
  // the ramp, two metres and a half wide, with worn sides
  const a: Vec3[] = [m.p(x - 1.35, h, z + 2.1), m.p(x + 1.35, h, z + 2.1), m.p(x + 1.35, 0.03, foot), m.p(x - 1.35, 0.03, foot)];
  S.quad(a[0], a[1], a[2], a[3]);
  S.quad(a[1], a[2], m.p(x + 2.1, 0, foot), m.p(x + 2.9, 0, z + 2.1));
  S.quad(a[0], a[3], m.p(x - 2.1, 0, foot), m.p(x - 2.9, 0, z + 2.1));
  S.add(b, earth);
  // the shaft: a brick curb, the dark, and a glint of water
  b.lathe([[r + 0.35, 0], [r + 0.35, 0.28], [r - 0.1, 0.28], [r - 0.1, 0.05]], brick, { at: m.p(x, h, z), segs: 14, ...Q });
  b.cyl(r - 0.05, 0.06, 0x2c3436, { at: m.p(x, h, z), segs: 14, ...Q });
  m.flat([[x - 1.3, x + 1.3, z + 1.8, foot]], 0, earth);
  // two posts and the crosspiece that carries the wheel, on the ramp side of the mouth
  const pz = z + r - 0.35;
  for (const e of [1, -1]) m.box(x + e * 0.72 - 0.16, x + e * 0.72 + 0.16, h, h + 1.85, pz - 0.16, pz + 0.16, tint(brick, -0.03));
  b.beam(m.p(x - 1.05, h + 1.9, pz), m.p(x + 1.05, h + 1.9, pz), 0.2, 0.2, P.oakDark, Q);
  // the cistern the bucket is tipped into
  m.box(x + 1.75, x + 2.75, h - 0.1, h + 0.35, z - 1.1, z + 0.5, brick);
  water(b, m, [x + 1.9, x + 2.6, z - 0.95, z + 0.35], h + 0.36);
  m.solid(x - 2.6, x + 2.6, z - 2.4, z + 2.2);
  if (!working) return;
  const W = new Soup();
  W.wheel(m.s * x, h + 1.55, pz, 0.36, 0.14, 9);
  W.add(b, P.oak);
  b.loose(() => {
    // the rope over the wheel: down to the bucket, and down the ramp to the yoke
    const y = 1.05;
    const end = foot - 2.4;
    b.beam(m.p(x, h + 1.9, pz), m.p(x, y + 0.02, end - 0.2), 0.06, 0.06, 0x9a865c, Q);
    b.beam(m.p(x, h + 1.6, pz - 0.36), m.p(x, h + 0.75, pz - 0.36), 0.06, 0.06, 0x9a865c, Q);
    b.lathe([[0.1, -0.3], [0.42, 0], [0.46, 0.42], [0.36, 0.45]], 0x5e4030, { at: m.p(x, h + 0.36, pz - 0.5), segs: 7, ...Q });
    b.beam(m.p(x - 0.85, 1.36, end + 1.0), m.p(x + 0.85, 1.36, end + 1.0), 0.13, 0.12, P.oak, Q);
  });
}
