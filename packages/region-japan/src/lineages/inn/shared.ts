import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type CurvedRoofOpts, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the inn lineage: cheap sliding screens and glazed sashes, board and pantile
 * roofs, storehouses, lanterns, signs without writing, the lake's edge, and the things that stood
 * about an inn (horses, a palanquin, a rickshaw, straw hats).
 */

/** Collects flat quads and raised slabs, to be added as one piece. */
export class Quads {
  private p: number[] = [];
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): this {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
    return this;
  }
  /** A rectangle in the XY plane, facing +Z. */
  rect(x0: number, x1: number, y0: number, y1: number, z: number): this {
    return this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  }
  /** A box; `back` false leaves off its -Z face. */
  slab(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, back = true): this {
    this.rect(x0, x1, y0, y1, z1);
    if (back) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    return this;
  }
  /** An octahedral pebble. */
  stone(x: number, y: number, z: number, r: number): this {
    const T: Vec3 = [x, y + r * 0.7, z];
    const ring: Vec3[] = [[x + r, y, z], [x, y, z + r * 0.8], [x - r, y, z], [x, y, z - r * 0.8]];
    for (let i = 0; i < 4; i++) this.p.push(...ring[i], ...ring[(i + 1) % 4].map((v) => v) as Vec3, ...T);
    return this;
  }
  get empty(): boolean {
    return !this.p.length;
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    return g;
  }
}

export interface ScreenOpts {
  /** Number of sliding leaves (default one per 0.95 m). */
  leaves?: number;
  /** Panes in each leaf, across and up (default [2, 5]; glazed sashes [2, 3], fine shop lattice [7, 1]). */
  cells?: [number, number];
  /** Share of the height closed with board at the foot (default 0). */
  lower?: number;
  /** What is behind the bars (default paper). */
  pane?: number;
  bar?: number;
  glass?: boolean;
  /** Leaves left out (slid open), dark behind. */
  open?: number[];
}

/**
 * A run of sliding screens w × h on a surface: one flat pane to a leaf with thin bars in front. It
 * costs a sixth of `b.lattice` a leaf. `at` is the bottom centre on the surface.
 */
export function screens(b: Builder, w: number, h: number, frame: number, at: Vec3, facing: Facing, o: ScreenOpts = {}): void {
  const n = o.leaves ?? Math.max(1, Math.round(w / 0.95));
  const [cx, cy] = o.cells ?? [2, 5];
  const lw = w / n;
  const lo = (o.lower ?? 0) * h;
  const t = o.bar ?? 0.03;
  const pane = new Quads();
  const bars = new Quads();
  const dark = new Quads();
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + i * lw;
    const x1 = x0 + lw;
    if (o.open?.includes(i)) {
      dark.rect(x0, x1, 0, h, 0.02);
      continue;
    }
    pane.rect(x0 + 0.02, x1 - 0.02, lo, h, 0.03);
    if (lo) bars.rect(x0, x1, 0, lo, 0.05);
    bars.rect(x0, x0 + 0.05, 0, h, 0.06).rect(x1 - 0.05, x1, 0, h, 0.06);
    bars.rect(x0, x1, h - 0.06, h, 0.06).rect(x0, x1, lo, lo + 0.06, 0.06);
    for (let k = 1; k < cx; k++) {
      const x = x0 + (lw * k) / cx;
      bars.rect(x - t / 2, x + t / 2, lo, h, 0.055);
    }
    for (let k = 1; k < cy; k++) {
      const y = lo + ((h - lo) * k) / cy;
      bars.rect(x0, x1, y - t / 2, y + t / 2, 0.055);
    }
  }
  b.group({ at, rotY: facingAngle(facing) }, () => {
    if (!pane.empty) b.add(pane.geometry(), o.pane ?? P.shojiPaper, { jitter: false, mat: o.glass ? 'glass' : 'matte' });
    if (!bars.empty) b.add(bars.geometry(), frame, { jitter: false });
    if (!dark.empty) b.add(dark.geometry(), P.black, { jitter: false });
  });
}

