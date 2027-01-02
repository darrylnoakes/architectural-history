import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';
import { shadeTree } from '../../thin';

/*
 * Local helpers for the office lineage. The plot is 24 m along the street (X) by 26 m deep (Z), the
 * street on +Z (z = +13). The towers here have thousands of windows, so every repeated thing (window
 * panes, spandrels, piers, fins, railings) is drawn into a few merged triangle soups, one per colour,
 * never as one kit primitive per window.
 */

export const PW = 24;
export const PD = 26;
export const HX = PW / 2;
export const HZ = PD / 2;
export const DEG = Math.PI / 180;

type Mat = 'matte' | 'glass';

/**
 * A bag of triangle soups keyed by colour (and material). Push quads and boxes into it while building
 * and call `flush()` once at the end: each colour becomes one piece of the model. Coordinates are in
 * plot metres; flush outside any `b.group`.
 */
export class Soup {
  private bags = new Map<string, { color: number; mat: Mat; pos: number[] }>();
  constructor(private b: Builder) {}

  private bag(color: number, mat: Mat = 'matte'): number[] {
    const k = `${color}:${mat}`;
    let g = this.bags.get(k);
    if (!g) {
      g = { color, mat, pos: [] };
      this.bags.set(k, g);
    }
    return g.pos;
  }

  /** A quad a, b, c, d (in order round its edge). */
  quad(color: number, a: Vec3, b: Vec3, c: Vec3, d: Vec3, mat?: Mat): void {
    this.bag(color, mat).push(...a, ...b, ...c, ...a, ...c, ...d);
  }

  /** A triangle. */
  tri(color: number, a: Vec3, b: Vec3, c: Vec3, mat?: Mat): void {
    this.bag(color, mat).push(...a, ...b, ...c);
  }

  /**
   * An axis-aligned box from (x0, y0, z0) to (x1, y1, z1). `skip` leaves faces off that can never be
   * seen: any of 'bottom', 'top', '+x', '-x', '+z', '-z'. The bottom is left off by default.
   */
  box(color: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip: string[] = ['bottom'], mat?: Mat): void {
    const s = (f: string) => skip.includes(f);
    if (!s('top')) this.quad(color, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], mat);
    if (!s('bottom')) this.quad(color, [x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], mat);
    if (!s('+z')) this.quad(color, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], mat);
    if (!s('-z')) this.quad(color, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], mat);
    if (!s('+x')) this.quad(color, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], mat);
    if (!s('-x')) this.quad(color, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], mat);
  }

  /** Add every soup to the model, one piece per colour. */
  flush(): void {
    for (const { color, mat, pos } of this.bags.values()) {
      if (!pos.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      this.b.add(g, color, { mat, jitter: false });
    }
    this.bags.clear();
  }
}

/**
 * A wall plane: the point `at` on its surface and the way it faces. `u` runs along the wall (to the
 * right as you look at it from outside), `y` is height, `n` is distance out from the surface.
 */
export class Face {
  private c: number;
  private s: number;
  constructor(public at: Vec3, public facing: Facing) {
    const a = facingAngle(facing);
    this.c = Math.cos(a);
    this.s = Math.sin(a);
  }
  /** World (plot) point of wall coordinates u, y, n. */
  p(u: number, y: number, n = 0): Vec3 {
    return [this.at[0] + u * this.c + n * this.s, y, this.at[2] - u * this.s + n * this.c];
  }
  /** World point for a feature anchor just in front of the wall. */
  anchor(u: number, y: number, n = 0.4): Vec3 {
    return this.p(u, y, n);
  }
}

/** Flat rectangles [u, y, w, h] on a wall, standing `n` proud of it, into one soup colour. */
export function rects(S: Soup, color: number, f: Face, list: [number, number, number, number][], n = 0.04, mat?: Mat): void {
  for (const [u, y, w, h] of list) S.quad(color, f.p(u - w / 2, y, n), f.p(u + w / 2, y, n), f.p(u + w / 2, y + h, n), f.p(u - w / 2, y + h, n), mat);
}

/**
 * Raised bars on a wall: piers, fins, string courses, sills. Each is [u, y, w, h, depth]: centred on
 * u, from y to y + h, standing `depth` out from the wall. Front, both sides and top are drawn; give
 * `under` to draw the soffit too (for anything that overhangs above eye level).
 */
export function ribs(S: Soup, color: number, f: Face, list: [number, number, number, number, number][], under = false, n0 = 0): void {
  for (const [u, y, w, h, d] of list) {
    const a = u - w / 2;
    const b = u + w / 2;
    const n1 = n0 + d;
    S.quad(color, f.p(a, y, n1), f.p(b, y, n1), f.p(b, y + h, n1), f.p(a, y + h, n1));
    S.quad(color, f.p(a, y, n0), f.p(a, y, n1), f.p(a, y + h, n1), f.p(a, y + h, n0));
    S.quad(color, f.p(b, y, n1), f.p(b, y, n0), f.p(b, y + h, n0), f.p(b, y + h, n1));
    S.quad(color, f.p(a, y + h, n1), f.p(b, y + h, n1), f.p(b, y + h, n0), f.p(a, y + h, n0));
    if (under) S.quad(color, f.p(a, y, n0), f.p(b, y, n0), f.p(b, y, n1), f.p(a, y, n1));
  }
}

