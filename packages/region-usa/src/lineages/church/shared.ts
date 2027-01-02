import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared helpers for "The Churches". Every stage is a different congregation's building, so
 * nothing here has to line up between stages: these are only drawing helpers.
 * Orientation: the entrance front faces +Z.
 */

/** Add a raw triangle list (x, y, z, x, y, z, ...) as one piece. */
export function addTris(b: Builder, tris: number[], color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean }): void {
  if (!tris.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris), 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: o?.jitter });
}

/** Push the two triangles of the quad a-c-d-e into `t`. */
export function quad(t: number[], a: Vec3, c: Vec3, d: Vec3, e: Vec3): void {
  t.push(...a, ...c, ...d, ...a, ...d, ...e);
}

/**
 * An upright prism on a plan outline of [x, z] points (any polygon, either winding), from y0 up h.
 * Used for fan-shaped auditoriums and hexagonal bases.
 */
export function prism(b: Builder, pts: [number, number][], y0: number, h: number, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean }): void {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  b.add(g, color, { mat: o?.mat, jitter: o?.jitter });
}

/**
 * A Latin cross standing on `at`, its arms across X (facing ±Z), h tall.
 */
export function latinCross(b: Builder, at: Vec3, h: number, color: number, t = 0.12): void {
  b.box(t, h, t, color, { at, jitter: false });
  b.box(h * 0.55, t, t, color, { at: [at[0], at[1] + h * 0.66, at[2]], jitter: false });
}

/**
 * The three-barred cross of the Slavic Orthodox and Greek Catholic churches, standing on `at`, its
 * bars across X, seen from +Z: a short top bar (the inscription board), the long bar for the arms,
 * and a slanted footrest raised on the viewer's left (Christ's right, toward the penitent thief).
 */
export function slavicCross(b: Builder, at: Vec3, h: number, color: number, t = 0.1): void {
  const [x, y, z] = at;
  b.box(t, h, t, color, { at, jitter: false });
  b.box(h * 0.28, t, t, color, { at: [x, y + h * 0.84, z], jitter: false });
  b.box(h * 0.52, t, t, color, { at: [x, y + h * 0.68, z], jitter: false });
  // footrest: viewer's left (-X when seen from +Z) is the higher end
  const fy = y + h * 0.26;
  const fw = h * 0.3;
  b.beam([x - fw / 2, fy + fw * 0.22, z], [x + fw / 2, fy - fw * 0.22, z], t, t, color, { jitter: false });
}

/** An onion dome on a drum top at `at`: base radius r, total height h, with a neck and a short spike. */
export function onion(b: Builder, at: Vec3, r: number, h: number, color: number, segs = 12): void {
  const prof: [number, number][] = [
    [r * 0.92, 0],
    [r * 1.12, h * 0.12],
    [r * 1.26, h * 0.3],
    [r * 1.16, h * 0.46],
    [r * 0.82, h * 0.6],
    [r * 0.42, h * 0.72],
    [r * 0.16, h * 0.82],
    [r * 0.1, h * 0.9],
    [r * 0.14, h * 0.93],
    [0.02, h],
  ];
  b.lathe(prof, color, { at, segs });
}

/** A fieldstone grave marker: a rough low slab, a little askew. */
export function fieldMarker(b: Builder, x: number, z: number, color: number): void {
  return b.lasting(() => {
    const w = b.range(0.32, 0.5);
    const h = b.range(0.3, 0.62);
    b.extrude(
      [[-w / 2, 0], [w / 2, 0], [w / 2 - b.range(0, 0.06), h * b.range(0.75, 1)], [b.range(-0.05, 0.08), h], [-w / 2 + b.range(0, 0.06), h * b.range(0.7, 0.95)]],
      0.1,
      color,
      { at: [x, 0, z], rotY: b.range(-0.15, 0.15), rot: [b.range(-0.08, 0.08), 0, b.range(-0.06, 0.06)] },
    );
  });
}

