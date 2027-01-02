import * as THREE from 'three';
import { type Builder, type Vec3 } from '@ah/kit';

/**
 * Local helpers for The Crossing. Geometry rules (from the brief): the road runs along Z through the
 * origin; the river flows along X between z = -12 and z = +12. Banks are at y = 0, the water at
 * y = -1.2 and the bed at about y = -2.4. Decks meet the road (y = 0) at z = ±17.
 */
export const BANK = 12;
export const END = 17;
export const WATER = -1.2;
export const BED = -2.4;
/** Foundations go a little below the bed so nothing shows a gap. */
export const FOOT = BED - 0.15;
/** Standard gauge, as on the region's other railroad tracks. */
export const GAUGE = 1.435;

export type ZY = [number, number];

/** Height of the walkable hump used by `b.deck(w, 34, crown, { yEnds: 0 })`. */
export function hump(crown: number, half = END): (z: number) => number {
  return (z) => crown * (1 - (z / half) * (z / half));
}

/** n + 1 evenly spaced values from a to b. */
export function steps(n: number, a: number, b: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  return out;
}

/**
 * Extrude a profile drawn in the bridge elevation (Z along the road, Y up) across the river
 * direction: the solid is `width` thick along X, centred on `x`.
 */
export function side(b: Builder, pts: ZY[], width: number, color: number, x = 0, o?: { holes?: ZY[][]; jitter?: boolean }): void {
  b.extrude(
    pts.map(([z, y]) => [-z, y] as [number, number]),
    width,
    color,
    { at: [x, 0, 0], rotY: Math.PI / 2, holes: o?.holes?.map((h) => h.map(([z, y]) => [-z, y] as [number, number])), jitter: o?.jitter },
  );
}

/** A band between two curves lo(z) and hi(z) from z0 to z1, extruded `width` along X at `x`. */
export function band(
  b: Builder,
  x: number,
  width: number,
  z0: number,
  z1: number,
  lo: (z: number) => number,
  hi: (z: number) => number,
  color: number,
  n = 12,
  jitter?: boolean,
): void {
  const zs = steps(n, z0, z1);
  const pts: ZY[] = [...zs.map((z) => [z, hi(z)] as ZY), ...zs.reverse().map((z) => [z, lo(z)] as ZY)];
  side(b, pts, width, color, x, { jitter });
}

/** A straight bar of section w × h from p0 to p1. */
export function bar(b: Builder, p0: Vec3, p1: Vec3, w: number, h: number, color: number): void {
  b.beam(p0, p1, w, h, color);
}

/** A round tube of radius r from p0 to p1 (ropes, rods, rails). */
export function tube(b: Builder, p0: Vec3, p1: Vec3, r: number, color: number, segs = 5): void {
  const a = new THREE.Vector3(...p0);
  const c = new THREE.Vector3(...p1);
  const d = c.clone().sub(a);
  const len = d.length();
  if (len < 1e-4) return;
  const g = new THREE.CylinderGeometry(r, r, len, segs, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const m = a.clone().add(c).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  b.add(g, color);
}

/** A prism standing on y0 from a plan outline given as [x, z] points, h tall. */
export function prism(b: Builder, plan: [number, number][], y0: number, h: number, color: number): void {
  b.group({ at: [0, y0, 0], rot: [-Math.PI / 2, 0, 0] }, () => {
    b.extrude(
      plan.map(([x, z]) => [x, -z] as [number, number]),
      h,
      color,
      { at: [0, 0, h / 2] },
    );
  });
}

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. One piece. */
export function soup(b: Builder, pos: number[], color: number, jitter = false): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter });
}

/** Append an axis-aligned box (x0..x1, y0..y1, z0..z1) to a soup, `bottom` false to skip its underside. */
export function boxSoup(out: number[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
  const q = (a: number[], b2: number[], c: number[], d: number[]) => out.push(...a, ...b2, ...c, ...a, ...c, ...d);
  q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
  q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  if (bottom) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
}

/**
 * A masonry pier across the river at z: its body `len` long along X (the flow) and `thick` along Z,
 * with a pointed cutwater `nose` long at each end, from y0 up h. `batter` narrows the top.
 */
export function cutwaterPier(b: Builder, o: { z: number; len: number; thick: number; nose: number; y0: number; h: number; color: number }): void {
  const L = o.len / 2;
  const t = o.thick / 2;
  prism(
    b,
    [
      [-L - o.nose, o.z],
      [-L, o.z - t],
      [L, o.z - t],
      [L + o.nose, o.z],
      [L, o.z + t],
      [-L, o.z + t],
    ],
    o.y0,
    o.h,
    o.color,
  );
}

/** Reeds in a clump at the water's edge. */
export function reeds(b: Builder, x: number, z: number, color: number, n = 5): void {
  return b.lasting(() => {
    for (let k = 0; k < n; k++) {
      b.cone(0.05, b.range(0.9, 1.5), color, { at: [x + b.range(-0.5, 0.5), 0, z + b.range(-0.3, 0.3)], segs: 3 });
    }
  });
}
