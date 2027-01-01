import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the farm lineage. The plot is 34 m along the lane (X) by 30 m deep (Z), the lane
 * at +Z (z = +15). Every stage is a group of buildings in a yard, so each building declares its own
 * collider and the yard between stays walkable.
 */

export const PW = 34;
export const PD = 30;
export const DEG = Math.PI / 180;

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'matte' | 'glass' }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: false });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** A low flat patch of ground (yard, bed, track), slightly raised so it does not fight the terrain. */
export function patch(b: Builder, w: number, d: number, color: number, at: [number, number], y = 0.03, rotY = 0): void {
  b.box(w, y, d, color, { at: [at[0], 0, at[1]], jitter: false, rotY });
}

/**
 * Flat rectangles on a wall, all in one cheap mesh: board battens, chinking, slits, louvres. `rects`
 * are [u, y, w, h] with u along the wall (to the right as you face it) and y the bottom. The wall is
 * the plane through `at` facing `facing`; the rectangles stand `push` proud of it.
 */
export function wallRects(b: Builder, rects: [number, number, number, number][], color: number, at: Vec3, facing: Facing, push = 0.03): void {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P3 = (u: number, y: number): number[] => [at[0] + u * c + push * s, at[1] + y, at[2] - u * s + push * c];
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, P3(u - w / 2, y), P3(u + w / 2, y), P3(u + w / 2, y + h), P3(u - w / 2, y + h));
  soup(b, out, color);
}

/** Vertical battens over the joints of a board wall w wide and h high (bottom centre `at`). */
export function battens(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, pitch = 0.45, skip: [number, number][] = []): void {
  const rects: [number, number, number, number][] = [];
  const n = Math.max(1, Math.round(w / pitch));
  for (let i = 1; i < n; i++) {
    const u = -w / 2 + (w * i) / n;
    if (skip.some(([a, z]) => u > a && u < z)) continue;
    rects.push([u, 0, 0.07, h]);
  }
  wallRects(b, rects, color, at, facing, 0.025);
}

/**
 * Horizontal joints of a log wall: chinking bands every `logH` up a wall `w` wide from `y0` to `y1`.
 * `at` is the wall's bottom centre at ground level.
 */
export function chinking(b: Builder, w: number, y0: number, y1: number, color: number, at: Vec3, facing: Facing, logH = 0.32, band = 0.07): void {
  const rects: [number, number, number, number][] = [];
  for (let y = y0 + logH; y < y1 - 0.05; y += logH) rects.push([0, y - band / 2, w - 0.02, band]);
  wallRects(b, rects, color, at, facing, 0.02);
}

/**
 * A pitched roof with its own end overhang: the slab, the gable-end triangles (coloured `wall`), course
 * lines on both slopes and a ridge board. Ridge along X unless `ridge: 'z'`. `at` is the wall-top
 * centre. `ends` is the overhang at the gables, `overhang` at the eaves.
 */