/** Exposed posts and rails on a wall w × h: posts at the `xs`, rails at the heights `ys` (their middles). */
export function posts(b: Builder, xs: number[], h: number, color: number, at: Vec3, facing: Facing, o: { ys?: number[]; t?: number; depth?: number } = {}): void {
  const t = o.t ?? 0.13;
  const dp = o.depth ?? 0.05;
  const q = new Quads();
  for (const x of xs) q.slab(x - t / 2, x + t / 2, 0, h, -0.02, dp, false);
  const lo = Math.min(...xs) - t / 2;
  const hi = Math.max(...xs) + t / 2;
  for (const y of o.ys ?? []) q.slab(lo, hi, y - t / 2, y + t / 2, -0.02, dp - 0.008, false);
  b.group({ at, rotY: facingAngle(facing) }, () => b.add(q.geometry(), color, { jitter: false }));
}

/** A railing w long on a line: posts, a top rail that runs on a little, and `rails` lower ones. Its foot is at `at`. */
export function railing(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, o: { rails?: number; spacing?: number; balusters?: boolean } = {}): void {
  const q = new Quads();
  const n = Math.max(1, Math.round(w / (o.spacing ?? 1.6)));
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w * i) / n;
    q.slab(x - 0.04, x + 0.04, 0, h, -0.04, 0.04);
  }
  q.slab(-w / 2 - 0.12, w / 2 + 0.12, h - 0.06, h + 0.01, -0.05, 0.05);
  const r = o.rails ?? 2;
  for (let i = 0; i < r; i++) {
    const y = 0.06 + ((h - 0.1) * i) / r;
    q.slab(-w / 2, w / 2, y, y + 0.045, -0.025, 0.025);
  }
  if (o.balusters) {
    const m = Math.round(w / 0.22);
    for (let i = 1; i < m; i++) q.rect(-w / 2 + (w * i) / m - 0.02, -w / 2 + (w * i) / m + 0.02, 0.06, h - 0.05, 0);
  }
  b.group({ at, rotY: facingAngle(facing) }, () => b.add(q.geometry(), color, { jitter: false }));
}

/**
 * A roof of boards held down by battens and stones over a w × d rectangle, its ridge along X (or Z).
 * `stones` false leaves the stones off (an official hall, boards nailed down).
 */
export function boardRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: { ridge?: 'x' | 'z'; overhang?: number; stones?: boolean; wall?: number; color?: number } = {}): void {
  const ov = o.overhang ?? 0.7;
  const col = o.color ?? P.kokera;
  const [L, S] = o.ridge === 'z' ? [d, w] : [w, d];
  b.group({ at, rotY: o.ridge === 'z' ? Math.PI / 2 : 0 }, () => {
    const t = 0.1;
    b.gable(L, S, h, col, { overhang: ov, thick: t, wall: o.wall });
    const half = S / 2;
    const tv = (t * Math.hypot(half, h)) / half;
    const run = half + ov;
    const X = L / 2 + ov;
    const y = (z: number) => h + tv - (Math.abs(z) * h) / half;
    const bat = new Quads();
    const st = new Quads();
    const rows = Math.max(3, Math.round(run / 0.95));
    for (const s of [1, -1]) {
      for (let i = 0; i < rows; i++) {
        const z = s * (0.25 + ((run - 0.45) * i) / (rows - 1));
        bat.slab(-X, X, y(z) - 0.03, y(z) + 0.05, z - 0.045, z + 0.045);
        if (o.stones === false) continue;
        const n = Math.round((2 * X) / 1.15);
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5 + (i % 2 ? 0.25 : -0.2)) / n;
          st.stone(-X + 2 * X * u, y(z) + 0.05, z - s * 0.03, 0.13 + ((k * 7 + i * 5) % 4) * 0.018);
        }
      }
    }
    b.add(bat.geometry(), P.sugiBoard);
    if (!st.empty) b.add(st.geometry(), P.ishigaki);
    b.box(2 * X, 0.08, 0.5, tint(P.sugiBoard, -0.04), { at: [0, h + tv - 0.05, 0] });
  });
}

/** A plain pantile gable roof (sangawara) with a slight bulge, as on town houses. */
export function tileRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: CurvedRoofOpts & { color?: number } = {}): void {
  b.curvedRoof(w, d, h, o.color ?? P.ibushiTile, {
    at,
    form: 'xuanshan',
    mukuri: 0.06,
    overhang: 0.75,
    verge: 0.35,
    thick: 0.13,
    segs: 3,
    ridgeEnds: 'oni',
    ridgeH: 0.3,
    ridgeW: 0.24,
    ridgeColor: P.ibushiTileOld,
    ...o,
  });
}

