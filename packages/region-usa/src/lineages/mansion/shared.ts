import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

export type Pt = [number, number];
export type Face = '+z' | '-z' | '+x' | '-x';

/** Rotation that turns a local frame (wall surface at local z = 0, facing local +Z) to face `f`. */
export function faceRot(f: Face): number {
  return f === '+z' ? 0 : f === '-z' ? Math.PI : f === '+x' ? Math.PI / 2 : -Math.PI / 2;
}

/**
 * Work on one wall face: inside `fn`, local x runs along the wall (to the right as you face it),
 * y is height and +z points out of the wall, whose surface is local z = 0.
 */
export function onFace(b: Builder, f: Face, at: Vec3, fn: () => void): void {
  b.group({ at, rotY: faceRot(f) }, fn);
}

/** One piece from a flat list of triangle corners. */
export function tris(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass' }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter ?? false, mat: o?.mat });
}

/** Flat rectangles [x0, y0, x1, y1] facing local +Z at depth z, as one cheap piece (two triangles each). */
export function quads(b: Builder, rects: [number, number, number, number][], z: number, color: number, o?: { mat?: 'matte' | 'glass' }): void {
  const pos: number[] = [];
  for (const [x0, y0, x1, y1] of rects) pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
  tris(b, pos, color, o);
}

/** Outline of an opening, base centred at (xc, y0): 'rect', 'round' (semicircular head) or 'segmental'. */
export function archPts(xc: number, y0: number, w: number, h: number, shape: 'rect' | 'round' | 'segmental', n = 6): Pt[] {
  const a = w / 2;
  const pts: Pt[] = [[xc - a, y0]];
  if (shape === 'rect') {
    pts.push([xc - a, y0 + h], [xc + a, y0 + h], [xc + a, y0]);
    return pts;
  }
  const rise = shape === 'round' ? a : Math.min(h * 0.5, w * 0.16);
  const hs = h - rise;
  if (shape === 'round') {
    for (let i = 0; i <= n; i++) {
      const t = Math.PI - (i / n) * Math.PI;
      pts.push([xc + a * Math.cos(t), y0 + hs + a * Math.sin(t)]);
    }
  } else {
    const R = (a * a + rise * rise) / (2 * rise);
    const cy = y0 + hs - (R - rise);
    const phi = Math.asin(a / R);
    for (let i = 0; i <= n; i++) {
      const t = Math.PI / 2 + phi - (i / n) * 2 * phi;
      pts.push([xc + R * Math.cos(t), cy + R * Math.sin(t)]);
    }
  }
  pts.push([xc + a, y0]);
  return pts;
}

/** A flat plate in the local face frame (surface at z) standing `depth` proud, from an outline. */
export function plate(b: Builder, pts: Pt[], depth: number, color: number, z = 0, holes?: Pt[][]): void {
  b.extrude(pts, depth, color, { at: [0, 0, z + depth / 2], holes, jitter: false });
}

/** A flat outline facing local +Z at depth z: one face, no thickness, for glass and thin trim. */
export function flat(b: Builder, pts: Pt[], z: number, color: number, o?: { mat?: 'matte' | 'glass' }): void {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), 1);
  g.translate(0, 0, z);
  b.add(g, color, { jitter: false, mat: o?.mat });
}

export interface SashOpts {
  /** Panes [columns, rows] over the whole window: [3, 8] is twelve-over-twelve, [3, 4] six-over-six. */
  bars?: [number, number];
  frame?: number;
  glass?: number;
  shape?: 'rect' | 'round' | 'segmental';
  border?: number;
  /** Colour of a sill under the window. */
  sill?: number;
  /** Colour of a flat lintel (jack arch) over it. */
  lintel?: number;
  /** Colour of a pair of shutters. */
  shutters?: number;
  /** 'panel' (solid, early) or 'louvre' (slatted). */
  shutterKind?: 'panel' | 'louvre';
  /** A hood moulding over the head in this colour (Italianate). */
  hood?: number;
  mat?: 'matte' | 'glass';
}