export function pitched(
  b: Builder,
  w: number,
  d: number,
  h: number,
  color: number,
  o: { at: Vec3; ridge?: 'x' | 'z'; overhang?: number; ends?: number; wall?: number; thick?: number; courses?: number; ridgeCap?: number; noFill?: boolean },
): void {
  const ov = o.overhang ?? 0.3;
  const oe = o.ends ?? ov;
  const thick = o.thick ?? 0.14;
  const alongX = (o.ridge ?? 'x') === 'x';
  const span = alongX ? d : w;
  const run = alongX ? w : d;
  const half = span / 2;
  const drop = (ov * h) / half;
  const t = (thick * Math.hypot(half, h)) / half;
  const rot = alongX ? Math.PI / 2 : 0;
  const L = run + oe * 2;
  b.extrude(
    [[-half - ov, -drop], [0, h], [half + ov, -drop], [half + ov, -drop + t], [0, h + t], [-half - ov, -drop + t]],
    L,
    color,
    { at: o.at, rotY: rot },
  );
  if (!o.noFill) b.extrude([[-half, 0], [half, 0], [0, h]], run, o.wall ?? color, { at: o.at, rotY: rot });
  const [x0, y0, z0] = o.at;
  const line = tint(color, -0.08);
  const n = o.courses ?? 0;
  if (n > 0) {
    const out: number[] = [];
    for (const s of [1, -1]) {
      for (let i = 1; i <= n; i++) {
        const f = i / (n + 1);
        const e = (half + ov) * (1 - f);
        const y = y0 - drop + t + (h + drop) * f + 0.012;
        const e2 = e - 0.06;
        const y2 = y + (0.06 * h) / half;
        if (alongX) quad(out, [x0 - L / 2, y, z0 + s * e], [x0 + L / 2, y, z0 + s * e], [x0 + L / 2, y2, z0 + s * e2], [x0 - L / 2, y2, z0 + s * e2]);
        else quad(out, [x0 + s * e, y, z0 - L / 2], [x0 + s * e, y, z0 + L / 2], [x0 + s * e2, y2, z0 + L / 2], [x0 + s * e2, y2, z0 - L / 2]);
      }
    }
    soup(b, out, line);
  }
  const cap = o.ridgeCap ?? tint(color, -0.1);
  if (alongX) b.box(L, 0.1, 0.22, cap, { at: [x0, y0 + h + t - 0.05, z0], jitter: false });
  else b.box(0.22, 0.1, L, cap, { at: [x0, y0 + h + t - 0.05, z0], jitter: false });
}

/**
 * A worm (snake) fence of split rails along a polyline of ground points: each panel's rails rest on
 * the rails of the next where they cross, zigzagging `zig` either side of the line, with no posts.
 */
export function wormFence(b: Builder, pts: [number, number][], o: { rails?: number; panel?: number; zig?: number; color?: number } = {}): void {
  const rails = o.rails ?? 6;
  const panel = o.panel ?? 3.0;
  const zig = o.zig ?? 0.45;
  const color = o.color ?? P.oakSilver;
  let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(len / panel));
    const ux = (x1 - x0) / len;
    const uz = (z1 - z0) / len;
    const corner = (j: number, kk: number): [number, number] => {
      const f = j / n;
      const side = kk % 2 === 0 ? 1 : -1;
      return [x0 + (x1 - x0) * f - uz * zig * side, z0 + (z1 - z0) * f + ux * zig * side];
    };
    for (let j = 0; j < n; j++) {
      const a = corner(j, k + j);
      const c = corner(j + 1, k + j + 1);
      const ex = (c[0] - a[0]) * 0.08;
      const ez = (c[1] - a[1]) * 0.08;
      const lift = (k + j) % 2 === 0 ? 0 : 0.11;
      for (let r = 0; r < rails; r++) {
        const y = 0.12 + lift + r * 0.22;
        b.beam([a[0] - ex, y, a[1] - ez], [c[0] + ex, y + 0.02, c[1] + ez], 0.11, 0.09, r % 2 ? tint(color, -0.04) : color, { jitter: false });
      }
    }
    k += n;
  }
}

/** A paling fence (pales on two rails) from p0 to p1. */
export function paling(b: Builder, p0: [number, number], p1: [number, number], o: { h?: number; color?: number; gap?: number } = {}): void {
  const h = o.h ?? 1.1;
  const color = o.color ?? P.oakSilver;
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(len / (o.gap ?? 0.3)));
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    for (const y of [0.25, h - 0.25]) b.box(len, 0.07, 0.05, tint(color, -0.1), { at: [0, y, -0.04], jitter: false });
    const out: number[] = [];
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (len * i) / n;
      out.push(x - 0.045, 0, 0, x + 0.045, 0, 0, x + 0.045, h - 0.08, 0, x - 0.045, 0, 0, x + 0.045, h - 0.08, 0, x - 0.045, h - 0.08, 0);
      out.push(x - 0.045, h - 0.08, 0, x + 0.045, h - 0.08, 0, x, h, 0);
    }
    soup(b, out, color);
  });
}

