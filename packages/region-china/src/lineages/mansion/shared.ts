import * as THREE from 'three';
import { P, bays, mix, mulberry32, tint, type Builder, type RidgeEnd, type RoofForm, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of the Mansion and Garden lineage: walls, halls, pavilions, ponds, rocks and plants,
 * and the Ming garden itself, which the later stages keep. Nothing here draws positions from the
 * builder's random stream (only colours do), so the same call builds the same pieces in every stage
 * and the garden stays exactly where it was when the house beside it is rebuilt.
 */

export type Pt = [number, number];

/** A small deterministic random stream of its own, so shared pieces never depend on what came before. */
export function rng(seed: number): () => number {
  return mulberry32(seed * 7919 + 101);
}

// ------------------------------------------------------------------ flat shapes and ponds

function signedArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[(i + 1) % pts.length];
    a += x0 * z1 - x1 * z0;
  }
  return a / 2;
}

/** The outline moved `d` metres inwards (each edge moved in, corners mitred). Fine for gentle outlines. */
export function insetPoly(pts: Pt[], d: number): Pt[] {
  const s = signedArea(pts) > 0 ? 1 : -1;
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n];
    const p = pts[i];
    const c = pts[(i + 1) % n];
    const e1 = [p[0] - a[0], p[1] - a[1]];
    const e2 = [c[0] - p[0], c[1] - p[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1;
    const l2 = Math.hypot(e2[0], e2[1]) || 1;
    // inward normals (for an anticlockwise outline in x-z the inside is to the left)
    const n1 = [(-e1[1] / l1) * s, (e1[0] / l1) * s];
    const n2 = [(-e2[1] / l2) * s, (e2[0] / l2) * s];
    let mx = n1[0] + n2[0];
    let mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1;
    mx /= ml;
    mz /= ml;
    const cos = Math.max(0.35, mx * n1[0] + mz * n1[1]);
    out.push([p[0] + (mx * d) / cos, p[1] + (mz * d) / cos]);
  }
  return out;
}

/** A level outline at height y (water, a lawn, a paved floor): one piece of flat triangles. */
export function flatPoly(b: Builder, pts: Pt[], y: number, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean }): void {
  const faces = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
  const pos: number[] = [];
  for (const [i, j, k] of faces) {
    const A = pts[i];
    const B = pts[j];
    const C = pts[k];
    // wind every triangle to face up
    const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
    const tri = up ? [A, B, C] : [A, C, B];
    for (const p of tri) pos.push(p[0], y, p[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: o?.jitter ?? false, mat: o?.mat });
}

export interface PondOpts {
  depth?: number;
  /** Level of the water (below 0). */
  water?: number;
  /** Rocks set round the edge: 0 for none, else the spacing in metres. */
  rocks?: number;
  rockColor?: number;
  seed?: number;
  /** Make the rim rocks smaller or larger. */
  rockSize?: number;
}

/**
 * A garden pond dug into the ground: the hollow (`b.dig`), its water and, if asked, a rim of rocks
 * set along the edge where the bank slopes down. The ground round it stays flat.
 */
export function pond(b: Builder, outline: Pt[], o: PondOpts = {}): void {
  const depth = o.depth ?? 1.1;
  const water = o.water ?? -0.45;
  const slope = 1.5;
  b.dig(outline, depth, { slope, color: mix(P.soil, P.leafDark, 0.35) });
  // the water meets the bank where the slope reaches its level
  const at = (-water / depth) * slope;
  flatPoly(b, insetPoly(outline, at - 0.05), water, P.water, { mat: 'glass' });
  if (o.rocks) {
    const R = rng(o.seed ?? 3);
    const k = o.rockSize ?? 1;
    const ring = insetPoly(outline, 0.32);
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i];
      const q = ring[(i + 1) % ring.length];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = Math.max(1, Math.round(len / o.rocks));
      for (let j = 0; j < n; j++) {
        const t = (j + 0.25 + R() * 0.5) / n;
        const r = (0.36 + R() * 0.3) * k;
        rock(b, [p[0] + (q[0] - p[0]) * t, -0.2 + r * 0.25, p[1] + (q[1] - p[1]) * t], r, [1.3, 0.75, 1.0], R() * 6.28, tint(o.rockColor ?? P.taihuStone, (R() - 0.5) * 0.1));
      }
    }
  }
}

/** One rock: a chunky low-poly lump, centred on `at`. */
export function rock(b: Builder, at: Vec3, r: number, stretch: Vec3, rotY: number, color: number = P.taihuStone): void {
  b.solid(() => { b.blob(r, color, { at, stretch, rotY, detail: 0 }); });
}

/**
 * A tall Lake Tai "peak" stood upright on a small base: the rock as sculpture, set where it is seen
 * against a white wall.
 */
export function peak(b: Builder, x: number, z: number, h: number, seed: number): void {
  return b.lasting(() => {
    const R = rng(seed);
    b.cyl(0.55, 0.3, P.jinshanGranite, { at: [x, 0, z], segs: 6 });
    rock(b, [x, 0.3 + h * 0.3, z], h * 0.22, [1.0, 1.6, 0.8], R() * 6.28);
    rock(b, [x + 0.12, 0.3 + h * 0.68, z - 0.05], h * 0.2, [1.25, 1.4, 0.8], R() * 6.28, tint(P.taihuStone, 0.04));
    rock(b, [x - 0.1, 0.3 + h * 0.93, z], h * 0.12, [1.4, 0.9, 0.9], R() * 6.28);
  });
}

// ------------------------------------------------------------------ plants

/** A clump of bamboo: thin canes and a few loose clouds of leaves. */
export function bamboo(b: Builder, x: number, z: number, rx: number, rz: number, n: number, seed: number, h = 5.5): void {
  return b.lasting(() => {
    const R = rng(seed);
    const leaf = mix(P.leaf, P.bamboo, 0.35);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28;
      const r = Math.sqrt(R());
      const cx = x + Math.cos(a) * rx * r;
      const cz = z + Math.sin(a) * rz * r;
      const ch = h * (0.75 + R() * 0.35);
      b.beam([cx, 0, cz], [cx + (R() - 0.5) * 0.6, ch, cz + (R() - 0.5) * 0.6], 0.07, 0.07, P.bamboo);
    }
    const m = Math.max(2, Math.round(n / 2));
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.28 + R();
      const rr = 0.35 + R() * 0.55;
      b.blob(0.55 + R() * 0.2, tint(leaf, (R() - 0.5) * 0.1), {
        at: [x + Math.cos(a) * rx * rr, h * (0.55 + R() * 0.35), z + Math.sin(a) * rz * rr],
        stretch: [0.9, 2.1, 0.9],
        rotY: R() * 6.28,
        detail: 0,
      });
    }
  });
}

/** A garden pine: a leaning trunk and flat clouds of needles, as painters drew them. */
export function pine(b: Builder, x: number, y: number, z: number, h: number, seed: number): void {
  return b.lasting(() => {
    const R = rng(seed);
    const lx = (R() - 0.5) * h * 0.3;
    const lz = (R() - 0.5) * h * 0.2;
    const top: Vec3 = [x + lx, y + h * 0.8, z + lz];
    b.beam([x, y, z], top, 0.24, 0.24, P.bark);
    const col = tint(P.leafDark, -0.04);
    b.blob(h * 0.24, col, { at: [top[0], y + h * 0.86, top[2]], stretch: [1.5, 0.38, 1.2], detail: 1 });
    b.blob(h * 0.19, col, { at: [x + lx * 0.45 + h * 0.15, y + h * 0.58, z + lz * 0.4], stretch: [1.4, 0.35, 1.1], detail: 0 });
    b.blob(h * 0.16, tint(col, 0.03), { at: [x + lx * 0.6 - h * 0.14, y + h * 0.68, z + lz * 0.6 + 0.2], stretch: [1.4, 0.35, 1.1], detail: 0 });
  });
}

