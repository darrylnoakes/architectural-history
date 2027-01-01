import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the depot lineage. The street front is +Z. For the two railroad stages the
 * tracks run along X behind the building at exactly the places the stations of France and Italy use
 * (the town's open line joins them at the plot edges). The plot is 40 × 24 (x ±20, z ±12).
 */

export type XY = [number, number];
export type XZ = [number, number];
export const HX = 20;
/** Centre lines of the two tracks; trains stand on the first, beside the platform. */
export const TRACKS = [-8.5, -10.75];
export const GAUGE = 1.435;
/** Top of the rails above the ground. */
export const RAIL_TOP = 0.43;
/** An American low platform: hardly above the rails. Its top, its track edge and its back. */
export const PLAT = { y: 0.4, edge: -7.05, back: -3.0 };

// ------------------------------------------------------------------ raw geometry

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

/** A flat horizontal polygon (any outline, x and z) at height y: water, paving, a lawn. */
export function flatPoly(b: Builder, pts: XZ[], y: number, color: number, o?: { mat?: 'matte' | 'glass' }): void {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  b.add(g, color, { mat: o?.mat, jitter: false });
}

/** An upright prism over a convex outline (x, z) from y0 to y1: a wall in plan, a wing wall, a pier. */
export function prism(b: Builder, pts: XZ[], y0: number, y1: number, color: number): void {
  const out: number[] = [];
  const n = pts.length;
  for (let i = 1; i < n - 1; i++) out.push(pts[0][0], y1, pts[0][1], pts[i][0], y1, pts[i][1], pts[i + 1][0], y1, pts[i + 1][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const c = pts[(i + 1) % n];
    quad(out, [a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]);
  }
  soup(b, out, color);
}

/** Flat rectangles [u, y, w, h] on a wall plane through `at` facing `facing`, in one mesh. */
export function wallRects(b: Builder, rects: [number, number, number, number][], color: number, at: Vec3, facing: Facing, push = 0.04, mat?: 'matte' | 'glass'): void {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P3 = (u: number, y: number): number[] => [at[0] + u * c + push * s, y, at[2] - u * s + push * c];
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, P3(u - w / 2, y), P3(u + w / 2, y), P3(u + w / 2, y + h), P3(u - w / 2, y + h));
  soup(b, out, color, { mat });
}

/** A clock face with hands, on a wall. `at` is the bottom of the face. */
export function clock(b: Builder, d: number, at: Vec3, o?: { facing?: Facing; rim?: number }): void {
  b.panel(d + 0.24, d + 0.24, o?.rim ?? P.castIron, { at: [at[0], at[1] - 0.12, at[2]], facing: o?.facing, shape: 'circle', depth: 0.06 });
  b.panel(d, d, P.white, { at, facing: o?.facing, shape: 'circle', depth: 0.09 });
  b.group({ at: [at[0], at[1] + d / 2, at[2]], rotY: facingAngle(o?.facing) }, () => {
    b.box(0.07, d * 0.38, 0.03, P.black, { at: [0, 0, 0.11], jitter: false });
    b.box(d * 0.3, 0.06, 0.03, P.black, { at: [d * 0.14, 0, 0.11], jitter: false });
  });
}

// ------------------------------------------------------------------ the railroad

/** Ballast, sleepers (ties) and rails for one track along X: the same as France's and Italy's, so the lines meet. */
export function track(b: Builder, z: number, x0 = -HX, x1 = HX): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.18, 2.3, mix(P.gravel, P.concreteDark, 0.3), { at: [xc, 0, z], jitter: false });
  const out: number[] = [];
  const hw = 1.1;
  for (let x = x0 + 0.4; x < x1; x += 0.8) {
    const a = x - 0.12;
    const c = x + 0.12;
    const y0 = 0.18;
    const y1 = 0.28;
    quad(out, [a, y1, z - hw], [c, y1, z - hw], [c, y1, z + hw], [a, y1, z + hw]);
    quad(out, [a, y0, z - hw], [a, y1, z - hw], [a, y1, z + hw], [a, y0, z + hw]);
    quad(out, [c, y0, z - hw], [c, y0, z + hw], [c, y1, z + hw], [c, y1, z - hw]);
  }
  soup(b, out, mix(P.oakDark, P.concreteDark, 0.3));
  for (const s of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, 0.28, z + (s * GAUGE) / 2], jitter: false });
}

