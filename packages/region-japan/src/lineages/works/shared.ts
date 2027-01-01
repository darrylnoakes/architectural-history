import * as THREE from 'three';
import { P, facingAngle, linspace, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Workshop and Mill lineage. The first four stages stand on a plot 40 m along
 * the street (X) by 28 m deep (Z); the mill, the rayon works, the paddy factory and the clean plant
 * stand alone on ground of their own. Every stage is a different building, so nothing here has to
 * stay in place from one to the next.
 */

/** Hot metal and embers: used with `glow: true`. */
export const EMBER = 0xe8762c;
/** Bronze just cast: bright and yellowish, not green. */
export const NEW_BRONZE = 0xc79a4b;

/** A person at work: the kit's figure, `bow` radians forward, facing local +Z turned by rotY. */
export function worker(b: Builder, at: Vec3, rotY: number, color: number = P.norenIndigo, o?: { bow?: number; seated?: boolean }): void {
  b.group({ at, rotY, rot: [o?.bow ?? 0, 0, 0], scale: o?.seated ? [1, 0.68, 1] : 0.94 }, () => b.figure({ color }));
}

/** A drift of smoke or steam from a chimney's mouth, leaning with the wind towards +X (`dir` 1) or -X (-1): inward over the plot. */
export function smoke(b: Builder, at: Vec3, size: number, color: number = 0xb9b7b2, n = 5, dir: 1 | -1 = 1): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      const r = size * (0.5 + i * 0.27);
      b.blob(r, tint(color, i * 0.02), {
        at: [at[0] + dir * size * i * i * 0.22, at[1] + size * (0.35 + i * 0.95), at[2] + (i % 2 ? 0.15 : -0.1) * size],
        stretch: [1.25, 0.85, 1], detail: 0, rotY: i * 1.3,
      });
    }
  });
}

/** A roof of thin boards held down by poles and stones; ridge along X. `at` is the wall-top centre. */
export function boardRoof(b: Builder, w: number, d: number, h: number, wall: number, at: Vec3, o?: { ov?: number; rows?: number; stones?: boolean; color?: number }): void {
  const ov = o?.ov ?? 0.7;
  const col = o?.color ?? P.kokera;
  b.gable(w, d, h, col, { at, overhang: ov, thick: 0.09, wall });
  const half = d / 2;
  const t = (0.09 * Math.hypot(half, h)) / half;
  const rows = o?.rows ?? 3;
  for (const s of [1, -1]) {
    for (let i = 0; i < rows; i++) {
      const z = 0.45 + ((half + ov - 0.7) * i) / (rows - 1);
      const y = at[1] + h * (1 - z / half) + t;
      b.box(w + ov * 2, 0.07, 0.09, P.sugiBoard, { at: [at[0], y, at[2] + s * z] });
      if (o?.stones === false) continue;
      const n = Math.round((w + ov) / 1.5);
      for (const x of linspace(n, -w / 2 - ov * 0.5, w / 2 + ov * 0.5)) {
        b.blob(0.16, P.ishigaki, { at: [at[0] + x + (i % 2 ? 0.25 : -0.2), y + 0.13, at[2] + s * (z - 0.06)], stretch: [1.2, 0.7, 1], detail: 0 });
      }
    }
  }
}

/** A fence between two points: posts, two rails and a thin sheet of brushwood, boards or nothing. */
export function fence(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number, o?: { post?: number; sheet?: boolean; step?: number }): void {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(L / (o?.step ?? 2)));
  const post = o?.post ?? P.sugiBoard;
  for (let i = 0; i <= n; i++) b.box(0.1, h + 0.12, 0.1, post, { at: [x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n], jitter: false });
  if (o?.sheet !== false) b.beam([x0, h / 2, z0], [x1, h / 2, z1], 0.06, h, color);
  for (const y of o?.sheet === false ? [0.35, h * 0.65, h] : [h * 0.8]) b.beam([x0, y, z0], [x1, y, z1], o?.sheet === false ? 0.05 : 0.13, 0.06, post);
}

/** A hoop round a tub: a band with no top or bottom. */
export function hoop(b: Builder, r: number, h: number, at: Vec3, color: number = P.bamboo, segs = 12): void {
  b.add(new THREE.CylinderGeometry(r, r, h, segs, 1, true), color, { at: [at[0], at[1] + h / 2, at[2]] });
}

