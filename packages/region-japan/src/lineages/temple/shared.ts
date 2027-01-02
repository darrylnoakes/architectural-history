import * as THREE from 'three';
import { P, bays, bracketBandHeight, curvedRoofHeight, mix, tint, type Builder, type CurvedRoofOpts, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Buddhist Temple".
 *
 * Two things in this lineage outlive a stage and are therefore built here from fixed numbers:
 *  - the three-storey tiled pagoda and the front of the cloister of 675, which the refounded temple
 *    of 760 keeps (`pagoda` with HAKUHO_PAGODA, `cloisterFront`);
 *  - the parish temple of 1652, whose hall, bell tower, drum tower, gate, priests' house and graves
 *    are still there round the kindergarten of 1968 (parish.ts).
 * The rest are drawing helpers. The front (the entrance) is at +Z in every stage.
 */

export type Side = '+z' | '-z' | '+x' | '-x';
export const SIDES: Side[] = ['+z', '+x', '-z', '-x'];

// ------------------------------------------------------------------ hand-built triangles

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** An upright box from (x0, y0, z0) to (x1, y1, z1) without its underside. 10 triangles. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (top) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  put(b: Builder, color: number, o?: { jitter?: boolean; at?: Vec3 }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Round posts at the given (x, z) points, merged into one piece. `swell` bulges the lower part (entasis). */
export function posts(b: Builder, pts: [number, number][], r: number, y0: number, h: number, color: number, segs = 5, swell = 0): void {
  const T = new Tri();
  const prof: [number, number][] = swell ? [[r, 0], [r + swell, 0.36], [r * 0.78, 1]] : [[r, 0], [r, 1]];
  for (const [x, z] of pts) {
    for (let k = 0; k + 1 < prof.length; k++) {
      for (let j = 0; j < segs; j++) {
        const a0 = ((j + 0.5) / segs) * Math.PI * 2, a1 = ((j + 1.5) / segs) * Math.PI * 2;
        const c = (a: number, i: number): Vec3 => [x + Math.sin(a) * prof[i][0], y0 + prof[i][1] * h, z + Math.cos(a) * prof[i][0]];
        T.quad(c(a0, k), c(a1, k), c(a1, k + 1), c(a0, k + 1));
      }
    }
  }
  T.put(b, color);
}

/** The points round the edge of a grid of column lines. */
export function ringPts(xs: number[], zs: number[]): [number, number][] {
  const out: [number, number][] = [];
  xs.forEach((x, i) => zs.forEach((z, j) => {
    if (i === 0 || j === 0 || i === xs.length - 1 || j === zs.length - 1) out.push([x, z]);
  }));
  return out;
}

/** Run `fn` in the frame of one face of a w × d body: x along the face, z = 0 on its surface, +z outward. */
export function onSide(b: Builder, side: Side, w: number, d: number, fn: (len: number) => void): void {
  const rotY = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[side];
  const at: Vec3 = side === '+z' ? [0, 0, d / 2] : side === '-z' ? [0, 0, -d / 2] : side === '+x' ? [w / 2, 0, 0] : [-w / 2, 0, 0];
  b.group({ at, rotY }, () => fn(side === '+z' || side === '-z' ? w : d));
}

// ------------------------------------------------------------------ the filling of a bay (local frame of `onSide`)

/** A flat slab standing `out` proud of the surface: its face and four edges, no back. 10 triangles. */
export function slab(b: Builder, x: number, y: number, w: number, h: number, out: number, color: number): void {
  const T = new Tri();
  const a = x - w / 2, c = x + w / 2, d = y + h;
  T.quad([a, y, out], [c, y, out], [c, d, out], [a, d, out]);
  T.quad([a, y, 0], [a, y, out], [a, d, out], [a, d, 0]);
  T.quad([c, y, out], [c, y, 0], [c, d, 0], [c, d, out]);
  T.quad([a, d, out], [c, d, out], [c, d, 0], [a, d, 0]);
  T.quad([a, y, 0], [c, y, 0], [c, y, out], [a, y, out]);
  T.put(b, color);
}

/** A pair of plank doors in a frame. */
export function plankDoors(b: Builder, x: number, y: number, w: number, h: number, leaf: number, frame: number): void {
  slab(b, x, y, w, h, 0.09, frame);
  const T = new Tri();
  for (const s of [-1, 1]) {
    const c = x + s * (w / 4 - 0.03), k = w / 4 - 0.07;
    T.quad([c - k, y + 0.04, 0.1], [c + k, y + 0.04, 0.1], [c + k, y + h - 0.12, 0.1], [c - k, y + h - 0.12, 0.1]);
  }
  T.put(b, leaf);
}

/** The window of early temples (renjimado): upright bars, painted green, in a red frame. */
export function barWindow(b: Builder, x: number, y: number, w: number, h: number, frame: number, bar: number = P.glazeGreen, n = 6): void {
  slab(b, x, y - 0.12, w + 0.24, h + 0.24, 0.07, frame);
  const D = new Tri();
  D.quad([x - w / 2, y, 0.085], [x + w / 2, y, 0.085], [x + w / 2, y + h, 0.085], [x - w / 2, y + h, 0.085]);
  D.put(b, P.black, { jitter: false });
  const T = new Tri();
  for (let i = 0; i < n; i++) {
    const c = x - w / 2 + ((i + 0.5) / n) * w;
    const k = (w / n) * 0.3;
    T.quad([c - k, y, 0.12], [c + k, y, 0.12], [c + k, y + h, 0.12], [c - k, y + h, 0.12]);
  }
  T.put(b, bar);
}

/** A lattice shutter (shitomi) filling a bay, in two leaves; `up` swings the top one out and hooks it open. */
export function shitomi(b: Builder, x: number, y: number, w: number, h: number, wood: number, up = false): void {
  const back = tint(P.sugiBoard, -0.1);
  const n = Math.max(4, Math.round(w / 0.34));
  const half = h * 0.5;
  if (!up) {
    // both leaves in one piece: boards behind, the grid standing off them
    const F = new Tri();
    const q = (x0: number, x1: number, y0: number, y1: number, z: number) => F.quad([x + x0, y + y0, z], [x + x1, y + y0, z], [x + x1, y + y1, z], [x + x0, y + y1, z]);
    slab(b, x, y, w, h, 0.03, back);
    for (let i = 0; i <= n; i++) q((i / n - 0.5) * (w - 0.05) - 0.025, (i / n - 0.5) * (w - 0.05) + 0.025, 0, h, 0.065);
    for (const l of [0, half + 0.02]) for (let i = 0; i <= 3; i++) q(-w / 2, w / 2, l + (i / 3) * (half - 0.07), l + (i / 3) * (half - 0.07) + 0.05, 0.075);
    F.put(b, wood);
    return;
  }
  slab(b, x, y, w, h, 0.03, P.black);
  // a reed blind (misu) rolled half-way down inside
  slab(b, x, y + h * 0.5, w * 0.94, h * 0.42, 0.05, tint(P.tatami, -0.12));
  slab(b, x, y + h * 0.48, w * 0.94, 0.07, 0.09, tint(P.tatami, -0.25));
  // the raised leaf, hung level from the lintel
  const T = new Tri();
  const yy = y + h - 0.05;
  T.box(x - w / 2, x + w / 2, yy - 0.06, yy, 0.05, half);
  T.quad([x - w / 2, yy - 0.06, 0.05], [x + w / 2, yy - 0.06, 0.05], [x + w / 2, yy - 0.06, half], [x - w / 2, yy - 0.06, half]);
  T.put(b, wood);
}

/** A sliding screen (shoji): paper behind a grid of thin bars on a boarded foot. About 25 triangles, flat. */
export function shoji(b: Builder, x: number, y: number, w: number, h: number, wood: number, out = 0.04, lower = 0.3, cells: [number, number] = [3, 4]): void {
  const D = new Tri(), F = new Tri();
  const q = (T: Tri, x0: number, x1: number, y0: number, y1: number, z: number) => T.quad([x + x0, y + y0, z], [x + x1, y + y0, z], [x + x1, y + y1, z], [x + x0, y + y1, z]);
  const k = w / 2;
  q(D, -k, k, h * lower, h, out);
  q(F, -k, k, 0, h * lower, out + 0.02);
  for (const s of [-1, 1]) q(F, s * k - 0.035, s * k + 0.035, 0, h, out + 0.03);
  q(F, -k, k, h - 0.07, h, out + 0.03);
  for (let i = 1; i < cells[0]; i++) q(F, -k + (w * i) / cells[0] - 0.012, -k + (w * i) / cells[0] + 0.012, h * lower, h, out + 0.02);
  for (let i = 1; i < cells[1]; i++) {
    const c = h * (lower + ((1 - lower) * i) / cells[1]);
    q(F, -k, k, c - 0.012, c + 0.012, out + 0.02);
  }
  D.put(b, P.shojiPaper);
  F.put(b, wood);
}

/** The cusped window of the Zen manner (katomado): a bell-shaped opening in a dark frame. */
export function katomado(b: Builder, x: number, y: number, w: number, h: number, frame: number, pane: number = P.shojiPaper): void {
  const shape = (W: number, H: number): [number, number][] => {
    // right half from the foot up: splayed foot, straight side, shoulder cusps, ogee point
    const r: [number, number][] = [[0.54, 0], [0.46, 0.3], [0.45, 0.6], [0.4, 0.74], [0.29, 0.79], [0.24, 0.86], [0.12, 0.9], [0, 1]];
    const pts = r.map(([u, v]) => [u * W, v * H] as [number, number]);
    return [...pts, ...pts.slice(0, -1).reverse().map(([u, v]) => [-u, v] as [number, number])].reverse();
  };
  b.extrude(shape(w + 0.3, h + 0.26), 0.1, frame, { at: [x, y - 0.1, 0.04] });
  b.extrude(shape(w, h), 0.1, pane, { at: [x, y, 0.07] });
  const T = new Tri();
  for (const k of [-0.22, 0, 0.22]) T.box(x + k * w - 0.025, x + k * w + 0.025, y + 0.02, y + h * (k ? 0.8 : 0.96), 0.1, 0.15, false);
  T.put(b, frame);
}

/** A pair of panelled doors on pivots (sangarado) with lattice in the upper panels. */
export function panelDoors(b: Builder, x: number, y: number, w: number, h: number, wood: number): void {
  b.panel(w, h, tint(wood, -0.08), { at: [x, y, 0], facing: '+z', depth: 0.05 });
  const n = Math.max(2, Math.round(w / 0.75));
  const lw = w / n;
  const T = new Tri();
  for (let i = 0; i < n; i++) {
    const x0 = x - w / 2 + i * lw, x1 = x0 + lw;
    for (const [a, c, y0, y1] of [[x0, x0 + 0.08, 0, h], [x1 - 0.08, x1, 0, h], [x0, x1, 0, 0.1], [x0, x1, h * 0.42, h * 0.42 + 0.08], [x0, x1, h * 0.55, h * 0.55 + 0.08], [x0, x1, h - 0.1, h]] as const) {
      T.quad([a, y + y0, 0.1], [c, y + y0, 0.1], [c, y + y1, 0.1], [a, y + y1, 0.1]);
    }
    for (let k = 1; k < 4; k++) {
      const c = x0 + (lw * k) / 4;
      T.quad([c - 0.015, y + h * 0.6, 0.09], [c + 0.015, y + h * 0.6, 0.09], [c + 0.015, y + h * 0.95, 0.09], [c - 0.015, y + h * 0.95, 0.09]);
    }
  }
  T.put(b, wood);
}

// ------------------------------------------------------------------ the brackets of the seventh century

/**
 * Cloud-shaped brackets (kumo-hijiki): one broad arm of curling outline on each column, reaching
 * `proj` out to an outer beam. `xs` and `zs` are the column lines; the corners get a diagonal arm.
 * The band is `h` high from y. About 16 triangles an arm.
 */
export function cloudBand(b: Builder, xs: number[], zs: number[], y: number, h: number, proj: number, color: number): void {
  const T = new Tri();
  const X = xs[xs.length - 1], Z = zs[zs.length - 1];
  const g = 0.13;
  const prof: [number, number][] = [[0.05, 0], [0.4, 0.12], [0.62, 0.34], [0.94, 0.62], [1, 1]];
  const arm = (x: number, z: number, nx: number, nz: number, k: number) => {
    const at = (o: number, v: number, s: number): Vec3 => [x + nx * o * proj * k + nz * s * g, y + v * h, z + nz * o * proj * k - nx * s * g];
    for (const s of [1, -1]) for (let i = 0; i + 1 < prof.length; i++) {
      const p = at(prof[i][0], prof[i][1], s), q = at(prof[i + 1][0], prof[i + 1][1], s), c = at(0, 1, s);
      if (s > 0) T.tri(p, q, c);
      else T.tri(q, p, c);
    }
    for (let i = 0; i + 1 < prof.length; i++) T.quad(at(prof[i][0], prof[i][1], -1), at(prof[i][0], prof[i][1], 1), at(prof[i + 1][0], prof[i + 1][1], 1), at(prof[i + 1][0], prof[i + 1][1], -1));
  };
  for (const x of xs.slice(1, -1)) for (const s of [1, -1]) arm(x, s * Z, 0, s, 1);
  for (const z of zs.slice(1, -1)) for (const s of [1, -1]) arm(s * X, z, s, 0, 1);
  const q = Math.SQRT1_2;
  for (const s of [1, -1]) for (const u of [1, -1]) arm(s * X, u * Z, s * q, u * q, Math.SQRT2);
  for (const s of [1, -1]) {
    T.box(-X - proj, X + proj, y + h * 0.82, y + h, s * (Z + proj) - 0.08, s * (Z + proj) + 0.08);
    T.box(s * (X + proj) - 0.08, s * (X + proj) + 0.08, y + h * 0.82, y + h, -Z - proj, Z + proj);
  }
  T.put(b, color);
}

// ------------------------------------------------------------------ the pagoda

export interface PagodaOpts {
  /** Width of the body at each storey, wall heights, eave overhangs. */
  w: [number, number, number];
  wall: [number, number, number];
  over: [number, number, number];
  /** Level of the lowest floor: the top of a stone platform, or a raised board floor. */
  base: number;
  platform?: number;
  size: number;
  tiers: number;
  /** Cloud-shaped arms of the seventh century in place of block-and-arm sets. */
  cloud?: boolean;
  /** Bracket sets are this fraction of the storey's width apart. */
  setsPer: number;
  /** Fall of each eave, from the body above to its edge, and rise of the top roof. */
  fall: number;
  rise: number;
  finial: number;
  roof: number;
  ridge: number;
  bark?: boolean;
  wood: number;
  wallColor: number;
  soffit: number;
  windows: 'green' | 'plain';
  upturn: number;
}

/** A roof starts this far above the brackets, so that their outer beam stays under the boards of the eave. */
export const SEAT = 0.3;

/** The levels of a pagoda's storeys: floor, wall top, bracket top, eave edge, and where the skirt meets the body above. */
export function pagodaLevels(o: PagodaOpts): { y0: number; yW: number; yB: number; yE: number; yR: number }[] {
  const bh = bracketBandHeight({ size: o.size, tiers: o.tiers });
  const out = [];
  let y0 = o.base;
  for (let i = 0; i < 3; i++) {
    const yW = y0 + o.wall[i];
    const yB = yW + bh;
    const yE = yB + 0.12 - 0.24 * o.over[i];
    const yR = yE + o.fall;
    out.push({ y0, yW, yB, yE, yR });
    y0 = yR - 0.12;
  }
  return out;
}
/** The height of the tip of the finial. */
export const pagodaTop = (o: PagodaOpts) => pagodaLevels(o)[2].yB + SEAT + o.rise + o.finial;

/** The bronze finial (sorin) h high standing at y: dew basin, bowl, nine rings, flame and jewels on the mast. */
export function sorin(b: Builder, y: number, h: number, metal: number): void {
  const k = h / 7;
  b.box(0.95 * k, 0.5 * k, 0.95 * k, metal, { at: [0, y - 0.1, 0] });
  b.dome(0.46 * k, metal, { at: [0, y + 0.4 * k, 0], squash: 0.75, segs: 8 });
  b.cyl(0.08 * k, 6.4 * k, metal, { at: [0, y + 0.5 * k, 0], segs: 5 });
  for (let i = 0; i < 9; i++) b.cyl((0.48 - 0.02 * i) * k, 0.09 * k, metal, { at: [0, y + (1.15 + 0.38 * i) * k, 0], segs: 6 });
  for (const a of [0, Math.PI / 2]) b.extrude([[-0.12 * k, 0], [0.12 * k, 0], [0.42 * k, 0.55 * k], [0.2 * k, 1.05 * k], [0, 1.3 * k], [-0.2 * k, 1.05 * k], [-0.42 * k, 0.55 * k]], 0.04, metal, { at: [0, y + 4.7 * k, 0], rotY: a });
  b.sphere(0.17 * k, metal, { at: [0, y + 6.35 * k, 0], segs: 6 });
  b.sphere(0.2 * k, metal, { at: [0, y + 6.75 * k, 0], segs: 6 });
}

/** A square three-storey pagoda. Fixed numbers and no random positions: the same options give the same pieces. */
export function pagoda(b: Builder, at: Vec3, o: PagodaOpts): void {
  const lv = pagodaLevels(o);
  const roofing = { sag: 0.16, upturn: o.upturn, sweep: 1, reach: 0.35, segs: 2, ridgeColor: o.ridge, soffit: o.soffit, horn: 0, ...(o.bark ? { edge: 0.24, hips: false } : {}) };
  b.group({ at }, () => {
    if (o.platform) b.terrace(o.w[0] + 3.6, o.w[0] + 3.6, o.base, o.platform, { stairs: ['+z', '-z'], stairW: 1.9, top: tint(o.platform, 0.03) });
    else b.veranda(o.w[0], o.w[0], 1.05, o.wood, { only: SIDES, h: o.base, spacing: 2.2, steps: [{ side: '+z', w: 1.5, kind: 'timber' }] });
    lv.forEach((L, i) => {
      const w = o.w[i];
      const h = L.yW - L.y0;
      const xs = bays([w * 0.31, w * 0.38, w * 0.31]);
      b.box(w, h, w, o.wallColor, { at: [0, L.y0, 0] });
      posts(b, ringPts(xs, xs), i === 0 ? 0.17 : 0.13, L.y0, h, o.wood, i ? 4 : 6);
      b.box(w + 0.26, 0.2, w + 0.26, o.wood, { at: [0, L.yW - 0.2, 0] });
      const dh = i === 0 ? h - 0.65 : h - 0.45;
      for (const s of SIDES) {
        onSide(b, s, w, w, () => {
          slab(b, 0, L.y0, w * 0.38 - 0.24, dh, 0.08, tint(o.wood, -0.05));
          if (i > 0) return;
          for (const x of [-w * 0.345, w * 0.345]) {
            if (o.windows === 'green') barWindow(b, x, L.y0 + 1.05, w * 0.18, 1.05, o.wood, P.glazeGreen, 5);
            else barWindow(b, x, L.y0 + 1.0, w * 0.18, 0.95, o.wood, tint(o.wood, 0.05), 5);
          }
        });
      }
      // tie rails on the ground floor; a low railing round the storeys above
      if (i === 0) b.box(w + 0.2, 0.16, w + 0.2, o.wood, { at: [0, L.y0, 0] });
      else {
        const R = new Tri();
        const e = w / 2 + 0.42;
        for (const [y0, y1] of [[0.05, 0.12], [0.26, 0.31], [0.44, 0.52]]) {
          for (const s of [-1, 1]) {
            R.box(-e - 0.12, e + 0.12, L.y0 + y0, L.y0 + y1, s * e - 0.035, s * e + 0.035);
            R.box(s * e - 0.035, s * e + 0.035, L.y0 + y0, L.y0 + y1, -e - 0.12, e + 0.12);
          }
        }
        R.put(b, o.wood);
      }
      if (o.cloud) cloudBand(b, [-w / 2, ...(i < 2 ? [xs[1], xs[2]] : []), w / 2], [-w / 2, ...(i < 2 ? [xs[1], xs[2]] : []), w / 2], L.yW, L.yB - L.yW, 0.85, o.wood);
      else b.bracketBand(w, w, o.wood, { at: [0, L.yW, 0], size: o.size, tiers: o.tiers, spacing: i === 0 ? w * o.setsPer : w });
      if (i < 2) {
        const up = o.w[i + 1];
        b.eaveSkirt(up, up, (w - up) / 2 + o.over[i], o.fall, o.roof, { at: [0, L.yE, 0], ...roofing });
      }
    });
    const T = lv[2];
    b.curvedRoof(o.w[2], o.w[2], o.rise, o.roof, { at: [0, T.yB + SEAT, 0], form: 'pyramid', overhang: o.over[2], drop: 0.24 * o.over[2], finial: 0, ridgeEnds: 'none', ...roofing });
    sorin(b, T.yB + SEAT + o.rise, o.finial, mix(P.bronze, P.copperGreen, 0.35));
  });
}

// ------------------------------------------------------------------ the early temple: numbers shared by 675 and 760

/** Paint and stone of the early temple. The oxide red of the time was browner than a shrine's vermilion. */
export const EARLY = {
  red: mix(P.shuNuri, P.templeRed, 0.3),
  plaster: P.shikkui,
  tile: mix(P.ibushiTileOld, P.ibushiTile, 0.3),
  tileRidge: tint(P.ibushiTileOld, -0.07),
  stone: P.jinshanGranite,
  court: mix(P.rakedGravel, P.sand, 0.4),
};

export const HAKUHO_PAGODA: PagodaOpts = {
  w: [5.9, 4.7, 3.6],
  wall: [2.9, 1.55, 1.4],
  over: [2.6, 2.4, 2.25],
  base: 1.15,
  platform: EARLY.stone,
  size: 0.36,
  tiers: 2,
  cloud: true,
  setsPer: 0.5,
  fall: 1.45,
  rise: 2.0,
  finial: 6.6,
  roof: EARLY.tile,
  ridge: EARLY.tileRidge,
  wood: EARLY.red,
  wallColor: EARLY.plaster,
  soffit: EARLY.red,
  windows: 'green',
  upturn: 0.22,
};
export const HAKUHO_PAGODA_AT: Vec3 = [-10.6, 0, 8.5];

/** Centre lines of the cloister's walks: its sides at x = ±CL_X, its front at z = CL_F. */
export const CL_X = 21.4;
export const CL_F = 25.2;
const WALK = 3.0;
const EAVE = 2.75;

/** A straight length of cloister walk along X or Z: an outer wall with barred windows, an open row of columns inside, a tiled roof. */
export function walk(b: Builder, x0: number, z0: number, x1: number, z1: number, out: Side): void {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  const rotY = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[out];
  const at: Vec3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
  const red = EARLY.red;
  b.collider(alongX ? len : 0.3, alongX ? 0.3 : len, { at: [at[0] + (out === '+x' ? 1.2 : out === '-x' ? -1.2 : 0), 0, at[2] + (out === '+z' ? 1.2 : out === '-z' ? -1.2 : 0)] });
  b.group({ at, rotY }, () => {
    b.box(len, 0.3, WALK + 0.5, EARLY.stone);
    const n = Math.max(1, Math.round(len / 3.4));
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (i / n) * len;
      pts.push([Math.max(-len / 2 + 0.1, Math.min(len / 2 - 0.1, x)), -1.2], [Math.max(-len / 2 + 0.1, Math.min(len / 2 - 0.1, x)), 1.2]);
    }
    b.box(len, EAVE - 0.3, 0.14, EARLY.plaster, { at: [0, 0.3, 1.2] });
    posts(b, pts, 0.15, 0.3, EAVE - 0.35, red, 4);
    b.sym((s) => b.box(len, 0.2, 0.18, red, { at: [0, EAVE - 0.3, s * 1.2] }));
    b.box(len, 0.14, 0.24, red, { at: [0, 0.3, 1.2] });
    // the barred windows
    const G = new Tri(), D = new Tri();
    for (let i = 0; i < n; i++) {
      const c = -len / 2 + ((i + 0.5) / n) * len;
      D.quad([c - 0.95, 1.15, 1.29], [c + 0.95, 1.15, 1.29], [c + 0.95, 2.1, 1.29], [c - 0.95, 2.1, 1.29]);
      G.quad([c + 0.95, 1.15, 1.11], [c - 0.95, 1.15, 1.11], [c - 0.95, 2.1, 1.11], [c + 0.95, 2.1, 1.11]);
      for (let k = 0; k < 5; k++) {
        const x = c - 0.95 + ((k + 0.5) / 5) * 1.9;
        G.quad([x - 0.09, 1.15, 1.31], [x + 0.09, 1.15, 1.31], [x + 0.09, 2.1, 1.31], [x - 0.09, 2.1, 1.31]);
      }
    }
    D.put(b, P.black, { jitter: false });
    G.put(b, P.glazeGreen);
    b.gable(len, 2.4, 0.95, EARLY.tile, { at: [0, EAVE, 0], ridge: 'x', overhang: 0.6, thick: 0.16, wall: EARLY.plaster });
    b.box(len, 0.24, 0.3, EARLY.tileRidge, { at: [0, EAVE + 1.02, 0] });
  });
}

/** The middle gate (chumon) and the front and side walks of the cloister, back to z = `back`. */
export function cloisterFront(b: Builder, back: number): void {
  const red = EARLY.red;
  const gw = 7.6;
  b.sym((s) => {
    walk(b, s * (gw / 2 + 0.3), CL_F, s * (CL_X + 1.2), CL_F, '+z');
    walk(b, s * CL_X, CL_F - 1.2, s * CL_X, back, s > 0 ? '+x' : '-x');
  });
  // ---- the gate: three bays, the middle one open, under a gabled roof higher than the walks
  b.group({ at: [0, 0, CL_F] }, () => {
    const gd = 4.0, h = 3.7;
    b.terrace(gw + 1.6, gd + 1.4, 0.6, EARLY.stone, { stairs: ['+z', '-z'], stairW: 2.8 });
    const xs = bays([2.3, 3.0, 2.3]), zs = [-gd / 2, 0, gd / 2];
    posts(b, xs.flatMap((x) => zs.map((z) => [x, z] as [number, number])), 0.19, 0.6, h, red, 8);
    for (const x of [-2.65, 2.65]) {
      b.box(2.3, h, 0.14, EARLY.plaster, { at: [x, 0.6, 0] });
      b.collider(2.5, 3.8, { at: [x, 0, CL_F] });
    }
    // the doors stand open against the middle line
    b.sym((s) => b.box(0.1, 2.9, 1.35, tint(red, -0.06), { at: [s * 1.36, 0.6, -0.72] }));
    b.sym((s) => b.box(0.14, h, gd, EARLY.plaster, { at: [(s * gw) / 2, 0.6, 0] }));
    for (const z of zs) b.box(gw + 0.4, 0.28, 0.24, red, { at: [0, 0.6 + h - 0.28, z] });
    // plain bearing blocks on the columns carry a purlin
    b.box(gw + 2, 0.22, 0.24, red, { at: [0, 0.6 + h + 0.26, gd / 2] });
    b.box(gw + 2, 0.22, 0.24, red, { at: [0, 0.6 + h + 0.26, -gd / 2] });
    posts(b, xs.flatMap((x) => [[x, gd / 2], [x, -gd / 2]] as [number, number][]), 0.27, 0.6 + h, 0.27, red, 4);
    const y = 0.6 + h + 0.5;
    b.curvedRoof(gw, gd, 1.9, EARLY.tile, { at: [0, y, 0], form: 'xuanshan', ridge: 'x', overhang: 1.6, drop: 0.5, verge: 1.1, sag: 0.16, upturn: 0.12, sweep: 1, segs: 2, ridgeEnds: 'oni', ridgeH: 0.4, ridgeColor: EARLY.tileRidge, barge: red, gegyo: false, wall: EARLY.plaster });
  });
}

// ------------------------------------------------------------------ small things

/** Irregular flat stepping stones along a path of points. */
export function stepStones(b: Builder, pts: Vec3[], r: number, color: number): void {
  const T = new Tri();
  pts.forEach(([x, y, z], i) => {
    const n = 6;
    const ring = (h: number, k: number): Vec3[] => Array.from({ length: n }, (_, j) => {
      const a = (j / n) * Math.PI * 2 + i;
      const q = r * k * (0.85 + ((i * 7 + j * 5) % 6) * 0.06);
      return [x + Math.sin(a) * q * 1.15, y + h, z + Math.cos(a) * q];
    });
    const lo = ring(-0.1, 1.05), hi = ring(0.08, 1);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      T.quad(lo[j], lo[k], hi[k], hi[j]);
      T.tri(hi[j], hi[k], [x, y + 0.08, z]);
    }
  });
  T.put(b, color);
}

