import * as THREE from 'three';
import { P, facingAngle, mix, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the market. Most of what makes a market is small and there is a lot of it, so goods,
 * awnings, people and openings are drawn with as few triangles as will read from a few metres away,
 * and many of them are merged into one piece. The triangle helpers follow the bazaar of the India
 * region.
 */

export const Q = { jitter: false as const };
/** The dark at the back of an open shop: not a window colour, which would light up as one sheet. */
export const SHADE = 0x4a3d31;
/** The light of a fluorescent tube. */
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
  return b.loose(() => {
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
    if (o.posts !== undefined) for (const x of [x0 + 0.06, x1 - 0.06]) b.cyl(0.045, y1 - o.posts + 0.05, P.palmLog, { at: [x, o.posts, z1 - 0.04], segs: 4, ...Q });
  });
}

/** A drum or cone without lids from y0 to y1: two triangles a side. */
export function turn(b: Builder, x: number, z: number, y0: number, y1: number, r0: number, r1: number, color: number, segs = 6): void {
  b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, segs, 1, true), color, { at: [x, (y0 + y1) / 2, z], ...Q });
}

/** A water tank of plastic on two blocks: about 60 triangles. */
export function tank(b: Builder, x: number, y: number, z: number, color: number): void {
  boxes(b, [[x - 0.55, x - 0.2, y, y + 0.4, z - 0.45, z + 0.45], [x + 0.2, x + 0.55, y, y + 0.4, z - 0.45, z + 0.45]], P.mudBrickEgypt);
  turn(b, x, z, y + 0.4, y + 1.35, 0.55, 0.55, color, 8);
  b.cone(0.55, 0.24, tint(color, 0.03), { at: [x, y + 1.35, z], segs: 8, ...Q });
}

/** A heap of grain, salt or spice. */
export function heap(b: Builder, at: Vec3, r: number, color: number, k = 0.6): void {
  return b.loose(() => {
    const p: number[] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, c = ((i + 1) / 7) * Math.PI * 2;
      p.push(r * Math.cos(c), 0, r * Math.sin(c), r * Math.cos(a), 0, r * Math.sin(a), 0, r * k, 0);
    }
    mesh(b, p, color, at);
  });
}
/** A full sack, standing or lying. */
export function sack(b: Builder, at: Vec3, color: number, rotY = 0, lying = false): void {
  return b.loose(() => {
    b.blob(0.36, color, { at: [at[0], at[1] + (lying ? 0.22 : 0.4), at[2]], stretch: lying ? [1.5, 0.66, 0.85] : [0.85, 1.2, 0.75], detail: 0, rotY, ...Q });
  });
}
/** A round basket heaped with something. */
export function basket(b: Builder, at: Vec3, r: number, fill: number): void {
  return b.loose(() => {
    b.cyl(r * 0.75, r * 0.6, P.reedMat, { at, rTop: r, segs: 7, ...Q });
    b.cone(r * 0.94, r * 0.55, fill, { at: [at[0], at[1] + r * 0.56, at[2]], segs: 7, ...Q });
  });
}
/** A round-bellied pot. */
export function pot(b: Builder, at: Vec3, r: number, color: number): void {
  return b.loose(() => {
    b.lathe([[r * 0.5, 0], [r, r * 0.8], [r * 0.5, r * 1.5], [r * 0.62, r * 1.72]], color, { at, segs: 6, ...Q });
  });
}
/** A pyramid of pots, n along the foot. */
export function potStack(b: Builder, at: Vec3, n: number, r: number, color: number): void {
  return b.loose(() => {
    for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) pot(b, [at[0] + (i - (n - 1 - j) / 2) * r * 2.05, at[1] + j * r * 1.45, at[2]], r, tint(color, ((i * 3 + j) % 3) * 0.03 - 0.03));
  });
}

/** A person as a plain peg of cloth with a head. `bare`: a white kilt and a bare chest. `head` is a turban, a veil or black hair. */
export function person(b: Builder, at: Vec3, cloth: number, o: { sit?: boolean; bare?: boolean; head?: number; lean?: number } = {}): void {
  return b.loose(() => {
    const skin = 0x8d5b3d;
    const h = o.sit ? 0.62 : 1.32;
    // drums and cones without lids, a head and a cap of hair or cloth: 30 to 40 triangles
    const part = (y: number, r0: number, r1: number, l: number, c: number, n = 5) => b.add(new THREE.CylinderGeometry(r1, r0, l, n, 1, true), c, { at: [at[0], at[1] + y + l / 2, at[2]], ...Q });
    if (o.bare) {
      const k = o.sit ? 0.24 : 0.78;
      part(0, o.sit ? 0.32 : 0.2, 0.17, k, cloth);
      part(k, 0.13, 0.19, h - k, skin);
    } else part(0, o.sit ? 0.32 : 0.24, 0.15, h, cloth);
    part(h - 0.03, 0.09, 0.14, 0.24, skin);
    part(h + 0.16, 0.155, 0.115, 0.13, o.head ?? 0x2b2320);
    const lid = new THREE.CircleGeometry(0.115, 5, Math.PI / 10);
    lid.rotateX(-Math.PI / 2);
    b.add(lid, o.head ?? 0x2b2320, { at: [at[0], at[1] + h + 0.29, at[2]], ...Q });
  });
}

