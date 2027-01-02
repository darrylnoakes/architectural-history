import './fill';
import './places';
import type { SiteProp } from '@ah/kit';
import { Z, X, CORNICHE, ISLAND, bankZ, desertEdge, farZ, fertile, ground, mound, shoreN, shoreS, wet } from './plan';
import { Layers, frame } from './small';
import { freeIn, rng, soft } from './taken';
import { tree, type Tree } from './trees';

/*
 * The trees of the plain: belts of date palms along both banks and round the villages, clumps and single palms at the
 * corners of the fields, acacias and tamarisks by the canal and along the desert's edge, and the trees that the state set
 * out along its roads and canals from the 1820s.
 *
 * Each tree has a fixed place and the years in which it may stand there. It is left out of an age in which its ground is
 * taken or its grove has thinned, and all trees with the same years are one prop: so most of them stand still while the ages pass.
 */
const END = 2026;
/** The ages between which the groves thin or thicken, and the share of them that stands. */
const AGES: [number, number][] = [[-3500, 0.55], [-2900, 0.72], [-1550, 0.8], [100, 0.85], [640, 0.85], [1100, 0.9], [1700, 1], [1835, 1], [1900, 1], [1930, 0.96], [1956, 0.92], [1975, 0.82], [1990, 0.7], [2007, 0.62]];
interface Spot {
  kind: Tree;
  x: number;
  z: number;
  h: number;
  k: number;
  since: number;
  until: number;
}
const spots: Spot[] = [];
const r = rng(431);
const HEIGHT: Record<Tree, number> = { palm: 11, acacia: 7, bush: 3, fig: 9, lebbek: 9, casuarina: 14, gum: 15, ficus: 5.5, banana: 3, citrus: 4 };
const set = (kind: Tree, x: number, z: number, since = -3500, until = END) => spots.push({ kind, x, z, h: HEIGHT[kind] * (0.72 + r() * 0.5), k: r(), since, until });
/** So many trees about a point, spread over an ellipse, denser in the middle. */
const clump = (x: number, z: number, n: number, w: number, d: number, kind: Tree = 'palm', since?: number, until?: number) => {
  for (let i = 0; i < n; i++) {
    const [a, q] = [r() * 6.283, Math.sqrt(r()) * 0.9 + 0.1];
    set(kind, x + Math.cos(a) * q * w, z + Math.sin(a) * q * d, since, until);
  }
};

// belts of palms on the banks, thick in places and broken in others
for (const [line, side] of [[shoreS, 1], [shoreN, -1]] as const)
  for (let x = -640; x < 900; x += 5.5) {
    const dense = Math.sin(x / 71 + side * 2) + 0.6 * Math.sin(x / 23 + side);
    if (r() > 0.42 + 0.42 * dense) continue;
    const off = 7 + r() * r() * (side > 0 ? 24 : 32);
    set(r() < 0.08 ? 'fig' : r() < 0.08 ? 'acacia' : 'palm', x + r() * 7, line(x) + side * off);
  }