/** A temple bell (bonsho): long, straight-sided, with a lip; its mouth at `at`, h tall. */
export function bonsho(b: Builder, at: Vec3, h: number, metal: number): void {
  b.lathe([[h * 0.36, 0], [h * 0.35, h * 0.08], [h * 0.32, h * 0.12], [h * 0.29, h * 0.7], [h * 0.22, h * 0.86], [0.01, h * 0.9]], metal, { at, segs: 10, jitter: false });
  b.box(h * 0.14, h * 0.16, h * 0.08, metal, { at: [at[0], at[1] + h * 0.86, at[2]], jitter: false });
}

/** A tall straight cedar (sugi): a bare lower trunk and a narrow dark crown. About 40 triangles. */
export function sugi(b: Builder, at: Vec3, h: number, color: number = P.leafDark): void {
  return b.lasting(() => {
    b.group({ at }, () => {
      b.cyl(h * 0.026, h * 0.5, mix(P.bark, P.bengara, 0.25), { segs: 5, rTop: h * 0.018 });
      b.cone(h * 0.15, h * 0.42, color, { at: [0, h * 0.26, 0], segs: 7 });
      b.cone(h * 0.115, h * 0.42, tint(color, 0.03), { at: [0, h * 0.5, 0], segs: 7 });
      b.cone(h * 0.07, h * 0.28, tint(color, 0.05), { at: [0, h * 0.74, 0], segs: 6 });
    });
  });
}

