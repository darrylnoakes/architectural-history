import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/** A flat ground surface (yard, sidewalk, parking lot) w × d, a few centimetres thick, centred on [x, z]. */
export function ground(b: Builder, w: number, d: number, color: number, at: [number, number], h = 0.04): void {
  b.box(w, h, d, color, { at: [at[0], 0, at[1]], jitter: false });
}

/** A vertical prism from a plan outline of [x, z] points, from y0 rising h. */
export function prism(b: Builder, pts: [number, number][], h: number, color: number, y0 = 0, o?: { mat?: 'glass' | 'matte'; jitter?: boolean }): void {
  b.extrude(
    pts.map(([x, z]) => [x, -z] as [number, number]),
    h,
    color,
    { at: [0, y0 + h / 2, 0], rot: [-Math.PI / 2, 0, 0], mat: o?.mat, jitter: o?.jitter },
  );
}

/**
 * A slab from a plan outline of [x, z] points with its top and bottom edges rounded over (a bevelled
 * extrusion): the soft roof of a streamlined diner. The bevel grows outward by `bevel`, so give a plan
 * that much smaller than the finished size. It spans y0 - bevel to y0 + h + bevel.
 */
export function pillow(b: Builder, pts: [number, number][], h: number, bevel: number, color: number, y0 = 0, o?: { mat?: 'glass' | 'matte' }): void {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y0, 0], mat: o?.mat });
}

/** Plan outline of a rectangle with rounded corners (radius r), centred on [cx, cz]. */
export function roundedRect(w: number, d: number, r: number, cx = 0, cz = 0, segs = 4): [number, number][] {
  const pts: [number, number][] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, Math.PI / 2],
    [-w / 2 + r, -d / 2 + r, Math.PI],
    [w / 2 - r, -d / 2 + r, (3 * Math.PI) / 2],
  ];
  for (const [x, z, a0] of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = a0 + (i / segs) * (Math.PI / 2);
      pts.push([cx + x + Math.cos(a) * r, cz + z + Math.sin(a) * r]);
    }
  }
  return pts;
}

/** A straight round pole between two points. */
export function pole(b: Builder, a: Vec3, c: Vec3, r: number, color: number, segs = 5): void {
  const dx = c[0] - a[0];
  const dy = c[1] - a[1];
  const dz = c[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(Math.hypot(dx, dz), dy);
  b.group({ at: a, rotY: yaw }, () => {
    b.group({ rot: [pitch, 0, 0] }, () => b.cyl(r, len, color, { segs }));
  });
}

/**
 * A gambrel roof (what eighteenth-century Pennsylvanians often called a mansard): a steep lower slope
 * rising to a knee, then a flatter upper slope to the ridge, which runs along X. It covers a w (X) × d (Z)
 * rectangle from `at` (wall-top level). The two end walls under it are filled with `wall`.
 */
export function gambrel(
  b: Builder,
  w: number,
  d: number,
  knee: number,
  ridge: number,
  inset: number,
  color: number,
  wall: number,
  o: { at: Vec3; overhang?: number; thick?: number },
): void {
  const ov = o.overhang ?? 0.3;
  const t = o.thick ?? 0.18;
  const h = d / 2;
  const drop = (ov * knee) / inset;
  const lower: [number, number][] = [[-h - ov, -drop], [-h + inset, knee], [0, ridge], [h - inset, knee], [h + ov, -drop]];
  const upper = lower.map(([x, y]) => [x, y + t] as [number, number]).reverse();
  b.extrude([...lower, ...upper], w + ov * 2, color, { at: o.at, rotY: Math.PI / 2 });
  b.extrude([[-h, 0], [-h + inset, knee], [0, ridge], [h - inset, knee], [h, 0]], w, wall, { at: o.at, rotY: Math.PI / 2 });
}

/**
 * A cheap small-paned window: a frame, a dark glazed panel and its glazing bars, the bars drawn as one
 * merged set of flat strips (two triangles each) so that a wall of twelve-over-twelve sashes stays in
 * budget. `bars` is [columns, rows] of panes over the whole window. Same placement rules as `b.window`.
 */
export function sash(
  b: Builder,
  w: number,
  h: number,
  o: { at: Vec3; facing: Facing; bars: [number, number]; frame?: number; glass?: number; border?: number; mat?: 'glass' | 'matte' },
): void {
  const frame = o.frame ?? P.white;
  const border = o.border ?? Math.min(0.1, w * 0.1);
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.panel(w, h, frame, { depth: 0.05 });
    const iw = w - border * 2;
    const ih = h - border * 2;
    b.panel(iw, ih, o.glass ?? P.windowDark, { at: [0, border, 0], depth: 0.075, mat: o.mat });
    const [cols, rows] = o.bars;
    const t = Math.min(0.045, iw * 0.06);
    const z = 0.09;
    const pos: number[] = [];
    const quad = (x0: number, y0: number, x1: number, y1: number) => {
      pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
    };
    for (let i = 1; i < cols; i++) {
      const x = -iw / 2 + (iw * i) / cols;
      quad(x - t / 2, border, x + t / 2, border + ih);
    }
    for (let j = 1; j < rows; j++) {
      const y = border + (ih * j) / rows;
      quad(-iw / 2, y - t / 2, iw / 2, y + t / 2);
    }
    if (pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      g.computeVertexNormals();
      b.add(g, frame, { jitter: false });
    }
  });
}

