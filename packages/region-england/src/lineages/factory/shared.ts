import { P, spread, tint, type Builder, type Vec3 } from '@ah/kit';

type Facing = '+z' | '-z' | '+x' | '-x';
const ANG: Record<Facing, number> = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };

/**
 * A north-light saw-tooth roof over a w (X) × d (Z) rectangle standing on `at`. The steep glazed
 * faces look toward +Z; the slated slopes face the sun. `teeth` ridges, each `h` high.
 */
export function sawtooth(b: Builder, w: number, d: number, teeth: number, h: number, at: Vec3, roof: number, glass: number): void {
  const p = d / teeth;
  for (let i = 0; i < teeth; i++) {
    const z0 = at[2] - d / 2 + i * p;
    b.extrude([[0, 0], [p - 0.15, h], [p, h], [p, 0]], w, roof, { at: [at[0], at[1], z0], rotY: -Math.PI / 2 });
    b.box(w - 0.3, h * 0.8, 0.06, glass, { at: [at[0], at[1] + 0.06, z0 + p + 0.03], mat: 'glass', jitter: false });
    for (const x of spread(Math.round(w / 2.4), -w / 2 + 0.3, w / 2 - 0.3)) {
      b.box(0.06, h * 0.8, 0.1, P.castIron, { at: [at[0] + x, at[1] + 0.06, z0 + p + 0.05] });
    }
  }
}

/** The saw-tooth outline in the gable-end wall under such a roof, `t` thick, on the face at x. */
export function sawtoothEnds(b: Builder, x: number, d: number, teeth: number, h: number, y: number, zc: number, color: number, t = 0.3): void {
  const p = d / teeth;
  for (let i = 0; i < teeth; i++) {
    b.extrude([[0, 0], [p - 0.15, h], [p, h], [p, 0]], t, color, { at: [x, y, zc - d / 2 + i * p], rotY: -Math.PI / 2 });
  }
}

/**
 * Painted or applied lettering, suggested by bars: `words` lists the letters in each word. Letters
 * are `size` tall; the line is centred on `at` (the bottom centre, on the wall surface).
 */
export function lettering(b: Builder, words: number[], size: number, color: number, at: Vec3, facing: Facing): void {
  const lw = size * 0.62;
  const gap = size * 0.22;
  const space = size * 0.7;
  const total = words.reduce((s, n) => s + n * lw + (n - 1) * gap, 0) + (words.length - 1) * space;
  const t = size * 0.17;
  b.group({ at, rotY: ANG[facing] }, () => {
    let x = -total / 2;
    let k = 0;
    for (const n of words) {
      for (let i = 0; i < n; i++, k++) {
        const cx = x + lw / 2;
        // a different arrangement of strokes letter by letter, so the line does not look stamped out
        const m = (k * 7 + 3) % 5;
        // strokes of five letter shapes in turn: O, E, F, H, L
        b.panel(t, size, color, { at: [cx - lw / 2 + t / 2, 0, 0], depth: 0.04 });
        if (m <= 2) b.panel(lw, t, color, { at: [cx, size - t, 0], depth: 0.04 });
        if (m === 0 || m === 1 || m === 4) b.panel(lw, t, color, { at: [cx, 0, 0], depth: 0.04 });
        if (m >= 1 && m <= 3) b.panel(lw * 0.8, t, color, { at: [cx - lw * 0.1, size / 2 - t / 2, 0], depth: 0.04 });
        if (m === 0 || m === 3) b.panel(t, size, color, { at: [cx + lw / 2 - t / 2, 0, 0], depth: 0.04 });
        x += lw + gap;
      }
      x += space - gap;
    }
  });
}