/**
 * A window in the local face frame (wall surface at z = 0): frame, glass and glazing bars, the bars
 * drawn as flat strips so that a wall of twelve-over-twelve sashes stays cheap. `y` is the bottom of
 * the glass; `w` x `h` is the glazed opening.
 */
export function sash(b: Builder, x: number, y: number, w: number, h: number, o: SashOpts = {}): void {
  const t = o.border ?? 0.09;
  const frame = o.frame ?? P.white;
  const glass = o.glass ?? P.windowDark;
  const shape = o.shape ?? 'rect';
  if (shape === 'rect') b.box(w + 2 * t, h + 2 * t, 0.08, frame, { at: [x, y - t, 0.04], jitter: false });
  else plate(b, archPts(x, y - t, w + 2 * t, h + 2 * t, shape, 5), 0.08, frame);
  if (shape === 'rect') quads(b, [[x - w / 2, y, x + w / 2, y + h]], 0.085, glass, { mat: o.mat });
  else flat(b, archPts(x, y, w, h, shape, 5), 0.086, glass, { mat: o.mat });
  const straight = shape === 'rect' ? h : shape === 'round' ? h - w / 2 : h - Math.min(h * 0.5, w * 0.16);
  if (o.bars) {
    const [cols, rows] = o.bars;
    const bt = 0.035;
    const r: [number, number, number, number][] = [];
    for (let i = 1; i < cols; i++) {
      const bx = x - w / 2 + (w * i) / cols;
      r.push([bx - bt / 2, y, bx + bt / 2, y + straight]);
    }
    for (let j = 1; j < rows; j++) {
      const by = y + (h * j) / rows;
      if (by > y + straight - 0.02) continue;
      // the meeting rail of a sash is a little heavier
      const tt = rows % 2 === 0 && j === rows / 2 ? bt * 1.8 : bt;
      r.push([x - w / 2, by - tt / 2, x + w / 2, by + tt / 2]);
    }
    if (r.length) quads(b, r, 0.095, frame);
  }
  if (o.sill !== undefined) b.box(w + 2 * t + 0.14, 0.1, 0.2, o.sill, { at: [x, y - t - 0.1, 0.1], jitter: false });
  if (o.lintel !== undefined) b.box(w + 2 * t + 0.24, 0.32, 0.06, o.lintel, { at: [x, y + h + t, 0.03], jitter: false });
  if (o.hood !== undefined) {
    if (shape === 'rect') b.box(w + 2 * t + 0.3, 0.16, 0.16, o.hood, { at: [x, y + h + t + 0.02, 0.08], jitter: false });
    else {
      const outer = archPts(x, y - t, w + 2 * t + 0.3, h + 2 * t + 0.16, shape, 5).slice(1, -1);
      const inner = archPts(x, y - t, w + 2 * t, h + 2 * t, shape, 5).slice(1, -1).reverse();
      flat(b, [...outer, ...inner], 0.13, o.hood);
    }
  }
  if (o.shutters !== undefined) {
    const sw = w / 2 + t * 0.5;
    const sh = straight + t;
    for (const s of [-1, 1]) {
      const sx = x + s * (w / 2 + t + sw / 2 + 0.02);
      b.box(sw, sh, 0.05, o.shutters, { at: [sx, y - t * 0.5, 0.025], jitter: false });
      const dark = tint(o.shutters, -0.07);
      if (o.shutterKind === 'louvre') {
        const r: [number, number, number, number][] = [];
        const n = Math.max(3, Math.floor(sh / 0.3));
        for (let k = 1; k < n; k++) r.push([sx - sw / 2 + 0.06, y - t * 0.5 + (sh * k) / n - 0.025, sx + sw / 2 - 0.06, y - t * 0.5 + (sh * k) / n + 0.025]);
        quads(b, r, 0.055, dark);
      } else {
        quads(b, [[sx - sw / 2 + 0.07, y - t * 0.5 + 0.08, sx + sw / 2 - 0.07, y - t * 0.5 + sh * 0.46], [sx - sw / 2 + 0.07, y - t * 0.5 + sh * 0.54, sx + sw / 2 - 0.07, y - t * 0.5 + sh - 0.08]], 0.055, dark);
      }
    }
  }
}