/** A dry-laid fieldstone wall from p0 to p1. */
export function stoneWall(b: Builder, p0: [number, number], p1: [number, number], h: number, color: number, t = 0.5): void {
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    b.box(len, h, t, color);
    b.box(len + 0.04, 0.14, t + 0.08, tint(color, 0.05), { at: [0, h - 0.04, 0] });
  });
}

/** A felled tree's stump, the cut face pale. */
export function stump(b: Builder, at: Vec3, r: number, h: number, o: { charred?: boolean } = {}): void {
  const bark = o.charred ? 0x3a322c : P.bark;
  b.cyl(r * 1.25, h, bark, { at, rTop: r, segs: 6 });
  b.cyl(r * 0.92, 0.04, o.charred ? 0x2a2522 : tint(P.pine, 0.05), { at: [at[0], at[1] + h, at[2]], segs: 6, jitter: false });
}

/**
 * A girdled tree: a ring of bark cut away near the foot so it dies standing, its bare grey branches
 * left until it can be felled or rots.
 */
export function deadTree(b: Builder, at: Vec3, h: number, rot = 0): void {
  const grey = tint(P.oakSilver, -0.08);
  b.group({ at, rotY: rot }, () => {
    b.cyl(h * 0.035, h * 0.9, grey, { rTop: h * 0.012, segs: 6 });
    b.cyl(h * 0.037, 0.18, tint(P.pine, -0.05), { at: [0, 0.75, 0], segs: 6, jitter: false });
    const lim: [number, number, number, number][] = [
      [0.45, 0.0, 0.32, 0.6],
      [0.55, 2.1, 0.28, 0.5],
      [0.68, 4.0, 0.22, 0.4],
      [0.78, 1.2, 0.18, 0.3],
    ];
    for (const [f, ang, len, up] of lim) {
      const y = h * f;
      const L = h * len;
      const ex = Math.cos(ang) * L;
      const ez = Math.sin(ang) * L;
      b.beam([0, y, 0], [ex, y + L * up + L * 0.4, ez], h * 0.016, h * 0.016, grey, { jitter: false });
      b.beam([ex * 0.6, y + (L * up + L * 0.4) * 0.6, ez * 0.6], [ex * 0.9 + ez * 0.25, y + L * 1.2, ez * 0.9 - ex * 0.25], h * 0.009, h * 0.009, grey, { jitter: false });
    }
  });
}

/** A cow of the old red or brown kind, or a black-and-white Holstein, facing local +Z. */
export function cow(b: Builder, at: Vec3, rotY: number, color: number, o: { holstein?: boolean } = {}): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.62, 0.66, 1.55, color, { at: [0, 0.62, 0] });
      b.box(0.32, 0.36, 0.48, color, { at: [0, 0.92, 0.95], rot: [0.45, 0, 0] });
      b.box(0.26, 0.2, 0.2, tint(color, -0.1), { at: [0, 0.82, 1.28] });
      for (const [x, z] of [[-0.22, -0.6], [0.22, -0.6], [-0.22, 0.6], [0.22, 0.6]]) b.box(0.13, 0.64, 0.13, color, { at: [x, 0, z] });
      b.box(0.05, 0.55, 0.05, color, { at: [0, 0.75, -0.8], rot: [-0.25, 0, 0] });
      if (o.holstein) {
        b.box(0.64, 0.4, 0.5, P.black, { at: [0, 0.82, -0.35] });
        b.box(0.64, 0.3, 0.38, P.black, { at: [0, 0.7, 0.45] });
        b.box(0.33, 0.2, 0.3, P.black, { at: [0, 1.0, 0.95] });
      }
    });
  });
}

