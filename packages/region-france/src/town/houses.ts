import { P, mix, tint, type Vec3 } from '@ah/kit';
import { Bag, Layers, type Fr } from './small';

/*
 * The plain houses between the town's known buildings, one manner to each age of northern French building. They stand
 * wall to wall along the streets, so each is drawn with a good front, a plain back and bare party walls. Some hundred to
 * two hundred triangles each. The frame `f` has its origin in the middle of the front, on the ground; local +z looks to
 * the street and the house runs back to z = -d.
 */
export type Manner =
  | 'hut' | 'roman' | 'frank' | 'romanesque' | 'gothic' | 'renaissance' | 'classical' | 'louis' | 'empire' | 'belle' | 'worker' | 'deco' | 'rebuilt' | 'infill' | 'ruin' | 'farm' | 'villa' | 'pavillon' | 'maison';
type Rand = () => number;
const pick = <T>(r: Rand, l: readonly T[]): T => l[Math.floor(r() * l.length) % l.length];

const GLASS = P.windowDark;
const WOOD = [P.oakDark, P.timberBlack, mix(P.oakDark, 0x6b2f22, 0.35), P.oakSilver];
const DAUB = [P.limewash, 0xe6d3a6, 0xdcc08c, 0xe9dfc8, 0xd9b892, mix(P.limewash, P.briqueNord, 0.18)];
const STONE = [P.pierreBlonde, P.craie, mix(P.pierreBlonde, P.enduitGris, 0.5), P.enduitGris];
/** (old brick, weathered: less red than the new brick of the larger buildings) */
const RED = mix(P.briqueNord, 0xa08a74, 0.34);
const BRICK = [RED, tint(RED, 0.05), mix(RED, P.oakDark, 0.18)];
const FLAT = mix(P.tuilePlate, 0x7d6350, 0.38);
const TILE = [FLAT, tint(FLAT, -0.04), tint(FLAT, 0.04), mix(FLAT, P.oakDark, 0.22)];
const SLATE = [P.ardoise, tint(P.ardoise, 0.05), mix(P.ardoise, P.craie, 0.12)];
const SHUTTER = [P.voletGris, P.voletBleu, P.voletVert, P.white, 0x8c4a3a, 0x7d8f86];
const SHOP = [0x2f4a3c, 0x6d2f2a, 0x24384f, 0x7a5a32, 0x3a3532, 0x8a7a4a];
const CLOTH = [0xb2453a, 0x3f6f5a, 0xd8c89a, 0x35587c, 0xc88a3a];

