import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the bazaar. The street is along the front (+Z). Most of what makes a market is small
 * and there is a lot of it, so goods, awnings and openings are drawn with as few triangles as will
 * read from a few metres away, and many of them are merged into one piece.
 */

export const Q = { jitter: false as const };
/** The dark at the back of an open shop: not a window colour, which would light up as one sheet. */
export const SHADE = 0x54463b;
/** The light of a fluorescent tube, and of an LED sign. */
export const TUBE = 0xe9f4ff;

export type Pt = [number, number];
export type Box6 = [number, number, number, number, number, number];
type Rect = [number, number, number, number];

/** A number from 0 to 1 fixed by the plot's seed and a name, not by the random stream. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0)();
}
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

export function mesh(b: Builder, pos: number[], color: number, at: Vec3 = [0, 0, 0], facing: Facing = '+z', o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false, ...o }, facingAngle(facing));
}

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean; mat?: 'matte' | 'glass' } = Q): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** Many boxes of one colour as one piece, without their undersides: [x0, x1, y0, y1, z0, z1]. */
export function boxes(b: Builder, list: Box6[], color: number, o: { glow?: boolean } = {}): void {
  const p: number[] = [];
  const quad = (a: number[], c: number[], d: number[], e: number[]) => p.push(...a, ...c, ...d, ...a, ...d, ...e);
  for (const [x0, x1, y0, y1, z0, z1] of list) {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  mesh(b, p, color, [0, 0, 0], '+z', o);
}

/** Flat rectangles on a wall as one piece: [x middle, y bottom, w, h] in the wall's own frame. */
export function flats(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing = '+z', off = 0.03, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = x - w / 2, c = x + w / 2;
    p.push(a, y, off, c, y, off, c, y + h, off, a, y, off, c, y + h, off, a, y + h, off);
  }
  mesh(b, p, color, at, facing, o);
}

/** Flat diamonds on a wall: the holes of a pierced screen, painted flowers. [x, y of the middle, w, h]. */
export function diamonds(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing = '+z', off = 0.03): void {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) p.push(x - w / 2, y, off, x, y - h / 2, off, x + w / 2, y, off, x - w / 2, y, off, x + w / 2, y, off, x, y + h / 2, off);
  mesh(b, p, color, at, facing);
}

/** Level rectangles as one piece: mats, paving, roof floors. [x0, x1, z0, z1]. */
export function floors(b: Builder, rects: Rect[], y: number, color: number): void {
  const p: number[] = [];
  for (const [x0, x1, z0, z1] of rects) p.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0);
  mesh(b, p, color);
}

export type Head = 'flat' | 'pointed' | 'four' | 'cusped' | 'round';

/** The outline of an opening from the left foot over the head to the right foot, x about its middle. */
export function outline(w: number, h: number, head: Head): Pt[] {
  const a = w / 2;
  if (head === 'flat') return [[-a, 0], [-a, h], [a, h], [a, 0]];
  const rise = Math.min(h * 0.5, w * { pointed: 0.7, four: 0.42, round: 0.5, cusped: 0.55 }[head]);
  const s = h - rise;
  let half: Pt[];
  if (head === 'pointed') half = [[-a, s], [-a * 0.93, s + rise * 0.32], [-a * 0.7, s + rise * 0.64], [-a * 0.36, s + rise * 0.88]];
  else if (head === 'four') half = [[-a, s], [-a * 0.86, s + rise * 0.45], [-a * 0.52, s + rise * 0.76]];
  else if (head === 'round') half = [0, 1, 2, 3].map((i): Pt => [-a * Math.cos((i / 4) * Math.PI * 0.5), s + rise * Math.sin((i / 4) * Math.PI * 0.5)]);
  // foils swelling outward between points on the arch
  else if (w < 1.7) half = [[-a, s], [-a * 0.94, s + rise * 0.36], [-a * 0.72, s + rise * 0.44], [-a * 0.64, s + rise * 0.78], [-a * 0.32, s + rise * 0.8]];
  else half = [[-a, s], [-a * 1.0, s + rise * 0.3], [-a * 0.8, s + rise * 0.42], [-a * 0.76, s + rise * 0.72], [-a * 0.46, s + rise * 0.72], [-a * 0.36, s + rise * 0.95], [-a * 0.14, s + rise * 0.88]];
  return [[-a, 0], ...half, [0, h], ...half.map(([x, y]): Pt => [-x, y]).reverse(), [a, 0]];
}

