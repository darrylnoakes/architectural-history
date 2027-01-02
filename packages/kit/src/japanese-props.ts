import type { Builder } from './builder';
import { P, tint } from './palette';
import { mulberry32 } from './rng';
import { IDENT, Tris, tbox, tprism, type V, type V2 } from './tris';

type At = [number, number, number];

/**
 * A stone lantern standing at `at`. 'kasuga' (default): a tall shaft with the fire box on top, as at
 * shrines, about 2 m. 'yukimi' ("snow-viewing"): low, on splayed legs under a broad cap, by a garden
 * pond, about 0.9 m. `h` sets the height, `lit` puts a light in it (it shows at night).
 * 160 to 190 triangles.
 */
export function stoneLantern(b: Builder, style: 'kasuga' | 'yukimi', at: At, o?: { h?: number; color?: number; lit?: boolean; rotY?: number }) {
  return b.lasting(() => {
    const col = o?.color ?? P.ishigaki;
    const h = o?.h ?? (style === 'kasuga' ? 2.0 : 0.9);
    const pane = o?.lit ? P.windowLit : P.black;
    b.group({ at, rotY: o?.rotY }, () => {
      const s = { segs: 6, jitter: false as const, rotY: Math.PI / 6 };
      if (style === 'kasuga') {
        const u = h / 2;
        b.lathe([[0.36 * u, 0], [0.36 * u, 0.12 * u], [0.24 * u, 0.24 * u], [0.12 * u, 0.28 * u], [0.12 * u, 1.05 * u], [0.3 * u, 1.18 * u], [0.3 * u, 1.26 * u], [0, 1.26 * u]], col, s);
        b.cyl(0.2 * u, 0.34 * u, tint(col, 0.03), { ...s, at: [0, 1.26 * u, 0] });
        for (const f of ['+z', '-z'] as const) b.panel(0.17 * u, 0.2 * u, pane, { at: [0, 1.33 * u, (f === '+z' ? 1 : -1) * 0.175 * u], facing: f, depth: 0.012, jitter: false });
        b.lathe([[0.41 * u, 1.6 * u], [0.43 * u, 1.67 * u], [0.12 * u, 1.84 * u], [0.06 * u, 1.86 * u], [0.09 * u, 1.93 * u], [0, 2.0 * u]], col, s);
      } else {
        const u = h / 0.9;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI;
          b.beam([Math.sin(a) * 0.36 * u, 0, Math.cos(a) * 0.36 * u], [Math.sin(a) * 0.17 * u, 0.32 * u, Math.cos(a) * 0.17 * u], 0.11 * u, 0.1 * u, col, { jitter: false });
        }
        b.cyl(0.28 * u, 0.08 * u, col, { ...s, at: [0, 0.3 * u, 0] });
        b.cyl(0.17 * u, 0.24 * u, tint(col, 0.03), { ...s, at: [0, 0.38 * u, 0] });
        for (const f of ['+z', '-z'] as const) b.panel(0.15 * u, 0.15 * u, pane, { at: [0, 0.42 * u, (f === '+z' ? 1 : -1) * 0.148 * u], facing: f, depth: 0.012, jitter: false });
        b.lathe([[0.5 * u, 0.6 * u], [0.5 * u, 0.65 * u], [0.12 * u, 0.8 * u], [0.08 * u, 0.84 * u], [0, 0.9 * u]], col, s);
      }
      if (o?.lit) b.light([0, 0, 0], h * 1.3, 0xffb060);
    });
  });
}

/**
 * A trained garden pine of height h: a leaning, twice-bent trunk with flat pads of needles in layers.
 * `lean` is how far the top stands off to one side (as a fraction of h, default 0.3, towards +X before
 * `rotY`), `pads` how many layers (default 3 to 6 by size). The same `seed` gives the same tree.
 * Under 150 triangles up to four pads, about 210 with six.
 */
