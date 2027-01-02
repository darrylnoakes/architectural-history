import { P, mix, tint } from './palette';
import { Bags, tbox, type Frame, type Tris, type V } from './tris';

/**
 * Road vehicles for traffic seen by the hundred: 90 to 150 triangles each, everything of one colour gathered into one
 * piece by the caller. Nose toward +z of the frame given and +x to the vehicle's left (as for every model in the kit),
 * wheels on y 0, the middle of the vehicle at its origin.
 */

export type VehicleKind = 'car' | 'van' | 'lorry' | 'artic' | 'coach' | 'bus';
/** The age of the traffic: it decides the shapes and the paint. */
export type TrafficAge = '1930s' | '1950s' | '1970s' | '1990s' | 'modern';

const TYRE = 0x1f1f21;
const GLASS = P.windowDark;
/** Head and tail lamps: the colours a caller lets shine at night. */
export const LAMP = 0xe9e6d8;
export const TAIL = 0xa32a22;
const CHROME = 0xc9ced1;
const DARK = 0x2b2d30;

/** A cross-section of a body: [z, bottom, top, half-width at the bottom, half-width at the top]. */
type Sec = [z: number, y0: number, y1: number, w0: number, w1: number];

/** A body drawn through sections from back to front: its sides, its top and its two ends. */
function hull(T: Tris, f: Frame, secs: Sec[], o: { side?: Tris; top?: Tris; ends?: Tris } = {}): void {
  const [side, top, ends] = [o.side ?? T, o.top ?? T, o.ends ?? T];
  for (let i = 0; i + 1 < secs.length; i++) {
    const [za, a0, a1, wa, va] = secs[i];
    const [zb, b0, b1, wb, vb] = secs[i + 1];
    for (const s of [1, -1]) {
      const q = [f(s * wa, a0, za), f(s * wb, b0, zb), f(s * vb, b1, zb), f(s * va, a1, za)];
      if (s > 0) side.quad(q[3], q[2], q[1], q[0]);
      else side.quad(q[0], q[1], q[2], q[3]);
    }
    top.quad(f(-va, a1, za), f(-vb, b1, zb), f(vb, b1, zb), f(va, a1, za));
  }
  for (const [[z, y0, y1, w0, w1], s] of [[secs[0], -1], [secs[secs.length - 1], 1]] as const) {
    ends.quad(f(-s * w0, y0, z), f(s * w0, y0, z), f(s * w1, y1, z), f(-s * w1, y1, z));
  }
}

/** A wheel: its outer face with a hub, and the tread. `x` is the outer face, `s` the side it looks to. */
function wheel(L: Bags, f: Frame, x: number, z: number, r: number, hub: number, s: number, w = 0.2): void {
  const T = L.of(TYRE);
  const n = 8;
  const p = (k: number, rr: number, xx: number): V => {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    return f(xx, r + Math.cos(a) * rr, z + s * Math.sin(a) * rr);
  };
  for (let k = 1; k + 1 < n; k++) T.tri(p(0, r, x), p(k + 1, r, x), p(k, r, x));
  // (the tread shows only below the body)
  for (let k = 2; k < 5; k++) T.quad(p(k, r, x), p(k + 1, r, x), p(k + 1, r, x - s * w), p(k, r, x - s * w));
  const h = r * 0.52;
  const H = L.of(hub);
  H.quad(p(0, h, x + s * 0.015), p(6, h, x + s * 0.015), p(4, h, x + s * 0.015), p(2, h, x + s * 0.015));
}

const quadAt = (T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, z: number, s: number) =>
  s > 0 ? T.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z)) : T.quad(f(x1, y0, z), f(x0, y0, z), f(x0, y1, z), f(x1, y1, z));

interface CarShape {
  w: number;
  body: Sec[];
  /** The cabin: from the foot of the back window to the foot of the windscreen, and its roof. */
  cabin: { z0: number; r0: number; r1: number; z1: number; y: number; h: number; in: number };
  wheels: [number, number];
  r: number;
  chrome?: boolean;
  /** A boxy bonnet between separate wings. */
  wings?: boolean;
}