/** A broad-leaved tree (an elm, a maple, an osmanthus): a trunk and two crowns. */
export function broadTree(b: Builder, x: number, y: number, z: number, h: number, color: number = P.leaf): void {
  return b.lasting(() => {
    b.cyl(h * 0.045, h * 0.5, P.bark, { at: [x, y, z], rTop: h * 0.03, segs: 5 });
    b.blob(h * 0.3, color, { at: [x, y + h * 0.68, z], stretch: [1.15, 0.85, 1.1], detail: 1 });
    b.blob(h * 0.2, tint(color, 0.04), { at: [x + h * 0.17, y + h * 0.55, z - h * 0.08], detail: 0 });
  });
}

/** A weeping willow by the water: a trunk and a hanging curtain. */
export function willow(b: Builder, x: number, z: number, h: number): void {
  return b.lasting(() => {
    b.beam([x, 0, z], [x + 0.4, h * 0.6, z + 0.2], 0.28, 0.28, P.bark);
    b.blob(h * 0.32, mix(P.leaf, P.grassDry, 0.25), { at: [x + 0.4, h * 0.6, z + 0.2], stretch: [1.0, 1.25, 1.0], detail: 1 });
  });
}

// ------------------------------------------------------------------ walls

export interface WallOpts {
  t?: number;
  color?: number;
  coping?: number | null;
}

/** A plastered wall along X from x0 to x1 at z, h high, with a tiled coping. */
export function wallX(b: Builder, x0: number, x1: number, z: number, h: number, o: WallOpts = {}): void {
  const t = o.t ?? 0.36;
  const len = x1 - x0;
  if (len <= 0.01) return;
  b.box(len, h, t, o.color ?? P.whitewash, { at: [(x0 + x1) / 2, 0, z] });
  if (o.coping !== null) b.coping(len, t, o.coping ?? P.greyTile, { at: [(x0 + x1) / 2, h, z], ridge: P.greyTileLight, curl: false });
}

