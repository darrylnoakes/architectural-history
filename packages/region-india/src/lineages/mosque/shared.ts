import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers of the mosque lineage: battered walls, flat wall ornament drawn cheaply as single faces,
 * small kiosks and towers that cost a third of the kit's, graves, pools and enclosure walls.
 * In every mosque here the prayer wall (qibla) is at -Z and the entrance at +Z.
 */

type Pt = [number, number];
export const STILL = { jitter: false as const };

/** A block whose sides lean in by `inset` metres towards the top: Tughluq masonry. */
export function battered(b: Builder, w: number, h: number, d: number, inset: number, color: number, at: Vec3): void {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < h / 2) continue;
    p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * inset);
    p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * inset);
  }
  g.computeVertexNormals();
  b.add(g, color, { at });
}

/** Outline of an arch-headed panel, w wide and h high to its tip, standing on (x, y). */
export function archOutline(x: number, y: number, w: number, h: number): Pt[] {
  const s = h - w * 0.52;
  return [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + s], [x + w * 0.38, y + s + w * 0.26], [x, y + h], [x - w * 0.38, y + s + w * 0.26], [x - w / 2, y + s]];
}
export const rectOutline = (x: number, y: number, w: number, h: number): Pt[] => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
const diamond = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w / 2, y + h / 2], [x, y + h], [x - w / 2, y + h / 2]];

/**
 * Flat ornament on a wall: convex outlines drawn as single faces `z` in front of the surface through
 * `at` that faces `facing`, all of one colour in one piece. Two triangles for a rectangle.
 */
export function flat(b: Builder, outlines: Pt[][], color: number, o: { at?: Vec3; facing?: Facing; z?: number; glow?: boolean } = {}): void {
  const pos: number[] = [];
  const z = o.z ?? 0.03;
  for (const pts of outlines)
    for (let i = 1; i + 1 < pts.length; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) pos.push(p[0], p[1], z);
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at: o.at, rotY: facingAngle(o.facing), glow: o.glow, ...STILL });
}

/** Abstract strokes along a band len × h centred on (x, y): an inscription, never letters. */
export function strokes(x: number, y: number, len: number, h: number): Pt[][] {
  const out: Pt[][] = [];
  const n = Math.max(2, Math.round(len / (h * 0.75)));
  for (let i = 0; i < n; i++) {
    const cx = x - len / 2 + (len * (i + 0.5)) / n;
    // uprights of three heights with a lozenge between them: never a letter of any script
    out.push(rectOutline(cx, y + h * 0.16, h * 0.13, h * [0.68, 0.4, 0.55][i % 3]));
    const d = h * 0.11, dx = cx + (len / n) * 0.5, dy = y + h * (i % 2 ? 0.3 : 0.62);
    if (i < n - 1) out.push([[dx, dy - d], [dx + d, dy], [dx, dy + d], [dx - d, dy]]);
  }
  return out;
}

/** A turned shape with open ends: a shaft, a ring, a drum. `flatTo` turns its facets to face the axes. */
export function turned(b: Builder, profile: Pt[], segs: number, color: number, at: Vec3, still = false): void {
  b.lathe(profile, color, { at, segs, rotY: Math.PI / segs, ...(still ? STILL : {}) });
}

/** A small domed kiosk, r to the outside of its posts, 150 to 230 triangles; h without the finial. */
export function kiosk(b: Builder, r: number, h: number, at: Vec3, o: { sides?: number; stone: number; dome: number; bulb?: boolean; still?: boolean; finial?: number }): void {
  const n = o.sides ?? 6, still = o.still ?? false, q = still ? STILL : {};
  const y0 = h * 0.07, post = h * 0.52, y = y0 + post, y1 = y + h * 0.1, H = h - y1, s = o.bulb ? 1.06 : 1;
  b.group({ at }, () => {
    turned(b, [[r * 1.12, 0], [r * 1.05, y0]], n, o.stone, [0, 0, 0], still);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      b.lathe([[r * 0.13, 0], [r * 0.11, post]], o.stone, { at: [Math.sin(a) * r * 0.88, y0, Math.cos(a) * r * 0.88], segs: 4, ...q });
    }
    turned(b, [[r * 0.8, y], [r * 1.0, y], [r * 1.0, y + h * 0.05], [r * 1.5, y + h * 0.05], [r * 1.02, h * 0.1 + y + h * 0.01]], n, o.stone, [0, 0, 0], still);
    b.lathe([[r * 0.92, 0], [r * 0.95 * s, H * 0.32], [r * 0.7 * s, H * 0.7], [0, H]], o.dome, { at: [0, y1, 0], segs: 8, ...q });
    b.cone(r * 0.12, h * 0.17, o.finial ?? o.stone, { at: [0, h * 0.985, 0], segs: 4, ...q });
  });
}

