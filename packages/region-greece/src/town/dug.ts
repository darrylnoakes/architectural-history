import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { HILL, THEATRE, X, ground, type P2 } from './plan';
import { Layers, frame, rng, stones } from './small';

/*
 * The middle of the ancient city as it has been dug since 1896: foundations, stumps of columns and rows of seats,
 * on the ground and in the measures of the buildings that plots.ts puts there. The temple and the great spring show
 * their own last stages. Nothing here stands higher than a person but the core of the temple on the podium.
 */
const STONE = tint(P.porosStone, -0.02);
const PALE = mix(P.porosStone, P.marble, 0.35);
const CORE = mix(P.rubble, P.rendzinaSoil, 0.2);
const G = 8;
/** Low broken walls: from, to, thickness; their height changes from length to length. */
const walls = (L: Layers, l: [number, number, number, number, number?][], seed: number, h = 0.7) => {
  const r = rng(seed);
  for (const [x0, z0, x1, z1, t = 0.8] of l) {
    const D = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(D / 3.2));
    const f = frame(x0, ground(x0, z0), z0, Math.atan2(-(z1 - z0), x1 - x0));
    for (let i = 0; i < n; i++) {
      const k = r();
      if (k < 0.12) continue;
      L.box(tint(STONE, (r() - 0.5) * 0.06), f, (i * D) / n, ((i + 1) * D) / n - 0.05, -0.2, 0.2 + h * k * k * 1.3, -t / 2, t / 2);
    }
  }
};
const stump = (L: Layers, x: number, z: number, r: number, h: number, y = ground(x, z)) => {
  L.box(PALE, frame(x, y, z), -r * 1.25, r * 1.25, 0, 0.18, -r * 1.25, r * 1.25);
  if (h > 0) L.heap(PALE, frame(x, y + 0.18, z), 0, 0, [[r, 0], [r * 0.95, h], [0, h]], 9);
};
const forum = (b: Builder) => {
  const [L, r] = [new Layers(), rng(5)];
  // the long stoa: its step, the stumps of its columns, the row of shops behind
  const [x0, x1] = [-45, 35];
  L.box(STONE, frame(0, G, 0), x0, x1, 0, 0.22, 193, 194.6);
  for (let i = 0; i < 33; i++) stump(L, x0 + 1 + i * 2.44, 193.8, 0.42, r() < 0.35 ? 0 : 0.3 + r() * r() * 1.8, G + 0.22);
  walls(L, [[x0, 194, x0, 218], [x1, 194, x1, 218], [x0, 218, x1, 218], [x0, 206, x1, 206], ...Array.from({ length: 11 }, (_, i): [number, number, number, number] => [x0 + 6.7 * (i + 1), 206, x0 + 6.7 * (i + 1), 218])], 3);
  // the hall at the forum's east end, and the arch over the road
  walls(L, [[76, 142, 108, 142, 1.2], [108, 142, 108, 178, 1.2], [108, 178, 76, 178, 1.2], [76, 178, 76, 142, 1.2], [82, 148, 102, 148], [102, 148, 102, 172], [82, 172, 102, 172]], 4, 1);
  walls(L, [[-10, 122, -4, 122, 5], [4, 122, 10, 122, 5]], 6, 1.1);
  // the core of the temple on its podium, with three of its columns set up again
  L.box(CORE, frame(0, G, 0), -136, -100, 0, 1.7, 151, 169);
  L.box(tint(CORE, -0.03), frame(0, G, 0), -133, -106, 1.7, 2.4, 153, 167);
  L.box(CORE, frame(0, G, 0), -100, -92, 0, 0.8, 152, 168);
  for (const z of [156, 159.4, 162.8]) {
    L.box(PALE, frame(-101.6, G + 1.7, z), -0.75, 0.75, 0, 0.35, -0.75, 0.75);
    L.heap(PALE, frame(-101.6, G + 2.05, z), 0, 0, [[0.56, 0], [0.48, 6.6], [0.75, 7.5], [0, 7.5]], 10);
  }
  L.box(PALE, frame(-101.6, G + 9.55, 159.4), -0.6, 0.6, 0, 0.8, -4.1, 4.1);
  // walls of the bath by the road
  walls(L, [[14, 44, 38, 44, 1.2], [38, 44, 38, 70, 1.2], [14, 70, 38, 70, 1.2], [14, 44, 14, 70, 1.2], [14, 57, 30, 57], [26, 57, 26, 70]], 9, 1.5);
  L.add(b);
};
const road = (b: Builder) => {
  // slabs of the road to the harbour, with a raised way on each side
  const [L, r] = [new Layers(), rng(7)];
  const cols = [tint(P.limestone, 0.02), tint(P.limestone, -0.03), P.limestoneWarm];
  for (let z = 38; z < 117; z += 1.6) for (let x = -3.4; x < 3.3; x += 1.7) {
    const k = r();
    if (k > 0.05) L.box(cols[Math.floor(k * 3) % 3], frame(X.harbour, ground(x, z), z), x + 0.03, x + 1.66, 0, 0.05 + k * 0.03, 0.03, 1.56);
  }
  for (const s of [-1, 1]) for (let z = 40; z < 116; z += 4) {
    L.box(STONE, frame(X.harbour, G, z), s * 4.6 - 1, s * 4.6 + 1, 0, 0.32, 0, 3.9);
    if (r() < 0.6) stump(L, s * 5.1, z + 2, 0.32, r() * r() * 2.6, G + 0.32);
  }
  L.add(b);
};
/** Half rings of broken seats round a floor, open to the north. */
const seats = (L: Layers, cx: number, cz: number, radii: number[], rise: (r: number) => number, whole: number, seed: number) => {
  const r = rng(seed);
  radii.forEach((R, i) => {
    const n = Math.round(R * 1.1);
    for (let k = 0; k < n; k++) {
      const a = -0.05 + ((k + 0.5) / n) * (Math.PI + 0.1);
      if (r() > whole - i * 0.05) continue;
      const [x, z] = [cx + Math.cos(a) * R, cz + Math.sin(a) * R];
      L.box(tint(STONE, (r() - 0.5) * 0.07), frame(x, ground(x, z), z, -a + Math.PI / 2), (-R * Math.PI) / n / 2, (R * Math.PI) / n / 2 - 0.06, -0.3, rise(R), -0.45, 0.45);
    }
  });
};
const theatre = (b: Builder) => {
  const L = new Layers();
  const [x, z] = [THEATRE.x, THEATRE.z];
  seats(L, x, z + 2, [13, 15.4, 17.8, 20.2, 24, 26.4, 28.8, 31.2, 33.6], (R) => 0.35 + (R - 13) * 0.02, 0.82, 11);
  walls(L, [[x - 21, z - 9, x + 21, z - 9, 1.3], [x - 21, z - 16, x + 21, z - 16, 1.3], [x - 21, z - 16, x - 21, z - 9], [x + 21, z - 16, x + 21, z - 9], [x - 7, z - 16, x - 7, z - 9], [x + 7, z - 16, x + 7, z - 9]], 12, 0.9);
  L.add(b);
};
const odeion = (b: Builder) => {
  const L = new Layers();
  const x = THEATRE.x;
  // the hall for music, south of the theatre
  seats(L, x, 104, [8, 10, 12, 15, 17.4, 19.8], () => 0.4, 0.7, 13);
  walls(L, [[x - 24, 100, x + 24, 100, 1.2], [x - 24, 93, x + 24, 93, 1.2], [x - 24, 93, x - 24, 100], [x + 24, 93, x + 24, 100]], 14, 1);
  L.add(b);
};
/** Blocks set out in rows by the diggers, a hut, and a low fence of posts and wire round the ground. */
const works = (b: Builder) => {
  const [L, r] = [new Layers(), rng(15)];
  for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) if (r() < 0.8) L.box(tint(PALE, (r() - 0.5) * 0.06), frame(48 + k * 2, G, 178 + i * 2.2, r() * 0.15), 0, 1.1 + r() * 0.5, 0, 0.3 + r() * 0.4, 0, 0.8);
  for (const [x, z] of [[-20, 150], [16, 150], [52, 150], [-60, 184], [-66, 128]] as P2[]) stones(L, frame(x, G, z, x), 1.1, PALE);
  L.add(b);
};
/** The dug ground round the temple: single blocks lying where they fell. */
const hill = (b: Builder) => {
  const [L, r] = [new Layers(), rng(19)];
  for (let i = 0; i < 26; i++) {
    const [x, z] = [HILL.x - 40 + r() * 80, HILL.z + (r() < 0.5 ? -1 : 1) * (18 + r() * 5)];
    L.box(tint(STONE, (r() - 0.5) * 0.06), frame(x, ground(x, z) - 0.1, z, r() * 3), -0.6, 0.6, 0, 0.55, -0.4, 0.4);
  }
  L.add(b);
};
export const dugProps: SiteProp[] = [
  { id: 'dug-road', since: 1900, build: road },
  { id: 'dug-hill', since: 1898, build: hill },
  { id: 'dug-forum', since: 1902, build: forum },
  { id: 'dug-blocks', since: 1902, build: works },
  { id: 'dug-theatre', since: 1928, build: theatre },
  { id: 'dug-odeion', since: 1928, build: odeion },
  // (the same seats lie open in the empty century, between the Greek theatre and the Roman one)
  { id: 'old-theatre', since: -138, until: 20, build: theatre },
];