/** Both tracks across the whole plot. */
export function tracks(b: Builder): void {
  for (const z of TRACKS) track(b, z);
}

/**
 * A low American platform along X, from its back to the track edge: a thin slab of planks or brick
 * barely higher than the rails, with a kerb at the edge. Walkable.
 */
export function lowPlatform(b: Builder, x0: number, x1: number, top: number, kerb: number): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  const d = PLAT.back - PLAT.edge;
  const zc = (PLAT.back + PLAT.edge) / 2;
  b.box(L, PLAT.y - 0.06, d, tint(top, -0.12), { at: [xc, 0, zc], jitter: false });
  b.box(L, 0.06, d, top, { at: [xc, PLAT.y - 0.06, zc], jitter: false });
  b.box(L, PLAT.y + 0.02, 0.3, kerb, { at: [xc, 0, PLAT.edge + 0.15], jitter: false });
  b.deck(L, d, PLAT.y, { at: [xc, 0, zc] });
}

/** A pair of wheels whose bottoms touch the rail tops (the log primitive is placed by its bottom). */
function wheelPair(b: Builder, x: number, r: number, color: number, segs = 10): void {
  for (const s of [-1, 1]) b.log(r, 0.12, color, { at: [x, RAIL_TOP, (s * GAUGE) / 2 + s * 0.06], axis: 'z', segs });
}

/** A four-wheeled truck (bogie) under a car at local x. */
function truck(b: Builder, x: number, r = 0.42): void {
  b.box(2.3, 0.35, 2.0, P.black, { at: [x, RAIL_TOP + 0.25, 0] });
  for (const dx of [-0.75, 0.75]) wheelPair(b, x + dx, r, P.black, 8);
}

/** Steps down from a car's end platform to a low platform, on the platform side (+Z of the track). */
function endSteps(b: Builder, x: number, floor: number, color: number): void {
  for (let i = 0; i < 3; i++) {
    const y = floor - 0.32 * (i + 1);
    b.box(0.6, 0.05, 0.3, color, { at: [x, y, 1.45 + i * 0.12] });
  }
}

/**
 * An American 4-4-0 of the 1850s (the "American" type) facing -X, with its tender: a four-wheeled
 * leading truck that lets it take sharp, cheaply built curves, two pairs of coupled drivers, a tall
 * balloon stack to catch the sparks from burning wood, a big box headlamp, a bell, a polished brass
 * dome, a wooden cab and a cowcatcher. `at` is the tip of the cowcatcher on the track centre line.
 * Returns the x (local to `at`) of the back of the tender.
 */