/** Random patches of a few tints on a wall face, so that rubble stone or old brick reads as such. */
export function patches(b: Builder, w: number, h: number, y0: number, color: number, n: number, skip?: (x: number, y: number) => boolean): void {
  const cols = [tint(color, -0.06), tint(color, 0.05), tint(color, -0.11)];
  for (const c of cols) {
    const r: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const pw = b.range(0.25, 0.6);
      const ph = b.range(0.16, 0.34);
      const px = b.range(-w / 2 + pw / 2 + 0.05, w / 2 - pw / 2 - 0.05);
      const py = b.range(y0 + 0.05, y0 + h - ph - 0.05);
      if (skip?.(px, py + ph / 2)) continue;
      r.push([px - pw / 2, py, px + pw / 2, py + ph]);
    }
    quads(b, r, 0.012, c);
  }
}

/**
 * A classical cornice along the local face frame from x0 to x1 with its top at y: a crown, a bed
 * moulding and, if `step` is given, a row of small blocks (modillions or dentils) under the crown.
 */
export function cornice(b: Builder, x0: number, x1: number, y: number, color: number, o: { out?: number; h?: number; step?: number; block?: number } = {}): void {
  const out = o.out ?? 0.5;
  const h = o.h ?? 0.3;
  const len = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(len + out * 2, h * 0.55, out, color, { at: [xc, y - h * 0.55, out / 2], jitter: false });
  b.box(len + out, h * 0.45, out * 0.45, color, { at: [xc, y - h, (out * 0.45) / 2], jitter: false });
  if (o.step) {
    const n = Math.max(2, Math.round(len / o.step));
    const bl = o.block ?? 0.12;
    for (let i = 0; i <= n; i++) {
      b.box(bl, bl, out * 0.85, color, { at: [x0 + (len * i) / n, y - h * 0.55 - bl, (out * 0.85) / 2], jitter: false });
    }
  }
}

/** A balustrade in the local face frame from x0 to x1, standing on y, with a top and bottom rail. */
export function balustrade(b: Builder, x0: number, x1: number, y: number, color: number, o: { z?: number; h?: number; step?: number; t?: number; posts?: number } = {}): void {
  const z = o.z ?? 0;
  const h = o.h ?? 0.9;
  const t = o.t ?? 0.26;
  const step = o.step ?? 0.3;
  const xc = (x0 + x1) / 2;
  b.box(x1 - x0, 0.12, t, color, { at: [xc, y, z], jitter: false });
  b.box(x1 - x0, 0.12, t + 0.06, color, { at: [xc, y + h - 0.12, z], jitter: false });
  // the balusters as flat silhouettes, drawn on both faces: cheap, and at this scale it reads
  const n = Math.max(1, Math.floor((x1 - x0) / step));
  const r: [number, number, number, number][] = [];
  const hb = h - 0.24;
  for (let i = 0; i < n; i++) {
    const bx = x0 + ((x1 - x0) * (i + 0.5)) / n;
    r.push([bx - 0.055, y + 0.12, bx + 0.055, y + 0.12 + hb]);
  }
  b.group({ at: [0, 0, z + t * 0.3] }, () => quads(b, r, 0, color));
  b.group({ at: [0, 0, z - t * 0.3], rotY: Math.PI }, () => quads(b, r.map(([a, c, d, e]) => [-d, c, -a, e] as [number, number, number, number]), 0, color));
  const np = o.posts ?? 0;
  for (let i = 0; i <= np && np > 0; i++) b.box(t + 0.1, h + 0.08, t + 0.1, color, { at: [x0 + ((x1 - x0) * i) / np, y, z], jitter: false });
}

