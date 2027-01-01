import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing } from '@ah/kit';

export type V3 = [number, number, number];
export type Side = '+z' | '-z' | '+x' | '-x';

/** A rectangle on the plan, in the building's own metres. */
export interface Rect { x0: number; x1: number; z0: number; z1: number }
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });
export const mid = (r: Rect, y = 0): V3 => [(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2];
export const inset = (r: Rect, e: number): Rect => rect(r.x0 + e, r.x1 - e, r.z0 + e, r.z1 - e);

/** A box on a rectangle of the plan. */
export function slab(b: Builder, r: Rect, y: number, h: number, color: number, o?: { jitter?: boolean }) {
  b.box(r.x1 - r.x0, h, r.z1 - r.z0, color, { at: mid(r, y), jitter: o?.jitter });
}

/** Tell walkers a rectangle is solid. */
export function solid(b: Builder, r: Rect) {
  b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: mid(r) });
}

/** Unevenness fixed by place, so that a wall keeps its line when the building is altered. */
const rough = (x: number, z: number) => {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/**
 * A wall of mud brick from p to q (x, z), standing at y: thicker at the foot, its top soft and uneven.
 * About 6 triangles for every 2.4 m. `t` is the thickness at the foot and `wear` the unevenness of the top.
 */
export function mudWall(b: Builder, p: [number, number], q: [number, number], y: number, h: number, t: number, color: number, o?: { wear?: number; lean?: number; step?: number; collide?: boolean; jitter?: boolean }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n = Math.max(1, Math.round(L / (o?.step ?? 2.4)));
  const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
  const wear = o?.wear ?? 0.16, tt = Math.max(0.12, t - 2 * (o?.lean ?? 0.03) * h);
  const at = (s: number, off: number, yy: number): V3 => [p[0] + ux * s - uz * off, yy, p[1] + uz * s + ux * off];
  const v: number[] = [];
  const quad = (a: V3, c: V3, d: V3, e: V3) => v.push(...a, ...c, ...d, ...a, ...d, ...e);
  const top = (i: number) => {
    const s = (L * i) / n;
    return y + h + rough(p[0] + ux * s, p[1] + uz * s) * wear;
  };
  for (let i = 0; i < n; i++) {
    const s0 = (L * i) / n, s1 = (L * (i + 1)) / n, h0 = top(i), h1 = top(i + 1);
    quad(at(s0, t / 2, y), at(s1, t / 2, y), at(s1, tt / 2, h1), at(s0, tt / 2, h0));
    quad(at(s1, -t / 2, y), at(s0, -t / 2, y), at(s0, -tt / 2, h0), at(s1, -tt / 2, h1));
    quad(at(s0, tt / 2, h0), at(s1, tt / 2, h1), at(s1, -tt / 2, h1), at(s0, -tt / 2, h0));
  }
  quad(at(0, -t / 2, y), at(0, t / 2, y), at(0, tt / 2, top(0)), at(0, -tt / 2, top(0)));
  quad(at(L, t / 2, y), at(L, -t / 2, y), at(L, -tt / 2, top(n)), at(L, tt / 2, top(n)));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter });
  if (o?.collide) b.collider(L, t, { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: -Math.atan2(uz, ux) });
}

/** Soft parapets round a flat roof; `skip` leaves a side open. */
export function rim(b: Builder, r: Rect, y: number, h: number, color: number, o?: { t?: number; skip?: Side[]; jitter?: boolean; wear?: number }) {
  const t = o?.t ?? 0.3, e = t / 2;
  const runs: [Side, [number, number], [number, number]][] = [
    ['+z', [r.x0, r.z1 - e], [r.x1, r.z1 - e]],
    ['-z', [r.x0, r.z0 + e], [r.x1, r.z0 + e]],
    ['+x', [r.x1 - e, r.z0 + t], [r.x1 - e, r.z1 - t]],
    ['-x', [r.x0 + e, r.z0 + t], [r.x0 + e, r.z1 - t]],
  ];
  for (const [s, p, q] of runs) if (!o?.skip?.includes(s)) mudWall(b, p, q, y, h, t, color, { wear: o?.wear ?? 0.1, jitter: o?.jitter, step: 2.8 });
}