// the island: palms at its two ends and in its hedgerows
for (const [u, v, n, w, d] of [[-0.36, 0, 9, 17, 8], [0.36, 0.05, 8, 15, 8], [0, -0.28, 6, 30, 3], [0.05, 0.3, 5, 34, 3]] as const) clump(ISLAND.x + u * ISLAND.l, ISLAND.z + v * ISLAND.w, n, w, d);
// the villages on their mounds: a grove round each
export const VILLAGES: [number, number][] = [[-600, -24], [600, -8], [-548, -470]];
for (const [x, z] of VILLAGES) for (let i = 0; i < 40; i++) {
  const a = (i / 40) * 6.283 + r() * 0.3;
  set(r() < 0.1 ? 'fig' : 'palm', x + Math.cos(a) * (34 + r() * 15), z + Math.sin(a) * (27 + r() * 13), -2900);
}
// a few thick groves, as round every old village and behind the landing
for (const [x, z, n, w, d] of [[-176, -232, 22, 30, 11], [-420, -222, 26, 34, 12], [392, -196, 16, 26, 10], [620, -262, 30, 40, 22], [-560, -190, 20, 34, 10], [-360, -500, 30, 44, 18], [60, -540, 34, 60, 16], [330, -545, 26, 50, 16], [560, -505, 26, 44, 16], [-260, -60, 22, 30, 18], [-420, -2, 16, 26, 14], [420, 20, 14, 20, 22], [860, -130, 18, 40, 16]] as const) clump(x, z, n, w, d);
clump(-160, farZ(-160) - 20, 10, 24, 11);
clump(-150, -530, 9, 16, 18);
clump(-60, -505, 9, 22, 22);
// in the fields: clumps of three to seven by a well or a dike, and trees alone
for (let i = 0; i < 90; i++) {
  const [x, z] = [-650 + r() * 1520, i % 4 === 0 ? -610 + r() * 130 : -228 + r() * 360];
  const kind: Tree = r() < 0.72 ? 'palm' : r() < 0.5 ? 'fig' : 'acacia';
  if (kind === 'palm') clump(x, z, 2 + Math.floor(r() * 5), 7, 6, kind);
  else set(kind, x, z);
}
// orchards of oranges and bananas in the shelter of palms came with the pumps (typical choice)
for (const [x, z] of [[-196, -222], [392, -214], [590, -214]] as const) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) set(i % 5 < 3 ? 'citrus' : 'banana', x + i * 4.4, z + j * 4.2, 1900);
// under the mound, on the silted harbour's edge, and inside the town's western gardens
for (const [x, z, n, w, d] of [[-20, -150, 5, 14, 5], [-130, -134, 6, 18, 9], [232, -134, 6, 12, 20], [-188, -120, 6, 10, 24], [-190, 60, 6, 6, 26], [224, 30, 5, 7, 40], [20, 113, 7, 60, 6], [150, 113, 7, 40, 6], [-90, 113, 7, 40, 6]] as const) clump(x, z, n, w, d);
// tamarisks and acacias where the sand begins
for (let x = -640; x < 900; x += 16) if (r() < 0.62) set(r() < 0.66 ? 'bush' : r() < 0.5 ? 'acacia' : 'palm', x + r() * 12, desertEdge(x) + (r() - 0.62) * 15);
// along the canal: acacia and tamarisk, and from about 1900 rows of casuarina and gum on the trunk canal's banks
for (let x = -640; x < 890; x += 21) {
  if (r() < 0.55) set(r() < 0.5 ? 'acacia' : r() < 0.5 ? 'bush' : 'palm', x + r() * 13, Z.canal - 16 - r() * 3, -2900);
}
for (let x = -630; x < 500; x += 12.5) if (Math.sin(x / 90 + 1) > -0.45) set(x % 50 < 25 ? 'casuarina' : 'gum', x + r() * 2, Z.canal - 15.6, 1930);
// lebbek along the state's first avenue and its roads, and clipped ficus along the promenade
const line = (pts: [number, number][], gap: number, off: number, kind: Tree, since: number, until = END) => {
  let at = gap / 2;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const [ux, uz] = [(bx - ax) / L, (bz - az) / L];
    for (; at < L; at += gap) for (const s of [-1, 1]) set(kind, ax + ux * at - uz * off * s, az + uz * at + ux * off * s, since, until);
    at -= L;
  }
};
line([[X.avenue, bankZ(X.avenue)], [X.avenue, 92]], 19, 7.2, 'lebbek', 1835);
line(CORNICHE.filter(([x]) => x > -240 && x < 455), 23, 7.2, 'lebbek', 1900, 1956);
line(CORNICHE.filter(([x]) => x > -240 && x < 455), 17, 7.2, 'ficus', 1956);
line([[X.second, -160], [X.second, 92]], 26, 7.2, 'ficus', 1900);
line([[80, Z.railStreet], [450, Z.railStreet]], 27, 7.4, 'lebbek', 1900);

const groups = new Map<string, Spot[]>();
{
  const opens = AGES.map(([a], i) => freeIn(a, AGES[i + 1]?.[0] ?? END));
  for (const t of spots) {
    const street = t.kind === 'ficus' || t.kind === 'lebbek';
    if (wet(t.x, t.z) < 4 || (t.kind !== 'bush' && !street && fertile(t.x, t.z) < 0.35 && mound(t.x, t.z) < 0.9)) continue;
    // (the share is asked of a number of the tree's own, so the same trees go first wherever they stand)
    const k = (t.k * 7.77) % 1;
    const need = t.kind === 'palm' || t.kind === 'bush' ? 2 : t.kind === 'fig' || street ? 1.1 : 1.8;
    const stands = AGES.map(([a, share], i) => a >= t.since && (AGES[i + 1]?.[0] ?? END) <= t.until && (street || k < share) && opens[i](t.x, t.z, need));
    for (let i = 0; i < AGES.length; i++) {
      if (!stands[i] || (i && stands[i - 1])) continue;
      let j = i;
      while (j + 1 < AGES.length && stands[j + 1]) j++;
      const [a, c] = [AGES[i][0], AGES[j + 1]?.[0] ?? END];
      const key = `${a}:${c}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(t);
      soft(t.x, t.z, 0.8, a, c);
    }
  }
}
export const groveProps: SiteProp[] = [...groups].map(([key, list]) => {
  const [a, c] = key.split(':').map(Number);
  const p: SiteProp = {
    id: `trees-${a}-${c}`,
    build(b) {
      const L = new Layers();
      for (const t of list) tree(L, frame(t.x, ground(t.x, t.z) - 0.05, t.z), 0, 0, t.h, t.kind, t.k);
      L.add(b);
    },
  };
  if (a > -3500) p.since = a;
  if (c < END) p.until = c;
  return p;
});