const CARS: Record<string, CarShape> = {
  // an upright saloon of the thirties
  upright: { w: 0.8, body: [[-1.95, 0.5, 0.95, 0.66, 0.6], [-1.5, 0.42, 1.08, 0.74, 0.7], [0.55, 0.42, 1.08, 0.7, 0.64], [1.85, 0.45, 1.05, 0.5, 0.42]], cabin: { z0: -1.75, r0: -1.4, r1: 0.35, z1: 0.6, y: 1.06, h: 0.62, in: 0.06 }, wheels: [-1.25, 1.45], r: 0.36, chrome: true, wings: true },
  // a small round car of Europe about 1955
  beetle: { w: 0.76, body: [[-1.85, 0.42, 0.66, 0.6, 0.5], [-1.3, 0.3, 0.92, 0.75, 0.66], [0.75, 0.3, 0.9, 0.76, 0.68], [1.55, 0.34, 0.78, 0.7, 0.55], [1.88, 0.4, 0.62, 0.55, 0.45]], cabin: { z0: -1.35, r0: -0.72, r1: 0.25, z1: 0.72, y: 0.9, h: 0.5, in: 0.12 }, wheels: [-1.15, 1.2], r: 0.31, chrome: true },
  // an American sedan of 1957: long, low and finned
  finned: { w: 0.98, body: [[-2.7, 0.42, 1.08, 0.94, 0.9], [-1.7, 0.3, 0.98, 0.98, 0.92], [1.0, 0.3, 0.94, 0.98, 0.9], [2.55, 0.34, 0.86, 0.96, 0.88], [2.68, 0.42, 0.8, 0.9, 0.84]], cabin: { z0: -1.25, r0: -0.78, r1: 0.45, z1: 1.0, y: 0.95, h: 0.5, in: 0.1 }, wheels: [-1.5, 1.6], r: 0.36, chrome: true },
  // a square saloon of the seventies
  square: { w: 0.82, body: [[-2.1, 0.4, 0.88, 0.8, 0.76], [-1.95, 0.3, 0.9, 0.82, 0.78], [0.95, 0.3, 0.88, 0.82, 0.78], [2.0, 0.32, 0.8, 0.8, 0.76], [2.1, 0.4, 0.74, 0.76, 0.72]], cabin: { z0: -1.35, r0: -0.95, r1: 0.35, z1: 0.85, y: 0.89, h: 0.5, in: 0.11 }, wheels: [-1.25, 1.3], r: 0.31, chrome: true },
  // a hatchback
  hatch: { w: 0.86, body: [[-1.95, 0.34, 0.92, 0.82, 0.78], [-1.6, 0.26, 0.96, 0.86, 0.8], [0.95, 0.26, 0.92, 0.86, 0.78], [1.75, 0.3, 0.74, 0.82, 0.7], [2.02, 0.34, 0.58, 0.68, 0.6]], cabin: { z0: -1.85, r0: -1.45, r1: 0.1, z1: 1.0, y: 0.93, h: 0.53, in: 0.15 }, wheels: [-1.25, 1.32], r: 0.32 },
  // a saloon of today
  saloon: { w: 0.9, body: [[-2.25, 0.38, 0.94, 0.84, 0.78], [-1.8, 0.28, 1.0, 0.9, 0.82], [0.95, 0.28, 0.95, 0.9, 0.8], [2.0, 0.3, 0.74, 0.84, 0.7], [2.28, 0.36, 0.6, 0.66, 0.58]], cabin: { z0: -1.75, r0: -0.95, r1: 0.1, z1: 1.05, y: 0.97, h: 0.48, in: 0.17 }, wheels: [-1.38, 1.42], r: 0.34 },
  // a tall family car of today
  suv: { w: 0.94, body: [[-2.15, 0.45, 1.08, 0.88, 0.84], [-1.9, 0.34, 1.12, 0.94, 0.88], [0.85, 0.34, 1.08, 0.94, 0.86], [1.95, 0.38, 0.94, 0.9, 0.78], [2.2, 0.44, 0.76, 0.76, 0.68]], cabin: { z0: -2.0, r0: -1.65, r1: 0.1, z1: 0.9, y: 1.09, h: 0.58, in: 0.15 }, wheels: [-1.3, 1.35], r: 0.37 },
};

