import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the Road Post and Station lineage. Repeated small parts (posts, sleepers, panes, bars)
 * are merged into single meshes. The road or the town is always at +Z; the rails, where there are
 * any, run along X on the -Z side.
 */

export type Bx = [x: number, y: number, z: number, w: number, h: number, d: number];
export type Rect = [u: number, y: number, w: number, h: number];
type V = readonly [number, number, number];

/** Height of the top of the rails above the ground, on both railway stations. */
export const RAIL_TOP = 0.43;
export const METRE = 1.0;
export const BROAD = 1.676;

export function soup(b: Builder, pos: number[], color: number, o?: { glow?: boolean; mat?: 'matte' | 'glass' }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, glow: o?.glow, mat: o?.mat });
}

export function quad(out: number[], a: V, b: V, c: V, d: V): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Many boxes of one colour in one piece; undersides only if asked for. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { under?: boolean; glow?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    if (o?.under) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, { glow: o?.glow });
}

/** Thin three-sided bars from point to point, all in one piece: lattice, trusses, wires, handrails. */
export function bars(b: Builder, list: readonly (readonly [V, V])[], r: number, color: number): void {
  const out: number[] = [];
  const up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  for (const [p, q] of list) {
    const a = new THREE.Vector3(...p), c = new THREE.Vector3(...q);
    const d = c.clone().sub(a).normalize();
    const e = d.clone().cross(Math.abs(d.y) > 0.9 ? side : up).normalize();
    const f = d.clone().cross(e);
    const at = (o: THREE.Vector3, k: number): V => {
      const t = (k / 3) * Math.PI * 2;
      return [o.x + (e.x * Math.cos(t) + f.x * Math.sin(t)) * r, o.y + (e.y * Math.cos(t) + f.y * Math.sin(t)) * r, o.z + (e.z * Math.cos(t) + f.z * Math.sin(t)) * r];
    };
    for (let k = 0; k < 3; k++) quad(out, at(a, k), at(a, k + 1), at(c, k + 1), at(c, k));
  }
  soup(b, out, color);
}

const onWall = (at: Vec3, facing: Facing) => {
  const a = facingAngle(facing), c = Math.cos(a), s = Math.sin(a);
  return (u: number, y: number, k: number): V => [at[0] + u * c + k * s, at[1] + y, at[2] - u * s + k * c];
};

/** Flat rectangles [u, y, w, h] on a wall plane, in one mesh. u runs to the right as you face the wall. */
export function wallRects(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, p(u - w / 2, y, push), p(u + w / 2, y, push), p(u + w / 2, y + h, push), p(u - w / 2, y + h, push));
  soup(b, out, color, o);
}

/** Round- or segment-headed panes or door leaves on a wall, merged (h is to the crown). */
export function wallArches(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean; flat?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [];
  for (const [u, y, w, h] of rects) {
    const rise = o?.flat ? w * 0.18 : w / 2, n = 6;
    const pts: V[] = [p(u - w / 2, y, push), p(u + w / 2, y, push)];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI;
      pts.push(p(u + (Math.cos(t) * w) / 2, y + h - rise + Math.sin(t) * rise, push));
    }
    for (let i = 1; i + 1 < pts.length; i++) out.push(...pts[0]!, ...pts[i]!, ...pts[i + 1]!);
  }
  soup(b, out, color, o);
}

/** Arched windows with a pale surround, a painted sash and dark panes. */
export function sashes(b: Builder, rects: readonly Rect[], at: Vec3, facing: Facing, o: { surround?: number; frame: number; round?: boolean; pane?: number }): void {
  const flat = !o.round;
  if (o.surround !== undefined) wallArches(b, rects.map(([u, y, w, h]) => [u, y - 0.12, w + 0.4, h + 0.32]), o.surround, at, facing, 0.03, { flat });
  wallArches(b, rects, o.frame, at, facing, 0.05, { flat });
  wallArches(b, rects.flatMap(([u, y, w, h]): Rect[] => [[u, y + 0.09, w - 0.2, h - 0.18]]), o.pane ?? P.windowDark, at, facing, 0.07, { flat });
  wallRects(b, rects.flatMap(([u, y, w, h]): Rect[] => [[u, y + 0.09, 0.06, h - 0.2], [u, y + h * 0.55, w - 0.18, 0.07]]), o.frame, at, facing, 0.085);
}

