import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing } from '@ah/kit';

/** A rectangle on the plan, in plot-local metres. */
export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export type Side = '+z' | '-z' | '+x' | '-x';
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });

/** A box standing on a rectangle of the plan. It has no underside unless `soffit` asks for one: most stand on something. */
export function slab(b: Builder, r: Rect, y: number, h: number, color: number, o?: { jitter?: boolean; soffit?: boolean }) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0;
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  if (!o?.soffit) {
    // the faces come in the order +x, -x, +y, -y, +z, -z, six vertices each
    for (const name of ['position', 'normal']) {
      const a = Array.from(g.attributes[name].array);
      a.splice(3 * 6 * 3, 6 * 3);
      g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
    }
    g.deleteAttribute('uv');
  }
  g.translate(0, h / 2, 0);
  b.add(g, color, { at: [(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2], jitter: o?.jitter });
}

/** A low wall round the edge of a roof terrace; `skip` leaves a side open. */
export function parapet(b: Builder, r: Rect, y: number, h: number, color: number, o?: { t?: number; skip?: Side[]; cap?: number }) {
  const t = o?.t ?? 0.28;
  const strips: [Side, Rect][] = [
    ['+z', rect(r.x0, r.x1, r.z1 - t, r.z1)],
    ['-z', rect(r.x0, r.x1, r.z0, r.z0 + t)],
    ['+x', rect(r.x1 - t, r.x1, r.z0 + t, r.z1 - t)],
    ['-x', rect(r.x0, r.x0 + t, r.z0 + t, r.z1 - t)],
  ];
  for (const [s, q] of strips) {
    if (o?.skip?.includes(s)) continue;
    slab(b, q, y, h, color);
    if (o?.cap !== undefined) slab(b, rect(q.x0 - 0.04, q.x1 + 0.04, q.z0 - 0.04, q.z1 + 0.04), y + h, 0.09, o.cap);
  }
}

/** A range of closed rooms: one solid mass with a flat roof terrace behind a parapet. */
export function range(
  b: Builder,
  r: Rect,
  y: number,
  h: number,
  wall: number,
  o?: { roof?: number; rail?: number; skip?: Side[]; cap?: number; collide?: boolean; railColor?: number },
) {
  slab(b, r, y, h, wall);
  slab(b, rect(r.x0 + 0.1, r.x1 - 0.1, r.z0 + 0.1, r.z1 - 0.1), y + h, 0.05, o?.roof ?? P.dungFloor);
  if (o?.rail !== 0) parapet(b, r, y + h, o?.rail ?? 0.8, o?.railColor ?? wall, { skip: o?.skip, cap: o?.cap });
  if (o?.collide !== false) solid(b, r);
}

/** Tell walkers a rectangle is solid. */
export function solid(b: Builder, r: Rect) {
  b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] });
}

/** Three walls, a floor and a flat roof: a hall open along its +Z side, whose front the caller draws. */
export function openRange(
  b: Builder,
  r: Rect,
  y: number,
  h: number,
  wall: number,
  o?: { roof?: number; floor?: number; t?: number; open?: Side; inside?: number; slabH?: number },
) {
  const t = o?.t ?? 0.45, open = o?.open ?? '+z', sh = o?.slabH ?? 0.35;
  const walls: Record<Side, Rect> = {
    '-z': rect(r.x0, r.x1, r.z0, r.z0 + t),
    '+z': rect(r.x0, r.x1, r.z1 - t, r.z1),
    '-x': rect(r.x0, r.x0 + t, r.z0, r.z1),
    '+x': rect(r.x1 - t, r.x1, r.z0, r.z1),
  };
  for (const s of Object.keys(walls) as Side[]) {
    if (s === open) continue;
    slab(b, walls[s], y, h, wall);
    solid(b, walls[s]);
  }
  slab(b, r, y + h - sh, sh, wall, { soffit: true });
  slab(b, rect(r.x0 + 0.08, r.x1 - 0.08, r.z0 + 0.08, r.z1 - 0.08), y + h, 0.05, o?.roof ?? P.dungFloor);
  slab(b, rect(r.x0 + 0.05, r.x1 - 0.05, r.z0 + 0.05, r.z1 - 0.05), y, 0.08, o?.floor ?? P.dungFloor);
}

