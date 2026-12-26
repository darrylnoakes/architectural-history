import { P, banyan, bullockCart, charpoy, cow, mix, neem, tint, type Builder, type SiteProp } from '@ah/kit';
import { person } from '../lineages/bridge/shared';
import { buffalo, stack } from '../lineages/farm/shared';
import { plots } from '../plots';
import { S, W } from './plan';
import { Layers, awning, bed, fence, frame, goat, hedge, pots, type Bed } from './small';
import { free, near, reserve, rng } from './taken';

/*
 * The open ground of the second town before it is built up, 1262 to 1640: the qasba of the sultans was
 * mud houses with gardens and cattle between them. The house sites of the five lanes that have no house
 * yet are each a kitchen garden, a cattle pen, a well under a tree, a few fruit trees or a yard of straw,
 * and change with the years; a site goes when a house comes (nothing here has its own list of places:
 * it follows plots.ts). Five larger pieces have places of their own: the weekly market on the open
 * ground before the old mosque, the potters' kiln, the threshing floor, the cattle yard and the brick yard.
 *
 * All of it is reserved in taken.ts, so the fields, trees and strewn things keep off.
 */
const flat = { jitter: false } as const;
const prop = (id: string, since: number, until: number, build: (b: Builder) => void): SiteProp => ({ id, since, until, build: (b) => build(b) });
const TROD = mix(P.earth, P.gobarPlaster, 0.4);

// ------------------------------------------------------------------ the larger pieces