/**
 * A band of a mansard (or any four-sided sloping roof): the sloping sides between y0 and y1 of a roof
 * whose footprint is w × d at y0 and is drawn in by `in0` at y0 and `in1` at y1 on every side. The top
 * is closed when `cap` is set. `at` is the centre of the footprint at ground level of the frame.
 */
export function frustum(
  b: Builder,
  w: number,
  d: number,
  y0: number,
  y1: number,
  in0: number,
  in1: number,
  color: number,
  o?: { at?: Vec3; cap?: boolean; jitter?: boolean },
): void {
  const a = (i: number, y: number): [number, number, number][] => [
    [-w / 2 + i, y, d / 2 - i],
    [w / 2 - i, y, d / 2 - i],
    [w / 2 - i, y, -d / 2 + i],
    [-w / 2 + i, y, -d / 2 + i],
  ];
  const lo = a(in0, y0);
  const hi = a(in1, y1);
  const pos: number[] = [];
  for (let k = 0; k < 4; k++) {
    const k1 = (k + 1) % 4;
    pos.push(...lo[k], ...lo[k1], ...hi[k1], ...lo[k], ...hi[k1], ...hi[k]);
  }
  if (o?.cap) pos.push(...hi[0], ...hi[1], ...hi[2], ...hi[0], ...hi[2], ...hi[3]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, color, { at: o?.at, jitter: o?.jitter });
}

/**
 * Iron cresting along a straight edge from p0 to p1 (same height): a top rail and a row of flat
 * spear-headed pickets, drawn as merged flat strips so a whole roof's worth costs little.
 */
export function cresting(b: Builder, p0: Vec3, p1: Vec3, h: number, color: number, step = 0.32): void {
  const dx = p1[0] - p0[0];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dz);
  const n = Math.max(2, Math.round(len / step));
  const pos: number[] = [];
  b.group({ at: p0, rotY: Math.atan2(dx, dz) - Math.PI / 2 }, () => {
    // local +X runs along the edge
    const quad = (x0: number, y0: number, x1: number, y1: number) => pos.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x0, y1, 0);
    quad(0, h * 0.62, len, h * 0.7);
    quad(0, 0, len, 0.05);
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * len;
      const tall = i % 2 === 0 ? h : h * 0.75;
      quad(x - 0.02, 0, x + 0.02, tall);
      pos.push(x - 0.07, tall - 0.04, 0, x + 0.07, tall - 0.04, 0, x, tall + 0.14, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false });
  });
}