export function americanLoco(b: Builder, at: Vec3): number {
  return b.loose(() => {
    const russia = mix(P.steel, P.slateBlue, 0.45); // planished "Russia iron" boiler jacket
    const red = mix(P.doorRed, P.postRed, 0.4);
    const green = mix(P.doorGreen, P.black, 0.1);
    const brass = P.gold;
    const cabWood = mix(P.oak, P.cedar, 0.5);
    b.group({ at }, () => {
      // frame and running board
      b.box(7.6, 0.25, 1.3, P.black, { at: [5.0, 1.0, 0] });
      b.sym((s) => b.box(5.6, 0.05, 0.4, P.black, { at: [5.4, 1.62, s * 0.95] }));
      // the cowcatcher: a wedge of bars ahead of the leading truck
      const cc: XY[] = [[0, 0.5], [1.5, 0.5], [1.5, 1.25], [1.25, 1.25]];
      b.sym((s) => {
        b.group({ at: [0, 0, s * 0.6], rotY: s * 0.5 }, () => {
          b.extrude(cc.map(([x, y]) => [x, y] as XY), 0.08, red, { at: [0, 0, 0] });
        });
      });
      for (const y of [0.62, 0.82, 1.02]) b.beam([0.15 + (y - 0.5) * 0.35, y, 0], [1.4, y + 0.1, 1.1], 0.05, 0.05, red);
      for (const y of [0.62, 0.82, 1.02]) b.beam([0.15 + (y - 0.5) * 0.35, y, 0], [1.4, y + 0.1, -1.1], 0.05, 0.05, red);
      b.box(0.3, 0.3, 2.4, red, { at: [1.55, 1.0, 0] }); // buffer beam
      // cylinders outside at the front, over the truck
      b.sym((s) => b.log(0.3, 1.2, green, { at: [2.6, 1.05, s * 1.05], segs: 8 }));
      b.box(1.2, 0.6, 1.4, P.black, { at: [2.6, 1.1, 0] }); // saddle
      // smokebox, boiler, firebox
      b.log(0.62, 1.1, P.black, { at: [2.5, 1.5, 0], segs: 12 });
      b.log(0.58, 3.6, russia, { at: [4.85, 1.55, 0], segs: 12 });
      for (const x of [3.5, 4.7, 5.9]) b.log(0.6, 0.08, brass, { at: [x, 1.53, 0], segs: 12 });
      b.box(1.3, 1.5, 1.35, russia, { at: [7.3, 1.15, 0] });
      // balloon stack, headlamp, bell, sand box, steam dome
      b.cyl(0.18, 0.9, P.black, { at: [2.4, 2.6, 0], segs: 8 });
      b.cyl(0.25, 0.9, P.black, { at: [2.4, 3.4, 0], rTop: 0.62, segs: 10 });
      b.cyl(0.62, 0.15, P.black, { at: [2.4, 4.3, 0], segs: 10 });
      b.box(0.7, 0.75, 0.7, red, { at: [2.15, 2.75, 0] }); // the box headlamp
      b.box(0.72, 0.15, 0.74, brass, { at: [2.15, 3.5, 0] });
      b.panel(0.42, 0.42, P.windowLit, { at: [1.79, 2.9, 0], facing: '-x', shape: 'circle', depth: 0.03 });
      b.cyl(0.22, 0.35, brass, { at: [3.7, 2.7, 0], rTop: 0.28, segs: 8 }); // bell
      b.box(0.08, 0.5, 0.6, P.black, { at: [3.7, 2.6, 0] });
      b.cyl(0.26, 0.5, russia, { at: [4.9, 2.7, 0], segs: 8 }); // sand box
      b.cyl(0.32, 0.6, brass, { at: [6.0, 2.6, 0], segs: 8 }); // steam dome
      b.dome(0.32, brass, { at: [6.0, 3.2, 0], segs: 8 });
      // the wooden cab, varnished, with big windows
      b.box(2.2, 2.0, 2.4, cabWood, { at: [8.6, 1.65, 0] });
      b.gable(2.6, 2.7, 0.35, red, { at: [8.6, 3.65, 0], ridge: 'x', overhang: 0.05 });
      b.sym((s) => {
        b.panel(0.75, 0.75, P.windowDark, { at: [8.2, 2.55, s * 1.2], facing: s > 0 ? '+z' : '-z', depth: 0.04 });
        b.panel(0.55, 0.75, P.windowDark, { at: [9.2, 2.55, s * 1.2], facing: s > 0 ? '+z' : '-z', depth: 0.04 });
      });
      b.sym((s) => b.panel(0.6, 0.6, P.windowDark, { at: [7.5, 2.7, s * 0.7], facing: '-x', depth: 0.04 }));
      // leading truck, and the two pairs of red drivers with a side rod
      for (const x of [2.1, 3.25]) wheelPair(b, x, 0.42, red, 8);
      for (const x of [5.6, 7.3]) wheelPair(b, x, 0.78, red, 14);
      b.sym((s) => b.box(1.8, 0.1, 0.06, P.steel, { at: [6.45, 0.95, s * 0.88], jitter: false }));
      b.sym((s) => b.beam([2.9, 1.25, s * 1.05], [5.6, 1.05, s * 0.88], 0.07, 0.1, P.steel));
      // the tender, piled with cordwood
      b.group({ at: [12.0, 0, 0] }, () => {
        b.box(4.6, 0.25, 2.2, P.black, { at: [0, 1.0, 0] });
        b.box(4.4, 1.0, 2.3, green, { at: [0, 1.25, 0] });
        b.box(4.5, 0.08, 2.4, brass, { at: [0, 2.2, 0] });
        for (let i = 0; i < 4; i++) {
          b.log(0.16, 2.0, P.oak, { at: [-1.6 + i * 0.36, 2.25, 0], axis: 'z', segs: 5 });
          if (i < 3) b.log(0.16, 2.0, tint(P.oak, 0.06), { at: [-1.42 + i * 0.36, 2.52, 0], axis: 'z', segs: 5 });
        }
        for (const x of [-1.4, 1.4]) truck(b, x, 0.4);
      });
    });
    return 14.4;
  });
}