export const LEAN = 0.022;

/** A closed range of rooms in mud brick: leaning walls, a flat mud roof and its parapet. */
export function mudRange(b: Builder, r: Rect, h: number, wall: number, o?: { y?: number; roof?: number; rail?: number; skip?: Side[]; collide?: boolean; jitter?: boolean }) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0, y = o?.y ?? 0, e = LEAN * h;
  b.batterWall(w, h, d, wall, { at: mid(r, y), batter: LEAN, jitter: o?.jitter });
  const t = inset(r, e);
  slab(b, inset(t, 0.12), y + h - 0.02, 0.06, o?.roof ?? mix(wall, P.mudBrickEgypt, 0.45), { jitter: o?.jitter });
  if (o?.rail !== 0) rim(b, t, y + h - 0.01, o?.rail ?? 0.45, wall, { skip: o?.skip, jitter: o?.jitter });
  if (o?.collide !== false) solid(b, r);
}

/** The ends of the palm logs of a roof, showing in a row along a wall face from a to b. */
export function logEnds(b: Builder, a: V3, c: V3, n: number, facing: Side, color: number = P.palmLog) {
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const at: V3 = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k];
    const z = facing.endsWith('z');
    b.box(z ? 0.15 : 0.36, 0.15, z ? 0.36 : 0.15, color, { at, jitter: false });
  }
}

/** A plank door in a frame on a wall surface. */
export function door(b: Builder, at: V3, facing: Facing, w: number, h: number, frame: number | null, leaf: number = P.oakDark) {
  if (frame !== null) b.panel(w + 0.36, h + 0.18, frame, { at, facing, depth: 0.08, jitter: false });
  b.panel(w, h, leaf, { at, facing, depth: 0.11, jitter: false });
}

/** Small high openings with upright bars; dark at night unless `lit`. */
export function vents(b: Builder, pts: V3[], facing: Facing, w = 0.5, h = 0.5, lit = false) {
  for (const at of pts) {
    b.panel(w, h, P.windowDark, { at, facing, depth: 0.05, jitter: false, ...(lit ? {} : { glow: false }) });
    b.panel(0.07, h, P.palmLog, { at, facing, depth: 0.09, jitter: false });
  }
}

/** An open flight of solid steps in one piece, climbing h over `run` from its foot at `at` towards `dir`. */
export function flight(b: Builder, at: V3, dir: Side, w: number, h: number, run: number, color: number, steps?: number) {
  const n = steps ?? Math.max(3, Math.round(h / 0.24));
  const pts: [number, number][] = [[0, 0]];
  for (let i = 0; i < n; i++) pts.push([(run * i) / n, (h * (i + 1)) / n], [(run * (i + 1)) / n, (h * (i + 1)) / n]);
  pts.push([run, 0]);
  b.extrude(pts, w, color, { at, rotY: { '+x': 0, '-z': Math.PI / 2, '-x': Math.PI, '+z': -Math.PI / 2 }[dir] });
}

/** An oil lamp in a niche or on a bracket, with its faint pool of light. */
export function oilLamp(b: Builder, at: V3, r = 2.4, floor = 0) {
  return b.loose(() => {
    b.cyl(0.1, 0.05, P.terracotta, { at, segs: 6 });
    b.cone(0.05, 0.14, P.windowLit, { at: [at[0], at[1] + 0.05, at[2]], segs: 5, jitter: false });
    b.light([at[0], floor + 0.02, at[2]], r, 0xffa850);
  });
}