/**
 * An open flight of masonry steps in one piece: from its foot at `at` it climbs h over `run` metres
 * towards `dir` (the way you walk up), w wide.
 */
export function flight(b: Builder, at: [number, number, number], dir: Facing, w: number, h: number, run: number, color: number, steps?: number) {
  const n = steps ?? Math.max(3, Math.round(h / 0.24));
  const pts: [number, number][] = [[0, 0]];
  for (let i = 0; i < n; i++) {
    pts.push([(run * i) / n, (h * (i + 1)) / n], [(run * (i + 1)) / n, (h * (i + 1)) / n]);
  }
  pts.push([run, 0]);
  const yaw = typeof dir === 'number' ? dir : { '+x': 0, '-z': Math.PI / 2, '-x': Math.PI, '+z': -Math.PI / 2 }[dir];
  b.extrude(pts, w, color, { at, rotY: yaw });
}

/** The little room over the head of a stair on a roof. `door` is the side its door is on. */
export function stairHead(b: Builder, at: [number, number, number], w: number, d: number, h: number, wall: number, door: Side) {
  b.box(w, h, d, wall, { at });
  b.box(w + 0.3, 0.14, d + 0.3, tint(wall, 0.02), { at: [at[0], at[1] + h, at[2]] });
  const off = door === '+z' ? [0, d / 2] : door === '-z' ? [0, -d / 2] : door === '+x' ? [w / 2, 0] : [-w / 2, 0];
  b.panel(0.9, 1.85, P.oakDark, { at: [at[0] + off[0], at[1], at[2] + off[1]], facing: door, depth: 0.03 });
}

/** A plank door in a plain frame on a wall surface. */
export function door(b: Builder, at: [number, number, number], facing: Facing, w: number, h: number, frame: number, leaf: number = P.oakDark) {
  b.panel(w + 0.36, h + 0.18, frame, { at, facing, depth: 0.07 });
  b.panel(w, h, leaf, { at, facing, depth: 0.1 });
}

/** A small oil lamp in a wall niche or on a bracket, with its faint pool of light on the floor below. */
export function oilLamp(b: Builder, at: [number, number, number], r = 2.4, floor = 0) {
  return b.loose(() => {
    b.cyl(0.1, 0.05, P.terracotta, { at, segs: 6 });
    b.cone(0.045, 0.13, P.windowLit, { at: [at[0], at[1] + 0.05, at[2]], segs: 5, jitter: false });
    b.light([at[0], floor, at[2]], r, 0xffa850);
  });
}

/** A masonry well with a round kerb, two posts and a pulley beam. */
export function well(b: Builder, at: [number, number, number], r: number, color: number, o?: { posts?: number; rotY?: number }) {
  b.group({ at, rotY: o?.rotY }, () => {
    b.cyl(r + 0.7, 0.18, tint(color, 0.04), { segs: 12 });
    b.lathe([[r + 0.28, 0.18], [r + 0.28, 0.8], [r, 0.8], [r, 0.22]], color, { segs: 12 });
    b.cyl(r, 0.03, 0x2e3a3a, { at: [0, 0.22, 0], segs: 12, jitter: false });
    b.sym((s) => b.box(0.2, 2.1, 0.2, o?.posts ?? P.oak, { at: [s * (r + 0.16), 0.2, 0] }));
    b.box(r * 2 + 0.9, 0.16, 0.16, P.oak, { at: [0, 2.2, 0] });
    b.log(0.14, 0.2, P.oakDark, { at: [0, 1.95, 0], segs: 8 });
  });
  b.collider(r * 2 + 0.6, r * 2 + 0.6, { at: [at[0], 0, at[2]] });
}