/** A coopered cedar tub, open at the top, bound with bamboo hoops. */
export function tub(b: Builder, r: number, h: number, at: Vec3, o?: { fill?: number; color?: number; segs?: number; hoops?: number[] }): void {
  return b.loose(() => {
    const segs = o?.segs ?? 12;
    b.add(new THREE.CylinderGeometry(r, r * 0.9, h, segs, 1, true), o?.color ?? P.hinoki, { at: [at[0], at[1] + h / 2, at[2]] });
    for (const k of o?.hoops ?? [0.12, 0.45, 0.82]) hoop(b, r * (0.9 + 0.1 * k) + 0.03, 0.09, [at[0], at[1] + h * k, at[2]], P.bamboo, segs);
    b.add(new THREE.CircleGeometry(r * 0.99, segs), o?.fill ?? P.oakDark, { at: [at[0], at[1] + h - 0.06, at[2]], rot: [-Math.PI / 2, 0, 0], jitter: false });
  });
}

/** Abstract strokes on a sign: plain bars, never characters. `at` is the bottom centre on the surface. */
export function signBars(b: Builder, w: number, h: number, ink: number, at: Vec3, facing: Facing, n = 4): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    const p = w / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + p * (i + 0.5);
      b.box(p * 0.62, h * 0.16, 0.04, ink, { at: [x, h * (i % 2 ? 0.62 : 0.74), 0.01], jitter: false });
      b.box(p * 0.14, h * 0.8, 0.04, ink, { at: [x + (i % 2 ? 0.1 : -0.12) * p, h * 0.1, 0.01], jitter: false });
      if (i % 3 !== 1) b.box(p * 0.5, h * 0.14, 0.04, ink, { at: [x, h * 0.18, 0.01], jitter: false });
    }
  });
}

/** A closed solid lofted through sections of the same number of points; each section is [x, y, z] points in order. */
export function loft(b: Builder, sections: Vec3[][], color: number): void {
  const v: number[] = [];
  const tri = (p: Vec3, q: Vec3, r: Vec3): void => void v.push(...p, ...q, ...r);
  for (let i = 0; i + 1 < sections.length; i++) {
    const A = sections[i];
    const B = sections[i + 1];
    for (let j = 0; j + 1 < A.length; j++) {
      tri(A[j], B[j], B[j + 1]);
      tri(A[j], B[j + 1], A[j + 1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  b.add(g, color);
}

/** A railway track along X with a gravel bed. */
export function track(b: Builder, x0: number, x1: number, z: number): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.1, 2.9, tint(P.gravel, -0.12), { at: [xc, 0, z] });
  for (const x of linspace(Math.round(L / 1.9), x0 + 0.5, x1 - 0.5)) b.box(0.24, 0.08, 2.1, P.oakDark, { at: [x, 0.08, z], jitter: false });
  for (const s of [1, -1]) b.box(L, 0.13, 0.08, P.iron, { at: [xc, 0.14, z + s * 0.53], jitter: false });
}

/** A small four-wheeled goods van of the Meiji railways, 6 m long, along X. */
export function goodsVan(b: Builder, at: Vec3, color: number): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(5.6, 0.25, 2.1, P.black, { at: [0, 0.95, 0] });
      b.box(5.4, 2.1, 2.1, color, { at: [0, 1.2, 0] });
      b.vault(2.3, 5.7, P.cladGrey, { at: [0, 3.3, 0], axis: 'x', squash: 0.3, segs: 6 });
      for (const s of [1, -1]) {
        b.panel(1.5, 1.8, tint(color, -0.05), { at: [0, 1.3, s * 1.05], facing: s > 0 ? '+z' : '-z' });
        for (const x of [-1.6, 1.6]) b.log(0.42, 0.1, P.castIron, { at: [x, 0.27, s * 0.55], axis: 'z', segs: 8 });
      }
    });
  });
}

/** A parked car of the 1980s on, reduced to its essentials (84 triangles), nose toward local +Z. */
export function plainCar(b: Builder, color: number, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.66, 0.52, 4.1, color, { at: [0, 0.32, 0], jitter: false });
      b.extrude([[-1.6, 0], [1.05, 0], [0.45, 0.52], [-1.3, 0.52]], 1.5, P.glassDark, { at: [0, 0.84, 0], rotY: -Math.PI / 2, jitter: false, glow: false });
      b.box(1.44, 0.06, 1.7, color, { at: [0, 1.35, -0.42], jitter: false });
      for (const z of [-1.25, 1.3]) b.log(0.31, 1.7, 0x1d1d1f, { at: [0, 0, z], segs: 6, jitter: false });
    });
  });
}

