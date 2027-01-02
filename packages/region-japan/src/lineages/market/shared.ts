import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Market and Shopping Street lineage. The town plot is 26 m along the street (X)
 * and 26 m deep (Z), front (+Z) on the street. From the castle town on, several plots stand side by
 * side, so every shop front stands on the same line, `FRONT`, and each stage fills the plot from side
 * to side; only goods, cloth, shop marks and signs vary with the seed. Signs carry shop marks (plain
 * figures: a hill, a ring, a square, bars) or loose strokes, never writing.
 */

export const PLOT = { W: 26, D: 26 };
/** The line of the shop fronts in the castle-town stages: the eaves come out to about 12.9. */
export const FRONT = 11.6;

const Q = { jitter: false as const };

export type Mark = 'hill' | 'ring' | 'square' | 'bars' | 'diamond' | 'dot';
export const MARKS: Mark[] = ['hill', 'ring', 'square', 'bars', 'diamond', 'dot'];

/** A shop mark `s` across on a surface: `at` is its middle, `facing` the way the surface faces. */
export function shopMark(b: Builder, kind: Mark, s: number, color: number, o: { at: Vec3; facing?: Facing; glow?: boolean }): void {
  const t = s * 0.15;
  const q = { ...Q, glow: o.glow };
  const bar = (len: number, x: number, y: number, a: number) => b.box(len, t, 0.02, color, { at: [x + Math.sin(a) * t * 0.5, y - Math.cos(a) * t * 0.5, 0.01], rot: [0, 0, a], ...q });
  const ring = (r: number, w: number) => b.add(new THREE.RingGeometry(r - w, r, 14), color, { at: [0, 0, 0.02], ...q });
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    if (kind === 'hill') {
      // the hill (yama): a gable of two strokes, over a short bar
      bar(s * 0.58, -s * 0.22, s * 0.22, 0.62);
      bar(s * 0.58, s * 0.22, s * 0.22, -0.62);
      bar(s * 0.5, 0, -s * 0.12, 0);
      bar(s * 0.5, 0, -s * 0.36, 0);
    } else if (kind === 'ring') {
      ring(s * 0.5, t);
      bar(s * 0.4, 0, 0, 0);
    } else if (kind === 'square') {
      for (const k of [-1, 1]) {
        bar(s * 0.9, 0, k * s * 0.38, 0);
        bar(s * 0.9, k * s * 0.38, 0, Math.PI / 2);
      }
      bar(s * 0.9, 0, 0, Math.PI / 4);
    } else if (kind === 'bars') {
      for (const k of [-1, 0, 1]) bar(s * 0.85, 0, k * s * 0.3, 0);
    } else if (kind === 'diamond') {
      b.box(s * 0.6, s * 0.6, 0.02, color, { at: [0, -s * 0.42, 0.01], rot: [0, 0, 0], rotY: 0, ...q, glow: o.glow });
    } else {
      ring(s * 0.5, t * 0.8);
      ring(s * 0.24, s * 0.23);
    }
  });
}

/** Loose strokes that stand for writing without being any: `n` groups in a column or a row, filling w × h. `at` bottom centre. */
export function strokes(b: Builder, w: number, h: number, ink: number, seed: number, o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; weight?: number; glow?: boolean }): void {
  const rnd = mulberry32(seed * 131 + 7);
  const n = o.n ?? 3;
  const v = o.vertical ?? false;
  const c = v ? Math.min(w * 0.85, (h / n) * 0.85) : Math.min(h * 0.85, (w / n) * 0.85);
  const t = c * (o.weight ?? 0.14);
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    for (let i = 0; i < n; i++) {
      const k = i - (n - 1) / 2;
      const cx = v ? 0 : (k * w) / n;
      const cy = v ? h / 2 - (k * h) / n : h / 2;
      const m = 2 + Math.floor(rnd() * 2);
      for (let j = 0; j < m; j++) {
        const r = rnd();
        const a = r < 0.45 ? 0 : r < 0.75 ? Math.PI / 2 : rnd() < 0.5 ? 0.7 : -0.7;
        const len = c * (0.45 + rnd() * 0.35);
        b.box(len, t, 0.03, ink, { at: [cx + (rnd() - 0.5) * 0.4 * c, cy + (rnd() - 0.5) * 0.5 * c - t / 2, 0.01], rot: [0, 0, a], ...Q, glow: o.glow });
      }
    }
  });
}