/** The outline of a window w wide and h tall to the top of its head: 'round' or 'segmental'. */
function archOutline(w: number, h: number, head: 'round' | 'segmental', y0 = 0): [number, number][] {
  const r = head === 'round' ? w / 2 : w * 0.75;
  const rise = head === 'round' ? w / 2 : r - Math.sqrt(r * r - (w / 2) * (w / 2));
  const spring = h - rise;
  const a0 = Math.asin(w / 2 / r);
  const n = head === 'round' ? 4 : 2;
  const pts: [number, number][] = [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + spring]];
  for (let i = 1; i < n; i++) {
    const a = a0 - (2 * a0 * i) / n;
    pts.push([Math.sin(a) * r, y0 + spring - (r - rise) + Math.cos(a) * r]);
  }
  pts.push([-w / 2, y0 + spring]);
  return pts;
}

/**
 * A cheap arched window: a frame and a glazed panel as low-poly extruded outlines, and glazing bars
 * if asked ([columns, rows]). `at` is the bottom centre on the wall surface, as for `b.window`.
 */
export function archWindow(
  b: Builder,
  w: number,
  h: number,
  o: { at: Vec3; facing: Facing; head?: 'round' | 'segmental'; frame: number; glass?: number; bars?: [number, number] },
): void {
  const head = o.head ?? 'round';
  const glass = o.glass ?? P.windowDark;
  const t = Math.min(0.12, w * 0.1);
  b.group({ at: o.at, rotY: ANG[o.facing] }, () => {
    b.extrude(archOutline(w, h, head), 0.08, o.frame, { at: [0, 0, 0.04], jitter: false });
    b.extrude(archOutline(w - t * 2, h - t * 2, head, t), 0.06, glass, { at: [0, 0, 0.08] });
    if (o.bars) {
      const [cols, rows] = o.bars;
      const iw = w - t * 2;
      for (let i = 1; i < cols; i++) b.box(0.05, h - t * 2 - (head === 'round' ? iw * 0.1 : 0), 0.04, o.frame, { at: [-iw / 2 + (iw * i) / cols, t, 0.12], jitter: false });
      const straight = h - t * 2 - (head === 'round' ? iw / 2 : iw * 0.2);
      for (let j = 1; j < rows; j++) b.box(iw, 0.05, 0.04, o.frame, { at: [0, t + (straight * j) / rows, 0.12], jitter: false });
    }
  });
}

/** Rubber tyres. */
const TYRE = 0x1d1d1f;

/** Wheels on both sides at the given z positions, `half` out from the centre line. */
function wheels(b: Builder, zs: number[], half: number, r: number, w = 0.3): void {
  for (const z of zs) b.sym((s) => b.log(r, w, TYRE, { at: [s * half, 0, z], segs: 8 }));
}

/**
 * A panel van of the 1980s (a Transit or Sherpa sort of thing), about 4.6 m long, nose toward +Z,
 * standing on `at`.
 */
export function van(b: Builder, color: number, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const W = 1.9;
      b.box(W, 1.75, 3.1, color, { at: [0, 0.35, -0.65] });
      b.box(W, 0.9, 1.4, color, { at: [0, 0.35, 1.6] });
      // sloping windscreen and cab roof
      b.extrude([[0, 0], [0.95, 0], [0.5, 0.85], [0, 0.85]], W - 0.06, P.glassDark, { at: [0, 1.25, 0.9], rotY: -Math.PI / 2, glow: false });
      b.box(W, 0.12, 0.5, color, { at: [0, 2.0, 1.15] });
      b.box(W + 0.04, 0.22, 0.12, P.black, { at: [0, 0.32, 2.3] });
      b.box(W + 0.04, 0.22, 0.12, P.black, { at: [0, 0.32, -2.2] });
      b.box(W + 0.02, 0.12, 4.4, tint(color, -0.15), { at: [0, 0.95, -0.05], jitter: false }); // a coloured stripe
      b.panel(W - 0.3, 0.5, P.windowDark, { at: [0, 1.25, -2.2], facing: '-z', glow: false });
      wheels(b, [-1.45, 1.45], W / 2 - 0.12, 0.34);
    });
  });
}

/**
 * A box trailer of an articulated lorry, 13.6 m long, standing on its landing legs if `coupled` is
 * false. Its back (the end that goes to a loading dock) is at local z = 0 and it runs toward +Z.
 */
