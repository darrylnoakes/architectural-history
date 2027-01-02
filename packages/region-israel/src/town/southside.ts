import { P, ROADS, SIGNS, mix, roadworks, tint, type Builder, type RoadPlan, type RoadStyle, type SiteProp } from '@ah/kit';
import { bend } from './bend';
import { LINK_X, LINK_Z, relief } from './highway';
import { X, type P2 } from './plan';
import { SOUTH_END, SOUTH_FAR } from './south';
import { Layers, frame, lowCar, lowTree, rng, type Fr, type LowTree } from './small';

/*
 * The quarters south of the power line, and their streets. All of this is in the places of the world, not of the
 * straight plan of the old town.
 *
 * 1998  streets, two roundabouts (they spread through Israel in the 1990s; the year here is a guess), a quarter of
 *       houses with gardens where each family builds its own ("bne beitcha"), a supermarket and a filling station.
 * 2006  three towers on one deck of parked cars, with a park behind them. 2012: four more beyond the ring street.
 * 2011  bus lanes on the ring street, with a yellow line; 2012 a path for bicycles along it and along the road to the
 *       motorway (both years are guesses; the first in Tel Aviv are older).
 */
const OPEN = 1998;
const TAR = mix(P.asphalt, P.concreteDark, 0.15);
const street: RoadStyle = { ...ROADS.street, surface: TAR, lane: 3.5, dash: [3, 6] };
const four: RoadStyle = { ...ROADS.street4, surface: TAR, lane: 3.4, dash: [3, 6] };
const at = (x: number, z: number): P2 => bend(x, z);
/** The two roundabouts. */
const A = at(X.avenue, 452);
const B = at(X.trunk, LINK_Z);

export const streets: RoadPlan = roadworks({ side: 'right', age: 'modern', grass: mix(P.grass, P.summerGrass, 0.5), signs: SIGNS.green, seed: 34 }, (w) => {
  const a = w.roundabout(A[0], A[1], [[at(X.avenue, SOUTH_END), A]], { radius: 19, style: street, island: 'garden', roads: [{ id: 'avenue' }] });
  const b = w.roundabout(B[0], B[1], [
    [at(X.trunk, SOUTH_END), at(X.trunk, 452), B],
    [at(X.trunk, SOUTH_FAR), B],
    [[bend(LINK_X, LINK_Z)[0], LINK_Z], B],
    [A, [-231, 531], B],
  ], { radius: 22, style: street, island: 'garden', roads: [{ id: 'trunk' }, { id: 'trunk-south' }, { id: 'link-street' }, { id: 'ring-street', style: four, from: a.ring, join: undefined, radius: 32 }] });
  const garden = w.road([A, [-136, 445], [-26.4, 452], [60, 444], [150, 458], [196, 488], [200, LINK_Z]], { id: 'garden-street', style: street, radius: [300, 200, 200, 90, 40], from: a.ring, to: b.arms[2] });
  w.crossroads(b.arms[0], garden, { control: 'none', corner: 7 });
  w.crossroads(b.arms[2], garden, { control: 'none', corner: 7, crossings: false });
});
const way = (id: string) => streets.on(relief).ways.find((q) => q.id === id)!;
export const streetProblems = (): string[] => streets.problems(relief);

// ------------------------------------------------------------------ small things

const OCHRE = 0xc9a05a;
const PLASTER = [P.shikunPlaster, P.concreteWhite, mix(P.stoneCladding, P.white, 0.4), mix(OCHRE, P.white, 0.66), mix(P.terracotta, P.white, 0.72)];
const TILE = [P.terracotta, mix(P.terracotta, 0xb0562f, 0.5), mix(P.terracotta, P.concreteDark, 0.25)];
const GLASS = P.windowDark;
const LAWN = mix(P.grass, P.summerGrass, 0.25);
const PAVE = mix(P.paving, P.rendzinaSoil, 0.25);
const sheet = (L: Layers, color: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number): void => L.of(color).quad(f(x0, y, z1), f(x1, y, z1), f(x1, y, z0), f(x0, y, z0));
/** A pane on a wall that looks along +z of a frame. */
const pane = (L: Layers, color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z: number): void => L.of(color).quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
const turn = (f: Fr, q: number): Fr => (q === 0 ? f : q === 1 ? (x, y, z) => f(z, y, -x) : q === 2 ? (x, y, z) => f(-x, y, -z) : (x, y, z) => f(-z, y, x));
/** A flat piece of ground with many corners (given against the clock from above, or with it). */
function plate(L: Layers, color: number, pts: P2[], y: number): void {
  let area = 0;
  pts.forEach(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length]; area += x * v - u * z; });
  const p = area > 0 ? [...pts].reverse() : pts;
  for (let i = 1; i + 1 < p.length; i++) L.of(color).tri([p[0][0], y, p[0][1]], [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]]);
}
/** A path of a breadth along points. */
function ribbon(L: Layers, color: number, pts: P2[], w: number, y: number): void {
  const side = pts.map((_, i): P2 => {
    const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(-(q[1] - p[1]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)];
  });
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[x, z], [u, v], [a, c], [e, g]] = [pts[i], pts[i + 1], side[i], side[i + 1]];
    L.of(color).quad([x + a, y, z + c], [u + e, y, v + g], [u - e, y, v - g], [x - a, y, z - c]);
  }
}
/** A rounded line through points. */
function curve(pts: P2[], n = 6): P2[] {
  const out: P2[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const s = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      out.push([s(0), s(1)]);
    }
  }
  return [...out, pts[pts.length - 1]];
}
const lampAt = (b: Builder, L: Layers, x: number, z: number, color: number, h = 4.2, y = 0): void => {
  const f = frame(x, y, z);
  L.box(P.giSheet, f, -0.06, 0.06, 0, h, -0.06, 0.06);
  L.box(P.cladGrey, f, -0.25, 0.25, h, h + 0.14, -0.25, 0.25);
  L.box(P.windowLit, f, -0.18, 0.18, h - 0.05, h, -0.18, 0.18);
  b.light([x, y + 0.05, z], 7, color);
};
const SODIUM = 0xffa845;
const LED = 0xeef3ff;
/** Rows of cars in a car park: bays 2.5 m wide along x, and trees at the heads of the bays. */
function bays(L: Layers, f: Fr, n: number, r: () => number, share: number, double = true, y = 0): void {
  const paint = [P.white, P.white, P.cladGrey, 0xc9ccce, 0x2b2f36, P.doorRed, 0x35506e, 0x8a8f92];
  for (const s of double ? [-1, 1] : [1]) {
    for (let i = 0; i <= n; i++) L.of(P.white).quad(f(i * 2.5 - 0.05, y + 0.05, s > 0 ? 5 : 0), f(i * 2.5 + 0.05, y + 0.05, s > 0 ? 5 : 0), f(i * 2.5 + 0.05, y + 0.05, s > 0 ? 0 : -5), f(i * 2.5 - 0.05, y + 0.05, s > 0 ? 0 : -5));
    for (let i = 0; i < n; i++) if (r() < share) { const t = r() < 0.5; lowCar(L, (x, v, z) => f(i * 2.5 + 1.25 + (t ? x : -x), y + v, s * 2.6 + (t ? z : -z)), paint[Math.floor(r() * paint.length)]); }
  }
}