const MIX: Record<TrafficAge, { shapes: string[]; us: string[]; paint: number[] }> = {
  '1930s': { shapes: ['upright'], us: ['upright'], paint: [0x23262b, 0x2b2f35, 0x3b2a2a, 0x27363a, 0x4a3b30, 0x30402f] },
  '1950s': { shapes: ['beetle', 'beetle', 'square', 'upright'], us: ['finned', 'finned', 'finned', 'square'], paint: [0x7fa6a8, 0xa9413a, 0xd8d2bd, 0x35485e, 0x8aa27c, 0x2c2e33, 0xc4a77a, 0x6d7f93, 0xcf9b8f] },
  '1970s': { shapes: ['square', 'square', 'hatch', 'beetle'], us: ['finned', 'square', 'square'], paint: [0xc8742f, 0xb33a30, 0xd9d3c0, 0x4b6a8a, 0x6c7d3e, 0xe0b845, 0x8a8f92, 0x5a3b2c, 0xeeece4] },
  '1990s': { shapes: ['hatch', 'hatch', 'square', 'saloon'], us: ['saloon', 'square', 'suv'], paint: [0x9c2b2b, 0xb9bdc0, 0x2d4a6e, 0xe8e6df, 0x2d3f35, 0x54565a, 0x7d8a95] },
  modern: { shapes: ['hatch', 'saloon', 'suv', 'suv'], us: ['suv', 'suv', 'saloon'], paint: [0xe9e9e6, 0xe9e9e6, 0xa9adb0, 0x5b5f64, 0x26282b, 0x26282b, 0x2f4f78, 0x96332f] },
};

/** A car of some 110 triangles. */
function car(L: Bags, f: Frame, c: CarShape, color: number): void {
  const B = L.of(color);
  const G = L.of(GLASS);
  hull(B, f, c.body);
  // the cabin: glass all round under a roof of the body's colour
  const k = c.cabin;
  const w = c.w - 0.05;
  const t = w - k.in;
  const [y0, y1] = [k.y - 0.02, k.y + k.h];
  const foot: V[] = [f(-w, y0, k.z0), f(w, y0, k.z0), f(w, y0, k.z1), f(-w, y0, k.z1)];
  const head: V[] = [f(-t, y1, k.r0), f(t, y1, k.r0), f(t, y1, k.r1), f(-t, y1, k.r1)];
  for (let i = 0; i < 4; i++) G.quad(foot[(i + 1) % 4], foot[i], head[i], head[(i + 1) % 4]);
  B.quad(head[3], head[2], head[1], head[0]);
  // a pillar on each side, and the line of the roof's edge
  const m = (k.z0 * 0.45 + k.z1 * 0.55 + (k.r0 + k.r1) / 2) / 2;
  for (const s of [1, -1]) {
    const e = 0.012;
    const q = [f(s * (w + e), y0, m - 0.05), f(s * (w + e), y0, m + 0.05), f(s * (t + e), y1, m + 0.05), f(s * (t + e), y1, m - 0.05)];
    if (s > 0) B.quad(q[3], q[2], q[1], q[0]);
    else B.quad(q[0], q[1], q[2], q[3]);
  }
  if (c.wings) {
    for (const s of [1, -1]) tbox(L.of(tint(color, -0.05)), (x, y, z) => f(s * x, y, z), 0.5, 0.82, 0.42, 0.62, -1.7, 1.9, true, false);
  }
  for (const z of c.wheels) for (const s of [1, -1]) wheel(L, f, s * (c.w + 0.015), z, c.r, c.chrome ? CHROME : 0x8b9094, s);
  const [za, , ya, wa] = c.body[0];
  const last = c.body[c.body.length - 1];
  const [zb, yb0, yb1, wb] = last;
  const u = 0.02;
  for (const s of [1, -1]) {
    const [x0, x1] = s > 0 ? [wb * 0.5, wb * 0.96] : [-wb * 0.96, -wb * 0.5];
    quadAt(L.of(LAMP), f, x0, x1, lerpY(yb0, yb1, 0.5), lerpY(yb0, yb1, 0.96), zb + u, 1);
    const [b0, b1] = s > 0 ? [wa * 0.6, wa * 0.94] : [-wa * 0.94, -wa * 0.6];
    quadAt(L.of(TAIL), f, b0, b1, ya - 0.3, ya - 0.12, za - u, -1);
  }
  if (c.chrome) {
    for (const [z, hw] of [[zb + 0.06, wb], [za - 0.06, wa]] as const) tbox(L.of(CHROME), f, -hw - 0.04, hw + 0.04, 0.38, 0.5, z - 0.05, z + 0.05, true, false);
  }
}
const lerpY = (a: number, b: number, t: number) => a + (b - a) * t;