/** A plastered wall along Z from z0 to z1 at x. */
export function wallZ(b: Builder, z0: number, z1: number, x: number, h: number, o: WallOpts = {}): void {
  const t = o.t ?? 0.36;
  const len = z1 - z0;
  if (len <= 0.01) return;
  b.box(t, h, len, o.color ?? P.whitewash, { at: [x, 0, (z0 + z1) / 2] });
  if (o.coping !== null) b.coping(len, t, o.coping ?? P.greyTile, { at: [x, h, (z0 + z1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
}

export interface LeakWindow {
  /** Position along the wall (world z for a wall along Z, world x for one along X). */
  at: number;
  w: number;
  h: number;
  /** Height of the bottom of the opening. */
  y: number;
  pattern: 'grid' | 'diamond' | 'ice' | 'bars';
  shape?: 'rect' | 'circle';
  cells?: [number, number];
  seed?: number;
}

/**
 * A garden wall along Z, pierced by "leak windows" (louchuang): openings filled with a lattice of
 * tiles or brick that frames a glimpse of the court beyond. The lattice faces -X (the garden).
 */
export function leakWallZ(b: Builder, z0: number, z1: number, x: number, h: number, wins: LeakWindow[], o: WallOpts = {}): void {
  const t = o.t ?? 0.36;
  const zc = (z0 + z1) / 2;
  const holes = wins.map((w) => {
    const u = w.at - zc;
    if (w.shape === 'circle') {
      const pts: Pt[] = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        pts.push([u + Math.cos(a) * (w.w / 2), w.y + w.w / 2 + Math.sin(a) * (w.w / 2)]);
      }
      return pts;
    }
    return [[u - w.w / 2, w.y], [u + w.w / 2, w.y], [u + w.w / 2, w.y + w.h], [u - w.w / 2, w.y + w.h]] as Pt[];
  });
  const L = z1 - z0;
  b.extrude([[-L / 2, 0], [L / 2, 0], [L / 2, h], [-L / 2, h]], t, o.color ?? P.whitewash, { at: [x, 0, zc], rotY: -Math.PI / 2, holes });
  if (o.coping !== null) b.coping(L, t, o.coping ?? P.greyTile, { at: [x, h, zc], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
  for (const w of wins) {
    b.lattice(w.w, w.h, P.greyBrickDark, {
      at: [x - 0.04, w.y, w.at],
      facing: '-x',
      pattern: w.pattern,
      shape: w.shape,
      cells: w.cells,
      backing: null,
      seed: w.seed,
      border: 0.08,
      bar: 0.05,
    });
  }
}

// ------------------------------------------------------------------ halls

export interface RoofSpec {
  form?: RoofForm;
  rise: number;
  overhang?: number;
  sag?: number;
  upturn?: number;
  sweep?: number;
  reach?: number;
  ridgeEnds?: RidgeEnd;
  segs?: number;
  verge?: number;
  gableAt?: number;
  color?: number;
}

export interface HallSpec {
  /** Centre of the column grid (x, z). */
  at: Pt;
  /** Bay widths across the front (the middle one widest). */
  bays: number[];
  /** Depth between the front and back column lines. */
  depth: number;
  /** Platform height (default 0.3). */
  base?: number;
  /** Height of the columns above the platform, to the eave purlin. */
  colH: number;
  /** For two storeys: the height of the upper floor above the platform. */
  upper?: number;
  /** Depth of an open veranda at the front: the doors stand this far back from the front columns. */
  veranda?: number;
  roof: RoofSpec;
  /** 'doors' lattice leaves in every bay; 'mixed' leaves in the middle bay and windows on sill walls each side; 'open' nothing; 'blank' a wall with a door. */
  front: 'doors' | 'mixed' | 'open' | 'blank';
  /** The back wall: 'blank', 'door' (a plain door in the middle), 'windows' (lattice windows high up) or 'open'. */
  back?: 'blank' | 'door' | 'windows' | 'open';
  /** End walls (default true). */
  ends?: boolean;
  /** Stepped or curved fire gables at the ends (yingshan roofs only). */
  fire?: 'horse' | 'guanyin' | null;
  fireSteps?: number;
  /** The upper storey's front: 'lattice' windows over a boarded apron (default) or 'balcony' (an open gallery with a rail). */
  upperFront?: 'lattice' | 'balcony';
  /** A pent eave across the front between the storeys. */
  skirt?: boolean;
  timber?: number;
  wall?: number;
  /** Lattice pattern of the doors and windows, and its cells [across, up] per leaf. */
  pattern?: 'grid' | 'diamond' | 'ice' | 'bars';
  cells?: [number, number];
  /** Leaves per bay for the middle and the side bays (default 4 and 4). */
  leaves?: [number, number];
  /** Steps up to the platform at the front (default true when the platform is higher than 0.2). */
  stairs?: boolean;
  /** Paper or oyster shell (default paper). */
  backing?: number;
  /** Bracket sets on the column heads at the front only (none by default: the rank rules forbade them on houses). */
  doorColor?: number;
}

export interface HallInfo {
  xs: number[];
  W: number;
  D: number;
  y0: number;
  eave: number;
  ridge: number;
  zf: number;
  zb: number;
  zd: number;
}

/** The measurements of a hall built from a spec (for anchors and neighbours). */
export function hallInfo(s: HallSpec): HallInfo {
  const xs = bays(s.bays).map((v) => v + s.at[0]);
  const W = xs[xs.length - 1] - xs[0];
  const y0 = s.base ?? 0.3;
  const zf = s.at[1] + s.depth / 2;
  const zb = s.at[1] - s.depth / 2;
  return { xs, W, D: s.depth, y0, eave: y0 + s.colH, ridge: y0 + s.colH + s.roof.rise, zf, zb, zd: zf - (s.veranda ?? 0) };
}

/**
 * A row of n lattice leaves filling a bay from x0 to x1 on the line z, facing `face`: stiles
 * between the leaves, rails and muntins running across the whole bay, a boarded lower part if
 * `lower` is given, and a pane of paper (or shell) behind each leaf, lit or dark at night leaf by
 * leaf. Built as one cheap piece (the kit's `lattice` builds each leaf in full, which is right for a
 * pavilion but too dear for every bay of every hall).
 */
export function leaves(b: Builder, x0: number, x1: number, y: number, z: number, h: number, n: number, timber: number, face: '+z' | '-z', o: { lower?: number; cells?: [number, number]; backing: number }): void {
  const W = x1 - x0;
  const xc = (x0 + x1) / 2;
  const lw = W / n;
  const [cols, rows] = o.cells ?? [2, 4];
  const lower = o.lower ?? 0;
  const fr = 0.06; // stile and rail width
  const bw = 0.025; // muntin width
  const pos: number[] = [];
  const pane: number[] = [];
  const quad = (arr: number[], a: number[], bb: number[], c: number[], d: number[]) => arr.push(...a, ...bb, ...c, ...a, ...c, ...d);
  // a bar from (xa, ya) to (xb, yb), its face at z1, its two long sides down to z0
  const bar = (xa: number, ya: number, xb: number, yb: number, z0: number, z1: number) => {
    quad(pos, [xa, ya, z1], [xb, ya, z1], [xb, yb, z1], [xa, yb, z1]);
    if (xb - xa < yb - ya) {
      quad(pos, [xa, ya, z0], [xa, ya, z1], [xa, yb, z1], [xa, yb, z0]);
      quad(pos, [xb, ya, z1], [xb, ya, z0], [xb, yb, z0], [xb, yb, z1]);
    } else {
      quad(pos, [xa, yb, z1], [xb, yb, z1], [xb, yb, z0], [xa, yb, z0]);
      quad(pos, [xa, ya, z0], [xb, ya, z0], [xb, ya, z1], [xa, ya, z1]);
    }
  };
  const X = (u: number) => u - W / 2;
  const yl = lower * h;
  // the boarded lower part: one board with a waist rail
  if (yl > 0) {
    quad(pos, [X(0), 0, 0.05], [X(W), 0, 0.05], [X(W), yl, 0.05], [X(0), yl, 0.05]);
    quad(pos, [X(0), yl, 0.0], [X(W), yl, 0.0], [X(W), yl, 0.05], [X(0), yl, 0.05]);
  }
  // stiles at the edges of the leaves
  for (let i = 0; i <= n; i++) {
    const u = i * lw;
    bar(X(u) - fr / 2, 0, X(u) + fr / 2, h, 0.0, 0.09);
  }
  // rails: top, bottom and waist across the bay
  bar(X(0), h - fr, X(W), h, 0.0, 0.09);
  bar(X(0), 0, X(W), fr, 0.0, 0.09);
  if (yl > 0) bar(X(0), yl - fr / 2, X(W), yl + fr / 2, 0.0, 0.09);
  // muntins: upright ones in each leaf, level ones across the whole bay
  const ya = yl > 0 ? yl + fr / 2 : fr;
  const yb = h - fr;
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < cols; j++) {
      const u = i * lw + (lw * j) / cols;
      bar(X(u) - bw / 2, ya, X(u) + bw / 2, yb, 0.02, 0.07);
    }
  }
  for (let j = 1; j < rows; j++) {
    const v = ya + ((yb - ya) * j) / rows;
    bar(X(0), v - bw / 2, X(W), v + bw / 2, 0.02, 0.07);
  }
  // the panes, one to a leaf
  for (let i = 0; i < n; i++) {
    const a = X(i * lw) + fr / 2;
    const c = X((i + 1) * lw) - fr / 2;
    quad(pane, [a, ya, 0.025], [c, ya, 0.025], [c, yb, 0.025], [a, yb, 0.025]);
  }
  const mk = (arr: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    g.computeVertexNormals();
    return g;
  };
  b.group({ at: [xc, y, z], rotY: face === '+z' ? 0 : Math.PI }, () => {
    b.add(mk(pos), timber, { jitter: false });
    b.add(mk(pane), o.backing, { jitter: false });
  });
}

/**
 * A Jiangnan hall: platform, columns, the lintel beams, plastered end and back walls, lattice
 * doors and windows across the front, and the curved roof; optionally an upper storey with a pent
 * eave and fire gables. Built as the carpenter built it, from the ground up.
 */
export function hall(b: Builder, s: HallSpec): HallInfo {
  const I = hallInfo(s);
  const { xs, W, D, y0, zf, zb, zd } = I;
  const [x, z] = s.at;
  const timber = s.timber ?? P.lacquerBrown;
  const plaster = s.wall ?? P.whitewash;
  const r = 0.16;
  const colH = s.colH;
  const pattern = s.pattern ?? 'grid';
  const backing = s.backing ?? P.paperWindow;
  const roofC = s.roof.color ?? P.greyTile;
  const form = s.roof.form ?? 'yingshan';
  const ends = s.ends ?? true;
  const [nMid, nSide] = s.leaves ?? [4, 4];

  // ---- the platform
  const stairs = s.stairs ?? y0 > 0.2;
  if (y0 > 0.02) {
    b.terrace(W + 0.8, D + 0.8, y0, P.jinshanGranite, {
      at: [x, 0, z],
      stairs: stairs ? [{ side: '+z', w: Math.min(3, xs[Math.floor(xs.length / 2)] - xs[Math.floor(xs.length / 2) - 1] - 0.6) }] : [],
      top: tint(P.jinshanGranite, 0.03),
    });
  }

  // ---- columns along the front (the rest stand inside the walls)
  if (s.front !== 'blank') b.pillars(xs, [zf], r, colH, timber, { at: [0, y0, 0], segs: 5 });
  if (s.veranda) b.pillars(xs.slice(1, -1), [zd], r * 0.9, colH, timber, { at: [0, y0, 0], segs: 6, base: null });
  if (s.back === 'open') b.pillars(xs, [zb], r, colH, timber, { at: [0, y0, 0], segs: 6 });
  if (!ends) b.pillars([xs[0], xs[xs.length - 1]], [z], r, colH, timber, { at: [0, y0, 0], segs: 6 });

  // ---- the lintel beams on the column tops, front and back
  const beamH = 0.32;
  b.box(W + 0.3, beamH, 0.26, timber, { at: [x, y0 + colH - beamH, zf] });

  // ---- walls: the ends (unless fire gables stand there) and the back
  const fire = form === 'yingshan' ? s.fire ?? null : null;
  if (ends && !fire) b.sym((sd) => b.box(0.36, colH, D + 0.36, plaster, { at: [x + sd * (W / 2), y0, z] }));
  if (s.back !== 'open') b.box(W + (ends ? 0.0 : 0.3), colH, 0.36, plaster, { at: [x, y0, zb] });
  if (s.back === 'door') {
    const dw = Math.min(1.6, (xs[2] - xs[1]) * 0.4);
    b.panel(dw, 2.2, s.doorColor ?? P.lacquerBlack, { at: [x, y0, zb - 0.18], facing: '-z', depth: 0.05 });
  } else if (s.back === 'windows') {
    for (let i = 0; i < xs.length - 1; i++) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      const ww = Math.min(1.6, (xs[i + 1] - xs[i]) * 0.45);
      leaves(b, cx - ww / 2, cx + ww / 2, y0 + Math.min(colH, s.upper ?? colH) - 1.6, zb - 0.18, 1.0, 1, timber, '-z', { cells: [4, 2], backing });
    }
  }

  // ---- the front
  const lowH = s.upper ?? colH; // height of the ground storey
  const leafH = Math.min(lowH - (s.upper ? 0.35 : beamH + 0.05), 3.3);
  if (s.front === 'blank') {
    b.box(W + (ends ? 0 : 0.3), colH, 0.36, plaster, { at: [x, y0, zf] });
    b.box(W + 0.3, 0.3, 0.1, timber, { at: [x, y0 + colH - 0.32, zf + 0.18] });
  } else if (s.front !== 'open') {
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i] + r * 0.9;
      const x1 = xs[i + 1] - r * 0.9;
      const mid = i === Math.floor((xs.length - 1) / 2);
      if (s.front === 'doors' || mid) {
        leaves(b, x0, x1, y0, zd, leafH, mid ? nMid : nSide, timber, '+z', { lower: 0.36, cells: s.cells, backing });
      } else {
        const sill = 0.9;
        b.box(x1 - x0, sill, 0.22, P.greyBrick, { at: [(x0 + x1) / 2, y0, zd] });
        leaves(b, x0, x1, y0 + sill, zd, leafH - sill, nSide, timber, '+z', { cells: s.cells ? [s.cells[0], Math.max(2, s.cells[1] - 1)] : undefined, backing });
      }
      // the board between the leaves and the beam
      const gap = lowH - leafH - (s.upper ? 0 : beamH);
      if (gap > 0.05) b.box(x1 - x0, gap, 0.1, timber, { at: [(x0 + x1) / 2, y0 + leafH, zd + 0.02] });
    }
    // the veranda's end walls: the side walls carry on to the front columns
  }

  // ---- an upper storey
  if (s.upper) {
    const yU = y0 + s.upper;
    b.box(W + 0.3, 0.3, 0.3, timber, { at: [x, yU - 0.3, zf] });
    if (s.skirt) {
      b.eaveSkirt(W, D, 0.95, 0.5, roofC, { at: [x, yU - 0.1, z], only: ['+z'], sag: 0.3, upturn: 0.25, sweep: 0.5, ridgeColor: P.greyTileLight, segs: 2 });
    }
    const yA = yU + (s.skirt ? 0.45 : 0);
    if (s.upperFront === 'balcony') {
      // an open gallery: a rail between the columns, the doors set back
      b.box(W, 0.08, 0.1, timber, { at: [x, yA + 0.9, zf + 0.05] });
      for (const px of xs) b.box(0.08, 0.9, 0.08, timber, { at: [px, yA, zf + 0.05] });
      for (let i = 0; i < xs.length - 1; i++) leaves(b, xs[i] + r, xs[i + 1] - r, yU, zf - 0.9, colH - s.upper - beamH - 0.05, 2, timber, '+z', { lower: 0.3, cells: [3, 3], backing });
      b.box(W, 0.15, 0.9, timber, { at: [x, yU - 0.15, zf - 0.45] });
    } else {
      for (let i = 0; i < xs.length - 1; i++) {
        const x0 = xs[i] + r * 0.9;
        const x1 = xs[i + 1] - r * 0.9;
        b.box(x1 - x0, yA + 0.8 - yU, 0.14, timber, { at: [(x0 + x1) / 2, yU, zf] });
        const wh = y0 + colH - beamH - (yA + 0.8);
        leaves(b, x0, x1, yA + 0.8, zf, wh, 1, timber, '+z', { cells: [Math.round((x1 - x0) / 0.55), 2], backing });
      }
    }
  }

  // ---- the roof
  b.curvedRoof(W, D, s.roof.rise, roofC, {
    at: [x, y0 + colH, z],
    form,
    overhang: s.roof.overhang ?? 0.7,
    sag: s.roof.sag ?? 0.35,
    upturn: s.roof.upturn ?? 0,
    sweep: s.roof.sweep,
    reach: s.roof.reach,
    ridgeEnds: s.roof.ridgeEnds ?? 'none',
    ridgeColor: P.greyTileLight,
    wall: plaster,
    segs: s.roof.segs ?? 3,
    verge: s.roof.verge,
    gableAt: s.roof.gableAt,
  });
  if (fire) {
    b.sym((sd) =>
      b.stepGable(D, y0 + colH, y0 + colH + s.roof.rise, plaster, {
        at: [x + sd * (W / 2 + 0.03), 0, z],
        facing: sd > 0 ? '+x' : '-x',
        form: fire,
        steps: s.fireSteps ?? 3,
        sag: s.roof.sag ?? 0.35,
        extend: 0.5,
      }),
    );
  }
  b.collider(W + 0.4, D + 0.4, { at: [x, 0, z] });
  return I;
}