/** A few earthen water pots. */
export function pots(b: Builder, at: [number, number, number], n: number, r = 0.24) {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      b.lathe([[r * 0.4, 0], [r, r * 0.8], [r * 0.9, r * 1.4], [r * 0.4, r * 1.75], [r * 0.55, r * 2]], P.terracotta, {
        at: [at[0] + (i % 3) * r * 2.2, at[1], at[2] + Math.floor(i / 3) * r * 2.2],
        segs: 7,
      });
    }
  });
}

/** A flat quadrilateral, for painted soffits and awnings. */
export function quad(b: Builder, p: [number, number, number][], color: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([p[0], p[1], p[2], p[0], p[2], p[3]].flat(), 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}

/** A carved corbel under a balcony, in side view, projecting `out` from the wall towards +Z below `at`. */
export function corbels(b: Builder, xs: number[], y: number, z: number, out: number, h: number, w: number, color: number) {
  for (const x of xs) {
    b.extrude(
      [[0, -h], [out * 0.28, -h * 0.92], [out * 0.36, -h * 0.62], [out * 0.66, -h * 0.55], [out * 0.72, -h * 0.26], [out, -h * 0.2], [out, 0], [0, 0]],
      w,
      color,
      { at: [x, y, z], rotY: -Math.PI / 2, jitter: false },
    );
  }
}

/**
 * The barrel roof of the reliefs: a tiled or thatched vault on bent timber ribs, `len` along the ridge
 * and `span` across, whose gable end is a horseshoe arch with an upturned tip.
 */
export function barrelRoof(
  b: Builder,
  len: number,
  span: number,
  rise: number,
  color: number,
  o: { at: [number, number, number]; axis: 'x' | 'z'; wall: number; timber: number; thick?: number; finials?: number; ov?: number },
) {
  const t = o.thick ?? 0.22, ov = o.ov ?? 0.5, n = 8;
  const curve = (g: number): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n, c = Math.cos(a), s = Math.sin(a);
      const tip = Math.max(0, 1 - Math.abs(i - n / 2) / 1.5) * rise * 0.1;
      const x = (span / 2 + 0.12 + g) * Math.sign(c) * Math.pow(Math.abs(c), 0.86);
      return [x, (rise + g) * Math.pow(s, 0.92) + tip] as [number, number];
    });
  const inner = curve(0), outer = curve(t);
  // eaves: the shell runs down and a little out past the wall head
  const drop = 0.28, e = ov * 0.55;
  const ring = (a: [number, number][], c: [number, number][]): [number, number][] => [
    [a[0][0] + e, -drop], ...a, [a[n][0] - e, -drop],
    [c[n][0] + 0.04, -drop + 0.02], ...[...c].reverse(), [c[0][0] - 0.04, -drop + 0.02],
  ];
  b.group({ at: o.at, rotY: o.axis === 'x' ? Math.PI / 2 : 0 }, () => {
    b.extrude(ring(outer, inner), len + ov * 2, color);
    // bands of thicker tile or rope over the vault
    const rib = ring(curve(t + 0.05), curve(t - 0.08));
    const k = Math.max(2, Math.round(len / 7));
    for (let i = 1; i < k; i++) b.extrude(rib, 0.16, tint(color, -0.05), { at: [0, 0, -len / 2 + (len * i) / k] });
    b.extrude([[-span / 2, 0], ...inner.slice().reverse().map(([x, y]) => [x * 0.985, y] as [number, number]), [span / 2, 0]].slice(1, -1) as [number, number][], len, o.wall);
    b.sym((s) => {
      const z = s * (len / 2 + ov);
      b.extrude(ring(curve(t + 0.08), curve(-0.06)), 0.16, o.timber, { at: [0, 0, z] });
      const f: Facing = s > 0 ? '+z' : '-z';
      b.panel(span * 0.42, rise * 0.62, o.timber, { at: [0, 0.12, (s * len) / 2], facing: f, shape: 'round' });
      b.panel(span * 0.34, rise * 0.52, P.windowDark, { at: [0, 0.16, (s * len) / 2], facing: f, shape: 'segmental', depth: 0.09 });
    });
    const m = o.finials ?? 3;
    for (let i = 0; i < m; i++) {
      const z = m === 1 ? 0 : -len / 2 + 0.3 + ((len - 0.6) * i) / (m - 1);
      b.lathe([[0.08, 0], [0.2, 0.22], [0.06, 0.45], [0, 0.78]], P.terracotta, { at: [0, rise * 1.1 + t * 0.7, z], segs: 5 });
    }
  });
}