/** An opening as one flat shape on a wall. */
export function opening(b: Builder, w: number, h: number, head: Head, color: number, at: Vec3, facing: Facing = '+z', off = 0.03, o: { glow?: boolean } = {}): void {
  const g = new THREE.ShapeGeometry(new THREE.Shape(outline(w, h, head).map(([x, y]) => new THREE.Vector2(x, y))));
  g.translate(0, 0, off);
  b.add(g, color, { at, jitter: false, ...o }, facingAngle(facing));
}

/** A flat band following the head and jambs of an opening. */
export function band(b: Builder, w: number, h: number, head: Head, t: number, color: number, at: Vec3, facing: Facing = '+z', off = 0.04): void {
  const i = outline(w, h, head), k = outline(w + t * 2, h + t, head === 'cusped' ? 'four' : head);
  const p: number[] = [];
  if (i.length !== k.length) {
    // a plain arch round a cusped one: fill between them by nearest points up each side
    const g = new THREE.Shape(k.map(([x, y]) => new THREE.Vector2(x, y)));
    const s = new THREE.Shape([...g.getPoints(1), ...i.slice().reverse().map(([x, y]) => new THREE.Vector2(x, y))]);
    const m = new THREE.ShapeGeometry(s);
    m.translate(0, 0, off);
    b.add(m, color, { at, jitter: false }, facingAngle(facing));
    return;
  }
  for (let j = 0; j + 1 < i.length; j++) {
    const [a, c, d, e] = [i[j], i[j + 1], k[j + 1], k[j]];
    p.push(a[0], a[1], off, c[0], c[1], off, d[0], d[1], off, a[0], a[1], off, d[0], d[1], off, e[0], e[1], off);
  }
  mesh(b, p, color, at, facing);
}

export interface Hole { x: number; w: number; h: number; head: Head; sill?: number }

/** A slab of wall from x0 to x1, h high and t thick (its face at `at`, going back), pierced by openings that are really open. */
export function pierced(b: Builder, x0: number, x1: number, h: number, t: number, color: number, holes: Hole[], at: Vec3, facing: Facing = '+z', o: { jitter?: boolean; skin?: boolean } = Q): void {
  const pts: Pt[] = [[x0, 0]];
  const cut: Pt[][] = [], all: Pt[][] = [];
  for (const q of [...holes].sort((m, n) => m.x - n.x)) {
    const l = outline(q.w, q.h, q.head).map(([x, y]): Pt => [x + q.x, y + (q.sill ?? 0)]);
    all.push(l);
    if (q.sill) cut.push(l);
    else pts.push(...l);
  }
  pts.push([x1, 0], [x1, h], [x0, h]);
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const c of cut) s.holes.push(new THREE.Path(c.map(([x, y]) => new THREE.Vector2(x, y))));
  if (o.skin) {
    // the face and the thickness of the openings only: for a front whose back is never seen
    b.add(new THREE.ShapeGeometry(s), color, { at, jitter: false }, facingAngle(facing));
    const p: number[] = [];
    for (const l of all) for (let i = 0; i < l.length; i++) {
      const [a, c] = [l[i], l[(i + 1) % l.length]];
      if (i === l.length - 1 && a[1] === 0) continue;
      p.push(a[0], a[1], -t, a[0], a[1], 0, c[0], c[1], 0, a[0], a[1], -t, c[0], c[1], 0, c[0], c[1], -t);
    }
    return mesh(b, p, tint(color, -0.02), at, facing);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
  g.translate(0, 0, -t);
  b.add(g, color, { at, jitter: o.jitter }, facingAngle(facing));
}

/** A level slab on a plan outline of [x, z] points. */
export function plate(b: Builder, pts: Pt[], y: number, h: number, color: number, o: { mat?: 'matte' | 'glass' } = {}): void {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y, 0], jitter: false, ...o });
}

