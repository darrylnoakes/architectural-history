import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the farm lineage. The plot is 34 m along the path (X) by 30 m deep (Z): x from -17 to
 * 17, z from -15 to 15, the path at the front (+Z). Every farm stage on the plot has the same creek
 * along the back (dug with `creek`), where the boats land, and the fields between the house and the
 * creek. The ground is never raised: paddies are shallow flooded panels a few centimetres up, banks
 * and dykes are built on it, ponds and creeks are dug into it.
 */

export const PW = 34;
export const PD = 30;

/** The creek along the back of the farm plot: its edges, depth and water level. */
export const CREEK = { x0: -16.6, x1: 16.6, z0: -14.8, z1: -10.4, depth: 1.25, water: -0.8 };

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o.mat, glow: o.glow, jitter: false });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** A thin flat patch on the ground: a yard, a path, a threshing floor. */
export function patch(b: Builder, w: number, d: number, color: number, at: [number, number], h = 0.03, rotY = 0): void {
  b.box(w, h, d, color, { at: [at[0], 0, at[1]], jitter: false, rotY });
}

/**
 * Many flat rectangles on one wall plane as a single piece: slogan strokes, window bars, tile joints.
 * `rects` are [x, y, w, h] in the wall's frame (x to the right as you face the wall, y up from `at`);
 * each stands `off` proud of the surface.
 */
export function flats(
  b: Builder,
  rects: [number, number, number, number][],
  color: number,
  at: Vec3,
  facing: Facing,
  off = 0.04,
  o: { mat?: 'matte' | 'glass'; glow?: boolean } = {},
): void {
  if (!rects.length) return;
  const pos: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y1 = y + h;
    pos.push(x0, y, off, x1, y, off, x1, y1, off, x0, y, off, x1, y1, off, x0, y1, off);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false, mat: o.mat, glow: o.glow }, facingAngle(facing));
}

/**
 * A row of `n` large written characters as abstract strokes (never real or fake characters): each a
 * square of side `size` filled with three to five bars. `at` is the bottom centre of the row on the
 * wall. Used for the slogans of the commune years and for name boards.
 */
export function strokes(b: Builder, n: number, size: number, color: number, at: Vec3, facing: Facing, seed = 1, gap = 0.3): void {
  const rnd = (i: number) => {
    const h = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    return h - Math.floor(h);
  };
  const r: [number, number, number, number][] = [];
  const t = size * 0.13;
  const step = size * (1 + gap);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * step;
    // a frame of strokes: one or two long horizontals, one or two verticals, a short dash or two
    const hs = 1 + Math.floor(rnd(k++) * 2);
    for (let j = 0; j < hs; j++) {
      const y = size * (0.2 + 0.6 * rnd(k++));
      const w = size * (0.6 + 0.4 * rnd(k++));
      r.push([cx + size * (rnd(k++) - 0.5) * 0.2, y, w, t]);
    }
    const vs = 1 + Math.floor(rnd(k++) * 2);
    for (let j = 0; j < vs; j++) {
      const x = cx + size * (rnd(k++) - 0.5) * 0.6;
      const h = size * (0.55 + 0.45 * rnd(k++));
      r.push([x, size - h, t, h]);
    }
    r.push([cx + size * (rnd(k++) - 0.5) * 0.7, size * (0.05 + 0.3 * rnd(k++)), size * 0.3, t]);
  }
  flats(b, r, color, at, facing, 0.05);
}

/** The creek along the back of the farm plot, dug into the ground, with its water. */
export function creek(b: Builder): void {
  const c = CREEK;
  b.dig([[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]], c.depth, { slope: 1.5, color: tint(P.mud, -0.06) });
  const inset = ((c.depth + c.water) / c.depth) * 1.5 + 0.1;
  water(b, c.x1 - c.x0 - inset * 2, c.z1 - c.z0 - inset * 2, [(c.x0 + c.x1) / 2, c.water, (c.z0 + c.z1) / 2]);
}

/** A sheet of open water (creek, pond, ditch) at `at` (its centre at the water level). */
export function water(b: Builder, w: number, d: number, at: Vec3, color: number = P.water): void {
  b.box(w, 0.04, d, color, { at: [at[0], at[1] - 0.04, at[2]], mat: 'glass', jitter: false });
}