/** A blind arch: a raised rectangular frame with a pointed panel in it. Far cheaper than `b.archway`, for rows seen at a distance. */
export function niche(b: Builder, at: [number, number, number], facing: Facing, w: number, h: number, openW: number, openH: number, frame: number, inside: number, shape: ArchKind = 'pointed') {
  b.panel(w, h, frame, { at, facing, depth: 0.07 });
  flatArch(b, at, facing, openW, openH, inside, 0.1, shape);
}

export type ArchKind = 'pointed' | 'round' | 'cusped' | 'low';

/** The outline of an opening, from the foot of its left jamb over the arch to the foot of the right, centred on x. */
export function archLine(x: number, w: number, h: number, kind: ArchKind = 'pointed'): [number, number][] {
  const a = w / 2;
  const half: [number, number][] =
    kind === 'round' ? [[1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]]
    : kind === 'cusped' ? [[1, 0], [1.0, 0.26], [0.84, 0.36], [0.84, 0.62], [0.58, 0.64], [0.5, 0.86], [0.26, 0.82], [0, 1]]
    : [[1, 0], [0.9, 0.42], [0.62, 0.72], [0, 1]];
  const rise = Math.min(h * 0.6, a * (kind === 'round' ? 1 : kind === 'low' ? 0.7 : kind === 'cusped' ? 1.05 : 1.12)), ys = h - rise;
  const up = half.map(([u, v]) => [u * a, ys + v * rise] as [number, number]);
  return [[x - a, 0], ...up.map(([u, v]) => [x - u, v] as [number, number]), ...up.slice(0, -1).reverse().map(([u, v]) => [x + u, v] as [number, number]), [x + a, 0]];
}

/** An arched opening drawn as one flat sheet standing `off` in front of a wall. */
export function flatArch(b: Builder, at: [number, number, number], facing: Facing, w: number, h: number, color: number, off: number, kind: ArchKind = 'pointed') {
  const g = new THREE.ShapeGeometry(new THREE.Shape(archLine(0, w, h, kind).map(([x, y]) => new THREE.Vector2(x, y))));
  g.translate(0, 0, off);
  b.add(g, color, { at, jitter: false }, facingAngle(facing));
}

/** A slab of wall with n plain arches through it, in few triangles: `b.arcade` without its dressings. */
export function arches(b: Builder, len: number, h: number, n: number, openW: number, openH: number, t: number, color: number, at: [number, number, number], facing: Facing, kind: ArchKind = 'pointed', back = true) {
  const pts: [number, number][] = [[-len / 2, 0]];
  for (let i = 0; i < n; i++) pts.push(...archLine(((i + 0.5) / n - 0.5) * len, openW, openH, kind));
  pts.push([len / 2, 0], [len / 2, h], [-len / 2, h]);
  if (back) {
    b.extrude(pts, t, color, { at, rotY: facingAngle(facing) });
    return;
  }
  // the face, and the inside of the openings: nothing where no one can look
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false });
  g.translate(0, 0, -t / 2);
  const p = g.attributes.position.array, keep: number[] = [];
  for (let i = 0; i < p.length; i += 9) {
    const zs = [p[i + 2], p[i + 5], p[i + 8]], ys = [p[i + 1], p[i + 4], p[i + 7]];
    if (zs.every((z) => z < 0) || ys.every((y) => y > h - 0.001) || ys.every((y) => y < 0.001)) continue;
    for (let k = 0; k < 9; k++) keep.push(p[i + k]);
  }
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  f.computeVertexNormals();
  b.add(f, color, { at }, facingAngle(facing));
}

