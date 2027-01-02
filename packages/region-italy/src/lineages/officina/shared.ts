import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the factory-shed lineage. No stage has a river side: the street front is +Z and
 * the other three sides are dry ground, with a railway siding or a ring road beyond the back.
 */

/** A row of evenly spaced items between a and c (inclusive of both ends). */
export function lin(n: number, a: number, c: number): number[] {
  if (n === 1) return [(a + c) / 2];
  return Array.from({ length: n }, (_, i) => a + ((c - a) * i) / (n - 1));
}

/** The rise of a roof of the given span and pitch in degrees. */
export function rise(span: number, pitch: number): number {
  return (span / 2) * Math.tan((pitch * Math.PI) / 180);
}

/** A standard-gauge siding along X at z: ballast, sleepers and two rails. Top of rail about y 0.42. */
export function siding(b: Builder, z: number, x0: number, x1: number): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.2, 2.4, tint(P.gravel, -0.12), { at: [xc, 0, z], jitter: false });
  for (let x = x0 + 0.5; x < x1 - 0.2; x += 1.2) b.box(0.24, 0.1, 2.2, P.oakDark, { at: [x, 0.2, z], jitter: false });
  for (const s of [-1, 1]) b.box(L, 0.13, 0.08, P.steel, { at: [xc, 0.3, z + s * 0.72], jitter: false });
}

/** A pair of railway wheels on an axle across Z, centred on at (rail level). */
function wheelset(b: Builder, at: Vec3): void {
  for (const s of [-1, 1]) b.log(0.45, 0.14, P.iron, { at: [at[0], at[1], at[2] + s * 0.72], axis: 'z', segs: 10 });
}

/** A covered goods wagon of about 1900 standing on the siding (rail top at y), long axis along X. */
export function goodsWagon(b: Builder, x: number, z: number, y: number, color: number): void {
  return b.loose(() => {
    b.group({ at: [x, y, z] }, () => {
      for (const dx of [-2.2, 2.2]) wheelset(b, [dx, 0, 0]);
      b.box(7.4, 0.35, 2.3, P.iron, { at: [0, 0.75, 0] }); // underframe
      b.box(7.0, 2.4, 2.6, color, { at: [0, 1.1, 0] });
      b.vault(2.7, 7.2, tint(P.concrete, -0.15), { at: [0, 3.5, 0], axis: 'x', squash: 0.25 });
      b.sym((s) => {
        b.panel(1.8, 2.1, tint(color, -0.12), { at: [0, 1.2, s * 1.3], facing: s > 0 ? '+z' : '-z' }); // sliding door
        b.box(2.0, 0.1, 0.1, P.iron, { at: [0, 3.35, s * 1.36] }); // door rail
        for (const dx of [-3.0, 3.0]) b.box(0.1, 2.4, 0.08, P.iron, { at: [dx, 1.1, s * 1.33] });
        b.sym((t) => b.log(0.17, 0.5, P.iron, { at: [s * 3.75, 0.85, t * 0.85], segs: 8 })); // buffers
      });
    });
  });
}

/**
 * An articulated lorry: a cab-over tractor and a box semi-trailer, 16.5 m in all, its nose toward
 * local +Z before rotY, its rear end at local z = 0 (so `at` is the middle of the tail).
 */