// ------------------------------------------------------------------ pavilions and walks

export interface PavilionSpec {
  at: Vec3;
  /** Square or rectangular w × d (sides 4), or a regular polygon `w` across the flats. */
  w: number;
  d?: number;
  sides?: 4 | 6 | 8;
  colH: number;
  rise: number;
  form?: RoofForm;
  upturn?: number;
  overhang?: number;
  timber?: number;
  /** Low seats with curved backs between the columns, except on the side given (the way in). */
  seats?: boolean;
  open?: '+z' | '-z' | '+x' | '-x';
  /** A floor slab under it, this thick. */
  floor?: number;
}

/** An open pavilion (ting): columns, low seats, and a roof with upswept corners. */
export function pavilion(b: Builder, s: PavilionSpec): void {
  const [x, y, z] = s.at;
  const timber = s.timber ?? P.lacquerBrown;
  const sides = s.sides ?? 4;
  const d = s.d ?? s.w;
  const r = 0.11;
  const fl = s.floor ?? 0.25;
  const y1 = y + fl;
  if (sides === 4) {
    if (fl > 0) b.box(s.w + 0.6, fl, d + 0.6, P.jinshanGranite, { at: [x, y, z] });
    const xs = [x - s.w / 2, x + s.w / 2];
    const zs = [z - d / 2, z + d / 2];
    b.pillars(xs, zs, r, s.colH, timber, { at: [0, y1, 0], segs: 6, baseH: 0.12 });
    b.box(s.w + 0.2, 0.22, 0.18, timber, { at: [x, y1 + s.colH - 0.22, zs[1]] });
    b.box(s.w + 0.2, 0.22, 0.18, timber, { at: [x, y1 + s.colH - 0.22, zs[0]] });
    b.box(0.18, 0.22, d + 0.2, timber, { at: [xs[0], y1 + s.colH - 0.22, z] });
    b.box(0.18, 0.22, d + 0.2, timber, { at: [xs[1], y1 + s.colH - 0.22, z] });
    if (s.seats) {
      const seat = (face: '+z' | '-z' | '+x' | '-x') => {
        if (face === s.open) return;
        const alongX = face === '+z' || face === '-z';
        const len = (alongX ? s.w : d) - 0.2;
        const off = alongX ? (face === '+z' ? zs[1] : zs[0]) : face === '+x' ? xs[1] : xs[0];
        if (alongX) {
          b.box(len, 0.45, 0.32, timber, { at: [x, y1, off] });
          b.box(len, 0.06, 0.06, timber, { at: [x, y1 + 0.85, off + (face === '+z' ? 0.12 : -0.12)] });
        } else {
          b.box(0.32, 0.45, len, timber, { at: [off, y1, z] });
          b.box(0.06, 0.06, len, timber, { at: [off + (face === '+x' ? 0.12 : -0.12), y1 + 0.85, z] });
        }
      };
      (['+z', '-z', '+x', '-x'] as const).forEach(seat);
    }
    b.curvedRoof(s.w, d, s.rise, P.greyTile, {
      at: [x, y1 + s.colH, z],
      form: s.form ?? 'pyramid',
      overhang: s.overhang ?? 0.8,
      sag: 0.4,
      upturn: s.upturn ?? 0.8,
      sweep: 0.5,
      ridgeColor: P.greyTileLight,
      ridgeEnds: 'curl',
      wall: timber,
      segs: 3,
      finial: 0.5,
    });
  } else {
    const R = s.w / 2 / Math.cos(Math.PI / sides);
    if (fl > 0) b.cyl(R + 0.35, fl, P.jinshanGranite, { at: [x, y, z], segs: sides, rotY: Math.PI / sides });
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + Math.PI / sides;
      b.cyl(r, s.colH, timber, { at: [x + Math.sin(a) * R, y1, z + Math.cos(a) * R], segs: 5 });
    }
    b.cyl(R + 0.08, 0.22, timber, { at: [x, y1 + s.colH - 0.22, z], segs: sides, rotY: Math.PI / sides });
    if (s.seats) b.cyl(R, 0.45, timber, { at: [x, y1, z], segs: sides, rotY: Math.PI / sides, rTop: R });
    b.curvedRoof(s.w, s.w, s.rise, P.greyTile, {
      at: [x, y1 + s.colH, z],
      form: 'pyramid',
      sides,
      overhang: s.overhang ?? 0.8,
      sag: 0.4,
      upturn: s.upturn ?? 0.7,
      sweep: 0.5,
      ridgeColor: P.greyTileLight,
      segs: 3,
      finial: 0.5,
    });
  }
}

/**
 * A covered walk (lang) against a wall running along Z at `x`, on its -X side: a row of posts, a
 * curved lean-to roof sloping away from the wall, a paved floor. `z0` to `z1`.
 */