/** A triangular pediment plate in the local face frame, base centred at (x, y), with a recessed tympanum. */
export function pediment(b: Builder, x: number, y: number, w: number, h: number, color: number, depth = 0.3, z = 0): void {
  plate(b, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 0.1], [x, y + h], [x - w / 2, y + 0.1]], depth, color, z);
  const m = Math.min(0.2, h * 0.2);
  plate(b, [[x - w / 2 + m * 3, y + m], [x + w / 2 - m * 3, y + m], [x, y + h - m * 1.6]], 0.04, tint(color, -0.07), z + depth);
}

/** A doorcase in the local face frame: panelled door, transom light, pilasters, entablature and a pediment. */
export function doorcase(
  b: Builder,
  x: number,
  y: number,
  o: { w?: number; h?: number; door: number; trim: number; transom?: 'rect' | 'fan'; pediment?: boolean; sidelights?: boolean; bars?: boolean },
): { top: number } {
  const w = o.w ?? 1.15;
  const h = o.h ?? 2.3;
  const tr = o.trim;
  const sl = o.sidelights ? 0.42 : 0;
  // door and its panels
  b.box(w, h, 0.06, o.door, { at: [x, y, 0.03], jitter: false });
  const dk = tint(o.door, -0.07);
  quads(b, [[x - w / 2 + 0.1, y + 0.15, x - 0.05, y + h * 0.45], [x + 0.05, y + 0.15, x + w / 2 - 0.1, y + h * 0.45], [x - w / 2 + 0.1, y + h * 0.52, x - 0.05, y + h - 0.12], [x + 0.05, y + h * 0.52, x + w / 2 - 0.1, y + h - 0.12]], 0.065, dk);
  if (sl) {
    for (const s of [-1, 1]) {
      const sx = x + s * (w / 2 + 0.06 + sl / 2);
      b.box(sl + 0.08, h, 0.07, tr, { at: [sx, y, 0.035], jitter: false });
      quads(b, [[sx - sl / 2 + 0.04, y + 0.6, sx + sl / 2 - 0.04, y + h - 0.06]], 0.075, P.windowDark);
      if (o.bars) quads(b, [[sx - sl / 2 + 0.04, y + 1.2, sx + sl / 2 - 0.04, y + 1.23], [sx - sl / 2 + 0.04, y + 1.8, sx + sl / 2 - 0.04, y + 1.83]], 0.08, tr);
    }
  }
  const ow = w + 2 * sl + 0.12;
  let top = y + h;
  if (o.transom === 'fan') {
    // an elliptical fanlight spanning door and sidelights
    const a = ow / 2;
    const rise = Math.min(0.75, a * 0.55);
    const pts: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = Math.PI - (i / 10) * Math.PI;
      pts.push([x + a * Math.cos(t), y + h + 0.05 + rise * Math.sin(t)]);
    }
    const ring: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = Math.PI - (i / 10) * Math.PI;
      ring.push([x + (a + 0.16) * Math.cos(t), y + h + rise * Math.sin(t) + 0.16 * Math.sin(t)]);
    }
    plate(b, ring, 0.07, tr);
    plate(b, pts, 0.02, P.windowDark, 0.07);
    for (let i = 1; i < 6; i++) {
      const t = Math.PI - (i / 6) * Math.PI;
      b.beam([x, y + h + 0.06, 0.1], [x + a * 0.95 * Math.cos(t), y + h + 0.05 + rise * 0.95 * Math.sin(t), 0.1], 0.035, 0.02, tr, { jitter: false });
    }
    top = y + h + rise + 0.16;
  } else if (o.transom === 'rect') {
    b.box(ow, 0.55, 0.07, tr, { at: [x, y + h, 0.035], jitter: false });
    quads(b, [[x - ow / 2 + 0.1, y + h + 0.08, x + ow / 2 - 0.1, y + h + 0.47]], 0.075, P.windowDark);
    if (o.bars) {
      const r: [number, number, number, number][] = [];
      for (let i = 1; i < 5; i++) r.push([x - ow / 2 + 0.1 + ((ow - 0.2) * i) / 5 - 0.015, y + h + 0.08, x - ow / 2 + 0.1 + ((ow - 0.2) * i) / 5 + 0.015, y + h + 0.47]);
      quads(b, r, 0.08, tr);
    }
    top = y + h + 0.55;
  }
  // pilasters, entablature, pediment
  const px = ow / 2 + 0.16;
  for (const s of [-1, 1]) b.box(0.26, top - y, 0.16, tr, { at: [x + s * px, y, 0.08], jitter: false });
  b.box(ow + 0.8, 0.36, 0.26, tr, { at: [x, top, 0.13], jitter: false });
  b.box(ow + 1.0, 0.1, 0.34, tr, { at: [x, top + 0.34, 0.17], jitter: false });
  let crown = top + 0.44;
  if (o.pediment) {
    pediment(b, x, top + 0.44, ow + 1.0, 0.75, tr, 0.3, 0.02);
    crown += 0.75;
  }
  return { top: crown };
}