/** A round-topped headstone of marble or slate, facing +Z. */
export function headstone(b: Builder, x: number, z: number, color: number, plain = false): void {
  return b.lasting(() => {
    const w = plain ? 0.4 : b.range(0.48, 0.62);
    const h = plain ? 0.4 : b.range(0.7, 1.05);
    const a = w / 2;
    const pts: [number, number][] = [[-a, 0], [a, 0], [a, h - a * (plain ? 0.4 : 1)]];
    const n = 4;
    for (let i = 1; i < n; i++) {
      const t = (i / n) * Math.PI;
      pts.push([a * Math.cos(t), h - a * (plain ? 0.4 : 1) + a * Math.sin(t) * (plain ? 0.4 : 1)]);
    }
    pts.push([-a, h - a * (plain ? 0.4 : 1)]);
    b.extrude(pts, 0.1, color, { at: [x, 0, z], rotY: b.range(-0.05, 0.05) });
  });
}

/** A low dry-laid fieldstone wall from (x0, z0) to (x1, z1). */
export function stoneWall(b: Builder, x0: number, z0: number, x1: number, z1: number, h = 0.75, color: number = P.fieldstone): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  b.box(0.5, h, len, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) });
  b.box(0.56, 0.12, len + 0.06, tint(color, -0.05), { at: [(x0 + x1) / 2, h, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) });
}

/** A run of iron railings along X at z, from x0 to x1, with a top and bottom rail. */
export function railings(b: Builder, x0: number, x1: number, z: number, h = 1.1, color: number = P.castIron, step = 0.32): void {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / step));
  for (let i = 0; i <= n; i++) b.box(0.035, h, 0.035, color, { at: [x0 + ((x1 - x0) * i) / n, 0, z], jitter: false });
  const xm = (x0 + x1) / 2;
  const L = Math.abs(x1 - x0);
  b.box(L, 0.05, 0.05, color, { at: [xm, h - 0.05, z], jitter: false });
  b.box(L, 0.05, 0.05, color, { at: [xm, 0.12, z], jitter: false });
}

/** The same railings along Z at x, from z0 to z1. */
export function railingsZ(b: Builder, z0: number, z1: number, x: number, h = 1.1, color: number = P.castIron, step = 0.32): void {
  b.group({ at: [x, 0, (z0 + z1) / 2], rotY: Math.PI / 2 }, () => railings(b, -(z1 - z0) / 2, (z1 - z0) / 2, 0, h, color, step));
}

/** A cheap outline of an opening w wide and h tall: 'pointed' (a lancet head) or 'round'. */
export function archOutline(kind: 'pointed' | 'round', w: number, h: number, y0 = 0): [number, number][] {
  const a = w / 2;
  if (kind === 'round') {
    const ys = y0 + h - a;
    const pts: [number, number][] = [[-a, y0], [a, y0]];
    for (let i = 0; i <= 4; i++) {
      const t = (i / 4) * Math.PI;
      pts.push([a * Math.cos(t), ys + a * Math.sin(t)]);
    }
    return pts;
  }
  const rise = Math.min(h * 0.6, w * 0.87);
  const ys = y0 + h - rise;
  return [[-a, y0], [a, y0], [a, ys], [a * 0.62, ys + rise * 0.62], [0, y0 + h], [-a * 0.62, ys + rise * 0.62], [-a, ys]];
}

/**
 * A low-poly arched window: a frame of `frame` colour with a glazed panel proud of it, standing on
 * the wall-surface point `at` and facing `facing` (radians or a named side).
 */
export function archWindow(b: Builder, kind: 'pointed' | 'round', w: number, h: number, at: Vec3, facing: number, frame: number, glass: number, border = 0.12): void {
  b.group({ at, rotY: facing }, () => {
    b.extrude(archOutline(kind, w, h), 0.08, frame, { at: [0, 0, 0.04], jitter: false });
    b.extrude(archOutline(kind, w - border * 2, h - border * 1.6, border), 0.06, glass, { at: [0, 0, 0.07], jitter: false });
  });
}