export interface PlainRoofOpts {
  ridge?: 'x' | 'z';
  overhang?: number;
  verge?: number;
  color?: number;
  ridgeColor?: number;
  /** Colour of the gable triangles. */
  wall?: number;
  /** Bulge (above 0) or sink (below 0) of the slopes at the middle, in metres. */
  bulge?: number;
  thick?: number;
  ridgeH?: number;
}

/**
 * A gable roof for wings and outbuildings at a tenth of the cost of `curvedRoof`: two facets to a
 * slope, a box ridge with an end tile. About 70 triangles.
 */
export function plainRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: PlainRoofOpts = {}): void {
  const alongZ = o.ridge === 'z';
  const [L, S] = alongZ ? [d, w] : [w, d];
  const ov = o.overhang ?? 0.6;
  const col = o.color ?? P.ibushiTile;
  const rc = o.ridgeColor ?? P.ibushiTileOld;
  const t = o.thick ?? 0.14;
  const c = S / 2;
  const e = c + ov;
  const drop = (ov * h) / c * 0.8;
  const k = o.bulge ?? 0.06;
  const X = L / 2 + (o.verge ?? 0.35);
  const rh = o.ridgeH ?? 0.26;
  b.group({ at, rotY: (alongZ ? Math.PI / 2 : 0) + Math.PI / 2 }, () => {
    // section in XY, run along Z
    const top: [number, number][] = [[e, -drop + t], [e * 0.5, (h - drop) / 2 + t + k], [0, h + t], [-e * 0.5, (h - drop) / 2 + t + k], [-e, -drop + t]];
    b.extrude([[-e, -drop], [0, h - 0.02], [e, -drop], ...top], X * 2, col);
    if (o.wall !== undefined) b.extrude([[-c, -0.05], [c, -0.05], [0, h - 0.02]], L, o.wall);
    b.box(0.24, rh, X * 2 - 0.1, rc, { at: [0, h + t - 0.05, 0] });
    b.sym((s) => b.box(0.36, rh + 0.22, 0.1, rc, { at: [0, h + t - 0.12, s * (X - 0.04)] }));
  });
}

/** A lean-to roof along a wall: w along the wall, falling h over depth d. `at` is the middle of its top edge on the wall. */
export function pent(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, facing: Facing, o: { under?: number; thick?: number } = {}): void {
  const t = o.thick ?? 0.1;
  b.group({ at, rotY: facingAngle(facing) }, () => {
    const X = w / 2;
    const q = new Quads();
    q.quad([-X, -h + t, d], [X, -h + t, d], [X, t, 0], [-X, t, 0]);
    q.quad([-X, -h, d], [X, -h, d], [X, -h + t, d], [-X, -h + t, d]);
    for (const s of [X, -X]) q.quad([s, 0, 0], [s, -h, d], [s, -h + t, d], [s, t, 0]);
    b.add(q.geometry(), color);
    b.add(new Quads().quad([-X, 0, 0], [X, 0, 0], [X, -h, d], [-X, -h, d]).geometry(), o.under ?? P.sugiBoard);
    b.box(w, 0.12, 0.16, tint(color, -0.08), { at: [0, t - 0.02, 0.06] });
  });
}

/** A low plastered window with thick upright bars (mushiko-mado), about 30 triangles. */
export function slotWindow(b: Builder, w: number, h: number, at: Vec3, facing: Facing, color: number = P.shikkui): void {
  const q = new Quads();
  const n = Math.round(w / 0.17);
  for (let i = 1; i < n; i++) q.rect(-w / 2 + (w * i) / n - 0.045, -w / 2 + (w * i) / n + 0.045, 0, h, 0.03);
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.add(new Quads().rect(-w / 2, w / 2, 0, h, 0.012).geometry(), P.windowDark, { jitter: false });
    b.add(q.geometry(), color, { jitter: false });
  });
}