/** A flat disc on a wall (a clock dial, a round window), d across; `at` is its lowest point. */
export function disc(b: Builder, d: number, color: number, at: Vec3, facing: Facing, push = 0.05, o?: { glow?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [], n = 14;
  const q = (i: number) => p((Math.cos((i / n) * Math.PI * 2) * d) / 2, d / 2 + (Math.sin((i / n) * Math.PI * 2) * d) / 2, push);
  for (let i = 0; i < n; i++) out.push(...p(0, d / 2, push), ...q(i), ...q(i + 1));
  soup(b, out, color, o);
}

/** A run of n round arches in a wall len long, in brick with a flat stone band round each on the front. */
export function roundArcade(b: Builder, len: number, h: number, n: number, wall: number, band: number, o: { at: Vec3; facing: Facing; open: number; openH: number; t: number }): void {
  b.archWall(len, h, o.t, wall, { at: o.at, facing: o.facing, openings: n, openW: o.open, openH: o.openH });
  const p = onWall(o.at, o.facing), out: number[] = [], k = o.t / 2 + 0.03, r = o.open / 2, R = r + 0.24, y0 = o.openH - r;
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + ((i + 0.5) * len) / n;
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI, c = ((j + 1) / 8) * Math.PI;
      quad(out, p(u + Math.cos(a) * r, y0 + Math.sin(a) * r, k), p(u + Math.cos(a) * R, y0 + Math.sin(a) * R, k), p(u + Math.cos(c) * R, y0 + Math.sin(c) * R, k), p(u + Math.cos(c) * r, y0 + Math.sin(c) * r, k));
    }
    for (const s of [-1, 1]) quad(out, p(u + s * (r + 0.13) - 0.13, y0 - 0.25, k), p(u + s * (r + 0.13) + 0.13, y0 - 0.25, k), p(u + s * (r + 0.13) + 0.13, y0, k), p(u + s * (r + 0.13) - 0.13, y0, k));
  }
  soup(b, out, band);
}

/** A notice board with a few plain bars where words would be. `at` is its bottom centre on the wall. */
export function board(b: Builder, w: number, h: number, color: number, ink: number, at: Vec3, facing: Facing, rows = 2): void {
  b.panel(w, h, color, { at, facing, depth: 0.05 });
  const r: Rect[] = [];
  for (let i = 0; i < rows; i++) r.push([0, h * (0.18 + (0.7 * i) / rows), w * (0.82 - 0.22 * (i % 2)), (h * 0.36) / rows]);
  wallRects(b, r, ink, at, facing, 0.065);
}

/** Strokes of the few capitals needed for a real Latin name-board, in a cell 0.6 wide and 1 high. */
const FONT: Record<string, [number, number, number, number][]> = {
  J: [[0.5, 1, 0.5, 0.08], [0.5, 0.08, 0.08, 0.08], [0.08, 0, 0.08, 0.35]],
  U: [[0.08, 1, 0.08, 0.08], [0, 0.08, 0.6, 0.08], [0.52, 0.08, 0.52, 1]],
  N: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.52, 0.05], [0.52, 0, 0.52, 1]],
  C: [[0.58, 0.92, 0.08, 0.92], [0.08, 1, 0.08, 0], [0.08, 0.08, 0.58, 0.08]],
  T: [[0, 0.92, 0.6, 0.92], [0.3, 0.92, 0.3, 0]],
  I: [[0.3, 0, 0.3, 1]],
  O: [[0.08, 0, 0.08, 1], [0.52, 0, 0.52, 1], [0.08, 0.92, 0.52, 0.92], [0.08, 0.08, 0.52, 0.08]],
};
export function letters(b: Builder, text: string, h: number, color: number, at: Vec3, facing: Facing, push = 0.07): void {
  const p = onWall(at, facing), out: number[] = [];
  const adv = 0.84 * h, x0 = (-text.length * adv) / 2 + 0.12 * h, t = 0.075 * h;
  [...text].forEach((ch, i) => {
    for (const [ax, ay, bx, by] of FONT[ch] ?? []) {
      const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * t, ny = ((bx - ax) / l) * t;
      const q = (x: number, y: number, s: number) => p(x0 + i * adv + x * h + s * nx, y * h + s * ny, push);
      quad(out, q(ax, ay, -1), q(bx, by, -1), q(bx, by, 1), q(ax, ay, 1));
    }
  });
  soup(b, out, color);
}