/**
 * A pond dug into the ground with its water, `depth` deep and the water `fill` below the brim. The
 * outline is a rectangle x0..x1, z0..z1 (the top of the slope).
 */
export function pond(b: Builder, x0: number, x1: number, z0: number, z1: number, depth: number, o: { fill?: number; slope?: number; color?: number } = {}): void {
  const slope = o.slope ?? 1.5;
  const fill = o.fill ?? 0.45;
  b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], depth, { slope, color: tint(P.mud, -0.06) });
  const inset = (fill / depth) * slope + 0.08;
  water(b, x1 - x0 - inset * 2, z1 - z0 - inset * 2, [(x0 + x1) / 2, -fill, (z0 + z1) / 2], o.color ?? tint(P.paddyWater, -0.06));
}

export type FieldState = 'flooded' | 'green' | 'ripe' | 'stubble' | 'ploughed' | 'weeds' | 'wheat';

/**
 * One paddy field between x0..x1 and z0..z1 (inside its banks), in one of its seasons:
 * - 'flooded': a sheet of water with rows of young rice (transplanted seedlings);
 * - 'green': standing rice, a faceted green surface about 0.5 m high;
 * - 'ripe': the same, gold;
 * - 'stubble': drained and cut, pale earth with rows of stubble;
 * - 'ploughed': drained and turned, dark furrows;
 * - 'weeds': gone wild, rough dry grass and scrub (a field not yet reclaimed);
 * - 'wheat': the winter crop on the drained field.
 */
export function field(b: Builder, x0: number, x1: number, z0: number, z1: number, state: FieldState): void {
  return b.lasting(() => {
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    if (state === 'flooded') {
      water(b, w, d, [cx, 0.06, cz], P.paddyWater);
      // rows of seedlings: low ridges along X, 0.5 m apart
      const out: number[] = [];
      const n = Math.max(1, Math.floor((d - 0.3) / 0.5));
      for (let i = 0; i < n; i++) {
        const z = z0 + 0.3 + i * ((d - 0.6) / Math.max(1, n - 1));
        const xa = x0 + 0.2;
        const xb = x1 - 0.2;
        quad(out, [xa, 0.05, z - 0.09], [xb, 0.05, z - 0.09], [xb, 0.2, z], [xa, 0.2, z]);
        quad(out, [xa, 0.2, z], [xb, 0.2, z], [xb, 0.05, z + 0.09], [xa, 0.05, z + 0.09]);
      }
      soup(b, out, tint(P.paddy, 0.04));
      return;
    }
    if (state === 'green' || state === 'ripe' || state === 'wheat' || state === 'weeds') {
      const h = state === 'weeds' ? 0.4 : state === 'wheat' ? 0.55 : 0.5;
      const color = state === 'green' ? P.paddy : state === 'ripe' ? mix(P.crop, P.paddy, 0.15) : state === 'wheat' ? mix(P.crop, P.grassDry, 0.3) : tint(P.grassDry, -0.04);
      const cell = state === 'weeds' ? 1.1 : 0.9;
      const nx = Math.max(1, Math.round(w / cell));
      const nz = Math.max(1, Math.round(d / cell));
      const jit = state === 'weeds' ? 0.22 : 0.07;
      const H: number[][] = [];
      for (let i = 0; i <= nx; i++) {
        H.push([]);
        for (let j = 0; j <= nz; j++) {
          const edge = i === 0 || j === 0 || i === nx || j === nz;
          H[i].push(edge ? h * 0.8 : h + b.range(-jit, jit));
        }
      }
      const X = (i: number) => x0 + (w * i) / nx;
      const Z = (j: number) => z0 + (d * j) / nz;
      const top: number[] = [];
      for (let i = 0; i < nx; i++) {
        for (let j = 0; j < nz; j++) quad(top, [X(i), H[i][j], Z(j)], [X(i), H[i][j + 1], Z(j + 1)], [X(i + 1), H[i + 1][j + 1], Z(j + 1)], [X(i + 1), H[i + 1][j], Z(j)]);
      }
      soup(b, top, color);
      const side: number[] = [];
      const y0 = 0.02;
      for (let i = 0; i < nx; i++) {
        quad(side, [X(i), y0, z0], [X(i + 1), y0, z0], [X(i + 1), H[i + 1][0], z0], [X(i), H[i][0], z0]);
        quad(side, [X(i), y0, z1], [X(i + 1), y0, z1], [X(i + 1), H[i + 1][nz], z1], [X(i), H[i][nz], z1]);
      }
      for (let j = 0; j < nz; j++) {
        quad(side, [x0, y0, Z(j)], [x0, y0, Z(j + 1)], [x0, H[0][j + 1], Z(j + 1)], [x0, H[0][j], Z(j)]);
        quad(side, [x1, y0, Z(j)], [x1, y0, Z(j + 1)], [x1, H[nx][j + 1], Z(j + 1)], [x1, H[nx][j], Z(j)]);
      }
      soup(b, side, tint(color, -0.1));
      if (state === 'weeds') {
        // scrub and saplings coming up through the grass
        const n = Math.max(1, Math.round((w * d) / 30));
        for (let k = 0; k < n; k++) {
          b.blob(b.range(0.5, 0.9), tint(P.hedge, b.range(-0.04, 0.04)), { at: [b.range(x0 + 0.8, x1 - 0.8), 0.5, b.range(z0 + 0.8, z1 - 0.8)], stretch: [1.2, 0.8, 1.1], detail: 0 });
        }
      }
      return;
    }
    // drained fields: earth, with rows of stubble or furrows
    const earth = state === 'ploughed' ? tint(P.soil, -0.02) : mix(P.earth, P.crop, 0.35);
    b.box(w, 0.05, d, earth, { at: [cx, 0, cz], jitter: false });
    const out: number[] = [];
    const pitch = state === 'ploughed' ? 0.45 : 0.4;
    const hh = state === 'ploughed' ? 0.16 : 0.13;
    const n = Math.max(1, Math.floor((d - 0.3) / pitch));
    for (let i = 0; i < n; i++) {
      const z = z0 + 0.25 + i * pitch;
      quad(out, [x0 + 0.15, 0.05, z - 0.12], [x1 - 0.15, 0.05, z - 0.12], [x1 - 0.15, 0.05 + hh, z], [x0 + 0.15, 0.05 + hh, z]);
      quad(out, [x0 + 0.15, 0.05 + hh, z], [x1 - 0.15, 0.05 + hh, z], [x1 - 0.15, 0.05, z + 0.12], [x0 + 0.15, 0.05, z + 0.12]);
    }
    soup(b, out, state === 'ploughed' ? tint(P.soil, 0.05) : tint(P.crop, -0.08));
  });
}