/** A horse standing, facing local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.5, 0.65, 1.5, color, { at: [0, 0.85, 0] });
      for (const [x, z] of [[-0.17, 0.6], [0.17, 0.6], [-0.17, -0.6], [0.17, -0.6]] as const) b.box(0.12, 0.88, 0.12, tint(color, -0.08), { at: [x, 0, z] });
      b.box(0.26, 0.8, 0.32, color, { at: [0, 1.3, 0.75], rot: [0.5, 0, 0] });
      b.box(0.22, 0.24, 0.6, color, { at: [0, 1.75, 1.05], rot: [0.3, 0, 0] });
      b.box(0.08, 0.6, 0.1, tint(color, -0.25), { at: [0, 0.75, -0.8], rot: [-0.3, 0, 0] });
    });
  });
}

/** A spoked wagon wheel of radius r standing on the ground, its axle along X, centred on `at` (ground point). */
export function wheel(b: Builder, at: Vec3, r: number, color: number, spokes = 6): void {
  b.group({ at }, () => {
    // a ring of flat felloes and a few spokes, cheaper than a solid disc and reads as a wheel
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      b.beam([0, r + Math.cos(a0) * r * 0.94, Math.sin(a0) * r * 0.94], [0, r + Math.cos(a1) * r * 0.94, Math.sin(a1) * r * 0.94], 0.08, 0.1, color);
    }
    for (let i = 0; i < spokes / 2; i++) {
      const a = (i / spokes) * Math.PI * 2;
      b.beam([0, r + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9], [0, r - Math.cos(a) * r * 0.9, -Math.sin(a) * r * 0.9], 0.05, 0.05, color);
    }
    b.log(0.1, 0.22, tint(color, -0.15), { at: [0, r - 0.1, 0], segs: 6 });
  });
}

/** Points of a five-pointed star of outer radius r (inner radius ri) in the XY plane, centred on the origin. */
export function starPoints(r: number, ri = r * 0.42): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? ri : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return pts;
}

/** A flat five-pointed star facing `facing`, its centre at `at`. */
export function star(b: Builder, r: number, color: number, o: { at: Vec3; facing: Facing; depth?: number; spin?: number }): void {
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.extrude(starPoints(r), o.depth ?? 0.12, color, { rot: [0, 0, o.spin ?? 0], jitter: false });
  });
}

/** Outline of an arrow `len` long pointing along +X in the XY plane: a shaft `w` thick and a head. */
export function arrowPoints(len: number, w: number): [number, number][] {
  const hl = Math.min(len * 0.38, w * 2.4);
  const hw = w * 1.4;
  return [[-len / 2, -w / 2], [len / 2 - hl, -w / 2], [len / 2 - hl, -hw], [len / 2, 0], [len / 2 - hl, hw], [len / 2 - hl, w / 2], [-len / 2, w / 2]];
}

/** A flat arrow facing `facing`, centred on `at`, pointing at angle `dir` (radians, 0 = local +X, positive turns upward). */
export function arrow(b: Builder, len: number, w: number, color: number, o: { at: Vec3; facing: Facing; dir?: number; depth?: number }): void {
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.extrude(arrowPoints(len, w), o.depth ?? 0.12, color, { rot: [0, 0, o.dir ?? 0], jitter: false });
  });
}

/**
 * A neon tube following a polyline of [x, y] points on a sign face that faces `facing`, standing
 * `out` metres proud of it. `at` is the origin of the points on the face.
 */
export function neon(b: Builder, pts: [number, number][], color: number, o: { at: Vec3; facing: Facing; out?: number; t?: number; closed?: boolean }): void {
  const out = o.out ?? 0.1;
  const t = o.t ?? 0.08;
  const list = o.closed ? [...pts, pts[0]] : pts;
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    for (let i = 0; i < list.length - 1; i++) {
      b.beam([list[i][0], list[i][1], out], [list[i + 1][0], list[i + 1][1], out], t, t, color, { jitter: false });
    }
  });
}