/**
 * A gable dormer standing on a roof slope that faces local +Z: its window front at local z = 0 with
 * the sill at y, its cheeks and little roof running back `depth` into the main roof.
 */
export function dormer(b: Builder, x: number, y: number, o: { w?: number; h?: number; depth?: number; cheek: number; roof: number; trim?: number; bars?: [number, number]; shape?: 'rect' | 'round' }): void {
  const w = o.w ?? 0.85;
  const h = o.h ?? 1.2;
  const depth = o.depth ?? 2.2;
  const fw = w + 0.5;
  b.box(fw, h + 0.5, depth, o.cheek, { at: [x, y - 0.35, -depth / 2] });
  b.gable(fw, depth, fw * 0.45, o.roof, { at: [x, y + h + 0.15, -depth / 2 + 0.05], ridge: 'z', overhang: 0.1, wall: o.cheek });
  sash(b, x, y, w, h, { bars: o.bars ?? [2, 4], frame: o.trim ?? P.white, border: 0.07, shape: o.shape });
}

export interface GeorgianOpts {
  /** Main block width (X), depth (Z) and centre. */
  W: number;
  D: number;
  xc: number;
  zc: number;
  /** Height of the raised basement above the ground, and of the two storeys. */
  base: number;
  g: number;
  f: number;
  wall: number;
  /** Basement / plinth colour. */
  plinth: number;
  /** Belt course, lintels, sills and quoins. */
  dressing: number;
  /** Cornice, doorcase and window frames. */
  trim: number;
  roof: number;
  roofH: number;
  door: number;
  bars: [number, number];
  winW: number;
  quoins: boolean;
  /** Patches of tone on the walls (rubble stone). 0 for none. */
  patchCount: number;
  chimney: number;
  shutters?: number;
  shutterKind?: 'panel' | 'louvre';
  /** Shutters on the ground floor only (true) or both floors. */
  shuttersLow?: boolean;
  dormerW?: number;
  /** Bays on the gable ends. */
  sideBays: number;
  /** Leave the windows off one gable end (where a wing is built against it): 1 = +X, -1 = -X. */
  blindEnd?: 1 | -1;
}

/**
 * The five-bay Georgian house: a raised basement, two storeys, a belt course, a modillion cornice,
 * a gable roof with three dormers on each slope and paired chimneys in the gable ends, and a
 * pedimented doorcase in the middle of the front. Built once here so that the Colonial Revival
 * house of 1914 can be the house of 1768 rebuilt, larger and in brick.
 */