/** Fan rafters (ogi-daruki) under the eaves of a roof w × d: spread out from the middle to the corners. Merged; 6 triangles each. */
export function fanRafters(b: Builder, w: number, d: number, h: number, o: CurvedRoofOpts, y: number, under: number, n: number, color: number): void {
  const T = new Tri();
  const ov = (o.overhang ?? 1) - 0.12;
  const up = o.upturn ?? 0;
  for (const s of SIDES) {
    const along = s === '+z' || s === '-z';
    const L = along ? w : d, C = along ? d : w;
    const eave = y + curvedRoofHeight(C, h, C / 2 + ov, o) - under;
    const inner = y + curvedRoofHeight(C, h, C / 2, o) - under;
    const place = (u: number, v: number, yy: number): Vec3 => (s === '+z' ? [u, yy, v] : s === '-z' ? [-u, yy, -v] : s === '+x' ? [v, yy, -u] : [-v, yy, u]);
    for (let i = 0; i < n; i++) {
      const k = ((i + 0.5) / n) * 2 - 1;
      const u0 = (k * L) / 2, u1 = k * (L / 2 + ov);
      const lift = up * Math.pow(Math.abs(k), 2.2);
      const a = (u: number, v: number, yy: number) => place(u, v, yy);
      const g = 0.05, t = 0.13, v0 = C / 2 - 0.05, v1 = C / 2 + ov;
      T.quad(a(u0 - g, v0, inner - t), a(u0 + g, v0, inner - t), a(u1 + g, v1, eave + lift - t), a(u1 - g, v1, eave + lift - t));
      T.quad(a(u0 - g, v0, inner), a(u0 - g, v0, inner - t), a(u1 - g, v1, eave + lift - t), a(u1 - g, v1, eave + lift));
      T.quad(a(u0 + g, v0, inner - t), a(u0 + g, v0, inner), a(u1 + g, v1, eave + lift), a(u1 + g, v1, eave + lift - t));
    }
  }
  T.put(b, color);
}