/** An upright strip along a plan line of [x, z] points. */
export function ribbon(b: Builder, pts: Pt[], y: number, h: number, color: number, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  const p: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    p.push(x0, y, z0, x1, y, z1, x1, y + h, z1, x0, y, z0, x1, y + h, z1, x0, y + h, z0);
  }
  mesh(b, p, color, [0, 0, 0], '+z', o);
}

/** Points on an arc, angle 0 along +x and a quarter turn along +z. */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
}

/** Courses of brick on a wall: thin lines of joint and a few odd bricks. */
export function courses(b: Builder, w: number, h: number, step: number, color: number, at: Vec3, facing: Facing = '+z', key = 'c', scatter = 10): void {
  const r: Rect[] = [], q: Rect[] = [];
  for (let y = step; y < h - 0.05; y += step) r.push([0, y, w, 0.025]);
  flats(b, r, tint(color, -0.07), at, facing, 0.012);
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 1);
  for (let i = 0; i < scatter; i++) q.push([(rnd() - 0.5) * (w - 0.6), Math.floor(rnd() * Math.floor(h / step)) * step + 0.03, 0.42, step - 0.04]);
  flats(b, q, tint(color, 0.05), at, facing, 0.016);
}

/** Stone corbels under a balcony, their backs on the wall at z and their tops at y. */
export function corbels(b: Builder, xs: number[], y: number, z: number, d: number, h: number, color: number, w = 0.18): void {
  const c: Pt[] = [[0, -h], [d * 0.38, -h * 0.72], [d * 0.48, -h * 0.36], [d, -h * 0.22], [d, 0]];
  const p: number[] = [];
  for (const x of xs) {
    const l = x - w / 2, r = x + w / 2;
    for (let i = 0; i < 4; i++) {
      const [[za, ya], [zc, yc]] = [c[i], c[i + 1]];
      p.push(l, ya, za, r, ya, za, r, yc, zc, l, ya, za, r, yc, zc, l, yc, zc);
      p.push(r, 0, 0, r, yc, zc, r, ya, za, l, 0, 0, l, ya, za, l, yc, zc);
    }
  }
  mesh(b, p, color, [0, y, z]);
}

/** A sloping stone eave along X, painted beneath if `under` is given. */
export function eave(b: Builder, x0: number, x1: number, y: number, z: number, depth: number, color: number, o: { drop?: number; under?: number; brackets?: number } = {}): void {
  const drop = o.drop ?? depth * 0.34, m = (x0 + x1) / 2;
  b.extrude([[0, 0], [depth, -drop], [depth, -drop + 0.09], [0, 0.14]], x1 - x0, color, { at: [m, y, z], rotY: -Math.PI / 2, ...Q });
  if (o.under !== undefined) mesh(b, [[x0, x1]].flatMap(([a, c]) => [a, -0.03, 0.02, c, -0.03, 0.02, c, -drop - 0.02, depth - 0.05, a, -0.03, 0.02, c, -drop - 0.02, depth - 0.05, a, -drop - 0.02, depth - 0.05]), o.under, [0, y, z]);
  const n = o.brackets ?? 0;
  for (let i = 0; i < n; i++) b.extrude([[0, -0.08], [0, -0.55], [depth * 0.62, -drop * 0.62 - 0.05]], 0.12, tint(color, -0.02), { at: [x0 + 0.25 + ((x1 - x0 - 0.5) * i) / (n - 1), y, z], rotY: -Math.PI / 2, ...Q });
}

/** A box smaller at the top by `inset` on each side: a mud platform, a battered wall. */
export function battered(b: Builder, w: number, h: number, d: number, inset: number, color: number, at: Vec3): void {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > h * 0.5) {
    p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * inset);
    p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * inset);
  }
  g.computeVertexNormals();
  b.add(g, color, { at });
}

// ---------------------------------------------------------------- the life of the street

/**
 * A cloth stretched from a high edge (y0 at z0) to a low one (y1 at z1), sagging between, striped if a
 * second colour is given, with a short valance and, if `posts`, two poles under the low edge.
 */