export function georgianHouse(b: Builder, o: GeorgianOpts): { H: number; zf: number; zb: number; xs: number[]; ridge: number; doorTop: number } {
  const { W, D, xc, zc, base, g, f } = o;
  const H = base + g + f;
  const zf = zc + D / 2;
  const zb = zc - D / 2;
  // walls, plinth, belt course
  b.box(W + 0.14, base, D + 0.14, o.plinth, { at: [xc, 0, zc] });
  b.box(W, H, D, o.wall, { at: [xc, 0, zc] });
  b.box(W + 0.16, 0.22, D + 0.16, o.dressing, { at: [xc, base + g - 0.02, zc] });
  const xs = [-2, -1, 0, 1, 2].map((i) => i * (W / 5.4));
  const winW = o.winW;
  const h1 = g - 1.15;
  const h2 = f - 1.05;
  const y1 = base + 0.6;
  const y2 = base + g + 0.42;
  const sh = o.shutters;
  const win = (x: number, y: number, h: number, low: boolean) =>
    sash(b, x, y, winW, h, {
      bars: o.bars,
      frame: o.trim,
      sill: o.dressing,
      lintel: o.dressing,
      shutters: sh !== undefined && (low || !o.shuttersLow) ? sh : undefined,
      shutterKind: o.shutterKind,
    });
  for (const [f2, z] of [['+z', zf], ['-z', zb]] as const) {
    onFace(b, f2, [xc, 0, z], () => {
      if (o.patchCount) patches(b, W, H - 0.3, base, o.wall, o.patchCount, (px, py) => xs.some((x) => Math.abs(px - x) < winW / 2 + 0.6 && py > y1 - 0.4));
      for (const x of xs) {
        const isDoor = f2 === '+z' && x === 0;
        if (!isDoor) {
          win(x, y1, h1, true);
          // a small basement light under each ground-floor window
          if (base > 0.5) sash(b, x, 0.12, winW * 0.75, base - 0.32, { bars: [3, 1], frame: o.trim, border: 0.06 });
        }
        win(x, y2, h2, false);
      }
      if (o.quoins) {
        for (const s of [-1, 1]) {
          const n = Math.round((H - base) / 0.42);
          const r: [number, number, number, number][] = [];
          for (let i = 0; i < n; i++) {
            const len = i % 2 === 0 ? 0.75 : 0.42;
            const y = base + i * ((H - base) / n);
            const x0 = s > 0 ? W / 2 - len : -W / 2;
            r.push([x0, y + 0.02, x0 + len, y + (H - base) / n - 0.02]);
          }
          quads(b, r, 0.02, o.dressing);
        }
      }
    });
  }
  // gable ends
  for (const s of [-1, 1] as const) {
    const f2: Face = s > 0 ? '+x' : '-x';
    onFace(b, f2, [xc + (s * W) / 2, 0, zc], () => {
      if (o.patchCount) {
        const half = D / 2;
        patches(b, D, H + o.roofH * 0.6 - 0.3, base, o.wall, Math.round(o.patchCount * 0.7), (px, py) => py > H - 0.2 && Math.abs(px) > half * (1 - (py - H + 0.4) / o.roofH) - 0.5);
      }
      if (o.blindEnd === s) return;
      const zs = o.sideBays === 1 ? [0] : [-D / 5, D / 5];
      for (const x of zs) {
        win(x, y1, h1, true);
        win(x, y2, h2, false);
      }
      // a little attic window between the chimneys
      sash(b, 0, H + 0.4, winW * 0.6, 0.9, { bars: [2, 3], frame: o.trim, border: 0.06 });
    });
  }
  // modillion cornice along the eaves, front and back
  for (const [f2, z] of [['+z', zf], ['-z', zb]] as const) {
    onFace(b, f2, [xc, 0, z], () => cornice(b, -W / 2 - 0.1, W / 2 + 0.1, H + 0.02, o.trim, { out: 0.42, h: 0.34, step: 0.42, block: 0.11 }));
  }
  // the roof
  const ov = 0.3;
  b.gable(W + 0.3, D + 2 * ov, o.roofH, o.roof, { at: [xc, H, zc], ridge: 'x', overhang: 0.25, wall: o.wall });
  // the gable-end triangles are part of the roof piece; a thin rake board on each verge
  for (const s of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.beam([xc + s * (W / 2 + 0.3), H - 0.04, zc + sz * (D / 2 + ov + 0.05)], [xc + s * (W / 2 + 0.3), H + o.roofH + 0.06, zc], 0.1, 0.26, o.trim, { jitter: false });
    }
  }
  b.box(W + 0.6, 0.12, 0.3, tint(o.roof, -0.08), { at: [xc, H + o.roofH + 0.1, zc] });
  // dormers on both slopes
  const half = D / 2 + ov;
  const slopeY = (u: number) => H + o.roofH * (1 - u / half) + 0.1;
  for (const [f2, z] of [['+z', zf], ['-z', zb]] as const) {
    const u = D / 2 - 0.95;
    onFace(b, f2, [xc, 0, zc + (z > zc ? u : -u)], () => {
      for (const x of [xs[0] + 0.0, 0, xs[4]]) dormer(b, x * 0.82, slopeY(u) + 0.25, { w: o.dormerW ?? 0.8, h: 1.15, cheek: o.trim, roof: o.roof, trim: o.trim, bars: [2, 4], depth: 2.4 });
    });
  }
  // paired chimneys in the gable ends
  const ridge = H + o.roofH;
  for (const s of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cz = zc + sz * D * 0.24;
      b.chimney(0.85, ridge + 1.0 - (H - 0.5), 0.7, o.chimney, { at: [xc + s * (W / 2 - 0.45), H - 0.5, cz] });
    }
  }
  // the front door
  let doorTop = base + 3;
  onFace(b, '+z', [xc, 0, zf], () => {
    const r = doorcase(b, 0, base, { door: o.door, trim: o.trim, transom: 'rect', pediment: true, bars: true, w: 1.2, h: Math.min(2.4, g - 0.8) });
    doorTop = r.top;
    b.stairs(2.4, base, base * 1.6 + 0.3, Math.max(2, Math.round(base / 0.18)), o.dressing, { at: [0, 0, (base * 1.6 + 0.3) / 2] });
  });
  return { H, zf, zb, xs: xs.map((x) => xc + x), ridge, doorTop };
}