/** A horse standing, facing local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.5, 0.65, 1.5, color, { at: [0, 0.85, 0] });
      for (const [x, z] of [[-0.17, 0.6], [0.17, 0.6], [-0.17, -0.6], [0.17, -0.6]] as const) b.box(0.12, 0.88, 0.12, tint(color, -0.08), { at: [x, 0, z] });
      b.box(0.26, 0.8, 0.32, color, { at: [0, 1.3, 0.75], rot: [0.5, 0, 0] });
      b.box(0.22, 0.24, 0.6, color, { at: [0, 1.75, 1.05], rot: [0.3, 0, 0] });
      b.box(0.08, 0.6, 0.1, tint(color, -0.25), { at: [0, 0.75, -0.8], rot: [-0.3, 0, 0] });
    });
  });
}

/** A pig, facing local +Z. */
export function pig(b: Builder, at: Vec3, rotY: number, color = 0xd8a890): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.42, 0.4, 0.9, color, { at: [0, 0.22, 0] });
      b.box(0.3, 0.28, 0.25, color, { at: [0, 0.3, 0.55] });
      for (const [x, z] of [[-0.14, 0.3], [0.14, 0.3], [-0.14, -0.3], [0.14, -0.3]]) b.box(0.09, 0.22, 0.09, tint(color, -0.1), { at: [x, 0, z] });
    });
  });
}

/** A stack of firewood, logs lying along X. */
export function woodpile(b: Builder, at: Vec3, len: number, rows = 4): void {
  return b.loose(() => {
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < rows - r + 1; i++) {
        b.log(0.11, len, tint(P.bark, (i + r) % 2 ? 0.04 : -0.02), { at: [at[0], at[1] + r * 0.19, at[2] - (rows - r) * 0.11 + i * 0.22], segs: 5 });
      }
    }
  });
}

/** Simple four-legged ground-hugging squash or pumpkin leaf mass with a fruit or two. */
export function squash(b: Builder, at: Vec3, s: number, fruit: number): void {
  return b.lasting(() => {
    b.blob(0.42 * s, P.leafDark, { at: [at[0], at[1] + 0.12 * s, at[2]], stretch: [1.5, 0.45, 1.2], detail: 0 });
    b.sphere(0.15 * s, fruit, { at: [at[0] + 0.3 * s, at[1] + 0.12 * s, at[2] + 0.2 * s], segs: 5 });
  });
}

/**
 * A field of standing grain between x0..x1 and z0..z1: a faceted top `h` high with a little random
 * unevenness (so it reads as a crop, not a slab) and sides down to the ground.
 */
export function cropField(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, color: number, cell = 0.7): void {
  return b.lasting(() => {
    const nx = Math.max(1, Math.round((x1 - x0) / cell));
    const nz = Math.max(1, Math.round((z1 - z0) / cell));
    const H: number[][] = [];
    for (let i = 0; i <= nx; i++) {
      H.push([]);
      for (let j = 0; j <= nz; j++) H[i].push(h + b.range(-0.13, 0.13));
    }
    const X = (i: number) => x0 + ((x1 - x0) * i) / nx;
    const Z = (j: number) => z0 + ((z1 - z0) * j) / nz;
    const top: number[] = [];
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) quad(top, [X(i), H[i][j], Z(j)], [X(i), H[i][j + 1], Z(j + 1)], [X(i + 1), H[i + 1][j + 1], Z(j + 1)], [X(i + 1), H[i + 1][j], Z(j)]);
    }
    soup(b, top, color);
    const side: number[] = [];
    for (let i = 0; i < nx; i++) {
      quad(side, [X(i), 0, z0], [X(i + 1), 0, z0], [X(i + 1), H[i + 1][0], z0], [X(i), H[i][0], z0]);
      quad(side, [X(i), 0, z1], [X(i + 1), 0, z1], [X(i + 1), H[i + 1][nz], z1], [X(i), H[i][nz], z1]);
    }
    for (let j = 0; j < nz; j++) {
      quad(side, [x0, 0, Z(j)], [x0, 0, Z(j + 1)], [x0, H[0][j + 1], Z(j + 1)], [x0, H[0][j], Z(j)]);
      quad(side, [x1, 0, Z(j)], [x1, 0, Z(j + 1)], [x1, H[nx][j + 1], Z(j + 1)], [x1, H[nx][j], Z(j)]);
    }
    soup(b, side, tint(color, -0.08));
  });
}