export function trailer(b: Builder, color: number, stripe: number, coupled: boolean): void {
  return b.loose(() => {
    const L = 13.6;
    const W = 2.55;
    b.box(W, 2.75, L, color, { at: [0, 1.25, L / 2] });
    b.box(W + 0.02, 0.35, L - 0.4, stripe, { at: [0, 3.1, L / 2], jitter: false });
    b.box(W - 0.1, 0.2, L, P.castIron, { at: [0, 1.05, L / 2] });
    // rear doors and lamps
    b.panel(0.05, 2.6, tint(color, -0.12), { at: [0, 1.32, 0], facing: '-z' });
    b.sym((s) => b.panel(0.35, 0.16, P.neonRed, { at: [s * 1.0, 1.05, 0], facing: '-z' }));
    b.box(W - 0.2, 0.15, 0.15, P.castIron, { at: [0, 0.55, 0.25] }); // under-run bar
    // three axles at the back, landing legs at the front
    wheels(b, [1.5, 2.85, 4.2], W / 2 - 0.15, 0.5, 0.5);
    b.sym((s) => b.box(1.2, 0.5, 0.06, P.steel, { at: [s * (W / 2 - 0.62), 0.55, 2.85] }));
    if (!coupled) {
      b.sym((s) => {
        b.box(0.14, 1.05, 0.14, P.steel, { at: [s * 0.9, 0, 10.6] });
        b.box(0.3, 0.06, 0.3, P.steel, { at: [s * 0.9, 0, 10.6] });
      });
    }
  });
}

/**
 * The tractor unit of an articulated lorry: a cab-over cab and the chassis with its fifth wheel,
 * nose toward +Z, the coupling under local z = 0.
 */
export function tractorUnit(b: Builder, cab: number): void {
  return b.loose(() => {
    const W = 2.5;
    b.box(W - 0.3, 0.45, 5.6, P.castIron, { at: [0, 0.65, 0.9] });
    b.box(W, 2.0, 2.3, cab, { at: [0, 1.3, 2.75] });
    b.box(W - 0.1, 0.7, 1.9, tint(cab, 0.04), { at: [0, 3.3, 2.65] }); // high roof
    b.panel(W - 0.3, 0.95, P.glassDark, { at: [0, 2.15, 3.9], facing: '+z', glow: false });
    b.sym((s) => b.panel(0.9, 0.8, P.glassDark, { at: [s * W / 2, 2.25, 3.25], facing: s > 0 ? '+x' : '-x', glow: false }));
    b.box(W + 0.02, 0.5, 0.15, tint(cab, -0.2), { at: [0, 0.9, 3.9] });
    b.sym((s) => b.box(0.35, 0.18, 0.08, P.windowLit, { at: [s * 0.9, 1.2, 3.95] }));
    b.sym((s) => b.box(0.5, 0.55, 1.0, P.steel, { at: [s * (W / 2 - 0.2), 0.6, 1.2] })); // fuel tanks
    wheels(b, [-1.2, 2.75], W / 2 - 0.15, 0.5, 0.45);
  });
}

/** A mesh security fence from (x0, z0) to (x1, z1), `h` high: posts, rails and a top line. */
export function fence(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 3.5));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    b.box(0.1, h, 0.1, color, { at: [x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t] });
  }
  for (const y of [0.1, h * 0.36, h * 0.68, h - 0.05]) b.beam([x0, y, z0], [x1, y, z1], 0.05, 0.05, color);
}

/** White lines for a row of n parking bays along X, `pitch` apart and `len` deep, centred on `at`. */
export function bays(b: Builder, n: number, pitch: number, len: number, at: Vec3): void {
  for (let i = 0; i <= n; i++) {
    b.box(0.1, 0.02, len, P.white, { at: [at[0] - (n * pitch) / 2 + i * pitch, at[1], at[2]], jitter: false });
  }
}