/** A round clay bread oven, open at the top, with its fuel mouth to one side. */
export function oven(b: Builder, at: V3, facing: Facing = '+z', r = 0.55) {
  b.lathe([[r, 0], [r * 0.95, r * 0.8], [r * 0.6, r * 1.5], [r * 0.45, r * 1.5], [r * 0.45, r * 1.2]], tint(P.mudPlasterNile, -0.06), { at, segs: 9 });
  b.cyl(r * 0.46, 0.03, 0x3a2a22, { at: [at[0], at[1] + r * 1.25, at[2]], segs: 9, jitter: false });
  const a = facingAngle(facing);
  b.group({ at, rotY: a }, () => b.panel(0.3, 0.32, 0x3a2a22, { at: [0, 0.02, r * 0.97], shape: 'round', depth: 0.05, jitter: false }));
}

/** A few pots standing about. */
export function pots(b: Builder, at: V3, n: number, r = 0.22, color: number = mix(P.terracotta, P.mudBrickPale, 0.45)) {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      b.lathe([[r * 0.35, 0], [r, r * 1.1], [r * 0.85, r * 1.9], [r * 0.42, r * 2.3], [r * 0.55, r * 2.6]], tint(color, ((i % 3) - 1) * 0.03), { at: [at[0] + (i % 4) * r * 2.2, at[1], at[2] + Math.floor(i / 4) * r * 2.3], segs: 6 });
    }
  });
}

/** A heap of cut fuel (stalks, dung cakes) on a roof or in a yard. */
export function fuel(b: Builder, at: V3, w: number, d: number, h: number, color: number = P.reedMat) {
  return b.loose(() => {
    b.box(w, h * 0.6, d, tint(color, -0.08), { at });
    b.box(w * 0.86, h * 0.45, d * 0.8, color, { at: [at[0], at[1] + h * 0.55, at[2]], rotY: 0.12 });
  });
}

/** A crop spread to dry on a mat. */
export function drying(b: Builder, at: V3, w: number, d: number, color: number) {
  return b.loose(() => {
    b.box(w, 0.04, d, P.reedMat, { at, jitter: false });
    b.box(w - 0.3, 0.06, d - 0.3, color, { at: [at[0], at[1] + 0.03, at[2]], jitter: false });
  });
}

/** A brick-lined well head with a beam on two posts. */
export function well(b: Builder, at: V3, r: number, color: number) {
  b.cyl(r + 0.75, 0.12, tint(color, 0.03), { at, segs: 12 });
  b.lathe([[r + 0.28, 0.1], [r + 0.25, 0.7], [r, 0.7], [r, 0.15]], color, { at, segs: 12 });
  b.cyl(r, 0.03, 0x2f3b38, { at: [at[0], at[1] + 0.2, at[2]], segs: 12, jitter: false });
  b.sym((s) => b.box(0.18, 2, 0.18, P.palmLog, { at: [at[0] + s * (r + 0.14), at[1] + 0.1, at[2]] }));
  b.box(r * 2 + 0.8, 0.16, 0.16, P.palmLog, { at: [at[0], at[1] + 2.05, at[2]] });
  b.collider(r * 2 + 0.6, r * 2 + 0.6, { at });
}

/** A small orchard tree or shrub in a ring of mud that holds the water. */
export function pitTree(b: Builder, at: V3, h: number, color: number, ring: number | null = P.nileMud) {
  return b.lasting(() => {
    if (ring !== null) {
      b.lathe([[0.72, 0], [0.66, 0.2], [0.5, 0.2], [0, 0.08]], ring, { at, segs: 6, jitter: false });
    }
    b.cyl(h * 0.04, h * 0.45, P.bark, { at, segs: 4 });
    b.blob(h * 0.3, color, { at: [at[0], at[1] + h * 0.66, at[2]], stretch: [1.1, 0.95, 1.1], detail: 0, rotY: at[0] * 3 + at[2] });
    b.blob(h * 0.22, tint(color, 0.03), { at: [at[0] + h * 0.12, at[1] + h * 0.56, at[2] + h * 0.1], detail: 0, rotY: at[0] });
  });
}