/** A lorry: a cab, a chassis and a box, a tilt or an open bed. */
function lorry(L: Bags, f: Frame, age: TrafficAge, cab: number, load: number, long: number, r: () => number): void {
  const old = age === '1930s' || age === '1950s';
  const C = L.of(cab);
  const zf = long / 2;
  const cabL = old ? 2.5 : 1.9;
  const zb = zf - cabL;
  tbox(L.of(DARK), f, -0.5, 0.5, 0.6, 0.95, -zf + 0.1, zb + 0.2, true, false);
  if (old) {
    hull(C, f, [[zb, 0.75, 1.5, 1.0, 1.0], [zb + 1.15, 0.75, 1.5, 1.0, 1.0], [zb + 1.16, 0.75, 1.42, 0.7, 0.55], [zf, 0.72, 1.3, 0.6, 0.45]]);
    hull(L.of(GLASS), f, [[zb + 0.02, 1.5, 2.1, 0.98, 0.9], [zb + 1.1, 1.5, 2.1, 0.98, 0.9]]);
    tbox(C, f, -0.95, 0.95, 2.1, 2.2, zb - 0.02, zb + 1.15, true, false);
    for (const s of [1, -1]) tbox(L.of(tint(cab, -0.06)), (x, y, z) => f(s * x, y, z), 0.6, 1.05, 0.7, 0.95, zb + 1.1, zf + 0.05, true, false);
  } else {
    hull(C, f, [[zb, 0.55, 2.6, 1.15, 1.1], [zf - 0.12, 0.5, 2.6, 1.15, 1.08], [zf, 0.5, 1.5, 1.12, 1.1]], {});
    // the windscreen and the side windows
    L.of(GLASS).quad(f(-1.02, 1.5, zf + 0.02), f(1.02, 1.5, zf + 0.02), f(0.98, 2.4, zf - 0.09), f(-0.98, 2.4, zf - 0.09));
    for (const s of [1, -1]) {
      const q = [f(s * 1.165, 1.5, zb + 0.5), f(s * 1.165, 1.5, zf - 0.3), f(s * 1.13, 2.3, zf - 0.3), f(s * 1.13, 2.3, zb + 0.5)];
      if (s > 0) L.of(GLASS).quad(q[3], q[2], q[1], q[0]);
      else L.of(GLASS).quad(q[0], q[1], q[2], q[3]);
    }
  }
  const top = old ? (r() < 0.5 ? 2.3 : 2.7) : 3.1;
  tbox(L.of(load), f, -1.15, 1.15, 0.98, top, -zf, zb - 0.12, true, false);
  tbox(L.of(mix(load, DARK, 0.45)), f, -1.17, 1.17, 0.92, 1.08, -zf - 0.01, zb - 0.11, true, false);
  const axles = long > 8 ? [-zf + 1.2, -zf + 2.2, zf - 0.9] : [-zf + 1.3, zf - 0.9];
  for (const z of axles) for (const s of [1, -1]) wheel(L, f, s * 1.12, z, 0.45, 0x777b7f, s, 0.35);
  for (const s of [1, -1]) quadAt(L.of(TAIL), f, s > 0 ? 0.8 : -1.05, s > 0 ? 1.05 : -0.8, 0.7, 0.85, -zf - 0.02, -1);
}