/** The colour of the turfed earth banks between paddies. */
export const BANK = mix(P.earth, P.grass, 0.45);

/**
 * A grid of paddy fields: column lines `xs` (west to east) and row lines `zs` (back to front), a low
 * turfed bank on every line, and in each cell a field in the state given by `states[row][col]` (row 0
 * at the back). Banks are `bw` wide and `bh` high.
 */
export function paddies(b: Builder, xs: number[], zs: number[], states: (FieldState | null)[][], o: { bw?: number; bh?: number; color?: number } = {}): void {
  const bw = o.bw ?? 0.55;
  const bh = o.bh ?? 0.28;
  const color = o.color ?? BANK;
  const x0 = xs[0];
  const x1 = xs[xs.length - 1];
  const z0 = zs[0];
  const z1 = zs[zs.length - 1];
  for (const z of zs) b.box(x1 - x0 + bw, bh, bw, color, { at: [(x0 + x1) / 2, 0, z], jitter: false });
  for (const x of xs) b.box(bw, bh, z1 - z0 - bw, color, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (let r = 0; r < zs.length - 1; r++) {
    for (let c = 0; c < xs.length - 1; c++) {
      const s = states[r]?.[c];
      if (!s) continue;
      field(b, xs[c] + bw / 2, xs[c + 1] - bw / 2, zs[r] + bw / 2, zs[r + 1] - bw / 2, s);
    }
  }
}

/**
 * A water buffalo, facing local +Z: the slate-grey draught beast of the rice country, with its
 * swept-back crescent horns.
 */
export function buffalo(b: Builder, at: Vec3, rotY: number, o: { color?: number; wallow?: boolean } = {}): void {
  return b.loose(() => {
    const c = o.color ?? 0x4e4a48;
    const y = o.wallow ? -0.5 : 0;
    b.group({ at: [at[0], at[1] + y, at[2]], rotY }, () => {
      b.box(0.78, 0.72, 1.8, c, { at: [0, 0.62, 0] });
      b.box(0.82, 0.3, 0.7, tint(c, 0.03), { at: [0, 1.1, 0.35] });
      b.box(0.42, 0.42, 0.55, c, { at: [0, 0.78, 1.1], rot: [0.5, 0, 0] });
      b.box(0.3, 0.24, 0.24, tint(c, -0.06), { at: [0, 0.66, 1.42] });
      // the horns: two curved bars swept back and up
      b.sym((s) => {
        b.beam([s * 0.12, 1.12, 1.2], [s * 0.45, 1.16, 1.0], 0.08, 0.08, 0x8a8172);
        b.beam([s * 0.45, 1.16, 1.0], [s * 0.5, 1.32, 0.75], 0.06, 0.06, 0x8a8172);
      });
      if (!o.wallow) for (const [x, z] of [[-0.26, -0.68], [0.26, -0.68], [-0.26, 0.62], [0.26, 0.62]]) b.box(0.15, 0.64, 0.15, tint(c, -0.05), { at: [x, 0, z] });
      b.box(0.05, 0.55, 0.05, c, { at: [0, 0.55, -0.92], rot: [-0.2, 0, 0] });
    });
  });
}

/** A pig, facing local +Z (the dark Taihu breed). */
export function pig(b: Builder, at: Vec3, rotY: number, color = 0x3c3634): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.42, 0.38, 0.85, color, { at: [0, 0.2, 0] });
      b.box(0.32, 0.28, 0.24, color, { at: [0, 0.26, 0.52] });
      b.box(0.34, 0.1, 0.14, tint(color, 0.08), { at: [0, 0.42, 0.5] });
    });
  });
}