/**
 * A wooden passenger coach, `L` long, on two trucks, with open platforms at the ends. `clerestory`
 * gives the raised deck roof of the later decades; without it the roof is a low arch.
 */
export function woodCoach(b: Builder, cx: number, tz: number, L: number, body: number, o: { clerestory?: boolean; trim?: number; baggage?: boolean } = {}): void {
  return b.loose(() => {
    const floor = 1.25;
    const trim = o.trim ?? P.gold;
    b.group({ at: [cx, 0, tz] }, () => {
      const bodyL = L - 1.6;
      b.box(L, 0.25, 2.4, P.black, { at: [0, floor - 0.25, 0] });
      b.box(bodyL, 2.1, 2.9, body, { at: [0, floor, 0] });
      b.sym((s) => b.box(bodyL + 0.04, 0.08, 2.94, trim, { at: [0, floor + 0.9, 0], jitter: false }));
      if (o.clerestory) {
        b.box(bodyL + 0.3, 0.12, 3.1, tint(body, -0.25), { at: [0, floor + 2.1, 0] });
        b.box(bodyL - 0.6, 0.5, 1.5, tint(body, -0.1), { at: [0, floor + 2.22, 0] });
        b.box(bodyL - 0.4, 0.1, 1.8, tint(body, -0.25), { at: [0, floor + 2.72, 0] });
        b.sym((s) => {
          const rects: [number, number, number, number][] = [];
          for (let x = -bodyL / 2 + 0.8; x < bodyL / 2 - 0.5; x += 0.9) rects.push([x, floor + 2.32, 0.5, 0.25]);
          wallRects(b, rects, P.windowDark, [0, 0, s * 0.75], s > 0 ? '+z' : '-z', 0.02);
        });
      } else {
        b.vault(3.0, bodyL + 0.2, tint(body, -0.3), { at: [0, floor + 2.1, 0], axis: 'x', squash: 0.22 });
      }
      // a long row of small windows down each side; a baggage car has a big sliding door and a few small ones
      if (o.baggage) {
        b.sym((s) => {
          b.panel(1.6, 1.8, tint(body, -0.12), { at: [0, floor + 0.05, s * 1.45], facing: s > 0 ? '+z' : '-z', depth: 0.06 });
          wallRects(b, [[-bodyL / 2 + 1.0, floor + 1.3, 0.5, 0.45], [bodyL / 2 - 1.0, floor + 1.3, 0.5, 0.45]], P.windowDark, [0, 0, s * 1.45], s > 0 ? '+z' : '-z', 0.02);
        });
      } else b.sym((s) => {
        const rects: [number, number, number, number][] = [];
        const n = Math.round(bodyL / 1.05);
        for (let i = 0; i < n; i++) rects.push([-bodyL / 2 + (i + 0.5) * (bodyL / n), floor + 1.05, 0.55, 0.75]);
        wallRects(b, rects, P.windowDark, [0, 0, s * 1.45], s > 0 ? '+z' : '-z', 0.02);
      });
      // open end platforms with railings and steps
      for (const e of [-1, 1]) {
        const x = e * (L / 2 - 0.4);
        b.panel(0.8, 1.8, tint(body, -0.15), { at: [e * (bodyL / 2), floor, 0], facing: e > 0 ? '+x' : '-x', depth: 0.04 });
        b.sym((s) => b.box(0.05, 0.9, 0.05, P.black, { at: [x + e * 0.3, floor, s * 0.9] }));
        b.box(0.05, 0.05, 1.8, P.black, { at: [x + e * 0.3, floor + 0.9, 0] });
        endSteps(b, e * (L / 2 - 0.45), floor, P.black);
      }
      for (const x of [-L / 2 + 2.2, L / 2 - 2.2]) truck(b, x);
    });
  });
}

