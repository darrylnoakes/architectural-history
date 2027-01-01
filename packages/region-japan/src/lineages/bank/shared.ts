import * as THREE from 'three';
import { P, facingAngle, mix, spread, tint, type Builder, type Facing, type MatKind, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the bank lineage, and the black bank itself, which is built here once for its two
 * stages (black-bank, 1900, and glass-shop, 1989) so that it stays exactly where it stood.
 * The plot is 20 m along the street (X) by 30 m deep (Z), the street on +Z (z = +15).
 */

/**
 * Many small boxes and flat strips of one colour merged into one piece: mullions, brackets, joints,
 * bars. Faces that can never be seen are left off.
 */
export class Bars {
  private pos: number[] = [];
  constructor(private b: Builder, private color: number, private mat: MatKind = 'matte') {}
  private quad(...v: Vec3[]): void {
    this.pos.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]);
  }
  /**
   * A box w × h × d on its base centre. `skip` names the faces to leave off: f(+z) b(-z) r(+x) l(-x)
   * t(op) d(own); by default only the underside.
   */
  box(w: number, h: number, d: number, x: number, y: number, z: number, skip = 'd'): this {
    const [x0, x1, y1, z0, z1] = [x - w / 2, x + w / 2, y + h, z - d / 2, z + d / 2];
    const s = (f: string) => !skip.includes(f);
    if (s('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (s('d')) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
    if (s('f')) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    if (s('b')) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    if (s('r')) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    if (s('l')) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    return this;
  }
  /** On a wall point `at` facing `facing`: a rectangle w × h whose bottom centre is u along and y up, standing n proud. `solid` adds its edges. */
  on(at: Vec3, facing: Facing, u: number, y: number, w: number, h: number, n: number, solid = false): this {
    const a = facingAngle(facing);
    const c = Math.round(Math.cos(a));
    const k = Math.round(Math.sin(a));
    const p = (uu: number, yy: number, nn: number): Vec3 => [at[0] + uu * c + nn * k, at[1] + yy, at[2] - uu * k + nn * c];
    const [u0, u1, y1] = [u - w / 2, u + w / 2, y + h];
    this.quad(p(u0, y, n), p(u1, y, n), p(u1, y1, n), p(u0, y1, n));
    if (solid) {
      this.quad(p(u0, y, 0), p(u0, y, n), p(u0, y1, n), p(u0, y1, 0));
      this.quad(p(u1, y, n), p(u1, y, 0), p(u1, y1, 0), p(u1, y1, n));
      this.quad(p(u0, y1, n), p(u1, y1, n), p(u1, y1, 0), p(u0, y1, 0));
    }
    return this;
  }
  flush(glow?: boolean): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    this.b.add(g, this.color, { jitter: false, mat: this.mat, glow });
    this.pos = [];
  }
}

/** Rectangular windows of one pattern, all merged: frames, panes, glazing bars and sills. */
export class Sashes {
  private f: Bars;
  private g: Bars;
  private s: Bars;
  constructor(b: Builder, frame: number, private border = 0.1, sill = frame) {
    this.f = new Bars(b, frame);
    this.g = new Bars(b, P.windowDark);
    this.s = new Bars(b, sill);
  }
  /** A window w × h, bottom centre at `at` on the wall, with [columns, rows] of panes. */
  add(at: Vec3, facing: Facing, w: number, h: number, [c, r]: [number, number], sill = true): this {
    const e = this.border;
    const iw = w - e * 2;
    const ih = h - e * 2;
    this.f.on(at, facing, 0, 0, w, h, 0.05, true);
    this.g.on(at, facing, 0, e, iw, ih, 0.06);
    for (let i = 1; i < c; i++) this.f.on(at, facing, -iw / 2 + (iw * i) / c, e, 0.045, ih, 0.085);
    for (let j = 1; j < r; j++) this.f.on(at, facing, 0, e + (ih * j) / r - 0.02, iw, j * 2 === r ? 0.07 : 0.045, 0.085);
    if (sill) this.s.on(at, facing, 0, -0.1, w + 0.2, 0.1, 0.16, true);
    return this;
  }
  flush(): void {
    this.f.flush();
    this.g.flush();
    this.s.flush();
  }
}

