import * as THREE from 'three';
import { P, mix, tint, type Builder, type Masonry, type Vec3 } from '@ah/kit';

/*
 * Helpers of the gate lineage. In every stage the outside of the town is +Z and the road runs through the
 * plot along Z about x = 0, 4 m wide. The town wall runs along X with its centre line at z = WZ and is cut
 * clean at x = -20 and x = 20, where the planner's own wall carries on. The heights and thicknesses at
 * those ends are in the planner's note.
 */

export type XY = [number, number];
export const NJ = { jitter: false } as const;
export const HALF = 20;
export const WZ = -1;
export const EARTH = tint(P.rendzinaSoil, 0.03);
export const BRICK = mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.35);
export const DARK = 0x3a3129;

// ------------------------------------------------------------------ raw shapes

export function soup(b: Builder, pos: number[], color: number): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, NJ);
}
export function quad(out: number[], p: Vec3, q: Vec3, r: Vec3, s: Vec3): void {
  out.push(...p, ...q, ...r, ...p, ...r, ...s);
}

type Rect = [number, number, number, number]; // x0, x1, z0, z1

/** A bank with sloping sides: `foot` is its plan at y 0 and `top` at y h. The top can have its own colour. */
export function bank(b: Builder, foot: Rect, top: Rect, h: number, side: number, over: number): void {
  const F: Vec3[] = [[foot[0], 0, foot[3]], [foot[1], 0, foot[3]], [foot[1], 0, foot[2]], [foot[0], 0, foot[2]]];
  const T: Vec3[] = [[top[0], h, top[3]], [top[1], h, top[3]], [top[1], h, top[2]], [top[0], h, top[2]]];
  const S: number[] = [], C: number[] = [];
  for (let i = 0; i < 4; i++) quad(S, F[i], F[(i + 1) % 4], T[(i + 1) % 4], T[i]);
  quad(C, T[0], T[1], T[2], T[3]);
  soup(b, S, side);
  soup(b, C, over);
}

/**
 * The earth and stones inside a solid wall, a tower or a bank. They cannot be seen while it stands; when the engine
 * cuts the building down to its ruin the wall would otherwise be an empty box with the grass showing in it.
 */
export function core(b: Builder, w: number, d: number, x: number, z: number): void {
  // (a ruin stands 0.4 m high at the least, so this sheet is always whole)
  const T: number[] = [], y = 0.38;
  quad(T, [x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]);
  soup(b, T, mix(P.fieldStone, P.rendzinaSoil, 0.6));
}

/** A ramp along Z, w wide, from height y0 at z0 to y1 at z1, with a walkable surface in short lengths. */
export function ramp(b: Builder, w: number, z0: number, y0: number, z1: number, y1: number, color: number): void {
  const X = w / 2, T: number[] = [];
  quad(T, [-X, y0, z0], [X, y0, z0], [X, y1, z1], [-X, y1, z1]);
  for (const s of [1, -1]) quad(T, [s * X, 0, z0], [s * X, y0, z0], [s * X, y1, z1], [s * X, 0, z1]);
  soup(b, T, color);
  const n = Math.max(1, Math.round(Math.abs(y1 - y0) / 0.17));
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    b.deck(w, Math.abs(z1 - z0) / n + 0.05, y0 + (y1 - y0) * k, { at: [0, 0, z0 + (z1 - z0) * k] });
  }
}

/** A road surface through the given points (x, z), w wide, lying at y. */
export function road(b: Builder, pts: XY[], w: number, color: number, y = 0.06): void {
  const T: number[] = [], L: Vec3[] = [], R: Vec3[] = [];
  pts.forEach(([x, z], i) => {
    const [ax, az] = pts[Math.max(0, i - 1)], [cx, cz] = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(cx - ax, cz - az), nx = ((cz - az) / l) * (w / 2), nz = (-(cx - ax) / l) * (w / 2);
    L.push([x + nx, y, z + nz]);
    R.push([x - nx, y, z - nz]);
  });
  for (let i = 0; i + 1 < pts.length; i++) quad(T, L[i], R[i], R[i + 1], L[i + 1]);
  soup(b, T, color);
}

/** The covering slabs of a drain along a line; `keep` says which are still in place. */
export function drainSlabs(b: Builder, pts: XY[], color: number, y = 0.06, keep: (i: number) => boolean = () => true): void {
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.95)), a = Math.atan2(x1 - x0, z1 - z0);
    for (let j = 0; j < n; j++, k++) {
      const t = (j + 0.5) / n;
      if (keep(k)) b.box(1, 0.07, l / n - 0.08, tint(color, (k % 3) * 0.02), { at: [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t], rotY: a, ...NJ });
    }
  }
}

