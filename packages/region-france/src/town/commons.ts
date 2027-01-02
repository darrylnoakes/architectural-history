import { P, mix, orchard, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { own } from './places';
import type { P2 } from './plan';
import { block } from './sizes';
import { Layers, frame, rng, type Fr, type Lie } from './small';
import { hits, takeRoad } from './taken';
import { tree } from './trees';

/*
 * The working ground of the town outside its streets: where cloth was stretched and linen bleached, where hides lay in
 * their pits, timber was stacked and coal landed, the market gardens by the water; and what lies between the towers of the
 * estate of the 1960s. All of it is put down after the plots and before the houses, and keeps back from the streets that
 * houses stand on.
 */
const END = Infinity;
/** Draw with `Layers` in the frame of the place, each thing set on the ground it stands on. */
type Draw = (L: Layers, on: (x: number, z: number, turn?: number) => Fr, r: () => number, lay: (color: number, x0: number, x1: number, z0: number, z1: number, y?: number) => void) => void;
const work = (id: string, near: P2, w: number, d: number, from: number, to: number, draw: Draw, o: Parameters<typeof own>[7] = {}): SiteProp[] =>
  own(id, near, w, d, from, to, (b: Builder, [x, z], rotY, g: Lie) => {
    const L = new Layers();
    const flat = frame(x, 0, z, rotY);
    const on = (u: number, v: number, turn = 0): Fr => {
      const [a, , c] = flat(u, 0, v);
      return frame(a, g(a, c), c, rotY + turn);
    };
    // (a strip of anything laid on the ground, in pieces short enough to follow it)
    const lay = (color: number, x0: number, x1: number, z0: number, z1: number, y = 0.05): void => {
      const [n, m] = [Math.max(1, Math.ceil((x1 - x0) / 5)), Math.max(1, Math.ceil((z1 - z0) / 5))];
      const at = (i: number, j: number): Vec3 => {
        const [a, , c] = flat(x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * j) / m);
        return [a, g(a, c) + y, c];
      };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) L.of(color).quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j));
    };
    draw(L, on, rng(Math.round(near[0] * 7 + near[1] * 13 + 9000)), lay);
    L.add(b);
  }, o);