export function awning(b: Builder, x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, color: number, o: { stripe?: number; posts?: number; sag?: number; valance?: number } = {}): void {
  const main: number[] = [], alt: number[] = [];
  const n = o.stripe === undefined ? 1 : Math.max(3, Math.round((x1 - x0) / 0.7) | 1);
  const sag = o.sag ?? 0.12, v = o.valance ?? 0.18;
  const row: Pt[] = [[z0, y0], [(z0 + z1) / 2, (y0 + y1) / 2 - sag], [z1, y1], [z1, y1 - v]];
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n, p = i % 2 ? alt : main;
    for (let k = 0; k < 3; k++) {
      const [za, ya] = row[k], [zc, yc] = row[k + 1];
      p.push(a, ya, za, a, yc, zc, c, yc, zc, a, ya, za, c, yc, zc, c, ya, za);
    }
  }
  mesh(b, main, color);
  if (o.stripe !== undefined) mesh(b, alt, o.stripe);
  if (o.posts !== undefined) for (const x of [x0 + 0.06, x1 - 0.06]) b.cyl(0.045, y1 - o.posts + 0.05, P.oakSilver, { at: [x, o.posts, z1 - 0.04], segs: 4, ...Q });
}

/** A heap of grain, salt or spice. */
export function heap(b: Builder, at: Vec3, r: number, color: number, k = 0.6): void {
  const p: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, c = ((i + 1) / 7) * Math.PI * 2;
    p.push(r * Math.cos(c), 0, r * Math.sin(c), r * Math.cos(a), 0, r * Math.sin(a), 0, r * k, 0);
  }
  mesh(b, p, color, at);
}
/** A full sack, standing or lying. */
export function sack(b: Builder, at: Vec3, color: number, rotY = 0, lying = false): void {
  b.blob(0.36, color, { at: [at[0], at[1] + (lying ? 0.22 : 0.4), at[2]], stretch: lying ? [1.5, 0.66, 0.85] : [0.85, 1.2, 0.75], detail: 0, rotY, ...Q });
}
/** A round basket heaped with something. */
export function basket(b: Builder, at: Vec3, r: number, fill: number): void {
  b.cyl(r * 0.75, r * 0.6, P.wattle, { at, rTop: r, segs: 7, ...Q });
  b.cone(r * 0.94, r * 0.55, fill, { at: [at[0], at[1] + r * 0.56, at[2]], segs: 7, ...Q });
}
/** A round-bellied pot. */
export function pot(b: Builder, at: Vec3, r: number, color: number): void {
  b.lathe([[r * 0.5, 0], [r, r * 0.8], [r * 0.5, r * 1.5], [r * 0.62, r * 1.72]], color, { at, segs: 7, ...Q });
}
/** A pyramid of pots, n along the foot. */
export function potStack(b: Builder, at: Vec3, n: number, r: number, color: number): void {
  for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) pot(b, [at[0] + (i - (n - 1 - j) / 2) * r * 2.05, at[1] + j * r * 1.45, at[2]], r, tint(color, ((i * 3 + j) % 3) * 0.03 - 0.03));
}

/** A person as a plain peg of cloth with a head: standing or sitting on the ground, with a turban or a veil's colour on the head. */
export function person(b: Builder, at: Vec3, cloth: number, o: { sit?: boolean; head?: number; top?: number; rotY?: number } = {}): void {
  const h = o.sit ? 0.62 : 1.32;
  b.cyl(o.sit ? 0.3 : 0.2, h, cloth, { at, rTop: 0.15, segs: 6, ...Q });
  if (o.top !== undefined && !o.sit) b.cyl(0.2, 0.55, o.top, { at: [at[0], at[1] + 0.79, at[2]], rTop: 0.17, segs: 6, ...Q });
  b.blob(0.15, 0x8a5c40, { at: [at[0], at[1] + h + 0.15, at[2]], detail: 0, stretch: [1, 1.15, 1], ...Q });
  if (o.head !== undefined) b.cyl(0.18, 0.13, o.head, { at: [at[0], at[1] + h + 0.2, at[2]], rTop: 0.13, segs: 6, ...Q });
}