/** An invented crest on a surface: a ring round a lozenge. */
export function crest(b: Builder, r: number, at: Vec3, facing: Facing, color: number, ground: number): void {
  b.panel(r * 2, 0, color, { at: [at[0], at[1] - r, at[2]], facing, shape: 'circle', depth: 0.03 });
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.panel(r * 1.5, 0, ground, { at: [0, -r * 0.75, 0], shape: 'circle', depth: 0.045 });
    b.extrude([[-r * 0.42, 0], [0, -r * 0.42], [r * 0.42, 0], [0, r * 0.42]], 0.06, color, { at: [0, 0, 0.03], jitter: false });
  });
}

/** A signboard with a crest and a few plain bars on it, never writing. `w` > `h` lays it along a lintel. */
export function signboard(b: Builder, w: number, h: number, board: number, mark: number, at: Vec3, facing: Facing = '+z'): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.panel(w, h, board, { depth: 0.08 });
    if (w > h) {
      crest(b, h * 0.32, [-w / 2 + h * 0.6, h / 2, 0.08], '+z', mark, board);
      for (let i = 0; i < 3; i++) b.panel((w - h * 1.6) * 0.26, h * 0.16, mark, { at: [-w / 2 + h * 1.25 + (w - h * 1.4) * (0.15 + i * 0.32), h * 0.42, 0.08], depth: 0.02 });
    } else {
      crest(b, w * 0.32, [0, h - w * 0.6, 0.08], '+z', mark, board);
      for (let i = 0; i < 3; i++) b.panel(w * 0.16, (h - w * 1.6) * 0.26, mark, { at: [0, w * 0.2 + ((h - w * 1.3) * i) / 3, 0.08], depth: 0.02 });
    }
  });
}

export interface KuraOpts {
  /** The wall colour (default white plaster). */
  wall?: number;
  tile?: number;
  storeys?: 1 | 2 | 3;
  rise?: number;
  /** Height of the namako facing on the front and the right end (0 for none). */
  namako?: number;
  /** Boarding over the foot of the walls, up to this height. */
  boards?: number;
  /** Leave the doorway to be fitted otherwise. */
  door?: boolean;
}

/**
 * A plastered storehouse (kura): thick walls w × d and h high, a stepped plaster cornice under a tiled
 * gable, tiny shuttered windows, a doorway on +Z with leaves as thick as a safe's under a small roof.
 * `w` is the longer side. Give a rotY through `b.group` to turn it.
 */
