import { FieldPattern, plantings, riverField, type SiteProp, type SmallTree } from '@ah/kit';
import { KNOLL, RIVER, riverDist, type P2 } from './plan';
import { Layers, rng, roughHedge } from './small';
import { openSpans, streetNear } from './taken';
import './houses';

/*
 * The trees and hedges of the country and the town, every one planted here. Each tree has its own years: it goes
 * when its wood is felled or when a street or a house takes its ground.
 *
 * The woods shrink from the wildwood with its clearings to the copses on the hills that were kept for poles and game.
 * The open fields of the Middle Ages lay bare of hedges; enclosure, here from the 1660s and again about 1790, planted them by the mile with elms
 * in them. The elms died in the 1970s, and about a third of the hedges were grubbed up for bigger machines.
 */
const field = riverField(RIVER);
/** The banks are left to the towpath and to the trees that like water. */
const onBank = (x: number, z: number) => field.edge(x, z) < 6;
type Tree = [number, number, number, SmallTree];
const r = rng(417);
const between = (a: number, b: number) => a + (b - a) * r();
const pick = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)];

const buckets = new Map<string, { from: number; to: number; name: string; trees: Tree[]; hedges: P2[][] }>();
/** Years are drawn together a little, a start never before the ground is free and an end never after it is taken. */
const late = (y: number) => (!Number.isFinite(y) ? y : y <= 1800 ? Math.ceil(y / 20) * 20 : Math.ceil(y / 7) * 7);
const early = (y: number) => (!Number.isFinite(y) ? y : y <= 1800 ? Math.floor(y / 20) * 20 : Math.floor(y / 7) * 7);
function bucket(name: string, since: number, until: number) {
  const [from, to] = [late(since), early(until)];
  const key = `${name}:${from}:${to}`;
  let b = buckets.get(key);
  if (!b) buckets.set(key, (b = { from, to, name, trees: [], hedges: [] }));
  return b;
}
/** Plant one for the years from `from` to `to`, or for as much of them as its ground is free. */
function plant(name: string, t: Tree, from: number, to: number, room = 2.2, least = 20): void {
  if (onBank(t[0], t[1])) return;
  for (const [a, c] of openSpans(t[0], t[1], room, -600, least)) {
    const [s, e] = [Math.max(a, from), Math.min(c, to)];
    if (e - s >= least) bucket(name, s, e).trees.push(t);
  }
}

// ------------------------------------------------------------------ the woods

/** How much of the country is wood, and from when: cleared for the villas, grown back after them, cleared for good by 1300. */
const COVER: [number, number][] = [[-Infinity, 0.8], [60, 0.42], [430, 0.56], [1080, 0.34], [1230, 0.19], [1540, 0.13], [1700, 0.1], [1860, 0.085], [1930, 0.1]];
const wave = (x: number, z: number) =>
  0.5 + 0.2 * Math.sin(x * 0.0121 + 0.9 * Math.sin(z * 0.0083 + 2)) + 0.18 * Math.cos(z * 0.0147 + 1.1 * Math.sin(x * 0.0071)) + 0.12 * Math.sin((x + z) * 0.027 + 1.3);
{
  const STEP = 19;
  for (let i = -38; i <= 38; i++)
    for (let j = -38; j <= 38; j++) {
      const [x, z] = [20 + (i + between(-0.42, 0.42)) * STEP, 10 + (j + between(-0.42, 0.42)) * STEP];
      const d = Math.hypot(x - 20, z - 10);
      const [rare, h, u, jitter] = [r(), between(8, 14.5), r(), r()];
      if (d > 720 || d < 92 || Math.hypot(x - KNOLL.x, z - KNOLL.z) < 40) continue;
      // hills keep their woods, and the meadows by the river have none
      const score = 1 - (0.62 * wave(x, z) + 0.3 * Math.min(1, d / 620) + 0.16 * rare) + (riverDist(x, z) < 60 ? 0.25 : 0);
      const kind: SmallTree = u < 0.55 ? 'round' : u < 0.84 ? 'tall' : 'birch';
      let from: number | null = null;
      for (let k = 0; k < COVER.length; k++) {
        const shift = k === 0 ? 0 : Math.floor(jitter * 4) * (COVER[k][0] < 1700 ? 24 : 9);
        const at = COVER[k][0] + shift;
        const on = score < 0.24 + COVER[k][1] * 0.62;
        if (on && from === null) from = at;
        if (!on && from !== null) {
          plant('wood', [x, z, h, kind], from, at, 5);
          from = null;
        }
      }
      if (from !== null) plant('wood', [x, z, h, kind], from, Infinity, 5);
    }
  // the conifers of the Forestry Commission, set up in 1919 after a war short of pit props, in rows on the poor hill land
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) plant('conifers', [-470 + i * 11 + between(-1, 1), -400 + j * 12 + between(-1, 1), between(9, 14), 'conifer'], 1926 + (i % 3) * 2, Infinity, 5);
}

// ------------------------------------------------------------------ along the water