export function pine(b: Builder, h: number, at: At, o?: { rotY?: number; lean?: number; pads?: number; seed?: number; color?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 97 + 5);
    const lean = (o?.lean ?? 0.3) * h;
    const n = o?.pads ?? Math.max(3, Math.min(5, Math.round(1.5 + h * 0.55)));
    const trunk = new Tris(), green = new Tris();
    const line: V[] = [[0, 0, 0], [lean * 0.62, h * 0.32, h * 0.03], [lean * 0.4, h * 0.62, -h * 0.04], [lean, h * 0.93, 0]];
    const rad = [0.05, 0.036, 0.026, 0.012].map((k) => Math.max(0.03, k * h));
    const along = (t: number): V => {
      const k = Math.min(2, Math.floor(t * 3)), f = t * 3 - k;
      return [0, 1, 2].map((i) => line[k][i] + (line[k + 1][i] - line[k][i]) * f) as V;
    };
    const stick = (p: V, q: V, r0: number, r1: number, sides = 4) => {
      for (let j = 0; j < sides; j++) {
        const a0 = (j / sides) * Math.PI * 2, a1 = ((j + 1) / sides) * Math.PI * 2;
        const c = (v: V, r: number, a: number): V => [v[0] + Math.sin(a) * r, v[1], v[2] + Math.cos(a) * r];
        trunk.quad(c(p, r0, a0), c(p, r0, a1), c(q, r1, a1), c(q, r1, a0));
      }
    };
    for (let i = 0; i < 3; i++) stick(line[i], line[i + 1], rad[i], rad[i + 1]);
    const pad = (c: V, r: number, hh: number) => {
      const N = 7;
      const off = rnd() * 6;
      const ring = (k: number, y: number) => Array.from({ length: N }, (_, j) => {
        const a = off + (j / N) * Math.PI * 2;
        const rr = r * k * (0.86 + ((j * 37) % 10) * 0.03);
        return [c[0] + Math.sin(a) * rr, c[1] + y, c[2] + Math.cos(a) * rr * 0.86] as V;
      });
      const A = ring(1, 0), B = ring(0.72, hh * 0.72);
      for (let j = 0; j < N; j++) {
        const k = (j + 1) % N;
        green.quad(A[j], A[k], B[k], B[j]);
        green.tri(B[j], B[k], [c[0], c[1] + hh, c[2]]);
      }
      for (let j = 1; j + 1 < N; j++) green.tri(A[0], A[j + 1], A[j]);
    };
    for (let i = 0; i < n; i++) {
      const t = i === n - 1 ? 1 : 0.36 + (0.56 * i) / Math.max(1, n - 1);
      const p = along(t);
      const top = i === n - 1;
      const size = h * (top ? 0.24 : 0.33 - 0.06 * (i / n)) * (0.9 + rnd() * 0.2);
      const a = i * 2.5 + rnd() * 0.5 + 0.6;
      const reach = top ? 0 : h * (0.25 - 0.07 * (i / n));
      const c: V = [p[0] + Math.sin(a) * reach, p[1] + (top ? -h * 0.03 : h * 0.02), p[2] + Math.cos(a) * reach];
      if (!top) stick(p, [c[0], c[1] + 0.02, c[2]], h * 0.018, h * 0.01, 3);
      pad(c, size, size * 0.52);
    }
    b.group({ at, rotY: o?.rotY }, () => {
      b.add(trunk.geometry(), P.bark);
      b.add(green.geometry(), o?.color ?? P.leafDark);
    });
  });
}

/**
 * The street pole of a modern Japanese town, wires overhead: 'concrete' (from the 1950s on) or
 * 'timber' (earlier). Its cross-arms run along local X, so the wires run along Z. `h` default 9 m,
 * `transformer` hangs the grey can on it, `wires` gives the length of wire stubs each way (0 for
 * none; with poles in a row give half their spacing), `lamp` a street light. 110 to 480 triangles: wires and insulators are most of it.
 */
export function utilityPole(b: Builder, style: 'concrete' | 'timber', at: At, rotY: number, o?: { h?: number; transformer?: boolean; wires?: number; lamp?: boolean }) {
  const h = o?.h ?? 9;
  const col = style === 'concrete' ? P.concrete : P.oakDark;
  b.group({ at, rotY }, () => {
    b.cyl(style === 'concrete' ? 0.17 : 0.14, h, col, { rTop: 0.1, segs: 7 });
    if (style === 'concrete') {
      // the yellow-and-black guard round the foot
      b.cyl(0.185, 0.9, P.doorYellow, { at: [0, 0.6, 0], rTop: 0.18, segs: 7, jitter: false });
      for (const y of [0.72, 1.02, 1.3]) b.cyl(0.192, 0.1, P.black, { at: [0, y, 0], segs: 7, jitter: false });
    }
    const arms: [number, number][] = [[h - 0.45, 1.8], [h - 1.25, 1.5]];
    const W = new Tris(), I = new Tris(), A = new Tris();
    for (const [y, w] of arms) {
      tbox(A, IDENT, -w / 2, w / 2, y, y + 0.1, 0.08, 0.18, true, true);
      for (const x of [-w / 2 + 0.1, 0.32, w / 2 - 0.1]) {
        tbox(I, IDENT, x - 0.04, x + 0.04, y + 0.1, y + 0.26, 0.09, 0.17, true, false);
        if (o?.wires) wire(W, x, y + 0.24, 0.13, o.wires);
      }
    }
    if (o?.wires) for (const y of [h - 2.9, h - 3.15]) wire(W, 0.16, y, 0, o.wires);
    b.add(A.geometry(), style === 'concrete' ? P.steel : col);
    b.add(I.geometry(), P.white, { jitter: false });
    if (o?.wires) b.add(W.geometry(), P.black, { jitter: false });
    if (o?.transformer) {
      b.cyl(0.27, 0.85, P.cladGrey, { at: [0.48, h - 2.6, 0], segs: 8 });
      b.box(0.5, 0.08, 0.12, P.steel, { at: [0.25, h - 2.65, 0] });
    }
    if (o?.lamp) {
      b.box(0.06, 0.06, 1.1, P.steel, { at: [0, h - 3.9, 0.55] });
      b.box(0.16, 0.07, 0.5, P.windowLit, { at: [0, h - 3.97, 1.05], jitter: false });
      b.light([0, 0, 1.05], 7, 0xfff0d0);
    }
  });
}