const CLOTH = [0xe8e2d0, 0xe8e2d0, 0x9c3b32, 0x35587c, 0x5f7a4a, 0xd9c9a0];
/** Frames on which the fulled cloth was hooked to dry at its full breadth (les rames), a row behind a row. */
const tenters = (w: number, d: number): Draw => (L, on, r) => {
  for (let z = -d / 2 + 1.5; z < d / 2; z += 3.4) for (let x = -w / 2; x + 11 <= w / 2 + 0.1; x += 12.4) {
    const f = on(x + 5.5, z);
    for (let i = -2; i <= 2; i++) L.box(P.oakSilver, f, i * 2.7 - 0.07, i * 2.7 + 0.07, -0.3, 1.9, -0.07, 0.07);
    for (const y of [0.35, 1.75]) L.box(P.oakSilver, f, -5.5, 5.5, y, y + 0.1, -0.05, 0.05);
    if (r() < 0.2) continue;
    const T = L.of(CLOTH[Math.floor(r() * CLOTH.length)]);
    const e = -5.3 + (r() < 0.3 ? 4 : 0);
    T.pane(f, e, 5.3, 0.45, 1.75, 0.07);
    T.pane(f, e, 5.3, 0.45, 1.75, -0.07, true);
  }
};
/** Lengths of linen pegged out on the grass to whiten in the sun, watered from a ditch. */
const bleaching = (w: number, d: number): Draw => (L, on, r, lay) => {
  for (let x = -w / 2 + 0.6; x < w / 2; x += 2) if (r() > 0.16) lay(r() < 0.7 ? 0xefebdd : 0xddd2b6, x, x + 1.05, -d / 2 + r() * 2, d / 2 - r() * 4, 0.07);
  const f = on(-w / 2 + 2, d / 2 - 1);
  L.box(P.oakSilver, f, -1.4, 1.4, 0, 0.6, -0.5, 0.5);
};
/** Pits of oak bark in rows, edged with planks, and a heap of spent tan to dry for fuel. */
const tanPits = (w: number, d: number): Draw => (L, on, r) => {
  for (let x = -w / 2 + 1.2; x < w / 2 - 3.4; x += 2.3) for (let z = -d / 2 + 1.1; z < d / 2 - 0.6; z += 2.2) {
    const f = on(x, z);
    L.box(P.oakSilver, f, -0.95, 0.95, -0.2, 0.22, -0.9, 0.9);
    L.box([0x4a3524, 0x5d4632, 0x3d2c20][Math.floor(r() * 3)], f, -0.8, 0.8, 0.1, 0.24, -0.75, 0.75);
  }
  L.heap(0x6e4c31, on(w / 2 - 1.9, 0), 0, 0, [[1.7, 0], [1, 0.9], [0, 1.5]], 7);
};
/** Logs and sawn stuff in stacks, with a saw-pit frame. */
const timber = (w: number, d: number, sawn: boolean): Draw => (L, on, r) => {
  for (let x = -w / 2 + 2.6; x < w / 2 - 1; x += 5.4) for (let z = -d / 2 + 1.6; z < d / 2 - 1; z += 4.2) {
    if (r() < 0.2) continue;
    const f = on(x, z);
    if (sawn) for (let k = 0; k < 3; k++) L.box([0xcaa878, 0xb99767, 0xd6b98c][(k + Math.floor(r() * 3)) % 3], f, -2.2 + k * 0.05, 2.2 - k * 0.05, k * 0.75 - (k ? 0 : 0.2), k * 0.75 + 0.66, -1.1, 1.1);
    else for (const [v, y] of [[-0.9, 0], [-0.3, 0], [0.3, 0], [0.9, 0], [-0.6, 0.5], [0, 0.5], [0.6, 0.5], [-0.3, 1], [0.3, 1]]) L.box(tint(P.oakSilver, (v * 5 + y * 3) % 2 > 0 ? 0.03 : -0.04), f, -2.3, 2.3, y - (y ? 0 : 0.2), y + 0.48, v - 0.27, v + 0.27);
  }
};
/** What the barges brought and took: coal, sand and stone in heaps, casks, sacks, and a hand crane. */
const wharfside = (w: number): Draw => (L, on, r) => {
  for (let x = -w / 2 + 2.4; x < w / 2 - 2; x += 5.6) {
    const k = r();
    const f = on(x, (r() - 0.5) * 1.5);
    if (k < 0.5) L.heap(k < 0.28 ? 0x2c2a29 : k < 0.4 ? 0xcbb98d : 0xa8a293, f, 0, 0, [[2.2, -0.1], [1.2, 1], [0, 1.7]], 8);
    else if (k < 0.78) for (let i = 0; i < 6; i++) L.heap(0x7b5a38, f, -1.4 + (i % 3) * 1.1, i < 3 ? -0.6 : 0.6, [[0.34, 0], [0.42, 0.45], [0.34, 0.9], [0, 0.9]], 7);
    else for (const [u, y, v] of [[-1, 0, 0], [0.2, 0, 0.2], [-0.5, 0.8, 0], [1.3, 0, -0.2]]) L.box(0xa58a5f, f, u - 0.5, u + 0.5, y, y + 0.8, v - 0.5, v + 0.5);
  }
  const c = on(w / 2 - 1.6, 0);
  L.box(P.castIron, c, -0.25, 0.25, -0.3, 4.6, -0.25, 0.25);
  L.beam(P.castIron, c(0, 1.4, 0), c(-1.2, 5.6, 2.6), 0.22, 0.24);
  L.beam(P.castIron, c(0, 4.6, 0), c(-1.2, 5.6, 2.6), 0.1, 0.1);
  L.box(P.castIron, c, -1.22, -1.16, 2.2, 5.5, 2.56, 2.62);
};
const ROWS = [mix(P.leaf, P.crop, 0.4), P.leafDark, mix(P.leaf, 0xb9c46a, 0.5), 0x7d8f5a, 0x8a7152, mix(P.leaf, P.leafDark, 0.5)];
/** Market gardens on the damp ground by the water: long beds between ditches, each of one thing. */
const marais = (w: number, d: number): Draw => (L, on, r, lay) => {
  for (let x = -w / 2 + 0.3, i = 0; x + 3 <= w / 2; x += 3.4, i++) for (const [z0, z1] of [[-d / 2, -0.8], [0.8, d / 2]]) {
    const k = Math.floor(r() * ROWS.length);
    lay(0x7d6648, x, x + 2.9, z0, z1, 0.05);
    for (const u of [0.35, 1.25, 2.15]) lay(ROWS[k], x + u, x + u + 0.5, z0 + 0.5, z1 - 0.5, 0.17 + (k % 3) * 0.06);
    if (i % 5 === 2 && z0 > 0) {
      const f = on(x + 1.4, z1 - 1.4);
      L.box(P.oakSilver, f, -1.1, 1.1, -0.2, 1.9, -1, 1);
      L.of(P.tuilePlate).quad(f(-1.3, 1.85, 1.2), f(1.3, 1.85, 1.2), f(1.3, 2.5, -1.2), f(-1.3, 2.5, -1.2));
    }
  }
};
const close = (kind: 'apple' | 'round', w: number, d: number) => (b: Builder, at: P2, rotY: number, g: Lie) => orchard(b, g, at, rotY, w - 2, d - 2, { kind, gap: 6, h: 4.2, seed: Math.round(at[0]) });