/** A flat bed of the garden, with rows of green on dark soil. */
export function bed(b: Builder, r: Rect, rows: number, color: number) {
  return b.lasting(() => {
    slab(b, r, 0, 0.1, P.nileMud);
    const d = (r.z1 - r.z0) / rows;
    for (let i = 0; i < rows; i++) slab(b, rect(r.x0 + 0.2, r.x1 - 0.2, r.z0 + d * (i + 0.22), r.z0 + d * (i + 0.78)), 0.08, 0.24, tint(color, ((i % 3) - 1) * 0.03));
  });
}

/** Porous water jars standing in a low mud-brick bench. */
export function waterStand(b: Builder, at: V3, rotY: number, n = 2) {
  b.group({ at, rotY }, () => {
    b.box(n * 0.75 + 0.2, 0.45, 0.75, tint(P.mudPlasterNile, -0.03));
    b.loose(() => {
      for (let i = 0; i < n; i++) {
        b.lathe([[0.2, 0], [0.32, 0.3], [0.27, 0.6], [0.2, 0.68], [0.24, 0.76]], mix(P.terracotta, P.mudBrickPale, 0.5), { at: [(i - (n - 1) / 2) * 0.75, 0.42, 0], segs: 7 });
        b.cyl(0.25, 0.04, P.palmLog, { at: [(i - (n - 1) / 2) * 0.75, 1.17, 0], segs: 6 });
      }
    });
  });
}

/** A flat shape (outline in x and y, anticlockwise from the front) laid `out` metres in front of a wall. Two triangles fewer than its points. */
export function flat(b: Builder, pts: [number, number][], at: V3, facing: Side, color: number, out = 0.04) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
  g.translate(0, 0, out);
  const yaw = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.add(g.toNonIndexed(), color, { at, rotY: yaw, jitter: false });
}

/** The outline of an opening with a pointed head. */
export function pointed(w: number, h: number, dy = 0): [number, number][] {
  const a = w / 2, s = h - w * 0.8;
  return [[-a, dy], [a, dy], [a, s], [a * 0.86, s + w * 0.3], [a * 0.5, s + w * 0.6], [0, h], [-a * 0.5, s + w * 0.6], [-a * 0.86, s + w * 0.3], [-a, s]];
}

export const oblong = (w: number, h: number, dy = 0): [number, number][] => [[-w / 2, dy], [w / 2, dy], [w / 2, dy + h], [-w / 2, dy + h]];

/** A crest of stepped merlons standing just inside the edge of a roof. 20 triangles each. */
export function crest(b: Builder, r: Rect, y: number, h: number, spacing: number, color: number, skip: Side[] = []) {
  const p: number[] = [], t = 0.24;
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const q = (...v: number[][]) => { for (const i of [0, 1, 2, 0, 2, 3]) p.push(...v[i]); };
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  };
  const run = (len: number, put: (u: number, half: number, y0: number, y1: number) => void) => {
    const n = Math.max(1, Math.round(len / spacing)), s = len / n;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) * s; put(u, s * 0.42, 0, h * 0.55); put(u, s * 0.2, h * 0.55, h); }
  };
  for (const [f, z] of [['+z', r.z1 - t], ['-z', r.z0]] as const) if (!skip.includes(f)) run(r.x1 - r.x0, (u, a, y0, y1) => box(r.x0 + u - a, r.x0 + u + a, y + y0, y + y1, z, z + t));
  for (const [f, x] of [['+x', r.x1 - t], ['-x', r.x0]] as const) if (!skip.includes(f)) run(r.z1 - r.z0 - 2 * t, (u, a, y0, y1) => box(x, x + t, y + y0, y + y1, r.z0 + t + u - a, r.z0 + t + u + a));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color);
}