export function kura(b: Builder, w: number, d: number, h: number, o: KuraOpts = {}): void {
  const wall = o.wall ?? P.shikkui;
  const tile = o.tile ?? P.ibushiTile;
  const n = o.storeys ?? 2;
  const Z = d / 2;
  const X = w / 2;
  b.box(w + 0.2, 0.35, d + 0.2, P.ishigaki);
  b.box(w, h - 0.35, d, wall, { at: [0, 0.35, 0] });
  // the thickened plaster under the eaves (hachimaki)
  b.box(w + 0.2, 0.42, d + 0.2, wall, { at: [0, h - 0.62, 0] });
  b.box(w + 0.4, 0.2, d + 0.4, wall, { at: [0, h - 0.2, 0] });
  b.curvedRoof(w, d, o.rise ?? d * 0.3, tile, {
    at: [0, h, 0], form: 'xuanshan', ridge: 'x', overhang: 0.6, verge: 0.45, sag: 0.08, thick: 0.14, segs: 2,
    ridgeEnds: 'oni', hips: false, ridgeH: 0.34, ridgeW: 0.26, ridgeColor: tint(tile, -0.08), soffit: wall, wall,
  });
  if (o.boards) {
    const brd = P.yakisugi;
    b.box(w + 0.1, o.boards, d + 0.1, brd, { at: [0, 0.36, 0] });
    b.box(w + 0.16, 0.08, d + 0.16, tint(brd, 0.05), { at: [0, 0.36 + o.boards, 0] });
  }
  if (o.namako) {
    b.namako(X - 0.95, o.namako, P.namako, { at: [-X / 2 - 0.475, 0.36, Z + 0.01], facing: '+z' });
    b.namako(X - 0.95, o.namako, P.namako, { at: [X / 2 + 0.475, 0.36, Z + 0.01], facing: '+z' });
    b.namako(d, o.namako, P.namako, { at: [X + 0.01, 0.36, 0], facing: '+x' });
    b.namako(d, o.namako, P.namako, { at: [-X - 0.01, 0.36, 0], facing: '-x' });
  }
  // the doorway: a dark opening with a lattice inner door, and two thick leaves standing open
  if (o.door !== false) {
    b.box(2.0, 0.3, 0.9, P.ishigaki, { at: [0, 0, Z + 0.45] });
    b.panel(1.7, 2.2, tint(wall, -0.05), { at: [0, 0.35, Z], depth: 0.14 });
    b.lattice(1.15, 1.85, P.sugiBoard, { at: [0, 0.4, Z + 0.14], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.black });
    b.sym((s) => {
      b.group({ at: [s * 0.88, 0.4, Z + 0.14], rotY: s * -0.28 }, () => {
        b.box(0.16, 1.95, 0.72, wall, { at: [0, 0, 0.36] });
        b.box(0.22, 1.7, 0.5, tint(wall, -0.06), { at: [0, 0.12, 0.36] });
      });
    });
    b.eaveSkirt(3.0, d, 1.25, 0.5, tile, { at: [0, 2.55, 0], only: ['+z'], sag: 0, thick: 0.1, soffit: P.sugiBoard, segs: 1 });
    b.sym((s) => b.box(0.12, 2.5, 0.12, P.sugiBoard, { at: [s * 1.35, 0.05, Z + 1.05] }));
    b.box(3.0, 0.14, 0.12, P.sugiBoard, { at: [0, 2.48, Z + 1.05] });
  }
  // small windows with their thick shutters folded back
  const lip = new Bars(b, tint(wall, -0.05));
  const leaf = new Bars(b, tint(wall, 0.02));
  const hole = new Bars(b, P.windowDark);
  const bar = new Bars(b, P.castIron);
  const sh = h / n;
  for (let i = 1; i < n; i++) {
    const y = i * sh + 0.5;
    for (const [at, f] of [[[0, y, Z], '+z'], [[0, y, -Z], '-z'], [[X, y, 0], '+x'], [[-X, y, 0], '-x']] as [Vec3, Facing][]) {
      lip.on(at, f, 0, 0, 0.95, 0.95, 0.12, true);
      hole.on(at, f, 0, 0.16, 0.55, 0.62, 0.13);
      bar.on(at, f, 0, 0.16, 0.05, 0.62, 0.15);
      for (const s of [-1, 1]) leaf.on(at, f, s * 0.72, 0.1, 0.46, 0.75, 0.22, true);
    }
  }
  for (const p of [lip, leaf, hole, bar]) p.flush();
}

/** A fence of upright dark boards on a sill, capped with a narrow shingled board, along X. */
export function boardFence(b: Builder, len: number, h: number, at: Vec3, rotY = 0, color: number = P.sugiBoard): void {
  b.group({ at, rotY }, () => {
    const S = new Bars(b, tint(color, -0.05));
    b.box(len, h - 0.15, 0.08, color, { at: [0, 0.15, 0], jitter: false });
    b.box(len + 0.1, 0.16, 0.24, P.ishigaki, {});
    const n = Math.max(1, Math.round(len / 0.95));
    for (let i = 0; i <= n; i++) S.box(0.09, h - 0.1, 0.16, -len / 2 + (len * i) / n, 0.1, 0);
    S.box(len, 0.09, 0.15, 0, h * 0.55, 0);
    S.flush();
    b.gable(len + 0.15, 0.32, 0.16, P.kokera, { at: [0, h, 0], overhang: 0.1, thick: 0.05 });
  });
}

/** A two-wheeled rickshaw, its shafts on the ground, facing local +Z. */
export function rickshaw(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.log(0.52, 0.05, P.castIron, { at: [s * 0.52, 0, 0], segs: 12 }));
      b.sym((s) => b.log(0.42, 0.07, P.keyaki, { at: [s * 0.52, 0.1, 0], segs: 8 }));
      b.box(0.8, 0.14, 0.75, P.black, { at: [0, 0.62, 0.05] });
      b.box(0.72, 0.12, 0.5, P.postRed, { at: [0, 0.76, 0.02], jitter: false });
      b.box(0.78, 0.6, 0.12, P.black, { at: [0, 0.76, -0.3] });
      b.vault(0.9, 0.8, P.black, { at: [0, 1.36, -0.12], axis: 'x', squash: 0.6, segs: 8 });
      b.sym((s) => b.beam([s * 0.36, 0.66, 0.3], [s * 0.3, 0.12, 2.0], 0.05, 0.05, P.black));
      b.box(0.66, 0.05, 0.05, P.black, { at: [0, 0.12, 1.95] });
    });
  });
}

