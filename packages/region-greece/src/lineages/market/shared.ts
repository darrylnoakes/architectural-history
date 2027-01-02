import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the agora and market. All seven buildings are one-offs, so nothing here varies much with
 * the plot. The triangle helpers, goods, people and shop fronts follow the market of the Israel region;
 * the stones, the couches, the spolia and the shuttered shop are this lineage's own.
 */

export const Q = { jitter: false as const };
/** The dark at the back of an open shop: not a window colour, which would light up as one sheet. */
export const SHADE = 0x4a3d31;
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
    if (o.posts !== undefined) for (const x of [x0 + 0.06, x1 - 0.06]) b.cyl(0.045, y1 - o.posts + 0.05, P.cedarBeam, { at: [x, o.posts, z1 - 0.04], segs: 4, ...Q });
  });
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

/** A tall jar with a pointed foot and a neck, leaning if `lean`. */
export function amphora(b: Builder, at: Vec3, h: number, color: number, lean = 0): void {
  return b.loose(() => {
    b.lathe([[h * 0.05, 0], [h * 0.2, h * 0.5], [h * 0.07, h * 0.82], [h * 0.1, h]], color, { at, segs: 5, rot: [lean, 0, 0], ...Q });
  });
}

/** A row of tall jars along X, standing or leaning back on a wall behind them. */
export function jarRow(b: Builder, x0: number, x1: number, n: number, y: number, z: number, h: number, color: number): void {
  for (let i = 0; i < n; i++) amphora(b, [x0 + ((x1 - x0) * i) / Math.max(1, n - 1), y, z], h, tint(color, ((i * 5) % 3) * 0.03 - 0.03));
}

/** Lengths of cloth hanging from a rod along X at height y, each `drop` long. */
export function hangings(b: Builder, x0: number, x1: number, y: number, z: number, cols: readonly number[], drop = 1.2, rod: number | null = P.cedarBeam): void {
  return b.loose(() => {
    const k = (x1 - x0) / cols.length;
    cols.forEach((c, i) => boxes(b, [[x0 + i * k + k * 0.06, x0 + (i + 1) * k - k * 0.06, y - drop * (0.75 + ((i * 7) % 4) * 0.08), y, z - 0.025, z + 0.025]], c));
    if (rod !== null) b.beam([x0 - 0.1, y, z], [x1 + 0.1, y, z], 0.06, 0.06, rod, Q);
  });
}

/** Posts of palm or acacia, four-sided, as one piece: [x, y foot, z, height]. */
export function poles(b: Builder, list: [number, number, number, number][], color: number = P.cedarBeam, r = 0.06): void {
  boxes(b, list.map(([x, y, z, h]): Box6 => [x - r, x + r, y, y + h, z - r, z + r]), color);
}


/** A run of wall with shop openings really open and a dark room `deep` metres behind each. `at` is the foot of the face at x = 0. */
export function shopWall(b: Builder, x0: number, x1: number, h: number, color: number, holes: Hole[], at: Vec3, facing: Facing, o: { t?: number; deep?: number; inside?: number; floor?: number } = {}): void {
  const t = o.t ?? 0.4, deep = o.deep ?? 2, back: number[] = [], side: number[] = [], floor: number[] = [], c = o.inside ?? SHADE;
  pierced(b, x0, x1, h, t, color, holes, at, facing, { skin: true });
  const quad = (p: number[], a: number[], d: number[], e: number[], f: number[]) => p.push(...a, ...d, ...e, ...a, ...e, ...f);
  for (const q of holes) {
    const l = q.x - q.w / 2 - 0.12, r = q.x + q.w / 2 + 0.12, y = (q.sill ?? 0) + 0.04, u = (q.sill ?? 0) + q.h + 0.1, z0 = -t + 0.01, z1 = -deep;
    quad(back, [l, y, z1], [r, y, z1], [r, u, z1], [l, u, z1]);
    quad(side, [l, y, z0], [l, y, z1], [l, u, z1], [l, u, z0]);
    quad(side, [r, y, z1], [r, y, z0], [r, u, z0], [r, u, z1]);
    quad(back, [l, u, z1], [r, u, z1], [r, u, z0], [l, u, z0]);
    quad(floor, [l, y, 0], [r, y, 0], [r, y, z1], [l, y, z1]);
  }
  mesh(b, back, c, at, facing);
  mesh(b, side, tint(c, 0.05), at, facing);
  mesh(b, floor, o.floor ?? tint(c, 0.14), at, facing);
}