/**
 * A gambrel roof over a w (X) × d (Z) block, ridge along X: a steep lower slope rising `hLow` while
 * stepping in `inset`, then a shallow upper slope rising `hUp` to the ridge. `at` is the wall-top
 * centre. The gable ends are filled with `wall`. `ribs` draws standing seams every so many metres.
 */
export function gambrel(
  b: Builder,
  w: number,
  d: number,
  hLow: number,
  inset: number,
  hUp: number,
  color: number,
  o: { at: Vec3; overhang?: number; ends?: number; wall: number; thick?: number; ribs?: number },
): void {
  const [x0, y0, z0] = o.at;
  const half = d / 2;
  const ov = o.overhang ?? 0.35;
  const oe = o.ends ?? 0.3;
  const t = o.thick ?? 0.14;
  const L = w + oe * 2;
  b.extrude([[-half, 0], [-half + inset, hLow], [0, hLow + hUp], [half - inset, hLow], [half, 0]], w, o.wall, { at: [x0, y0, z0], rotY: Math.PI / 2 });
  const rib = tint(color, -0.08);
  const ribsOut: number[] = [];
  for (const s of [1, -1]) {
    // profile points in (z, y), from eave to ridge
    const e: [number, number] = [s * half, 0];
    const k: [number, number] = [s * (half - inset), hLow];
    const r: [number, number] = [0, hLow + hUp];
    const segs: [[number, number], [number, number], number][] = [
      [e, k, ov],
      [k, r, 0],
    ];
    for (const [p, q, ext] of segs) {
      const dz = q[0] - p[0];
      const dy = q[1] - p[1];
      const len = Math.hypot(dz, dy);
      const uz = dz / len;
      const uy = dy / len;
      // outward normal (away from the roof's inside)
      const nz = s * Math.abs(uy);
      const ny = Math.abs(uz);
      const pa: [number, number] = [p[0] - uz * ext + nz * t * 0.5, p[1] - uy * ext + ny * t * 0.5];
      const qb: [number, number] = [q[0] + uz * 0.08 + nz * t * 0.5, q[1] + uy * 0.08 + ny * t * 0.5];
      b.beam([x0, y0 + pa[1], z0 + pa[0]], [x0, y0 + qb[1], z0 + qb[0]], L, t, color);
      if (o.ribs) {
        const n = Math.round(L / o.ribs);
        for (let i = 0; i <= n; i++) {
          const x = x0 - L / 2 + 0.05 + ((L - 0.1) * i) / n;
          const a = [x, y0 + pa[1] + ny * t * 0.52, z0 + pa[0] + nz * t * 0.52];
          const c = [x, y0 + qb[1] + ny * t * 0.52, z0 + qb[0] + nz * t * 0.52];
          quad(ribsOut, [a[0] - 0.03, a[1], a[2]], [a[0] + 0.03, a[1], a[2]], [c[0] + 0.03, c[1], c[2]], [c[0] - 0.03, c[1], c[2]]);
        }
      }
    }
  }
  if (ribsOut.length) soup(b, ribsOut, rib);
  b.box(L, 0.12, 0.3, tint(color, -0.1), { at: [x0, y0 + hLow + hUp + t * 0.3, z0], jitter: false });
}

/** A ten-gallon milk can, upright or upside down on a rack. */
export function milkCan(b: Builder, at: Vec3, down = false): void {
  return b.loose(() => {
    const c = P.aluminium;
    if (!down) {
      b.cyl(0.17, 0.48, c, { at, segs: 8 });
      b.cyl(0.17, 0.12, c, { at: [at[0], at[1] + 0.48, at[2]], rTop: 0.09, segs: 8 });
      b.cyl(0.1, 0.1, tint(c, -0.06), { at: [at[0], at[1] + 0.6, at[2]], segs: 8 });
    } else {
      b.cyl(0.1, 0.1, tint(c, -0.06), { at, segs: 8 });
      b.cyl(0.09, 0.12, c, { at: [at[0], at[1] + 0.1, at[2]], rTop: 0.17, segs: 8 });
      b.cyl(0.17, 0.48, c, { at: [at[0], at[1] + 0.22, at[2]], segs: 8 });
    }
  });
}