/** The station's name-board on two posts, lettered on both sides. */
export function nameBoard(b: Builder, text: string, x: number, y: number, z: number, h = 0.5): void {
  const w = text.length * h * 0.84 + 0.7;
  boxes(b, [[x - w / 2, y, z, 0.14, 2.7, 0.14], [x + w / 2, y, z, 0.14, 2.7, 0.14]], P.rust);
  b.box(w, h + 0.5, 0.1, P.hoardingYellow, { at: [x, y + 1.6, z], jitter: false });
  for (const f of ['+z', '-z'] as const) letters(b, text, h, P.black, [x, y + 1.85, z], f, 0.07);
}

/** A row of figures standing about. */
export function people(b: Builder, list: readonly V[], colors: readonly number[] = [P.white, P.saffron, P.distemperBlue, P.sindoor, P.whitewashAged, P.distemperGreen]): void {
  list.forEach(([x, y, z], i) => b.figure({ at: [x, y, z], color: colors[i % colors.length] }));
}

/** A person's bundles, set down. */
export function bundles(b: Builder, list: readonly V[]): void {
  return b.loose(() => {
    const c = [P.whitewashAged, P.saffron, P.distemperPink, P.tarpBlue];
    list.forEach(([x, y, z], i) => b.blob(0.32, c[i % 4]!, { at: [x, y + 0.22, z], stretch: [1.2, 0.75, 1], detail: 0 }));
  });
}

/** A small country horse facing local +Z, about 130 triangles less than the kit's tonga horse. */
export function horse(b: Builder, at: Vec3, rotY: number, coat: number, o?: { saddle?: number }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      boxes(b, [
        [0, 0.82, 0, 0.42, 0.52, 1.3],
        [0.13, 0, 0.5, 0.11, 0.85, 0.13], [-0.13, 0, 0.5, 0.11, 0.85, 0.13],
        [0.13, 0, -0.5, 0.11, 0.85, 0.13], [-0.13, 0, -0.5, 0.11, 0.85, 0.13],
      ], coat, { under: true });
      b.beam([0, 1.15, 0.52], [0, 1.72, 0.9], 0.2, 0.32, coat, { jitter: false });
      b.beam([0, 1.72, 0.82], [0, 1.45, 1.26], 0.17, 0.21, coat, { jitter: false });
      b.beam([0, 1.4, 0.45], [0, 1.88, 0.78], 0.07, 0.13, tint(P.oakDark, -0.05), { jitter: false });
      b.beam([0, 1.25, -0.62], [0, 0.55, -0.8], 0.09, 0.09, P.oakDark, { jitter: false });
      if (o?.saddle) b.box(0.5, 0.08, 0.55, o.saddle, { at: [0, 1.33, 0], jitter: false });
    });
  });
}

/** An ekka: a light one-horse cart with a square platform under a small cloth roof, facing local +Z. */
export function ekka(b: Builder, at: Vec3, rotY: number, o?: { horse?: boolean; cloth?: number; coat?: number }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => {
        b.lathe([[0.52, -0.04], [0.62, -0.04], [0.62, 0.04], [0.52, 0.04], [0.52, -0.04]], P.oakDark, { at: [s * 0.62, 0.62, -0.7], rot: [0, 0, Math.PI / 2], segs: 12, jitter: false });
        for (const a of [0, 1, 2]) b.group({ at: [s * 0.62, 0.62, -0.7], rot: [(a * Math.PI) / 3, 0, 0] }, () => b.box(0.04, 1.08, 0.05, P.oakDark, { at: [0, -0.54, 0], jitter: false }));
        b.beam([s * 0.42, 0.85, -0.2], [s * 0.36, 1.0, 1.9], 0.05, 0.06, P.oak, { jitter: false });
      });
      boxes(b, [[0, 0.86, -0.7, 1.15, 0.1, 1.05], [0, 0.96, -0.7, 1.05, 0.1, 0.95]], P.doorRed, { under: true });
      boxes(b, [-1, 1].flatMap((s) => [-1.15, -0.25].map((z): Bx => [s * 0.5, 0.96, z, 0.05, 1.15, 0.05])), P.oak);
      b.pyramid(1.25, 1.15, 0.4, o?.cloth ?? P.cream, { at: [0, 2.1, -0.7], overhang: 0.1, jitter: false });
      if (o?.horse !== false) horse(b, [0, 0, 1.55], 0, o?.coat ?? 0x8a5a3c);
    });
  });
}