/** A string of festoon lights between two points, sagging in the middle: a wire and a bulb every metre or so. */
export function stringLights(b: Builder, p0: Vec3, p1: Vec3, sag = 0.5, bulb: number = P.windowLit): void {
  return b.loose(() => {
    const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
    const n = Math.max(3, Math.round(len / 1.4));
    const pt = (t: number): Vec3 => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t - sag * 4 * t * (1 - t), p0[2] + (p1[2] - p0[2]) * t];
    for (let i = 0; i < n; i++) {
      const a = pt(i / n);
      const c = pt((i + 1) / n);
      b.beam(a, c, 0.025, 0.025, P.black, { jitter: false });
      if (i > 0) b.box(0.11, 0.13, 0.11, bulb, { at: [a[0], a[1] - 0.15, a[2]], jitter: false });
    }
  });
}

/** A picnic table with its benches attached, as in a beer garden; `rotY` turns it. */
export function picnicTable(b: Builder, at: Vec3, rotY = 0, color: number = P.cedar): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.8, 0.06, 0.75, color, { at: [0, 0.74, 0] });
      b.sym((s) => {
        b.box(1.8, 0.05, 0.28, color, { at: [0, 0.44, s * 0.62] });
        b.beam([s * 0.7, 0, -0.75], [s * 0.7, 0.74, 0.15], 0.07, 0.07, tint(color, -0.1));
        b.beam([s * 0.7, 0, 0.75], [s * 0.7, 0.74, -0.15], 0.07, 0.07, tint(color, -0.1));
      });
    });
  });
}

/** A wooden barrel (or keg) standing on end. */
export function barrel(b: Builder, at: Vec3, color: number = P.oak, h = 0.8): void {
  return b.loose(() => {
    const r = h * 0.33;
    b.lathe([[0.0, 0], [r * 0.82, 0], [r, h / 2], [r * 0.82, h], [0.0, h]], color, { at, segs: 7 });
    b.cyl(r * 1.02, 0.05, P.iron, { at: [at[0], at[1] + h * 0.22, at[2]], segs: 7 });
    b.cyl(r * 1.02, 0.05, P.iron, { at: [at[0], at[1] + h * 0.72, at[2]], segs: 7 });
  });
}

/** A run of plain railings: a top rail and uprights every `step` metres between two points at the same height. */
export function railing(b: Builder, p0: Vec3, p1: Vec3, h: number, color: number, step = 0.6, bar = 0.05): void {
  const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  b.beam([p0[0], p0[1] + h, p0[2]], [p1[0], p1[1] + h, p1[2]], 0.07, 0.07, color, { jitter: false });
  const n = Math.max(2, Math.round(len / step) + 1);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    b.box(bar, h, bar, color, { at: [p0[0] + (p1[0] - p0[0]) * t, p0[1], p0[2] + (p1[2] - p0[2]) * t], jitter: false });
  }
}

/** A split-rail or post-and-board fence along a straight line on the ground. */
export function fence(b: Builder, p0: [number, number], p1: [number, number], h: number, color: number, rails = 2, step = 2.4): void {
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const n = Math.max(2, Math.round(len / step) + 1);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    b.box(0.12, h, 0.12, color, { at: [p0[0] + (p1[0] - p0[0]) * t, 0, p0[1] + (p1[1] - p0[1]) * t] });
  }
  for (let r = 0; r < rails; r++) {
    const y = h * (0.35 + (0.6 * r) / Math.max(1, rails - 1)) - 0.05;
    b.beam([p0[0], y, p0[1]], [p1[0], y, p1[1]], 0.07, 0.12, tint(color, 0.04));
  }
}
