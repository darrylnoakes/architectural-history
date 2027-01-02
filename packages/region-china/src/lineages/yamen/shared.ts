import * as THREE from 'three';
import {
  P,
  bays,
  bracketBandHeight,
  facingAngle,
  spread,
  tint,
  type BracketOpts,
  type Builder,
  type CurvedRoofOpts,
  type Facing,
  type TerraceOpts,
} from '@ah/kit';

/*
 * Local helpers for the yamen lineage: a timber hall built the way the carpenter built it (platform,
 * columns, beams, brackets, roof, then the screens), compound walls with tiled copings, and the small
 * furniture of an office of state (plaques, drums, lanterns, lions, flagpoles), plus a collector of
 * flat faces for the windows of the twentieth-century buildings.
 *
 * Plot: 44 m across (x -22..22) by 60 m deep (z -30..30); the front, +Z, is the street, south.
 */

export type V3 = [number, number, number];
export type XZ = [number, number];

export const HALF_W = 22;
export const HALF_D = 30;

// ------------------------------------------------------------------ raw triangles

/** Add a triangle soup (`pos` is a flat [x, y, z, ...] list) as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, o);
}

/**
 * Flat faces laid on wall surfaces (window frames and panes, glazing bars, mural panels, strokes on a
 * plaque), merged into one piece per colour when flushed. Coordinates are in the building's own
 * frame: `b.group` does not move them. `at` is a point on the wall surface,
 * `facing` the way the wall faces; u runs to the right as seen from outside, v up.
 */
export class Flat {
  private m = new Map<string, { color: number; mat: 'matte' | 'glass'; glow?: boolean; pos: number[] }>();
  constructor(private b: Builder) {}

  private list(color: number, mat: 'matte' | 'glass', glow?: boolean): number[] {
    const k = `${color}|${mat}|${glow}`;
    let e = this.m.get(k);
    if (!e) {
      e = { color, mat, glow, pos: [] };
      this.m.set(k, e);
    }
    return e.pos;
  }

  /** A rectangle w × h whose bottom centre is (u, v) in the wall's frame, `off` proud of it. */
  rect(color: number, at: V3, facing: Facing, u: number, v: number, w: number, h: number, off = 0.04, mat: 'matte' | 'glass' = 'matte', glow?: boolean): void {
    const a = facingAngle(facing);
    const rx = Math.cos(a);
    const rz = -Math.sin(a);
    const nx = Math.sin(a);
    const nz = Math.cos(a);
    const W = (uu: number, vv: number) => [at[0] + rx * uu + nx * off, at[1] + vv, at[2] + rz * uu + nz * off];
    const p0 = W(u - w / 2, v);
    const p1 = W(u + w / 2, v);
    const p2 = W(u + w / 2, v + h);
    const p3 = W(u - w / 2, v + h);
    this.list(color, mat, glow).push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  }

  /** A polygon (convex, or star-shaped about its first point) of [u, v] points on the wall. */
  poly(color: number, at: V3, facing: Facing, pts: XZ[], off = 0.04): void {
    const a = facingAngle(facing);
    const rx = Math.cos(a);
    const rz = -Math.sin(a);
    const nx = Math.sin(a);
    const nz = Math.cos(a);
    const W = (uu: number, vv: number) => [at[0] + rx * uu + nx * off, at[1] + vv, at[2] + rz * uu + nz * off];
    const out = this.list(color, 'matte');
    const p0 = W(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) out.push(...p0, ...W(pts[i][0], pts[i][1]), ...W(pts[i + 1][0], pts[i + 1][1]));
  }

  /** A regular polygon of `n` sides and radius `r` centred on (u, v): a round tile-end, a boss. */
  disc(color: number, at: V3, facing: Facing, u: number, v: number, r: number, n = 6, off = 0.04): void {
    const a = facingAngle(facing);
    const rx = Math.cos(a);
    const rz = -Math.sin(a);
    const nx = Math.sin(a);
    const nz = Math.cos(a);
    const W = (uu: number, vv: number) => [at[0] + rx * uu + nx * off, at[1] + vv, at[2] + rz * uu + nz * off];
    const pts = [];
    for (let i = 0; i < n; i++) pts.push(W(u + Math.cos((i / n) * Math.PI * 2) * r, v + Math.sin((i / n) * Math.PI * 2) * r));
    const out = this.list(color, 'matte');
    for (let i = 1; i < n - 1; i++) out.push(...pts[0], ...pts[i], ...pts[i + 1]);
  }