/** A hen or a duck, facing local +Z. */
export function fowl(b: Builder, at: Vec3, rotY: number, color = 0xa8743c, duck = false): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      if (duck) {
        b.box(0.2, 0.15, 0.36, color, { at: [0, 0.02, 0] });
        b.box(0.11, 0.13, 0.11, color, { at: [0, 0.15, 0.17] });
        b.box(0.06, 0.03, 0.09, 0xd99a3a, { at: [0, 0.2, 0.25] });
      } else {
        b.box(0.18, 0.18, 0.28, color, { at: [0, 0.14, 0] });
        b.box(0.1, 0.12, 0.1, color, { at: [0, 0.3, 0.12] });
        b.box(0.03, 0.14, 0.03, 0xd9b04a, { at: [0, 0, 0] });
      }
    });
  });
}

/** A low clump of reeds at the water's edge. */
export function reeds(b: Builder, at: Vec3, r = 0.7, h = 1.6): void {
  return b.lasting(() => {
    b.cone(r, h, tint(P.reed, b.range(-0.06, 0.02)), { at, segs: 5 });
    b.cone(r * 0.7, h * 0.8, tint(P.grassDry, -0.05), { at: [at[0] + r * 0.6, at[1], at[2] - r * 0.3], segs: 5 });
  });
}

/** A clump of bamboo: a few tall thin culms leaning out, with feathery green tops. */
export function bamboo(b: Builder, at: Vec3, h = 7): void {
  return b.lasting(() => {
    b.group({ at, rotY: b.range(0, 6.28) }, () => {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + b.range(-0.3, 0.3);
        const lean = b.range(0.6, 1.4);
        const hh = h * b.range(0.8, 1.05);
        b.beam([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * lean, hh * 0.9, Math.sin(a) * lean], 0.07, 0.07, P.bamboo, { jitter: false });
        b.blob(h * 0.16, tint(P.leaf, 0.04), { at: [Math.cos(a) * lean * 1.05, hh * 0.78, Math.sin(a) * lean * 1.05], stretch: [0.8, 1.6, 0.8], detail: 0 });
      }
    });
  });
}

/**
 * A mulberry pollarded low in the Huzhou manner: a short trunk with knuckled heads, cut back every year
 * so the leaves can be picked from the ground; in leaf (`leaf`) or bare after the cut.
 */