/** A row of rounded merlons as one flat-backed strip, `len` long along X: about 12 triangles each. */
export function crest(b: Builder, len: number, h: number, n: number, t: number, color: number, at: [number, number, number]) {
  const w = len / n, pts: [number, number][] = [[-len / 2, 0]];
  for (let i = 0; i < n; i++) for (const [u, v] of [[0.06, 0.55], [0.28, 0.9], [0.5, 1], [0.72, 0.9], [0.94, 0.55]]) pts.push([-len / 2 + (i + u) * w, v * h]);
  pts.push([len / 2, 0]);
  b.extrude(pts, t, color, { at });
}

/** A roof kiosk (chhatri) in its plainest form, for the ones in the distance: about 110 triangles. `h` to the top of the dome. */
export function kiosk(b: Builder, at: [number, number, number], w: number, h: number, stone: number, dome: number) {
  const post = w * 0.1, py = h * 0.56, r = w * 0.4;
  b.group({ at }, () => {
    b.box(w, h * 0.07, w, stone);
    b.sym((s) => b.sym((t) => b.box(post, py - h * 0.07, post, stone, { at: [s * (w / 2 - post), h * 0.07, t * (w / 2 - post)], jitter: false })));
    // the eave: a flat four-sided cone frustum
    b.cyl(w * 0.98, h * 0.1, tint(stone, 0.05), { at: [0, py - h * 0.03, 0], rTop: w * 0.6, segs: 4, rotY: Math.PI / 4 });
    b.lathe([[r, 0], [r, h * 0.1], [r * 0.7, h * 0.26], [0.05, h * 0.37], [0, h * 0.5]], dome, { at: [0, py + h * 0.06, 0], segs: 7 });
  });
}

/** An orange, pomegranate or other small round garden tree: about 60 triangles. */
export function gardenTree(b: Builder, at: [number, number, number], h: number, color: number = P.leafDark) {
  return b.lasting(() => {
    b.cyl(h * 0.045, h * 0.5, P.bark, { at, segs: 4 });
    b.blob(h * 0.34, color, { at: [at[0], at[1] + h * 0.64, at[2]], detail: 0, stretch: [1.1, 0.95, 1.1], rotY: b.range(0, 6) });
    b.blob(h * 0.3, tint(color, 0.025), { at: [at[0] + h * 0.07, at[1] + h * 0.7, at[2] - h * 0.05], detail: 0, rotY: b.range(0, 6) });
  });
}

/** A run of low carved lozenges along a wall, for friezes and the panels under a balcony. `at` is the bottom middle of the run. */
export function lozenges(b: Builder, len: number, h: number, n: number, color: number, at: [number, number, number], facing: Facing = '+z') {
  const p: number[] = [], w = len / n;
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + w * (i + 0.5), a = w * 0.44, c = h / 2;
    const v = [[x - a, c, 0.01], [x, 0, 0.01], [x + a, c, 0.01], [x, h, 0.01]];
    for (let k = 0; k < 4; k++) p.push(...v[k], ...v[(k + 1) % 4], x, c, 0.07);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false }, facingAngle(facing));
}

/** Pairs of slender columns standing in front of the piers of an arcade. */
export function pairs(b: Builder, xs: number[], y: number, z: number, h: number, r: number, gap: number, color: number) {
  for (const x of xs) {
    for (const s of gap ? [-1, 1] : [0]) b.lathe([[r * 1.6, 0], [r, h * 0.09], [r * 0.8, h * 0.88], [r * 1.7, h]], color, { at: [x + (s * gap) / 2, y, z], segs: 4, jitter: false });
  }
}

