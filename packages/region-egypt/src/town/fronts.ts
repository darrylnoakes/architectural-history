import { P, mix, tint, type Vec3 } from '@ah/kit';
import type { Fr } from '../lineages/gate/shared';
import { Layers } from './small';

/*
 * The plain houses that stand between the town's plots, wall to wall along its streets: 60 to 200 triangles each, with
 * windows at the sides and the back too. A front lies at z = 0 of its frame and looks toward +z; the house goes back from it.
 * Each age has five kinds of front or more. All are typical forms; none is a known building.
 */
export type Style = 'mud' | 'tower' | 'brick' | 'stucco' | 'walkup' | 'today';
type Side = 'front' | 'back' | 'left' | 'right';
const DARK: number = P.windowDark;
const ROOF = mix(P.mudPlasterNile, P.desertSand, 0.3);

class House {
  constructor(
    readonly L: Layers,
    readonly f: Fr,
    readonly w: number,
    readonly d: number,
    readonly r: () => number,
  ) {}
  /** A point on a side: u to the right as one looks at it, y up, o out of the wall. */
  at(side: Side, u: number, y: number, o: number): Vec3 {
    const { w, d } = this;
    if (side === 'front') return this.f(u, y, o);
    if (side === 'back') return this.f(-u, y, -d - o);
    return side === 'left' ? this.f(-w / 2 - o, y, u - d / 2) : this.f(w / 2 + o, y, -u - d / 2);
  }
  long(side: Side): number {
    return side === 'front' || side === 'back' ? this.w : this.d;
  }
  pane(side: Side, u: number, y: number, w: number, h: number, color: number, o = 0.04): void {
    this.L.of(color).quad(this.at(side, u - w / 2, y, o), this.at(side, u + w / 2, y, o), this.at(side, u + w / 2, y + h, o), this.at(side, u - w / 2, y + h, o));
  }
  box(color: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.L.box(color, this.f, x0, x1, y0, y1, z0, z1);
  }
  /** Walls with a parapet round a flat roof; `lean` draws the walls in toward the top. */
  shell(color: number, h: number, o: { roof?: number; parapet?: number; y0?: number; lean?: number; x0?: number; x1?: number; z0?: number; z1?: number; inner?: boolean } = {}): void {
    const y0 = o.y0 ?? -0.6;
    const top = h + (o.parapet ?? 0.6);
    const [a, b, c, e] = [o.x0 ?? -this.w / 2, o.x1 ?? this.w / 2, o.z0 ?? -this.d, o.z1 ?? 0];
    const k = o.lean ?? 0;
    const T = this.L.of(color);
    const { f } = this;
    const lo: [number, number][] = [[a, e], [b, e], [b, c], [a, c]];
    const hi: [number, number][] = [[a + k, e - k], [b - k, e - k], [b - k, c + k], [a + k, c + k]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      T.quad(f(lo[i][0], y0, lo[i][1]), f(lo[j][0], y0, lo[j][1]), f(hi[j][0], top, hi[j][1]), f(hi[i][0], top, hi[i][1]));
      if (top - h > 0.2) T.quad(f(hi[j][0], h, hi[j][1]), f(hi[i][0], h, hi[i][1]), f(hi[i][0], top, hi[i][1]), f(hi[j][0], top, hi[j][1]));
    }
    this.litter(h, b - a, e - c, (a + b) / 2, e, o.roof);
    this.L.of(o.roof ?? ROOF).quad(f(hi[0][0], h, hi[0][1]), f(hi[1][0], h, hi[1][1]), f(hi[2][0], h, hi[2][1]), f(hi[3][0], h, hi[3][1]));
  }
  /** What lies on a flat roof: a stair's hut, straw and fuel, a mat on poles; on concrete a hut and a heap. */
  private litter(h: number, w: number, d: number, x: number, z: number, roof?: number): void {
    const { r } = this;
    if (w < 4 || d < 4 || h < 2.5) return;
    const at = (u: number, v: number, a: number, c: number, y: number, color: number) => this.box(color, x + u * w - a, x + u * w + a, h, h + y, z - v * d - c, z - v * d + c);
    const k = r();
    if (roof !== undefined) {
      at(-0.22, 0.68, 1.3, 1.4, 2.2, roof);
      if (k < 0.5) at(0.2, 0.3, 0.9, 0.6, 0.5, P.redBrickInfill);
      return;
    }
    if (k < 0.45) at(0.24, 0.72, 1.2, 1.2, 1.9, tint(ROOF, -0.05));
    if (k > 0.3) at(-0.2, 0.3, 1, 0.8, 0.45, mix(P.wheatStubble, P.wheatRipe, 0.4));
    if (k > 0.6) at(0.15, 0.35, 1.5, 1.1, 0.08, mix(P.reedMat, P.palmLog, 0.35));
  }
  door(u: number, w: number, h: number, leaf: number, frame?: number): void {
    if (frame !== undefined) this.pane('front', u, 0, w + 0.5, h + 0.3, frame, 0.03);
    this.pane('front', u, 0, w, h, leaf, 0.05);
  }
  /** Windows in rows on a side: n in a row, the sills at each height. */
  rows(side: Side, n: number, sills: number[], w: number, h: number, color = DARK, frame?: number, gaps = 0): void {
    const l = this.long(side);
    for (const y of sills) for (let i = 0; i < n; i++) {
      if (gaps && this.r() < gaps) continue;
      const u = ((i + 0.5) / n - 0.5) * (l - 1);
      if (frame !== undefined) this.pane(side, u, y - 0.15, w + 0.3, h + 0.3, frame, 0.03);
      this.pane(side, u, y, w, h, color, 0.05);
    }
  }
  /** A few windows at the back and the sides, which show over lower neighbours. */
  plainSides(sills: number[], w: number, h: number, frame?: number): void {
    this.rows('back', Math.max(1, Math.round(this.w / 4)), sills, w, h, DARK, frame, 0.15);
    for (const s of ['left', 'right'] as const) this.rows(s, Math.max(1, Math.round(this.d / 6)), sills.slice(-2), w, h, DARK, undefined, 0.3);
  }
}
const sills = (floors: number, h: number, from = 0, up = 1): number[] => Array.from({ length: floors - from }, (_, i) => (from + i) * h + up);