export function coveredWalk(b: Builder, x: number, z0: number, z1: number, o: { width?: number; h?: number; timber?: number; side?: 1 | -1 } = {}): void {
  const w = o.width ?? 1.9;
  const h = o.h ?? 2.6;
  const s = o.side ?? -1;
  const timber = o.timber ?? P.lacquerBrown;
  const len = z1 - z0;
  const zc = (z0 + z1) / 2;
  const px = x + s * (0.18 + w);
  b.box(w + 0.1, 0.12, len, P.greyBrick, { at: [x + s * (0.18 + w / 2), 0, zc] });
  const n = Math.max(2, Math.round(len / 2.4));
  for (let i = 0; i <= n; i++) {
    const pz = z0 + (len * i) / n;
    b.box(0.16, h, 0.16, timber, { at: [px, 0.12, pz] });
  }
  b.box(0.14, 0.2, len, timber, { at: [px, 0.12 + h - 0.2, zc] });
  // a low bench rail between the posts
  b.box(0.3, 0.45, len, timber, { at: [px, 0.12, zc] });
  b.eaveSkirt(0.36, len, w + 0.55, 0.75, P.greyTile, { at: [x, 0.12 + h - 0.05, zc], only: [s > 0 ? '+x' : '-x'], sag: 0.3, upturn: 0, segs: 2, ridgeColor: P.greyTileLight });
}

/**
 * A zigzag bridge (quqiao) of granite slabs low over the water, along a list of points (x, z): each
 * leg a slab on stone piers, with a low rail; walkable.
 */
export function zigzagBridge(b: Builder, pts: Pt[], o: { y?: number; w?: number; bed?: number } = {}): void {
  const y = o.y ?? 0.12;
  const w = o.w ?? 1.1;
  const bed = o.bed ?? -1.1;
  const stone = P.jinshanGranite;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const rotY = Math.atan2(x1 - x0, z1 - z0);
    const mid: Vec3 = [(x0 + x1) / 2, y - 0.16, (z0 + z1) / 2];
    b.box(w, 0.16, len + w * 0.5, stone, { at: mid, rotY });
    b.deck(w, len + w * 0.5, y, { at: mid, rotY });
    // a low granite rail on one side
    b.group({ at: mid, rotY }, () => b.box(0.12, 0.35, len + w * 0.3, tint(stone, -0.04), { at: [w / 2 - 0.06, 0.16, 0] }));
  }
  for (const [px, pz] of pts) b.box(0.7, y - 0.16 - bed, 0.7, tint(stone, -0.06), { at: [px, bed, pz] });
}

/** Stepping stones or a slab path between two points, on the ground. */
export function slabPath(b: Builder, from: Pt, to: Pt, o: { w?: number; step?: number; color?: number } = {}): void {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const n = Math.max(1, Math.round(len / (o.step ?? 1.0)));
  const rotY = Math.atan2(to[0] - from[0], to[1] - from[1]);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    b.box(o.w ?? 0.9, 0.06, (len / n) * 0.75, o.color ?? P.jinshanGranite, { at: [from[0] + (to[0] - from[0]) * t, 0, from[1] + (to[1] - from[1]) * t], rotY });
  }
}

