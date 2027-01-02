import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/** A row of n evenly spaced values from a to c inclusive. */
export function lin(n: number, a: number, c: number): number[] {
  if (n === 1) return [(a + c) / 2];
  return Array.from({ length: n }, (_, i) => a + ((c - a) * i) / (n - 1));
}

/** The rise of a pitched roof of the given span at `deg` degrees. */
export function rise(span: number, deg: number): number {
  return (span / 2) * Math.tan((deg * Math.PI) / 180);
}

/**
 * Vertical ribs on one face of a box of profiled steel sheet: thin strips `step` apart along a face
 * `w` wide and `h` tall. `at` is the bottom centre of the face; `facing` the way it faces.
 */
export function ribs(b: Builder, w: number, h: number, step: number, color: number, at: Vec3, facing: '+z' | '-z' | '+x' | '-x'): void {
  const rot = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  const n = Math.max(2, Math.floor(w / step));
  b.group({ at, rotY: rot }, () => {
    for (let i = 1; i < n; i++) b.box(0.07, h, 0.06, color, { at: [-w / 2 + (i * w) / n, 0, 0.03], jitter: false });
  });
}

/** A stack of wooden pallets, `n` high, at `at` (bottom centre). */
export function pallets(b: Builder, at: Vec3, n: number, rotY = 0, color: number = P.pine): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let k = 0; k < n; k++) {
        b.box(1.2, 0.1, 0.8, k % 2 ? tint(color, -0.05) : color, { at: [0, k * 0.15, 0] });
        b.box(1.1, 0.05, 0.7, tint(color, -0.25), { at: [0, k * 0.15 + 0.1, 0], jitter: false });
      }
    });
  });
}

/** A loaded pallet: a pallet carrying a shrink-wrapped block of boxes. */
export function loadedPallet(b: Builder, at: Vec3, color: number, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.2, 0.15, 0.8, P.pine, {});
      b.box(1.14, 1.0, 0.76, color, { at: [0, 0.15, 0] });
    });
  });
}

/**
 * A small panel van of the 1970s to 1990s (a boxy front-engined van with a flat-sided body),
 * about 4.6 m long, nose toward local +Z.
 */
export function van(b: Builder, color: number, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      b.box(1.8, 1.7, 3.5, color, { at: [0, 0.35, -0.55] }); // the load body
      b.box(1.76, 1.2, 1.1, tint(color, 0.04), { at: [0, 0.35, 1.7] }); // the cab front
      b.panel(1.5, 0.5, P.windowDark, { at: [0, 1.1, 2.25], facing: '+z', glow: false, depth: 0.04 });
      b.sym((s) => b.panel(0.8, 0.45, P.windowDark, { at: [s * 0.9, 1.6, 1.0], facing: s > 0 ? '+x' : '-x', glow: false, depth: 0.04 }));
      b.box(1.84, 0.12, 0.1, P.castIron, { at: [0, 0.38, 2.26] });
      for (const z of [-1.5, 1.5]) b.sym((s) => b.log(0.33, 0.22, tyre, { at: [s * 0.82, 0, z], segs: 8 }));
    });
  });
}

/**
 * An articulated lorry of the 2000s: a cab-over tractor and a 13.6 m box or curtain-sided trailer.
 * The trailer's rear doors are at local z = 0 and the cab toward local +Z. `at` is that rear end.
 */
export function artic(b: Builder, at: Vec3, rotY: number, trailer: number, cab: number, o?: { noCab?: boolean }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      const L = 13.6;
      b.box(2.5, 2.7, L, trailer, { at: [0, 1.25, L / 2] }); // the body
      b.box(2.52, 0.12, L + 0.02, tint(trailer, -0.12), { at: [0, 3.95, L / 2], jitter: false });
      b.box(2.4, 0.3, L - 0.4, P.castIron, { at: [0, 0.95, L / 2] });
      for (const z of [1.3, 2.6, 3.9]) b.sym((s) => b.log(0.48, 0.5, tyre, { at: [s * 1.0, 0, z], axis: 'x', segs: 8 }));
      b.sym((s) => b.box(0.12, 1.0, 0.12, P.castIron, { at: [s * 0.9, 0, L - 3.2] })); // landing legs
      if (o?.noCab) return;
      // the tractor: a cab-over unit coupled under the trailer's nose
      const z0 = L - 1.6;
      b.box(2.3, 0.5, 5.6, P.castIron, { at: [0, 0.7, z0 + 2.8] });
      b.box(2.45, 2.6, 2.3, cab, { at: [0, 1.25, z0 + 4.35] });
      b.box(2.3, 0.9, 1.7, tint(cab, -0.06), { at: [0, 3.85, z0 + 4.1] }); // the roof fairing
      b.panel(2.1, 1.0, P.glassDark, { at: [0, 2.6, z0 + 5.5], facing: '+z', glow: false, depth: 0.04 });
      b.sym((s) => b.panel(0.9, 0.8, P.glassDark, { at: [s * 1.225, 2.7, z0 + 4.95], facing: s > 0 ? '+x' : '-x', glow: false, depth: 0.04 }));
      b.box(2.4, 0.35, 0.12, P.aluminium, { at: [0, 0.8, z0 + 5.52] });
      for (const z of [z0 + 1.2, z0 + 4.4]) b.sym((s) => b.log(0.5, 0.45, tyre, { at: [s * 1.0, 0, z], axis: 'x', segs: 8 }));
    });
  });
}

/**
 * A run of welded-mesh fence panels on posts from (x0, z0) to (x1, z1), `h` high: posts every 2.5 m,
 * and five rails standing for the welded mesh between them.
 */
export function meshFence(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const ang = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: ang }, () => {
    const n = Math.max(1, Math.round(len / 2.5));
    for (let i = 0; i <= n; i++) b.box(0.07, h + 0.05, 0.07, color, { at: [-len / 2 + (i * len) / n, 0, 0], jitter: false });
    for (const y of lin(5, 0.1, h - 0.05)) b.box(len, 0.04, 0.04, color, { at: [0, y, 0], jitter: false });
  });
}