/** A roof whose section (across the depth, from the street eaves back) is run along the front. */
function eaves(L: Layers, f: Fr, w: number, section: [number, number][], roof: number, wall: number): void {
  const T = L.of(roof);
  const [a, c] = [-w / 2, w / 2];
  for (let i = 0; i + 1 < section.length; i++) {
    const [[z0, y0], [z1, y1]] = [section[i], section[i + 1]];
    T.quad(f(a, y0, z0), f(c, y0, z0), f(c, y1, z1), f(a, y1, z1));
  }
  const G = L.of(wall);
  for (const s of [a, c]) for (let i = 1; i + 1 < section.length; i++) {
    const t: Vec3[] = [f(s, section[0][1], section[0][0]), f(s, section[i][1], section[i][0]), f(s, section[i + 1][1], section[i + 1][0])];
    if (s < 0) G.tri(t[0], t[1], t[2]);
    else G.tri(t[2], t[1], t[0]);
  }
}
/** A roof with its gable to the street. */
function gabled(L: Layers, f: Fr, w: number, d: number, y: number, h: number, roof: number, wall: number, out = 0.35, droop = 0.25): void {
  const T = L.of(roof);
  const a = w / 2;
  for (const s of [-1, 1]) {
    const q: [Vec3, Vec3, Vec3, Vec3] = [f(s * a, y - droop * 0.2, out), f(s * a, y - droop * 0.2, -d), f(0, y + h, -d), f(0, y + h, out)];
    T.quad(...(s > 0 ? q : ([...q].reverse() as typeof q)));
  }
  const G = L.of(wall);
  G.tri(f(-a, y, 0), f(a, y, 0), f(0, y + h * 0.985, 0));
  G.tri(f(a, y, -d), f(-a, y, -d), f(0, y + h * 0.985, -d));
  // the verge boards
  const V = L.of(tint(roof, -0.12));
  V.quad(f(-a, y - 0.25, out + 0.02), f(-a + 0.28, y - 0.25, out + 0.02), f(0, y + h - 0.34, out + 0.02), f(0, y + h + 0.02, out + 0.02));
  V.quad(f(a - 0.28, y - 0.25, out + 0.02), f(a, y - 0.25, out + 0.02), f(0, y + h + 0.02, out + 0.02), f(0, y + h - 0.34, out + 0.02));
}
const chimney = (L: Layers, f: Fr, x: number, z: number, y: number, h: number, color: number): void => {
  L.box(color, f, x - 0.35, x + 0.35, y, y + h, z - 0.5, z + 0.5);
  L.box(P.terracotta, f, x - 0.16, x + 0.16, y + h, y + h + 0.35, z - 0.3, z + 0.3);
};
/** A dormer standing on the eaves of a roof that rises `slope` for each metre back. */
function dormer(L: Layers, f: Fr, x: number, y: number, z: number, w: number, h: number, back: number, wall: number, roof: number): void {
  const a = w / 2;
  L.box(wall, f, x - a, x + a, y, y + h, z - back, z);
  L.of(GLASS).pane(f, x - a + 0.18, x + a - 0.18, y + 0.15, y + h - 0.12, z + 0.02);
  const T = L.of(roof);
  T.tri(f(x - a - 0.1, y + h, z + 0.1), f(x + a + 0.1, y + h, z + 0.1), f(x, y + h + a * 0.9, z + 0.1));
  T.quad(f(x + a + 0.1, y + h, z + 0.1), f(x + a + 0.1, y + h, z - back), f(x, y + h + a * 0.9, z - back), f(x, y + h + a * 0.9, z + 0.1));
  T.quad(f(x - a - 0.1, y + h, z - back), f(x - a - 0.1, y + h, z + 0.1), f(x, y + h + a * 0.9, z + 0.1), f(x, y + h + a * 0.9, z - back));
}
/** A front of windows: `n` to a floor, tall ones, with a surround, a sill and perhaps shutters. */
function windows(L: Layers, f: Fr, w: number, n: number, y: number, h: number, o: { wide?: number; frame?: number; shutter?: number; balcony?: boolean; z?: number; skip?: number }): void {
  const z = o.z ?? 0;
  const gap = w / n;
  const wide = o.wide ?? Math.min(1.05, gap * 0.42);
  for (let i = 0; i < n; i++) {
    if (i === o.skip) continue;
    const x = -w / 2 + gap * (i + 0.5);
    if (o.frame !== undefined) L.of(o.frame).pane(f, x - wide / 2 - 0.14, x + wide / 2 + 0.14, y - 0.12, y + h + 0.18, z + 0.03);
    L.of(GLASS).pane(f, x - wide / 2, x + wide / 2, y, y + h, z + 0.05);
    L.of(P.white).pane(f, x - 0.035, x + 0.035, y, y + h, z + 0.065);
    if (o.shutter !== undefined && gap > wide * 1.9) for (const s of [-1, 1]) L.of(o.shutter).pane(f, x + s * wide * 0.78 - wide * 0.24, x + s * wide * 0.78 + wide * 0.24, y - 0.04, y + h + 0.04, z + 0.07);
    if (o.balcony) {
      L.box(P.pierreBlonde, f, x - wide / 2 - 0.3, x + wide / 2 + 0.3, y - 0.14, y, z, z + 0.45);
      L.box(P.castIron, f, x - wide / 2 - 0.25, x + wide / 2 + 0.25, y, y + 0.75, z + 0.36, z + 0.4);
    }
  }
}
/** A shop front, and from the 1870s a blind over the pavement. */
function shop(L: Layers, f: Fr, w: number, h: number, r: Rand, blind: boolean, z = 0): void {
  const color = pick(r, SHOP);
  const a = w / 2 - 0.35;
  L.box(color, f, -a, a, 0, h, z, z + 0.16);
  const door = r() < 0.5 ? -1 : 1;
  L.of(GLASS).pane(f, door > 0 ? -a + 0.25 : -a + 1.5, door > 0 ? a - 1.5 : a - 0.25, 0.55, h - 0.65, z + 0.18);
  L.of(GLASS).pane(f, door > 0 ? a - 1.25 : -a + 0.3, door > 0 ? a - 0.3 : -a + 1.25, 0.1, h - 0.65, z + 0.18);
  L.of(tint(color, 0.16)).pane(f, -a + 0.2, a - 0.2, h - 0.52, h - 0.14, z + 0.18);
  if (!blind) return;
  const T = L.of(pick(r, CLOTH));
  const q: [Vec3, Vec3, Vec3, Vec3] = [f(-a, h - 0.75, z + 1.5), f(a, h - 0.75, z + 1.5), f(a, h - 0.05, z + 0.18), f(-a, h - 0.05, z + 0.18)];
  T.quad(...q);
  T.quad(q[3], q[2], q[1], q[0]);
}
const door = (L: Layers, f: Fr, x: number, w: number, h: number, color: number, z = 0): void => {
  L.of(color).pane(f, x - w / 2, x + w / 2, 0, h, z + 0.05);
};
/** Timber framing on a front: sills, posts and struts, from y0 to y1. */
function frames(L: Layers, f: Fr, w: number, y0: number, y1: number, z: number, n: number, color: number, cross: 'x' | 'v'): void {
  const T = L.of(color);
  const a = w / 2;
  const t = 0.11;
  T.pane(f, -a, a, y0 - t, y0 + t, z + 0.03);
  T.pane(f, -a, a, y1 - t * 2, y1, z + 0.03);
  for (let i = 0; i <= n; i++) {
    const x = -a + t + ((w - 2 * t) * i) / n;
    T.pane(f, x - t, x + t, y0, y1, z + 0.03);
  }
  const slant = (x0: number, x1: number, u: number, v: number) => T.quad(f(x0 - t, u, z + 0.035), f(x0 + t, u, z + 0.035), f(x1 + t, v, z + 0.035), f(x1 - t, v, z + 0.035));
  for (const i of [0, n - 1]) {
    const [x0, x1] = [-a + t + ((w - 2 * t) * i) / n, -a + t + ((w - 2 * t) * (i + 1)) / n];
    const m = y0 + (y1 - y0) * 0.45;
    if (cross === 'x') {
      slant(x0, x1, y0, m);
      slant(x1, x0, y0, m);
      T.pane(f, x0, x1, m - t, m + t, z + 0.03);
    } else slant(i ? x1 : x0, i ? x0 : x1, y0, y1);
  }
}
const shell = (L: Layers, f: Fr, w: number, d: number, h: number, wall: number, jut = 0): void => L.box(wall, f, -w / 2, w / 2, -1.3, h, -d, jut);
const backs = (L: Layers, f: Fr, w: number, d: number, floors: number, h0: number, h: number, frame?: number): void => {
  const n = w > 6.5 ? 2 : 1;
  const T: Bag = L.of(GLASS);
  for (let k = 0; k < floors; k++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n;
    const y = k ? h0 + (k - 1) * h + 0.9 : 0.9;
    T.pane(f, x - 0.5, x + 0.5, y, y + 1.35, -d - 0.04, true);
    if (frame !== undefined) L.of(frame).pane(f, x - 0.62, x + 0.62, y - 0.12, y, -d - 0.05, true);
  }
};