/** A roadster bicycle standing along local Z. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const z of [-0.52, 0.52]) {
        b.log(0.34, 0.03, P.castIron, { at: [0, 0, z], segs: 10 });
        b.log(0.28, 0.035, P.zinc, { at: [0, 0.06, z], segs: 8 });
      }
      b.beam([0, 0.34, -0.52], [0, 0.78, -0.12], 0.04, 0.04, color);
      b.beam([0, 0.74, -0.16], [0, 0.78, 0.36], 0.04, 0.04, color);
      b.beam([0, 0.34, 0.52], [0, 0.98, 0.34], 0.04, 0.04, color);
      b.beam([0, 0.3, -0.04], [0, 0.76, 0.36], 0.04, 0.04, color);
      b.box(0.48, 0.04, 0.05, color, { at: [0, 0.98, 0.32] });
      b.box(0.16, 0.06, 0.26, P.norenBrown, { at: [0, 0.84, -0.18] });
    });
  });
}

/** Joints ruled round a block w × d centred on (x, z), from y0 to y1: courses, and uprights breaking joint. */
export function scored(b: Builder, w: number, d: number, x: number, z: number, y0: number, y1: number, course: number, color: number, faces: Facing[], stone = 1.5): void {
  const S = new Bars(b, color);
  const n = 0.012;
  for (const f of faces) {
    const front = f === '+z' || f === '-z';
    const len = front ? w : d;
    const at: Vec3 = [x + (f === '+x' ? w / 2 : f === '-x' ? -w / 2 : 0), 0, z + (f === '+z' ? d / 2 : f === '-z' ? -d / 2 : 0)];
    const m = Math.max(1, Math.round(len / stone));
    let k = 0;
    for (let y = y0; y < y1 - 0.1; y += course, k++) {
      if (k) S.on(at, f, 0, y, len, 0.03, n);
      for (let i = 0; i < m; i++) {
        const u = -len / 2 + ((i + (k % 2 ? 0.5 : 1)) * len) / m;
        if (u < len / 2 - 0.1) S.on(at, f, u, y, 0.03, Math.min(course, y1 - y), n);
      }
    }
  }
  S.flush();
}

/** A plain yard wall with a tiled coping and a dark boarded foot: the kit's wall, with the boards in one piece. */
export function yardWall(b: Builder, len: number, h: number, at: Vec3, facing: Facing, color: number, boards: number | null, t = 0.3): void {
  b.plasterWall(len, h, { at, facing, color, t });
  if (boards === null) return;
  const y = h * 0.55 - 0.33;
  b.box(facing === '+z' ? len + 0.05 : t + 0.07, y, facing === '+z' ? t + 0.07 : len + 0.05, boards, { at: [at[0], 0.33, at[2]], jitter: false });
}

// ------------------------------------------------------------------ the black bank

/** The bank stands to the left of its plot, on a street corner; to the right a side court runs back to the yard. */
export const BANK = {
  W: 12.6, D: 11.4, x: -2.7, z: 7.0,
  /** Base, pent roof, foot of the main eave. */
  base: 1.0, pent: 3.85, eave: 8.1,
  get ZF() { return this.z + this.D / 2; },
  get ZB() { return this.z - this.D / 2; },
  get XL() { return this.x - this.W / 2; },
  get XR() { return this.x + this.W / 2; },
};
/** The five window bays of the front; the door is in the fourth. */
export const BAYS = spread(5, BANK.x - 4.9, BANK.x + 4.9);
export const DOOR_X = BAYS[3];
/** The old strongroom storehouse in the yard. */
export const STRONG = { x: 5.6, z: -10.2, w: 6.2, d: 4.6, h: 6.2 };

export interface BlackBankState {
  /** 1954 to 1987: the walls rendered white and a gabled porch with a cross before the door. */
  church?: boolean;
  /** Weathered roof tiles rather than fresh ones. */
  oldTiles?: boolean;
  /** Coloured glass lamps in the windows and a shop's banners at the door. */
  shop?: boolean;
}