// ------------------------------------------------------------------ rounded towers

export interface RoundOpts {
  x: number;
  /** The middle of the round, on the face of the wall it stands against. */
  z: number;
  r: number;
  h: number;
  color: number;
  manner?: Masonry;
  course?: number;
  stone?: number;
  /** Stones drawn on each face. */
  stones?: number;
  /** Mud brick above this height. */
  brick?: { from: number; color: number };
  parapet?: number;
  segs?: number;
}

/** A tower with a half-round front, its stones laid face by face. */
export function roundTower(b: Builder, o: RoundOpts): void {
  const n = o.segs ?? 7, step = Math.PI / n, R = o.r * Math.cos(step / 2), w = 2 * o.r * Math.sin(step / 2);
  const cap = o.brick?.color ?? o.color, ph = o.parapet ?? 0.9, top: number[] = [], wall: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i + 0.5) * step;
    b.ashlar(w, o.h, 0, o.color, {
      at: [o.x + Math.sin(a) * R, 0, o.z + Math.cos(a) * R], facing: a, manner: o.manner ?? 'rubble', boss: 'rough', course: o.course, stone: o.stone, stones: o.stones ?? 24, seed: i + 1, ...NJ,
      ...(o.brick ? { upper: o.brick } : {}),
    });
    const p = (k: number, r: number, y: number): Vec3 => { const g = -Math.PI / 2 + k * step; return [o.x + Math.sin(g) * r, y, o.z + Math.cos(g) * r]; };
    const q = o.r - 0.42, y = o.h, t = o.h + ph;
    top.push(o.x, y, o.z, ...p(i, o.r, y), ...p(i + 1, o.r, y));
    if (ph > 0) {
      quad(wall, p(i, o.r, y), p(i + 1, o.r, y), p(i + 1, o.r, t), p(i, o.r, t));
      quad(wall, p(i + 1, q, y), p(i, q, y), p(i, q, t), p(i + 1, q, t));
      quad(wall, p(i, o.r, t), p(i + 1, o.r, t), p(i + 1, q, t), p(i, q, t));
    }
  }
  soup(b, top, tint(cap, 0.03));
  soup(b, wall, cap);
}

// ------------------------------------------------------------------ small things

/** A torch in a bracket at a gate, with its pool of light on the ground. */
export function torch(b: Builder, at: Vec3, ground: Vec3, r = 4.5): void {
  b.cyl(0.05, 0.6, P.cedarBeam, { at: [at[0], at[1] - 0.6, at[2]], rTop: 0.1, segs: 5, ...NJ });
  b.cone(0.13, 0.36, P.windowLit, { at, segs: 5, ...NJ });
  b.light(ground, r, 0xff9a50);
}

/** Storage jars standing in a row. */
export function jars(b: Builder, at: Vec3, n: number, dx = 0.55, dz = 0, s = 1): void {
  for (let i = 0; i < n; i++) b.lathe([[0.08 * s, 0], [0.26 * s, 0.4 * s], [0.24 * s, 0.68 * s], [0.1 * s, 0.82 * s], [0.13 * s, 0.92 * s]], tint(P.terracotta, (i % 3) * 0.03 - 0.03), { at: [at[0] + i * dx, at[1], at[2] + i * dz], segs: 7, ...NJ });
}

/** A market stall: four poles, a sloping cloth, a mat with heaps on it. */
export function stall(b: Builder, x: number, z: number, cloth: number, rotY = 0): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    for (const sx of [1, -1]) for (const [pz, h] of [[0.95, 1.95], [-0.95, 2.4]]) b.box(0.09, h, 0.09, P.cedarBeam, { at: [sx * 1.35, 0, pz], ...NJ });
    b.beam([0, 2.43, -1.05], [0, 1.96, 1.15], 3, 0.06, cloth, NJ);
    b.box(2.5, 0.06, 1.5, P.reed, { at: [0, 0.03, 0], ...NJ });
    b.cone(0.34, 0.34, P.wheatRipe, { at: [-0.8, 0.08, 0.1], segs: 7, ...NJ });
    b.cone(0.3, 0.28, P.terraRossa, { at: [0, 0.08, 0.25], segs: 7, ...NJ });
    jars(b, [0.6, 0.08, 0], 2, 0.45, 0.1, 0.7);
  });
}