// ------------------------------------------------------------------ the estate

const WALL = 0xd9d4c8;
const PANEL = [0xc9a24a, 0x5d86a0, 0xb5563f, 0x7d9a76];
/** A barre: five floors, four stairs, the length of the street. The towers are plots; this stands between them. */
function slab(L: Layers, f: Fr, w: number, d: number, floors: number): void {
  const [a, c] = [w / 2, d / 2];
  const h = floors * 2.75 + 0.9;
  L.box(WALL, f, -a, a, -1, h, -c, c);
  L.box(0xa9a59b, f, -a - 0.1, a + 0.1, h, h + 0.45, -c - 0.1, c + 0.1);
  const n = Math.round(w / 3.4);
  for (let k = 0; k < floors; k++) {
    const y = 0.9 + k * 2.75;
    L.of(tint(WALL, 0.05)).pane(f, -a, a, y - 0.1, y + 0.1, c + 0.03);
    for (let i = 0; i < n; i++) {
      const x = -a + (w * (i + 0.5)) / n;
      if (i % 4 === 1) {
        // the stair, lit from top to bottom
        if (!k) {
          L.of(PANEL[Math.floor(i / 4) % 4]).pane(f, x - 1.3, x + 1.3, 0, h - 0.6, c + 0.04);
          L.of(P.windowDark).pane(f, x - 0.5, x + 0.5, 2.8, h - 1.2, c + 0.06);
          L.of(P.windowDark).pane(f, x - 0.9, x + 0.9, 0.05, 2.2, c + 0.06);
          L.box(0xb9b5aa, f, x - 1.5, x + 1.5, 2.3, 2.5, c, c + 1.6);
        }
      } else L.of(P.windowDark).pane(f, x - 0.85, x + 0.85, y + 0.75, y + 2.2, c + 0.04);
      // the south side: a loggia to each flat
      L.of(P.windowDark).pane(f, x - 1.4, x + 1.4, y + 0.15, y + 2.4, -c - 0.03, true);
      if (i % 2) L.box(PANEL[(k + i) % 7 === 0 ? 2 : 1], f, x - 1.5, x + 1.5, y, y + 1, -c - 1.1, -c - 1);
      else L.of(0xcfc9ba).pane(f, x - 1.5, x + 1.5, y + 0.1, y + 1, -c - 0.05, true);
      if (i % 2) L.box(WALL, f, x - 1.6, x + 1.6, y - 0.12, y, -c - 1.1, -c);
    }
  }
}
/** The row of shops in the middle of the estate under one flat canopy. */
const shops: Draw = (L, on, r, lay) => {
  lay(0xa9a59c, -10.4, 10.4, -9.4, 9.4, 0.06);
  const f = on(0, -5);
  L.box(0xe2ddd0, f, -9.4, 9.4, -1, 3.9, -4.2, 4);
  L.box(0x8f938f, f, -9.7, 9.7, 3.9, 4.2, -4.5, 6.4);
  for (let i = 0; i < 4; i++) {
    const x = -6.9 + i * 4.6;
    L.of(P.windowDark).pane(f, x - 1.9, x + 1.9, 0.2, 2.7, 4.04);
    L.of([0x2f7d4f, 0xb23a34, 0x2f5f8c, 0xd0a23a, 0x6d4a7d][i]).pane(f, x - 2, x + 2, 2.85, 3.6, 4.06);
    L.box(0x8f938f, f, x - 2.28, x - 2.12, 0, 3.9, 6, 6.16);
  }
  for (const x of [-8, -2.5, 3]) {
    tree(L, on(x, 6.6), 0, 0, 6 + r() * 1.5, 'plane', r());
    L.box(0x9aa0a0, on(x + 2.6, 6.2), -0.8, 0.8, 0.2, 0.5, -0.25, 0.25);
  }
};
/** The school of the estate: classrooms in a row with one side of glass, a covered play shed, a court marked for games. */
const school: Draw = (L, on, r, lay) => {
  lay(0x85878a, -19, 19, -3, 11, 0.06);
  const f = on(-2, -7);
  L.box(0xe6e0d2, f, -17, 17, -1, 6.6, -4, 4);
  L.box(0x9a9d9a, f, -17.3, 17.3, 6.6, 6.9, -4.3, 4.6);
  for (const y of [0.9, 4.1]) for (let i = 0; i < 10; i++) {
    const x = -15.3 + i * 3.4;
    L.of(P.windowDark).pane(f, x - 1.5, x + 1.5, y, y + 1.9, 4.04);
    L.of([0xc9a24a, 0x5d86a0, 0xb5563f][(i + Math.round(y)) % 3]).pane(f, x - 1.5, x + 1.5, y - 0.75, y - 0.05, 4.05);
    if (i % 2) L.of(P.windowDark).pane(f, x - 1, x + 1, y + 0.6, y + 1.8, -4.04, true);
  }
  const p = on(13, 7);
  L.box(0x9a9d9a, p, -5, 5, 2.9, 3.1, -2.6, 2.6);
  for (const [x, z] of [[-4.7, -2.4], [4.7, -2.4], [-4.7, 2.4], [4.7, 2.4]]) L.box(0x6f7678, p, x - 0.1, x + 0.1, -0.2, 2.9, z - 0.1, z + 0.1);
  const W = (x0: number, x1: number, z0: number, z1: number) => lay(0xe8e6de, x0, x1, z0, z1, 0.09);
  for (const x of [-15, -8, -1]) W(x, x + 0.1, 0, 9);
  for (const z of [0, 9]) W(-15, -0.9, z, z + 0.1);
  for (const [x, z] of [[-17.6, 1], [-17.6, 6], [2.6, 9.6], [3, 2]]) tree(L, on(x, z), 0, 0, 7 + r() * 2, 'plane', r());
  // (the railings round it)
  for (const [x0, x1, z0, z1] of [[-19, 19, 11.2, 11.26], [-19.1, -19.04, -11, 11.2], [19.04, 19.1, -11, 11.2]]) {
    const q = on((x0 + x1) / 2, (z0 + z1) / 2);
    for (const y of [0.15, 1.25]) L.box(0x4f6a5a, q, x0 - (x0 + x1) / 2, x1 - (x0 + x1) / 2, y, y + 0.08, z0 - (z0 + z1) / 2, z1 - (z0 + z1) / 2);
    const long = Math.max(x1 - x0, z1 - z0);
    for (let s = -long / 2; s <= long / 2; s += 2.4) L.box(0x4f6a5a, q, x1 - x0 > 1 ? s - 0.03 : -0.03, x1 - x0 > 1 ? s + 0.03 : 0.03, -0.2, 1.3, x1 - x0 > 1 ? -0.03 : s - 0.03, x1 - x0 > 1 ? 0.03 : s + 0.03);
  }
};
/** The gasworks: the retort house with its chimney, the purifiers, and two holders that rise and fall in their tanks. */
const gasworks: Draw = (L, on, r, lay) => {
  const BRICK = 0x94533f;
  lay(0x4a4744, -15.5, 15.5, -11.5, 11.5, 0.05);
  const f = on(-7.5, -5.5);
  L.box(BRICK, f, -7, 7, -1, 5, -4, 4);
  L.of(P.ardoise).quad(f(-7.3, 4.9, 4.4), f(7.3, 4.9, 4.4), f(7.3, 7.6, 0), f(-7.3, 7.6, 0));
  L.of(P.ardoise).quad(f(7.3, 4.9, -4.4), f(-7.3, 4.9, -4.4), f(-7.3, 7.6, 0), f(7.3, 7.6, 0));
  for (const s of [-1, 1]) L.of(BRICK).tri(f(s * 7, 5, s * 4), f(s * 7, 5, -s * 4), f(s * 7, 7.5, 0));
  L.box(0x5a5f63, f, -5, 5, 7.3, 8.1, -0.8, 0.8);
  for (let i = 0; i < 4; i++) {
    L.of(P.windowDark).pane(f, -5.9 + i * 3.4, -4.3 + i * 3.4, i === 1 ? 0 : 1.2, 3.9, 4.04);
    L.of(P.windowDark).pane(f, -5.9 + i * 3.4, -4.3 + i * 3.4, 1.2, 3.9, -4.04, true);
  }
  L.heap(BRICK, on(1.8, -8), 0, 0, [[1.1, -0.5], [0.95, 4], [0.62, 17], [0.78, 17.4], [0.78, 18], [0, 18.01]], 8);
  const p = on(-10, 6);
  L.box(mix(BRICK, P.enduitGris, 0.5), p, -4, 4, -0.8, 3, -2.4, 2.4);
  L.of(P.ardoise).quad(p(-4.2, 2.95, 2.7), p(4.2, 2.95, 2.7), p(4.2, 3.9, -2.7), p(-4.2, 3.9, -2.7));
  L.heap(0x232427, on(-2.5, 4.5), 0, 0, [[2.4, -0.1], [1.3, 1.2], [0, 1.7]], 7);
  for (const [x, z, h] of [[9, -5.2, 6.6], [9, 6, 4.2]]) {
    const q = on(x, z);
    L.heap(mix(BRICK, P.craie, 0.2), q, 0, 0, [[5.3, -0.8], [5.3, 1], [4.9, 1]], 16);
    L.heap(0x5d6a66, q, 0, 0, [[4.75, 0.6], [4.75, h], [0, h + 0.7]], 16);
    for (let i = 0; i < 8; i++) {
      const [a, c] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4];
      const at = (t: number, y: number) => q(Math.cos(t) * 5.1, y, Math.sin(t) * 5.1);
      L.box(0x2f3436, on(x + Math.cos(a) * 5.1, z + Math.sin(a) * 5.1), -0.12, 0.12, 0.8, 7.6, -0.12, 0.12);
      L.beam(0x2f3436, at(a, 7.6), at(c, 7.6), 0.16, 0.22);
    }
  }
  void r;
};
const placed: SiteProp[] = [
  // ---- the cloth trade, which the town lived by from the twelfth century to the eighteenth
  ...work('tenter-ground', [-24, 196], 26, 22, 1180, 1796, tenters(26, 22), { rotY: [0, 0.15, -0.15], reach: 40, road: 12 }),
  ...work('tenter-ground-est', [68, 184], 26, 15, 1340, 1796, tenters(26, 15), { rotY: [0, 0.1], reach: 40, road: 12 }),
  ...work('bleaching-island', [-78, 130], 30, 13, 1380, 1860, bleaching(30, 13), { rotY: [-0.2, 0, 0.2], reach: 30, water: 2.5 }),
  ...work('bleaching-green', [96, 196], 32, 20, 1560, 1846, bleaching(32, 20), { rotY: [0, 0.2], reach: 60, road: 12 }),
  ...work('bleaching-amont', [-140, 184], 34, 18, 1560, 1846, bleaching(34, 18), { rotY: [0.3, 0.1], reach: 50 }),
  ...work('tan-yard', [-70, 92], 15, 6.6, 1150, 1888, tanPits(15, 6.6), { rotY: [0, 0.1, -0.1], reach: 26, water: 1, m: 0.3 }),
  // ---- wood came down the river loose or in rafts to the landing below the bridge
  ...work('timber-landing', [92, 136], 22, 12, 1560, 1846, timber(22, 12, false), { rotY: [0, 0.1], reach: 30 }),
  ...work('timber-yard', [160, 86], 26, 12, 1852, 1934, timber(26, 12, true), { rotY: [0, 0.1, -0.1], reach: 24, slope: 3.6 }),
  ...work('port-goods', [102, 93], 22, 3, 1846, 1938, wharfside(22), { rotY: [0, 0.05, -0.05], reach: 12, water: 0.3, m: 0.1 }),
  ...work('coal-yard', [292, 150], 28, 9, 1856, 1958, wharfside(28), { rotY: [0, 0.15, -0.15], reach: 30, water: 3 }),
  // gas for the street lamps of 1845, made from coal well outside the walls, until gas came by pipe from the north
  ...work('gasworks', [300, 194], 32, 24, 1840, 1958, gasworks, { rotY: [0, Math.PI], reach: 60, flat: true, slope: 4, solid: true }),
  ...work('market-gardens', [300, 88], 44, 24, 1800, 1955, marais(44, 24), { rotY: [0.1, 0, -0.1, 0.3], reach: 40, water: 3 }),
  ...work('market-gardens-amont', [-190, 74], 38, 24, 1690, 1962, marais(38, 24), { rotY: [0.3, 0, -0.3], reach: 50, water: 3 }),
  // ---- orchards behind the faubourg
  ...own('orchard-faubourg', [-40, 234], 36, 26, 1420, 1862, close('apple', 36, 26), { rotY: [0, 0.1], reach: 50, road: 12 }),
  ...own('orchard-faubourg-est', [92, 232], 40, 26, 1480, 1862, close('apple', 40, 26), { rotY: [0, 0.1], reach: 50, road: 12 }),
  // ---- the grand ensemble
  ...own('barre-des-tilleuls', [304, 306], 62, 13, 1965, END, (b, [x, z], r, g) => {
    const L = new Layers();
    slab(L, frame(x, g(x, z), z, r), 61, 10.4, 5);
    L.add(b);
    b.collider(61, 10.4, { at: [x, 0, z], rotY: r });
  }, { rotY: [Math.PI, Math.PI - 0.1], reach: 24, solid: true, flat: true, slope: 4 }),
  ...work('centre-commercial', [184.5, 275.5], 21, 19, 1966, END, shops, { rotY: [-Math.PI / 2], reach: 12, flat: true, slope: 4 }),
  ...work('groupe-scolaire', [124, 326], 39, 23, 1966, END, school, { rotY: [0.1, 0, 0.2, -0.1, -0.2], reach: 34, flat: true, slope: 4 }),
];