for (const side of [1, -1])
  for (let i = 0; i + 1 < RIVER.path.length; i++) {
    const [[ax, az, aw], [bx, bz]] = [RIVER.path[i], RIVER.path[i + 1]];
    const len = Math.hypot(bx - ax, bz - az);
    for (let s = between(0, 16); s < len; s += between(13, 42)) {
      const off = (aw ?? 8) + (side > 0 ? between(5.8, 8) : between(3.5, 6));
      const [x, z] = [ax + ((bx - ax) * s) / len - ((bz - az) / len) * off * side, az + ((bz - az) * s) / len + ((bx - ax) / len) * off * side];
      if (Math.hypot(x, z) > 560 || (Math.abs(x) < 16 && Math.abs(z - 78) < 26) || field.edge(x, z) < 1.6 || (side > 0 && x > -4 && x < 130)) continue;
      const kind = pick<SmallTree>(['pollard', 'pollard', 'willow', 'alder', 'alder']);
      const spans = openSpans(x, z, 1.6, -600, 30, true);
      const from = kind === 'pollard' ? 1000 + Math.floor(between(0, 4)) * 80 : -Infinity;
      for (const [a, c] of spans) if (c > Math.max(a, from) + 30) bucket('bank-trees', Math.max(a, from), c).trees.push([x, z, kind === 'pollard' ? between(4.5, 6.5) : between(7, 11), kind]);
    }
  }

// ------------------------------------------------------------------ hedges

/** The west side was enclosed by agreement in the later seventeenth century, as about a quarter of England was, the rest by an Act. */
const AGREED = 1664;
const ENCLOSED = 1785;
{
  // on the lines the fields are drawn with from the enclosure on
  const old = new FieldPattern(undefined, undefined);
  const reach = 470;
  for (const line of old.edges(20, 10, reach, 9)) {
    const kept = r() < 0.64;
    for (let i = 0; i + 1 < line.length; i += 3) {
      const piece = line.slice(i, i + 4);
      if (piece.length < 2 || piece.some(([x, z]) => onBank(x, z))) continue;
      const mid = piece[Math.floor(piece.length / 2)];
      const d = Math.hypot(mid[0] - 20, mid[1] - 10);
      const since = mid[0] < -20 ? AGREED + Math.floor(r() * 4) * 14 : ENCLOSED + Math.floor(r() * 4) * 7;
      const spans = piece.flatMap(([x, z], k) => (k ? [[x, z], [(x + piece[k - 1][0]) / 2, (z + piece[k - 1][1]) / 2]] : [[x, z]])).map(([x, z]) => openSpans(x, z, 2.6, since));
      if (spans.some((s) => !s.length || s[0][0] > since + 1)) continue;
      const end = Math.min(...spans.map((s) => s[0][1]), kept ? Infinity : 1962 + Math.floor(r() * 4) * 6);
      // (a gap is left here and there for a gate)
      if (r() > 0.07) bucket('hedges', since, end).hedges.push(piece);
      if (d < 440 && r() < 0.62) bucket('elms', since + 14, Math.min(end, 1974 + Math.floor(r() * 4) * 2)).trees.push([mid[0], mid[1], between(12, 18), 'tall']);
      else if (kept && r() < 0.3 && end === Infinity) bucket('hedge-oaks', since, Infinity).trees.push([mid[0], mid[1], between(9, 13), 'round']);
    }
  }
}

// ------------------------------------------------------------------ in the town: fruit trees behind the houses, later trees of every kind

for (let i = -26; i <= 30; i++)
  for (let j = -28; j <= 32; j++) {
    const [x, z] = [(i + between(-0.45, 0.45)) * 11, (j + between(-0.45, 0.45)) * 11];
    const [u, h] = [r(), between(4, 7.5)];
    const out = Math.hypot(x * 0.8, z - 5);
    for (const [year, share, kinds] of [[1130, 0.6, ['apple', 'apple', 'round']], [1880, 0.34, ['apple', 'round', 'tall', 'birch']], [1968, 0.42, ['apple', 'birch', 'round', 'bush', 'alder']]] as [number, number, SmallTree[]][]) {
      const near = streetNear(x, z, year + 20);
      if (u > share || out > (year < 1800 ? 135 : year < 1900 ? 190 : 330) || near < 15 || near > (year < 1800 ? 46 : 34)) continue;
      const kind = kinds[Math.floor((u / share) * kinds.length)];
      plant('garden-trees', [x, z, kind === 'bush' ? h * 0.35 : kind === 'apple' ? h * 0.85 : h * 1.25, kind], year + Math.floor(h * 10) % 3 * 14, year === 1968 ? Infinity : year + (year < 1800 ? 740 : 120), 1.8);
      break;
    }
  }
export const woodProps: SiteProp[] = [...buckets.values()].map((g, i) => ({
  id: `${g.name}${g.name.includes('trees') || g.name === 'hedges' ? '' : '-trees'}-${i + 1}`,
  ...(g.from === -Infinity ? {} : { since: g.from }),
  ...(g.to === Infinity ? {} : { until: g.to }),
  build(b, ground) {
    plantings(b, ground, g.trees, { seed: i + 1 });
    if (!g.hedges.length) return;
    const L = new Layers();
    const q = rng(i + 9);
    for (const line of g.hedges) roughHedge(L, ground, line, q);
    L.add(b);
  },
}));