export function lorry(b: Builder, at: Vec3, rotY: number, cab: number, box: number): void {
  return b.loose(() => {
    const tyre = 0x1d1d1f;
    b.group({ at, rotY }, () => {
      // the trailer: 13.6 m box on a chassis, three axles at the back, landing legs at the front
      const tl = 13.6;
      const tz = tl / 2;
      b.box(2.55, 2.75, tl, box, { at: [0, 1.25, tz] });
      b.box(2.6, 0.12, tl + 0.04, tint(box, -0.12), { at: [0, 3.98, tz] });
      b.box(2.2, 0.3, tl - 1.0, P.iron, { at: [0, 0.95, tz] });
      b.box(2.5, 2.6, 0.06, tint(box, -0.08), { at: [0, 1.3, -0.02] }); // rear doors
      b.box(0.05, 2.6, 0.08, P.iron, { at: [0, 1.3, -0.06] });
      for (const z of [1.4, 2.7, 4.0]) b.sym((s) => b.log(0.5, 0.5, tyre, { at: [s * 0.95, 0, z], segs: 8 }));
      b.sym((s) => b.box(0.12, 0.95, 0.12, P.iron, { at: [s * 0.9, 0, tl - 2.6] }));
      // the tractor: chassis, wheels, cab over the front axle, a little sleeper roof
      const cz = tl - 1.6; // fifth wheel under the trailer nose
      b.box(1.0, 0.4, 5.6, P.iron, { at: [0, 0.6, cz + 1.0] });
      for (const z of [cz - 0.6, cz + 2.9]) b.sym((s) => b.log(0.52, 0.55, tyre, { at: [s * 0.95, 0, z], segs: 8 }));
      b.box(2.5, 0.35, 1.6, P.iron, { at: [0, 0.75, cz + 3.0] }); // bumper
      b.box(2.45, 2.3, 2.1, cab, { at: [0, 1.1, cz + 3.0] });
      b.box(2.4, 0.7, 2.0, tint(cab, 0.06), { at: [0, 3.4, cz + 2.95] });
      b.panel(2.1, 0.95, P.glassDark, { at: [0, 2.15, cz + 4.06], facing: '+z', glow: false });
      b.sym((s) => b.panel(0.8, 0.8, P.glassDark, { at: [s * 1.23, 2.2, cz + 3.5], facing: s > 0 ? '+x' : '-x', glow: false }));
      b.sym((s) => b.panel(0.3, 0.15, P.cream, { at: [s * 0.9, 0.95, cz + 3.82], facing: '+z' }));
    });
  });
}

/** A counterbalanced forklift, about 3 m long, forks toward local +Z before rotY. */
export function forklift(b: Builder, at: Vec3, rotY: number, color: number = P.cladYellow): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      b.box(1.1, 0.8, 2.0, color, { at: [0, 0.25, -0.2] });
      b.box(1.1, 0.55, 0.5, P.iron, { at: [0, 0.25, -1.3] }); // counterweight
      b.box(0.5, 0.5, 0.5, P.black, { at: [0, 1.05, -0.5] }); // seat
      for (const [x, z] of [
        [-0.65, 0.45],
        [0.65, 0.45],
        [-0.65, -1.0],
        [0.65, -1.0],
      ] as const) {
        b.log(0.3, 0.22, tyre, { at: [x, 0, z], axis: 'x', segs: 8 });
      }
      b.sym((s) => {
        b.box(0.1, 2.4, 0.1, P.iron, { at: [s * 0.4, 0.2, 0.95] }); // mast
        b.box(0.08, 1.2, 0.08, P.iron, { at: [s * 0.5, 1.05, -1.1] }); // guard posts
        b.box(0.08, 1.2, 0.08, P.iron, { at: [s * 0.5, 1.05, 0.65] });
        b.box(0.12, 0.06, 1.1, P.steel, { at: [s * 0.3, 0.1, 1.6] }); // forks
      });
      b.box(1.1, 0.06, 1.85, P.iron, { at: [0, 2.25, -0.22] }); // overhead guard
      b.box(0.9, 0.12, 0.1, P.iron, { at: [0, 1.0, 1.0] });
    });
  });
}

/** A wooden pallet with a wrapped load, `h` high, on `at`. */
export function pallet(b: Builder, at: Vec3, h: number, load: number): void {
  return b.loose(() => {
    b.box(1.2, 0.15, 0.8, P.pine, { at });
    if (h > 0) b.box(1.12, h, 0.74, load, { at: [at[0], at[1] + 0.15, at[2]] });
  });
}

/** Mesh fencing along a straight run from (x0, z0) to (x1, z1): posts and wires, 2 m high. */
export function meshFence(b: Builder, x0: number, z0: number, x1: number, z1: number, color: number, h = 2.0): void {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(L / 2.5) + 1);
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    b.box(0.08, h, 0.08, color, { at: [x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f], jitter: false });
  }
  for (const y of lin(4, 0.2, h - 0.05)) b.beam([x0, y, z0], [x1, y, z1], 0.035, 0.035, color, { jitter: false });
}