/** Two sagging half-spans of wire from (x, y, z), each `len` long, as thin three-sided strips. */
function wire(T: Tris, x: number, y: number, z: number, len: number) {
  const drop = len * 0.035, n = 3, r = 0.018;
  for (const s of [1, -1]) {
    const p = (i: number): V => [x, y - drop * (1 - (1 - i / n) * (1 - i / n)), z + (s * len * i) / n];
    for (let i = 0; i < n; i++) {
      const a = p(i), c = p(i + 1);
      T.quad([a[0] - r, a[1], a[2]], [a[0] + r, a[1], a[2]], [c[0] + r, c[1], c[2]], [c[0] - r, c[1], c[2]]);
      T.quad([a[0], a[1] - r, a[2]], [a[0], a[1] + r, a[2]], [c[0], c[1] + r, c[2]], [c[0], c[1] - r, c[2]]);
    }
  }
}

/** A drinks machine, 1.8 m tall, facing local +Z, its window lit at night. From the 1960s on. About 170 triangles. */
export function vendingMachine(b: Builder, color: number, at: At, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.0, 1.72, 0.7, color, { at: [0, 0.08, 0], jitter: false });
      b.box(0.92, 0.1, 0.6, P.black, { jitter: false });
      b.panel(0.84, 0.86, P.windowLit, { at: [0, 0.82, 0.35], depth: 0.012 });
      // rows of cans and bottles in front of the light
      const cans = [P.vendingRed, P.totanBlue, P.cladGreen, P.doorYellow, P.white, P.brickOrange];
      for (let r = 0; r < 3; r++) {
        b.panel(0.84, 0.025, P.cladGrey, { at: [0, 0.84 + r * 0.28, 0.35], depth: 0.04 });
        for (let k = 0; k < 2; k++) b.panel(0.32, 0.17, cans[(r * 2 + k) % 6], { at: [-0.2 + k * 0.4, 0.88 + r * 0.28, 0.35], depth: 0.028 });
      }
      b.panel(0.5, 0.16, P.black, { at: [-0.12, 0.28, 0.35], depth: 0.012 });
      b.panel(0.12, 0.3, P.aluminium, { at: [0.33, 0.48, 0.35], depth: 0.02 });
      b.light([0, 0, 0.8], 2.4, 0x8c98a4);
    });
  });
}

/** The small flat-bed farm truck (kei truck), 3.4 m long, nose toward local +Z. `load` heaps something on the bed. From about 1960. About 240 triangles. */
export function keiTruck(b: Builder, color: number, at: At, rotY: number, o?: { load?: number }) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const W = 1.44;
      const cab: V2[] = [[1.68, 0.42], [1.7, 0.95], [1.42, 1.72], [0.5, 1.76], [0.42, 0.42]];
      const T = new Tris();
      tprism(T, (u, v, w) => [w, v, u], cab, -W / 2, W / 2);
      // the bed: a floor and low drop sides
      tbox(T, IDENT, -W / 2, W / 2, 0.55, 0.66, -1.7, 0.4, true, true);
      tbox(T, IDENT, -W / 2, W / 2, 0.66, 0.94, -1.7, -1.65, true, false);
      for (const s of [1, -1]) tbox(T, IDENT, s > 0 ? W / 2 - 0.05 : -W / 2, s > 0 ? W / 2 : -W / 2 + 0.05, 0.66, 0.94, -1.65, 0.38, true, false);
      b.add(T.geometry(), color, { jitter: false });
      const G = new Tris();
      // windscreen, side and back windows, a hair proud of the cab
      G.quad([-0.6, 1.0, 1.7], [0.6, 1.0, 1.7], [0.58, 1.62, 1.475], [-0.58, 1.62, 1.475]);
      for (const s of [1, -1]) G.quad([s * (W / 2 + 0.01), 1.02, 1.5], [s * (W / 2 + 0.01), 1.6, 1.32], [s * (W / 2 + 0.01), 1.6, 0.66], [s * (W / 2 + 0.01), 1.02, 0.62]);
      G.quad([-0.55, 1.15, 0.45], [0.55, 1.15, 0.45], [0.55, 1.6, 0.475], [-0.55, 1.6, 0.475]);
      b.add(G.geometry(), P.windowDark, { jitter: false, glow: false });
      b.box(W - 0.1, 0.2, 3.1, P.black, { at: [0, 0.36, -0.05], jitter: false });
      b.box(W + 0.02, 0.14, 0.08, P.cladGrey, { at: [0, 0.4, 1.68], jitter: false });
      b.sym((s) => b.box(0.2, 0.13, 0.03, 0xe8e2c0, { at: [s * 0.55, 0.68, 1.69], jitter: false }));
      if (o?.load !== undefined) b.box(W - 0.16, 0.42, 1.8, o.load, { at: [0, 0.66, -0.68] });
      for (const z of [-1.05, 1.1]) b.sym((s) => b.log(0.26, 0.17, 0x1d1d1f, { at: [s * (W / 2 - 0.08), 0, z], segs: 8 }));
    });
  });
}
