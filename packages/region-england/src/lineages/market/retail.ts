import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/**
 * Helpers for the out-of-town stages (the superstore and the retail park): sign lettering, lorries,
 * trolleys and car-park markings.
 */

/** A blocky capital font, five pixels high. */
const FONT: Record<string, string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  ' ': ['..', '..', '..', '..', '..'],
};

/** Rectangles [col, row, w, h] covering a glyph's pixels: by rows or by columns, whichever needs fewer. */
function runs(g: string[]): [number, number, number, number][] {
  const byRow: [number, number, number, number][] = [];
  g.forEach((line, r) => {
    let c = 0;
    while (c < line.length) {
      if (line[c] !== '#') { c++; continue; }
      let e = c;
      while (e < line.length && line[e] === '#') e++;
      byRow.push([c, r, e - c, 1]);
      c = e;
    }
  });
  const byCol: [number, number, number, number][] = [];
  for (let c = 0; c < g[0].length; c++) {
    let r = 0;
    while (r < g.length) {
      if (g[r][c] !== '#') { r++; continue; }
      let e = r;
      while (e < g.length && g[e][c] === '#') e++;
      byCol.push([c, r, 1, e - r]);
      r = e;
    }
  }
  return byCol.length < byRow.length ? byCol : byRow;
}

/** Width of `text` in metres at letter height h. */
export function textWidth(text: string, h: number): number {
  const cell = h / 5;
  let cols = 0;
  for (const ch of text) cols += (FONT[ch] ?? FONT[' '])[0].length + 1;
  return (cols - 1) * cell;
}

/**
 * Raised capital letters reading `text`, h tall, centred on `at` (the bottom centre, on the wall
 * surface), on a wall turned by rotY (0 faces +Z). Invented names only.
 */
export function lettering(b: Builder, text: string, h: number, color: number, at: Vec3, rotY = 0, glow?: boolean): void {
  const cell = h / 5;
  const depth = 0.08;
  let x = -textWidth(text, h) / 2;
  b.group({ at, rotY }, () => {
    for (const ch of text) {
      const g = FONT[ch] ?? FONT[' '];
      for (const [c, r, w, hh] of runs(g)) {
        b.box(w * cell, hh * cell, depth, color, {
          at: [x + (c + w / 2) * cell, (5 - r - hh) * cell, depth / 2],
          jitter: false,
          glow,
        });
      }
      x += (g[0].length + 1) * cell;
    }
  });
}

/**
 * An articulated lorry 16 m long: a tractor unit and a box or curtain-sided trailer. `at` is the
 * ground under its middle; the cab faces local +Z.
 */
export function lorry(b: Builder, at: Vec3, rotY: number, body: number, cab: number, stripe?: number): void {
  return b.loose(() => {
    const tyre = 0x1d1d1f;
    b.group({ at, rotY }, () => {
      // trailer: z -8 to +4
      b.box(1.0, 0.3, 12, P.black, { at: [0, 0.9, -2] });
      b.box(2.5, 2.9, 12, body, { at: [0, 1.2, -2] });
      b.box(2.54, 0.12, 12.04, tint(body, -0.12), { at: [0, 4.0, -2] });
      if (stripe !== undefined) for (const s of [-1, 1]) b.box(0.04, 0.5, 11, stripe, { at: [s * 1.26, 2.8, -2], jitter: false });
      b.panel(2.3, 2.6, tint(body, -0.06), { at: [0, 1.3, -8], facing: '-z', depth: 0.04 });
      b.box(2.4, 0.2, 0.1, P.cladRed, { at: [0, 1.0, -8.02], glow: false });
      for (const z of [-6.6, -5.3]) b.log(0.5, 2.4, tyre, { at: [0, 0, z], segs: 8 });
      for (const s of [-1, 1]) b.box(0.12, 0.95, 0.12, P.steel, { at: [s * 0.9, 0, 2.2] });
      // tractor unit
      b.box(1.0, 0.35, 5.4, P.black, { at: [0, 0.55, 5.2] });
      for (const z of [3.6, 7.1]) b.log(0.5, 2.4, tyre, { at: [0, 0, z], segs: 8 });
      b.box(2.5, 2.7, 2.2, cab, { at: [0, 1.1, 6.9] });
      b.box(2.3, 0.6, 1.8, tint(cab, 0.04), { at: [0, 3.8, 6.8] });
      b.panel(2.2, 1.0, P.windowDark, { at: [0, 2.55, 8.0], facing: '+z', glow: false });
      for (const s of [-1, 1]) b.panel(0.8, 0.8, P.windowDark, { at: [s * 1.25, 2.7, 7.5], facing: s > 0 ? '+x' : '-x', glow: false });
      b.box(2.5, 0.45, 0.2, P.black, { at: [0, 0.55, 8.05] });
      for (const s of [-1, 1]) b.box(0.3, 0.18, 0.05, P.cream, { at: [s * 0.9, 0.75, 8.16] });
    });
  });
}

/** A nested train of n shopping trolleys running along local +Z from `at`. */
export function trolleys(b: Builder, n: number, at: Vec3, rotY = 0): void {
  return b.loose(() => {
    const len = 0.85 + (n - 1) * 0.3;
    b.group({ at, rotY }, () => {
      b.box(0.52, 0.5, len, P.aluminium, { at: [0, 0.45, len / 2] });
      b.box(0.48, 0.44, len - 0.04, P.windowDark, { at: [0, 0.5, len / 2], glow: false });
      b.box(0.5, 0.06, len, P.steel, { at: [0, 0.1, len / 2] });
      for (let i = 0; i < n; i += 2) b.box(0.56, 0.05, 0.05, P.cladRed, { at: [0, 1.0, 0.85 + i * 0.3 - 0.05], jitter: false });
    });
  });
}

/** White lines dividing n parking bays `pitch` wide along X, each bay `len` deep along Z, starting at x0. */
export function bays(b: Builder, n: number, x0: number, pitch: number, zMid: number, len: number, y: number): void {
  for (let i = 0; i <= n; i++) b.box(0.1, 0.012, len, P.white, { at: [x0 + i * pitch, y, zMid], jitter: false });
}