// ------------------------------------------------------------------ the railway

/** Ballast, sleepers and rails for one straight track along X, centred on z. */
export function track(b: Builder, z: number, x0: number, x1: number, gauge: number, o?: { sleeper?: number; bed?: number }): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, hw = gauge * (gauge > 1.3 ? 0.8 : 0.95);
  b.box(L, 0.18, o?.bed ?? gauge + 1.6, mix(P.gravel, P.concreteDark, 0.35), { at: [xc, 0, z], jitter: false });
  const out: number[] = [];
  for (let x = x0 + 0.5; x < x1; x += 1) {
    const a = x - 0.13, c = x + 0.13, y = 0.2;
    quad(out, [a, y, z - hw], [a, y, z + hw], [c, y, z + hw], [c, y, z - hw]);
  }
  soup(b, out, o?.sleeper ?? mix(P.oakDark, P.concreteDark, 0.3));
  boxes(b, [-1, 1].map((s): Bx => [xc, 0.18, z + (s * gauge) / 2, L, RAIL_TOP - 0.18, 0.08]), mix(P.steel, P.rust, 0.3));
}

/** A walkable platform along X between z0 and z1, with a stone coping on its rail edge. */
export function platform(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, edge: '+z' | '-z', face: number, top: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2, s = edge === '+z' ? 1 : -1;
  b.box(L, y - 0.03, d, face, { at: [xc, 0, zc], jitter: false });
  b.box(L, 0.03, d, top, { at: [xc, y - 0.03, zc], jitter: false });
  boxes(b, [[xc, y - 0.12, (s > 0 ? z1 : z0) - s * 0.2, L + 0.04, 0.15, 0.5]], P.dholpurBeige);
  b.deck(L, d, y, { at: [xc, 0, zc] });
}

function wheels(b: Builder, xs: readonly number[], r: number, gauge: number, segs = 9, color: number = P.black): void {
  for (const x of xs) for (const s of [-1, 1]) b.log(r, 0.12, color, { at: [x, RAIL_TOP, s * (gauge / 2 + 0.05)], axis: 'z', segs, jitter: false });
}