  /** A slanted stroke from (u0, v0) to (u1, v1), `t` wide, on the wall. */
  stroke(color: number, at: V3, facing: Facing, u0: number, v0: number, u1: number, v1: number, t: number, off = 0.05): void {
    const a = facingAngle(facing);
    const rx = Math.cos(a);
    const rz = -Math.sin(a);
    const nx = Math.sin(a);
    const nz = Math.cos(a);
    const W = (uu: number, vv: number) => [at[0] + rx * uu + nx * off, at[1] + vv, at[2] + rz * uu + nz * off];
    const len = Math.hypot(u1 - u0, v1 - v0) || 1;
    const pu = (-(v1 - v0) / len) * (t / 2);
    const pv = ((u1 - u0) / len) * (t / 2);
    const p0 = W(u0 + pu, v0 + pv);
    const p1 = W(u0 - pu, v0 - pv);
    const p2 = W(u1 - pu, v1 - pv);
    const p3 = W(u1 + pu, v1 + pv);
    this.list(color, 'matte').push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  }

  /**
   * A window of steel or timber: frame, panes in `glass`, and bars [cols, rows]. One pane per
   * opening (so it is lit or dark as a whole at night).
   */
  window(at: V3, facing: Facing, u: number, v: number, w: number, h: number, o: { frame: number; glass?: number; bars?: [number, number]; mat?: 'matte' | 'glass' }): void {
    const bd = Math.min(0.09, w * 0.08);
    this.rect(o.frame, at, facing, u, v, w, h, 0.03);
    this.rect(o.glass ?? P.windowDark, at, facing, u, v + bd, w - bd * 2, h - bd * 2, 0.05, o.mat ?? 'matte');
    const [cols, rows] = o.bars ?? [1, 1];
    const iw = w - bd * 2;
    const ih = h - bd * 2;
    const t = 0.035;
    for (let i = 1; i < cols; i++) this.rect(o.frame, at, facing, u - iw / 2 + (iw * i) / cols, v + bd, t, ih, 0.065);
    for (let j = 1; j < rows; j++) this.rect(o.frame, at, facing, u, v + bd + (ih * j) / rows - t / 2, iw, t, 0.065);
  }

  flush(): void {
    for (const e of this.m.values()) soup(this.b, e.pos, e.color, { jitter: false, mat: e.mat, glow: e.glow });
    this.m.clear();
  }
}

// ------------------------------------------------------------------ walls

/**
 * A compound wall from (x0, z0) to (x1, z1) (straight along X or Z), `h` high and `t` thick, capped
 * with a tiled coping unless `coping` is null. Its plinth of grey brick is `plinth` high.
 */
export function wallRun(
  b: Builder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  h: number,
  t: number,
  color: number,
  o: { coping?: number | null; plinth?: number; plinthColor?: number; ridge?: number } = {},
): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  if (len < 0.05) return;
  const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const plinth = o.plinth ?? 0;
  if (plinth > 0) {
    const pc = o.plinthColor ?? P.greyBrick;
    if (alongX) b.box(len, plinth, t + 0.06, pc, { at: [cx, 0, cz] });
    else b.box(t + 0.06, plinth, len, pc, { at: [cx, 0, cz] });
  }
  if (alongX) b.box(len, h, t, color, { at: [cx, 0, cz] });
  else b.box(t, h, len, color, { at: [cx, 0, cz] });
  if (o.coping !== null) {
    b.coping(len + 0.1, t, o.coping ?? P.greyTile, { at: [cx, h, cz], rotY: alongX ? 0 : Math.PI / 2, ridge: o.ridge ?? P.greyTileLight });
  }
}

// ------------------------------------------------------------------ the timber hall