/** Mud platforms, awnings and heaps of goods round a great tree: empty six days in the week, but this is the seventh. */
function market(b: Builder): void {
  const L = new Layers();
  const [cx, cz] = [-25, -203];
  L.box(TROD, frame(cx, 0, cz), -19, 19, -0.05, 0.05, -21, 21);
  banyan(b, 10.5, [cx, 0, cz], { seed: 31, platform: 'round' });
  const cloth = [P.cream, mix(P.thatch, P.reed, 0.5), P.saffron, mix(P.thatch, P.reed, 0.5), P.cream, P.sindoor];
  const goods = [P.wheatRipe, P.mustardField, P.sindoor, P.leaf, P.terracotta, P.cream];
  [[-12, -15, S], [-4, -16, S], [5, -15.5, S], [13, -13, W], [14, -3, W], [-14, 14, 0.2], [-5, 16, Math.PI], [5, 15.5, Math.PI], [13, 12, W]].forEach(([x, z, a], i) => {
    const f = frame(cx + x, 0, cz + z, a);
    L.box(P.mudWall, f, -1.9, 1.9, 0, 0.4, -1.4, 1.2);
    if (i % 3 !== 2) awning(L, f, 3.6, 2.6, cloth[i % 6]);
    for (let k = 0; k < 4; k++) L.box(goods[(i + k * 2) % 6], f, -1.6 + k * 0.85, -1 + k * 0.85, 0.4, 0.66 + ((i + k) % 3) * 0.12, 0.1, 0.8);
    if (i === 4 || i === 7) pots(L, f, -1.7, 1.7, 6, 2);
  });
  [[-15, -4, 1.4], [-15.5, 1, 1.7], [-14.6, 5, 1.2]].forEach(([x, z, a], i) => (i === 1 ? cow(b, [cx + x, 0, cz + z], a) : bullockCart(b, [cx + x, 0, cz + z], a, { team: false, load: i ? P.thatch : undefined })));
  for (let i = 0; i < 6; i++) goat(L, cx + 8 + (i % 3) * 1.1, 0.05, cz + 4 + (i >> 1) * 1.2, i * 1.3, [P.bark, P.cream, P.oakDark][i % 3]);
  L.add(b);
  [[-10, -12, 0], [-3, -13, 0.4], [10.5, -8, 1.5], [7, 11, 3], [-4, 12.5, 2.8], [9.5, 8, 1.2]].forEach(([x, z, a], i) => person(b, [cx + x, 0.05, cz + z], a, { cloth: [P.white, P.saffron, P.cream][i % 3], top: i % 2 ? P.white : undefined, load: i % 3 === 1 ? P.terracotta : undefined }));
}
/** The potters' yard at the edge of the houses: an open kiln of mud with its stoke hole, pots drying, clay and fuel. */
function kiln(b: Builder): void {
  const L = new Layers();
  const f = frame(150, 0, -200);
  L.box(TROD, f, -14, 14, -0.05, 0.05, -8.5, 8.5);
  for (const [x, z, r] of [[-8, -2.5, 2.4], [-2.4, -3.4, 1.8]]) {
    b.lathe([[r * 1.15, 0], [r, 1.1], [r * 0.86, 1.5], [r * 0.7, 1.5], [r * 0.7, 1.15], [0.01, 1.35]], mix(P.mudWall, P.rajBrick, 0.35), { at: [150 + x, 0, -200 + z], segs: 11, ...flat });
    L.box(P.oakDark, f, x - 0.4, x + 0.4, 0, 0.7, z + r * 0.98, z + r * 1.14);
    L.box(P.dungFloor, f, x - 0.9, x + 0.9, 0, 0.12, z + r * 1.1, z + r * 1.1 + 1.6);
  }
  pots(L, f, 1.5, -6.6, 11, 5);
  pots(L, f, -6, 4.2, 12, 4, 0.66, tint(P.mudWall, -0.03));
  L.box(P.mudWall, f, 9.4, 13.4, 0, 2.1, -7.6, -4.2);
  L.box(P.thatch, f, 9, 13.8, 2.1, 2.4, -8, -2.4);
  for (const x of [9.4, 13.2]) L.box(P.oakDark, f, x, x + 0.16, 0, 2.1, -2.7, -2.5);
  b.cyl(0.55, 0.12, P.oak, { at: [160.6, 0.35, -201], segs: 10, ...flat });
  b.blob(1.5, mix(P.earth, P.mud, 0.3), { at: [157, 0, -195.6], stretch: [1.4, 0.6, 1], detail: 1 });
  for (let i = 0; i < 4; i++) L.box(i % 2 ? P.oak : P.bark, f, -13.4, -10.4, i * 0.35, i * 0.35 + 0.3, 2 + i * 0.15, 5 - i * 0.15);
  L.add(b);
  person(b, [159.6, 0.05, -200.4], -1.2, { sit: true, cloth: P.white });
  person(b, [146.5, 0.05, -193.6], 2.6, { cloth: P.saffron, load: P.terracotta });
}
/** A round floor of beaten earth and dung where the bullocks tread out the corn, with the straw stacked round it. */
function threshing(b: Builder): void {
  const L = new Layers();
  const [x, z] = [150, -142];
  b.cyl(6.2, 0.09, P.gobarPlaster, { at: [x, 0, z], segs: 18, ...flat });
  b.cyl(3.6, 0.35, P.wheatRipe, { at: [x, 0.05, z], segs: 11, rTop: 3.1, ...flat });
  b.cyl(0.09, 2.2, P.oakDark, { at: [x, 0, z], segs: 5, ...flat });
  for (const e of [0, 1]) cow(b, [x - 2.1 - e * 0.95, 0.4, z + 0.3], 0.1, { color: e ? 0xc4b49c : 0xddd6c8 });
  b.cone(1.3, 1, P.wheatRipe, { at: [x + 5.6, 0.06, z + 3.4], segs: 9, ...flat });
  for (const [dx, dz, r] of [[-9.6, -5.4, 1.7], [-10, 0, 1.5], [9.4, -5, 1.8], [10.2, 0.4, 1.4]]) stack(b, [x + dx, 0, z + dz], r, 2.9, mix(P.thatch, P.grassDry, 0.25));
  bullockCart(b, [x + 9.5, 0, z + 5.6], -0.6, { team: false, load: P.wheatRipe });
  L.box(P.bamboo, frame(x - 5, 0, z + 5.8, 0.4), -1.3, 1.3, 0, 0.1, -0.5, 0.5);
  L.add(b);
  person(b, [x - 1.8, 0.4, z - 2.2], 0.2, { cloth: P.white, pole: 1.6 });
  person(b, [x + 4, 0.06, z + 4.4], 1, { cloth: P.cream });
}
/** Cattle brought in for the night, and the herdsman's shelter. */
function cattleYard(b: Builder): void {
  const L = new Layers();
  const [x, z] = [150, -94];
  const f = frame(x, 0, z);
  L.box(TROD, f, -11, 11, -0.05, 0.05, -8, 8);
  hedge(L, f, 22, 16, 1.1);
  L.box(P.mudWall, f, -9.6, -4.6, 0, 1.9, -7, -4.4);
  L.box(P.thatch, f, -10, -4.2, 1.9, 2.2, -7.4, -2.8);
  L.box(P.mudWall, f, 1, 7, 0, 0.55, -6.6, -5.8);
  for (let i = 0; i < 7; i++) goat(L, x - 7 + (i % 4) * 1.3, 0.05, z + 2.5 + (i >> 2) * 1.6, i * 0.9, [P.bark, P.cream, P.oakDark, P.oak][i % 4]);
  L.add(b);
  for (let i = 0; i < 3; i++) buffalo(b, [x + 1.8 + i * 2, 0.05, z - 4], Math.PI + 0.1 * i, i === 2);
  cow(b, [x + 6, 0, z + 2], 2.2, { lying: true });
  cow(b, [x + 2.4, 0, z + 4], 0.7);
  person(b, [x - 3, 0.05, z - 1], 0.5, { cloth: P.white, pole: 1.7 });
}
/** Old bricks from the mound, cleaned and stacked for sale to whoever is building in brick. */
function brickYard(b: Builder): void {
  const L = new Layers();
  const f = frame(88, 0, -296);
  L.box(TROD, f, -13, 13, -0.05, 0.05, -8, 8);
  const old = mix(P.rajBrick, P.earth, 0.25);
  for (let i = 0; i < 9; i++) L.box(i % 3 ? old : tint(old, 0.05), f, -12 + (i % 5) * 4.4, -9.4 + (i % 5) * 4.4, 0, 0.7 + ((i * 5) % 4) * 0.25, i < 5 ? -6.6 : 0.4, i < 5 ? -5 : 2);
  L.add(b);
  b.blob(2, mix(old, P.earth, 0.4), { at: [98, 0, -292], stretch: [1.3, 0.5, 1], detail: 1 });
  bullockCart(b, [80, 0, -290.8], 1.4, { team: true, load: old });
  neem(b, 7, [75.6, 0, -290.4], { seed: 4 });
}
const PIECES: [string, number, number, number, number, number, number, (b: Builder) => void][] = [
  // id, x, z, width, depth, since, until
  ['market', -25, -203, 39, 43, 1290, 1655, market],
  ['kiln', 150, -200, 29, 18, 1335, 1640, kiln],
  ['threshing-floor', 150, -142, 25, 16, 1380, 1600, threshing],
  ['cattle-yard', 150, -94, 23, 17, 1300, 1600, cattleYard],
  ['brick-yard', 88, -296, 27, 17, 1400, 1598, brickYard],
];
for (const [, x, z, w, d, since, until] of PIECES) reserve(x, z, w, d, 0, since, until);