/** A steam engine facing -X with its front buffer beam at x: a small side-tank engine, or with `tender` a main-line one 15 m long. */
export function steamEngine(b: Builder, x: number, z: number, gauge: number, paint: number, tender = false): void {
  return b.loose(() => {
    const k = tender ? 1.28 : 1;
    b.group({ at: [x, 0, z] }, () => {
      const y = 0.95, r = 0.52 * k, L = tender ? 9.2 : 6.6;
      b.box(L, 0.28, 1.9 * k, P.black, { at: [L / 2, y, 0] });
      b.box(0.2, 0.42, 2.0 * k, P.doorRed, { at: [0.05, y - 0.06, 0] });
      const by = y + (tender ? 0.6 : 0.3);
      b.log(r + 0.03, 1.0, P.black, { at: [1.0, by, 0], segs: 10 });
      b.log(r, L - 3.4, paint, { at: [1.5 + (L - 3.4) / 2, by + 0.03, 0], segs: 10 });
      b.cyl(0.16 * k, 1.15, P.black, { at: [0.95, by + r * 2 - 0.05, 0], rTop: 0.22 * k, segs: 8 });
      b.cyl(0.24 * k, 0.5, P.gold, { at: [2.7, by + r * 2 - 0.08, 0], rTop: 0.18 * k, segs: 8 });
      if (!tender) boxes(b, [[2.9, y + 0.28, 0.75, 2.5, 0.95, 0.42], [2.9, y + 0.28, -0.75, 2.5, 0.95, 0.42]], paint);
      // cab
      const cx = L - 1.0, w = 1.95 * k;
      boxes(b, [[cx - 0.75, y + 0.28, 0, 0.1, 2.0, w], [cx, y + 0.28, w / 2, 1.5, 1.05, 0.07], [cx, y + 0.28, -w / 2, 1.5, 1.05, 0.07], [cx + 0.7, y + 1.0, w / 2, 0.08, 1.3, 0.07], [cx + 0.7, y + 1.0, -w / 2, 0.08, 1.3, 0.07]], paint);
      b.vault(w + 0.25, 1.9, P.black, { at: [cx, y + 2.28, 0], axis: 'x', squash: 0.2, segs: 6 });
      b.panel(0.26, 0.26, P.windowLit, { at: [-0.05, y + 0.55, 0], facing: '-x', shape: 'circle', depth: 0.04 });
      if (tender) {
        wheels(b, [1.1, 2.3], 0.42, gauge, 6);
        wheels(b, [3.8, 5.6, 7.4], 0.78, gauge, 10);
        b.box(5.0, 0.28, 2.0, P.black, { at: [11.9, y, 0] });
        b.box(4.8, 1.35, 2.6, paint, { at: [11.9, y + 0.28, 0] });
        b.hip(3.0, 2.0, 0.5, 0x1b1b1d, { at: [11.4, y + 1.63, 0] });
        wheels(b, [10.3, 11.9, 13.5], 0.45, gauge, 6);
      } else {
        wheels(b, [2.2, 3.9], 0.55, gauge, 11);
        wheels(b, [0.9, 5.8], 0.38, gauge, 8);
      }
    });
  });
}

/** A passenger carriage L long centred at x, with shuttered windows and a pale roof. */
export function carriage(b: Builder, x: number, z: number, L: number, gauge: number, body: number, o?: { band?: number; third?: boolean; roof?: number }): void {
  return b.loose(() => {
    const w = gauge > 1.3 ? 3.0 : 2.4, h = gauge > 1.3 ? 2.4 : 2.0;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 0.25, w - 0.5, P.black, { at: [0, 0.9, 0], jitter: false });
      b.box(L, h, w, body, { at: [0, 1.15, 0], jitter: false });
      b.vault(w + 0.15, L + 0.1, o?.roof ?? mix(P.concreteWhite, P.steel, 0.3), { at: [0, 1.15 + h, 0], axis: 'x', squash: 0.25, segs: 6, jitter: false });
      const n = Math.round(L / 1.3), r: Rect[] = [], d: Rect[] = [];
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5 - n / 2) * (L / n);
        if (i % 4 === 1) d.push([u, 1.2, 0.75, h - 0.2]);
        r.push([u, 1.15 + h * 0.45, (L / n) * 0.6, h * 0.34]);
      }
      for (const f of ['+z', '-z'] as const) {
        const at: Vec3 = [0, 0, f === '+z' ? w / 2 : -w / 2];
        wallRects(b, d, tint(body, -0.08), at, f, 0.015);
        wallRects(b, r, P.windowDark, at, f, 0.03);
        if (o?.band) wallRects(b, [[0, 1.15 + h * 0.3, L, 0.14]], o.band, at, f, 0.02);
      }
      wheels(b, L > 9 ? [-L / 2 + 1.4, -L / 2 + 3, L / 2 - 3, L / 2 - 1.4] : [-L * 0.32, L * 0.32], 0.44, gauge, 6);
    });
  });
}

/** A covered iron goods wagon, centred at x. */
export function wagon(b: Builder, x: number, z: number, gauge: number, color: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z] }, () => {
      b.box(5.4, 0.25, 1.7, P.black, { at: [0, 0.9, 0], jitter: false });
      b.box(5.2, 1.85, 2.2, color, { at: [0, 1.15, 0], jitter: false });
      b.vault(2.3, 5.3, tint(color, 0.08), { at: [0, 3.0, 0], axis: 'x', squash: 0.25, segs: 6, jitter: false });
      boxes(b, [-2, -0.85, 0.85, 2].map((x0): Bx => [x0, 1.15, 0, 0.08, 1.85, 2.3]), tint(color, -0.08));
      wheels(b, [-1.6, 1.6], 0.42, gauge, 6);
    });
  });
}

