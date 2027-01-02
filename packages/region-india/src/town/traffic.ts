import { P, mix, mulberry32, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { bypasses, expressway, overbridge } from './highway';
import { Layers, frame } from './small';

/*
 * What moves on the roads, cheap enough for a whole town of it (thirty to ninety triangles each, one piece for each
 * colour), and the traffic of the by-pass, the bridge over the railway and the expressway. Everything keeps left.
 *
 * Each thing stands with its nose toward its own +Z.
 */
export type Mover = 'ambassador' | 'hatch' | 'suv' | 'lorry' | 'tipper' | 'bus' | 'auto' | 'motorbike' | 'cyclist' | 'rickshaw' | 'trolley' | 'bullocks' | 'tonga' | 'camel' | 'camelcart' | 'walker' | 'herd' | 'model-t';
const TYRE = 0x1f1f22;
const BULL = 0xd8d0be;
const CAMEL = 0xb08c5e;
const PAINT = [P.white, P.steel, P.white, P.sindoor, P.black, P.white, P.distemperBlue, P.cladGrey];
const CLOTH = [P.white, P.saffron, P.sindoor, P.white, P.distemperBlue, P.hoardingYellow];

export function mover(L: Layers, kind: Mover, [x, y, z]: Vec3, rotY: number, k: number): void {
  const f = frame(x, y, z, rotY);
  const pick = (l: readonly number[], n = 0) => l[(k + n) % l.length];
  const box = (c: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => L.box(c, f, x0, x1, y0, y1, z0, z1);
  /** A tyre, six-sided: the outer face of one at a side, both of one in the middle. */
  const wheel = (wx: number, wz: number, r: number, c = TYRE) => {
    const T = L.of(c);
    for (const s of Math.abs(wx) < 0.1 ? [-1, 1] : [Math.sign(wx)]) {
      const p = (i: number): Vec3 => f(wx + s * 0.07, r + Math.sin((i * Math.PI) / 3) * r, wz - s * Math.cos((i * Math.PI) / 3) * r);
      for (const i of [1, 2, 3, 4]) T.tri(p(0), p(i), p(i + 1));
    }
  };
  /** The glass and roof of a car: narrower above, sloped in front and behind. */
  const cabin = (c: number, w: number, y0: number, y1: number, z0: number, z1: number, lean: number) => {
    const lo: Vec3[] = [f(-w, y0, z1), f(w, y0, z1), f(w, y0, z0), f(-w, y0, z0)];
    const v = w * 0.84;
    const hi: Vec3[] = [f(-v, y1, z1 - lean), f(v, y1, z1 - lean), f(v, y1, z0 + lean * 0.5), f(-v, y1, z0 + lean * 0.5)];
    const G = L.of(P.windowDark);
    for (let i = 0; i < 4; i++) G.quad(lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]);
    L.of(c).quad(hi[0], hi[1], hi[2], hi[3]);
  };
  /** A body of three sides, narrower at the top: eight triangles for a person's trunk or head. */
  const prism = (c: number, px: number, pz: number, y0: number, y1: number, r0: number, r1: number) => {
    const T = L.of(c);
    const p = (i: number, r: number, v: number): Vec3 => f(px + Math.sin((i * Math.PI * 2) / 3) * r, v, pz + Math.cos((i * Math.PI * 2) / 3) * r);
    for (const i of [0, 1, 2]) {
      T.quad(p(i, r0, y0), p(i + 1, r0, y0), p(i + 1, r1, y1), p(i, r1, y1));
    }
    T.tri(p(0, r1, y1), p(1, r1, y1), p(2, r1, y1));
  };
  const rider = (rx: number, ry: number, rz: number, c: number, tall = 0.62) => {
    prism(c, rx, rz, ry, ry + tall, 0.24, 0.17);
    prism(P.oakDark, rx, rz, ry + tall, ry + tall + 0.25, 0.14, 0.12);
  };
  const beast = (c: number, bx: number, bz: number, high: number, long: number) => {
    const T = L.of(c);
    /** A body between two ends: each its place, half width at the belly and at the back, bottom and top. */
    const hull = ([za, wa, va, ya, ta]: number[], [zb, wb, vb, yb, tb]: number[], back: boolean) => {
      const p = (s: number, front: boolean, up: boolean): Vec3 => f(bx + s * (front ? (up ? vb : wb) : up ? va : wa), front ? (up ? tb : yb) : up ? ta : ya, bz + (front ? zb : za));
      T.quad(p(1, true, false), p(1, false, false), p(1, false, true), p(1, true, true));
      T.quad(p(-1, false, false), p(-1, true, false), p(-1, true, true), p(-1, false, true));
      T.quad(p(-1, true, true), p(1, true, true), p(1, false, true), p(-1, false, true));
      T.quad(p(-1, true, false), p(1, true, false), p(1, true, true), p(-1, true, true));
      if (back) T.quad(p(1, false, false), p(-1, false, false), p(-1, false, true), p(1, false, true));
    };
    const [e, h] = [long / 2, high];
    hull([-e, 0.25, 0.13, h * 0.52, h * 0.97], [e, 0.27, 0.15, h * 0.46, h], true);
    // the hump, the head held low, and the horns
    hull([e - 0.55, 0.12, 0.03, h * 0.96, h * 0.99], [e - 0.12, 0.13, 0.05, h * 0.96, h * 1.2], false);
    hull([e - 0.05, 0.13, 0.12, h * 0.62, h * 1.06], [e + 0.58, 0.07, 0.09, h * 0.66, h * 0.86], false);
    for (const s of [-1, 1]) {
      const H = L.of(P.oakDark);
      const [a, d, t] = [f(bx + s * 0.05, h * 1.0, bz + e + 0.1), f(bx + s * 0.12, h * 1.0, bz + e + 0.16), f(bx + s * 0.24, h * 1.36, bz + e + 0.2)];
      H.tri(a, d, t);
      H.tri(d, a, t);
    }
    for (const e of [-1, 1]) for (const s of [-0.14, 0.14]) prism(tint(c, -0.06), bx + s, bz + e * (long / 2 - 0.16), 0, high * 0.52, 0.09, 0.09);
  };
  switch (kind) {
    case 'model-t':
      box(P.black, -0.62, 0.62, 0.5, 1.0, -1.5, 0.5);
      box(P.black, -0.36, 0.36, 0.5, 1.1, 0.5, 1.5);
      box(P.oakDark, -0.66, 0.66, 1.75, 1.85, -1.5, 0.4);
      for (const e of [-0.6, 0.6]) for (const t of [-1.1, 1.2]) wheel(e, t, 0.4);
      rider(0.25, 0.95, -0.2, P.white);
      return;
    case 'ambassador': {
      const c = pick([P.white, P.cream, P.black, P.white, P.distemperBlue]);
      box(c, -0.82, 0.82, 0.28, 0.86, -2.1, 2.1);
      box(c, -0.6, 0.6, 0.86, 1.0, 0.7, 2.0);
      cabin(c, 0.74, 0.86, 1.56, -1.5, 0.9, 0.5);
      for (const e of [-0.78, 0.78]) for (const t of [-1.3, 1.35]) wheel(e, t, 0.33);
      box(P.steel, -0.5, 0.5, 0.5, 0.7, 2.1, 2.14);
      return;
    }
    case 'hatch':
    case 'suv': {
      const c = pick(PAINT);
      const [l, h, w] = kind === 'suv' ? [2.15, 1.75, 0.9] : [1.75 + (k % 3) * 0.15, 1.5, 0.8];
      box(c, -w, w, 0.28, h * 0.58, -l, l);
      cabin(c, w * 0.92, h * 0.58, h, kind === 'suv' ? -l + 0.1 : -l + 0.25, l * 0.48, 0.62);
      for (const e of [-w + 0.04, w - 0.04]) for (const t of [-l * 0.64, l * 0.64]) wheel(e, t, 0.32);
      for (const e of [-1, 1]) {
        L.of(P.windowLit).quad(f(e * w * 0.72 - 0.15, 0.62, l + 0.01), f(e * w * 0.72 + 0.15, 0.62, l + 0.01), f(e * w * 0.72 + 0.15, 0.76, l + 0.01), f(e * w * 0.72 - 0.15, 0.76, l + 0.01));
        L.of(P.hoardingRed).quad(f(e * w * 0.76 + 0.12, 0.66, -l - 0.01), f(e * w * 0.76 - 0.12, 0.66, -l - 0.01), f(e * w * 0.76 - 0.12, 0.82, -l - 0.01), f(e * w * 0.76 + 0.12, 0.82, -l - 0.01));
      }
      return;
    }
    case 'lorry':
    case 'tipper': {
      // the painted lorry: a high board over the cab, bright sides, a load under a tarpaulin
      const c = pick([P.saffron, P.distemperBlue, P.hoardingYellow, P.sindoor]);
      box(c, -1.15, 1.15, 0.75, 2.5, 2.2, 3.7);
      box(pick([P.hoardingYellow, P.sindoor, P.saffron]), -1.15, 1.15, 2.5, 3.15, 2.5, 3.3);
      L.of(P.windowDark).quad(f(-1, 1.6, 3.71), f(1, 1.6, 3.71), f(1, 2.35, 3.71), f(-1, 2.35, 3.71));
      box(kind === 'tipper' ? c : mix(P.oak, c, 0.35), -1.2, 1.2, 0.95, 2.2, -3.6, 2.05);
      box(kind === 'tipper' ? P.riverSand : pick([P.tarpBlue, P.thatch, mix(P.earth, P.tarpBlue, 0.3)]), -1.05, 1.05, 2.2, kind === 'tipper' ? 2.45 : 2.95, -3.4, 1.9);
      box(P.black, -0.5, 0.5, 0.5, 0.95, -3.4, 3.5);
      for (const e of [-1.02, 1.02]) for (const t of [-2.6, 2.9]) wheel(e, t, 0.5);
      return;
    }
    case 'bus': {
      const c = pick([P.cream, P.white, P.saffron, P.distemperGreen]);
      box(c, -1.22, 1.22, 0.55, 1.7, -4.9, 4.9);
      box(P.windowDark, -1.18, 1.18, 1.7, 2.5, -4.85, 4.86);
      box(c, -1.22, 1.22, 2.5, 2.95, -4.9, 4.9);
      for (const t of [-3.2, -1.2, 0.8, 2.8]) for (const e of [-1, 1]) box(c, e > 0 ? 1.17 : -1.2, e > 0 ? 1.2 : -1.17, 1.7, 2.5, t - 0.08, t + 0.08);
      box(pick([P.sindoor, P.distemperBlue]), -1.24, 1.24, 1.15, 1.35, -4.92, 4.92);
      for (const e of [-1.08, 1.08]) for (const t of [-2.9, 3.1]) wheel(e, t, 0.5);
      return;
    }
    case 'auto':
      box(P.leaf, -0.62, 0.62, 0.3, 0.95, -1.25, 0.5);
      box(P.leaf, -0.3, 0.3, 0.35, 1.0, 0.5, 1.15);
      box(P.black, -0.58, 0.58, 0.95, 1.45, -1.22, -0.7);
      box(P.hoardingYellow, -0.66, 0.66, 1.72, 1.84, -1.3, 0.75);
      for (const e of [-0.6, 0.6]) box(P.black, e - 0.03, e + 0.03, 0.95, 1.72, 0.5, 0.58);
      for (const e of [-0.58, 0.58]) wheel(e, -0.85, 0.24);
      wheel(0, 1, 0.24);
      rider(0, 0.85, 0.15, mix(P.earth, P.hoardingYellow, 0.3), 0.55);
      return;
    case 'motorbike':
      wheel(0, -0.6, 0.29);
      wheel(0, 0.65, 0.29);
      box(pick([P.black, P.sindoor, P.black, P.steel]), -0.13, 0.13, 0.42, 0.85, -0.7, 0.42);
      box(P.black, -0.33, 0.33, 0.98, 1.04, 0.38, 0.45);
      rider(0, 0.82, -0.05, pick(CLOTH));
      if (k % 2) rider(0, 0.84, -0.42, pick(CLOTH, 2), 0.6);
      return;
    case 'cyclist':
      wheel(0, -0.52, 0.33);
      wheel(0, 0.52, 0.33);
      box(P.black, -0.03, 0.03, 0.5, 0.86, -0.3, 0.45);
      rider(0, 0.88, -0.2, pick(CLOTH));
      return;
    case 'rickshaw':
      for (const e of [-0.5, 0.5]) wheel(e, -0.6, 0.36);
      wheel(0, 1.05, 0.36);
      box(pick([P.sindoor, P.distemperBlue, P.leaf]), -0.46, 0.46, 0.6, 0.78, -0.95, -0.2);
      box(pick([P.hoardingYellow, P.sindoor, P.leaf], 1), -0.48, 0.48, 0.78, 1.75, -1.02, -0.9);
      box(pick([P.hoardingYellow, P.sindoor, P.leaf], 1), -0.48, 0.48, 1.7, 1.78, -1.0, -0.25);
      box(P.black, -0.03, 0.03, 0.5, 0.88, -0.2, 1);
      rider(0, 0.9, 0.35, P.white);
      if (k % 2) rider(0.12, 0.78, -0.55, pick(CLOTH), 0.55);
      return;
    case 'trolley':
      box(pick([P.sindoor, P.distemperBlue]), -0.3, 0.3, 0.75, 1.35, 1.3, 2.9);
      for (const e of [-0.62, 0.62]) {
        wheel(e, 1.0, 0.68);
        wheel(e * 0.9, 2.6, 0.36);
      }
      rider(0, 1.2, 0.95, P.white);
      box(mix(P.doorBlue, P.steel, 0.4), -1, 1, 0.75, 1.35, -3.2, 0);
      box(pick([P.rajBrick, mix(P.wheatGreen, P.grassDry, 0.4), P.thatch]), -0.9, 0.9, 1.35, 1.85, -3.1, -0.1);
      for (const e of [-0.9, 0.9]) wheel(e, -1.9, 0.48);
      return;
    case 'bullocks':
    case 'camelcart': {
      const camel = kind === 'camelcart';
      if (camel) {
        mover(L, 'camel', [...f(0, 0, 2.3)] as Vec3, rotY, k * 2 + 1);
      } else for (const e of [-0.5, 0.5]) beast(e > 0 ? BULL : tint(BULL, -0.05), e, 2.2, 1.3, 1.5);
      box(P.oak, -0.06, 0.06, 0.95, 1.05, 0.4, 2.5);
      box(P.oak, -0.72, 0.72, 0.8, 0.98, -1.9, 0.5);
      box(pick([P.thatch, mix(P.thatch, P.earth, 0.4), mix(P.wheatRipe, P.grassDry, 0.4)]), -0.66, 0.66, 0.98, 1.3 + (k % 3) * 0.28, -1.8, 0);
      for (const e of [-0.85, 0.85]) wheel(e, -0.7, camel ? 0.5 : 0.72, P.oakDark);
      rider(0, 1, 0.25, P.white, 0.6);
      return;
    }
    case 'tonga':
      beast(mix(P.bark, P.sindoor, 0.15), 0, 1.7, 1.45, 1.5);
      for (const e of [-0.45, 0.45]) box(P.oak, e - 0.04, e + 0.04, 0.9, 0.98, -0.3, 2);
      box(pick([P.doorGreen, P.sindoor]), -0.6, 0.6, 0.72, 1.15, -1.3, 0.2);
      box(P.black, -0.66, 0.66, 2.05, 2.13, -1.4, 0.2);
      for (const e of [-0.6, 0.6]) box(P.black, e - 0.03, e + 0.03, 1.15, 2.05, -1.3, -1.22);
      for (const e of [-0.72, 0.72]) wheel(e, -0.55, 0.66, P.oakDark);
      rider(0.2, 1.1, 0.05, P.white, 0.58);
      rider(-0.2, 1.05, -0.9, pick(CLOTH), 0.55);
      return;
    case 'camel': {
      box(CAMEL, -0.3, 0.3, 1.15, 1.85, -0.8, 0.7);
      const T = L.of(k % 2 ? pick([P.sindoor, P.saffron, P.cream]) : CAMEL);
      const [q, h] = [[f(-0.3, 1.85, 0.4), f(0.3, 1.85, 0.4), f(0.3, 1.85, -0.5), f(-0.3, 1.85, -0.5)], f(0, 2.3, -0.05)];
      for (let i = 0; i < 4; i++) T.tri(q[i], q[(i + 1) % 4], h);
      box(CAMEL, -0.1, 0.1, 1.4, 2.35, 0.7, 1.05);
      box(CAMEL, -0.11, 0.11, 2.15, 2.42, 1.0, 1.55);
      for (const e of [-0.66, 0.56]) for (const s of [-0.2, 0.2]) prism(tint(CAMEL, -0.05), s, e, 0, 1.2, 0.08, 0.1);
      if (k % 2) for (const e of [-0.5, 0.5]) box(pick([P.cream, P.thatch, P.saffron], 1), e - 0.24, e + 0.24, 1.15, 1.75, -0.6, 0.45);
      return;
    }
    case 'walker':
      prism(pick(CLOTH), 0, 0, 0, 0.9, 0.25, 0.19);
      rider(0, 0.85, 0, pick(CLOTH, k % 3), 0.55);
      if (k % 4 === 1) box(pick([P.terracotta, P.thatch]), -0.26, 0.26, 1.66, 1.95, -0.26, 0.26);
      return;
    case 'herd':
      for (let i = 0; i < 4; i++) beast(i % 3 ? BULL : 0x4a423c, (i % 2) * 1.1 - 0.5, i * 1.3 - 2, 1.25, 1.4);
      rider(0.2, 0.75, -3.6, P.white, 0.7);
      return;
  }
}

type Mix = [Mover, number][];
const AGE: Record<string, Mix> = {
  first: [['lorry', 0.34], ['bus', 0.12], ['bullocks', 0.2], ['cyclist', 0.16], ['ambassador', 0.18]],
  seventies: [['lorry', 0.4], ['bus', 0.14], ['ambassador', 0.24], ['cyclist', 0.07], ['motorbike', 0.07], ['bullocks', 0.08]],
  nineties: [['lorry', 0.28], ['tipper', 0.07], ['bus', 0.1], ['hatch', 0.34], ['motorbike', 0.11], ['suv', 0.1]],
  now: [['lorry', 0.2], ['tipper', 0.07], ['bus', 0.07], ['hatch', 0.34], ['suv', 0.2], ['motorbike', 0.12]],
  fast: [['hatch', 0.5], ['suv', 0.34], ['bus', 0.09], ['lorry', 0.07]],
  side: [['motorbike', 0.3], ['auto', 0.24], ['trolley', 0.14], ['cyclist', 0.12], ['hatch', 0.2]],
};
export function choose(m: Mix, k: number): Mover {
  let t = k;
  for (const [kind, share] of m) if ((t -= share) < 0) return kind;
  return m[0][0];
}
/** Traffic along the finished roads of a plan. `lanes` are metres left of the middle of the road, for each way of going. */
const along = (id: string, plan: typeof expressway, since: number, until: number | undefined, seed: number, ways: [string, number[], number, string, (1 | -1)[]?][]): SiteProp => ({
  id: `traffic-${id}`,
  since,
  ...(until ? { until } : {}),
  build(b, g) {
    const L = new Layers();
    const r = mulberry32(seed);
    for (const w of plan.on(g ?? (() => 0)).ways) for (const [name, lanes, gap, age, dirs] of ways) {
      if (w.id !== name) continue;
      for (const dir of dirs ?? ([1, -1] as const)) for (const off of lanes) {
        for (let s = 12 + r() * gap; s < w.length - 12; s += gap * (0.55 + r() * 0.9)) {
          const q = w.line.at(s);
          if (Math.abs(q.x) > 900 || Math.abs(q.z) > 900) continue;
          const l = Math.hypot(q.tx, q.tz);
          const [tx, tz] = [(q.tx / l) * dir, (q.tz / l) * dir];
          mover(L, choose(AGE[age], r()), [q.x + tz * off, q.y + 0.03, q.z - tx * off], Math.atan2(tx, tz), Math.floor(r() * 97));
        }
      }
    }
    L.add(b);
  },
});
export const trafficProps: SiteProp[] = [
  along('bypass-1958', bypasses.get(1958)!, 1958, 1972, 3, [['bypass', [0.95], 190, 'first']]),
  along('bypass-1972', bypasses.get(1972)!, 1972, 2000, 4, [['bypass', [1.75], 120, 'seventies']]),
  along('bypass-2000', bypasses.get(2000)!, 2000, 2016, 5, [['bypass', [3.8, 7.3], 105, 'nineties']]),
  along('bypass-2016', bypasses.get(2016)!, 2016, undefined, 6, [['bypass', [3.3, 6.8, 10.3], 130, 'now'], ['service-south', [1.4], 75, 'side', [-1]], ['service-north', [1.4], 85, 'side', [-1]]]),
  along('overbridge-2000', overbridge, 2000, undefined, 7, [['overbridge', [1.8], 60, 'side']]),
  along('expressway-2012', expressway, 2012, undefined, 8, [['west', [5.6, 9.3], 170, 'fast'], ['east', [5.6, 9.3], 170, 'fast'], ['north', [5.6, 9.3], 170, 'fast']]),
];