/** The two leaves of a plank door. */
export function leaves(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing = '+z', off = 0.03): void {
  flats(b, [[0, 0, w, h]], color, at, facing, off);
  flats(b, [[0, 0, 0.05, h], [0, h * 0.2, w * 0.92, 0.07], [0, h * 0.75, w * 0.92, 0.07]], tint(color, -0.08), at, facing, off + 0.015);
}

/** An oil lamp: a flame on a dish, lighting the floor or ground at height y. */
export function flame(b: Builder, at: Vec3, r = 2.2, y = 0): void {
  return b.loose(() => {
    b.box(0.11, 0.17, 0.11, P.windowLit, { at, ...Q });
    b.light([at[0], y, at[2] + 0.3], r, 0xff9a48);
  });
}

/** Abstract strokes on a signboard: they stand for writing and say nothing. */
export function strokes(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, key: string, o: { glow?: boolean; off?: number } = {}): void {
  // plain dashes of uneven length in one line, or in rows on a tall board
  const rows = Math.max(1, Math.round(h / 0.3)), rects: Rect[] = [], t = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -w / 2;
    for (let i = 0; x < w / 2 - 0.1; i++) {
      const l = Math.min(w / 2 - x, w * (0.09 + 0.16 * trait(b, key + r + '_' + i)));
      rects.push([x + l / 2, h - (r + 0.7) * t, l, t * 0.42]);
      x += l + Math.max(0.06, w * 0.035);
    }
  }
  flats(b, rects, color, at, facing, o.off ?? 0.05, { glow: o.glow });
}

/** The outdoor half of a split air conditioner on a wall. */
export function acUnit(b: Builder, at: Vec3, facing: Facing = '+z'): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(0.85, 0.6, 0.32, P.cladWhite, { at: [0, 0, 0.2], ...Q });
    flats(b, [[-0.12, 0.08, 0.44, 0.44]], P.concreteDark, [0, 0, 0.36], '+z', 0.012);
  });
}

// ---------------------------------------------------------------- Egypt

/** A tall jar with a pointed foot and a neck, as made here from the pharaohs to the Romans, leaning if `lean`. */
export function amphora(b: Builder, at: Vec3, h: number, color: number, lean = 0): void {
  return b.loose(() => {
    b.lathe([[h * 0.05, 0], [h * 0.2, h * 0.5], [h * 0.07, h * 0.82], [h * 0.1, h]], color, { at, segs: 5, rot: [lean, 0, 0], ...Q });
  });
}

/** A row of tall jars along X, standing or leaning back on a wall behind them. */
export function jarRow(b: Builder, x0: number, x1: number, n: number, y: number, z: number, h: number, color: number): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) amphora(b, [x0 + ((x1 - x0) * i) / Math.max(1, n - 1), y, z], h, tint(color, ((i * 5) % 3) * 0.03 - 0.03));
  });
}

/** Bales or chests stacked without gaps: each is [x, y, z of the foot's middle, w, h, d]. */
export function bales(b: Builder, list: [number, number, number, number, number, number][], color: number, rope: number = P.palmLog): void {
  return b.loose(() => {
    boxes(b, list.map(([x, y, z, w, h, d]): Box6 => [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2]), color);
    boxes(b, list.flatMap(([x, y, z, w, h, d]): Box6[] => [-0.25, 0.25].map((k): Box6 => [x + k * w - 0.03, x + k * w + 0.03, y, y + h + 0.015, z - d / 2 - 0.015, z + d / 2 + 0.015])), rope);
  });
}

/** Lengths of cloth hanging from a rod along X at height y, each `drop` long. */
export function hangings(b: Builder, x0: number, x1: number, y: number, z: number, cols: readonly number[], drop = 1.2, rod: number | null = P.palmLog): void {
  return b.loose(() => {
    const k = (x1 - x0) / cols.length;
    cols.forEach((c, i) => boxes(b, [[x0 + i * k + k * 0.06, x0 + (i + 1) * k - k * 0.06, y - drop * (0.75 + ((i * 7) % 4) * 0.08), y, z - 0.025, z + 0.025]], c));
    if (rod !== null) b.beam([x0 - 0.1, y, z], [x1 + 0.1, y, z], 0.06, 0.06, rod, Q);
  });
}