/** An electric engine of the 1980s with a cab at each end, 17 m long, its nose at x and facing -X. */
export function electricEngine(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const L = 16.5, red = P.claddingRed;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L - 0.6, 0.45, 2.4, P.black, { at: [L / 2, 0.75, 0], jitter: false });
      b.extrude([[0, 0], [L, 0], [L, 1.1], [L - 0.7, 2.5], [0.7, 2.5], [0, 1.1]], 3.0, red, { at: [0, 1.2, 0], jitter: false });
      for (const f of ['+z', '-z'] as const) {
        const at: Vec3 = [L / 2, 0, f === '+z' ? 1.5 : -1.5];
        wallRects(b, [[0, 1.75, L, 0.32]], P.cream, at, f, 0.02);
        wallRects(b, [-6.2, 6.2].map((u): Rect => [u, 2.55, 1.1, 0.75]), P.windowDark, at, f, 0.03, { glow: false });
        wallRects(b, [-3.2, -1.1, 1.1, 3.2].map((u): Rect => [u, 2.5, 1.5, 0.8]), tint(red, -0.12), at, f, 0.02);
      }
      b.group({ at: [0.34, 2.45, 0], rot: [0, 0, -0.46] }, () => b.box(0.06, 1.0, 2.5, P.windowDark, { jitter: false, glow: false }));
      b.sym((s) => b.panel(0.3, 0.3, P.windowLit, { at: [0, 1.45, s * 0.95], facing: '-x', shape: 'circle', depth: 0.04 }));
      bars(b, [[[3.2, 3.75, 0], [4.3, 4.7, 0]], [[4.3, 4.7, 0], [3.5, 5.6, 0]], [[3.5, 5.6, -0.8], [3.5, 5.6, 0.8]]], 0.05, P.steel);
      wheels(b, [1.8, 3.6, 5.4, L - 5.4, L - 3.6, L - 1.8], 0.5, BROAD, 8);
    });
  });
}

/** A semaphore signal: a lattice-coloured mast with an arm (dropped = line clear) showing toward -X trains. */
export function semaphore(b: Builder, at: Vec3, h: number, clear: boolean): void {
  b.group({ at }, () => {
    b.cyl(0.11, h, P.white, { segs: 6, rTop: 0.07 });
    b.cone(0.12, 0.3, P.black, { at: [0, h, 0], segs: 6 });
    b.group({ at: [0.1, h - 0.6, 0], rot: [clear ? -0.75 : 0, 0, 0] }, () => {
      b.box(0.05, 0.28, 1.3, P.sindoor, { at: [0, -0.14, 0.6], jitter: false });
      b.box(0.06, 0.28, 0.16, P.white, { at: [0, -0.14, 0.95], jitter: false });
    });
    b.box(0.18, 0.28, 0.18, clear ? P.glazeTileGreen : P.hoardingRed, { at: [0.12, h - 0.78, -0.22], glow: true });
    b.beam([0, h * 0.95, -0.1], [0, 0.2, -0.45], 0.03, 0.03, P.iron);
  });
}

/**
 * A platform roof along X on two rows of iron posts, or on one: a low double slope of corrugated sheet with
 * a saw-toothed valance. y is the eave height, `floor` the platform's.
 */