/** A plastered storehouse (kura) with its ridge along Z, a boarded or namako foot and a door on +Z. */
export function kura(b: Builder, w: number, d: number, h: number, at: Vec3, o: { rotY?: number; color?: number } = {}): void {
  b.group({ at, rotY: o.rotY }, () => {
    const wall = o.color ?? P.shikkui;
    b.box(w + 0.2, 0.3, d + 0.2, P.ishigaki);
    b.box(w, h, d, wall, { at: [0, 0.2, 0] });
    b.box(w + 0.1, 1.3, d + 0.1, P.yakisugi, { at: [0, 0.3, 0] });
    plainRoof(b, w, d, w * 0.3, [0, h + 0.2, 0], { ridge: 'z', overhang: 0.45, verge: 0.3, thick: 0.18, wall });
    b.panel(1.3, 1.9, P.kuroShikkui, { at: [0, 0.3, d / 2 + 0.05], depth: 0.1 });
    b.panel(0.8, 0.7, P.kuroShikkui, { at: [0, h * 0.72, d / 2], depth: 0.1 });
    b.panel(0.8, 0.7, P.kuroShikkui, { at: [0, h * 0.72, -d / 2], facing: '-z', depth: 0.1 });
    pent(b, 1.9, 0.9, 0.35, P.ibushiTile, [0, 2.75, d / 2], '+z');
  });
}

/** A hanging paper lantern whose TOP is at `at`; lit at night, with a pool on the ground if `pool`. */
export function lantern(b: Builder, at: Vec3, o: { h?: number; r?: number; color?: number; pool?: number } = {}): void {
  return b.loose(() => {
    const h = o.h ?? 0.6;
    const r = o.r ?? h * 0.33;
    b.lathe([[r * 0.6, 0], [r, h * 0.25], [r, h * 0.75], [r * 0.6, h]], o.color ?? P.shojiPaper, { at: [at[0], at[1] - h, at[2]], segs: 6, glow: true, jitter: false });
    b.box(r * 1.2, 0.05, r * 1.2, P.black, { at: [at[0], at[1] - 0.02, at[2]], jitter: false });
    b.box(r * 1.2, 0.05, r * 1.2, P.black, { at: [at[0], at[1] - h - 0.03, at[2]], jitter: false });
    if (o.pool) b.light([at[0], 0, at[2]], o.pool, 0xffb060);
  });
}

/** An upright framed paper lantern on the ground (andon), the inn's sign after dark. */
export function andon(b: Builder, at: Vec3, h = 1.35): void {
  return b.loose(() => {
    b.box(0.42, 0.12, 0.42, P.timberBlack, { at });
    b.box(0.34, h - 0.25, 0.34, P.shojiPaper, { at: [at[0], at[1] + 0.12, at[2]], glow: true, jitter: false });
    b.box(0.46, 0.08, 0.46, P.timberBlack, { at: [at[0], at[1] + h - 0.13, at[2]] });
    strokes(b, 0.14, h - 0.6, P.timberBlack, [at[0], at[1] + 0.3, at[2] + 0.175], '+z', 2, true);
    b.light([at[0], 0, at[2]], 2.6, 0xffb060);
  });
}

/** Plain dabs of ink standing for writing: `n` blocks in a column or a row filling w × h. Never real or false characters. */
export function strokes(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, n: number, vertical = false, glow?: boolean): void {
  const q = new Quads();
  const L = vertical ? h : w;
  const S = vertical ? w : h;
  const step = L / n;
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * step;
    const e = step * [0.36, 0.28, 0.4][i % 3];
    const k = [0, 0.12, 0.06][i % 3] * S;
    if (vertical) q.rect(k - S / 2, S / 2 - k, h - c - e, h - c + e, 0.02);
    else q.rect(c - e - w / 2, c + e - w / 2, k, S - k, 0.02);
  }
  b.group({ at, rotY: facingAngle(facing) }, () => b.add(q.geometry(), color, { jitter: false, glow }));
}

/** A signboard hung from the eaves or fixed to a wall, with strokes on it. */
export function sign(b: Builder, w: number, h: number, at: Vec3, facing: Facing, o: { board?: number; ink?: number; n?: number; glow?: boolean } = {}): void {
  const vertical = h > w;
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(w, h, 0.06, o.board ?? P.keyaki, { at: [0, 0, 0.03], jitter: false, glow: o.glow });
    for (const s of [1, -1]) {
      const z = s > 0 ? 0.06 : 0;
      strokes(b, vertical ? w * 0.5 : w * 0.85, vertical ? h * 0.85 : h * 0.56, o.ink ?? P.timberBlack, [0, vertical ? h * 0.075 : h * 0.22, z], s > 0 ? '+z' : '-z', o.n ?? (vertical ? 3 : 4), vertical);
    }
  });
}