/** Paving over a court: a thin floor of grey brick or granite from (x0, z0) to (x1, z1). */
export function paving(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number = P.greyBrick): void {
  b.box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

/** A plain black-lacquered door pair in a wall facing `face`, with a granite frame and step. */
export function door(b: Builder, at: Vec3, face: '+z' | '-z' | '+x' | '-x', w = 1.6, h = 2.3, color: number = P.lacquerBlack): void {
  b.panel(w + 0.36, h + 0.2, P.jinshanGranite, { at, facing: face, depth: 0.05 });
  b.panel(w, h, color, { at: [at[0], at[1], at[2]], facing: face, depth: 0.09 });
  const off: Vec3 = face === '+z' ? [0, 0, 0.35] : face === '-z' ? [0, 0, -0.35] : face === '+x' ? [0.35, 0, 0] : [-0.35, 0, 0];
  const alongX = face === '+z' || face === '-z';
  b.box(alongX ? w + 0.6 : 0.6, 0.15, alongX ? 0.6 : w + 0.6, P.jinshanGranite, { at: [at[0] + off[0], 0, at[2] + off[2]] });
}

/** A well: a granite curb with a stone lid half drawn. */
export function well(b: Builder, x: number, z: number): void {
  b.cyl(0.45, 0.55, P.jinshanGranite, { at: [x, 0, z], segs: 6 });
  b.cyl(0.32, 0.03, P.windowDark, { at: [x, 0.54, z], segs: 6, glow: false });
}

// ------------------------------------------------------------------ the Ming plan (kept by the later stages)

/**
 * The plan of the Ming mansion and garden on the 44 × 50 plot. The house runs up the east side on its
 * axis, behind the street wall at the front (+Z); the garden fills the west; a service lane runs
 * between the halls and the east wall.
 */
export const PLAN = {
  X0: -21.5,
  X1: 21.5,
  Z0: -24.3,
  Z1: 23.9,
  /** The line of the west gables of the halls, and of the wall between house and garden. */
  DIV: 4.6,
  /** The line of the east gables of the halls, and of the wall to the service lane. */
  LANE: 17.8,
  /** Centre line of the halls. */
  AX: 11.2,
  HOUSE_H: 5.0,
  GARDEN_H: 4.2,
};

/** The pond of the Ming garden: an irregular outline with bays and a neck. */
export const POND: Pt[] = [
  [-1.6, 7.6],
  [-5.6, 9.1],
  [-7.6, 9.4],
  [-9.5, 10.6],
  [-11.6, 9.6],
  [-14.2, 9.0],
  [-16.8, 6.2],
  [-17.2, 1.6],
  [-15.2, -2.2],
  [-16.6, -6.2],
  [-13.8, -8.8],
  [-9.2, -8.0],
  [-6.0, -9.4],
  [-2.2, -7.0],
  [-1.0, -2.4],
  [-2.6, 2.4],
];

/** Which parts of the Ming garden a stage keeps. */
export interface GardenParts {
  belvedere?: boolean;
  waterPavilion?: boolean;
  /** The bamboo and the trees of the front of the garden. */
  frontPlanting?: boolean;
  /** The covered walk along the front stretch of the dividing wall. */
  frontWalk?: boolean;
}

/** The west and north garden walls and the garden's stretch of the street wall. */
export function gardenWalls(b: Builder): void {
  const { X0, Z0, Z1, DIV, GARDEN_H } = PLAN;
  wallX(b, X0 - 0.18, DIV - 0.18, Z1, GARDEN_H);
  wallZ(b, Z0, Z1, X0, GARDEN_H);
  wallX(b, X0 - 0.18, DIV - 0.18, Z0, GARDEN_H);
  b.collider(DIV - X0, 0.4, { at: [(X0 + DIV) / 2, 0, Z1] });
  b.collider(0.4, Z1 - Z0, { at: [X0, 0, (Z0 + Z1) / 2] });
  b.collider(DIV - X0, 0.4, { at: [(X0 + DIV) / 2, 0, Z0] });
}

/**
 * The Ming garden: a pond with a rocky edge, a rock "mountain" in two masses with a cleft path and a
 * pavilion on top, a zigzag bridge, a covered walk with leak windows along the house wall, a pine,
 * bamboo, a standing peak, and (unless a later owner built over them) a waterside pavilion and a
 * two-storey belvedere. Everything here uses fixed numbers and its own random stream.
 */
export function mingGarden(b: Builder, keep: GardenParts = {}): void {
  const k = { belvedere: true, waterPavilion: true, frontPlanting: true, frontWalk: true, ...keep };
  const R = rng(1530);
  const { DIV } = PLAN;

  // ---- the pond, dug out of the ground, with Lake Tai rocks round its edge
  pond(b, POND, { depth: 1.1, water: -0.45, rocks: 2.4, seed: 15, rockSize: 1.3 });

  // ---- the rock mountain north of the pond: two masses with a cleft between them
  const mass = (cx: number, cz: number, rx: number, rz: number, top: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + R() * 0.4;
      const rr = 0.55 + R() * 0.4;
      const r = 0.7 + R() * 0.5;
      rock(b, [cx + Math.cos(a) * rx * rr, r * 0.45, cz + Math.sin(a) * rz * rr], r, [1.2, 0.9 + R() * 0.5, 1.0], R() * 6.28, tint(P.taihuStone, (R() - 0.5) * 0.1));
    }
    // the core and the upper heap
    rock(b, [cx, top * 0.35, cz], Math.min(rx, rz) * 0.85, [rx / Math.min(rx, rz), (top * 0.75) / Math.min(rx, rz), rz / Math.min(rx, rz)], R() * 6.28, tint(P.taihuStone, -0.03));
    for (let i = 0; i < 4; i++) {
      const a = R() * 6.28;
      rock(b, [cx + Math.cos(a) * rx * 0.35, top * (0.55 + R() * 0.2), cz + Math.sin(a) * rz * 0.35], 0.7 + R() * 0.35, [1.1, 1.3 + R() * 0.5, 0.9], R() * 6.28, tint(P.taihuStone, (R() - 0.5) * 0.1));
    }
  };
  mass(-12.4, -13.0, 3.4, 2.6, 3.0, 7);
  mass(-4.6, -13.4, 2.8, 2.4, 2.4, 6);
  b.collider(6.4, 4.8, { at: [-12.4, 0, -13.0] });
  b.collider(4.4, 4.0, { at: [-4.6, 0, -13.4] });
  // the cleft path between them, and a slab bridge over its narrowest point
  slabPath(b, [-8.4, -9.4], [-8.6, -17.6], { w: 1.0, step: 0.8 });
  b.box(1.4, 0.2, 2.4, tint(P.taihuStone, -0.05), { at: [-8.5, 2.0, -13.2] });
  // the pavilion on the east mass, reached by rough steps
  // the stone core under the pavilion
  b.solid(() => {
    b.box(2.6, 2.1, 2.6, tint(P.taihuStone, -0.06), { at: [-4.6, 0, -13.6] });
  });
  pavilion(b, { at: [-4.6, 2.1, -13.6], w: 2.2, sides: 6, colH: 2.3, rise: 1.5, upturn: 0.6, overhang: 0.7, floor: 0.12, seats: true });
  b.solid(() => {
    for (let i = 0; i < 4; i++) b.box(1.0, 0.35 + i * 0.42, 0.5, tint(P.taihuStone, -0.03), { at: [-6.3 + i * 0.1, 0, -11.6 + i * 0.25] });
  });
  pine(b, -12.6, 2.6, -13.2, 5.2, 7);
  bamboo(b, -16.6, -12.6, 1.3, 1.6, 8, 21, 5.0);

  // ---- the zigzag bridge over the east of the pond
  zigzagBridge(b, [
    [-3.2, 9.6],
    [-5.0, 5.8],
    [-3.2, 2.2],
    [-5.4, -1.4],
    [-3.6, -5.0],
    [-4.8, -9.8],
  ]);

  // ---- the covered walk along the house wall, with its paved terrace by the moon gate
  coveredWalk(b, DIV, -16.0, 3.6);
  if (k.frontWalk) coveredWalk(b, DIV, 9.2, 18.4);
  paving(b, 1.2, DIV - 0.2, 4.4, 8.4, P.jinshanGranite);
  slabPath(b, [1.0, 7.2], [-2.6, 9.4], { w: 1.0 });

  // ---- a standing peak of Lake Tai stone where the moon gate opens on the garden
  peak(b, 0.2, 12.4, 3.6, 31);

  // ---- the waterside pavilion on the south bank, half over the pond
  if (k.waterPavilion) {
    const px = -9.5;
    const pz = 11.2;
    for (const [dx, dz] of [[-2.2, -1.5], [2.2, -1.5], [0, -1.5], [-2.2, 1.5], [2.2, 1.5]]) {
      b.box(0.5, 1.3, 0.5, P.jinshanGranite, { at: [px + dx, -1.1, pz + dz] });
    }
    b.box(5.6, 0.25, 4.0, P.jinshanGranite, { at: [px, 0.2, pz] });
    b.deck(5.6, 4.0, 0.45, { at: [px, 0, pz] });
    b.pillars([px - 2.5, px - 0.8, px + 0.8, px + 2.5], [pz - 1.7, pz + 1.7], 0.11, 2.8, P.lacquerBrown, { at: [0, 0.45, 0], segs: 6, baseH: 0.12 });
    // lattice on the landward side, seats with curved backs over the water
    for (const lx of [-0.4, 0.4]) {
      b.lattice(0.76, 2.3, P.lacquerBrown, { at: [px + lx, 0.45, pz + 1.7], facing: '+z', pattern: 'grid', cells: [3, 5], lower: 0.35 });
    }
    b.sym((s) => b.box(1.5, 2.3, 0.12, P.whitewash, { at: [px + s * 1.65, 0.45, pz + 1.7] }));
    b.box(5.0, 0.45, 0.3, P.lacquerBrown, { at: [px, 0.45, pz - 1.7] });
    b.box(5.0, 0.06, 0.06, P.lacquerBrown, { at: [px, 1.3, pz - 1.9] });
    b.sym((s) => b.box(0.3, 0.45, 3.2, P.lacquerBrown, { at: [px + s * 2.5, 0.45, pz] }));
    b.box(5.3, 0.24, 0.2, P.lacquerBrown, { at: [px, 0.45 + 2.8 - 0.24, pz - 1.7] });
    b.curvedRoof(5.0, 3.4, 1.9, P.greyTile, {
      at: [px, 0.45 + 2.8, pz],
      form: 'xieshan',
      overhang: 0.9,
      sag: 0.42,
      upturn: 0.95,
      sweep: 0.5,
      ridgeColor: P.greyTileLight,
      ridgeEnds: 'curl',
      wall: P.whitewash,
      segs: 3,
    });
    slabPath(b, [px, 13.4], [px + 2.0, 17.0], { w: 1.0 });
  }

  // ---- the two-storey belvedere in the north-west corner, looking over the mountain to the pond
  if (k.belvedere) {
    hall(b, {
      at: [-16.0, -20.0],
      bays: [2.3, 3.0, 2.3],
      depth: 4.4,
      base: 0.45,
      colH: 6.2,
      upper: 3.2,
      roof: { form: 'xieshan', rise: 2.0, overhang: 0.85, sag: 0.42, upturn: 1.0, sweep: 0.5, ridgeEnds: 'curl' },
      front: 'doors',
      back: 'blank',
      leaves: [4, 2],
      cells: [2, 4],
      upperFront: 'balcony',
      skirt: true,
      pattern: 'grid',
    });
  }

  // ---- planting
  willow(b, -15.4, 9.8, 6.0);
  broadTree(b, -18.6, 0, -4.2, 7.0, mix(P.leaf, P.leafAutumn, 0.35));
  bamboo(b, 1.6, -19.6, 1.2, 1.6, 7, 23, 5.0);
  if (k.frontPlanting) {
    bamboo(b, -18.4, 18.6, 2.0, 3.6, 14, 25, 6.0);
    broadTree(b, -3.6, 0, 17.4, 6.0, P.leaf);
    bamboo(b, -12.6, 21.4, 2.6, 1.2, 9, 27, 5.0);
  }
}

/** The wall between house and garden along the courts, with the moon gate and leak windows. */
export function dividingWall(b: Builder, courts: [number, number][], gate: [number, number]): void {
  const { DIV, HOUSE_H } = PLAN;
  let seed = 2;
  for (const [z0, z1] of courts) {
    if (z0 <= gate[0] && gate[1] <= z1) {
      // the moon gate fills the middle of this court's stretch
      wallZ(b, z0, gate[0], DIV, HOUSE_H);
      wallZ(b, gate[1], z1, DIV, HOUSE_H);
      b.moonGate(gate[1] - gate[0], HOUSE_H, 0.36, P.whitewash, { at: [DIV, 0, (gate[0] + gate[1]) / 2], facing: '-x', open: 2.3, surround: P.greyBrick, coping: P.greyTile });
      continue;
    }
    const len = z1 - z0;
    const n = Math.max(1, Math.floor(len / 3.4));
    const wins: LeakWindow[] = [];
    const pats: LeakWindow['pattern'][] = ['ice', 'diamond', 'grid', 'diamond'];
    for (let i = 0; i < n; i++) {
      const p = pats[(seed + i) % pats.length];
      const circle = (seed + i) % 3 === 0;
      wins.push({ at: z0 + (len * (i + 0.5)) / n, w: circle ? 1.1 : 1.3, h: 1.1, y: 1.3, pattern: p, shape: circle ? 'circle' : 'rect', cells: circle ? [3, 3] : [3, 3], seed: seed + i });
    }
    seed += n;
    leakWallZ(b, z0, z1, DIV, HOUSE_H, wins);
    b.collider(0.4, len, { at: [DIV, 0, (z0 + z1) / 2] });
  }
}