/** The section of a swelling dome as `b.indoDome` draws it ('bulb'), foot to crown, for a radius of 1. */
function bulbSection(rise: number, swell: number, rows: number): Pt[] {
  const pr: Pt[] = [], R = 1 + swell, yb = rise * (0.2 + 0.32 * Math.min(0.4, swell));
  for (const t of [0, 0.5, 1]) pr.push([1 + swell * Math.sin((t * Math.PI) / 2), yb * (1 - Math.cos((t * Math.PI) / 2))]);
  for (let i = 1; i <= rows; i++) {
    const t = 1 - Math.pow(1 - i / rows, 1.15), s = 1 - t;
    pr.push([s * s * s * R + 3 * s * s * t * R + 3 * s * t * t * R * 0.36, s * s * s * yb + 3 * s * s * t * (yb + (rise - yb) * 0.66) + 3 * s * t * t * (yb + (rise - yb) * 0.8) + t * t * t * rise]);
  }
  return pr;
}

/** A swelling dome on a round drum with a tile band, a collar of petals and a gilt finial: 350 to 500 triangles. */
export function bigDome(b: Builder, r: number, at: Vec3, o: { drum: number; swell?: number; rise?: number; color: number; drumColor: number; band: number; lotus: number; finial: number; segs?: number; rows?: number; crescent?: boolean }): void {
  const n = o.segs ?? 20, rise = o.rise ?? 1.45, sec = bulbSection(rise, o.swell ?? 0.15, o.rows ?? 6).map(([x, y]): Pt => [x * r, y * r]);
  b.group({ at: [at[0], at[1] + o.drum, at[2]] }, () => {
    b.lathe([[r * 1.02, -o.drum], [r * 1.02, -0.6], [r * 1.07, -0.55], [r * 1.07, 0], [r * 0.98, 0.02]], o.drumColor, { segs: n });
    b.lathe([[r * 1.085, -0.48], [r * 1.085, -0.1]], o.band, { segs: n, ...STILL });
    b.lathe(sec, o.color, { segs: n });
    // petals lying on the crown, their tips pointing down
    const yAt = (x: number) => { for (let i = sec.length - 1; i > 0; i--) if (x <= sec[i - 1][0]) return sec[i][1] + ((sec[i - 1][1] - sec[i][1]) * (x - sec[i][0])) / Math.max(1e-6, sec[i - 1][0] - sec[i][0]); return 0; };
    const pos: number[] = [], m = 12, e = r * 0.035;
    const pt = (a: number, x: number) => [Math.sin(a) * x, yAt(x) + e, Math.cos(a) * x];
    for (let i = 0; i < m; i++) {
      const a = (i / m) * Math.PI * 2, d = Math.PI / m;
      pos.push(...pt(a - d, r * 0.3), ...pt(a, r * 0.56), ...pt(a + d, r * 0.3), ...pt(a - d, r * 0.3), ...pt(a + d, r * 0.3), 0, rise * r + e, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    b.add(g, o.lotus);
    const f = r * 0.46;
    b.lathe([[f * 0.34, -0.1], [f * 0.1, f * 0.22], [f * 0.24, f * 0.42], [f * 0.08, f * 0.62], [f * 0.13, f * 0.76], [0, f * 1.35]], o.finial, { at: [0, rise * r, 0], segs: 6 });
  });
}

/** The drooping roof of a Bengal hut over w (X) × d (Z), its ridge along X, drawn as one bent sheet with its two ends filled: 70 triangles. */
export function curvedRoof(b: Builder, w: number, d: number, h: number, droop: number, color: number, at: Vec3): void {
  const nx = 6, zs = [-1, -0.62, 0, 0.62, 1], pos: number[] = [];
  const p = (i: number, z: number) => { const u = (i / nx) * 2 - 1; return [(u * w) / 2, (1 - Math.pow(Math.abs(z), 1.7)) * h - droop * u * u, (z * d) / 2]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) pos.push(...p(i, zs[j]), ...p(i, zs[j + 1]), ...p(i + 1, zs[j + 1]), ...p(i, zs[j]), ...p(i + 1, zs[j + 1]), ...p(i + 1, zs[j]));
  for (const i of [0, nx]) { const x = i ? w / 2 : -w / 2; for (let j = 0; j < 4; j++) pos.push(...p(i, zs[j]), ...p(i, zs[j + 1]), x, -droop, 0); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at });
}

/** A solid tapering corner tower with rings and a small domed cap: Tughluq. About 100 triangles. */
export function turret(b: Builder, r: number, h: number, at: Vec3, color: number, cap: number, segs = 9): void {
  const R = (t: number) => r * (1 - 0.42 * t);
  const p: Pt[] = [];
  for (const t of [0.36, 0.72]) p.push([R(t - 0.02), h * (t - 0.02)], [R(t) + 0.09, h * (t - 0.02)], [R(t) + 0.09, h * t + 0.05], [R(t), h * t + 0.05]);
  b.lathe([[r, 0], ...p, [R(1), h]], color, { at, segs });
  b.lathe([[R(1) + 0.08, 0], [R(1) + 0.04, r * 0.35], [R(1) * 0.55, r * 0.8], [0, r * 1.05]], cap, { at: [at[0], at[1] + h, at[2]], segs });
}

/** An orchard mango: a short trunk and one dark round crown, 100 triangles. */
export function mango(b: Builder, h: number, at: Vec3): void {
  return b.lasting(() => {
    b.group({ at, rotY: b.rand() * 6 }, () => {
      b.lathe([[h * 0.055, 0], [h * 0.035, h * 0.45]], P.bark, { segs: 5 });
      b.blob(h * 0.36, tint(P.leafDark, 0.02), { at: [0, h * 0.64, 0], stretch: [1.12, 0.92, 1.12] });
    });
  });
}

/** A Muslim grave: a low oblong with a ridge, its long side north to south. `rotY` 0 lies along Z. */
export function grave(b: Builder, at: Vec3, o: { rotY?: number; color?: number; cloth?: number; s?: number } = {}): void {
  return b.lasting(() => {
    const s = o.s ?? 1, c = o.color ?? P.limewashOld;
    b.group({ at, rotY: o.rotY ?? 0 }, () => {
      b.box(1.0 * s, 0.16, 2.1 * s, c);
      b.box(0.62 * s, 0.34, 1.7 * s, o.cloth ?? tint(c, 0.03), { at: [0, 0.16, 0] });
      if (o.cloth) b.loose(() => b.box(0.3 * s, 0.1, 1.5 * s, tint(o.cloth!, 0.06), { at: [0, 0.5, 0] }));
    });
  });
}

/** A raised pool for washing before prayer: four kerbs and a sheet of water. Nothing is dug. */
export function pool(b: Builder, w: number, d: number, at: Vec3, color: number, h = 0.45): void {
  b.group({ at }, () => {
    b.sym((s) => b.box(w, h, 0.36, color, { at: [0, 0, s * (d / 2 - 0.18)] }));
    b.sym((s) => b.box(0.36, h, d - 0.72, color, { at: [s * (w / 2 - 0.18), 0, 0] }));
    b.box(w - 0.7, 0.03, d - 0.7, P.water, { at: [0, h - 0.17, 0], mat: 'glass', ...STILL });
  });
}

/** An oil lamp in a niche: a small flame and its pool of light on the ground at `ground`. */
export function oilLamp(b: Builder, at: Vec3, r = 3.2, groundY = 0): void {
  return b.loose(() => {
    b.box(0.1, 0.16, 0.1, P.windowLit, { at, ...STILL });
    b.light([at[0], groundY, at[2]], r, 0xffb066);
  });
}

/** A flight of steps with a walkable deck on each tread, climbing towards -Z to `h`; its foot is at z1. */
export function climb(b: Builder, w: number, h: number, z0: number, z1: number, n: number, color: number, x = 0): void {
  b.stairs(w, h, z1 - z0, n, color, { at: [x, 0, (z0 + z1) / 2] });
  const run = (z1 - z0) / n;
  for (let i = 0; i < n; i++) b.deck(w, run, (h * (i + 1)) / n, { at: [x, 0, z1 - (i + 0.5) * run] });
}