/** Flat stepping stones from point to point. */
export function steppingStones(b: Builder, pts: [number, number][], r = 0.27): void {
  const c = tint(P.ishigaki, 0.03);
  const q = new Quads();
  pts.forEach(([x, z], i) => {
    const R = r * (0.9 + ((i * 3) % 4) * 0.1);
    const p = (k: number): Vec3 => [x + Math.cos(k * 1.05 + i) * R, 0.1, z + Math.sin(k * 1.05 + i) * R * 0.85];
    q.quad(p(3), p(2), p(1), p(0)).quad(p(0), p(5), p(4), p(3));
  });
  b.add(q.geometry(), c);
}

/** A low round clipped bush, 20 triangles. */
export function bush(b: Builder, x: number, z: number, r: number, color: number = P.hedge): void {
  return b.lasting(() => {
    b.blob(r, color, { at: [x, r * 0.45, z], detail: r > 0.9 ? 1 : 0, stretch: [1.1, 0.8, 1.1] });
  });
}

/** The low stone basin (tsukubai) for rinsing the hands, with its bamboo ladle and flat stones. */
export function basin(b: Builder, at: Vec3): void {
  b.group({ at }, () => {
    b.cyl(0.34, 0.5, P.ishigaki, { rTop: 0.3, segs: 7 });
    b.cyl(0.2, 0.02, P.water, { at: [0, 0.5, 0], segs: 7, jitter: false });
    b.beam([-0.4, 0.55, 0.05], [0.35, 0.55, -0.05], 0.03, 0.03, P.bamboo);
    b.cyl(0.32, 0.08, P.ishigakiMoss, { at: [0, 0, 0.75], segs: 6 });
    b.cyl(0.22, 0.2, P.ishigakiMoss, { at: [0.55, 0, 0.2], segs: 5 });
  });
}

/** A small, sturdy native horse, its nose toward local +Z. `load` puts a pack of that colour on its back; `rest` false drops the legs (standing in a stall). */
export function horse(b: Builder, color: number, at: Vec3, rotY: number, o: { load?: number; saddle?: number; legs?: boolean } = {}): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.55, 1.35, color, { at: [0, 0.68, 0] });
      b.beam([0, 1.0, 0.55], [0, 1.5, 0.98], 0.24, 0.36, color);
      b.beam([0, 1.55, 0.9], [0, 1.28, 1.36], 0.2, 0.24, tint(color, -0.02));
      b.beam([0, 1.16, 0.48], [0, 1.66, 0.9], 0.08, 0.16, P.timberBlack);
      b.beam([0, 1.15, -0.68], [0, 0.55, -0.88], 0.12, 0.14, P.timberBlack);
      if (o.legs !== false) {
        const q = new Quads();
        for (const x of [-0.16, 0.16]) for (const z of [-0.55, 0.52]) q.slab(x - 0.065, x + 0.065, 0, 0.72, z - 0.075, z + 0.075);
        b.add(q.geometry(), tint(color, -0.06));
      }
      if (o.saddle !== undefined) {
        b.box(0.54, 0.1, 0.6, o.saddle, { at: [0, 1.2, 0] });
        b.box(0.3, 0.14, 0.12, P.oakDark, { at: [0, 1.28, 0.22] });
      }
      if (o.load !== undefined) {
        b.sym((s) => b.box(0.36, 0.62, 0.85, o.load!, { at: [s * 0.4, 0.75, 0] }));
        b.box(0.6, 0.34, 0.8, tint(o.load, 0.04), { at: [0, 1.24, 0] });
      }
    });
  });
}

/** A lord's lacquered palanquin (norimono) standing on the ground, its long pole along Z. */
export function palanquin(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.85, 0.95, 1.25, P.lacquerBlack, { at: [0, 0.14, 0] });
      b.gable(0.9, 1.3, 0.14, P.lacquerBlack, { at: [0, 1.09, 0], ridge: 'z', overhang: 0.06, thick: 0.05 });
      b.sym((s) => {
        b.panel(0.55, 0.42, P.bamboo, { at: [s * 0.425, 0.55, 0], facing: s > 0 ? '+x' : '-x', depth: 0.02 });
        b.box(0.06, 0.14, 1.2, P.oakDark, { at: [s * 0.35, 0, 0] });
      });
      b.box(0.1, 0.12, 4.4, P.lacquerBlack, { at: [0, 1.24, 0] });
      b.sym((s) => b.box(0.12, 0.14, 0.05, P.gold, { at: [0, 1.23, s * 2.2] }));
    });
  });
}