/** A paper lantern hanging from `at` (its top), about 0.55 m long: dim and warm at night. */
export function lantern(b: Builder, at: Vec3, o?: { r?: number; h?: number; light?: number; band?: number }): void {
  return b.loose(() => {
    const r = o?.r ?? 0.17;
    const h = o?.h ?? 0.46;
    const [x, y, z] = at;
    b.lathe([[r * 0.55, 0], [r, h * 0.25], [r, h * 0.75], [r * 0.55, h]], P.windowLit, { at: [x, y - h - 0.06, z], segs: 7, ...Q });
    b.cyl(r * 0.6, 0.06, P.black, { at: [x, y - 0.07, z], segs: 6, ...Q });
    b.cyl(r * 0.6, 0.05, P.black, { at: [x, y - h - 0.1, z], segs: 6, ...Q });
    if (o?.light) b.light([x, 0, z], o.light, 0xffb060);
  });
}

const stoneGeo = (r: number) => {
  const g = new THREE.OctahedronGeometry(r);
  g.scale(1.25, 0.7, 1);
  return g;
};

/**
 * The board roof of a town before tile: long thin boards on a gable, held down by poles laid along the
 * slope and stones on the poles. Ridge along X, over w × d of walls, `at` the wall top.
 */
export function boardRoof(b: Builder, w: number, d: number, h: number, o: { at: Vec3; rotY?: number; overhang?: number; color?: number; wall?: number; rows?: number; every?: number; seed?: number; ridge?: number }): void {
  const ov = o.overhang ?? 0.6;
  const thick = 0.09;
  const color = o.color ?? P.kokera;
  const half = d / 2;
  const s = h / half;
  const a = Math.atan(s);
  const t = (thick * Math.hypot(half, h)) / half;
  const rnd = mulberry32((o.seed ?? 1) * 17 + 3);
  b.group({ at: o.at, rotY: o.rotY }, () => {
    b.gable(w, d, h, color, { overhang: ov, thick, wall: o.wall ?? P.tsuchikabe });
    // the cover boards over the ridge
    for (const k of [-1, 1]) b.box(w + ov * 2 + 0.1, 0.05, 0.42, tint(color, -0.09), { at: [0, h + t - 0.08 + 0.02, k * 0.17], rot: [k * a, 0, 0] });
    const rows = o.rows ?? 2;
    const L = w + ov * 2 - 0.1;
    for (const k of [-1, 1]) {
      for (let i = 0; i < rows; i++) {
        const z = 0.75 + ((half + ov - 0.95) * i) / Math.max(1, rows - 1);
        const y = h + t - z * s;
        b.box(L, 0.07, 0.09, P.bark, { at: [0, y - 0.01, k * z], rot: [k * a, 0, 0] });
        const n = Math.max(2, Math.round(L / (o.every ?? 1.3)));
        for (let j = 0; j < n; j++) {
          const x = -L / 2 + ((j + 0.5 + (rnd() - 0.5) * 0.5) * L) / n;
          b.add(stoneGeo(0.14 + rnd() * 0.05), tint(P.ishigaki, -0.03 + rnd() * 0.06), { at: [x, y + 0.13, k * (z - 0.02)], rotY: rnd() * 3 });
        }
      }
    }
  });
}

/** A pent roof of boards with one pole and stones along it, running out `depth` from a wall that faces +Z: `at` is the middle of its upper edge on the wall. */
export function boardPent(b: Builder, w: number, depth: number, fall: number, o: { at: Vec3; color?: number; seed?: number }): void {
  const [x, y, z] = o.at;
  const color = o.color ?? P.kokera;
  const rnd = mulberry32((o.seed ?? 1) * 29 + 11);
  b.beam([x, y, z], [x, y - fall, z + depth], w, 0.07, color);
  const n = Math.max(2, Math.round(w / 1.6));
  const px = z + depth * 0.72;
  const py = y - fall * 0.72;
  b.box(w - 0.1, 0.07, 0.08, P.bark, { at: [x, py + 0.02, px] });
  for (let j = 0; j < n; j++) b.add(stoneGeo(0.13 + rnd() * 0.04), P.ishigaki, { at: [x - w / 2 + ((j + 0.5) * w) / n, py + 0.16, px], rotY: rnd() * 3 });
}

// ------------------------------------------------------------------ goods

/** A storage jar: grey for Sue ware, red-brown for the medieval kilns. */
export function jar(b: Builder, at: Vec3, s: number, color: number): void {
  return b.loose(() => {
    b.lathe([[0.13 * s, 0], [0.3 * s, 0.32 * s], [0.27 * s, 0.52 * s], [0.13 * s, 0.62 * s], [0.18 * s, 0.7 * s]], color, { at, segs: 7 });
  });
}