/** A stone trough with water in it. */
export function trough(b: Builder, at: Vec3, len: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.box(len, 0.55, 0.8, P.mizziLimestone, NJ);
    b.box(len - 0.3, 0.02, 0.5, P.water, { at: [0, 0.55, 0], mat: 'glass', ...NJ });
  });
}

/** A small broad room of field stone and mud brick, its door in the long side (+Z of its own frame). */
export function hut(b: Builder, x: number, z: number, w: number, d: number, rotY: number, mud: number, seed: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.ashlar(w, 2.5, d, P.fieldStone, { manner: 'rubble', only: ['+z', '-z'], stones: 34, upper: { from: 0.9, color: mud }, openings: [{ x: 0.4, w: 0.9, h: 1.7, color: DARK }], seed, ...NJ });
    b.box(1.4, 0.15, 0.3, P.cedarBeam, { at: [0.4, 1.72, d / 2 - 0.05], ...NJ });
    b.mudRoof(w, d, mud, { at: [0, 2.5, 0], parapet: 0.3, spacing: 1.3, only: ['+z'], logColor: P.cedarBeam });
  });
}

// ------------------------------------------------------------------ the gate of the Iron Age: one building in three states

export const IRON = { w: 16.4, d: 17, z: -6, h: 6.4, passage: 4, wallH: 5.2, wallT: 5 } as const;
const FRONT = IRON.z + IRON.d / 2; // 2.5
const PX = IRON.passage / 2, OX = IRON.w / 2, WX = OX - Math.min(1.8, (IRON.w - IRON.passage) * 0.13);
const PIER = Math.min(2.2, (IRON.d / 7) * 0.82), ROOM = (IRON.d - 4 * PIER) / 3;
const GATE_SEED = 4, WALL_SEED = 7;
const WLEN = HALF - OX + 0.5, WCX = HALF - WLEN / 2;
const PLASTER = P.mudPlasterLevant;

/** The middle (z) of a pair of rooms, 0 the outermost. */
export const roomZ = (i: number) => FRONT - PIER - i * (PIER + ROOM) - ROOM / 2;

/**
 * The gate with three rooms on each side and the casemate walls at both ends. 'six' as built, 'four' with the
 * inner pair of rooms filled and the towers rebuilt in rubble, 'dug' as the ruin of both. The body of the
 * gate and the walls are built with the same numbers each time, so that only the alterations change.
 */