/** A country bus, about 9 m long, nose toward local +Z. */
export function bus(b: Builder, body: number, band: number, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.4, 2.3, 9, body, { at: [0, 0.5, 0], jitter: false });
      b.box(2.44, 0.42, 9.04, band, { at: [0, 0.85, 0], jitter: false });
      b.box(2.2, 0.16, 8.6, tint(body, -0.05), { at: [0, 2.8, 0], jitter: false });
      for (const s of [1, -1]) for (const z of linspace(5, -3.4, 2.6)) b.panel(1.25, 0.78, P.windowDark, { at: [s * 1.2, 1.65, z], facing: s > 0 ? '+x' : '-x', depth: 0.03, glow: false });
      b.panel(2.1, 0.95, P.windowDark, { at: [0, 1.5, 4.5], facing: '+z', depth: 0.03, glow: false });
      b.panel(1.9, 0.7, P.windowDark, { at: [0, 1.7, -4.5], facing: '-z', depth: 0.03, glow: false });
      for (const z of [-2.7, 2.9]) b.log(0.46, 2.36, 0x1d1d1f, { at: [0, 0, z], segs: 8, jitter: false });
    });
  });
}

/** A box lorry, nose toward local +Z, about 7.5 m long. */
export function boxLorry(b: Builder, cab: number, box: number, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.2, 2.1, 1.7, cab, { at: [0, 0.6, 2.9], jitter: false });
      b.panel(1.9, 0.8, P.windowDark, { at: [0, 1.65, 3.75], facing: '+z', depth: 0.03, glow: false });
      b.box(2.4, 2.6, 5.5, box, { at: [0, 0.95, -0.9], jitter: false });
      b.box(2.0, 0.3, 7, 0x26282a, { at: [0, 0.6, -0.2], jitter: false });
      for (const z of [2.7, -2.2, -3.1]) b.log(0.46, 2.2, 0x1d1d1f, { at: [0, 0, z], segs: 8, jitter: false });
    });
  });
}

/** A bicycle along local X, very simple (about 80 triangles). */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.5, 0.5]) b.log(0.32, 0.04, 0x1d1d1f, { at: [x, 0, 0], axis: 'z', segs: 6, jitter: false });
      b.beam([-0.5, 0.32, 0], [0.4, 0.85, 0], 0.04, 0.05, color);
      b.beam([0.5, 0.32, 0], [0.38, 1.0, 0], 0.04, 0.05, color);
      b.box(0.24, 0.06, 0.14, 0x1d1d1f, { at: [-0.2, 0.82, 0], jitter: false });
    });
  });
}

/** A lean-to shed for bicycles along X, `n` of them, open to +Z. */
export function bikeShed(b: Builder, w: number, at: Vec3, roof: number, n: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    for (const x of linspace(Math.max(2, Math.round(w / 4) + 1), -w / 2 + 0.1, w / 2 - 0.1)) b.box(0.08, 2.1, 0.08, P.steel, { at: [x, 0, -0.7], jitter: false });
    b.beam([0, 2.1, -1.15], [0, 2.38, 1.15], w + 0.4, 0.07, roof);
    for (const [i, x] of linspace(n, -w / 2 + 0.6, w / 2 - 0.6).entries()) bicycle(b, [x, 0, 0.05], Math.PI / 2 + 0.12, [P.black, P.doorGreen, P.doorBlue, P.cladRed][i % 4]);
  });
}

/** An iron or wire railing on a low kerb along a line, with posts. */
export function railing(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number, step = 4): void {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(L / step));
  for (let i = 0; i <= n; i++) b.box(0.1, h, 0.1, color, { at: [x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n], jitter: false });
  for (const y of [0.25, h * 0.6, h - 0.05]) b.beam([x0, y, z0], [x1, y, z1], 0.05, 0.05, color, { jitter: false });
}

/** A flat patch of ground (trodden earth, gravel) of any outline of [x, z] points, with holes for pits. */
export function ground(b: Builder, pts: [number, number][], color: number, o?: { holes?: [number, number][][]; y?: number; t?: number }): void {
  const t = o?.t ?? 0.035;
  const flip = (l: [number, number][]): [number, number][] => l.map(([x, z]) => [x, -z]);
  b.group({ at: [0, (o?.y ?? 0) + t / 2, 0], rot: [-Math.PI / 2, 0, 0] }, () => b.extrude(flip(pts), t, color, { jitter: false, holes: o?.holes?.map(flip) }));
}