export interface HallOpts {
  /** Centre of the hall at ground level. */
  at: V3;
  /** Bay widths across the front (odd in number), and the spans from front to back. */
  bays: number[];
  depths: number[];
  /** Platform: height, margin beyond the column lines, colour, profile, stairs, balustrade. */
  base: number;
  margin?: number;
  baseColor?: number;
  baseTop?: number;
  profile?: 'plain' | 'sumeru';
  stairs?: TerraceOpts['stairs'];
  balustrade?: number;
  /** Columns: height from the platform to the beam tops, radius, colour. */
  colH: number;
  r?: number;
  timber: number;
  /** Infill walls between the columns at the back and the sides. */
  wall: number;
  /** What fills the front: lattice door leaves in the middle bays, sill walls and windows beside them. */
  front: 'lattice' | 'open' | 'bars' | 'doors' | 'boards';
  /** Colour of the plank doors of a 'doors' front (default black lacquer). */
  doorColor?: number;
  /** Lattice cells [across, up] of the door leaves and of the windows (defaults coarse, to save triangles). */
  doorCells?: [number, number];
  windowCells?: [number, number];
  /** Lattice pattern of the front leaves (default 'grid'). */
  pattern?: 'grid' | 'diamond' | 'bars' | 'ice';
  /** How many bays, counting out from the middle, have door leaves (default 1: the middle bay). */
  doorBays?: number;
  /** Set the front screen back one span behind an open veranda of columns. */
  veranda?: boolean;
  /** Infill walls on the sides: full (default), or none (an open hall). */
  sides?: boolean;
  /** A wall at the back (default true). */
  back?: boolean;
  /** Bracket sets on the beams (null for none). xs/zs are filled in. */
  bracket?: BracketOpts | null;
  /** The roof: rise and the curvedRoof options. */
  roofH: number;
  roofColor?: number;
  roof: CurvedRoofOpts;
  /** Facets of each column (default 6). */
  segs?: number;
  /** Give the hall a collider (default true). */
  collide?: boolean;
}

export interface HallInfo {
  xs: number[];
  zs: number[];
  W: number;
  D: number;
  floor: number;
  beamTop: number;
  roofY: number;
  top: number;
}

/**
 * A timber hall: platform, columns on stone bases, the tie-beams, a bracket band if its rank
 * allowed one, the roof, then the screens: walls at the back and sides and the front of lattice
 * doors, bars, boards or nothing. Everything is placed relative to `o.at`.
 */