/** What a shop sells, laid on and round a counter whose top is at `y`; the customer stands at +Z and the shop is about 2.4 m wide. 40 to 120 triangles. */
export type Trade = 'figs' | 'soap' | 'cotton' | 'glass' | 'grain' | 'jars' | 'copper' | 'fruit' | 'bread' | 'leather';
export function goods(b: Builder, trade: Trade, at: Vec3, facing: Facing, y = 0.8, k = 0): void {
  return b.loose(() => {
    b.group({ at, rotY: facingAngle(facing) }, () => {
      if (trade === 'figs') { [0x6b4a3a, 0x8a5a3c, 0xb08a4a].forEach((c, i) => basket(b, [-0.75 + i * 0.62, y, 0], 0.27, c)); }
      else if (trade === 'soap') boxes(b, [0, 1, 2, 3].flatMap((i): Box6[] => [0, 1, 2].slice(0, i % 2 ? 3 : 2).map((j): Box6 => [-0.95 + i * 0.46, -0.6 + i * 0.46, y + j * 0.17, y + 0.14 + j * 0.17, -0.2, 0.2])), [0xc9c39a, 0xddd8bb][k % 2]);
      else if (trade === 'cotton') {
        const cs = [[P.linenSail, 0x4d6a86, P.linenSail, 0xa3533f], [0x7b8c5a, P.linenSail, 0xb98b3e, 0x4d6a86]][k % 2];
        hangings(b, -1.05, 1.05, 2.25, -0.35, cs, 1);
        boxes(b, [[-0.9, -0.1, y, y + 0.3, -0.2, 0.22]], cs[0]);
        boxes(b, [[0.05, 0.8, y, y + 0.2, -0.2, 0.22]], cs[1]);
      } else if (trade === 'glass') [0x7fb0a4, 0x8fb7c4, 0x6f9c86, 0x9cc0a8, 0x7fa9bd].forEach((c, i) => b.lathe([[0.09, 0], [0.13, 0.13], [0.04, 0.27], [0.055, 0.4]], c, { at: [-0.85 + i * 0.38, y, (i % 2) * 0.14 - 0.07], segs: 5, ...Q }));
      else if (trade === 'grain') { [P.wheatRipe, 0x9a7b52, 0xb9563a].forEach((c, i) => heap(b, [-0.72 + i * 0.66, y, 0], 0.3, c, 0.75)); }
      else if (trade === 'jars') [0, 1, 2, 3].forEach((i) => pot(b, [-0.8 + i * 0.52, y, 0], 0.2, tint(P.terracotta, (i % 3) * 0.04 - 0.06)));
      else if (trade === 'copper') [0, 1, 2].forEach((i) => b.cyl(0.2 + (i % 2) * 0.08, 0.22, 0xb8693c, { at: [-0.7 + i * 0.62, y, 0], rTop: 0.27 + (i % 2) * 0.06, segs: 7, ...Q }));
      else if (trade === 'fruit') {
        const cs = [[0xe08a2c, 0x7a9b45, 0xb23b32], [0xd9c04a, 0x5b7f3a, 0xe08a2c], [0xb23b32, 0x6d4a72, 0x8fae52]][k % 3];
        cs.forEach((c, i) => { boxes(b, [[-1.05 + i * 0.7, -0.4 + i * 0.7, y, y + 0.14, -0.3, 0.32]], P.stockadeTimber); heap(b, [-0.725 + i * 0.7, y + 0.1, 0], 0.3, c, 0.7); });
      } else if (trade === 'bread') boxes(b, [0, 1, 2, 3, 4, 5].map((i): Box6 => { const x = -0.9 + (i % 3) * 0.6; return [x, x + 0.42, y + (i > 2 ? 0.1 : 0), y + 0.09 + (i > 2 ? 0.1 : 0), -0.2, 0.22]; }), 0xe6cf9c);
      else hangings(b, -1, 1, 2.2, -0.2, [0x8a5a38, 0xa3533f, 0x6b4a34, 0xa87a48], 0.7);
    });
  });
}

/** Parked cars, two or three boxes each, one piece for each colour: [x, z, along X?]. About 25 triangles a car. */
export function cars(b: Builder, list: [number, number, boolean?][], y = 0.04): void {
  return b.loose(() => {
    const paint = [P.cladWhite, 0xb9bdc0, 0x5b6066, 0x9b2f2b, 0x3c5a80, 0xd9d4c4];
    const body: number[][] = paint.map(() => []), dark: number[] = [];
    list.forEach(([x, z, along], i) => {
      const c = body[(i * 7 + (i >> 2)) % paint.length];
      // four sides and, if wanted, a lid; nothing is ever seen from below
      const shell = (to: number[], l0: number, l1: number, w: number, y0: number, y1: number, lid: boolean) => {
        const q: [number, number][] = along ? [[x + l0, z + w], [x + l1, z + w], [x + l1, z - w], [x + l0, z - w]] : [[x - w, z + l1], [x + w, z + l1], [x + w, z + l0], [x - w, z + l0]];
        q.forEach(([ax, az], k) => { const [bx0, bz0] = q[(k + 1) % 4]; to.push(ax, y + y0, az, bx0, y + y0, bz0, bx0, y + y1, bz0, ax, y + y0, az, bx0, y + y1, bz0, ax, y + y1, az); });
        if (lid) for (const k of [0, 1, 2, 0, 2, 3]) to.push(q[k][0], y + y1, q[k][1]);
      };
      shell(c, -2.1, 2.1, 0.86, 0.22, 0.88, true);
      shell(dark, -1.4, 0.7, 0.74, 0.88, 1.3, false);
      shell(c, -1.3, 0.55, 0.76, 1.3, 1.4, true);
    });
    body.forEach((l, i) => mesh(b, l, paint[i]));
    mesh(b, dark, 0x2a3038);
  });
}