/** A tractor with its long trailer. */
function artic(L: Bags, f: Frame, cab: number, load: number): void {
  const zf = 8;
  hull(L.of(cab), f, [[zf - 2.1, 0.6, 3.3, 1.2, 1.15], [zf - 0.25, 0.5, 2.9, 1.2, 1.12], [zf, 0.45, 1.6, 1.18, 1.15]]);
  L.of(GLASS).quad(f(-1.08, 1.62, zf + 0.015), f(1.08, 1.62, zf + 0.015), f(1.04, 2.55, zf - 0.16), f(-1.04, 2.55, zf - 0.16));
  for (const s of [1, -1]) {
    const q = [f(s * 1.215, 1.6, zf - 1.3), f(s * 1.215, 1.6, zf - 0.4), f(s * 1.17, 2.45, zf - 0.4), f(s * 1.17, 2.45, zf - 1.3)];
    if (s > 0) L.of(GLASS).quad(q[3], q[2], q[1], q[0]);
    else L.of(GLASS).quad(q[0], q[1], q[2], q[3]);
  }
  tbox(L.of(DARK), f, -0.5, 0.5, 0.65, 1.1, -zf + 0.1, zf - 2, true, false);
  tbox(L.of(load), f, -1.27, 1.27, 1.15, 3.95, -zf, zf - 2.6, true, false);
  for (const s of [1, -1]) tbox(L.of(DARK), (x, y, z) => f(s * x, y, z), 1.1, 1.24, 0.5, 0.95, -2.6, 3.6, true, false);
  for (const z of [-zf + 1.6, -zf + 2.9, -zf + 4.2, zf - 3.3, zf - 1.0]) for (const s of [1, -1]) wheel(L, f, s * 1.22, z, 0.5, 0x777b7f, s, 0.35);
  for (const s of [1, -1]) quadAt(L.of(TAIL), f, s > 0 ? 0.85 : -1.15, s > 0 ? 1.15 : -0.85, 0.85, 1.0, -zf - 0.02, -1);
}

/** A coach or a town bus. */
function coach(L: Bags, f: Frame, age: TrafficAge, body: number, band: number): void {
  const old = age === '1930s' || age === '1950s';
  const [zf, h] = old ? [4.4, 2.75] : [6, 3.35];
  const B = L.of(body);
  hull(B, f, [[-zf, 0.5, 1.5, 1.14, 1.2], [-zf + 0.25, 0.4, 1.5, 1.22, 1.22], [zf - 0.3, 0.4, 1.5, 1.22, 1.22], [zf, 0.45, 1.5, 1.1, 1.16]]);
  hull(L.of(GLASS), f, [[-zf + 0.1, 1.5, h - 0.4, 1.19, 1.12], [zf - 0.05, 1.5, h - 0.4, 1.16, 1.06]]);
  hull(B, f, [[-zf + 0.02, h - 0.4, h, 1.14, 0.95], [zf - 0.1, h - 0.4, h, 1.1, 0.92]]);
  for (const s of [1, -1]) {
    tbox(L.of(band), (x, y, z) => f(s * x, y, z), 1.2, 1.235, 1.05, 1.25, -zf + 0.3, zf - 0.35, false, false);
    for (const z of old ? [-2.2, 0, 2.2] : [-3.6, -1.2, 1.2, 3.6]) tbox(B, (x, y, zz) => f(s * x, y, zz), 1.1, 1.2, 1.5, h - 0.38, z - 0.06, z + 0.06, false, false);
    for (const z of [-zf + 1.9, zf - 1.7]) wheel(L, f, s * 1.235, z, 0.48, 0x85898c, s, 0.3);
    quadAt(L.of(LAMP), f, s > 0 ? 0.7 : -1.0, s > 0 ? 1.0 : -0.7, 0.6, 0.8, zf + 0.02, 1);
    quadAt(L.of(TAIL), f, s > 0 ? 0.8 : -1.05, s > 0 ? 1.05 : -0.8, 0.7, 0.95, -zf - 0.02, -1);
  }
}