/** How many different lattices `lattice` can draw. */
export const LATTICES = 8;

/**
 * A screen of pierced stone in flat strips over a dark back, `n` cells wide: for a front with many
 * screens, each of another pattern. 40 to 70 triangles. `at` is the bottom middle, `off` its distance from the wall.
 */
export function lattice(b: Builder, w: number, h: number, pattern: number, color: number, back: number | null, at: [number, number, number], facing: Facing = '+z', o?: { n?: number; bar?: number }) {
  const n = o?.n ?? 4, c = w / n, m = Math.max(1, Math.round(h / c)), v = h / m, bar = (o?.bar ?? 0.05) / 2;
  type Seg = [number, number, number, number];
  const segs: Seg[] = [];
  const add = (x0: number, y0: number, x1: number, y1: number) => segs.push([x0, y0, x1, y1]);
  // a long line clipped to the panel, so that a crossing pattern costs one strip a line
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[x0 - x1, x0], [x1 - x0, w - x0], [y0 - y1, y0], [y1 - y0, h - y0]]) {
      if (p === 0) { if (q < 0) return; } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p);
    }
    if (t1 - t0 > 0.001) add(x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0, x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1);
  };
  const diagonals = (cu: number, cv: number) => {
    for (let i = -Math.ceil(h / cv) * cu; i < w; i += cu) {
      line(i, 0, i + (h / cv) * cu, h);
      line(i, h, i + (h / cv) * cu, 0);
    }
  };
  const uprights = () => { for (let i = 1; i < n; i++) add(i * c, 0, i * c, h); };
  const levels = () => { for (let j = 1; j < m; j++) add(0, j * v, w, j * v); };
  const k = ((pattern % LATTICES) + LATTICES) % LATTICES;
  if (k === 0) diagonals(c, v);
  else if (k === 1) { uprights(); levels(); }
  else if (k === 2) { diagonals(c * 1.5, v); levels(); }
  else if (k === 3) { diagonals(c * 2, v * 2); uprights(); }
  else if (k === 4) { // bricks set on edge
    levels();
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * c; if (x > 0) add(x, j * v, x, (j + 1) * v); }
  } else if (k === 5) { // zigzags one above another
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { add(i * c, j * v, (i + 0.5) * c, (j + 0.8) * v); add((i + 0.5) * c, (j + 0.8) * v, (i + 1) * c, j * v); }
  } else if (k === 6) { // hexagons
    for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) {
      const s = (i + j) % 2 ? 1 : -1, x = i * c, d = c * 0.17;
      if (i > 0 && i < n) add(x + s * d, j * v, x - s * d, (j + 1) * v);
      if (i < n && (i + j) % 2) add(x + d, j * v, x + c - d, j * v);
    }
  } else { diagonals(c * 2, v * 2); uprights(); levels(); } // eight-pointed stars
  const p: number[] = [];
  const strip = (x0: number, y0: number, x1: number, y1: number, t: number, z: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / L) * t, ny = ((x1 - x0) / L) * t;
    const q = [[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]].map(([x, y]) => [x - w / 2, y, z]);
    p.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
  };
  for (const s of segs) strip(...s, bar, 0.04);
  for (const s of [[0, 0, w, 0], [0, h, w, h], [0, 0, 0, h], [w, 0, w, h]] as Seg[]) strip(...s, bar * 1.6, 0.045);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false }, facingAngle(facing));
  if (back !== null) flatRect(b, at, facing, w, h, back, 0.01);
}

/** One flat rectangle on a wall, two triangles. `at` is the bottom middle. */
export function flatRect(b: Builder, at: [number, number, number], facing: Facing, w: number, h: number, color: number, off = 0.02) {
  const g = new THREE.PlaneGeometry(w, h).toNonIndexed();
  g.deleteAttribute('uv');
  g.translate(0, h / 2, off);
  b.add(g, color, { at, jitter: false }, facingAngle(facing));
}