export function awning(b: Builder, x0: number, x1: number, z0: number, z1: number, floor: number, y: number, o: { rows: readonly number[]; bays: number; roof: number; iron: number; rise?: number }): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2, rise = o.rise ?? 0.9;
  b.gable(L, d, rise, o.roof, { at: [xc, y, zc], thick: 0.17, wall: o.iron });
  const post: Bx[] = [], brace: [V, V][] = [], val: number[] = [];
  for (const z of o.rows) for (let i = 0; i <= o.bays; i++) {
    const x = x0 + 0.5 + ((L - 1) * i) / o.bays;
    const top = y + rise * (1 - Math.abs(z - zc) / (d / 2)) - 0.05;
    post.push([x, floor, z, 0.17, top - floor, 0.17]);
    for (const s of [-1, 1]) {
      if (i + s >= 0 && i + s <= o.bays) brace.push([[x, top - 0.75, z], [x + s * 0.8, top - 0.08, z]]);
    }
  }
  for (const z of o.rows) post.push([xc, y + rise * (1 - Math.abs(z - zc) / (d / 2)) - 0.16, z, L - 0.6, 0.14, 0.12]);
  boxes(b, post, o.iron);
  bars(b, brace, 0.045, o.iron);
  const n = Math.round(L / 1.1);
  for (const z of [z0, z1]) {
    const s = z === z1 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = x0 + (L * i) / n, c = x0 + (L * (i + 1)) / n, m = (a + c) / 2;
      for (const e of [1, -1]) {
        const p: V[] = [[a, y - 0.12, z + s * 0.02 + e * 0.01], [m, y - 0.36, z + s * 0.02 + e * 0.01], [c, y - 0.12, z + s * 0.02 + e * 0.01]];
        if (e < 0) p.reverse();
        val.push(...p[0]!, ...p[1]!, ...p[2]!);
      }
    }
  }
  boxes(b, [z0, z1].map((z): Bx => [xc, y - 0.13, z, L, 0.22, 0.05]), tint(o.iron, 0.05), { under: true });
  soup(b, val, tint(o.iron, 0.05));
}

/** A lattice iron footbridge over the lines at x, from platform to platform, its stairs running off toward +X. */
export function footbridge(b: Builder, x: number, zn: number, zf: number, floor: number, top: number, iron: number): void {
  const w = 2.2, n = 13, run = 0.59, L = n * run;
  const step: Bx[] = [], post: Bx[] = [], lat: [V, V][] = [];
  for (const z of [zn, zf]) {
    for (let i = 0; i < n; i++) step.push([x + w / 2 + L - (i + 0.5) * run, floor + ((i + 1) * (top - floor)) / n - 0.1, z, run + 0.03, 0.1, w - 0.1]);
    for (const s of [-1, 1]) {
      const zz = z + (s * w) / 2;
      b.beam([x + w / 2 + L, floor + 0.05, zz], [x + w / 2, top - 0.1, zz], 0.1, 0.36, iron);
      lat.push([[x + w / 2 + L, floor + 1.1, zz], [x + w / 2, top + 1.1, zz]]);
      for (let i = 0; i <= 5; i++) {
        const k = i / 5;
        lat.push([[x + w / 2 + L * (1 - k), floor + (top - floor) * k, zz], [x + w / 2 + L * (1 - k), floor + (top - floor) * k + 1.1, zz]]);
      }
      for (const sx of [-1, 1]) post.push([x + (sx * w) / 2, floor, zz, 0.2, top - floor + 1.1, 0.2]);
      post.push([x + w / 2 + L * 0.5, floor, zz, 0.15, (top - floor) / 2 - 0.1, 0.15]);
    }
    post.push([x - w / 2, top + 1.0, z, 0.08, 0.1, w], [x - w / 2, top + 0.5, z, 0.06, 0.06, w]);
  }
  step.push([x, top - 0.12, (zn + zf) / 2, w, 0.12, zn - zf + w]);
  const za = zn - w / 2, zb = zf + w / 2, m = 6;
  for (const s of [-1, 1]) {
    const xx = x + (s * w) / 2;
    post.push([xx, top - 0.3, (za + zb) / 2, 0.14, 0.3, za - zb], [xx, top + 1.15, (za + zb) / 2, 0.14, 0.14, za - zb]);
    for (let i = 0; i < m; i++) {
      const a = zb + ((za - zb) * i) / m, c = zb + ((za - zb) * (i + 1)) / m;
      lat.push([[xx, top, a], [xx, top + 1.15, c]], [[xx, top + 1.15, a], [xx, top, c]]);
    }
  }
  // a light sheet roof over the walkway, on the posts carried up
  for (const z of [zn, zf]) for (const sx of [-1, 1]) for (const s of [-1, 1]) post.push([x + (sx * w) / 2, top + 1.1, z + (s * w) / 2, 0.12, 1.5, 0.12]);
  b.gable(w + 0.2, zn - zf + w + 0.2, 0.55, P.giSheet, { at: [x, top + 2.6, (zn + zf) / 2], ridge: 'z', overhang: 0.3, thick: 0.1 });
  boxes(b, step, P.sugiBoard, { under: true });
  boxes(b, post, iron, { under: true });
  bars(b, lat, 0.045, iron);
}