/** A rickshaw (jinrikisha), shafts resting on the ground toward local +Z. */
export function rickshaw(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => {
        b.lathe([[0.5, -0.03], [0.55, -0.03], [0.55, 0.03], [0.5, 0.03]], P.timberBlack, { at: [s * 0.47, 0.55, 0], rot: [0, 0, Math.PI / 2], segs: 12 });
        b.box(0.02, 1.0, 0.04, P.oak, { at: [s * 0.47, 0.05, 0] });
        b.box(0.02, 0.04, 1.0, P.oak, { at: [s * 0.47, 0.53, 0] });
        b.beam([s * 0.32, 0.62, 0.1], [s * 0.3, 0.12, 1.9], 0.05, 0.05, P.timberBlack);
      });
      b.box(0.72, 0.3, 0.62, P.lacquerBlack, { at: [0, 0.62, 0] });
      b.box(0.7, 0.1, 0.5, P.doorRed, { at: [0, 0.92, 0.05] });
      b.box(0.72, 0.55, 0.1, P.doorRed, { at: [0, 0.95, -0.28], rot: [-0.2, 0, 0] });
      // the folded hood
      b.box(0.78, 0.26, 0.24, P.timberBlack, { at: [0, 1.28, -0.5], rot: [-0.5, 0, 0] });
      b.box(0.6, 0.06, 0.3, P.lacquerBlack, { at: [0, 0.4, 0.55] });
    });
  });
}

/** Straw hats (kasa) hung in a row under an eave. */
export function strawHats(b: Builder, xs: number[], y: number, z: number): void {
  return b.loose(() => {
    xs.forEach((x, i) => b.cone(0.26, 0.14, i % 3 ? P.kayaThatch : tint(P.kayaThatch, -0.08), { at: [x, y, z], rot: [Math.PI / 2 - 0.12, 0, 0], segs: 8 }));
  });
}

/** A timber well curb with a pulley under a little roof. */
export function well(b: Builder, at: Vec3, o: { roof?: boolean; stone?: boolean } = {}): void {
  b.group({ at }, () => {
    const c = o.stone ? P.ishigaki : P.sugiBoard;
    b.sym((s) => {
      b.box(1.3, 0.7, 0.12, c, { at: [0, 0, s * 0.5] });
      b.box(0.12, 0.7, 1.1, c, { at: [s * 0.5, 0, 0] });
    });
    b.box(0.9, 0.02, 0.9, P.black, { at: [0, 0.3, 0], jitter: false });
    b.cyl(0.17, 0.26, P.hinokiAged, { at: [0.85, 0, 0.5], segs: 7 });
    if (!o.roof) return;
    b.sym((s) => b.box(0.1, 2.0, 0.1, P.sugiBoard, { at: [s * 0.75, 0, 0] }));
    b.box(1.6, 0.1, 0.1, P.sugiBoard, { at: [0, 1.75, 0] });
    b.gable(1.7, 1.3, 0.4, P.kokera, { at: [0, 2.0, 0], overhang: 0.15, thick: 0.07 });
    b.cyl(0.13, 0.07, P.oakDark, { at: [0, 1.6, 0], rot: [Math.PI / 2, 0, 0], segs: 8 });
  });
}

/** A boundary of upright boards between posts, capped with a plank. Its foot is on the line through `at`. */
export function boardFence(b: Builder, len: number, h: number, at: Vec3, facing: Facing, color: number = P.sugiBoard): void {
  const q = new Quads();
  const n = Math.max(1, Math.round(len / 2.7));
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + (len * i) / n;
    q.slab(x - 0.06, x + 0.06, 0, h + 0.06, -0.07, 0.07);
  }
  q.slab(-len / 2, len / 2, h - 0.35, h - 0.27, -0.05, 0.05).slab(-len / 2, len / 2, 0.25, 0.33, -0.05, 0.05);
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.box(len, h - 0.08, 0.04, color, { at: [0, 0.08, 0] });
    b.add(q.geometry(), tint(color, -0.07));
    b.box(len + 0.1, 0.06, 0.26, tint(color, -0.04), { at: [0, h, 0] });
  });
}