/**
 * A "camelback" (Mother Hubbard) locomotive of the 1880s facing -X: the very wide Wootten firebox,
 * made to burn the small waste anthracite of the Pennsylvania mines, leaves no room for a cab behind,
 * so the engineer rides in a cab astride the middle of the boiler and the fireman stands on an open
 * deck at the back. A 4-4-0, with a coal tender. `at` is the front of the pilot on the track.
 */
export function camelback(b: Builder, at: Vec3): number {
  return b.loose(() => {
    const black = mix(P.black, P.slateBlue, 0.15);
    const green = mix(P.doorGreen, P.black, 0.35);
    const brass = P.gold;
    b.group({ at }, () => {
      b.box(9.4, 0.3, 1.4, P.black, { at: [5.4, 1.05, 0] });
      // pilot: a slatted wedge
      for (let i = 0; i < 6; i++) {
        const zz = -0.95 + i * 0.38;
        b.beam([0.15, 0.5, zz * 0.5], [1.2, 1.15, zz], 0.06, 0.06, black);
      }
      b.box(0.3, 0.3, 2.5, black, { at: [1.3, 1.0, 0] });
      b.sym((s) => b.log(0.32, 1.3, black, { at: [2.4, 1.1, s * 1.08], segs: 8 }));
      // smokebox, a straight stack, the long boiler
      b.log(0.72, 1.4, black, { at: [2.4, 1.55, 0], segs: 12 });
      b.cyl(0.22, 1.1, black, { at: [2.2, 2.85, 0], segs: 8, rTop: 0.26 });
      b.cyl(0.3, 0.12, black, { at: [2.2, 3.95, 0], segs: 8 });
      b.box(0.5, 0.55, 0.5, black, { at: [1.9, 2.9, 0] });
      b.panel(0.32, 0.32, P.windowLit, { at: [1.64, 3.0, 0], facing: '-x', shape: 'circle', depth: 0.03 });
      b.log(0.68, 5.6, green, { at: [5.7, 1.6, 0], segs: 12 });
      b.cyl(0.32, 0.55, brass, { at: [4.2, 2.8, 0], segs: 8 });
      b.dome(0.32, brass, { at: [4.2, 3.35, 0], segs: 8 });
      // the wide Wootten firebox at the back, over the rear drivers
      b.box(2.6, 1.7, 2.9, black, { at: [8.6, 1.4, 0] });
      b.box(2.6, 0.12, 2.95, P.steel, { at: [8.6, 3.1, 0] });
      // the cab astride the boiler, in the middle
      b.box(2.0, 2.0, 2.9, green, { at: [6.4, 2.0, 0] });
      b.box(2.3, 0.14, 3.1, black, { at: [6.4, 4.0, 0] });
      b.box(1.6, 0.2, 2.3, black, { at: [6.4, 4.14, 0] });
      b.sym((s) => {
        b.panel(0.6, 0.7, P.windowDark, { at: [6.0, 2.9, s * 1.45], facing: s > 0 ? '+z' : '-z', depth: 0.04 });
        b.panel(0.5, 0.7, P.windowDark, { at: [6.85, 2.9, s * 1.45], facing: s > 0 ? '+z' : '-z', depth: 0.04 });
      });
      b.sym((s) => b.panel(0.55, 0.55, P.windowDark, { at: [5.4, 3.0, s * 0.95], facing: '-x', depth: 0.04 }));
      // the fireman's open deck at the back, with a little hood
      b.box(1.0, 0.1, 2.6, black, { at: [10.4, 1.5, 0] });
      b.box(1.0, 0.08, 2.6, black, { at: [10.4, 3.3, 0] });
      b.sym((s) => b.box(0.08, 1.8, 0.08, black, { at: [10.85, 1.5, s * 1.2] }));
      // leading truck and two pairs of big drivers
      for (const x of [2.0, 3.2]) wheelPair(b, x, 0.45, black, 8);
      for (const x of [6.0, 8.1]) wheelPair(b, x, 0.9, black, 14);
      b.sym((s) => b.box(2.1, 0.1, 0.06, P.steel, { at: [7.05, 1.0, s * 0.88], jitter: false }));
      b.sym((s) => b.beam([2.8, 1.3, s * 1.08], [6.0, 1.05, s * 0.88], 0.07, 0.1, P.steel));
      // tender with a heap of coal
      b.group({ at: [13.6, 0, 0] }, () => {
        b.box(5.2, 0.3, 2.3, P.black, { at: [0, 1.0, 0] });
        b.box(5.0, 1.5, 2.6, green, { at: [0, 1.3, 0] });
        b.hip(4.4, 2.2, 0.6, 0x1f1f22, { at: [0, 2.8, 0] });
        for (const x of [-1.6, 1.6]) truck(b, x, 0.42);
      });
    });
    return 16.2;
  });
}