// ------------------------------------------------------------------ the Qing merchant's house (kept in part by the silk magnate)

/**
 * A carved brick gate-tower (menlou) in a cross wall along X at z, its carved face towards `face`:
 * a stone-framed doorway, and over it a brick front of mouldings, a frieze, an inscribed board, a
 * row of brick bracket sets and a small tiled roof with upturned corners. The wall either side runs
 * from x0 to x1, `h` high.
 */
export function menlouWall(b: Builder, x0: number, x1: number, z: number, h: number, xc: number, face: '+z' | '-z'): void {
  const dw = 1.5;
  const dh = 2.5;
  const fw = 3.6;
  const s = face === '+z' ? 1 : -1;
  wallX(b, x0, xc - dw / 2, z, h);
  wallX(b, xc + dw / 2, x1, z, h);
  b.box(dw, h - dh, 0.36, P.whitewash, { at: [xc, dh, z] });
  b.collider(xc - dw / 2 - x0, 0.4, { at: [(x0 + xc - dw / 2) / 2, 0, z] });
  b.collider(x1 - xc - dw / 2, 0.4, { at: [(x1 + xc + dw / 2) / 2, 0, z] });
  const zf = z + s * 0.18;
  // the granite door frame and threshold, on both faces
  for (const sd of [1, -1]) {
    const f = sd > 0 ? '+z' : '-z';
    b.panel(dw + 0.4, dh + 0.2, P.jinshanGranite, { at: [xc, 0, z + sd * 0.18], facing: f, shape: 'rect', depth: 0.04 });
  }
  b.box(dw, 0.12, 0.6, P.jinshanGranite, { at: [xc, 0, z] });
  // the carved brick front: a lintel moulding, a frieze, the inscribed board between pilasters,
  // a cornice, a row of brick brackets and a little tiled roof with upturned ends
  const yb = dh + 0.25;
  const out = (d: number) => zf + s * d;
  b.box(fw, 2.3, 0.22, P.greyBrick, { at: [xc, yb, out(0.11)] });
  b.box(fw + 0.3, 0.14, 0.4, tint(P.greyBrick, 0.04), { at: [xc, yb, out(0.2)] });
  b.box(fw + 0.2, 0.12, 0.34, tint(P.greyBrick, 0.04), { at: [xc, yb + 0.62, out(0.17)] });
  b.box(fw + 0.4, 0.14, 0.44, tint(P.greyBrick, 0.04), { at: [xc, yb + 1.62, out(0.22)] });
  b.panel(1.6, 0.6, tint(P.greyBrick, -0.07), { at: [xc, yb + 0.86, out(0.22)], facing: face, depth: 0.05 });
  b.panel(1.1, 0.12, tint(P.greyBrick, 0.1), { at: [xc, yb + 1.1, out(0.27)], facing: face, depth: 0.02 });
  b.sym((sd) => b.box(0.24, 2.3, 0.32, tint(P.greyBrick, 0.02), { at: [xc + sd * (fw / 2 - 0.12), yb, out(0.16)] }));
  b.panel(fw - 0.6, 0.36, tint(P.greyBrick, -0.04), { at: [xc, yb + 0.18, out(0.22)], facing: face, depth: 0.04 });
  for (let i = 0; i < 7; i++) b.box(0.16, 0.22, 0.3, tint(P.greyBrick, 0.05), { at: [xc - fw / 2 + 0.3 + (i * (fw - 0.6)) / 6, yb + 1.76, out(0.2)] });
  b.coping(fw + 0.5, 0.9, P.greyTile, { at: [xc, yb + 1.98, out(0.25)], overhang: 0.2, rise: 0.36, ridge: P.greyTileLight });
}

/** The halls and walls of the Qing merchant's house as far back as the second gate-tower (z = -4.8). */
export const MERCHANT = {
  BAYS: [4.0, 5.2, 4.0],
  /** Courts (z ranges) along the dividing wall and the lane in the front part of the house. */
  FRONT_COURTS: [
    [16.4, 19.6],
    [4.8, 9.6],
  ] as [number, number][],
  /** The two gate-tower walls. */
  WALL_A: 9.6,
  WALL_B: -4.8,
  GATE: [5.4, 9.0] as [number, number],
};

/**
 * The front of the merchant's house: gate-room on the street, sedan hall, the first carved
 * gate-tower, the main hall with tall stepped gables, the second gate-tower behind it; the street
 * walls, the lane and the east wall.
 */
export function merchantFront(b: Builder): void {
  const { AX, DIV, LANE, X1, Z0, Z1, HOUSE_H } = PLAN;
  const timber = P.lacquerBrown;
  const bays3 = MERCHANT.BAYS;
  const gate = hall(b, {
    at: [AX, 21.75],
    bays: bays3,
    depth: 4.3,
    base: 0.15,
    colH: 4.0,
    roof: { rise: 1.9, overhang: 0.7, sag: 0.4, segs: 2 },
    front: 'blank',
    back: 'open',
    timber,
  });
  door(b, [AX, 0, gate.zf + 0.18], '+z', 1.8, 2.6);
  // drum-shaped stones either side of the gate, and a lintel with two door bosses
  b.sym((s) => b.cyl(0.32, 0.75, P.jinshanGranite, { at: [AX + s * 1.3, 0.15, gate.zf + 0.45], segs: 6 }));
  b.box(3.0, 0.3, 0.2, P.jinshanGranite, { at: [AX, 2.95, gate.zf + 0.26] });
  hall(b, {
    at: [AX, 13.6],
    bays: bays3,
    depth: 5.6,
    base: 0.3,
    colH: 4.1,
    roof: { rise: 2.3, overhang: 0.75, sag: 0.42, segs: 2 },
    front: 'mixed',
    back: 'door',
    leaves: [2, 2],
    cells: [2, 4],
    timber,
  });
  menlouWall(b, DIV + 0.18, LANE - 0.18, MERCHANT.WALL_A, 5.4, AX, '-z');
  hall(b, {
    at: [AX, 0.6],
    bays: bays3,
    depth: 8.4,
    base: 0.6,
    colH: 4.9,
    veranda: 1.5,
    roof: { rise: 3.3, overhang: 0.9, sag: 0.45, upturn: 0.25, sweep: 0.45, segs: 2 },
    front: 'doors',
    back: 'door',
    fire: 'horse',
    fireSteps: 3,
    leaves: [4, 2],
    cells: [2, 4],
    timber,
    backing: P.shellWindow,
  });
  menlouWall(b, DIV + 0.18, LANE - 0.18, MERCHANT.WALL_B, 5.4, AX, '-z');
  // the street front of the lane, the east wall and the lane walls of the front courts
  wallX(b, LANE, X1 + 0.18, Z1, HOUSE_H);
  door(b, [19.6, 0, Z1 + 0.18], '+z', 1.0, 2.1);
  wallZ(b, Z0, Z1, X1, HOUSE_H);
  b.collider(X1 - LANE, 0.4, { at: [(X1 + LANE) / 2, 0, Z1] });
  b.collider(0.4, Z1 - Z0, { at: [X1, 0, (Z0 + Z1) / 2] });
  for (const [z0, z1] of [[16.4, 19.6], [4.8, 10.8], [-4.8, -3.6]] as [number, number][]) {
    wallZ(b, z0, z1, LANE, HOUSE_H);
    b.collider(0.4, z1 - z0, { at: [LANE, 0, (z0 + z1) / 2] });
  }
  b.panel(1.0, 2.1, P.lacquerBlack, { at: [LANE - 0.18, 0, 18.0], facing: '-x' });
  b.panel(1.0, 2.1, P.lacquerBlack, { at: [LANE - 0.18, 0, 7.0], facing: '-x' });
  dividingWall(b, [[16.4, 19.6], [4.8, 10.8], [-4.8, -3.6]], MERCHANT.GATE);
  for (const [z0, z1] of [[16.6, 19.4], [5.0, 9.4]] as [number, number][]) paving(b, DIV + 0.18, LANE - 0.18, z0, z1);
  well(b, 19.6, 2.0);
}