// ---------------------------------------------------------------- this lineage's own

/**
 * Stones laid on a wall's face, two triangles each, from x0 to x1 and y0 to y1 in the wall's own frame.
 * `rough` 0 is squared coursing, 1 rubble. `holes` are left free: [x middle, y bottom, w, h]. `marbles` is the
 * share of old marble blocks among them.
 */
export function stones(b: Builder, x0: number, x1: number, y0: number, y1: number, color: number, at: Vec3, facing: Facing = '+z', o: { stone?: number; course?: number; rough?: number; holes?: Rect[]; seed?: number; marbles?: number; off?: number } = {}): void {
  const { stone = 0.75, course = 0.4, rough = 1, holes = [], marbles = 0, off = 0.03 } = o;
  const r = mulberry32((o.seed ?? 1) * 977 + 5), sets: number[][] = [[], [], [], []];
  const n = Math.max(1, Math.round((y1 - y0) / course)), c = (y1 - y0) / n, g = 0.02 + rough * 0.015;
  for (let j = 0; j < n; j++) {
    const y = y0 + j * c;
    for (let x = x0; x < x1 - 0.05; ) {
      let e = Math.min(x1, x + stone * (0.65 + r() * 0.75));
      if (x1 - e < stone * 0.35) e = x1;
      const k = () => r() * 0.06 * rough, m = r();
      const [a, d] = [x + g, e - g];
      if (!holes.some(([hx, hy, hw, hh]) => d > hx - hw / 2 && a < hx + hw / 2 && y + c > hy && y < hy + hh)) {
        const q = [a + k(), y + g + k(), d - k(), y + g + k(), d - k(), y + c - g - k(), a + k(), y + c - g - k()];
        sets[m < marbles ? 3 : Math.floor(r() * 3)].push(q[0], q[1], off, q[2], q[3], off, q[4], q[5], off, q[0], q[1], off, q[4], q[5], off, q[6], q[7], off);
      }
      x = e;
    }
  }
  [color, tint(color, 0.035), tint(color, -0.035), P.marble].forEach((k, i) => mesh(b, sets[i], k, at, facing));
}

/** A dining couch along X, with its cushion at the left (or right, `flip`): 1.85 x 0.85 m. 20 triangles. */
export function couch(b: Builder, x: number, y: number, z: number, along: 'x' | 'z', cloth: number): void {
  return b.loose(() => {
    const [w, d] = along === 'x' ? [1.85, 0.85] : [0.85, 1.85];
    boxes(b, [[x - w / 2, x + w / 2, y, y + 0.42, z - d / 2, z + d / 2]], P.oak);
    boxes(b, [[x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.42, y + 0.52, z - d / 2 + 0.05, z + d / 2 - 0.05]], cloth);
  });
}

/** Drums of old columns, standing or lying: [x, y, z, radius, height, lying]. */
export function drums(b: Builder, list: [number, number, number, number, number, boolean?][], color: number = P.porosStone): void {
  return b.lasting(() => {
    list.forEach(([x, y, z, r, h, lying], i) => {
      if (lying) b.log(r, h, tint(color, (i % 3) * 0.02 - 0.02), { at: [x, y, z], axis: i % 2 ? 'x' : 'z', segs: 10, ...Q });
      else b.cyl(r, h, tint(color, (i % 3) * 0.02 - 0.02), { at: [x, y, z], segs: 10, ...Q });
    });
  });
}

/** A round tree cut small to stand in a square, or a thin olive: a trunk and a crown, about 50 triangles. */
export function smallTree(b: Builder, x: number, z: number, h: number, leaf: number): void {
  return b.lasting(() => {
    b.cyl(0.11, h * 0.5, P.bark, { at: [x, 0, z], rTop: 0.07, segs: 5, ...Q });
    b.blob(h * 0.28, leaf, { at: [x, h * 0.68, z], stretch: [1.15, 0.95, 1.05], detail: 0, ...Q });
    b.blob(h * 0.2, tint(leaf, 0.04), { at: [x + h * 0.14, h * 0.82, z - h * 0.06], detail: 0, ...Q });
  });
}

/** People about the place: [x, z, cloth, hair or headcloth, y]. */
export function crowd(b: Builder, list: [number, number, number, number?, number?][]): void {
  for (const [x, z, cloth, head, y] of list) person(b, [x, y ?? 0.04, z], cloth, { head });
}