const MUDS = [mix(P.mudPlasterNile, P.nileMud, 0.15), P.mudPlasterNile, mix(P.mudPlasterNile, P.desertSand, 0.35), P.mudBrickPale];
/** The mud-brick town, to the first centuries of our era; `tall` is how many of its houses are towers. */
function mud(H: House, tall: number): void {
  const { r, w, d } = H;
  const c = MUDS[Math.floor(r() * 4)];
  const kind = Math.floor(r() * 6);
  const WOOD = P.palmLog;
  if (r() < tall) {
    // a tower of three or four floors, its walls drawn in
    const n = r() < 0.6 ? 3 : 4;
    const h = n * 2.8;
    H.shell(c, h, { lean: 0.22 * (n / 3) });
    H.door(w * (r() < 0.5 ? -0.25 : 0.2), 1, 2, WOOD, P.cliffLimestone);
    H.rows('front', 2, sills(n, 2.8, 1, 1.2), 0.6, 0.9, DARK);
    H.plainSides(sills(n, 2.8, 2, 1.3), 0.5, 0.8);
    H.box(tint(c, 0.03), -w / 2 + 0.6, -w / 2 + 2.6, h, h + 1.9, -d + 0.6, -d + 3);
    return;
  }
  if (kind === 0 || kind === 1) {
    // one floor, a door or two, slits under the roof, a vent that takes the north wind
    const h = 2.9 + r() * 0.5;
    H.shell(c, h);
    H.door(-w * 0.22, 0.95, 2, WOOD);
    if (kind === 1) H.door(w * 0.24, 0.95, 2, P.doorTurquoise, P.limewashNile);
    H.rows('front', 2, [2.25], 0.7, 0.3);
    H.box(tint(c, -0.04), w * 0.1, w * 0.1 + 1, h, h + 1, -d * 0.6, -d * 0.6 + 1.2);
    H.plainSides([2.2], 0.6, 0.3);
  } else if (kind === 2) {
    // a court behind a wall, the rooms at its back, an awning of palm
    const back = Math.max(3.4, d * 0.5);
    H.shell(c, 2.9, { z1: -d + back });
    for (const [a, b, e, g] of [[-w / 2, w / 2, -0.4, 0], [-w / 2, -w / 2 + 0.35, -d + back, -0.4], [w / 2 - 0.35, w / 2, -d + back, -0.4]]) H.box(c, a, b, -0.5, 1.9, e, g);
    H.door(w * 0.2, 1.1, 1.7, WOOD);
    H.box(mix(P.reedMat, P.palmLog, 0.3), -w / 2 + 0.5, w * 0.1, 2.2, 2.32, -d + back, -d + back + 2);
  } else if (kind === 3) {
    // a shop: an open niche with a bench and a mat over it
    H.shell(c, 3.2);
    H.pane('front', -w * 0.18, 0.5, w * 0.42, 1.7, DARK);
    H.box(c, -w * 0.4, w * 0.04, -0.3, 0.55, 0, 0.7);
    H.box(P.reedMat, -w * 0.42, w * 0.06, 2.3, 2.38, 0, 1.4);
    H.door(w * 0.3, 0.95, 2, WOOD);
    H.plainSides([2.1], 0.6, 0.35);
  } else if (kind === 4) {
    // whitewashed, with an upper room over half the roof
    const k = P.limewashNile;
    H.shell(k, 3);
    H.shell(k, 5.5, { y0: 3, z1: -d * 0.42, parapet: 0.4 });
    H.door(w * 0.18, 1, 2, P.reliefRed, P.egyptianBlue);
    H.rows('front', 2, [2.2], 0.7, 0.35);
    H.plainSides([4], 0.7, 0.6);
  } else {
    // a yard with grain bins
    for (const [a, b, e, g] of [[-w / 2, w / 2, -0.4, 0], [-w / 2, -w / 2 + 0.35, -d, -0.4], [w / 2 - 0.35, w / 2, -d, -0.4], [-w / 2, w / 2, -d, -d + 0.35]]) H.box(c, a, b, -0.5, 1.7, e, g);
    H.door(-w * 0.2, 1, 1.6, WOOD);
    const k = Math.min(1.5, w / 5);
    for (const [x, z] of [[-w / 4, -d * 0.7], [w / 4, -d * 0.7], [w / 4, -d * 0.35]]) H.L.heap(tint(c, 0.03), H.f, x, z, [[k, 0], [k * 0.95, 1.5], [k * 0.6, 2.5], [0, 2.9]], 7);
  }
}
/** The brick town of the middle ages and after, to the 19th century. */
function brick(H: House, old: boolean): void {
  const { r, w, d } = H;
  const c = [mix(P.redBrickInfill, P.nileMud, 0.68), mix(P.mudBrickEgypt, P.desertSand, 0.2), P.mudBrickEgypt, mix(P.limewashNile, P.mudPlasterNile, 0.35)][Math.floor(r() * 4)];
  const kind = Math.floor(r() * 6);
  const LATTICE: number = mix(P.oakDark, P.palmLog, 0.4);
  if (kind === 0 || kind === 1) {
    // lattice windows that lean out over the lane
    const n = old && r() < 0.5 ? 3 : 2;
    const h = n * 3.1;
    H.shell(c, h);
    H.door(-w * 0.26, 1.2, 2.3, LATTICE, P.cliffLimestone);
    const at = kind ? [0.02] : [-0.24, 0.24];
    for (const u of at) {
      const k = kind ? w * 0.3 : 0.85;
      H.box(LATTICE, u * w - k, u * w + k, 3.3, 5.4, 0, 0.85);
      H.pane('front', u * w, 3.9, k * 1.5, 0.9, DARK, 0.88);
    }
    if (n > 2) H.rows('front', 2, [7.2], 0.9, 1.1, LATTICE);
    H.plainSides(sills(n, 3.1, 1), 0.7, 0.9);
  } else if (kind === 2) {
    // shops under arches, rooms over them
    H.shell(c, 6);
    const n = Math.max(2, Math.round(w / 3.2));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * (w - 0.6);
      const k = (w / n) * 0.34;
      H.pane('front', u, 0, k * 2, 2, DARK);
      H.L.of(DARK).tri(H.at('front', u - k, 2, 0.04), H.at('front', u + k, 2, 0.04), H.at('front', u, 2.8, 0.04));
      if (i % 2) H.box(LATTICE, u - k, u + k, 0, 0.8, 0, 0.7);
    }
    H.rows('front', n, [3.9], 0.8, 1.2, LATTICE);
    H.plainSides([3.9], 0.7, 1);
  } else if (kind === 3) {
    // the long wall of a store or a khan: one great door, small high windows
    H.shell(c, 5.2, { parapet: 0.8 });
    H.pane('front', 0, 0, 2.9, 3.7, P.cliffLimestone, 0.03);
    H.door(0, 2.1, 3, LATTICE);
    H.rows('front', 2, [3.9], 0.5, 0.6);
    H.pane('front', 0, 5, w - 0.2, 0.25, tint(c, -0.1));
    H.plainSides([3.6], 0.5, 0.6);
  } else if (kind === 4) {
    // a low mud house with a pigeon tower at the back
    H.shell(c, 3.1);
    H.door(w * 0.2, 1, 2, P.doorTurquoise, P.limewashNile);
    H.rows('front', 1, [1.3], 0.7, 0.8, LATTICE);
    H.L.heap(P.limewashNile, H.f, -w / 2 + 1.7, -d + 1.8, [[1.4, 3], [1.1, 5.4], [0.7, 7], [0, 7.4]], 7);
  } else {
    // a garden behind a wall, a room at the back
    const k = d * 0.4;
    H.shell(c, 3, { z1: -d + k });
    for (const [a, b, e, g] of [[-w / 2, w / 2, -0.35, 0], [-w / 2, -w / 2 + 0.35, -d + k, -0.35], [w / 2 - 0.35, w / 2, -d + k, -0.35]]) H.box(c, a, b, -0.5, 2.1, e, g);
    H.door(-w * 0.2, 1.1, 1.9, LATTICE, P.cliffLimestone);
    H.L.heap(P.leafDark, H.f, w * 0.18, -d * 0.32, [[0.4, 1.6], [1.7, 2.6], [1.3, 3.8], [0, 4.4]], 7);
    H.box(P.palmLog, w * 0.18 - 0.1, w * 0.18 + 0.1, 0, 1.9, -d * 0.32 - 0.1, -d * 0.32 + 0.1);
  }
}
/** The stucco streets of the khedives and the kings. */
function stucco(H: House): void {
  const { r, w, d } = H;
  const c = [P.khedivalOchre, P.stuccoIvory, mix(P.stuccoIvory, P.terracotta, 0.25), mix(P.stuccoIvory, P.doorTurquoise, 0.18), mix(P.khedivalOchre, P.stuccoIvory, 0.5)][Math.floor(r() * 5)];
  const kind = Math.floor(r() * 6);
  const SHUT: number = [P.berseemGreen, P.oakDark, P.doorTurquoise][Math.floor(r() * 3)];
  const WHITE = P.stuccoIvory;
  const cornice = (h: number) => H.box(WHITE, -w / 2 - 0.05, w / 2 + 0.05, h + 0.3, h + 0.65, 0, 0.3);
  if (kind < 2) {
    const n = kind ? 3 : 2;
    const h = n * 3.7;
    H.shell(c, h, { parapet: 0.8 });
    cornice(h);
    H.door(0, 1.3, 2.7, P.oakDark, WHITE);
    H.rows('front', Math.max(2, Math.round(w / 3)), sills(n, 3.7, 0, 1), 1, 1.8, SHUT, WHITE);
    // balconies, each on the middle window
    for (let i = 1; i < n; i++) {
      H.box(WHITE, -1.5, 1.5, i * 3.7 + 0.1, i * 3.7 + 0.28, 0, 1);
      H.box(P.castIron, -1.5, 1.5, i * 3.7 + 0.28, i * 3.7 + 1.1, 0.95, 1);
    }
    H.plainSides(sills(n, 3.7, 1, 1.1), 0.9, 1.5, WHITE);
  } else if (kind === 2) {
    // shops behind an arcade
    const n = Math.max(2, Math.round(w / 3.2));
    H.shell(c, 7.4, { z1: -2.2, parapet: 0.8 });
    H.shell(c, 7.4, { y0: 3.5, z0: -2.2, parapet: 0.8 });
    for (let i = 0; i <= n; i++) H.box(WHITE, (i / n - 0.5) * (w - 0.5) - 0.25, (i / n - 0.5) * (w - 0.5) + 0.25, -0.4, 3.5, -0.5, 0);
    for (let i = 0; i < n; i++) H.L.of(i % 2 ? SHUT : DARK).quad(...([[-0.4, 0.1], [0.4, 0.1], [0.4, 2.7], [-0.4, 2.7]] as const).map(([u, y]) => H.f(((i + 0.5) / n - 0.5) * (w - 0.5) + (u * w) / n, y, -2.16)) as [Vec3, Vec3, Vec3, Vec3]);
    cornice(7.4);
    H.rows('front', n, [4.6], 1, 1.8, SHUT, WHITE);
    H.plainSides([4.6], 0.9, 1.5);
  } else if (kind === 3) {
    // a warehouse with a gable of iron sheets
    const h = 4.6;
    const B = mix(P.redBrickInfill, P.desertSand, 0.15);
    H.shell(B, h, { parapet: 0 });
    const T = H.L.of(P.steel);
    const e = w / 2 + 0.2;
    T.quad(H.f(-e, h, 0.3), H.f(0, h + 1.7, 0.3), H.f(0, h + 1.7, -d), H.f(-e, h, -d));
    T.quad(H.f(0, h + 1.7, 0.3), H.f(e, h, 0.3), H.f(e, h, -d), H.f(0, h + 1.7, -d));
    H.L.of(B).tri(H.f(-w / 2, h, 0), H.f(w / 2, h, 0), H.f(0, h + 1.65, 0));
    H.L.of(B).tri(H.f(w / 2, h, -d), H.f(-w / 2, h, -d), H.f(0, h + 1.65, -d));
    H.door(0, 2.8, 3.2, P.oakDark, WHITE);
    for (const s of ['left', 'right'] as const) H.rows(s, 3, [2.6], 0.9, 0.9);
  } else if (kind === 4) {
    // a villa in its garden, behind a low wall with a rail
    const k = Math.min(3.5, d * 0.35);
    H.shell(c, 4.2, { z1: -k, parapet: 0.7 });
    H.box(WHITE, -w / 2, w / 2, -0.4, 0.8, -0.3, 0);
    H.box(P.castIron, -w / 2, w / 2, 0.8, 1.5, -0.18, -0.14);
    for (const u of [-0.28, 0, 0.28]) H.L.of(u ? SHUT : P.oakDark).quad(H.f(u * w - 0.5, u ? 1 : 0.1, -k + 0.04), H.f(u * w + 0.5, u ? 1 : 0.1, -k + 0.04), H.f(u * w + 0.5, 2.8, -k + 0.04), H.f(u * w - 0.5, 2.8, -k + 0.04));
    H.L.heap(P.leafDark, H.f, -w * 0.3, -k * 0.5, [[0.5, 0], [0.9, 0.9], [0, 1.9]], 6);
  } else brick(H, false);
}
const PAINTS = [P.khedivalOchre, 0xd9cfae, 0x9fbfc4, 0xc9a58a, P.stuccoIvory, 0xa9b98f];
/** Walk-ups, stores and school walls of the years after 1952. */
function walkup(H: House): void {
  const { r, w, d } = H;
  const c = PAINTS[Math.floor(r() * 6)];
  const kind = Math.floor(r() * 6);
  const GREY = P.concreteRaw;
  if (kind < 2) {
    const n = 3 + kind;
    const h = n * 3.1;
    H.shell(c, h, { roof: GREY });
    for (let i = 1; i < n; i++) {
      H.box(GREY, -w / 2, kind ? w / 2 : 0, i * 3.1 - 0.1, i * 3.1 + 0.1, 0, 1.1);
      H.box(i % 2 ? c : GREY, -w / 2, kind ? w / 2 : 0, i * 3.1 + 0.1, i * 3.1 + 1, 1, 1.1);
    }
    H.door(w * 0.3, 1.2, 2.3, P.steel);
    H.rows('front', 2, sills(n, 3.1), 1.3, 1.3, DARK, GREY);
    H.plainSides(sills(n, 3.1, 1), 1, 1.2);
  } else if (kind === 2) {
    // the wall of a school or an office: a band of two colours, a gate, a flag
    H.shell(P.stuccoIvory, 7, { roof: GREY, z1: -Math.min(3, d * 0.3) });
    H.box(P.khedivalOchre, -w / 2, w / 2, -0.4, 2.3, -0.25, 0);
    H.pane('front', 0, 0, w, 0.9, P.berseemGreen);
    H.door(w * 0.2, 2, 2.1, P.steel);
    H.box(P.steel, -w * 0.3, -w * 0.3 + 0.1, 0, 7.6, 0.1, 0.2);
    H.box(P.reliefRed, -w * 0.3 + 0.1, -w * 0.3 + 1.5, 6.6, 7.5, 0.13, 0.17);
  } else if (kind === 3) {
    // a co-operative store: wide shutters and a hood of concrete
    H.shell(c, 4.2, { roof: GREY, parapet: 1.1 });
    H.box(GREY, -w / 2, w / 2, 3, 3.18, 0, 1.3);
    H.rows('front', Math.max(2, Math.round(w / 3.4)), [0.1], 2.4, 2.6, P.steel);
    H.plainSides([2.4], 1.1, 0.8);
  } else if (kind === 4) {
    // old brick, painted over, a floor added
    H.shell(c, 6.1, { roof: GREY });
    H.door(-w * 0.22, 1, 2.1, P.hajjBlue, P.white);
    H.rows('front', 2, [3.9], 0.9, 1.2, P.hajjBlue, P.white);
    H.pane('front', w * 0.2, 1, 1, 1.2, P.hajjBlue);
    H.plainSides([3.9], 0.8, 1.1);
  } else brick(H, false);
}
const TAP = 0xa85a44;
/** The red houses of today: a frame of concrete filled with brick, and rods left standing for the next floor. */
function today(H: House, high: number): void {
  const { r, w, d } = H;
  const kind = Math.floor(r() * 7);
  const c = PAINTS[Math.floor(r() * 6)];
  const GREY = P.concreteRaw;
  const B = [TAP, mix(TAP, P.desertSand, 0.18), mix(TAP, P.nileMud, 0.2)][Math.floor(r() * 3)];
  const n = Math.max(2, Math.round((kind === 2 ? 7 : kind === 1 ? 5 : 3 + r() * 2) * high));
  const h = n * 3;
  const rods = () => { for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) for (const z of [-0.3, -d + 0.3]) H.L.of(P.castIron).quad(H.f(x - 0.1, h + 0.1, z), H.f(x + 0.1, h + 0.1, z), H.f(x + 0.1, h + 1.5, z), H.f(x - 0.1, h + 1.5, z)); };
  /** The edges of the floors and the posts, on all four sides. */
  const frame = (floors: number) => {
    for (const s of ['front', 'back', 'left', 'right'] as const) {
      const l = H.long(s);
      for (let i = 1; i <= floors; i++) H.pane(s, 0, i * 3 - 0.3, l, 0.35, GREY, 0.03);
      for (const u of [-l / 2 + 0.15, l / 2 - 0.15]) H.pane(s, u, 0, 0.3, floors * 3, GREY, 0.035);
    }
  };
  const tank = () => H.L.heap(r() < 0.5 ? P.hajjBlue : P.white, H.f, w * 0.2, -d * 0.6, [[0.6, h], [0.6, h + 1.2], [0, h + 1.45]], 7);
  if (kind === 4) {
    // half built: two floors filled in, an open frame over them
    const k = Math.max(1, n - 2);
    H.shell(B, k * 3, { roof: GREY, parapet: 0 });
    frame(k);
    for (let i = k; i < n; i++) {
      for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) for (const z of [-0.2, -d + 0.2]) H.box(GREY, x - 0.18, x + 0.18, i * 3, i * 3 + 2.8, z - 0.18, z + 0.18);
      H.box(GREY, -w / 2, w / 2, i * 3 + 2.78, i * 3 + 3, -d, 0);
    }
    H.door(0, 2.6, 2.4, DARK);
    rods();
  } else if (kind === 5) {
    // a house of means: pale stone to the street, tinted glass, columns
    H.shell(0xe6dcc4, h, { roof: GREY });
    H.door(0, 1.7, 2.5, P.oakDark, P.khedivalOchre);
    H.rows('front', 2, sills(n, 3, 1), 1.7, 1.7, 0x2f6a78, P.white);
    for (const x of [-1.6, 1.6]) H.box(P.white, x - 0.17, x + 0.17, 0, 3, 0.7, 1.05);
    H.box(P.white, -2, 2, 3, 3.25, 0, 1.2);
    H.plainSides(sills(n, 3, 1), 1, 1.1);
    tank();
  } else {
    // bare brick; or painted to the street only, as most are
    const front = kind === 0 || kind === 6 ? B : c;
    H.shell(B, h, { roof: GREY });
    frame(n);
    if (front !== B) H.pane('front', 0, 0, w, h + 0.5, front, 0.045);
    if (kind === 3 || kind === 2) {
      H.rows('front', Math.max(1, Math.round(w / 3.3)), [0.1], 2.5, 2.4, [P.hajjBlue, P.steel, P.berseemGreen][Math.floor(r() * 3)], undefined);
      H.box([P.reliefRed, P.hajjBlue, P.khedivalOchre][Math.floor(r() * 3)], -w / 2 + 0.1, w / 2 - 0.1, 2.55, 3.1, 0.05, 0.2);
    } else {
      H.door(-w * 0.2, 1.1, 2.2, P.hajjBlue);
      H.pane('front', w * 0.22, 1, 1.1, 1.2, DARK, 0.06);
    }
    for (let i = 1; i < n; i++) {
      for (const u of [-0.24, 0.24]) H.pane('front', u * w, i * 3 + 0.9, 1.1, 1.4, u < 0 && front !== B ? P.hajjBlue : DARK, 0.07);
      if (kind !== 0) H.box(front, -w * 0.46, -w * 0.02, i * 3 - 0.1, i * 3 + 0.95, 0.04, 1);
    }
    H.plainSides(sills(n, 3, 1), 0.9, 1.1);
    if (kind !== 1) rods();
    if (r() < 0.6) tank();
  }
}