/** A four-wheeled baggage wagon (barrow) with a trunk or two on it, its handle toward +X. */
export function baggageCart(b: Builder, at: Vec3, rotY = 0, load = true): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.0, 0.08, 1.0, P.oak, { at: [0, 0.55, 0] });
      for (const x of [-0.7, 0.7]) b.sym((s) => b.log(0.27, 0.08, P.black, { at: [x, 0, s * 0.45], axis: 'z', segs: 8 }));
      b.beam([1.0, 0.6, 0], [1.8, 1.0, 0], 0.06, 0.06, P.oak);
      b.box(0.08, 0.5, 1.0, P.oak, { at: [-0.98, 0.63, 0] });
      if (load) {
        b.box(0.9, 0.5, 0.6, mix(P.oak, P.doorRed, 0.3), { at: [-0.4, 0.63, 0] });
        b.box(0.6, 0.35, 0.45, P.oakDark, { at: [0.4, 0.63, 0.1] });
        b.box(0.5, 0.3, 0.35, P.cream, { at: [-0.4, 1.13, 0] });
      }
    });
  });
}

/** A mule in harness, about 1.5 m at the shoulder, facing local +X. */
export function mule(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.5, 0.65, 0.55, color, { at: [0, 0.85, 0] });
      for (const x of [-0.55, 0.55]) b.sym((s) => b.box(0.14, 0.88, 0.14, tint(color, -0.08), { at: [x, 0, s * 0.17] }));
      b.beam([0.65, 1.3, 0], [1.05, 1.65, 0], 0.26, 0.3, color);
      b.beam([1.05, 1.62, 0], [1.4, 1.25, 0], 0.22, 0.24, tint(color, 0.03));
      b.sym((s) => b.beam([0.98, 1.8, s * 0.06], [0.9, 2.15, s * 0.1], 0.06, 0.12, color)); // the long ears
      b.box(0.12, 0.5, 0.62, P.oakDark, { at: [0.5, 1.0, 0] }); // collar
      b.box(0.2, 0.5, 0.06, P.oakDark, { at: [-0.75, 0.75, 0] });
    });
  });
}