// ---- the paths of the estate: a few were laid, more were walked
const PATHS: [P2[], number, number][] = [
  [[[173, 262], [196, 272], [228, 276], [262, 284]], 1.6, 0x9d9c98],
  [[[214, 300], [214, 290]], 1.6, 0x9d9c98],
  [[[178, 302], [196, 318], [228, 330], [262, 336]], 1, 0x9a8a66],
  [[[228, 330], [246, 312], [272, 300]], 1, 0x9a8a66],
  [[[262, 336], [292, 322], [324, 318], [338, 300]], 1.6, 0x9d9c98],
  [[[292, 322], [306, 313]], 1, 0x9a8a66],
  [[[228, 276], [244, 292]], 1, 0x9a8a66],
  [[[206, 268], [214, 290]], 1, 0x9a8a66],
  [[[262, 284], [292, 286], [326, 289]], 1, 0x9a8a66],
  [[[186, 244], [214, 240], [246, 242]], 1, 0x9a8a66],
  [[[276, 352], [300, 352]], 1, 0x9a8a66],
  [[[190, 340], [176, 318]], 1, 0x9a8a66],
];
const paths = PATHS.flatMap(([pts, w, color]) => {
  const out: { at: [P2, P2]; w: number; color: number }[] = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, c] = [pts[i - 1], pts[i]];
    const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2);
    for (let k = 0; k < n; k++) {
      const at = [0, 1].map((e): P2 => [a[0] + ((c[0] - a[0]) * (k + e)) / n, a[1] + ((c[1] - a[1]) * (k + e)) / n]) as [P2, P2];
      const turn = Math.atan2(c[0] - a[0], c[1] - a[1]);
      if (!hits(block((at[0][0] + at[1][0]) / 2, (at[0][1] + at[1][1]) / 2, w, 2.2, turn), 1968, END)) out.push({ at, w, color });
    }
  }
  return out;
});
for (const p of paths) takeRoad(p.at, p.w / 2, 1968, END, 'garden', 0.1);

export const commonProps: SiteProp[] = [
  ...placed,
  {
    id: 'estate-paths',
    since: 1968,
    build(b, g) {
      const L = new Layers();
      for (const p of paths) L.strip(p.color, p.at, -p.w / 2, p.w / 2, g, 0.05);
      L.add(b);
    },
  },
];