/** The bank itself, and the strongroom behind it. Every piece that both stages share has the same numbers. */
export function blackBank(b: Builder, o: BlackBankState): void {
  const { W, D, x, z, base, pent, eave, ZF, ZB, XL, XR } = BANK;
  const wall = o.church ? P.whiteRender : P.kuroShikkui;
  const trim = o.church ? P.shikkuiAged : tint(P.kuroShikkui, 0.03);
  const tile = o.oldTiles ? P.ibushiTileOld : P.ibushiTile;
  const stone = mix(P.granite, P.limestone, 0.45);
  const surround = P.shikkuiAged;
  const J = { jitter: false as const };

  // ---- the granite base, jointed, and the walls: a timber frame inside thick earth and plaster
  b.box(W + 0.16, base, D + 0.16, stone, { at: [x, 0, z], ...J });
  scored(b, W + 0.16, D + 0.16, x, z, 0, base, 0.5, tint(stone, -0.12), ['+z', '-x', '+x']);
  b.box(W, eave - base, D, wall, { at: [x, base, z], ...J });

  // ---- the pent roof between the storeys, on three sides, over a stepped plaster bracket course
  b.box(W + 0.24, 0.22, D + 0.24, trim, { at: [x, pent - 0.1, z], ...J });
  b.eaveSkirt(W, D, 1.0, 0.55, tile, { at: [x, pent, z], only: ['+z', '+x', '-x'], sag: 0, thick: 0.12, segs: 1, ridgeColor: tint(tile, -0.08), soffit: trim, ...J });
  const dent = new Bars(b, trim);
  for (const u of spread(15, -W / 2 + 0.35, W / 2 - 0.35)) {
    dent.box(0.18, 0.17, 0.5, x + u, pent - 0.17, ZF + 0.25, 'tb');
    dent.box(0.18, 0.24, 0.45, x + u, eave - 0.44, ZF + 0.22, 'tb');
    dent.box(0.18, 0.24, 0.45, x + u, eave - 0.44, ZB - 0.22, 'tf');
  }
  for (const u of spread(13, -D / 2 + 0.35, D / 2 - 0.35)) {
    for (const s of [-1, 1]) {
      const inner = s < 0 ? 'tr' : 'tl';
      dent.box(0.5, 0.17, 0.18, x + s * (W / 2 + 0.25), pent - 0.17, z + u, inner);
      dent.box(0.45, 0.24, 0.18, x + s * (W / 2 + 0.22), eave - 0.44, z + u, inner);
    }
  }
  dent.flush();

  // ---- the moulded cornice, drawn out in three steps, and the hipped roof of tile
  b.box(W + 0.5, 0.2, D + 0.5, trim, { at: [x, eave - 0.2, z], ...J });
  b.box(W + 0.95, 0.2, D + 0.95, trim, { at: [x, eave, z], ...J });
  b.box(W + 1.4, 0.24, D + 1.4, trim, { at: [x, eave + 0.2, z], ...J });
  b.curvedRoof(W + 1.3, D + 1.3, 2.9, tile, {
    at: [x, eave + 0.44, z], form: 'hip', overhang: 0.2, drop: 0.06, sag: 0.05, thick: 0.14, segs: 2,
    ridgeEnds: 'oni', ridgeH: 0.4, ridgeW: 0.32, ridgeColor: tint(tile, -0.08), ...J,
  });

  // ---- tall sash windows in pale surrounds: the Western part of the design
  const win = new Sashes(b, surround, 0.16);
  const sash = (px: number, y: number, pz: number, facing: Facing, h: number) => win.add([px, y, pz], facing, 1.32, h, [3, 4]);
  BAYS.forEach((px, i) => {
    sash(px, 5.05, ZF, '+z', 2.05);
    if (i !== 3) sash(px, 1.12, ZF, '+z', 2.35);
  });
  const zs = spread(4, z - 4.1, z + 4.1);
  for (const pz of zs) {
    for (const s of [-1, 1] as const) {
      sash(s > 0 ? XR : XL, 5.05, pz, s > 0 ? '+x' : '-x', 2.05);
      sash(s > 0 ? XR : XL, 1.12, pz, s > 0 ? '+x' : '-x', 2.35);
    }
  }
  for (const px of [BAYS[0], BAYS[2], BAYS[4]]) sash(px, 5.05, ZB, '-z', 2.05);
  sash(BAYS[0], 1.12, ZB, '-z', 2.35);
  win.flush();
  // the back door, and the way from it towards the strongroom
  b.panel(1.3, 2.4, P.castIron, { at: [BAYS[4], 0.15, ZB - 0.08], facing: '-z', depth: 0.1 });
  b.box(1.7, 0.15, 0.9, stone, { at: [BAYS[4], 0, ZB - 0.5], ...J });
  // copper rainwater pipes at the street corners
  for (const px of [XL + 0.16, XR - 0.16]) {
    b.box(0.1, eave - pent - 0.75, 0.1, P.copperGreen, { at: [px, pent + 0.65, ZF + 0.06], ...J });
    b.box(0.1, pent - 0.2, 0.1, P.copperGreen, { at: [px, 0.1, ZF + 0.14], ...J });
  }

  // ---- the doorway: double doors of zelkova under a light, with a small flat hood on two posts
  b.box(2.5, 0.3, 0.55, stone, { at: [DOOR_X, 0, ZF + 0.35], ...J });
  b.box(2.8, 0.15, 1.2, stone, { at: [DOOR_X, 0, ZF + 0.6], ...J });
  b.panel(2.2, 3.1, surround, { at: [DOOR_X, 0.3, ZF + 0.08], depth: 0.06 });
  b.panel(1.75, 2.15, P.keyaki, { at: [DOOR_X, 0.3, ZF + 0.08], depth: 0.1 });
  b.panel(0.05, 2.15, tint(P.keyaki, -0.14), { at: [DOOR_X, 0.3, ZF + 0.08], depth: 0.12 });
  b.panel(1.75, 0.55, P.windowDark, { at: [DOOR_X, 2.6, ZF + 0.08], depth: 0.1 });
  if (o.church) {
    // a gabled porch of the 1950s with the cross on it
    b.sym((s) => b.box(0.26, 3.0, 0.26, P.whiteRender, { at: [DOOR_X + s * 1.45, 0, ZF + 1.5], ...J }));
    b.gable(3.3, 1.9, 1.35, P.totanRed, { at: [DOOR_X, 3.0, ZF + 0.9], ridge: 'z', overhang: 0.12, wall: P.whiteRender, thick: 0.08, ...J });
    b.box(0.16, 1.35, 0.16, P.oakDark, { at: [DOOR_X, 4.35, ZF + 1.75], ...J });
    b.box(0.85, 0.16, 0.16, P.oakDark, { at: [DOOR_X, 5.13, ZF + 1.75], ...J });
  } else {
    b.sym((s) => b.box(0.13, 2.95, 0.13, tint(P.kuroShikkui, -0.05), { at: [DOOR_X + s * 1.4, 0.15, ZF + 1.05], ...J }));
    b.box(3.3, 0.16, 1.3, tint(P.kuroShikkui, -0.05), { at: [DOOR_X, 3.1, ZF + 0.62], ...J });
    const h = new Bars(b, tint(P.kuroShikkui, 0.04));
    for (const u of spread(9, -1.5, 1.5)) h.box(0.1, 0.1, 1.2, DOOR_X + u, 3.0, ZF + 0.62, 'tb');
    h.flush();
  }

  if (o.shop) {
    // blown-glass lamps hung in the ground-floor windows, and white banners at the door
    const cols = [P.neonBlue, P.windowLit, P.copperGreen, P.neonRed, P.cladYellow];
    [BAYS[0], BAYS[1], BAYS[2], BAYS[4]].forEach((px, i) => {
      for (const [k, dx] of [-0.32, 0, 0.32].entries()) {
        const y = 2.05 + ((i + k) % 3) * 0.3;
        b.sphere(0.12, cols[(i * 2 + k) % 5], { at: [px + dx, y, ZF + 0.16], segs: 6, glow: true, ...J });
        b.box(0.015, 3.22 - y, 0.015, P.black, { at: [px + dx, y + 0.1, ZF + 0.16], ...J });
      }
    });
    b.sym((s) => b.panel(0.42, 1.9, P.shikkui, { at: [DOOR_X + s * 1.12, 0.75, ZF + 1.16], depth: 0.02 }));
    b.sym((s) => crest(b, 0.13, [DOOR_X + s * 1.12, 2.3, ZF + 1.19], '+z', P.kuroShikkui, P.shikkui));
  }

  // ---- the strongroom behind: a white storehouse, older in manner than the bank it serves
  b.group({ at: [STRONG.x, 0, STRONG.z] }, () => kura(b, STRONG.w, STRONG.d, STRONG.h, { boards: 1.5, tile: P.ibushiTileOld }));
  // ---- the walls of the yard
  const wallH = 2.1;
  yardWall(b, 14.4, wallH, [-9.45, 0, -6.95], '+x', P.shikkuiAged, P.yakisugi);
  yardWall(b, 28.6, wallH, [9.45, 0, 0.1], '+x', P.shikkuiAged, P.yakisugi);
  yardWall(b, 18.6, wallH, [0, 0, -14.3], '+z', P.shikkuiAged, P.yakisugi);
}