/** A small delivery van. */
function van(L: Bags, f: Frame, color: number): void {
  hull(L.of(color), f, [[-2.4, 0.4, 2.05, 0.95, 0.9], [1.0, 0.35, 2.05, 0.95, 0.9], [1.75, 0.35, 1.2, 0.95, 0.88], [2.4, 0.4, 0.95, 0.88, 0.8]]);
  L.of(GLASS).quad(f(-0.84, 1.28, 1.71), f(0.84, 1.28, 1.71), f(0.84, 1.98, 1.1), f(-0.84, 1.98, 1.1));
  for (const s of [1, -1]) {
    const q = [f(s * 0.955, 1.2, 0.3), f(s * 0.955, 1.2, 1.55), f(s * 0.93, 1.75, 1.05), f(s * 0.93, 1.75, 0.3)];
    if (s > 0) L.of(GLASS).quad(q[3], q[2], q[1], q[0]);
    else L.of(GLASS).quad(q[0], q[1], q[2], q[3]);
    for (const z of [-1.5, 1.55]) wheel(L, f, s * 0.97, z, 0.35, 0x85898c, s);
    quadAt(L.of(LAMP), f, s > 0 ? 0.5 : -0.82, s > 0 ? 0.82 : -0.5, 0.68, 0.88, 2.42, 1);
    quadAt(L.of(TAIL), f, s > 0 ? 0.72 : -0.9, s > 0 ? 0.9 : -0.72, 0.9, 1.2, -2.42, -1);
  }
}

/** How long a vehicle of each kind is, in metres. */
export const VEHICLE_LENGTH: Record<VehicleKind, number> = { car: 5.3, van: 4.9, lorry: 9, artic: 16, coach: 12, bus: 12 };

/**
 * Draw a vehicle into `L`. `f` places (left, up, forward); `r` gives the chances that choose its make and paint.
 * `american` picks the big cars of the United States where the age has them.
 */
export function vehicle(L: Bags, f: Frame, kind: VehicleKind, age: TrafficAge, r: () => number, o: { american?: boolean; color?: number; load?: number } = {}): void {
  const m = MIX[age];
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  const paint = o.color ?? pick(m.paint);
  const loads = age === 'modern' || age === '1990s' ? [0xe8e7e2, 0xe8e7e2, 0xb9c0c4, 0x3f6f9c, 0xc8742f] : [0x6f6a52, 0x7c6547, 0x5d6b5c, 0x9a8f78];
  const load = o.load ?? pick(loads);
  if (kind === 'artic' && age !== '1930s' && age !== '1950s') return artic(L, f, paint, load);
  if (kind === 'lorry' || kind === 'artic') return lorry(L, f, age, paint, load, 7 + Math.round(r() * 2), r);
  if (kind === 'coach') return coach(L, f, age, pick([0xe8e4d8, 0xd9d3c0, 0x4f7a86, 0xa9413a]), pick([0xa9413a, 0x35586e, 0x6c7d3e]));
  if (kind === 'bus') return coach(L, f, age, pick([0xa9413a, 0xd9b23f, 0x4b7a5a]), 0xe8e4d8);
  if (kind === 'van') return van(L, f, pick([0xeeece6, 0xeeece6, paint]));
  car(L, f, CARS[pick(o.american ? m.us : m.shapes)], paint);
}