export function ironGate(b: Builder, state: 'six' | 'four' | 'dug'): void {
  const dug = state === 'dug', open = !dug && b.cutaway;
  const stone = P.fieldStone;
  b.chamberGate(IRON.w, IRON.d, IRON.h, stone, {
    at: [0, 0, IRON.z], chambers: 6, passage: IRON.passage, passageH: 3.7, towers: false, jamb: P.melekeLimestone, brick: dug ? false : { from: 2, color: PLASTER },
    parapet: 'plain', stones: dug ? 480 : 210, seed: GATE_SEED, roof: !open, ruin: dug ? 1 : 0, collide: true,
  });
  b.sym((s) => b.casemateWall(WLEN, IRON.wallH, stone, {
    at: [s * WCX, 0, WZ], t: IRON.wallT, bay: 4.1, doors: true, brick: { from: 2, color: PLASTER }, parapet: 'plain', stones: dug ? 90 : 56, course: 0.5, stone: 0.85, seed: WALL_SEED, ruin: dug ? 1 : 0, roof: !(open && s > 0), collide: true,
  }));

  // the pair of towers in front
  const tx = 4.75, tw = 4.7, td = 3, th = state === 'four' ? 7.7 : 8.3;
  b.sym((s) => {
    const at: Vec3 = [s * tx, 0, FRONT + td / 2];
    if (dug) b.ashlar(tw, 8, td, P.melekeLimestone, { at, manner: 'header-stretcher', course: 0.45, stone: 0.95, stones: 110, ruin: 1, seed: 6, ...NJ });
    else {
      const six = state === 'six', from = six ? 4 : 2.2;
      b.ashlar(tw, th, td, six ? P.melekeLimestone : tint(stone, -0.02), { at, manner: six ? 'header-stretcher' : 'rubble', course: six ? 0.45 : 0.42, stone: six ? 0.95 : 0.6, stones: six ? 170 : 80, only: ['+z', '+x', '-x'], upper: { from, color: PLASTER }, seed: 6, ...NJ });
      // it goes on up behind, over the first pier, with a parapet round the whole
      const y = IRON.h + 0.3, zc = FRONT + td / 2 - PIER / 2, l = td + PIER;
      b.box(tw, th - y, PIER, PLASTER, { at: [s * tx, y, FRONT - PIER / 2], ...NJ });
      for (const e of [1, -1]) {
        b.box(tw, 0.95, 0.4, PLASTER, { at: [s * tx, th, zc + e * (l / 2 - 0.2)], ...NJ });
        b.box(0.4, 0.95, l - 0.8, PLASTER, { at: [s * tx + e * (tw / 2 - 0.2), th, zc], ...NJ });
      }
      b.panel(0.4, 0.75, DARK, { at: [s * tx, 5.2, FRONT + td], depth: 0.02 });
    }
    if (!dug) core(b, tw - 0.1, td - 0.1, s * tx, FRONT + td / 2);
    b.collider(tw, td, { at });
  });
  if (dug) return;

  // small windows of the upper storey, and the leaves of the doors standing open
  b.sym((s) => {
    for (const z of [-5, -9, -12.6]) b.panel(0.45, 0.65, DARK, { at: [s * OX, 4.7, z], facing: s > 0 ? '+x' : '-x', depth: 0.02 });
    b.panel(0.45, 0.65, DARK, { at: [s * 5, 4.7, IRON.z - IRON.d / 2], facing: '-z', depth: 0.02 });
    b.box(0.12, 3.4, PIER - 0.35, P.cedarBeam, { at: [s * (PX - 0.1), 0.1, FRONT - PIER / 2], ...NJ });
    for (const y of [0.8, 2.6]) b.box(0.05, 0.16, PIER - 0.4, P.bronze, { at: [s * (PX - 0.18), y, FRONT - PIER / 2], ...NJ });
    torch(b, [s * (PX + 0.1), 2.9, FRONT + td + 0.12], [s * PX, 0.1, FRONT + td + 1]);
  });

  if (state === 'four') {
    // the inner pair of rooms filled with rubble and earth behind a rough wall, and the threshold raised
    const z = roomZ(2), h = IRON.h - 0.05;
    b.sym((s) => {
      b.box(WX - PX - 0.56, h, ROOM - 0.02, mix(stone, P.rendzinaSoil, 0.5), { at: [s * (WX + PX + 0.56) / 2, 0.02, z], ...NJ });
      b.ashlar(ROOM - 0.02, 3.68, 0, stone, { at: [s * (PX + 0.1), 0, z], facing: s > 0 ? '-x' : '+x', manner: 'rubble', stones: 30, seed: s + 4, ...NJ });
      b.collider(WX - PX, ROOM, { at: [s * (WX + PX) / 2, 0, z] });
      // the rooms in the walls packed solid: their doors are blocked
      for (let i = 0; i < 3; i++) b.box(0.95, 1.95, 0.16, tint(stone, i % 2 ? 0.02 : -0.03), { at: [s * WCX - WLEN / 2 + ((i + 0.5) * WLEN) / 3, 0.02, WZ - IRON.wallT / 2 - 0.02], ...NJ });
      if (s > 0 && open) b.box(WLEN - 0.8, IRON.wallH - 0.25, IRON.wallT - 2.8, mix(stone, P.rendzinaSoil, 0.5), { at: [WCX, 0.05, WZ - 0.15], ...NJ });
    });
    b.box(PX * 2, 0.36, 0.9, P.melekeLimestone, { at: [0, 0.02, FRONT - PIER * 0.55 + 0.3], ...NJ });
  }
}

// ---- the broken tops of the kit's ruined walls, worked out again so that a cap can be laid on them (see `brokenAt` in the kit's levantine.ts)
const hash2 = (x: number, y: number, s: number) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const noise2 = (x: number, z: number, s: number) => {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), c = v * v * (3 - 2 * v), m = (p: number, r: number, t: number) => p + (r - p) * t;
  return m(m(hash2(i, j, s), hash2(i + 1, j, s), a), m(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), a), c);
};
const brokenTop = (x: number, z: number, seed: number) => Math.max(0.3, Math.round((0.45 + 1.9 * (noise2(x * 0.42, z * 0.42, seed) * 0.7 + noise2(x * 1.3, z * 1.3, seed + 5) * 0.3)) / 0.22) * 0.22);