export function mulberry(b: Builder, at: Vec3, s = 1, o: { leaf?: boolean; stump?: boolean } = {}): void {
  return b.lasting(() => {
    const trunk = tint(P.bark, 0.04);
    if (o.stump) {
      b.cyl(0.13 * s, 0.5 * s, trunk, { at, segs: 5, rTop: 0.1 * s });
      return;
    }
    // a short trunk swelling at the top into the knuckled head where the shoots are cut each year
    b.cyl(0.11 * s, 1.0 * s, trunk, { at, segs: 4, rTop: 0.2 * s });
    if (o.leaf ?? true) {
      b.blob(1.0 * s, tint(P.mulberry, b.range(-0.03, 0.03)), { at: [at[0], at[1] + 1.45 * s, at[2]], stretch: [1.25, 0.62, 1.25], detail: 0 });
    } else {
      for (const a of [0.4, 2.5, 4.4]) b.beam([at[0], at[1] + 1.0 * s, at[2]], [at[0] + Math.cos(a) * 0.5 * s, at[1] + 2.0 * s, at[2] + Math.sin(a) * 0.5 * s], 0.04, 0.04, trunk, { jitter: false });
    }
  });
}

/** A row of mulberries along a line from p0 to p1, about `pitch` apart. */
export function mulberryRow(b: Builder, p0: [number, number], p1: [number, number], pitch = 2.0, o: { leaf?: boolean; s?: number; stumps?: number } = {}): void {
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const n = Math.max(1, Math.round(len / pitch));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const stump = o.stumps ? b.chance(o.stumps) : false;
    mulberry(b, [p0[0] + (p1[0] - p0[0]) * f, 0, p0[1] + (p1[1] - p0[1]) * f], (o.s ?? 1) * b.range(0.9, 1.05), { leaf: o.leaf, stump });
  }
}

/** A dugout canoe: one log hollowed out, pointed at the ends, lying along local X at the water. */
export function dugout(b: Builder, at: Vec3, rotY: number, len = 4.6): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.extrude([[-len / 2, 0.32], [-len / 2 + 0.4, 0], [len / 2 - 0.4, 0], [len / 2, 0.32]], 0.6, P.oakDark);
      b.box(len - 0.9, 0.03, 0.4, 0x2a1d14, { at: [0, 0.31, 0], jitter: false });
      b.beam([0.6, 0.35, 0.1], [2.6, 0.5, 0.4], 0.05, 0.03, P.bamboo);
    });
  });
}

/**
 * A wooden boat of the Jiangnan canals, lying along local X: a flat hull with raised ends and, if
 * `hood`, an arched hood of black bamboo matting (the wupeng boat). `concrete` makes it one of the
 * ferro-cement boats of the commune years, grey and without a hood.
 */
export function boat(b: Builder, at: Vec3, rotY: number, len = 5.4, o: { hood?: boolean; concrete?: boolean } = {}): void {
  return b.loose(() => {
    const hull = o.concrete ? tint(P.concrete, -0.08) : tint(P.tungOilWood, -0.08);
    b.group({ at, rotY }, () => {
      const h = 0.55;
      b.extrude([[-len / 2, h + 0.15], [-len / 2 + 0.7, 0], [len / 2 - 0.9, 0], [len / 2, h + 0.1], [len / 2 - 0.2, h + 0.1], [-len / 2 + 0.15, h + 0.15]], 1.3, hull);
      b.box(len - 1.4, 0.04, 1.1, o.concrete ? tint(P.concrete, -0.2) : 0x3a2a1c, { at: [0, h - 0.06, 0], jitter: false });
      if (o.hood ?? !o.concrete) {
        b.vault(1.35, 1.8, P.lacquerBlack, { axis: 'x', at: [-0.2, h - 0.05, 0], squash: 0.75, segs: 8 });
      }
      // the stern oar (yuloh) resting on its pin
      b.beam([len / 2 - 0.3, h + 0.1, 0], [len / 2 + 1.2, h - 0.25, 0.25], 0.06, 0.06, P.oak);
    });
  });
}

/**
 * Stone steps down a creek bank to the water: the landing (hebu) of a Jiangnan house. `x` is the
 * middle of the flight, `zTop` the edge of the bank, and the steps run down toward -Z, `w` wide.
 */
export function landing(b: Builder, x: number, zTop: number, w: number, color: number, o: { depth?: number; run?: number } = {}): void {
  const depth = o.depth ?? CREEK.depth;
  const run = o.run ?? 1.9;
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const top = -((i + 1) / steps) * depth + 0.06;
    const z = zTop - (i + 0.5) * (run / steps);
    b.box(w, 0.22 + (depth + top), run / steps + 0.02, color, { at: [x, -depth - 0.2, z], jitter: false });
  }
  // the cheeks of the flight
  b.sym((s) => b.extrude([[0, 0.1], [0, -depth - 0.2], [run + 0.1, -depth - 0.2], [run + 0.1, -depth + 0.05]], 0.3, tint(color, -0.05), { at: [x + s * (w / 2 + 0.15), 0, zTop], rotY: Math.PI / 2 }));
}