/**
 * The lake along the back (-Z) edge of a plot: a cut open at the back and both ends, with the water,
 * and a stone bank whose face is at `face`. The town planner makes the shore meet it. The ground is
 * lowered from 2 m behind the face, so nothing but the bank's own top (y = 0) stands on that strip.
 */
export function lakeEdge(b: Builder, W: number, back: number, face: number, o: { depth?: number; stone?: number; top?: number } = {}): void {
  const depth = o.depth ?? 2.4;
  const edge = face + 2;
  b.dig([[-W / 2, back], [W / 2, back], [W / 2, edge], [-W / 2, edge]], depth, { color: P.mud, open: [0, 1, 3] });
  b.box(W, 0.04, face - back, P.water, { at: [0, -1.24, (face + back) / 2], mat: 'glass', jitter: false });
  const stone = o.stone ?? P.ishigaki;
  b.box(W, depth, edge - face, o.top ?? P.earth, { at: [0, -depth, (face + edge) / 2], jitter: false });
  // the face: three courses of blocks, alternate ones a little lighter, over the bank's front
  const a = new Quads();
  const c = new Quads();
  const n = Math.round(W / 1.3);
  for (let r = 0; r < 3; r++) {
    const y0 = -1.75 + r * 0.6;
    for (let i = 0; i < n; i++) {
      const x0 = -W / 2 + (W * i) / n;
      ((i + r) % 2 ? a : c).quad([x0 + W / n, y0, 0], [x0, y0, 0], [x0, y0 + 0.6, 0], [x0 + W / n, y0 + 0.6, 0]);
    }
  }
  b.add(a.geometry(), stone, { at: [0, 0, face - 0.03] });
  b.add(c.geometry(), tint(stone, -0.05), { at: [0, 0, face - 0.03] });
  b.box(W, 0.1, 0.5, tint(stone, 0.05), { at: [0, -0.02, face + 0.22], jitter: false });
}

/** A timber or concrete jetty running out from a bank toward -Z, its deck just above the bank. */
export function jetty(b: Builder, x: number, z0: number, z1: number, w: number, color: number, o: { y?: number; bed?: number } = {}): void {
  const y = o.y ?? 0.1;
  const bed = o.bed ?? -2.4;
  const len = z0 - z1;
  b.box(w, 0.12, len, color, { at: [x, y - 0.12, (z0 + z1) / 2] });
  const n = Math.max(1, Math.round(len / 2.2));
  const q = new Quads();
  for (let i = 0; i <= n; i++) {
    const z = z0 - 0.25 - ((len - 0.5) * i) / n;
    for (const s of [1, -1]) q.slab(x + s * (w / 2 - 0.12) - 0.08, x + s * (w / 2 - 0.12) + 0.08, bed, y - 0.1, z - 0.08, z + 0.08);
  }
  b.add(q.geometry(), tint(color, -0.08));
  b.deck(w, len, y, { at: [x, 0, (z0 + z1) / 2] });
}

/** A small boat afloat, its bow toward local -Z. */
export function boat(b: Builder, len: number, w: number, at: Vec3, rotY: number, color: number, o: { inside?: number } = {}): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const L = len / 2;
      const W = w / 2;
      const h = 0.5;
      const low: Vec3[] = [[-W * 0.6, 0, L * 0.9], [W * 0.6, 0, L * 0.9], [W * 0.65, 0, -L * 0.3], [0, 0.12, -L * 0.85], [-W * 0.65, 0, -L * 0.3]];
      const top: Vec3[] = [[-W * 0.85, h, L], [W * 0.85, h, L], [W, h, -L * 0.25], [0, h + 0.18, -L], [-W, h, -L * 0.25]];
      const q = new Quads();
      for (let i = 0; i < 5; i++) q.quad(low[i], low[(i + 1) % 5], top[(i + 1) % 5], top[i]);
      b.add(q.geometry(), color);
      const f = new Quads();
      const m = top.map(([x, , z]) => [x * 0.93, h * 0.45, z * 0.95] as Vec3);
      f.quad(m[0], m[1], m[2], m[4]).quad(m[2], m[3], m[3], m[4]);
      b.add(f.geometry(), o.inside ?? tint(color, 0.05));
      for (const z of [L * 0.45, -L * 0.1]) b.box(w * 0.85, 0.05, 0.25, tint(color, -0.05), { at: [0, h * 0.8, z] });
    });
  });
}