/** The two leaves of a plank door. */
export function leaves(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing = '+z', off = 0.03): void {
  flats(b, [[0, 0, w, h]], color, at, facing, off);
  flats(b, [[0, 0, 0.05, h], [0, h * 0.2, w * 0.92, 0.07], [0, h * 0.75, w * 0.92, 0.07]], tint(color, -0.08), at, facing, off + 0.015);
}

/** An oil lamp: a flame on a dish, lighting the floor or ground at height y. */
export function flame(b: Builder, at: Vec3, r = 2.2, y = 0): void {
  b.box(0.11, 0.17, 0.11, P.windowLit, { at, ...Q });
  b.light([at[0], y, at[2] + 0.3], r, 0xff9a48);
}

/** Two trestles and rods with lengths of cloth hung over them. */
export function clothFrame(b: Builder, at: Vec3, rotY: number, cols: number[], w = 2.4): void {
  b.group({ at, rotY }, () => {
    for (const x of [-w / 2, w / 2]) for (const s of [1, -1]) b.beam([x, 0, s * 0.4], [x, 1.85, -s * 0.06], 0.06, 0.06, P.oakSilver, Q);
    b.beam([-w / 2 - 0.15, 1.8, 0], [w / 2 + 0.15, 1.8, 0], 0.06, 0.06, P.oakSilver, Q);
    const n = cols.length, k = (w - 0.2) / n;
    cols.forEach((c, i) => boxes(b, [[-w / 2 + 0.1 + i * k, -w / 2 + 0.06 + (i + 1) * k, 0.35 + ((i * 7) % 3) * 0.18, 1.86, -0.05, 0.05]], c));
  });
}

export type Trade = 'sweets' | 'brass' | 'beads' | 'cloth' | 'grain' | 'flowers' | 'pots' | 'images' | 'fruit';

/**
 * A shop's stock on a floor at height y: x its middle, w its width, from z0 (back) to z1 (front edge).
 * About 80 to 180 triangles: something on the floor in front and something on the back wall at z0.
 */