/** Straw rice bales (tawara) in a stack: `n` in the lowest row, lying along X. */
export function bales(b: Builder, at: Vec3, n: number, rows: number, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) b.log(0.24, 0.78, tint(P.thatch, (i % 2) * 0.03), { at: [0, r * 0.42, (i - (n - r - 1) / 2) * 0.5], segs: 7 });
    });
  });
}

/** A flat basket heaped with something. */
export function basket(b: Builder, at: Vec3, fill: number, r = 0.3): void {
  return b.loose(() => {
    b.cyl(r * 0.85, 0.16, P.bamboo, { at, rTop: r, segs: 7 });
    b.cone(r * 0.9, 0.16, fill, { at: [at[0], at[1] + 0.14, at[2]], segs: 7 });
  });
}

/** A tray or low board of dried fish, w along X. */
export function fish(b: Builder, at: Vec3, w = 0.9): void {
  return b.loose(() => {
    b.box(w, 0.07, 0.5, P.sugiBoard, { at });
    const n = Math.round(w / 0.16);
    for (let i = 0; i < n; i++) b.box(0.07, 0.04, 0.38, i % 3 ? P.zinc : P.oakSilver, { at: [at[0] - w / 2 + 0.1 + i * 0.16, at[1] + 0.07, at[2]] });
  });
}

/** Folded cloth in a pile: `n` pieces in the colours given. */
export function cloth(b: Builder, at: Vec3, colors: number[], n = 4, w = 0.5): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) b.box(w - (i % 2) * 0.04, 0.09, 0.32, colors[i % colors.length], { at: [at[0], at[1] + i * 0.09, at[2]] });
  });
}

/** A coil of rope on its side or flat. */
export function coil(b: Builder, at: Vec3, r = 0.24): void {
  return b.loose(() => {
    b.add(new THREE.TorusGeometry(r * 0.72, r * 0.3, 4, 8).rotateX(Math.PI / 2).translate(0, r * 0.3, 0), P.reed, { at });
  });
}

/** Rolled mats standing in a bundle. */
export function matRolls(b: Builder, at: Vec3, n = 4, h = 0.95): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) b.cyl(0.1, h - (i % 2) * 0.08, i % 2 ? P.tatami : P.rushMat, { at: [at[0] + (i % 3) * 0.2 - 0.2, at[1], at[2] + Math.floor(i / 3) * 0.2], segs: 6 });
  });
}

/** Chests of small drawers against a wall, facing +Z: a medicine or thread shop. */
export function drawers(b: Builder, w: number, h: number, at: Vec3, color: number = P.keyaki): void {
  return b.loose(() => {
    b.box(w, h, 0.4, color, { at });
    const n = Math.round(w / 0.45);
    const m = Math.round(h / 0.32);
    for (let j = 1; j < m; j++) b.box(w - 0.04, 0.025, 0.02, P.black, { at: [at[0], at[1] + (h * j) / m, at[2] + 0.2], ...Q });
    for (let i = 1; i < n; i++) b.box(0.025, h - 0.04, 0.02, P.black, { at: [at[0] - w / 2 + (w * i) / n, at[1] + 0.02, at[2] + 0.2], ...Q });
  });
}

// ------------------------------------------------------------------ living things

/** A person in a plain robe, standing or (`sit`) sitting on the ground, with a sedge hat if given. */
export function person(b: Builder, at: Vec3, robe: number, o?: { hat?: boolean; sit?: boolean; load?: number; rotY?: number }): void {
  return b.loose(() => {
    const h = o?.sit ? 0.62 : 1.32;
    b.group({ at, rotY: o?.rotY }, () => {
      b.cyl(o?.sit ? 0.3 : 0.2, h, robe, { rTop: 0.14, segs: 6 });
      b.sphere(0.13, 0xd8ae8c, { at: [0, h + 0.11, 0], segs: 5 });
      if (o?.hat) b.cone(0.3, 0.17, P.reed, { at: [0, h + 0.17, 0], segs: 7 });
      else b.sphere(0.1, P.black, { at: [0, h + 0.2, -0.04], segs: 5 });
      if (o?.load) b.box(0.42, 0.55, 0.3, o.load, { at: [0, h - 0.6, -0.3] });
    });
  });
}