/** How deep and how wide a house of each manner is built: [depth, narrowest, broadest]. */
export const PLAN: Record<Manner, [number, number, number]> = {
  hut: [6, 7, 10], roman: [10, 7.5, 11], frank: [6.5, 6, 9], romanesque: [9, 5.5, 8], gothic: [10, 5, 7], renaissance: [10, 5.5, 8], classical: [10, 7, 10.5], louis: [10, 7.5, 11.5],
  empire: [10, 7, 10.5], belle: [10.5, 7, 12], worker: [7.5, 4.8, 5.8], deco: [9.5, 6.5, 10], rebuilt: [9.5, 7, 11], infill: [10, 7, 12], ruin: [9, 5, 10],
  farm: [7, 11, 16], villa: [9, 8, 10.5], pavillon: [8.5, 9.5, 12.5], maison: [8.5, 9, 12],
};

export interface HouseOpts {
  w: number;
  d: number;
  /** A trading street: shops on the ground floor. */
  trade: number;
  /** Extra floors in the middle of the town. */
  tall: number;
  /** From 1870 on the shops have blinds. */
  year: number;
}
/** Draw one house; gives its height to the eaves. */
export function house(L: Layers, f: Fr, kind: Manner, o: HouseOpts, r: Rand): number {
  const { w, d } = o;
  const trade = r() < o.trade;
  const a = w / 2;
  switch (kind) {
    case 'hut':
    case 'frank': {
      // one floor of posts and daub under a great thatched roof
      const wall = pick(r, [0xcbb58a, 0xbfa777, 0xd6c7a2]);
      const h = kind === 'hut' ? 1.7 : 2.1;
      shell(L, f, w, d, h, wall);
      const roof = pick(r, [P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5)]);
      const rise = d * (kind === 'hut' ? 0.62 : 0.56);
      eaves(L, f, w + 0.9, [[0.7, h - 0.45], [-d / 2 + 0.15, h + rise], [-d / 2 - 0.15, h + rise], [-d - 0.7, h - 0.45]], roof, tint(wall, -0.05));
      door(L, f, (r() - 0.5) * w * 0.4, 1.1, h - 0.15, P.oakDark);
      for (let i = 0; i <= 4; i++) L.of(P.oakDark).pane(f, -a + (w - 0.2) * (i / 4), -a + (w - 0.2) * (i / 4) + 0.2, 0, h, 0.03);
      if (r() < 0.4) L.box(P.oakSilver, f, a + 0.5, a + 1.6, 0, 1, -d * 0.7, -d * 0.3);
      return h;
    }
    case 'roman': {
      const two = r() < 0.35 + o.tall * 0.3;
      const h = two ? 6.2 : 3.6;
      const wall = pick(r, [0xe8dcc0, 0xe3cfa4, 0xd9b48c, P.limewash]);
      shell(L, f, w, d, h, wall);
      const roof = pick(r, [P.terracotta, 0xb8694a, 0xad5f43]);
      eaves(L, f, w + 0.3, [[0.5, h - 0.1], [-d / 2, h + d * 0.2], [-d - 0.4, h - 0.1]], roof, wall);
      L.of(0x8f3a2c).pane(f, -a, a, 0, 1, 0.02);
      if (trade) {
        // the shops of a street under a porch on posts
        for (const s of [-1, 1]) L.of(GLASS).pane(f, s * w * 0.25 - w * 0.17, s * w * 0.25 + w * 0.17, 0.1, 2.5, 0.04);
        const T = L.of(tint(roof, -0.04));
        T.quad(f(-a, 2.75, 1.5), f(a, 2.75, 1.5), f(a, 3.35, 0), f(-a, 3.35, 0));
        for (const x of [-a + 0.2, 0, a - 0.2]) L.box(P.craie, f, x - 0.14, x + 0.14, 0, 2.8, 1.2, 1.45);
      } else {
        door(L, f, -w * 0.2, 1.2, 2.3, P.oakDark);
        L.of(GLASS).pane(f, w * 0.15, w * 0.15 + 0.6, 1.9, 2.5, 0.04);
      }
      if (two) windows(L, f, w, Math.round(w / 2.6), 4.1, 1.1, { wide: 0.75 });
      return h;
    }
    case 'romanesque': {
      // stone below and the gable to the street, or timber on a stone foot
      const stone = r() < 0.4;
      const h = 5.6;
      const wall = stone ? pick(r, STONE) : pick(r, DAUB);
      shell(L, f, w, d, h, wall);
      const roof = r() < 0.45 ? pick(r, TILE) : pick(r, [P.thatch, P.thatchOld]);
      gabled(L, f, w, d, h, w * 0.62, roof, wall);
      if (stone) {
        for (const x of [-w * 0.22, w * 0.22]) {
          L.of(tint(wall, 0.05)).pane(f, x - 0.75, x + 0.75, 3.3, 5, 0.03);
          for (const s of [-0.32, 0.32]) L.of(GLASS).pane(f, x + s - 0.22, x + s + 0.22, 3.5, 4.8, 0.05);
        }
      } else {
        L.box(pick(r, STONE), f, -a - 0.03, a + 0.03, -1.2, 1, -0.3, 0.06);
        frames(L, f, w, 2.9, h, 0, 3, pick(r, WOOD), 'v');
        for (const x of [-w * 0.18, w * 0.18]) L.of(GLASS).pane(f, x - 0.3, x + 0.3, 3.7, 4.7, 0.05);
      }
      door(L, f, -w * 0.25, 1.2, 2.3, P.oakDark);
      if (trade) {
        L.of(GLASS).pane(f, 0.1, a - 0.5, 0.95, 2.4, 0.05);
        L.box(P.oak, f, 0.1, a - 0.5, 0.85, 0.95, 0, 0.6);
      }
      backs(L, f, w, d, 1, 2.9, 2.6);
      return h;
    }
    case 'gothic':
    case 'renaissance': {
      // the timber front of the towns: each floor a hand further out than the one below
      const floors = (kind === 'gothic' ? 2 : 2) + (r() < 0.45 + o.tall * 0.3 ? 1 : 0);
      const wood = pick(r, WOOD);
      const wall = kind === 'renaissance' && r() < 0.3 ? pick(r, BRICK) : pick(r, DAUB);
      const h0 = 2.9;
      const hf = 2.55;
      const h = h0 + (floors - 1) * hf;
      L.box(r() < 0.5 ? pick(r, STONE) : wall, f, -a, a, -1.3, h0, -d, 0);
      let out = 0;
      for (let k = 1; k < floors; k++) {
        out += 0.32;
        const [y0, y1] = [h0 + (k - 1) * hf, h0 + k * hf];
        L.box(wall, f, -a, a, y0, y1, -d, out);
        frames(L, f, w, y0, y1, out, w > 6 ? 4 : 3, wood, kind === 'gothic' ? 'v' : 'x');
        const n = w > 6 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const x = n === 1 ? 0 : (i ? 1 : -1) * w * 0.14;
          const ww = n === 1 ? w * 0.28 : w * 0.2;
          L.of(GLASS).pane(f, x - ww / 2, x + ww / 2, y0 + 0.95, y1 - 0.35, out + 0.05);
          L.of(wood).pane(f, x - 0.05, x + 0.05, y0 + 0.95, y1 - 0.35, out + 0.065);
        }
        for (let i = 0; i <= 3; i++) L.box(wood, f, -a + 0.15 + ((w - 0.3) * i) / 3 - 0.09, -a + 0.15 + ((w - 0.3) * i) / 3 + 0.09, y0 - 0.2, y0, out - 0.32, out + 0.05);
      }
      const roof = kind === 'gothic' ? pick(r, TILE) : r() < 0.3 ? pick(r, SLATE) : pick(r, TILE);
      if (r() < (kind === 'gothic' ? 0.85 : 0.5)) {
        gabled(L, f, w, d, h, w * 0.78, roof, wall, out + 0.45);
        const T = L.of(wood);
        const g = w * 0.78;
        T.pane(f, -a * 0.55, a * 0.55, h + g * 0.42, h + g * 0.42 + 0.2, out + 0.03 - out);
        L.of(wall).tri(f(-a, h, out), f(a, h, out), f(0, h + g * 0.97, out));
        T.pane(f, -0.1, 0.1, h, h + g * 0.9, out + 0.03);
        T.pane(f, -a * 0.56, a * 0.56, h + g * 0.42, h + g * 0.42 + 0.2, out + 0.04);
        L.of(GLASS).pane(f, -0.75, -0.2, h + 0.5, h + g * 0.36, out + 0.05);
        L.of(GLASS).pane(f, 0.2, 0.75, h + 0.5, h + g * 0.36, out + 0.05);
      } else {
        const rise = d * 0.52;
        eaves(L, f, w, [[out + 0.35, h - 0.15], [-d / 2, h + rise], [-d - 0.25, h - 0.15]], roof, wall);
        if (w > 5.5) dormer(L, f, 0, h + 0.1, out - 0.1, 1.5, 1.6, 2.4, wall, roof);
      }
      if (trade) {
        for (const s of [-1, 1]) L.of(GLASS).pane(f, s * w * 0.24 - w * 0.15, s * w * 0.24 + w * 0.15, 0.95, 2.45, 0.05);
        L.box(wood, f, -a + 0.3, a - 0.3, 0.82, 0.95, 0, 0.55);
      } else L.of(GLASS).pane(f, w * 0.08, w * 0.34, 1, 2.2, 0.05);
      door(L, f, trade ? 0 : -w * 0.25, trade ? 0.9 : 1.1, 2.2, tint(wood, 0.06));
      chimney(L, f, a - 0.6, -d * 0.55, h + d * 0.2, d * 0.36 + 0.9, pick(r, BRICK));
      backs(L, f, w, d, floors, h0, hf);
      return h;
    }
    case 'classical':
    case 'louis': {
      // stone or render, sash by sash in even rows, a cornice, and dormers in a steep roof
      const early = kind === 'classical';
      const floors = 2 + (r() < 0.4 + o.tall * 0.4 ? 1 : 0);
      const brick = early && r() < 0.4;
      const wall = brick ? pick(r, BRICK) : pick(r, STONE);
      const trim = brick ? P.craie : tint(wall, 0.05);
      const h = 3.4 + (floors - 1) * 3.1;
      shell(L, f, w, d, h, wall);
      const n = Math.max(2, Math.round(w / 2.5));
      const shut = early ? undefined : pick(r, SHUTTER);
      for (let k = 1; k < floors; k++) windows(L, f, w, n, 3.4 + (k - 1) * 3.1 + 0.7, k === floors - 1 && floors > 2 ? 1.5 : 1.9, { frame: trim, shutter: shut });
      if (trade && o.year >= 1780) shop(L, f, w, 3, r, o.year >= 1870);
      else {
        const s = Math.floor(r() * n);
        windows(L, f, w, n, 0.9, 1.8, { frame: trim, shutter: shut, skip: s });
        L.of(trim).pane(f, -a + (w / n) * (s + 0.5) - 0.8, -a + (w / n) * (s + 0.5) + 0.8, 0, 2.9, 0.03);
        door(L, f, -a + (w / n) * (s + 0.5), 1.15, 2.5, pick(r, [P.voletVert, P.oakDark, 0x6d2f2a, P.voletGris]));
      }
      L.box(trim, f, -a, a, 3.3, 3.45, 0, 0.12);
      L.box(trim, f, -a, a, h - 0.25, h, 0, 0.35);
      if (brick) for (const s of [-1, 1]) L.of(P.craie).pane(f, s > 0 ? a - 0.5 : -a, s > 0 ? a : -a + 0.5, 0, h, 0.04);
      const roof = r() < (early ? 0.55 : 0.7) ? pick(r, SLATE) : pick(r, TILE);
      const rise = d * (early ? 0.55 : 0.42);
      eaves(L, f, w, [[0.35, h], [-d / 2, h + rise], [-d - 0.25, h]], roof, wall);
      for (let i = 0; i < (w > 8.5 ? 2 : 1); i++) dormer(L, f, w > 8.5 ? (i ? 1 : -1) * w * 0.24 : 0, h + 0.05, -0.25, 1.25, 1.55, 2.6, trim, roof);
      for (const s of [-1, 1]) if (s > 0 || w > 8) chimney(L, f, s * (a - 0.5), -d * 0.5, h + rise * 0.7, rise * 0.3 + 1.3, pick(r, BRICK));
      backs(L, f, w, d, floors, 3.4, 3.1, trim);
      return h;
    }
    case 'empire':
    case 'belle': {
      const belle = kind === 'belle';
      const floors = 3 + (r() < 0.25 + o.tall * 0.45 ? 1 : 0);
      const brick = r() < (belle ? 0.55 : 0.35);
      const wall = brick ? pick(r, BRICK) : pick(r, STONE);
      const trim = brick ? P.pierreBlonde : tint(wall, 0.05);
      const h = 3.6 + (floors - 1) * 3;
      shell(L, f, w, d, h, wall);
      const n = Math.max(2, Math.round(w / 2.3));
      const shut = belle ? undefined : pick(r, SHUTTER);
      for (let k = 1; k < floors; k++) windows(L, f, w, n, 3.6 + (k - 1) * 3 + 0.55, 2, { frame: trim, shutter: shut, balcony: belle && k === 1 });
      L.box(trim, f, -a, a, 3.5, 3.68, 0, 0.14);
      if (brick) for (let k = 2; k < floors; k++) L.of(trim).pane(f, -a, a, 3.6 + (k - 1) * 3 - 0.12, 3.6 + (k - 1) * 3 + 0.12, 0.025);
      L.box(trim, f, -a, a, h - 0.3, h, 0, 0.45);
      if (belle && w > 7.5) {
        // a stack of bay windows
        L.box(trim, f, -1.3, 1.3, 3.6, h - 0.3, 0, 0.75);
        for (let k = 1; k < floors; k++) L.of(GLASS).pane(f, -0.95, 0.95, 3.6 + (k - 1) * 3 + 0.5, 3.6 + (k - 1) * 3 + 2.5, 0.78);
      }
      if (trade) shop(L, f, w, 3.2, r, true);
      else {
        windows(L, f, w, n, 1, 1.9, { frame: trim, skip: 0 });
        door(L, f, -a + w / n / 2, 1.2, 2.7, pick(r, [P.voletVert, P.oakDark, 0x24384f]));
      }
      const roof = pick(r, SLATE);
      // the broken slope that Mansart's name was given to
      const m: [number, number][] = [[0.4, h], [-0.9, h + 2.3], [-d / 2, h + 3.5], [-d + 0.6, h + 2.3], [-d - 0.2, h]];
      eaves(L, f, w, belle || o.tall ? m : [[0.4, h], [-d / 2, h + d * 0.4], [-d - 0.2, h]], roof, wall);
      for (let i = 0; i < (w > 8 ? 2 : 1); i++) dormer(L, f, w > 8 ? (i ? 1 : -1) * w * 0.26 : 0, h + 0.1, -0.1, 1.2, 1.6, 1.4, trim, roof);
      for (const s of [-1, 1]) if (s > 0 || w > 8) chimney(L, f, s * (a - 0.45), -d * 0.5, h + 2, 2.9, pick(r, BRICK));
      backs(L, f, w, d, floors, 3.6, 3, trim);
      return h;
    }
    case 'worker': {
      // the brick row houses of the mill quarters: a door, a window, two windows over them
      const h = 5.5;
      const wall = BRICK[0];
      shell(L, f, w, d, h, wall);
      L.of(P.craie).pane(f, -a, a, 2.75, 2.95, 0.03);
      L.of(P.craie).pane(f, -a, a, h - 0.3, h, 0.03);
      const s = r() < 0.5 ? -1 : 1;
      door(L, f, s * w * 0.27, 0.95, 2.3, pick(r, SHUTTER));
      L.of(P.craie).pane(f, -s * w * 0.18 - 0.7, -s * w * 0.18 + 0.7, 0.8, 2.5, 0.03);
      L.of(GLASS).pane(f, -s * w * 0.18 - 0.55, -s * w * 0.18 + 0.55, 0.9, 2.4, 0.05);
      windows(L, f, w, 2, 3.5, 1.4, { frame: P.craie, wide: 0.85 });
      const roof = r() < 0.6 ? TILE[0] : SLATE[0];
      eaves(L, f, w, [[0.3, h], [-d / 2, h + d * 0.38], [-d - 0.2, h]], roof, wall);
      L.box(BRICK[2], f, s * (a - 0.4) - 0.3, s * (a - 0.4) + 0.3, h + d * 0.3, h + d * 0.38 + 0.9, -d / 2 - 0.4, -d / 2 + 0.4);
      // the scullery in the yard
      L.box(wall, f, -s * a * 0.95 + (s > 0 ? 0 : -2.1), -s * a * 0.95 + (s > 0 ? 2.1 : 0), -1, 2.4, -d - 2.8, -d);
      return h;
    }
    case 'deco': {
      // the Reconstruction of the 1920s: brick and cast stone, a broad window, a gable stepped or cut
      const floors = 2 + (r() < 0.35 + o.tall * 0.4 ? 1 : 0);
      const wall = pick(r, [...BRICK, P.craie, 0xcdb594]);
      const trim = 0xddd0b4;
      const h = 3.5 + (floors - 1) * 3;
      shell(L, f, w, d, h, wall);
      const n = Math.max(2, Math.round(w / 2.8));
      for (let k = 1; k < floors; k++) {
        L.of(trim).pane(f, -a + 0.4, a - 0.4, 3.5 + (k - 1) * 3 + 0.55, 3.5 + (k - 1) * 3 + 2.55, 0.03);
        windows(L, f, w, n, 3.5 + (k - 1) * 3 + 0.7, 1.7, { wide: Math.min(1.5, (w / n) * 0.55) });
      }
      if (trade) shop(L, f, w, 3.1, r, true);
      else {
        windows(L, f, w, n, 0.9, 1.7, { wide: Math.min(1.5, (w / n) * 0.55), frame: trim, skip: n - 1 });
        door(L, f, a - w / n / 2, 1.1, 2.4, pick(r, [0x24384f, 0x3a3532, P.voletVert]));
      }
      const roof = r() < 0.5 ? pick(r, SLATE) : pick(r, TILE);
      const rise = d * 0.44;
      eaves(L, f, w, [[0.35, h], [-d / 2, h + rise], [-d - 0.25, h]], roof, wall);
      if (r() < 0.55 && w > 6) {
        // a cut gable over the middle of the front
        const g = Math.min(4.2, w * 0.5);
        L.box(wall, f, -g / 2, g / 2, h, h + 1.9, -2.6, 0.02);
        L.of(wall).quad(f(-g / 2, h + 1.9, 0.02), f(g / 2, h + 1.9, 0.02), f(g * 0.22, h + 3, 0.02), f(-g * 0.22, h + 3, 0.02));
        L.of(GLASS).pane(f, -0.7, 0.7, h + 0.5, h + 1.9, 0.05);
        const T = L.of(roof);
        for (const s of [-1, 1]) {
          const q: [Vec3, Vec3, Vec3, Vec3] = [f(s * (g / 2 + 0.15), h + 1.8, 0.15), f(s * (g / 2 + 0.15), h + 1.8, -3.2), f(0, h + 3.7, -3.8), f(s * g * 0.2, h + 3.1, 0.15)];
          T.quad(...(s > 0 ? q : ([...q].reverse() as typeof q)));
        }
        T.tri(f(-g * 0.2, h + 3.1, 0.15), f(g * 0.2, h + 3.1, 0.15), f(0, h + 3.7, -3.8));
      } else dormer(L, f, 0, h + 0.05, -0.2, 1.7, 1.5, 2.6, trim, roof);
      chimney(L, f, a - 0.5, -d * 0.5, h + rise * 0.7, rise * 0.3 + 1, pick(r, BRICK));
      backs(L, f, w, d, floors, 3.5, 3, trim);
      return h;
    }
    case 'rebuilt': {
      // the second Reconstruction: plain stone or render, windows in one frame, a low roof
      const floors = 3 + (o.tall && r() < 0.5 ? 1 : 0);
      const wall = pick(r, [P.pierreBlonde, 0xe2dccb, 0xd5cbb4, P.enduitGris]);
      const h = 3.5 + (floors - 1) * 2.8;
      shell(L, f, w, d, h, wall);
      const n = Math.max(2, Math.round(w / 2.6));
      for (let k = 1; k < floors; k++) windows(L, f, w, n, 3.5 + (k - 1) * 2.8 + 0.75, 1.5, { wide: 1.25, frame: P.concreteWhite });
      L.box(P.concreteWhite, f, -a, a, 3.1, 3.3, 0, 0.5);
      if (trade) shop(L, f, w, 2.9, r, false);
      else {
        windows(L, f, w, n, 1, 1.5, { wide: 1.25, frame: P.concreteWhite, skip: 0 });
        door(L, f, -a + w / n / 2, 1.2, 2.3, 0x5a6a72);
      }
      eaves(L, f, w, [[0.45, h], [-d / 2, h + d * 0.28], [-d - 0.4, h]], r() < 0.5 ? SLATE[0] : TILE[0], wall);
      chimney(L, f, a - 0.6, -d * 0.5, h + 1.4, 2, wall);
      backs(L, f, w, d, floors, 3.5, 2.8);
      return h;
    }
    case 'infill': {
      const floors = 3 + (o.tall && r() < 0.5 ? 1 : 0);
      const wall = pick(r, [0xeeebe3, 0xd8d2c5, 0x9a9790, 0xb5694a]);
      const h = 3.3 + (floors - 1) * 2.8;
      shell(L, f, w, d, h, wall);
      const n = Math.max(2, Math.round(w / 2.9));
      for (let k = 1; k < floors; k++) {
        windows(L, f, w, n, 3.3 + (k - 1) * 2.8 + 0.25, 2.1, { wide: 1.4, shutter: r() < 0.5 ? 0x8f9a98 : undefined });
        if (k % 2) L.box(0x6f7678, f, -a + 0.6, -a + w / n + 0.4, 3.3 + (k - 1) * 2.8, 3.3 + (k - 1) * 2.8 + 1, 0.02, 0.8);
      }
      L.of(0x4a4f52).pane(f, -a + 0.3, a - 0.3, 0.2, 2.8, 0.03);
      L.of(GLASS).pane(f, -a + 0.6, a - 1.8, 0.4, 2.6, 0.05);
      L.box(0x5a6064, f, -a, a, h, h + 0.45, -d, 0);
      L.box(wall, f, -a + 1, a - 1, h + 0.1, h + 2.5, -d + 1.5, -2);
      L.of(GLASS).pane(f, -a + 1.5, a - 1.5, h + 0.6, h + 2.2, -1.97);
      backs(L, f, w, d, floors, 3.3, 2.8);
      return h;
    }
    case 'farm': {
      // a farmhouse or a carter's house by the road: long and low, with a barn door at one end
      const old = o.year < 1700;
      const wall = old ? pick(r, DAUB) : pick(r, [...STONE, ...BRICK]);
      const h = old ? 2.6 : 3.4;
      shell(L, f, w, d, h, wall);
      const roof = old ? pick(r, [P.thatch, P.thatchOld]) : pick(r, TILE);
      eaves(L, f, w + 0.4, [[0.4, h - 0.15], [-d / 2, h + d * 0.55], [-d - 0.4, h - 0.15]], roof, wall);
      if (old) frames(L, f, w, 0.3, h, 0, 6, pick(r, WOOD), 'v');
      const s = r() < 0.5 ? -1 : 1;
      L.of(P.oakDark).pane(f, s * w * 0.3 - 1.3, s * w * 0.3 + 1.3, 0, h - 0.3, 0.05);
      door(L, f, -s * w * 0.08, 1, 2.1, P.voletVert);
      for (const x of [-s * w * 0.24, -s * w * 0.4]) {
        L.of(GLASS).pane(f, x - 0.4, x + 0.4, 1, 2.1, 0.05);
        if (!old) for (const k of [-1, 1]) L.of(P.voletGris).pane(f, x + k * 0.6 - 0.18, x + k * 0.6 + 0.18, 0.95, 2.15, 0.06);
      }
      chimney(L, f, -s * (a - 0.5), -d / 2, h + d * 0.35, d * 0.2 + 1, pick(r, BRICK));
      backs(L, f, w, d, 1, h, 2.6);
      return h;
    }
    case 'villa': {
      // the house in its garden of 1890 to 1930: millstone or brick, a gable, a porch and steps
      const wall = pick(r, [0xb99a6b, P.briqueNord, P.enduitGris, 0xc7ad84]);
      const trim = P.craie;
      const h = 6.9;
      shell(L, f, w, d, h, wall);
      const roof = pick(r, [...TILE, SLATE[0]]);
      eaves(L, f, w + 0.6, [[0.5, h - 0.1], [-d / 2, h + d * 0.46], [-d - 0.5, h - 0.1]], roof, wall);
      const s = r() < 0.5 ? -1 : 1;
      const g = w * 0.46;
      const q: Fr = (x, y, z) => f(x + s * (a - g / 2), y, z + 1.1);
      L.box(wall, q, -g / 2, g / 2, -1, h, -1.1, 0);
      gabled(L, q, g + 0.5, 4.5, h, g * 0.62, roof, wall, 0.45);
      for (const y of [1, 4.1]) {
        L.of(trim).pane(q, -0.95, 0.95, y - 0.15, y + 2, 0.03);
        L.of(GLASS).pane(q, -0.8, 0.8, y, y + 1.85, 0.05);
        L.of(trim).pane(f, -s * w * 0.24 - 0.65, -s * w * 0.24 + 0.65, y === 1 ? 0.1 : y, y === 1 ? 2.6 : y + 1.8, 0.03);
      }
      L.of(pick(r, SHUTTER)).pane(f, -s * w * 0.24 - 0.5, -s * w * 0.24 + 0.5, 0.15, 2.45, 0.05);
      L.of(GLASS).pane(f, -s * w * 0.24 - 0.5, -s * w * 0.24 + 0.5, 4.2, 5.8, 0.05);
      L.box(P.pierreBlonde, f, -s * w * 0.24 - 0.9, -s * w * 0.24 + 0.9, -0.5, 0.15, 0, 1.2);
      chimney(L, f, -s * (a - 0.6), -d / 2, h + d * 0.3, d * 0.16 + 1.3, P.briqueNord);
      backs(L, f, w, d, 2, 3.4, 3.1, trim);
      return h;
    }
    case 'pavillon':
    case 'maison': {
      const old = kind === 'pavillon';
      const wall = pick(r, old ? [0xeee6d4, 0xe6dac0, 0xf1ece0] : [0xf2efe8, 0xe3ddd0, 0xcfc6b6]);
      const h = old ? 2.9 : 3;
      shell(L, f, w, d, h, wall);
      const roof = old ? pick(r, [0x9a5a42, 0x8d4f3b, 0xa5674a]) : pick(r, [0x4b4f55, 0x6d6a66, 0x8d4f3b]);
      eaves(L, f, w + 0.7, [[0.55, h - 0.1], [-d / 2, h + d * (old ? 0.34 : 0.46)], [-d - 0.55, h - 0.1]], roof, wall);
      const s = r() < 0.5 ? -1 : 1;
      L.of(old ? 0x8a6a4a : 0x6f7678).pane(f, s * (a - 3) - 0.1, s * (a - 0.4) + 0.1, 0, 2.25, 0.04);
      if (s < 0) L.of(old ? 0x8a6a4a : 0x6f7678).pane(f, -a + 0.3, -a + 3.1, 0, 2.25, 0.045);
      door(L, f, s * 0.4, 1, 2.1, old ? 0x7a5230 : 0x3f4a50);
      const x = -s * w * 0.27;
      L.of(GLASS).pane(f, x - 1, x + 1, 0.9, 2.2, 0.05);
      if (old) for (const k of [-1, 1]) L.of(0x7a5230).pane(f, x + k * 1.35 - 0.32, x + k * 1.35 + 0.32, 0.85, 2.25, 0.06);
      else {
        L.of(0x2c3e50).quad(f(-a * 0.6, h + 0.9, -0.85), f(a * 0.2, h + 0.9, -0.85), f(a * 0.2, h + 2.6, -2.9), f(-a * 0.6, h + 2.6, -2.9));
      }
      if (old) chimney(L, f, -s * (a - 0.7), -d * 0.6, h + d * 0.2, d * 0.14 + 0.9, wall);
      L.of(GLASS).pane(f, -1.3, 1.3, 0.1, 2.2, -d - 0.04, true);
      return h;
    }
    case 'ruin': {
      // what shelling left: the party walls, a piece of the front, and a heap of brick and laths between
      const wall = pick(r, [...BRICK, ...STONE]);
      const t = 0.4;
      const [h0, h1] = [2 + r() * 5, 1.5 + r() * 5];
      L.box(wall, f, -a, -a + t, -1.2, h0, -d, -d * 0.35);
      L.box(tint(wall, -0.03), f, -a, -a + t, -1.2, h0 * 0.5, -d * 0.35, 0);
      L.box(wall, f, a - t, a, -1.2, h1, -d * 0.8, -d * 0.2);
      L.box(tint(wall, -0.05), f, -a, -a + w * (0.3 + r() * 0.3), -1.2, 1 + r() * 2.6, -t, 0);
      L.box(tint(wall, 0.03), f, a - w * 0.25, a, -1.2, 2 + r() * 3.5, -d, -d + t);
      const heap = mix(wall, P.gravel, 0.45);
      L.heap(heap, f, -w * 0.1, -d * 0.45, [[w * 0.44, 0], [w * 0.3, 0.9], [w * 0.1, 1.5], [0, 1.6]], 8);
      L.heap(tint(heap, -0.06), f, w * 0.18, -d * 0.75, [[w * 0.28, 0], [w * 0.14, 0.8], [0, 1.1]], 7);
      for (let i = 0; i < 4; i++) {
        const [x, z] = [(r() - 0.5) * w * 0.6, -d * (0.2 + r() * 0.6)];
        L.beam(P.oakDark, f(x, 0.4, z), f(x + (r() - 0.5) * 3, 2 + r() * 1.4, z + (r() - 0.5) * 3), 0.16, 0.16);
      }
      return h0;
    }
  }
}