/** The four faces of an axis-aligned block x0..x1 by z0..z1, each with its length, as Face objects. */
export function faces4(x0: number, x1: number, z0: number, z1: number): { f: Face; len: number }[] {
  const xc = (x0 + x1) / 2;
  const zc = (z0 + z1) / 2;
  return [
    { f: new Face([xc, 0, z1], '+z'), len: x1 - x0 },
    { f: new Face([x1, 0, zc], '+x'), len: z1 - z0 },
    { f: new Face([xc, 0, z0], '-z'), len: x1 - x0 },
    { f: new Face([x0, 0, zc], '-x'), len: z1 - z0 },
  ];
}

/** Evenly spaced centres of n bays across a length centred on 0. */
export function bays(n: number, len: number): number[] {
  const p = len / n;
  return Array.from({ length: n }, (_, i) => -len / 2 + (i + 0.5) * p);
}

/** An iron railing along a straight line at ground level: two rails and a picket every `gap`, one soup. */
export function railing(S: Soup, a: [number, number], c: [number, number], y0: number, h: number, color: number, gap = 0.16): void {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const ux = (c[0] - a[0]) / len;
  const uz = (c[1] - a[1]) / len;
  const t = 0.025;
  const n = Math.max(1, Math.round(len / gap));
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ((c[0] - a[0]) * i) / n;
    const z = a[1] + ((c[1] - a[1]) * i) / n;
    // a picket: two crossed thin quads
    S.quad(color, [x - ux * t, y0, z - uz * t], [x + ux * t, y0, z + uz * t], [x + ux * t, y0 + h, z + uz * t], [x - ux * t, y0 + h, z - uz * t]);
    S.quad(color, [x + uz * t, y0, z - ux * t], [x - uz * t, y0, z + ux * t], [x - uz * t, y0 + h, z + ux * t], [x + uz * t, y0 + h, z - ux * t]);
  }
  for (const y of [y0 + 0.12, y0 + h - 0.06]) {
    S.quad(color, [a[0] + uz * t * 1.5, y, a[1] - ux * t * 1.5], [c[0] + uz * t * 1.5, y, c[1] - ux * t * 1.5], [c[0] + uz * t * 1.5, y + 0.05, c[1] - ux * t * 1.5], [a[0] + uz * t * 1.5, y + 0.05, a[1] - ux * t * 1.5]);
    S.quad(color, [a[0], y + 0.05, a[1]], [c[0], y + 0.05, c[1]], [c[0] - uz * t * 1.5, y + 0.05, c[1] + ux * t * 1.5], [a[0] - uz * t * 1.5, y + 0.05, a[1] + ux * t * 1.5]);
  }
}

/** A low flat patch of ground (paving, lawn, tarmac), slightly raised so it does not fight the terrain. */
export function patch(b: Builder, w: number, d: number, color: number, at: [number, number], y = 0.04): void {
  b.box(w, y, d, color, { at: [at[0], 0, at[1]], jitter: false });
}

/** The concrete sidewalk along the street front, with its granite curb. */
export function sidewalk(b: Builder, z0: number, color: number = P.paving): void {
  patch(b, PW - 0.2, HZ - z0 - 0.1, color, [0, (z0 + HZ - 0.1) / 2], 0.1);
  b.box(PW - 0.2, 0.16, 0.25, P.granite, { at: [0, 0, HZ - 0.25], jitter: false });
}

/** A flagpole with a flag of `colors` in horizontal stripes. */
export function flagpole(b: Builder, at: Vec3, h: number, colors: number[] = [P.postRed, P.white, P.doorBlue]): void {
  b.cyl(0.07, h, P.aluminium, { at, segs: 6, rTop: 0.05 });
  b.sphere(0.11, P.gold, { at: [at[0], at[1] + h + 0.05, at[2]], segs: 6 });
  const fw = 1.6;
  const fh = 1.0;
  colors.forEach((c, i) => {
    b.box(0.03, fh / colors.length, fw, c, { at: [at[0], at[1] + h - 0.15 - ((i + 1) * fh) / colors.length, at[2] + fw / 2 + 0.06], jitter: false });
  });
}

/** A planted tree in a square of earth with a cast-iron grille, for a downtown sidewalk. */
export function streetTree(b: Builder, at: [number, number], h: number): void {
  b.box(1.2, 0.12, 1.2, tint(P.castIron, 0.05), { at: [at[0], 0, at[1]], jitter: false });
  shadeTree(b, h, { kind: 'round', at: [at[0], 0.1, at[1]] });
}