/**
 * A rack of round bamboo trays (the silkworm trays) set out to dry and air: a frame of poles with
 * trays leaning on both sides. Along local X.
 */
export function trayRack(b: Builder, at: Vec3, rotY: number, n = 4): void {
  return b.loose(() => {
    const pole = tint(P.bamboo, -0.08);
    const tray = tint(P.bamboo, 0.08);
    const len = n * 1.05;
    b.group({ at, rotY }, () => {
      for (const x of [-len / 2, len / 2]) {
        b.beam([x, 0, -0.55], [x, 1.5, 0], 0.05, 0.05, pole, { jitter: false });
        b.beam([x, 0, 0.55], [x, 1.5, 0], 0.05, 0.05, pole, { jitter: false });
      }
      b.box(len + 0.2, 0.05, 0.05, pole, { at: [0, 1.46, 0], jitter: false });
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + 0.52 + i * 1.05;
        for (const s of [1, -1]) {
          b.cyl(0.48, 0.05, tray, { at: [x, 0.78, s * 0.33], rot: [s * 1.2, 0, 0], segs: 8 });
        }
      }
    });
  });
}

/** A stack of rice straw, built round a pole into a rounded cone. */
export function strawStack(b: Builder, at: Vec3, r = 1.1, h = 2.6): void {
  return b.loose(() => {
    const c = tint(P.thatch, b.range(-0.05, 0.02));
    b.cyl(r, h * 0.55, c, { at, segs: 8, rTop: r * 1.08 });
    b.cone(r * 1.12, h * 0.5, tint(c, -0.04), { at: [at[0], at[1] + h * 0.55, at[2]], segs: 8 });
    b.cyl(0.04, 0.4, P.bark, { at: [at[0], at[1] + h * 1.02, at[2]], segs: 4 });
  });
}

/** A big glazed or earthen storage jar. */
export function jar(b: Builder, at: Vec3, r = 0.32, color: number = 0x5a4232): void {
  return b.loose(() => {
    b.lathe([[r * 0.55, 0], [r, r * 0.7], [r * 0.95, r * 1.4], [r * 0.6, r * 1.7], [r * 0.6, r * 1.85]], color, { at, segs: 8 });
  });
}

/** A thatched straight gable roof (ridge along X) over a w × d box whose wall top is `at`. */
export function thatchRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: { overhang?: number; wall?: number; color?: number; thick?: number } = {}): void {
  const col = o.color ?? tint(P.thatch, -0.06);
  b.gable(w, d, h, col, { at, overhang: o.overhang ?? 0.55, thick: o.thick ?? 0.32, wall: o.wall ?? col });
  b.log(0.13, w + 0.3, tint(col, -0.15), { at: [at[0], at[1] + h + (o.thick ?? 0.32) * 0.6 - 0.12, at[2]], segs: 6 });
}

/** A post-and-rail fence of bamboo from p0 to p1. */
export function bambooFence(b: Builder, p0: [number, number], p1: [number, number], h = 1.0): void {
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(len / 0.35));
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    const r: [number, number, number, number][] = [];
    for (let i = 0; i <= n; i++) r.push([-len / 2 + (len * i) / n, 0, 0.05, h]);
    r.push([0, h * 0.35, len, 0.05], [0, h * 0.8, len, 0.05]);
    flats(b, r, P.bamboo, [0, 0, 0], '+z', 0.0);
    flats(b, r, P.bamboo, [0, 0, 0], '-z', 0.0);
  });
}

/** A man-high figure working (a farmer), wearing a broad bamboo hat: for scale and life. */
export function farmer(b: Builder, at: Vec3, rotY: number, color = 0x3b4a5a): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.cyl(0.18, 1.3, color, { rTop: 0.15, segs: 6, jitter: false });
      b.sphere(0.14, 0xd8b08a, { at: [0, 1.45, 0], segs: 5, jitter: false });
      b.cone(0.38, 0.18, tint(P.bamboo, 0.06), { at: [0, 1.55, 0], segs: 8 });
    });
  });
}