// ------------------------------------------------------------------ the road

/** A country bus, 9 m long, nose toward local +Z: a boxy body on a lorry chassis, open windows with bars, a rack on the roof. */
export function roadwaysBus(b: Builder, at: Vec3, rotY: number, body: number, band: number, o?: { rack?: boolean }): void {
  return b.loose(() => {
    const L = 8.6, W = 2.4, H = 2.3;
    b.group({ at, rotY }, () => {
      b.box(W, H, L, body, { at: [0, 0.6, 0], jitter: false });
      b.box(W + 0.04, 0.55, L + 0.04, band, { at: [0, 0.62, 0], jitter: false });
      b.box(W - 0.2, 0.12, L - 0.2, P.whitewash, { at: [0, 0.6 + H, 0], jitter: false });
      const r: Rect[] = [];
      for (let i = 0; i < 7; i++) r.push([(i - 3) * 1.1, 1.75, 0.85, 0.72]);
      for (const f of ['+x', '-x'] as const) wallRects(b, r, P.windowDark, [f === '+x' ? W / 2 : -W / 2, 0, 0], f, 0.02, { glow: false });
      wallRects(b, [[-0.53, 1.65, 0.95, 0.85], [0.53, 1.65, 0.95, 0.85]], P.windowDark, [0, 0, L / 2], '+z', 0.02, { glow: false });
      wallRects(b, [[0, 1.75, 1.7, 0.7]], P.windowDark, [0, 0, -L / 2], '-z', 0.02, { glow: false });
      wallRects(b, [[0, 2.58, 1.6, 0.24]], P.black, [0, 0, L / 2], '+z', 0.03);
      wallRects(b, [[0, 0.75, 1.0, 0.45]], P.castIron, [0, 0, L / 2], '+z', 0.04);
      wallRects(b, [[-0.85, 0.85, 0.26, 0.26], [0.85, 0.85, 0.26, 0.26]], 0xe8e2c0, [0, 0, L / 2], '+z', 0.04);
      if (o?.rack !== false) {
        boxes(b, [[0, 3.02, -0.8, 1.9, 0.05, 5], [0.95, 3.02, -0.8, 0.05, 0.35, 5], [-0.95, 3.02, -0.8, 0.05, 0.35, 5]], P.steel);
        bundles(b, [[0.3, 3.05, -1.8], [-0.4, 3.05, 0.2]]);
      }
      for (const z of [-2.5, 2.9]) b.sym((s) => b.log(0.48, 0.3, P.black, { at: [s * (W / 2 - 0.12), 0, z], segs: 9, jitter: false }));
    });
  });
}

/** A lorry with a high painted body, nose toward local +Z, 8 m long. */
export function lorry(b: Builder, at: Vec3, rotY: number, cab: number, load: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.3, 2.1, 1.9, cab, { at: [0, 0.7, 2.9], jitter: false });
      b.box(2.35, 0.5, 1.0, P.hoardingYellow, { at: [0, 2.8, 2.9], jitter: false });
      b.box(2.4, 1.7, 5.4, load, { at: [0, 1.05, -0.8], jitter: false });
      b.box(2.3, 0.4, 5.2, P.tarpBlue, { at: [0, 2.7, -0.8], jitter: false });
      boxes(b, [[0, 0.65, -0.4, 1.4, 0.4, 7]], P.black);
      wallRects(b, [[0, 1.75, 2.0, 0.75]], P.windowDark, [0, 0, 3.85], '+z', 0.03, { glow: false });
      for (const f of ['+x', '-x'] as const) wallRects(b, [[0, 1.8, 0.9, 0.65]], P.windowDark, [f === '+x' ? 1.15 : -1.15, 0, 2.9], f, 0.03, { glow: false });
      for (const z of [-2.6, -1.4, 2.8]) b.sym((s) => b.log(0.5, 0.35, P.black, { at: [s * 0.98, 0, z], segs: 9, jitter: false }));
    });
  });
}