export function stock(b: Builder, kind: Trade, x: number, w: number, y: number, z0: number, z1: number, key: string): void {
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 5);
  const f = z1 - 0.42, m = (z0 + z1) / 2;
  const shelf = (ys: number[], cols: number[], h = 0.3) => {
    flats(b, ys.map((s): Rect => [0, s - 0.05, w * 0.88, 0.05]), P.oak, [x, y, z0], '+z', 0.1);
    const n = Math.max(3, Math.round(w / 0.45));
    const by: Rect[][] = cols.map(() => []);
    ys.forEach((s) => {
      for (let i = 0; i < n; i++) by[Math.floor(rnd() * cols.length)].push([-w * 0.42 + ((i + 0.5) * w * 0.84) / n, s, ((w * 0.84) / n) * 0.78, h * (0.65 + rnd() * 0.35)]);
    });
    by.forEach((r, i) => flats(b, r, cols[i], [x, y, z0], '+z', 0.12));
  };
  const three = [-w * 0.3, 0, w * 0.3];
  if (kind === 'sweets') {
    // trays in steps, piled with milk sweets, and a wide iron pan
    boxes(b, [0, 1, 2].map((i): Box6 => [x - w * 0.42, x + w * 0.42, y, y + 0.2 + i * 0.2, f - 0.3 - i * 0.3, f - i * 0.3]), P.oak);
    [P.cream, P.saffron, P.marigold].forEach((c, i) => three.forEach((dx, j) => heap(b, [x + dx, y + 0.2 + i * 0.2, f - 0.15 - i * 0.3], 0.17, (i + j) % 2 ? c : tint(c, -0.06), 0.8)));
    shelf([1.3], [P.cream, P.brickRed, P.marigold]);
  } else if (kind === 'brass') {
    three.forEach((dx, i) => pot(b, [x + dx, y, f - (i % 2) * 0.3], 0.2 + (i % 2) * 0.05, i === 1 ? P.brickOrange : P.gold));
    flats(b, [0.7, 1.15, 1.6].flatMap((s) => three.map((dx): Rect => [dx, s, 0.32, 0.32])), P.gold, [x, y, z0], '+z', 0.1);
    pot(b, [x + w * 0.15, y, m], 0.28, P.gold);
  } else if (kind === 'beads') {
    const c = [P.sindoor, P.marigold, P.glazeBlue, P.oakDark, P.glazeTileGreen, P.white];
    c.forEach((k, i) => flats(b, [[-w * 0.4 + ((i + 0.5) * w * 0.8) / 6, 0.7, 0.13, 1.25]], k, [x, y, z0], '+z', 0.1));
    bx(b, x - w * 0.4, x + w * 0.4, y, y + 0.35, f - 0.55, f, P.oak);
    floors(b, c.slice(0, 3).map((_, i): Rect => [x - w * 0.36 + i * w * 0.25, x - w * 0.16 + i * w * 0.25, f - 0.48, f - 0.08]), y + 0.37, P.sindoor);
    floors(b, [[x - w * 0.09, x + w * 0.09, f - 0.46, f - 0.1]], y + 0.38, P.glazeTileGreen);
  } else if (kind === 'cloth') {
    shelf([0.5, 0.95, 1.4], [P.sindoor, P.norenIndigo, P.marigold, P.distemperPink, P.white], 0.34);
    boxes(b, [[x - w * 0.36, x - w * 0.02, y, y + 0.16, f - 0.45, f]], P.saffron);
    boxes(b, [[x - w * 0.34, x - w * 0.04, y + 0.16, y + 0.3, f - 0.45, f], [x + w * 0.08, x + w * 0.38, y, y + 0.14, f - 0.4, f]], P.glazeBlue);
    floors(b, [[x - w * 0.42, x + w * 0.42, z0 + 0.3, f + 0.1]], y + 0.02, P.white);
  } else if (kind === 'grain') {
    [P.wheatRipe, P.cream, P.marigold].forEach((c, i) => { sack(b, [x + three[i], y, f - 0.1], P.jurakuWall); heap(b, [x + three[i], y + 0.7, f - 0.1], 0.22, c, 0.5); });
    for (const dx of [-0.4, 0.4]) sack(b, [x + dx, y, m - 0.2], P.jurakuWall, dx);
    shelf([1.2], [P.jurakuWall, P.wheatRipe, P.brickOrange]);
  } else if (kind === 'flowers') {
    three.forEach((dx, i) => basket(b, [x + dx, y, f], 0.27, [P.marigold, P.white, P.sindoor][i]));
    flats(b, [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((k): Rect => [k * w, 0.75, 0.1, 1.25]), P.marigold, [x, y, z0], '+z', 0.1);
    flats(b, [-0.32, 0, 0.32].map((k): Rect => [k * w, 0.95, 0.1, 1.05]), P.saffron, [x, y, z0], '+z', 0.13);
  } else if (kind === 'images') {
    // small plain blocks and tablets: what they show is left to the reader
    shelf([0.55, 1.05, 1.5], [P.makrana, P.gold, P.slate, P.buffSandstone], 0.36);
    boxes(b, three.map((dx, i): Box6 => [x + dx - 0.12, x + dx + 0.12, y, y + 0.42 + (i % 2) * 0.16, f - 0.3, f - 0.06]), P.makrana);
  } else if (kind === 'fruit') {
    three.forEach((dx, i) => basket(b, [x + dx, y, f], 0.3, [P.saffron, P.leaf, P.glazeTileYellow][i]));
    basket(b, [x - w * 0.14, y, f - 0.62], 0.3, P.brickRed);
    shelf([1.2], [P.leaf, P.marigold, P.jurakuWall]);
  } else {
    potStack(b, [x - w * 0.12, y, f - 0.1], 2, 0.2, P.terracotta);
    pot(b, [x + w * 0.32, y, f - 0.15], 0.3, P.kiln);
    shelf([0.9, 1.35], [P.terracotta, P.kiln]);
  }
}