/** A small stocky horse, nose toward local +X, with a pack on its saddle if a colour is given. */
export function horse(b: Builder, at: Vec3, rotY: number, coat: number, pack?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.15, 0.5, 0.42, coat, { at: [0, 0.68, 0] });
      for (const x of [-0.45, 0.45]) for (const z of [-0.13, 0.13]) b.box(0.12, 0.7, 0.11, tint(coat, -0.04), { at: [x, 0, z] });
      b.beam([0.42, 1.0, 0], [0.82, 1.42, 0], 0.2, 0.32, coat);
      b.beam([0.74, 1.46, 0], [1.14, 1.2, 0], 0.17, 0.2, coat);
      b.beam([0.3, 1.18, 0], [0.7, 1.58, 0], 0.06, 0.14, P.oakDark);
      b.beam([-0.56, 1.1, 0], [-0.76, 0.5, 0], 0.09, 0.09, P.oakDark);
      if (pack) {
        for (const k of [-1, 1]) b.box(0.6, 0.42, 0.28, pack, { at: [-0.05, 0.8, k * 0.35] });
        b.box(0.5, 0.18, 0.44, P.oakDark, { at: [-0.05, 1.16, 0] });
      }
    });
  });
}

export function dog(b: Builder, at: Vec3, rotY: number, coat: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.5, 0.2, 0.18, coat, { at: [0, 0.24, 0] });
      for (const x of [-0.19, 0.19]) b.box(0.06, 0.26, 0.16, coat, { at: [x, 0, 0] });
      b.box(0.22, 0.17, 0.15, coat, { at: [0.33, 0.38, 0] });
      b.beam([-0.24, 0.4, 0], [-0.36, 0.58, 0], 0.06, 0.06, coat);
    });
  });
}

/** A well with a square timber or stone curb, and a pole and bucket. */
export function well(b: Builder, at: Vec3, color: number, o?: { roof?: number }): void {
  b.group({ at }, () => {
    for (const k of [-1, 1]) {
      b.box(1.5, 0.6, 0.12, color, { at: [0, 0, k * 0.5] });
      b.box(0.12, 0.6, 1.5, color, { at: [k * 0.5, 0.04, 0] });
    }
    b.box(0.9, 0.05, 0.9, P.black, { at: [0, 0.32, 0], ...Q });
    b.cyl(0.16, 0.24, P.sugiBoard, { at: [0.85, 0, 0.4], rTop: 0.19, segs: 7 });
    if (o?.roof) {
      for (const k of [-1, 1]) b.box(0.1, 2.0, 0.1, color, { at: [k * 0.72, 0, 0] });
      b.gable(1.7, 1.3, 0.42, o.roof, { at: [0, 1.95, 0], overhang: 0.15, thick: 0.08 });
    }
  });
}

/** A bicycle along local X, front wheel at +X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.52, 0.52]) b.add(new THREE.TorusGeometry(0.31, 0.025, 3, 9), 0x1d1d1f, { at: [x, 0.33, 0], ...Q });
      b.beam([-0.52, 0.33, 0], [-0.08, 0.78, 0], 0.035, 0.035, color, Q);
      b.beam([-0.1, 0.3, 0], [0.4, 0.78, 0], 0.035, 0.035, color, Q);
      b.beam([0.52, 0.33, 0], [0.38, 0.92, 0], 0.035, 0.035, color, Q);
      b.box(0.06, 0.04, 0.5, P.steel, { at: [0.36, 0.9, 0], ...Q });
      b.box(0.24, 0.06, 0.13, P.black, { at: [-0.1, 0.8, 0], ...Q });
      b.box(0.28, 0.2, 0.3, P.steel, { at: [0.6, 0.72, 0], ...Q });
    });
  });
}

/** A parked car for a big car park: a body, a glass band and a roof, 24 triangles and a few more. Nose toward +Z. */
export function simpleCar(b: Builder, at: Vec3, rotY: number, color: number, kind: 'car' | 'van' = 'car'): void {
  return b.loose(() => {
    const h = kind === 'van' ? 1.55 : 1.0;
    b.group({ at, rotY }, () => {
      b.box(1.62, 0.6, 3.9, color, { at: [0, 0.22, 0], ...Q });
      b.box(1.46, 0.42, kind === 'van' ? 3.1 : 2.1, P.windowDark, { at: [0, 0.82, -0.2], ...Q, glow: false });
      b.box(1.4, 0.08, kind === 'van' ? 2.9 : 1.7, color, { at: [0, h - 0.0 + (kind === 'van' ? -0.33 : 0.23), -0.2], ...Q });
    });
  });
}