export function hall(b: Builder, o: HallOpts): HallInfo {
  const xs = bays(o.bays);
  const zs = bays(o.depths);
  const W = xs[xs.length - 1] - xs[0];
  const D = zs[zs.length - 1] - zs[0];
  const m = o.margin ?? 1.2;
  const floor = o.base;
  const r = o.r ?? 0.2;
  const T = o.timber;
  const beamH = 0.34;
  const beamTop = floor + o.colH;
  const beamY = beamTop - beamH;
  let roofY = beamTop;
  b.group({ at: o.at }, () => {
    if (o.base > 0) {
      const platform = () => b.terrace(W + m * 2, D + m * 2, o.base, o.baseColor ?? P.jinshanGranite, {
        stairs: o.stairs ?? ['+z'],
        top: o.baseTop ?? tint(o.baseColor ?? P.jinshanGranite, 0.04),
        profile: o.profile,
        balustrade: o.balustrade,
      });
      // a high terrace is solid ground in the ruin; a low one the builder knows by itself
      if (o.base > 1.7) b.solid(platform);
      else platform();
    }
    b.pillars(xs, zs, r, o.colH, T, { at: [0, floor, 0], only: 'perimeter', segs: o.segs ?? 6 });
    const frontZ = zs[zs.length - 1];
    const screenZ = o.veranda ? zs[zs.length - 2] : frontZ;
    if (o.veranda) b.pillars(xs.slice(1, -1), [screenZ], r, o.colH, T, { at: [0, floor, 0], segs: o.segs ?? 6 });
    // the beams on the column tops
    for (const z of [zs[0], frontZ]) b.box(W + 0.3, beamH, 0.26, T, { at: [0, beamY, z] });
    for (const x of [xs[0], xs[xs.length - 1]]) b.box(0.26, beamH, D + 0.3, T, { at: [x, beamY, 0] });
    if (o.veranda) b.box(W + 0.3, beamH, 0.24, T, { at: [0, beamY, screenZ] });
    // the bracket band and the roof
    if (o.bracket) {
      const br: BracketOpts = { xs, zs, ...o.bracket };
      b.bracketBand(W, D, T, { at: [0, beamTop, 0], ...br });
      roofY = beamTop + bracketBandHeight(br);
      // the roof dips below `at` beyond the wall line: lift it so the outer beam the brackets carry
      // does not show through the tiles
      const size = br.size ?? 0.3;
      const proj = br.projection ?? size * (0.5 + 0.7 * Math.min(3, Math.max(1, Math.round(br.tiers ?? 2))));
      const c = Math.min(W, D) / 2;
      const dip = o.roofH * (1 - (o.roof.sag ?? 0.35)) * 0.8 * (proj / c) - (o.roof.thick ?? 0.18) + 0.04;
      if (dip > 0) roofY += dip;
    }
    b.curvedRoof(W, D, o.roofH, o.roofColor ?? P.greyTile, { at: [0, roofY, 0], ...o.roof });

    // screens: walls behind and at the sides (carrying nothing)
    const wallH = beamY - floor;
    if (o.back !== false) b.box(W, wallH, 0.28, o.wall, { at: [0, floor, zs[0]] });
    if (o.sides !== false) {
      const len = screenZ - zs[0];
      b.sym((s) => b.box(0.28, wallH, len, o.wall, { at: [s * xs[xs.length - 1], floor, zs[0] + len / 2] }));
    }
    // the front
    if (o.front !== 'open') {
      const nb = o.bays.length;
      const mid = (nb - 1) / 2;
      const doorBays = o.doorBays ?? 1;
      for (let i = 0; i < nb; i++) {
        const x0 = xs[i];
        const x1 = xs[i + 1];
        const bw = x1 - x0 - 0.2;
        const cx = (x0 + x1) / 2;
        const isDoor = Math.abs(i - mid) < doorBays;
        const leafH = Math.min(3.0, wallH - 0.5);
        if (o.front === 'boards') {
          b.box(bw, wallH, 0.12, T, { at: [cx, floor, screenZ] });
          if (isDoor) b.panel(Math.min(bw * 0.6, 1.8), 2.2, tint(T, -0.06), { at: [cx, floor, screenZ + 0.06], facing: '+z' });
          continue;
        }
        if (o.front === 'doors') {
          // a plastered screen with a pair of plank doors in the door bays
          b.box(bw + 0.2, wallH, 0.24, o.wall, { at: [cx, floor, screenZ] });
          if (isDoor) b.panel(Math.min(bw * 0.55, 2.2), Math.min(2.8, wallH - 0.3), o.doorColor ?? P.lacquerBlack, { at: [cx, floor, screenZ + 0.12], facing: '+z' });
          else b.lattice(Math.min(1.4, bw * 0.4), 1.1, T, { at: [cx, floor + 1.3, screenZ + 0.12], facing: '+z', pattern: o.pattern ?? 'bars', backing: P.paperWindow });
          continue;
        }
        const pattern = o.front === 'bars' ? 'bars' : (o.pattern ?? 'grid');
        if (isDoor) {
          const n = bw > 4.0 ? 6 : 4;
          for (const x of spread(n, x0 + 0.1, x1 - 0.1)) {
            b.lattice(bw / n, leafH, T, { at: [x, floor, screenZ], facing: '+z', pattern, lower: 0.36, backing: P.paperWindow, cells: o.doorCells ?? (pattern === 'bars' ? [5, 8] : [3, 7]) });
          }
        } else {
          const sill = 0.95;
          b.box(bw, sill, 0.24, o.front === 'bars' ? o.wall : P.greyBrick, { at: [cx, floor, screenZ] });
          const n = bw > 3.6 ? 2 : 1;
          for (const x of spread(n, x0 + 0.1, x1 - 0.1)) {
            b.lattice(bw / n, leafH - sill, T, { at: [x, floor + sill, screenZ], facing: '+z', pattern, backing: o.front === 'bars' ? P.paperWindow : P.shellWindow, cells: o.windowCells ?? (pattern === 'bars' ? [7, 4] : [4, 5]) });
          }
        }
        // the panel over the leaves up to the beam
        const over = wallH - leafH;
        if (over > 0.05) b.box(bw, over, 0.18, o.wall, { at: [cx, floor + leafH, screenZ] });
      }
    }
  });
  // colliders do not follow a group: placed at `o.at` in the building's own frame
  if (o.collide !== false) b.collider(W + m * 2, D + m * 2, { at: [o.at[0], 0, o.at[2]] });
  return { xs, zs, W, D, floor, beamTop, roofY, top: roofY + o.roofH };
}

/**
 * The eave line of a `curvedRoof` with the given settings, in the roof's frame: the height (below
 * `at`) and the distance out from the wall line where the eave edge runs, so tile-ends and the like
 * can be placed along it. `c` is half the span across the slope.
 */
export function eaveLine(h: number, c: number, overhang: number, sag: number): { drop: number; out: number } {
  const u0 = -overhang / c;
  return { drop: -h * (1 - sag) * 0.8 * u0, out: overhang };
}