/** Posts of palm or acacia, four-sided, as one piece: [x, y foot, z, height]. */
export function poles(b: Builder, list: [number, number, number, number][], color: number = P.palmLog, r = 0.06): void {
  boxes(b, list.map(([x, y, z, h]): Box6 => [x - r, x + r, y, y + h, z - r, z + r]), color);
}

/** A mat of palm leaf on a slope: high at z0 (y0), low at z1 (y1), its weave shown as darker strips, on four posts from height `foot`. */
export function matRoof(b: Builder, x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, color: number, foot?: number): void {
  return b.loose(() => {
    awning(b, x0, x1, z0, y0, z1, y1, color, { stripe: tint(color, -0.07), valance: 0.1, sag: 0.12 });
    if (foot === undefined) return;
    poles(b, [[x0 + 0.1, foot, z0 + 0.05, y0 - foot], [x1 - 0.1, foot, z0 + 0.05, y0 - foot], [x0 + 0.1, foot, z1 - 0.08, y1 - foot], [x1 - 0.1, foot, z1 - 0.08, y1 - foot]]);
    for (const [z, y] of [[z0 + 0.05, y0], [z1 - 0.08, y1]]) b.beam([x0 - 0.15, y - 0.06, z], [x1 + 0.15, y - 0.06, z], 0.08, 0.08, P.palmLog, Q);
  });
}

/** A flat mud roof inside its parapet over x0..x1, z0..z1; y is the top of the walls. */
export function roofFloor(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, p: number, wall: number, floor: number, t = 0.35): void {
  floors(b, [[x0 + t, x1 - t, z0 + t, z1 - t]], y + 0.02, floor);
  boxes(b, [[x0, x1, y, y + p, z1 - t, z1], [x0, x1, y, y + p, z0, z0 + t], [x0, x0 + t, y, y + p, z0 + t, z1 - t], [x1 - t, x1, y, y + p, z0 + t, z1 - t]], wall);
}

/** The ends of the palm logs of a roof along a wall face: [middle, height] in the face's own frame. */
export function logs(b: Builder, u0: number, u1: number, y: number, at: Vec3, facing: Facing, step = 1.1): void {
  const n = Math.max(2, Math.round((u1 - u0) / step));
  b.group({ at, rotY: facingAngle(facing) }, () => boxes(b, Array.from({ length: n }, (_, i): Box6 => {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    return [u - 0.08, u + 0.08, y, y + 0.16, -0.05, 0.22];
  }), P.palmLog));
}

/** Mud walls that lean by `lean` over their height, uneven patches of old plaster on them. */
export function patches(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, key: string, n = 5): void {
  const rnd = mulberry32(Math.floor(trait(b, key) * 1e6) + 3);
  const p: number[] = [];
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (w - 2.2), y = 0.5 + rnd() * Math.max(0.2, h - 1.6), a = 0.4 + rnd() * 0.7, c = 0.25 + rnd() * 0.45;
    const r = Array.from({ length: 6 }, (_, i): Pt => [x + Math.cos((i / 6) * 6.283) * a * (0.75 + rnd() * 0.4), y + Math.sin((i / 6) * 6.283) * c * (0.75 + rnd() * 0.4)]);
    for (let i = 1; i < 5; i++) p.push(r[0][0], r[0][1], 0.02, r[i][0], r[i][1], 0.02, r[i + 1][0], r[i + 1][1], 0.02);
  }
  mesh(b, p, color, at, facing);
}

/** Palm logs, sticks and stones fallen in a heap. */
export function rubble(b: Builder, x: number, z: number, r: number, h: number, color: number): void {
  // low overlapping mounds, and broken pieces lying about them
  ([[0, 0, 0.62, 0.8], [0.5, 0.25, 0.5, 0.5], [-0.45, 0.3, 0.52, 0.55], [0.1, -0.5, 0.5, 0.45]] as const).forEach(([u, v, k, q], i) =>
    b.cone(r * k, h * q, tint(color, i * 0.012 - 0.03), { at: [x + u * r, 0.02, z + v * r], segs: 6 + (i % 2), rotY: i * 1.1, ...Q }));
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = r * (0.35 + ((i * 5) % 7) * 0.11), k = 0.22 + (i % 3) * 0.08;
    b.box(k * 1.7, k, k, tint(color, (i % 4) * 0.025 - 0.03), { at: [x + Math.cos(a) * d, Math.max(0.02, h * 0.7 * (1 - d / r)), z + Math.sin(a) * d], rot: [0.3 * (i % 3), a, 0.25 * ((i % 4) - 1)], ...Q });
  }
}

export const straw = (t = 0.4) => mix(P.nileMud, P.desertSand, t);