// ------------------------------------------------------------------ houses with gardens

interface House { x: number; z: number; rot: number; k: number; year: number }
const houses: House[] = [];
{
  const g = way('garden-street').line;
  const trunk = way('trunk').line;
  const r = rng(77);
  const from = g.beside(-26, 452).s + 20;
  for (const side of [1, -1]) {
    for (let s = from + (side > 0 ? 0 : 4); s < g.length - 16; s += 17.4) {
      const c = g.at(s);
      const [x, z] = [c.x - c.tz * side * 16.2, c.z + c.tx * side * 16.2];
      if (Math.hypot(x - 200, z - LINK_Z) < 26 || z > 506 || z < 398) continue;
      if (houses.some((h) => Math.hypot(h.x - x, h.z - z) < 16.2) || Math.abs(trunk.beside(x, z).off) < 17) continue;
      if (Math.abs(g.beside(x, z).off) < 15) continue;
      // (its front looks at the street)
      houses.push({ x, z, rot: Math.atan2(c.tz * side, -c.tx * side), k: r(), year: OPEN + Math.floor(r() * 5) });
    }
  }
}
/** One house on its lot of 16.4 by 22 m, its front at z 0 looking at +z; the street's pavement begins at z 11. */
function villa(L: Layers, f: Fr, k: number): void {
  const r = rng(Math.floor(k * 1e6));
  const wall = PLASTER[Math.floor(r() * PLASTER.length)];
  const [w, d] = [9.6 + r() * 1.8, 8.6 + r() * 1.6];
  const kind = Math.floor(r() * 5);
  const flip = r() < 0.5 ? 1 : -1;
  const m: Fr = flip > 0 ? f : (x, y, z) => f(-x, y, z);
  const box = (c: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => (flip > 0 ? L.box(c, f, x0, x1, y0, y1, z0, z1) : L.box(c, f, -x1, -x0, y0, y1, z0, z1));
  const face = (c: number, q: number, u0: number, u1: number, y0: number, y1: number, off: number) => (flip > 0 || q % 2 ? pane(L, c, turn(f, flip > 0 ? q : q === 1 ? 3 : q === 3 ? 1 : q), flip > 0 ? u0 : -u1, flip > 0 ? u1 : -u0, y0, y1, off) : pane(L, c, turn(f, q), -u1, -u0, y0, y1, off));
  const [x0, x1, z0, z1] = [-w / 2, w / 2, -d, 0];
  // the lot: a low wall of stone, lawn and paving
  sheet(L, LAWN, f, -8.1, 8.1, -14, 9.6, 0.05);
  sheet(L, PAVE, f, flip * 5.4 - 2.3, flip * 5.4 + 2.3, 0.2, 9.9, 0.1);
  sheet(L, PAVE, f, -flip * 1.4 - 0.7, -flip * 1.4 + 0.7, 0.2, 9.9, 0.1);
  sheet(L, PAVE, f, -4.5, 4.5, -d - 3.6, -d, 0.1);
  for (const s of [-1, 1]) L.box(P.stoneCladding, f, s * 8.15 - 0.1, s * 8.15 + 0.1, 0, 0.9, -14, 9.8);
  box(P.stoneCladding, -8.1, -2.4, 0, 0.9, 9.65, 9.85);
  box(P.stoneCladding, -0.4, 2.9, 0, 0.9, 9.65, 9.85);
  // the house
  const H = kind === 3 ? 3.2 : 6.2;
  box(wall, x0, x1, 0, H, z0, z1);
  if (kind === 1 || kind === 3) box(tint(wall, -0.04), x0 + 0.6, 0.4, 0, 3.1, z1, z1 + 2.2);
  const win = (q: number, u: number, y: number, a: number, h: number, off: number) => { face(P.white, q, u - a / 2 - 0.1, u + a / 2 + 0.1, y - 0.1, y + h + 0.1, off + 0.02); face(GLASS, q, u - a / 2, u + a / 2, y, y + h, off + 0.05); };
  const front = kind === 1 || kind === 3 ? 2.24 : 0.02;
  win(0, x0 + 2.4, 0.9, 1.6, 1.3, front);
  face(P.shutterBlueLevant, 0, 0.9, 1.9, 0.05, 2.2, 0.06);
  for (const q of [1, 3]) for (const u of [2.4, d - 2.2]) { const v = q === 1 ? u : -u; win(q, v, 0.95, 1.2, 1.2, w / 2); if (H > 4) win(q, v, 3.95, 1.2, 1.2, w / 2); }
  win(2, 0, 0.1, 3, 2.2, d);
  if (H > 4) { win(2, -2.6, 3.9, 1.4, 1.3, d); win(2, 2.6, 3.9, 1.4, 1.3, d); win(0, x0 + 2.2, 3.7, 1.8, 1.7, 0.02); win(0, x1 - 2.4, 3.9, 1.3, 1.3, 0.02); }
  if (kind === 0 || kind === 4) { box(P.concreteWhite, x0, 1, 2.95, 3.15, 0, 1.8); pane(L, P.glassGreen, m, x0, 1, 3.15, 4.1, 1.8); }
  // its roof: tiles on most, a flat one on the newest
  const tile = TILE[Math.floor(r() * TILE.length)];
  const e = 0.5;
  const roof = (a0: number, a1: number, c0: number, c1: number, y: number, rise: number) => {
    const [p, q, s, t] = [f(a0 - e, y, c1 + e), f(a1 + e, y, c1 + e), f(a1 + e, y, c0 - e), f(a0 - e, y, c0 - e)];
    const run = Math.min(a1 - a0, c1 - c0) / 2;
    const long = a1 - a0 > c1 - c0;
    const g0 = long ? f(a0 + run, y + rise, (c0 + c1) / 2) : f((a0 + a1) / 2, y + rise, c1 - run);
    const g1 = long ? f(a1 - run, y + rise, (c0 + c1) / 2) : f((a0 + a1) / 2, y + rise, c0 + run);
    const T = L.of(tile);
    if (long) { T.quad(p, q, g1, g0); T.tri(q, s, g1); T.quad(s, t, g0, g1); T.tri(t, p, g0); } else { T.tri(p, q, g0); T.quad(q, s, g1, g0); T.tri(s, t, g1); T.quad(t, p, g0, g1); }
    L.of(P.concreteWhite).quad(t, s, q, p);
  };
  if (kind < 4) { roof(x0, x1, z0, z1, H, 2); if (kind === 3) roof(x0 + 0.6, 0.4, z1 + 0.6, z1 + 2.2, 3.12, 1); } else { L.box(wall, f, x0, x1, H, H + 0.6, z0, z0 + 0.2); L.box(wall, f, x0, x1, H, H + 0.6, z1 - 0.2, z1); sheet(L, P.concrete, f, x0, x1, z0, z1, H + 0.06); }
  // a heater for water on the roof, a car under a light roof, trees
  L.box(P.white, f, -0.5, 0.5, H + (kind < 4 ? 1.5 : 0.3), H + (kind < 4 ? 2.1 : 0.9), -d * 0.66, -d * 0.66 + 1.3);
  L.of(P.solarGlass).quad(f(-0.9, H + (kind < 4 ? 1.25 : 0.2), -d * 0.66 + 3), f(0.9, H + (kind < 4 ? 1.25 : 0.2), -d * 0.66 + 3), f(0.9, H + (kind < 4 ? 2.3 : 1.2), -d * 0.66 + 1.4), f(-0.9, H + (kind < 4 ? 2.3 : 1.2), -d * 0.66 + 1.4));
  if (r() < 0.75) lowCar(L, (x, y, z) => f(flip * 5.5 + x, y + 0.1, 6 + z), [P.white, 0xc9ccce, 0x35506e, P.doorRed, 0x2b2f36][Math.floor(r() * 5)]);
  const grow: [LowTree, number, number, number][] = [['citrus', -flip * 6, 4.5, 3], ['street', 6, -11.4, 5], ['citrus', -5.6, -11.8, 2.8], ['olive', -flip * 6.1, 7.6, 3.4], ['palm', -6, -11, 7], ['cypress', 7, -12.6, 6], ['bush', -flip * 4, 8.6, 1]];
  for (const [kind2, x, z, h] of grow) if (r() < 0.6) { const q = f(x, 0, z); lowTree(L, kind2, q[0], 0, q[2], h * (0.85 + r() * 0.3), r()); }
}
const villas = ([[OPEN, 2001], [2001, 2026]] as const).map(([from], n): SiteProp => ({
  id: `houses-villas-${n + 1}`,
  since: from,
  solid: true,
  build(b) {
    const L = new Layers();
    for (const h of houses) {
      if ((h.year >= 2001 ? 1 : 0) !== n) continue;
      villa(L, frame(h.x, 0, h.z, h.rot), h.k);
      b.collider(10.6, 9.4, { at: [h.x - Math.sin(h.rot) * 4.6, 0, h.z - Math.cos(h.rot) * 4.6], rotY: h.rot });
    }
    L.add(b);
  },
}));

// ------------------------------------------------------------------ towers over parked cars

/** A tower of flats, 20 by 18 m, its middle at the origin: balconies on two faces, a blind stack of safe rooms on a third. */
function tower(L: Layers, f: Fr, floors: number, base: number, k: number): void {
  const r = rng(Math.floor(k * 1e5) + 7);
  const wall = [P.concreteWhite, P.shikunPlaster, mix(P.stoneCladding, P.white, 0.5)][Math.floor(r() * 3)];
  const band = [P.stoneCladding, mix(OCHRE, P.white, 0.5), P.cladGrey][Math.floor(r() * 3)];
  const H = base + floors * 3.1;
  const [a, c] = [10, 9];
  L.box(P.stoneCladding, f, -a, a, 0, base + 3.1, -c, c);
  L.box(wall, f, -a + 0.05, a - 0.05, base + 3.1, H + 1.1, -c + 0.05, c - 0.05);
  sheet(L, P.concrete, f, -a + 0.1, a - 0.1, -c + 0.1, c - 0.1, H + 1.16);
  L.box(band, f, -3.4, 3.4, H + 1.1, H + 4.4, -3, 3.6);
  for (const x of [-7.6, -5.2, 4.6, 7]) L.of(P.solarGlass).quad(f(x - 1, H + 1.5, 6.4), f(x + 1, H + 1.5, 6.4), f(x + 1, H + 2.7, 4.6), f(x - 1, H + 2.7, 4.6));
  // the lobby
  pane(L, P.glass, f, -3.4, 3.4, 0.1, 3.3, c + 0.05);
  L.box(P.cladGrey, f, -4, 4, 3.5, 3.8, c, c + 2.6);
  L.box(band, f, -1.5, 1.5, base + 3.1, H + 1.5, c - 0.1, c + 0.5);
  L.box(tint(wall, -0.05), f, a - 0.1, a + 0.8, 0, H + 1.5, -6.4, -2);
  for (let i = 0; i < floors; i++) {
    const y = base + i * 3.1;
    const s = (i % 2 ? 0.7 : -0.7) * (k < 0.5 ? 1 : 0);
    for (const x of [-6.2, 6.2]) {
      pane(L, GLASS, f, x - 2.6, x + 2.6, y + 0.15, y + 2.4, c + 0.04);
      if (i > 0) {
        L.box(P.concreteWhite, f, x + s - 2.9, x + s + 2.9, y - 0.1, y + 0.1, c, c + 1.9);
        pane(L, P.glassGreen, f, x + s - 2.9, x + s + 2.9, y + 0.1, y + 1.1, c + 1.9);
      }
    }
    const g = turn(f, 2);
    for (const x of [-7, -2.6, 2.6, 7]) pane(L, GLASS, g, x - 0.9, x + 0.9, y + 0.9, y + 2.3, c + 0.04);
    pane(L, P.cladGrey, g, -0.9, 0.9, y + 0.3, y + 2.5, c + 0.06);
    for (const q of [1, 3]) for (const x of q === 1 ? [-5.6, -0.4, 6.4] : [-6, 0, 6]) pane(L, GLASS, turn(f, q), x - 0.9, x + 0.9, y + 0.9, y + 2.3, a + 0.04);
    pane(L, P.cladGrey, turn(f, 1), 3.7, 4.7, y + 1, y + 2, a + 0.84);
  }
}
/** The deck along the garden street: its front edge at z, from x0 to x1. */
const DECK = { x0: -214, x1: -52, z0: 399, z1: 434, h: 3.4 };
const TOWERS: [number, number, number][] = [[-188, 14, 0.2], [-133, 17, 0.7], [-78, 14, 0.4]];
const deck: SiteProp = {
  id: 'towers-deck',
  since: 2006,
  solid: true,
  build(b) {
    const L = new Layers();
    const r = rng(91);
    const f = frame(0, 0, 0);
    const { x0, x1, z0, z1, h } = DECK;
    sheet(L, PAVE, f, x0 - 2, x1 + 2, z0 - 3, z1 + 5, 0.05);
    L.box(P.concrete, f, x0, x1, 0, h, z0, z1);
    L.box(P.stoneCladding, f, x0, x1, h, h + 1, z1 - 0.25, z1);
    for (const [u0, u1, v0, v1] of [[x0, x1, z0, z0 + 0.25], [x0, x0 + 0.25, z0, z1], [x1 - 0.25, x1, z0, z1]]) L.box(P.stoneCladding, f, u0, u1, h, h + 1, v0, v1);
    // the openings of the car park, and its two doors
    for (let x = x0 + 2; x < x1 - 6; x += 6) pane(L, 0x35383a, turn(f, 2), -x - 5, -x, 1.1, 2.5, -z0 + 0.04);
    for (let x = x0 + 2; x < x1 - 6; x += 6) if (TOWERS.every(([t]) => Math.abs(x + 2.5 - t) > 13)) pane(L, 0x35383a, f, x, x + 5, 1.1, 2.5, z1 + 0.04);
    // the garden on the deck
    const y = h + 0.06;
    sheet(L, PAVE, f, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, y);
    for (const [u, v] of [[-210, -201], [-175, -146], [-120, -91], [-65, -56]]) for (const [p, q] of [[402, 412], [416, 430]]) {
      L.box(P.stoneCladding, f, u, v, h, h + 0.5, p, q);
      sheet(L, LAWN, f, u + 0.2, v - 0.2, p + 0.2, q - 0.2, h + 0.56);
      for (let i = 0; i < (v - u) / 5; i++) lowTree(L, (['street', 'bush', 'olive', 'citrus'] as const)[Math.floor(r() * 4)], u + 1.6 + r() * (v - u - 3.2), h + 0.5, p + 1.6 + r() * (q - p - 3.2), 2.2 + r() * 1.6, r());
    }
    for (const [x, n, k] of TOWERS) {
      tower(L, frame(x, 0, z1 - 8.2), n, h, k);
      b.collider(20, 18, { at: [x, 0, z1 - 8.2] });
      lampAt(b, L, x + 14, z1 + 3, LED);
      lampAt(b, L, x - 14, z1 + 3, LED);
      for (const s of [-1, 1]) lowTree(L, 'street', x + s * 8, 0, z1 + 3.4, 5, r());
    }
    b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    L.add(b);
  },
};
const LATE: [number, number, number][] = [[-196, 12, 0.3], [-150, 15, 0.8], [-104, 12, 0.1], [-58, 15, 0.6]];
const lateTowers: SiteProp = {
  id: 'towers-ring',
  since: 2012,
  solid: true,
  build(b) {
    const L = new Layers();
    const r = rng(92);
    sheet(L, TAR, frame(0, 0, 0), -218, -40, 571, 606, 0.05);
    plate(L, TAR, [[-40, 584], [-1.4, 584], [0.4, 592], [-40, 592]], 0.05);
    sheet(L, PAVE, frame(0, 0, 0), -218, -40, 543.5, 571, 0.05);
    for (const [x, n, k] of LATE) {
      tower(L, frame(x, 0, 559, Math.PI), n, 0.2, k);
      b.collider(20, 18, { at: [x, 0, 559] });
      L.box(P.stoneCladding, frame(0, 0, 0), x + 13, x + 33, 0, 0.4, 549, 567);
      if (x < -60) {
        sheet(L, LAWN, frame(0, 0, 0), x + 13.2, x + 32.8, 549.2, 566.8, 0.46);
        for (let i = 0; i < 6; i++) lowTree(L, (['street', 'olive', 'palm', 'bush'] as const)[i % 4], x + 15.5 + r() * 15, 0.4, 551.5 + r() * 13, [5, 3.6, 7, 1.1][i % 4], r());
      }
    }
    // the cars behind them, half of them under roofs of solar panels
    for (let i = 0; i < 3; i++) {
      const x = -212 + i * 57;
      bays(L, frame(x, 0, 589), 20, r, 0.7);
      for (const s of [-1, 1]) lampAt(b, L, x + 25 + s * 27, 589, LED, 6);
      const T = L.of(P.solarGlass);
      T.quad([x, 2.6, 594.4], [x + 50, 2.6, 594.4], [x + 50, 3.3, 589.2], [x, 3.3, 589.2]);
      L.of(P.cladGrey).quad([x, 3.25, 589.2], [x + 50, 3.25, 589.2], [x + 50, 2.55, 594.4], [x, 2.55, 594.4]);
      for (let k = 0; k < 5; k++) L.box(P.steel, frame(x + 2 + k * 11.5, 0, 591.8), -0.1, 0.1, 0, 2.9, -0.1, 0.1);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ the park

const PARK: P2[] = [[-213, 470], [-201, 458], [-136, 452.6], [-80, 455.6], [-39, 459.4], [-32, 500], [-36, 516], [-52, 519.5], [-212, 519.5]];
const park: SiteProp = {
  id: 'park-south',
  since: 2007,
  build(b) {
    const L = new Layers();
    const r = rng(93);
    const f = frame(0, 0, 0);
    plate(L, LAWN, PARK, 0.05);
    const paths: P2[][] = [
      [[-208, 474], [-176, 480], [-140, 492], [-100, 486], [-64, 492], [-36, 505]],
      [[-136, 453], [-134, 472], [-140, 492], [-150, 519]],
      [[-60, 458], [-72, 474], [-100, 486], [-96, 519]],
      [[-176, 480], [-186, 500], [-180, 519]],
    ];
    paths.forEach((p, i) => ribbon(L, PAVE, curve(p), i ? 2.6 : 3.6, 0.1 + i * 0.045));
    // a playground under a sail, a court, a round of steps to sit on
    const play = frame(-112, 0, 468);
    L.heap(mix(P.terracotta, P.wheatRipe, 0.5), play, 0, 0, [[13, 0.12], [0, 0.13]], 18);
    for (const [x, z] of [[-9, -6], [9, -6], [9, 6], [-9, 6]]) L.box(P.steel, play, x - 0.1, x + 0.1, 0, x * z > 0 ? 5 : 3.6, z - 0.1, z + 0.1);
    for (const turned of [1, -1]) {
      const p: [number, number, number][] = [[-9, 5, -6], [-9, 3.6, 6], [9, 5, 6], [9, 3.6, -6]];
      const q = turned > 0 ? p : [...p].reverse();
      L.of(mix(P.shutterBlueLevant, P.white, 0.3)).quad(play(...q[0]), play(...q[1]), play(...q[2]), play(...q[3]));
    }
    L.box(P.doorRed, play, -5, -2.6, 1.5, 1.7, -1.2, 1.2);
    for (const [x, z] of [[-5, -1.2], [-2.6, -1.2], [-5, 1.2], [-2.6, 1.2]]) L.box(P.doorYellow, play, x - 0.07, x + 0.07, 0, 2.6, z - 0.07, z + 0.07);
    L.of(P.doorYellow).quad(play(-2.6, 1.6, 0.5), play(0.8, 0.2, 0.5), play(0.8, 0.2, -0.5), play(-2.6, 1.6, -0.5));
    for (const x of [3.4, 7]) L.box(0x35506e, play, x - 0.07, x + 0.07, 0, 2.6, -0.07, 0.07);
    L.box(0x35506e, play, 3.4, 7, 2.5, 2.62, -0.06, 0.06);
    for (const x of [4.4, 6]) { L.box(P.black, play, x - 0.25, x + 0.25, 0.5, 0.56, -0.15, 0.15); for (const s of [-0.24, 0.24]) L.box(P.steel, play, x + s - 0.015, x + s + 0.015, 0.5, 2.5, -0.015, 0.015); }
    const court = frame(-62, 0, 506);
    sheet(L, mix(0x3f6e58, P.concrete, 0.3), court, -13, 13, -7, 7, 0.08);
    for (const x of [-13, 0, 13]) sheet(L, P.white, court, x - 0.06, x + 0.06, -7, 7, 0.125);
    for (const z of [-7, 7]) sheet(L, P.white, court, -13, 13, z - 0.06, z + 0.06, 0.125);
    for (const s of [-1, 1]) { L.box(P.steel, court, s * 13.4 - 0.08, s * 13.4 + 0.08, 0, 3.3, -0.08, 0.08); L.box(P.white, court, s * 12.9 - 0.04, s * 12.9 + 0.04, 2.7, 3.8, -0.9, 0.9); }
    const ring = frame(-162, 0, 500);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) {
      const [a, c, o, u] = [Math.PI * (k / 7), Math.PI * ((k + 1) / 7), 6 + i * 1.3, 7.3 + i * 1.3];
      const p = (q: number, d: number, y: number) => ring(Math.cos(q) * d, y, Math.sin(q) * d);
      const h = 0.45 * (i + 1);
      L.of(P.stoneCladding).quad(p(a, o, h), p(a, u, h), p(c, u, h), p(c, o, h));
      L.of(tint(P.stoneCladding, -0.05)).quad(p(a, o, h - 0.45), p(a, o, h), p(c, o, h), p(c, o, h - 0.45));
      if (i === 2) L.of(LAWN).quad(p(c, u, h), p(a, u, h), p(a, u + 3, 0.05), p(c, u + 3, 0.05));
    }
    const busy: [number, number, number][] = [[-112, 468, 15], [-62, 506, 17], [-162, 502, 13]];
    const walk = paths.map((p) => curve(p));
    const inside = (x: number, z: number, m: number) => PARK.every(([ax, az], i) => { const [cx, cz] = PARK[(i + 1) % PARK.length]; return ((cx - ax) * (z - az) - (cz - az) * (x - ax)) / Math.hypot(cx - ax, cz - az) > m; });
    const trees: P2[] = [];
    for (let i = 0; i < 900 && trees.length < 90; i++) {
      const [x, z] = [-213 + r() * 184, 453 + r() * 67];
      if (!inside(x, z, 2.6) || busy.some(([u, v, q]) => Math.hypot(u - x, v - z) < q) || walk.some((p) => p.some(([u, v]) => Math.hypot(u - x, v - z) < 4)) || trees.some(([u, v]) => Math.hypot(u - x, v - z) < 6)) continue;
      trees.push([x, z]);
      const kind = (['street', 'gum', 'pine', 'olive', 'palm', 'street', 'bush'] as const)[Math.floor(r() * 7)];
      lowTree(L, kind, x, 0, z, { street: 5.5, gum: 9, pine: 7, olive: 4, palm: 8, bush: 1.2 }[kind] * (0.8 + r() * 0.4), r());
    }
    for (const p of walk) for (let i = 2; i < p.length; i += 4) {
      const [[x, z], [u, v]] = [p[i], p[i - 1]];
      const l = Math.hypot(u - x, v - z);
      const [nx, nz] = [(-(v - z) / l) * 2.6, ((u - x) / l) * 2.6];
      if (!inside(x + nx, z + nz, 1) || busy.some(([a, c, q]) => Math.hypot(a - x - nx, c - z - nz) < q - 1)) continue;
      lampAt(b, L, x + nx, z + nz, LED);
      const g = frame(x - nx, 0, z - nz, Math.atan2(nx, nz));
      if (inside(x - nx, z - nz, 1)) { L.box(P.cedarBeam, g, -0.9, 0.9, 0.38, 0.46, -0.22, 0.22); L.box(P.cedarBeam, g, -0.9, 0.9, 0.5, 0.95, -0.28, -0.22); for (const s of [-0.7, 0.7]) L.box(P.castIron, g, s - 0.05, s + 0.05, 0, 0.38, -0.2, 0.2); }
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ the supermarket and the filling station

const shops: SiteProp = {
  id: 'supermarket',
  since: OPEN + 1,
  solid: true,
  build(b) {
    const L = new Layers();
    const r = rng(94);
    const f = frame(0, 0, 0);
    sheet(L, TAR, f, 38, 128, 545, 590, 0.05);
    sheet(L, TAR, f, 79, 87, 535.3, 545, 0.05);
    sheet(L, PAVE, f, 38, 128, 590, 594, 0.1);
    L.box(P.concreteWhite, f, 48, 118, 0, 7, 594, 626);
    sheet(L, P.cladWhite ?? P.white, f, 48.2, 117.8, 594.2, 625.8, 7.06);
    L.box(P.doorRed, f, 48, 118, 5.2, 7.6, 593.6, 594.02);
    pane(L, P.glass, turn(f, 2), -96, -58, 0.1, 4, -593.9);
    for (let x = 58; x <= 96; x += 7.6) L.box(P.cladGrey, f, x - 0.1, x + 0.1, 0, 4.2, 593.75, 594);
    L.box(P.cladGrey, f, 54, 112, 4.2, 4.5, 590.4, 594);
    for (let x = 55; x < 113; x += 9.5) L.box(P.cladGrey, f, x - 0.12, x + 0.12, 0, 4.2, 590.5, 590.74);
    for (const [x, z] of [[62, 603], [80, 615], [100, 604]]) L.box(P.giSheet, f, x - 2.4, x + 2.4, 7, 8.6, z - 1.6, z + 1.6);
    for (let k = 0; k < 4; k++) L.of(P.solarGlass).quad([52, 7.3, 606 + k * 5], [114, 7.3, 606 + k * 5], [114, 8.1, 603.6 + k * 5], [52, 8.1, 603.6 + k * 5]);
    b.collider(70, 32, { at: [83, 0, 610] });
    for (const z of [558, 577]) {
      bays(L, frame(44, 0, z), 31, r, 0.62);
      for (const x of [42, 83, 123.5]) lampAt(b, L, x, z, SODIUM, 7);
      for (let x = 51.5; x < 122; x += 15) if (Math.abs(x - 83) > 3) { L.box(P.concrete, f, x - 0.7, x + 0.7, 0, 0.2, z - 0.7, z + 0.7); lowTree(L, 'street', x, 0.1, z, 4.2, r()); }
    }
    L.add(b);
  },
};
const fuel: SiteProp = {
  id: 'filling-station',
  since: OPEN + 1,
  solid: true,
  build(b) {
    const L = new Layers();
    const f = frame(252, 0, 504);
    sheet(L, TAR, f, -30, 30, -14, 20.7, 0.05);
    L.box(P.white, f, -12, 12, 5, 6, -2, 9);
    L.box(P.doorYellow, f, -12.05, 12.05, 5.3, 5.7, -2.05, 9.05);
    L.of(P.windowLit).quad(f(-11, 4.98, -1), f(11, 4.98, -1), f(11, 4.98, 8), f(-11, 4.98, 8));
    for (const x of [-7.5, 0, 7.5]) {
      L.box(P.concrete, f, x - 0.7, x + 0.7, 0, 0.2, -0.5, 7.5);
      for (const z of [0.4, 6.6]) L.box(P.steel, f, x - 0.18, x + 0.18, 0.2, 5, z - 0.18, z + 0.18);
      for (const z of [2.2, 4.8]) { L.box(P.cladGrey, f, x - 0.35, x + 0.35, 0.2, 1.9, z - 0.5, z + 0.5); L.box(P.doorYellow, f, x - 0.36, x + 0.36, 1.5, 1.92, z - 0.51, z + 0.51); }
    }
    L.box(P.concreteWhite, f, -9, 9, 0, 3.8, -13, -6.4);
    pane(L, P.glass, f, -7, 7, 0.2, 2.9, -6.35);
    L.box(P.doorYellow, f, -9.1, 9.1, 3, 3.8, -6.5, -6.3);
    L.box(P.steel, f, 24, 24.3, 0, 8, 17, 17.3);
    L.box(P.doorYellow, f, 23.2, 25.1, 4.4, 8, 16.95, 17.35);
    lowCar(L, frame(255.6, 0, 507, 0), P.white);
    lowCar(L, frame(248, 0, 506, Math.PI), 0x35506e);
    b.collider(18, 6.6, { at: [252, 0, 494.3] });
    b.light([246, 0.05, 507], 9, 0xf4f6ff);
    b.light([258, 0.05, 507], 9, 0xf4f6ff);
    L.add(b);
  },
};

/** Two rows of houses wall to wall, between the gardens of the big houses and the road, with a small green beside them. */
const terraces: SiteProp = {
  id: 'houses-terraces',
  since: 2001,
  solid: true,
  build(b) {
    const L = new Layers();
    const r = rng(96);
    plate(L, mix(P.rendzinaSoil, LAWN, 0.35), [[14, 486], [60, 484.5], [118, 487], [150, 506], [172, 522], [22, 522], [6, 508], [3, 496]], 0.03);
    for (const x0 of [32, 84]) {
      const wall = PLASTER[x0 === 32 ? 1 : 3];
      for (let i = 0; i < 6; i++) {
        const f = frame(x0 + 3.5 + i * 7, 0, 510);
        const out = i % 2 ? 0.9 : 0;
        L.box(i % 2 ? tint(wall, -0.03) : wall, f, -3.5, 3.5, 0, 6.1, -10, out);
        const T = L.of(TILE[1]);
        T.quad(f(-3.6, 6, out + 0.5), f(3.6, 6, out + 0.5), f(3.6, 8, -4.6), f(-3.6, 8, -4.6));
        T.quad(f(3.6, 6, -10.4), f(-3.6, 6, -10.4), f(-3.6, 8, -4.6), f(3.6, 8, -4.6));
        for (const s of [-1, 1]) { const v = [f(s * 3.5, 6.1, out), f(s * 3.5, 6.1, -10), f(s * 3.5, 7.95, -4.6)]; L.of(wall).tri(v[0], v[s > 0 ? 1 : 2], v[s > 0 ? 2 : 1]); }
        pane(L, P.shutterBlueLevant, f, 0.9, 1.9, 0.1, 2.2, out + 0.04);
        pane(L, GLASS, f, -2.5, -0.5, 0.9, 2.2, out + 0.04);
        pane(L, GLASS, f, -2.3, -0.7, 3.8, 5.2, out + 0.04);
        pane(L, GLASS, f, 0.8, 2.2, 3.8, 5.2, out + 0.04);
        pane(L, GLASS, turn(f, 2), -2.6, 0.4, 0.1, 2.3, 10.04);
        pane(L, GLASS, turn(f, 2), -2.4, -0.8, 3.8, 5.1, 10.04);
        pane(L, GLASS, turn(f, 2), 0.8, 2.2, 3.8, 5.1, 10.04);
        L.box(P.white, f, -0.5, 0.5, 7.4, 8.1, -6.8, -5.6);
        sheet(L, PAVE, f, -3.4, 3.4, out, 12, 0.09);
        sheet(L, LAWN, f, -3.4, 3.4, -20, -10, 0.09);
        L.box(P.stoneCladding, f, 3.42, 3.58, 0, 1.3, -20, -10);
        L.box(P.stoneCladding, f, -3.5, 3.5, 0, 1.3, -20.1, -19.94);
        if (r() < 0.8) lowCar(L, (x, y, z) => f(x - 1.6, y + 0.09, z + 7.6), [P.white, 0xc9ccce, 0x35506e, 0x8a8f92][Math.floor(r() * 4)]);
        const q = f(-1.6, 0, -16);
        if (r() < 0.7) lowTree(L, (['citrus', 'street', 'olive'] as const)[i % 3], q[0], 0, q[2], 3.4, r());
      }
      b.collider(42, 11, { at: [x0 + 21, 0, 505.4] });
    }
    for (const [x, z, k] of [[20, 486, 'gum'], [26, 500, 'street'], [14, 496, 'pine'], [136, 500, 'street'], [146, 508, 'pine'], [158, 514, 'gum'], [134, 514, 'olive'], [79, 484, 'street']] as [number, number, LowTree][]) lowTree(L, k, x, 0, z, 6, r());
    for (let x = 30; x < 180; x += 16) if ((x < 31 || x > 73) && (x < 84 || x > 127)) lampAt(b, L, x, 518, SODIUM);
    L.add(b);
  },
};
// ------------------------------------------------------------------ bus lanes and the path for bicycles

const busLanes: SiteProp = {
  id: 'bus-lanes',
  since: 2011,
  build(b) {
    const L = new Layers();
    const w = way('ring-street');
    const YELLOW = 0xe2b23a;
    for (const s of [-1, 1]) {
      for (let t = 34; t < w.length - 40; t += 6) L.of(YELLOW).quad(w.pt(t, s * 3.62 + 0.09, 0.09), w.pt(t + 6, s * 3.62 + 0.09, 0.09), w.pt(t + 6, s * 3.62 - 0.09, 0.09), w.pt(t, s * 3.62 - 0.09, 0.09));
      // a diamond in the lane every 40 m
      for (let t = 50; t < w.length - 50; t += 40) {
        const p = (u: number, v: number) => w.pt(t + u, s * 5.1 + v, 0.09);
        const [o, i] = [[p(-1.6, 0), p(0, 0.6), p(1.6, 0), p(0, -0.6)], [p(-1.1, 0), p(0, 0.4), p(1.1, 0), p(0, -0.4)]];
        for (let k = 0; k < 4; k++) L.of(P.white).quad(o[k], o[(k + 1) % 4], i[(k + 1) % 4], i[k]);
      }
      // two stops with a roof
      const q = w.line.at(s > 0 ? 150 : 210);
      const g = frame(q.x - q.tz * s * 10.2, 0, q.z + q.tx * s * 10.2, Math.atan2(q.tz * s, -q.tx * s));
      sheet(L, PAVE, g, -4, 4, -1.4, 1.2, 0.1);
      L.box(P.cladGrey, g, -2.6, 2.6, 2.4, 2.55, -1, 0.8);
      pane(L, P.glass, g, -2.5, 2.5, 0.2, 2.3, -0.9);
      pane(L, P.glass, turn(turn(g, 1), 1), -2.5, 2.5, 0.2, 2.3, 0.92);
      for (const x of [-2.5, 2.5]) L.box(P.steel, g, x - 0.06, x + 0.06, 0, 2.4, -0.95, -0.83);
      L.box(P.cedarBeam, g, -1.6, 1.6, 0.42, 0.5, -0.7, -0.3);
    }
    L.add(b);
  },
};
const cyclePath: SiteProp = {
  id: 'cycle-path',
  since: 2012,
  build(b) {
    const L = new Layers();
    const lay = (id: string, side: number, from: number, to: number, off: number) => {
      const w = way(id).line;
      const pts: P2[] = [];
      for (let t = from; t <= to; t += 8) { const q = w.at(Math.min(t, w.length)); pts.push([q.x - q.tz * off * side, q.z + q.tx * off * side]); }
      ribbon(L, TAR, pts, 2.6, 0.09);
      for (let i = 0; i + 1 < pts.length; i++) {
        const [[x, z], [u, v]] = [pts[i], pts[i + 1]];
        ribbon(L, P.white, [[x, z], [x + (u - x) * 0.3, z + (v - z) * 0.3]], 0.1, 0.135);
      }
    };
    const ring = way('ring-street');
    const link = way('link-street');
    const south = (w: typeof ring, s: number) => (w.pt(s, 1)[2] > w.pt(s, -1)[2] ? 1 : -1);
    lay('ring-street', south(ring, ring.length - 60), 90, ring.length - 26, 11.2);
    lay('link-street', south(link, 60), 4, link.length - 28, 8);
    L.add(b);
  },
};

const lamps = (since: number, until: number | undefined, light: number): SiteProp =>
  streets.extraProp(`lamps-south-${since}`, since, until, (w) => {
    for (const q of w.ways) if (/street$|^trunk|^avenue$/.test(q.id)) w.lamps(q, { age: 'modern', light, pole: P.giSheet, every: q.id === 'ring-street' ? 30 : 34, where: q.id === 'ring-street' ? 'both' : 'right', h: q.id === 'garden-street' ? 6 : 8, from: 12, to: q.length - 24 });
  });
/** Trees in the pavements' edge, where nothing else stands. */
const streetTrees: SiteProp = {
  id: 'planting-south-streets',
  since: OPEN + 1,
  build(b) {
    const L = new Layers();
    const r = rng(95);
    for (const [id, off, sides, step] of [['ring-street', 10.4, [1, -1], 12], ['trunk', 7.2, [1, -1], 13], ['trunk-south', 7.4, [1, -1], 14], ['link-street', 7.2, [1], 15], ['avenue', 7.2, [1, -1], 12]] as const) {
      const w = way(id);
      for (const s of sides) for (let t = 20; t < w.length - 32; t += step) {
        const q = w.line.at(t);
        const [x, z] = [q.x - q.tz * off * s, q.z + q.tx * off * s];
        if (way('garden-street').line.beside(x, z).past === 0 && Math.abs(way('garden-street').line.beside(x, z).off) < 11) continue;
        if (id === 'ring-street' && Math.abs(t - (s > 0 ? 150 : 210)) < 7) continue;
        if (id === 'link-street' && Math.abs(x - 252) < 32 && z < 530) continue;
        lowTree(L, id === 'trunk-south' ? 'palm' : 'street', x, 0, z, id === 'trunk-south' ? 7 : 4.6 + r(), r());
      }
    }
    L.add(b);
  },
};

export const southProps: SiteProp[] = [
  streets.prop('streets-south', OPEN),
  streets.trafficProp('cars-south-1998', OPEN, 2010, { age: '1990s', gap: 60, heavy: 0.06 }),
  streets.trafficProp('cars-south-2010', 2010, undefined, { age: 'modern', gap: 48, heavy: 0.06 }),
  lamps(OPEN, 2016, SODIUM),
  lamps(2016, undefined, LED),
  ...villas,
  deck,
  lateTowers,
  park,
  terraces,
  shops,
  fuel,
  busLanes,
  cyclePath,
  streetTrees,
];