/** A post-and-rail or picket fence along a straight line on the ground, one piece per run. */
export function fence(b: Builder, x0: number, z0: number, x1: number, z1: number, o: { h?: number; color?: number; step?: number; kind?: 'picket' | 'rail' | 'iron' } = {}): void {
  const h = o.h ?? 1.0;
  const color = o.color ?? P.white;
  const len = Math.hypot(x1 - x0, z1 - z0);
  const ang = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  const kind = o.kind ?? 'picket';
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: ang }, () => {
    const step = o.step ?? (kind === 'picket' ? 0.16 : kind === 'iron' ? 0.18 : 2.0);
    const n = Math.max(1, Math.round(len / step));
    if (kind === 'rail') {
      for (let i = 0; i <= n; i++) b.box(0.12, h, 0.12, color, { at: [-len / 2 + (len * i) / n, 0, 0] });
      for (const y of [h * 0.45, h * 0.85]) b.box(len, 0.08, 0.06, color, { at: [0, y, 0] });
      return;
    }
    // pickets or iron bars as a flat comb, drawn on both sides
    const r: [number, number, number, number][] = [];
    const pw = kind === 'iron' ? 0.03 : 0.07;
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (len * i) / n;
      r.push([x - pw / 2, 0.05, x + pw / 2, h]);
    }
    r.push([-len / 2, h * 0.75, len / 2, h * 0.75 + 0.06], [-len / 2, h * 0.2, len / 2, h * 0.2 + 0.06]);
    quads(b, r, 0.02, color);
    b.group({ rotY: Math.PI }, () => quads(b, r, 0.02, color));
  });
}