/** Abstract strokes on a signboard: they stand for writing and say nothing. */
export function strokes(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, key: string, o: { glow?: boolean; off?: number } = {}): void {
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 9);
  const r: Rect[] = [];
  let x = -w * 0.42;
  while (x < w * 0.36) {
    const l = h * (0.35 + rnd() * 0.75);
    r.push([x + l / 2, h * 0.68, Math.min(l, w * 0.42 - x), h * 0.1]);
    if (rnd() < 0.75) r.push([x + l * (0.2 + rnd() * 0.6), h * 0.24, h * 0.1, h * 0.46]);
    if (rnd() < 0.5) r.push([x + l * 0.5, h * (0.24 + rnd() * 0.2), l * 0.6, h * 0.09]);
    x += l + h * 0.18;
  }
  flats(b, r, color, at, facing, o.off ?? 0.03, o.glow ? { glow: true } : {});
}

/** An overhead wire sagging between two points. */
export function wire(b: Builder, p0: Vec3, p1: Vec3, sag = 0.4, t = 0.035): void {
  const m: Vec3 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - sag, (p0[2] + p1[2]) / 2];
  // three sides and no ends: nobody sees more of a wire
  const pos: number[] = [];
  for (const [p, q] of [[p0, m], [m, p1]]) {
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
    const [nx, nz] = [(-(q[2] - p[2]) / l) * t * 0.6, ((q[0] - p[0]) / l) * t * 0.6];
    const ring = (v: Vec3): Vec3[] => [[v[0] + nx, v[1] - t * 0.4, v[2] + nz], [v[0] - nx, v[1] - t * 0.4, v[2] - nz], [v[0], v[1] + t * 0.6, v[2]]];
    const [a, c] = [ring(p), ring(q)];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      pos.push(...a[i], ...a[j], ...c[j], ...a[i], ...c[j], ...c[i]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, P.black, Q);
}

/** A bicycle in about 45 triangles, nose toward local +X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const p: number[] = [];
  const f = (x: number, y: number, z: number) => [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c];
  const bar = (x0: number, y0: number, x1: number, y1: number, t = 0.035) => p.push(...f(x0, y0 - t, 0), ...f(x1, y1 - t, 0), ...f(x1, y1 + t, 0), ...f(x0, y0 - t, 0), ...f(x1, y1 + t, 0), ...f(x0, y0 + t, 0));
  for (const w of [-0.52, 0.52]) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, e = ((i + 1) / 8) * Math.PI * 2;
    bar(w + Math.cos(a) * 0.31, 0.34 + Math.sin(a) * 0.31, w + Math.cos(e) * 0.31, 0.34 + Math.sin(e) * 0.31, 0.028);
  }
  bar(-0.52, 0.34, -0.18, 0.86); bar(-0.18, 0.8, 0.4, 0.86); bar(-0.05, 0.34, 0.4, 0.82); bar(0.52, 0.34, 0.38, 1.0); bar(-0.05, 0.34, -0.2, 0.9);
  p.push(...f(0.38, 0.98, -0.25), ...f(0.38, 0.98, 0.25), ...f(0.42, 1.03, 0.25), ...f(0.38, 0.98, -0.25), ...f(0.42, 1.03, 0.25), ...f(0.42, 1.03, -0.25));
  p.push(...f(-0.36, 0.93, -0.08), ...f(-0.36, 0.93, 0.08), ...f(-0.1, 0.93, 0), ...f(-0.36, 0.93, -0.08), ...f(-0.1, 0.93, 0), ...f(-0.1, 0.9, 0));
  mesh(b, p, color);
}

/** A black plastic roof tank at a third of the cost of the kit's. */
export function tank(b: Builder, at: Vec3, r = 0.55, stand = 0.45): void {
  b.box(r * 1.9, stand, r * 1.9, P.rajBrick, { at, ...Q });
  b.lathe([[r, 0], [r, r * 1.5], [r * 0.45, r * 1.95], [0, r * 2]], P.sintexBlack, { at: [at[0], at[1] + stand, at[2]], segs: 9, ...Q });
}

/** The outdoor half of a split air conditioner on a wall. */
export function acUnit(b: Builder, at: Vec3, facing: Facing = '+z'): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(0.85, 0.6, 0.32, P.cladWhite, { at: [0, 0, 0.2], ...Q });
    flats(b, [[-0.12, 0.08, 0.44, 0.44]], P.concreteDark, [0, 0, 0.36], '+z', 0.012);
  });
}