// ------------------------------------------------------------------ light roofs for the lesser buildings

export interface LightRoofOpts {
  at: Vec3;
  form?: 'irimoya' | 'gable' | 'pyramid';
  ridge?: 'x' | 'z';
  overhang: number;
  drop: number;
  sag?: number;
  upturn?: number;
  gableAt?: number;
  verge?: number;
  ridgeH?: number;
  ridgeColor: number;
  /** Colour under the eaves (default the roof colour). */
  soffit?: number;
  barge?: number;
  bargeH?: number;
  wall?: number;
  jitter?: boolean;
}

/**
 * A curved tile roof with ridges and end tiles for towers, gates and side buildings: the outline of the
 * kit's `curvedRoof` for about 250 triangles in place of 650 to 850. `at` is the wall plate, as there.
 */
export function lightRoof(b: Builder, w0: number, d0: number, h: number, color: number, o: LightRoofOpts): void {
  const form = o.form ?? 'irimoya', turn = o.ridge === 'z';
  const w = turn ? d0 : w0, d = turn ? w0 : d0;
  const ov = o.overhang, sag = o.sag ?? 0.24, up = o.upturn ?? 0.1, verge = o.verge ?? 0.5, rh = o.ridgeH ?? 0.34;
  const A = w / 2 + ov, B = d / 2 + ov, th = 0.16;
  const prof = (s: number): number => {
    if (s <= ov) return -o.drop * (1 - s / ov);
    const v = (s - ov) / (d / 2);
    return h * (v - sag * 1.6 * v * (1 - v));
  };
  const R = new Tri(), U = new Tri(), G = new Tri(), V = new Tri(), K = new Tri();
  // a quad turned to face along n
  const f = (T: Tri, a: Vec3, c: Vec3, e: Vec3, g: Vec3, n: Vec3) => {
    const p = [0, 1, 2].map((i) => e[i] - a[i]), q = [0, 1, 2].map((i) => g[i] - c[i]);
    const m = (p[1] * q[2] - p[2] * q[1]) * n[0] + (p[2] * q[0] - p[0] * q[2]) * n[1] + (p[0] * q[1] - p[1] * q[0]) * n[2];
    if (m >= 0) T.quad(a, c, e, g);
    else T.quad(g, e, c, a);
  };
  const lower = (v: Vec3, y: number): Vec3 => [v[0], v[1] - y, v[2]];
  /** A tile ridge along a line: two sides and a top on each length. */
  const ridge = (pts: Vec3[], hw: number, hh: number, end: boolean) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * hw, nz = ((q[0] - p[0]) / l) * hw;
      const m = (v: Vec3, s: number, y: number): Vec3 => [v[0] + s * nx, v[1] + y, v[2] + s * nz];
      f(K, m(p, 1, hh), m(q, 1, hh), m(q, -1, hh), m(p, -1, hh), [0, 1, 0]);
      for (const s of [1, -1]) f(K, m(p, s, -0.06), m(q, s, -0.06), m(q, s, hh), m(p, s, hh), [s * nx, 0, s * nz]);
    }
    if (end) {
      const [x, y, z] = pts[0], e = hw * 1.25;
      K.box(x - e, x + e, y - 0.08, y + hh * 1.7, z - e, z + e);
    }
  };
  const S = [1, -1];

  let sg = B; // where the hipped part ends
  if (form === 'irimoya') {
    let lo = ov, hi = B;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (prof(m) < h * (o.gableAt ?? 0.3)) lo = m;
      else hi = m;
    }
    sg = lo;
  }
  if (form !== 'gable') {
    const steps = form === 'pyramid' ? [0, ov, ov + d / 4, B] : [0, ov, sg];
    const ring = (s: number, x: number, z: number): Vec3 => [x * Math.max(0, A - s), prof(s) + (s ? 0 : up), z * Math.max(0, B - s)];
    for (let k = 0; k + 1 < steps.length; k++) {
      const s = steps[k], t = steps[k + 1];
      for (const c of S) for (const long of [true, false]) {
        const p = (u: number, r: number): Vec3 => (long ? ring(r, u, c) : ring(r, c, u));
        const n: Vec3 = long ? [0, 1, c * 0.4] : [c * 0.4, 1, 0];
        const out: Vec3 = long ? [0, 0, c] : [c, 0, 0];
        if (k) {
          f(R, p(-1, s), p(1, s), p(1, t), p(-1, t), n);
          continue;
        }
        // the eave: lowest in the middle, rising to the corners
        const mid: Vec3 = long ? [0, prof(0), c * B] : [c * A, prof(0), 0];
        const top: Vec3 = long ? [0, prof(t), c * (B - t)] : [c * (A - t), prof(t), 0];
        for (const e of S) {
          f(R, mid, p(e, 0), p(e, t), top, n);
          f(R, lower(mid, th), lower(p(e, 0), th), p(e, 0), mid, out);
          f(U, lower(mid, th), lower(p(e, 0), th), lower(p(e, t), th), lower(top, th), [0, -1, 0]);
        }
      }
    }
    for (const x of S) for (const z of S) ridge(steps.map((s) => ring(s, x, z)), 0.12, 0.17, true);
  }
  const barge = o.bargeH ?? 0.28;
  if (form !== 'pyramid') {
    const steps = form === 'gable' ? [0, ov, ov + d / 4, B] : [sg, (sg + B) / 2, B];
    const xg = form === 'gable' ? w / 2 : A - sg, X = xg + verge;
    for (const z of S) for (let k = 0; k + 1 < steps.length; k++) {
      const p = (x: number, i: number): Vec3 => [x, prof(steps[i]), z * (B - steps[i])];
      f(R, p(-X, k), p(X, k), p(X, k + 1), p(-X, k + 1), [0, 1, z * 0.4]);
      if (form === 'gable') {
        f(U, lower(p(-X, k), 0.1), lower(p(X, k), 0.1), lower(p(X, k + 1), 0.1), lower(p(-X, k + 1), 0.1), [0, -1, 0]);
        if (!k) f(R, lower(p(-X, 0), 0.1), lower(p(X, 0), 0.1), p(X, 0), p(-X, 0), [0, 0, z]);
      }
      for (const x of S) {
        for (const e of S) f(V, p(x * X, k), p(x * X, k + 1), lower(p(x * X, k + 1), barge), lower(p(x * X, k), barge), [x * e, 0, 0]);
        if (form === 'irimoya' || k) {
          const y0 = form === 'gable' ? -0.18 : prof(sg) - 0.1;
          const a = p(x * xg, k), c = p(x * xg, k + 1);
          f(G, [a[0], y0, a[2]], [c[0], y0, c[2]], c, a, [x, 0, 0]);
        }
      }
    }
    for (const x of S) for (const z of S) ridge(steps.map((s): Vec3 => [x * (X - 0.14), prof(s), z * (B - s)]), 0.12, 0.16, form === 'gable');
    K.box(-X, X, h - 0.1, h + rh, -0.15, 0.15);
    for (const x of S) K.box(x * X - 0.12, x * X + 0.12, h - 0.16, h + rh * 1.6, -0.24, 0.24);
  } else {
    K.box(-0.3, 0.3, h - 0.1, h + 0.28, -0.3, 0.3);
    K.box(-0.13, 0.13, h + 0.28, h + 0.85, -0.13, 0.13);
  }
  // the tiles lie their own thickness above the plate, clear of the beams
  b.group({ at: [o.at[0], o.at[1] + 0.16, o.at[2]], rotY: turn ? Math.PI / 2 : 0 }, () => {
    const q = o.jitter === undefined ? undefined : { jitter: o.jitter };
    R.put(b, color, q);
    U.put(b, o.soffit ?? tint(color, -0.12), q);
    G.put(b, o.wall ?? color, q);
    V.put(b, o.barge ?? color, q);
    K.put(b, o.ridgeColor, q);
  });
}