/** A block of flats in the new desert town: pale render, a grid of windows, balconies in two rows, a stair that stands out at the back. */
export function block(L: Layers, f: Fr, w: number, d: number, floors: number, c: number, r: () => number): void {
  const H = new House(L, f, w, d, r);
  const h = floors * 3;
  H.shell(c, h, { roof: P.concreteRaw, parapet: 0.9 });
  const white = P.stuccoIvory;
  H.rows('front', 6, sills(floors, 3), 1.2, 1.3);
  H.rows('back', 5, sills(floors, 3), 0.9, 1.1);
  for (const s of ['left', 'right'] as const) H.rows(s, 2, sills(floors, 3), 0.9, 1.1);
  for (const u of [-0.25, 0.25]) for (let i = 1; i < floors; i++) H.box(i % 2 ? white : c, u * w - 2.1, u * w + 2.1, i * 3 - 0.1, i * 3 + 0.95, 0, 1.2);
  H.pane('front', 0, 0, 2.2, h, tint(c, -0.09), 0.03);
  H.door(0, 1.6, 2.4, P.steel);
  H.box(tint(c, 0.03), -1.5, 1.5, -0.5, h + 2.4, -d - 1.4, -d);
}

/** A house of an age, drawn from the street's side; `k` is the share of towers in the old ages and the height in the last. */
export function front(L: Layers, f: Fr, w: number, d: number, style: Style, r: () => number, k = 1): void {
  const H = new House(L, f, w, d, r);
  if (style === 'mud' || style === 'tower') mud(H, k);
  else if (style === 'brick') brick(H, k > 1);
  else if (style === 'stucco') stucco(H);
  else if (style === 'walkup') walkup(H);
  else today(H, k);
}