// ------------------------------------------------------------------ the house sites that wait for a house

type Use = 'garden' | 'pen' | 'well' | 'orchard' | 'straw';
const USES: Use[] = ['garden', 'orchard', 'garden', 'pen', 'garden', 'well', 'garden', 'straw', 'garden', 'orchard'];
interface Site {
  x: number;
  z: number;
  rotY: number;
  n: number;
}
/** Every house site of the five lanes, once. */
const sites: Site[] = [];
for (const p of plots) if (/^l[1-5][ns][abcd]-\d+$/.test(p.id)) sites.push({ x: p.x, z: p.z, rotY: p.rotY, n: p.seed });
const [GW, GD] = [8, 14];

function use(b: Builder, L: Layers, s: Site, kind: Use): void {
  const f = frame(s.x, 0, s.z, s.rotY);
  const at = (x: number, z: number, y = 0) => f(x, y, z);
  const k = s.n;
  if (kind === 'garden') {
    const rows: Bed[] = ['greens', 'aubergine', 'mustard', 'gram', 'plough', 'greens', 'wheat', 'stubble'];
    const n = 3 + (k % 2);
    for (let i = 0; i < n; i++) bed(L, f, -3.3, 3.3, -6.4 + (i * 11.4) / n, -6.7 + ((i + 1) * 11.4) / n, rows[(k + i * 3) % rows.length]);
    if (k % 3) hedge(L, f, GW, GD, 0.7);
    if (k % 4 === 1) b.tree(3.4, { kind: 'bush', at: at(2.6, 5.8), color: P.leaf });
  } else if (kind === 'pen') {
    L.box(TROD, f, -3.8, 3.8, -0.05, 0.04, -6.8, 6.8);
    for (const [a, c] of [[[-3.8, -6.8], [3.8, -6.8]], [[3.8, -6.8], [3.8, 5]], [[-3.8, 5], [-3.8, -6.8]]] as [[number, number], [number, number]][]) {
      const [p, q] = [at(a[0], a[1]), at(c[0], c[1])];
      fence(L, [p[0], p[2]], [q[0], q[2]], 0, { step: 2.6, h: 1.25, t: 0.14, rails: [0.55, 1.05], r: 0.05, post: P.oakDark, rail: P.bamboo });
    }
    cow(b, at(-1.6, -2), s.rotY + 0.4, { lying: k % 2 === 0 });
    buffalo(b, at(1.6, -3.4), s.rotY + 2.6, k % 3 === 0);
    goat(L, ...at(0.4, 2), s.rotY, P.bark);
    goat(L, ...at(1.8, 3), s.rotY + 1.6, P.cream);
    L.box(P.dungFloor, f, -3.2, -1.4, 0, 0.5, 2, 4);
  } else if (kind === 'well') {
    L.box(TROD, f, -3.6, 3.6, -0.05, 0.05, -4, 6.6);
    b.cyl(1.25, 0.75, P.lakhauri, { at: at(0.6, 1), segs: 12, ...flat });
    b.cyl(0.92, 0.05, P.windowDark, { at: at(0.6, 1, 0.74), segs: 12, ...flat });
    for (const e of [-1, 1]) L.box(P.oak, f, 0.52 + e * 1.15, 0.68 + e * 1.15, 0, 2, 0.92, 1.08);
    L.box(P.oak, f, -0.7, 1.9, 2, 2.14, 0.93, 1.07);
    L.box(P.lakhauri, f, -3.2, -1.6, 0, 0.45, 0, 2.6);
    neem(b, 6.5, at(-1.4, -3.8), { seed: k % 9 });
    person(b, at(2.4, 2.6), s.rotY + 2, { cloth: P.saffron, load: P.terracotta });
  } else if (kind === 'orchard') {
    [[-1.9, -4.6], [2, -3], [-1.6, 0.6], [2.1, 2.8]].forEach(([x, z], i) => {
      const [h, w] = [3.6 + ((k + i) % 3) * 0.6, 1.5 + ((k * 3 + i) % 3) * 0.2];
      b.cyl(0.14, h * 0.5, P.bark, { at: at(x, z), segs: 4, ...flat });
      b.lathe([[w * 0.4, 0], [w, h * 0.22], [w * 0.8, h * 0.5], [0.01, h * 0.66]], mix(P.leafDark, P.leaf, ((k + i) % 3) * 0.25), { at: at(x, z, h * 0.36), segs: 7, ...flat });
    });
    if (k % 2) charpoy(b, at(0, 5.4), s.rotY + 0.5);
  } else {
    stack(b, at(-1.7, -4), 1.6, 2.8, mix(P.thatch, P.grassDry, 0.3));
    stack(b, at(1.9, -1.6), 1.3, 2.3, P.thatch);
    for (let i = 0; i < 5; i++) L.box(0x8a7656, f, -3 + i * 1.25, -2 + i * 1.25, 0, 0.5 + (i % 3) * 0.2, 2.4, 3.4);
    bullockCart(b, at(-0.6, 5.4), s.rotY + 1.5, { team: false });
  }
}
/** Is a whole site open all through these years? */
const open = (s: Site, from: number, to: number): boolean => {
  const f = frame(s.x, 0, s.z, s.rotY);
  for (const x of [-3, 0, 3]) for (const z of [-6, -2, 2, 6]) {
    const p = f(x, 0, z);
    if (!free(p[0], p[2], 1.1, from, to)) return false;
  }
  return true;
};
const AGES = [1262, 1345, 1440, 1545, 1600, 1640];
/** How large a share of the open sites by the houses is in use in each age. */
const SHARE = [0.85, 0.9, 0.9, 0.5, 0.6];
const gardens = AGES.slice(0, -1).map((from, i): SiteProp => {
  const to = AGES[i + 1];
  const r = rng(140 + i);
  const list: [Site, Use][] = [];
  for (const s of sites) {
    const luck = r();
    if (luck > SHARE[i] || !open(s, from, to)) continue;
    // the last ages fill the lanes to the bank road; before it only the ground beside a house is used
    if (i < 3 && !near(s.x, s.z, 19, from, from + 20)) continue;
    list.push([s, USES[(s.n + i * 3) % USES.length]]);
  }
  for (const [s] of list) reserve(s.x, s.z, GW + 0.2, GD + 0.2, s.rotY, from, to);
  return prop(`qasba-gardens-${i + 1}`, from, to, (b) => {
    const L = new Layers();
    for (const [s, kind] of list) use(b, L, s, kind);
    L.add(b);
  });
});

export const qasbaProps: SiteProp[] = [...gardens, ...PIECES.map(([id, , , , , since, until, build]) => prop(`qasba-${id}`, since, until, build))];