/** Fresh mortar laid over the tops of the dug gate and the outer skins of its walls. */
export function mortarCaps(b: Builder, color: number): void {
  const T: number[] = [];
  // one length of wall in the frame of its own piece, whose middle is at (cx, cz)
  const cap = ([x0, x1, z0, z1]: Rect, cx: number, cz: number, seed: number) => {
    const alongX = x1 - x0 >= z1 - z0, l = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(l / 1.15)), e = 0.03, t = 0.09;
    for (let i = 0; i < n; i++) {
      const [a, c, d, f] = alongX ? [x0 + (l * i) / n, x0 + (l * (i + 1)) / n, z0, z1] : [x0, x1, z0 + (l * i) / n, z0 + (l * (i + 1)) / n];
      const y = brokenTop((a + c) / 2, (d + f) / 2, seed), X0 = cx + a - e, X1 = cx + c + e, Z0 = cz + d - e, Z1 = cz + f + e;
      quad(T, [X0, y + t, Z1], [X1, y + t, Z1], [X1, y + t, Z0], [X0, y + t, Z0]);
      quad(T, [X0, y, Z1], [X1, y, Z1], [X1, y + t, Z1], [X0, y + t, Z1]);
      quad(T, [X1, y, Z0], [X0, y, Z0], [X0, y + t, Z0], [X1, y + t, Z0]);
      quad(T, [X1, y, Z1], [X1, y, Z0], [X1, y + t, Z0], [X1, y + t, Z1]);
      quad(T, [X0, y, Z0], [X0, y, Z1], [X0, y + t, Z1], [X0, y + t, Z0]);
    }
  };
  const Z = IRON.d / 2, jw = Math.min(0.75, (WX - PX) * 0.25);
  for (const s of [1, -1]) {
    const m = (p: number, q: number): XY => (s > 0 ? [p, q] : [-q, -p]);
    cap([...m(WX, OX), -Z, Z] as Rect, 0, IRON.z, GATE_SEED);
    for (let i = 0; i <= 3; i++) {
      const z1 = Z - i * (PIER + ROOM);
      cap([...m(PX + jw, WX), z1 - PIER, z1] as Rect, 0, IRON.z, GATE_SEED);
      cap([...m(PX, PX + jw), z1 - PIER, z1] as Rect, 0, IRON.z, GATE_SEED);
    }
    cap([-WLEN / 2, WLEN / 2, IRON.wallT / 2 - 1.5, IRON.wallT / 2], s * WCX, WZ, WALL_SEED);
  }
  soup(b, T, color);
}

/** The small lower gatehouse in front of the Iron Age gate, set to one side so that the road has to bend. */
export const LOWER = { x: 4, z: 11.1, passage: 3.4, w: 3, d: 3.4, h: 4.2 } as const;
export function lowerGatehouse(b: Builder): void {
  const { x, z, passage, w, d, h } = LOWER, stone = P.mizziLimestone;
  b.sym((s) => {
    const cx = x + s * (passage / 2 + w / 2);
    b.ashlar(w, h, d, stone, { at: [cx, 0, z], manner: 'rubble', stones: 44, only: ['+z', '-z', s > 0 ? '-x' : '+x', s > 0 ? '+x' : '-x'], upper: { from: 1.8, color: PLASTER }, seed: s + 8, ...NJ });
    core(b, w - 0.1, d - 0.1, cx, z);
    b.collider(w, d, { at: [cx, 0, z] });
  });
  const W = passage + 2 * w;
  for (let i = 0; i < 6; i++) b.box(passage + 0.6, 0.26, 0.32, P.cedarBeam, { at: [x, 2.9, z - d / 2 + 0.2 + i * 0.6], ...NJ });
  b.box(passage, h - 3.16, d - 0.02, PLASTER, { at: [x, 3.16, z], ...NJ });
  b.box(W, 0.2, d, tint(PLASTER, 0.02), { at: [x, h, z], ...NJ });
  for (const e of [1, -1]) {
    b.box(W, 0.8, 0.38, PLASTER, { at: [x, h + 0.2, z + e * (d / 2 - 0.19)], ...NJ });
    b.box(0.38, 0.8, d - 0.76, PLASTER, { at: [x + e * (W / 2 - 0.19), h + 0.2, z], ...NJ });
  }
}
/** The way up from the lower gate to the upper one. */
export const BEND: XY[] = [[4, 14.6], [4, 9.6], [3.3, 8.1], [1, 7.2], [0, 6], [0, 2]];