/**
 * The family theatre on the front of the old garden ground: a stage facing north across a small
 * court to a flower hall, whose back looks over the pond; walls closing the court from the garden.
 */
export function theatreCourt(b: Builder): void {
  const timber = P.lacquerBrown;
  const x = -9.5;
  // the flower hall, open on all four sides, its back to the pond
  hall(b, {
    at: [x, 13.3],
    bays: [2.6, 3.4, 2.6],
    depth: 4.4,
    base: 0.45,
    colH: 3.6,
    roof: { form: 'xieshan', rise: 2.0, overhang: 0.85, sag: 0.42, upturn: 0.9, sweep: 0.5, ridgeEnds: 'curl', segs: 2 },
    front: 'open',
    back: 'open',
    ends: false,
    timber,
  });
  // an open "four-sided hall": seats with curved backs between the columns, facing the stage and the pond
  b.box(8.2, 0.45, 0.3, timber, { at: [x, 0.45, 11.1] });
  // the stage on its platform, open to the north
  const sz = 20.6;
  b.terrace(5.0, 4.6, 1.1, P.jinshanGranite, { at: [x, 0, sz], top: P.lacquerBrown });
  b.pillars([x - 2.1, x + 2.1], [sz - 1.9, sz + 1.9], 0.13, 3.0, P.lacquerRed, { at: [0, 1.1, 0], segs: 6, base: null });
  b.box(4.4, 3.0, 0.2, P.whitewash, { at: [x, 1.1, sz + 1.9] });
  b.sym((s) => b.panel(0.9, 2.0, P.lacquerRed, { at: [x + s * 1.2, 1.1, sz + 1.78], facing: '-z', depth: 0.05 }));
  b.panel(1.6, 1.1, tint(P.lacquerRed, -0.1), { at: [x, 2.3, sz + 1.78], facing: '-z', depth: 0.05 });
  b.box(4.6, 0.36, 0.22, P.lacquerRed, { at: [x, 3.75, sz - 1.9] });
  b.box(4.4, 0.32, 0.08, P.gold, { at: [x, 3.6, sz - 2.02] });
  b.box(4.2, 0.4, 0.1, timber, { at: [x, 1.1, sz - 2.25] });
  b.curvedRoof(4.2, 3.8, 1.9, P.greyTile, {
    at: [x, 4.1, sz],
    form: 'xieshan',
    overhang: 0.85,
    sag: 0.42,
    upturn: 1.0,
    sweep: 0.5,
    ridgeColor: P.greyTileLight,
    ridgeEnds: 'curl',
    wall: P.whitewash,
    segs: 2,
  });
  b.collider(5.0, 4.6, { at: [x, 0, sz] });
  // the walls closing the theatre court from the rest of the garden
  wallZ(b, 11.0, PLAN.Z1, -15.6, 3.6);
  wallZ(b, 11.0, 14.8, -3.4, 3.6);
  wallZ(b, 18.0, PLAN.Z1, -3.4, 3.6);
  wallX(b, -15.6, -13.9, 11.0, 3.6);
  wallX(b, -5.1, -3.4, 11.0, 3.6);
  b.moonGate(3.2, 3.6, 0.36, P.whitewash, { at: [-3.4, 0, 16.4], facing: '+x', shape: 'vase', open: 1.1, openH: 2.2, coping: P.greyTile });
  b.collider(0.4, PLAN.Z1 - 11, { at: [-15.6, 0, (11 + PLAN.Z1) / 2] });
  paving(b, -15.4, -3.6, 15.6, 18.2, P.jinshanGranite);
}

// ---------------------------------------------------------------------------------------------
// Early halls (Han, Jin): a plain timber-framed hall on a low platform, built facing +z in its own
// frame and turned into place, with an optional open veranda of posts, a door, barred windows and
// a straight or gently curved roof.

export interface PlainHallSpec {
  at: Pt;
  /** Turn about Y (0: the front faces +z). */
  rotY?: number;
  /** Width and depth of the walled body. */
  w: number;
  d: number;
  /** Wall height above the platform. */
  h: number;
  base?: number;
  baseColor?: number;
  /** Depth of an open veranda in front of the body (0 for none). */
  veranda?: number;
  /** Posts across the front (corners included). */
  posts?: number;
  rise: number;
  form?: RoofForm;
  sag?: number;
  upturn?: number;
  overhang?: number;
  ridgeEnds?: RidgeEnd;
  wall?: number;
  timber?: number;
  roof?: number;
  /** A door in the middle of the front (default true). */
  door?: boolean;
  /** Windows of plain upright bars either side of the door. */
  windows?: number;
  /** Bamboo blinds rolled half down between the veranda posts. */
  blinds?: boolean;
}

export function plainHall(b: Builder, s: PlainHallSpec): void {
  const base = s.base ?? 0.3;
  const v = s.veranda ?? 0;
  const timber = s.timber ?? P.tungOilWood;
  const wall = s.wall ?? P.whitewash;
  const D = s.d + v;
  const zf = (s.d - v) / 2; // front of the walled body
  const zv = D / 2; // front of the veranda
  const n = s.posts ?? 4;
  b.group({ at: [s.at[0], 0, s.at[1]], rotY: s.rotY ?? 0 }, () => {
    b.box(s.w + 0.6, base, D + 0.6, s.baseColor ?? P.rammedEarth, { at: [0, 0, 0] });
    b.box(s.w, s.h, s.d, wall, { at: [0, base, -v / 2] });
    // posts and a lintel across the front
    for (let i = 0; i < n; i++) {
      const px = -s.w / 2 + 0.12 + (i * (s.w - 0.24)) / (n - 1);
      b.box(0.24, s.h, 0.24, timber, { at: [px, base, (v > 0 ? zv : zf) - 0.1] });
    }
    b.box(s.w + 0.1, 0.3, 0.26, timber, { at: [0, base + s.h - 0.3, (v > 0 ? zv : zf) - 0.1] });
    if (s.door ?? true) b.panel(1.5, Math.min(2.3, s.h - 0.4), timber, { at: [0, base, zf], facing: '+z', depth: 0.06 });
    const nw = s.windows ?? 0;
    for (let i = 0; i < nw; i++) {
      const off = 1.6 + ((i + 0.5) * (s.w / 2 - 2.0)) / nw;
      for (const sd of [-1, 1]) b.window(1.1, 0.9, { at: [sd * off, base + 1.1, zf], facing: '+z', frame: timber, glass: P.paperWindow, bars: [5, 1], border: 0.08 });
    }
    if (s.blinds && v > 0) {
      for (let i = 0; i < n - 1; i++) {
        const x0 = -s.w / 2 + 0.12 + (i * (s.w - 0.24)) / (n - 1);
        const x1 = -s.w / 2 + 0.12 + ((i + 1) * (s.w - 0.24)) / (n - 1);
        if (i === Math.floor((n - 1) / 2)) continue;
        b.box(x1 - x0 - 0.3, 1.0, 0.03, P.bamboo, { at: [(x0 + x1) / 2, base + s.h - 1.3, zv - 0.1] });
      }
    }
    b.curvedRoof(s.w, D, s.rise, s.roof ?? P.greyTile, {
      at: [0, base + s.h, 0],
      form: s.form ?? 'xuanshan',
      overhang: s.overhang ?? 0.9,
      sag: s.sag ?? 0,
      upturn: s.upturn ?? 0,
      ridgeEnds: s.ridgeEnds ?? 'none',
      ridge: 'x',
      wall,
      segs: 2,
    });
  });
  b.collider(s.w, D, { at: [s.at[0], 0, s.at[1]], rotY: s.rotY ?? 0 });
  if (v > 0) {
    // the veranda floor: decks do not follow a group, so it is placed in the building's own frame
    const r = s.rotY ?? 0;
    const lz = zf + v / 2;
    b.deck(s.w, v, base, { at: [s.at[0] + lz * Math.sin(r), 0, s.at[1] + lz * Math.cos(r)], rotY: r });
  }
}