/** A row of round tile-ends (wadang) along an eave from u0 to u1 on a face looking along `facing`. */
export function tileEnds(f: Flat, at: V3, facing: Facing, u0: number, u1: number, color: number = P.greyTileLight, step = 0.45, r = 0.09): void {
  const n = Math.max(1, Math.floor((u1 - u0) / step));
  for (let i = 0; i <= n; i++) f.disc(color, at, facing, u0 + ((u1 - u0) * i) / n, 0, r, 5, 0.06);
}

// ------------------------------------------------------------------ furniture of an office

/** A plaque on a wall or a beam: a dark board in a gilt frame with a few abstract strokes. */
export function plaque(b: Builder, f: Flat, at: V3, facing: Facing, w: number, h: number, board: number = P.lacquerBlack, ink: number = P.gold): void {
  f.rect(ink, at, facing, 0, 0, w + 0.14, h + 0.14, 0.05);
  f.rect(board, at, facing, 0, 0.07, w, h, 0.07);
  const n = Math.max(2, Math.round(w / (h * 0.9)));
  const cw = (w * 0.8) / n;
  for (let i = 0; i < n; i++) {
    const u = -w * 0.4 + cw * (i + 0.5);
    const v0 = 0.07 + h * 0.2;
    const v1 = 0.07 + h * 0.8;
    f.stroke(ink, at, facing, u - cw * 0.25, v1, u + cw * 0.25, v1, h * 0.07, 0.09);
    f.stroke(ink, at, facing, u, v1, u - cw * 0.05, v0, h * 0.08, 0.09);
    f.stroke(ink, at, facing, u - cw * 0.3, (v0 + v1) / 2, u + cw * 0.3, v0 + h * 0.12, h * 0.07, 0.09);
  }
}

/** A drum on a wooden stand, its face turned to `rotY`: the grievance drum at a yamen gate. */
export function drum(b: Builder, at: V3, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.box(0.1, 1.5, 0.1, P.lacquerRed, { at: [s * 0.55, 0, 0] }));
      b.box(1.3, 0.1, 0.12, P.lacquerRed, { at: [0, 0.55, 0] });
      b.log(0.45, 0.6, P.lacquerRed, { at: [0, 0.65, 0], axis: 'z', segs: 10 });
      b.cyl(0.43, 0.02, P.paperWindow, { at: [0, 1.1, 0.31], rot: [Math.PI / 2, 0, 0], segs: 10 });
    });
  });
}

/** A hanging lantern: a lit paper drum under a small dark cap. Pools a little light on the ground. */
export function lantern(b: Builder, at: V3, r = 0.24, ground = 0): void {
  return b.loose(() => {
    b.cyl(r, r * 2.2, P.windowLit, { at, segs: 8 });
    b.cyl(r * 0.6, 0.08, P.lacquerBlack, { at: [at[0], at[1] + r * 2.2, at[2]], segs: 8 });
    b.light([at[0], ground, at[2]], 3.2, 0xffb070);
  });
}

/** A stone lion (a crouched blob on a plinth), looking along +Z of its frame. */
export function lion(b: Builder, at: V3, rotY = 0, stone: number = P.jinshanGranite): void {
  return b.lasting(() => {
    b.group({ at, rotY }, () => {
      b.box(0.9, 0.7, 1.2, tint(stone, -0.04), {});
      b.blob(0.42, stone, { at: [0, 1.1, -0.15], stretch: [1, 1.05, 1.25], detail: 0 });
      b.blob(0.3, stone, { at: [0, 1.6, 0.2], detail: 0 });
    });
  });
}

/** A flagpole with a flag streaming toward +X. */
export function flagpole(b: Builder, at: V3, h: number, flag: number = P.sloganRed, base: number = P.concrete): void {
  b.cyl(0.55, 0.4, base, { at, segs: 8 });
  b.cyl(0.07, h, P.steel, { at: [at[0], at[1] + 0.4, at[2]], rTop: 0.04, segs: 6 });
  b.loose(() => b.box(2.1, 1.4, 0.03, flag, { at: [at[0] + 1.08, at[1] + h - 1.2, at[2]], rot: [0, 0.18, 0] }));
}

/** A tree for a courtyard. */
export function courtTree(b: Builder, at: V3, h: number, kind: 'round' | 'pine' | 'bush' | 'conifer' = 'round'): void {
  b.tree(h, { at, kind });
}

/** A paved path or court: a thin slab just above the ground. */
export function pave(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, y = 0, h = 0.06): void {
  b.box(x1 - x0, h, z1 - z0, color, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], jitter: false });
}
